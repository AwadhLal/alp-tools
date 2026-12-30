import { useEffect, useState } from 'react';
import imageCompression from 'browser-image-compression';
import { Download, RotateCcw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob, formatBytes } from '@/utils/fileHelpers';

export default function ImageCompressorTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [quality, setQuality] = useState(0.75);
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState([]);

  useEffect(() => {
    return () => {
      results.forEach((r) => {
        if (r.originalUrl) URL.revokeObjectURL(r.originalUrl);
        if (r.compressedUrl) URL.revokeObjectURL(r.compressedUrl);
      });
    };
  }, [results]);

  const clearResults = () => {
    results.forEach((r) => {
      if (r.originalUrl) URL.revokeObjectURL(r.originalUrl);
      if (r.compressedUrl) URL.revokeObjectURL(r.compressedUrl);
    });
    setResults([]);
  };

  const handleCompress = async () => {
    if (files.length === 0) {
      toast.error('Please select at least one image.');
      return;
    }
    setProcessing(true);
    clearResults();

    try {
      const processed = [];
      for (const file of files) {
        const compressed = await imageCompression(file, {
          initialQuality: quality,
          useWebWorker: false,
          alwaysKeepResolution: true,
        });
        const originalSize = file.size;
        const compressedSize = compressed.size;
        const savedPct =
          originalSize > 0
            ? Math.max(0, Math.round(((originalSize - compressedSize) / originalSize) * 100))
            : 0;

        processed.push({
          name: `compressed-${file.name}`,
          originalSize,
          compressedSize,
          savedPct,
          blob: compressed,
          originalUrl: URL.createObjectURL(file),
          compressedUrl: URL.createObjectURL(compressed),
        });
      }
      setResults(processed);
      toast.success(`Compressed ${processed.length} image(s) locally.`);
    } catch (err) {
      toast.error(err?.message || 'Failed to compress image.');
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    clearResults();
    setFiles([]);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Upload Images</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            files={files}
            onFilesChange={(next) => {
              clearResults();
              setFiles(next);
            }}
            acceptedFormats={tool.acceptedFormats}
            maxFileSizeMB={tool.maxFileSizeMB}
            multiple
            label="Drop JPEG, PNG, or WebP images here or click to browse"
            onError={(msg) => toast.error(msg)}
          />

          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="quality-range" className="font-medium">
                Target Quality
              </label>
              <span className="text-muted-foreground">{Math.round(quality * 100)}%</span>
            </div>
            <input
              id="quality-range"
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button onClick={handleCompress} disabled={processing || files.length === 0}>
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              {processing ? 'Compressing...' : 'Compress Images'}
            </Button>
            <Button type="button" variant="outline" onClick={handleReset} disabled={processing}>
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Compressed Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {results.map((item) => (
              <div
                key={item.name}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border p-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={item.compressedUrl}
                    alt={item.name}
                    className="h-16 w-16 rounded object-cover border"
                  />
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-muted-foreground">
                      {formatBytes(item.originalSize)} → {formatBytes(item.compressedSize)} (
                      {item.savedPct}% smaller)
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => downloadBlob(item.blob, item.name)}
                >
                  <Download className="h-4 w-4" /> Download
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
