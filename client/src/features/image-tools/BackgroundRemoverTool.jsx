import { useEffect, useRef, useState } from 'react';
import { Download, Loader2, RotateCcw, X } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob, formatBytes } from '@/utils/fileHelpers';

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

const CHECKER_STYLE = {
  backgroundImage:
    'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)',
  backgroundSize: '16px 16px',
  backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
};

export default function BackgroundRemoverTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [origPreview, setOrigPreview] = useState('');
  const [bgMode, setBgMode] = useState('transparent');
  const [bgColor, setBgColor] = useState('#2563EB');
  const [bgImageFile, setBgImageFile] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [compositedBlob, setCompositedBlob] = useState(null);
  const [compositedUrl, setCompositedUrl] = useState('');
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
      if (origPreview) URL.revokeObjectURL(origPreview);
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [origPreview, result]);

  useEffect(() => {
    return () => {
      if (compositedUrl && compositedUrl !== result?.url) {
        URL.revokeObjectURL(compositedUrl);
      }
    };
  }, [compositedUrl, result]);

  const clearOutputs = () => {
    if (compositedUrl && compositedUrl !== result?.url) URL.revokeObjectURL(compositedUrl);
    if (result?.url) URL.revokeObjectURL(result.url);
    setResult(null);
    setCompositedBlob(null);
    setCompositedUrl('');
  };

  const handleFilesChange = (next) => {
    if (origPreview) URL.revokeObjectURL(origPreview);
    clearOutputs();
    setFiles(next);
    setOrigPreview(next.length ? URL.createObjectURL(next[0]) : '');
  };

  useEffect(() => {
    let active = true;
    if (!result) return undefined;

    async function composite() {
      if (bgMode === 'transparent') {
        setCompositedBlob(result.blob);
        setCompositedUrl(result.url);
        return;
      }

      const fgImg = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = result.url;
      });

      const canvas = document.createElement('canvas');
      canvas.width = fgImg.naturalWidth;
      canvas.height = fgImg.naturalHeight;
      const ctx = canvas.getContext('2d');

      if (bgMode === 'color') {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else if (bgMode === 'image' && bgImageFile) {
        const bgUrl = URL.createObjectURL(bgImageFile);
        try {
          const bgImg = await new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = bgUrl;
          });
          ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
        } finally {
          URL.revokeObjectURL(bgUrl);
        }
      }

      ctx.drawImage(fgImg, 0, 0);
      canvas.toBlob((blob) => {
        if (!active || !blob) return;
        const url = URL.createObjectURL(blob);
        setCompositedBlob(blob);
        setCompositedUrl(url);
      }, 'image/png');
    }

    composite();
    return () => {
      active = false;
    };
  }, [result, bgMode, bgColor, bgImageFile]);

  const handleRemoveBg = async () => {
    if (!files.length) return;
    setProcessing(true);
    clearOutputs();

    const controller = new window.AbortController();
    abortRef.current = controller;

    try {
      const form = new FormData();
      form.append('file', files[0]);

      const res = await fetch(`${API_BASE}/processing/image/remove-background`, {
        method: 'POST',
        body: form,
        credentials: 'include',
        signal: controller.signal,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        throw new Error(errJson?.message || `Background removal failed (${res.status})`);
      }

      const blob = await res.blob();
      const baseName = files[0].name.replace(/\.[^.]+$/, '');
      setResult({
        blob,
        url: URL.createObjectURL(blob),
        filename: `${baseName}-nobg.png`,
      });
      toast.success('Background removed using AI segmentation.');
    } catch (err) {
      if (err.name === 'AbortError') {
        toast.info('Background removal cancelled.');
      } else {
        toast.error(err.message || 'Could not remove background.');
      }
    } finally {
      abortRef.current = null;
      setProcessing(false);
    }
  };

  const handleReset = () => {
    if (abortRef.current) abortRef.current.abort();
    handleFilesChange([]);
    setBgMode('transparent');
    setBgImageFile(null);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Upload Image (U2-Net AI Segmentation)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            files={files}
            onFilesChange={handleFilesChange}
            acceptedFormats={tool.acceptedFormats}
            maxFileSizeMB={tool.maxFileSizeMB}
            multiple={false}
            label="Drop a JPEG, PNG, or WebP image here or click to browse"
            onError={(msg) => toast.error(msg)}
          />

          <div className="space-y-2">
            <p className="text-sm font-medium">Output Backdrop</p>
            <div className="flex flex-wrap items-center gap-3">
              {[
                { id: 'transparent', label: 'Transparent PNG' },
                { id: 'color', label: 'Solid Color' },
                { id: 'image', label: 'Custom Image' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBgMode(opt.id)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                    bgMode === opt.id
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'bg-background text-foreground'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
              {bgMode === 'color' && (
                <Input
                  type="color"
                  aria-label="Custom background color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-9 w-16 p-1"
                />
              )}
              {bgMode === 'image' && (
                <Input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Custom background image"
                  onChange={(e) => setBgImageFile(e.target.files?.[0] || null)}
                  className="max-w-xs text-xs"
                />
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={handleRemoveBg} disabled={processing || !files.length}>
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              {processing ? 'Segmenting Foreground...' : 'Remove Background'}
            </Button>
            {processing && (
              <Button type="button" variant="destructive" onClick={() => abortRef.current?.abort()}>
                <X className="h-4 w-4" /> Cancel
              </Button>
            )}
            <Button type="button" variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {origPreview && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <CardTitle className="text-lg">
              {compositedUrl ? 'Before & After Comparison' : 'Original Preview'}
            </CardTitle>
            {compositedBlob && (
              <Button onClick={() => downloadBlob(compositedBlob, result.filename)}>
                <Download className="h-4 w-4" /> Download PNG ({formatBytes(compositedBlob.size)})
              </Button>
            )}
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">Original</p>
              <img src={origPreview} alt="Original upload" className="max-h-72 w-full object-contain rounded-lg border bg-background p-2" />
            </div>
            {compositedUrl && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">Background Removed</p>
                <div style={CHECKER_STYLE} className="rounded-lg border p-2 flex items-center justify-center">
                  <img src={compositedUrl} alt="Transparent cutout preview" className="max-h-72 w-full object-contain" />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
