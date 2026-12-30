import { useEffect, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob } from '@/utils/fileHelpers';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export default function PdfToJpgTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [scale, setScale] = useState(1.5);
  const [quality, setQuality] = useState(0.9);
  const [processing, setProcessing] = useState(false);
  const [pages, setPages] = useState([]);

  useEffect(() => {
    return () => pages.forEach((p) => URL.revokeObjectURL(p.url));
  }, [pages]);

  const clearPages = () => {
    pages.forEach((p) => URL.revokeObjectURL(p.url));
    setPages([]);
  };

  const handleConvert = async () => {
    if (!files.length) return;
    setProcessing(true);
    clearPages();
    try {
      const data = new Uint8Array(await files[0].arrayBuffer());
      const pdf = await pdfjsLib.getDocument({ data }).promise;
      const rendered = [];

      for (let i = 1; i <= pdf.numPages; i += 1) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
        rendered.push({
          pageNum: i,
          filename: `page-${i}.jpg`,
          blob,
          url: URL.createObjectURL(blob),
        });
      }
      setPages(rendered);
      toast.success(`Rendered ${rendered.length} page(s) locally.`);
    } catch (err) {
      toast.error(err?.message || 'Failed to render PDF pages.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadZip = async () => {
    const zip = new JSZip();
    pages.forEach((p) => zip.file(p.filename, p.blob));
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, 'pdf-pages-jpg.zip');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Upload PDF & Quality Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            files={files}
            onFilesChange={(next) => {
              clearPages();
              setFiles(next);
            }}
            acceptedFormats={tool.acceptedFormats}
            maxFileSizeMB={tool.maxFileSizeMB}
            multiple={false}
            onError={(msg) => toast.error(msg)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="pdf-scale" className="text-sm font-medium">Resolution Scale</label>
              <select
                id="pdf-scale"
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value={1}>Standard (1x)</option>
                <option value={1.5}>High (1.5x)</option>
                <option value={2}>Very High (2x)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="pdf-jpg-q" className="text-sm font-medium">
                JPEG Quality ({Math.round(quality * 100)}%)
              </label>
              <input
                id="pdf-jpg-q"
                type="range"
                min="0.3"
                max="1"
                step="0.05"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleConvert} disabled={processing || !files.length}>
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              Convert to JPG
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                clearPages();
                setFiles([]);
              }}
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {pages.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Rendered Pages ({pages.length})</CardTitle>
            {pages.length > 1 && (
              <Button size="sm" onClick={handleDownloadZip}>
                <Download className="h-4 w-4" /> Download All (ZIP)
              </Button>
            )}
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pages.map((p) => (
              <div key={p.pageNum} className="rounded border p-3 space-y-2">
                <img src={p.url} alt={`Page ${p.pageNum}`} className="w-full rounded border" />
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  onClick={() => downloadBlob(p.blob, p.filename)}
                >
                  <Download className="h-4 w-4" /> {p.filename}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
