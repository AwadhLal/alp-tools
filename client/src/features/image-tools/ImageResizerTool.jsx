import { useEffect, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob, formatBytes } from '@/utils/fileHelpers';

const PRESETS = [
  { label: 'Instagram Square (1080×1080)', w: 1080, h: 1080 },
  { label: 'HD (1280×720)', w: 1280, h: 720 },
  { label: 'Full HD (1920×1080)', w: 1920, h: 1080 },
];

export default function ImageResizerTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [origDims, setOrigDims] = useState({ width: 0, height: 0 });
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [lockAspect, setLockAspect] = useState(true);
  const [result, setResult] = useState(null);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleFileChange = (nextFiles) => {
    if (result?.url) URL.revokeObjectURL(result.url);
    setResult(null);
    setFiles(nextFiles);

    if (nextFiles.length === 0) {
      setOrigDims({ width: 0, height: 0 });
      setWidth('');
      setHeight('');
      return;
    }

    const file = nextFiles[0];
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setOrigDims({ width: img.naturalWidth, height: img.naturalHeight });
      setWidth(String(img.naturalWidth));
      setHeight(String(img.naturalHeight));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      toast.error('Could not decode image dimensions.');
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleWidthChange = (val) => {
    setWidth(val);
    const num = Number(val);
    if (lockAspect && origDims.width > 0 && Number.isFinite(num) && num > 0) {
      setHeight(String(Math.max(1, Math.round((num * origDims.height) / origDims.width))));
    }
  };

  const handleHeightChange = (val) => {
    setHeight(val);
    const num = Number(val);
    if (lockAspect && origDims.height > 0 && Number.isFinite(num) && num > 0) {
      setWidth(String(Math.max(1, Math.round((num * origDims.width) / origDims.height))));
    }
  };

  const applyScalePercent = (pct) => {
    if (!origDims.width) return;
    setWidth(String(Math.max(1, Math.round((origDims.width * pct) / 100))));
    setHeight(String(Math.max(1, Math.round((origDims.height * pct) / 100))));
  };

  const handleResize = () => {
    if (files.length === 0) {
      toast.error('Please upload an image first.');
      return;
    }
    const targetW = Number(width);
    const targetH = Number(height);
    if (!Number.isInteger(targetW) || !Number.isInteger(targetH) || targetW < 1 || targetH < 1 || targetW > 10000 || targetH > 10000) {
      toast.error('Width and height must be integers between 1 and 10000.');
      return;
    }

    const file = files[0];
    const srcUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetW, targetH);
      URL.revokeObjectURL(srcUrl);

      const mime = file.type || 'image/png';
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            toast.error('Failed to generate resized image.');
            return;
          }
          if (result?.url) URL.revokeObjectURL(result.url);
          setResult({
            blob,
            url: URL.createObjectURL(blob),
            filename: `resized-${targetW}x${targetH}-${file.name}`,
            width: targetW,
            height: targetH,
            size: blob.size,
          });
          toast.success('Image resized locally.');
        },
        mime,
        0.92
      );
    };
    img.src = srcUrl;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Upload Image</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            files={files}
            onFilesChange={handleFileChange}
            acceptedFormats={tool.acceptedFormats}
            maxFileSizeMB={tool.maxFileSizeMB}
            multiple={false}
            label="Drop an image here or click to browse"
            onError={(msg) => toast.error(msg)}
          />

          {origDims.width > 0 && (
            <p className="text-xs text-muted-foreground">
              Original dimensions: {origDims.width} × {origDims.height} px
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="resize-width" className="text-sm font-medium">
                Width (px)
              </label>
              <Input
                id="resize-width"
                type="number"
                min="1"
                max="10000"
                value={width}
                onChange={(e) => handleWidthChange(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="resize-height" className="text-sm font-medium">
                Height (px)
              </label>
              <Input
                id="resize-height"
                type="number"
                min="1"
                max="10000"
                value={height}
                onChange={(e) => handleHeightChange(e.target.value)}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={lockAspect}
              onChange={(e) => setLockAspect(e.target.checked)}
              className="rounded border-input"
            />
            Lock aspect ratio
          </label>

          <div className="flex flex-wrap gap-2">
            {[25, 50, 75].map((pct) => (
              <Button
                key={pct}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => applyScalePercent(pct)}
                disabled={!origDims.width}
              >
                {pct}%
              </Button>
            ))}
            {PRESETS.map((p) => (
              <Button
                key={p.label}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setLockAspect(false);
                  setWidth(String(p.w));
                  setHeight(String(p.h));
                }}
              >
                {p.label}
              </Button>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={handleResize} disabled={files.length === 0}>
              Resize Image
            </Button>
            <Button type="button" variant="outline" onClick={() => handleFileChange([])}>
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Resized Output</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={result.url}
                alt={result.filename}
                className="h-20 w-20 rounded object-contain border bg-muted"
              />
              <div className="text-sm space-y-1">
                <p className="font-medium">{result.filename}</p>
                <p className="text-muted-foreground">
                  {result.width} × {result.height} px • {formatBytes(result.size)}
                </p>
              </div>
            </div>
            <Button onClick={() => downloadBlob(result.blob, result.filename)}>
              <Download className="h-4 w-4" /> Download
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
