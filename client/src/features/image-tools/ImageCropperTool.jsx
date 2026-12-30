import { useEffect, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob } from '@/utils/fileHelpers';

export default function ImageCropperTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [crop, setCrop] = useState({ x: 0, y: 0, width: 200, height: 200 });
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleFiles = (next) => {
    if (result?.url) URL.revokeObjectURL(result.url);
    setResult(null);
    setFiles(next);
    if (!next.length) return;
    const url = URL.createObjectURL(next[0]);
    const img = new Image();
    img.onload = () => {
      setDims({ w: img.naturalWidth, h: img.naturalHeight });
      setCrop({ x: 0, y: 0, width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const applyAspectPreset = (ratioW, ratioH) => {
    if (!dims.w) return;
    const targetW = Math.min(dims.w, Math.round(dims.h * (ratioW / ratioH)));
    const targetH = Math.round(targetW * (ratioH / ratioW));
    setCrop({
      x: Math.floor((dims.w - targetW) / 2),
      y: Math.floor((dims.h - targetH) / 2),
      width: targetW,
      height: targetH,
    });
  };

  const handleCrop = () => {
    if (!files.length) return;
    const { x, y, width, height } = crop;
    if (width <= 0 || height <= 0 || x < 0 || y < 0 || x + width > dims.w || y + height > dims.h) {
      toast.error('Crop region must stay within the image bounds.');
      return;
    }

    const srcUrl = URL.createObjectURL(files[0]);
    const img = new Image();
    img.onload = () => {
      const swap = rotation === 90 || rotation === 270;
      const canvas = document.createElement('canvas');
      canvas.width = swap ? height : width;
      canvas.height = swap ? width : height;
      const ctx = canvas.getContext('2d');
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(img, x, y, width, height, -width / 2, -height / 2, width, height);
      URL.revokeObjectURL(srcUrl);

      canvas.toBlob((blob) => {
        if (!blob) return;
        if (result?.url) URL.revokeObjectURL(result.url);
        setResult({
          blob,
          url: URL.createObjectURL(blob),
          filename: `cropped-${files[0].name}`,
        });
        toast.success('Image cropped locally.');
      }, files[0].type || 'image/png');
    };
    img.src = srcUrl;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Upload Image & Set Crop Region</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            files={files}
            onFilesChange={handleFiles}
            acceptedFormats={tool.acceptedFormats}
            maxFileSizeMB={tool.maxFileSizeMB}
            multiple={false}
            onError={(msg) => toast.error(msg)}
          />
          {dims.w > 0 && (
            <p className="text-xs text-muted-foreground">
              Original size: {dims.w} × {dims.h} px
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => applyAspectPreset(1, 1)}>
              1:1 Square
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => applyAspectPreset(16, 9)}>
              16:9
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => applyAspectPreset(4, 3)}>
              4:3
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setRotation((r) => (r + 90) % 360)}
            >
              Rotate ({rotation}°)
            </Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-medium">X (px)</label>
              <Input type="number" min="0" value={crop.x} onChange={(e) => setCrop({ ...crop, x: Number(e.target.value) })} />
            </div>
            <div>
              <label className="text-xs font-medium">Y (px)</label>
              <Input type="number" min="0" value={crop.y} onChange={(e) => setCrop({ ...crop, y: Number(e.target.value) })} />
            </div>
            <div>
              <label className="text-xs font-medium">Width (px)</label>
              <Input type="number" min="1" value={crop.width} onChange={(e) => setCrop({ ...crop, width: Number(e.target.value) })} />
            </div>
            <div>
              <label className="text-xs font-medium">Height (px)</label>
              <Input type="number" min="1" value={crop.height} onChange={(e) => setCrop({ ...crop, height: Number(e.target.value) })} />
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleCrop} disabled={!files.length}>Crop Image</Button>
            <Button type="button" variant="outline" onClick={() => handleFiles([])}>
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardContent className="pt-6 flex items-center justify-between gap-4">
            <img src={result.url} alt="Cropped preview" className="max-h-40 rounded border" />
            <Button onClick={() => downloadBlob(result.blob, result.filename)}>
              <Download className="h-4 w-4" /> Download
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
