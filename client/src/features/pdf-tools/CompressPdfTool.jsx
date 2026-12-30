import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Download, Loader2, RotateCcw, X } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob, formatBytes } from '@/utils/fileHelpers';

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

const PRESETS = [
  { id: 'low', label: 'Low Compression', desc: 'Preserves highest image clarity (85% quality).' },
  { id: 'medium', label: 'Medium (Balanced)', desc: 'Recommended balance of size & readability.' },
  { id: 'high', label: 'High Compression', desc: 'Smallest file size; aggressively optimizes images.' },
];

export default function CompressPdfTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [level, setLevel] = useState('medium');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const clearResult = () => {
    if (result?.url) URL.revokeObjectURL(result.url);
    setResult(null);
  };

  const handleCompress = async () => {
    if (!files.length) return;
    const file = files[0];
    setProcessing(true);
    clearResult();

    const controller = new window.AbortController();
    abortRef.current = controller;

    try {
      const form = new FormData();
      form.append('file', file);
      form.append('level', level);

      const res = await fetch(`${API_BASE}/processing/pdf/compress`, {
        method: 'POST',
        body: form,
        credentials: 'include',
        signal: controller.signal,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        throw new Error(errJson?.message || `Compression failed (${res.status})`);
      }

      const blob = await res.blob();
      const origSize = Number(res.headers.get('X-Original-Size') || file.size);
      const procSize = Number(res.headers.get('X-Processed-Size') || blob.size);
      const savedPct = origSize > 0 ? Number((((origSize - procSize) / origSize) * 100).toFixed(1)) : 0;

      setResult({
        blob,
        url: URL.createObjectURL(blob),
        filename: `compressed-${file.name}`,
        origSize,
        procSize,
        savedPct,
        engine: res.headers.get('X-Engine') || 'worker',
      });
      toast.success('PDF compression finished.');
    } catch (err) {
      if (err.name === 'AbortError') {
        toast.info('PDF compression cancelled.');
      } else {
        toast.error(err.message || 'Could not compress PDF.');
      }
    } finally {
      abortRef.current = null;
      setProcessing(false);
    }
  };

  const handleCancel = () => {
    if (abortRef.current) abortRef.current.abort();
  };

  const handleReset = () => {
    if (abortRef.current) abortRef.current.abort();
    clearResult();
    setFiles([]);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Upload PDF &amp; Compression Level</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            files={files}
            onFilesChange={(next) => {
              clearResult();
              setFiles(next);
            }}
            acceptedFormats={tool.acceptedFormats}
            maxFileSizeMB={tool.maxFileSizeMB}
            multiple={false}
            label="Drop a PDF file here or click to browse"
            onError={(msg) => toast.error(msg)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setLevel(p.id)}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  level === p.id
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'bg-background hover:border-primary/40'
                }`}
              >
                <p className="text-sm font-medium">{p.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{p.desc}</p>
              </button>
            ))}
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-muted-foreground">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Recompressing embedded images may reduce photo sharpness and can invalidate existing
              digital signatures or alter interactive form metadata. Always verify the output PDF.
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={handleCompress} disabled={processing || !files.length}>
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              {processing ? 'Compressing...' : 'Compress PDF'}
            </Button>
            {processing && (
              <Button type="button" variant="destructive" onClick={handleCancel}>
                <X className="h-4 w-4" /> Cancel
              </Button>
            )}
            <Button type="button" variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Compression Result</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-lg border p-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Original Size</p>
                <p className="font-semibold text-base">{formatBytes(result.origSize)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Processed Size</p>
                <p className="font-semibold text-base">{formatBytes(result.procSize)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Size Change</p>
                <p className="font-semibold text-base">
                  {result.savedPct > 0
                    ? `${result.savedPct}% smaller`
                    : result.savedPct === 0
                    ? '0% change'
                    : `${Math.abs(result.savedPct)}% larger`}
                </p>
              </div>
            </div>
            {result.procSize >= result.origSize && (
              <p className="text-xs text-muted-foreground">
                This PDF is already tightly optimized; re-encoding did not yield a smaller file.
              </p>
            )}
            <Button onClick={() => downloadBlob(result.blob, result.filename)}>
              <Download className="h-4 w-4" /> Download Compressed PDF
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
