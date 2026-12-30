import { useState } from 'react';
import JSZip from 'jszip';
import { Download, RotateCcw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob, formatBytes } from '@/utils/fileHelpers';
import { getPdfPageCount, splitPdfBuffer } from '@/utils/toolEngines/pdfEngine';

export default function SplitPdfTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [mode, setMode] = useState('range');
  const [rangeStr, setRangeStr] = useState('1');
  const [processing, setProcessing] = useState(false);
  const [outputs, setOutputs] = useState([]);

  const handleFilesChange = async (nextFiles) => {
    setOutputs([]);
    setFiles(nextFiles);
    if (nextFiles.length === 0) {
      setTotalPages(0);
      return;
    }
    try {
      const buf = await nextFiles[0].arrayBuffer();
      const count = await getPdfPageCount(buf);
      setTotalPages(count);
      setRangeStr(count > 1 ? `1-${count}` : '1');
    } catch (err) {
      toast.error(err.message);
      setTotalPages(0);
    }
  };

  const handleSplit = async () => {
    if (files.length === 0) {
      toast.error('Please upload a PDF file.');
      return;
    }
    setProcessing(true);
    try {
      const buf = await files[0].arrayBuffer();
      const parts = await splitPdfBuffer(buf, { mode, rangeStr });
      setOutputs(parts);
      toast.success(`Generated ${parts.length} PDF file(s).`);
    } catch (err) {
      toast.error(err?.message || 'Failed to split PDF.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadAllZip = async () => {
    const zip = new JSZip();
    outputs.forEach((item) => zip.file(item.filename, item.bytes));
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, 'split-pages.zip');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Upload PDF & Choose Split Mode</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            files={files}
            onFilesChange={handleFilesChange}
            acceptedFormats={tool.acceptedFormats}
            maxFileSizeMB={tool.maxFileSizeMB}
            multiple={false}
            label="Drop a PDF file here or click to browse"
            onError={(msg) => toast.error(msg)}
          />

          {totalPages > 0 && (
            <p className="text-xs text-muted-foreground">Total pages detected: {totalPages}</p>
          )}

          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="split-mode"
                checked={mode === 'range'}
                onChange={() => setMode('range')}
              />
              Extract page range
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="split-mode"
                checked={mode === 'all'}
                onChange={() => setMode('all')}
              />
              Split every page into a separate PDF
            </label>
          </div>

          {mode === 'range' && (
            <div className="space-y-1.5 max-w-sm">
              <label htmlFor="page-range" className="text-sm font-medium">
                Pages / Ranges (e.g., 1-3, 5)
              </label>
              <Input
                id="page-range"
                value={rangeStr}
                onChange={(e) => setRangeStr(e.target.value)}
                placeholder="1-3, 5"
              />
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button onClick={handleSplit} disabled={processing || files.length === 0}>
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              {processing ? 'Splitting...' : 'Split PDF'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleFilesChange([])}
              disabled={processing}
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {outputs.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Split Output ({outputs.length} file(s))</CardTitle>
            {outputs.length > 1 && (
              <Button size="sm" onClick={handleDownloadAllZip}>
                <Download className="h-4 w-4" /> Download All (ZIP)
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-2">
            {outputs.map((item) => (
              <div
                key={item.filename}
                className="flex items-center justify-between rounded-md border p-3 text-sm"
              >
                <span>
                  {item.filename} ({formatBytes(item.bytes.byteLength)})
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    downloadBlob(
                      new Blob([item.bytes], { type: 'application/pdf' }),
                      item.filename
                    )
                  }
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
