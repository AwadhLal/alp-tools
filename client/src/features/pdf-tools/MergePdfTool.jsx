import { useState } from 'react';
import { Download, RotateCcw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob, formatBytes } from '@/utils/fileHelpers';
import { getPdfPageCount, mergePdfBuffers } from '@/utils/toolEngines/pdfEngine';

export default function MergePdfTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [pageCounts, setPageCounts] = useState({});
  const [processing, setProcessing] = useState(false);
  const [mergedBlob, setMergedBlob] = useState(null);

  const handleFilesChange = async (nextFiles) => {
    setMergedBlob(null);
    setFiles(nextFiles);

    const counts = {};
    for (const file of nextFiles) {
      try {
        const buf = await file.arrayBuffer();
        counts[file.name + file.size] = await getPdfPageCount(buf);
      } catch (err) {
        toast.error(`${file.name}: ${err.message}`);
      }
    }
    setPageCounts(counts);
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      toast.error('Please select at least 2 PDF files to merge.');
      return;
    }
    setProcessing(true);
    try {
      const buffers = await Promise.all(files.map((f) => f.arrayBuffer()));
      const bytes = await mergePdfBuffers(buffers);
      const blob = new Blob([bytes], { type: 'application/pdf' });
      setMergedBlob(blob);
      toast.success('PDFs merged successfully in your browser.');
    } catch (err) {
      toast.error(err?.message || 'Failed to merge PDFs.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Select & Order PDF Files</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            files={files}
            onFilesChange={handleFilesChange}
            acceptedFormats={tool.acceptedFormats}
            maxFileSizeMB={tool.maxFileSizeMB}
            multiple
            label="Drop 2 or more PDF files here or click to browse"
            onError={(msg) => toast.error(msg)}
          />

          {files.length > 0 && (
            <div className="text-xs text-muted-foreground space-y-1">
              {files.map((f, i) => (
                <p key={`${f.name}-${i}`}>
                  {i + 1}. {f.name} — {pageCounts[f.name + f.size] ?? '...'} page(s)
                </p>
              ))}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button onClick={handleMerge} disabled={processing || files.length < 2}>
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              {processing ? 'Merging...' : 'Merge PDFs'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFiles([]);
                setPageCounts({});
                setMergedBlob(null);
              }}
              disabled={processing}
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {mergedBlob && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Merged PDF Ready</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              merged-document.pdf • {formatBytes(mergedBlob.size)}
            </p>
            <Button onClick={() => downloadBlob(mergedBlob, 'merged-document.pdf')}>
              <Download className="h-4 w-4" /> Download PDF
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
