import { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob, formatBytes } from '@/utils/fileHelpers';

const FORMAT_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export default function ImageConverterTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [targetFormat, setTargetFormat] = useState('image/webp');
  const [converted, setConverted] = useState(null);

  const handleConvert = () => {
    if (!files.length) return;
    const file = files[0];
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (targetFormat === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            toast.error('Browser could not encode target format.');
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, '');
          setConverted({
            blob,
            filename: `${baseName}.${FORMAT_EXT[targetFormat]}`,
          });
          toast.success('Image converted locally.');
        },
        targetFormat,
        0.92
      );
    };
    img.src = url;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Convert Image Format</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <FileDropzone
          files={files}
          onFilesChange={(next) => {
            setConverted(null);
            setFiles(next);
          }}
          acceptedFormats={tool.acceptedFormats}
          maxFileSizeMB={tool.maxFileSizeMB}
          multiple={false}
          onError={(msg) => toast.error(msg)}
        />
        <div className="space-y-1.5 max-w-xs">
          <label htmlFor="conv-fmt" className="text-sm font-medium">Target Format</label>
          <select
            id="conv-fmt"
            value={targetFormat}
            onChange={(e) => setTargetFormat(e.target.value)}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="image/png">PNG (Lossless, supports transparency)</option>
            <option value="image/jpeg">JPEG (No transparency; white fill)</option>
            <option value="image/webp">WebP (Modern, supports transparency)</option>
          </select>
        </div>
        <div className="flex gap-3">
          <Button onClick={handleConvert} disabled={!files.length}>Convert</Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setFiles([]);
              setConverted(null);
            }}
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </Button>
        </div>

        {converted && (
          <div className="flex items-center justify-between rounded border p-3 text-sm">
            <span>
              {converted.filename} ({formatBytes(converted.blob.size)})
            </span>
            <Button size="sm" onClick={() => downloadBlob(converted.blob, converted.filename)}>
              <Download className="h-4 w-4" /> Download
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
