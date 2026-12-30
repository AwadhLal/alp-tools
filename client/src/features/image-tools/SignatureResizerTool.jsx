import { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob, formatBytes } from '@/utils/fileHelpers';

export default function SignatureResizerTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [width, setWidth] = useState(280);
  const [height, setHeight] = useState(100);
  const [maxKb, setMaxKb] = useState(20);
  const [result, setResult] = useState(null);

  const handleResize = async () => {
    if (!files.length) return;
    const url = URL.createObjectURL(files[0]);
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    URL.revokeObjectURL(url);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const targetBytes = maxKb * 1024;
    let bestBlob = null;
    for (let q = 0.92; q >= 0.1; q -= 0.08) {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', q));
      if (blob) bestBlob = blob;
      if (blob && blob.size <= targetBytes) break;
    }

    if (!bestBlob) {
      toast.error('Failed to encode resized signature image.');
      return;
    }

    const metTarget = bestBlob.size <= targetBytes;
    setResult({ blob: bestBlob, metTarget });
    if (metTarget) {
      toast.success('Signature resized within target KB limit.');
    } else {
      toast.warning(`Smallest achievable size (${formatBytes(bestBlob.size)}) exceeds ${maxKb} KB.`);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Signature Resizer</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <FileDropzone
          files={files}
          onFilesChange={(next) => {
            setResult(null);
            setFiles(next);
          }}
          acceptedFormats={tool.acceptedFormats}
          maxFileSizeMB={tool.maxFileSizeMB}
          multiple={false}
          onError={(msg) => toast.error(msg)}
        />
        <div className="grid grid-cols-3 gap-3 max-w-md">
          <div>
            <label className="text-xs font-medium">Width (px)</label>
            <Input type="number" min="40" max="2000" value={width} onChange={(e) => setWidth(Number(e.target.value) || 280)} />
          </div>
          <div>
            <label className="text-xs font-medium">Height (px)</label>
            <Input type="number" min="20" max="2000" value={height} onChange={(e) => setHeight(Number(e.target.value) || 100)} />
          </div>
          <div>
            <label className="text-xs font-medium">Max Size (KB)</label>
            <Input type="number" min="2" max="500" value={maxKb} onChange={(e) => setMaxKb(Number(e.target.value) || 20)} />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={handleResize} disabled={!files.length}>Resize Signature</Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setFiles([]);
              setResult(null);
            }}
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </Button>
        </div>
        {result && (
          <div className="flex items-center justify-between rounded border p-3 text-sm">
            <span>
              signature.jpg • {formatBytes(result.blob.size)}{' '}
              {result.metTarget ? '(Target met)' : '(Above target KB)'}
            </span>
            <Button size="sm" onClick={() => downloadBlob(result.blob, 'signature.jpg')}>
              <Download className="h-4 w-4" /> Download
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
