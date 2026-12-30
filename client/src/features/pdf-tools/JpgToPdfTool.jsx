import { useState } from 'react';
import { Download, RotateCcw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob, formatBytes } from '@/utils/fileHelpers';
import { imagesToPdfBuffer } from '@/utils/toolEngines/pdfEngine';

export default function JpgToPdfTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [pageSize, setPageSize] = useState('A4');
  const [orientation, setOrientation] = useState('portrait');
  const [margin, setMargin] = useState(24);
  const [processing, setProcessing] = useState(false);
  const [pdfBlob, setPdfBlob] = useState(null);

  const handleConvert = async () => {
    if (files.length === 0) {
      toast.error('Please upload at least one JPG or PNG image.');
      return;
    }
    setProcessing(true);
    try {
      const images = await Promise.all(
        files.map(async (f) => ({
          type: f.type,
          bytes: await f.arrayBuffer(),
        }))
      );
      const pdfBytes = await imagesToPdfBuffer(images, { pageSize, orientation, margin });
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      setPdfBlob(blob);
      toast.success('PDF created locally.');
    } catch (err) {
      toast.error(err?.message || 'Failed to convert images to PDF.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Upload & Order Images</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            files={files}
            onFilesChange={(next) => {
              setPdfBlob(null);
              setFiles(next);
            }}
            acceptedFormats={tool.acceptedFormats}
            maxFileSizeMB={tool.maxFileSizeMB}
            multiple
            label="Drop JPG or PNG images here or click to browse"
            onError={(msg) => toast.error(msg)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="space-y-1.5">
              <label htmlFor="pdf-page-size" className="text-sm font-medium">
                Page Size
              </label>
              <select
                id="pdf-page-size"
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="A4">A4</option>
                <option value="LETTER">US Letter</option>
                <option value="FIT">Fit to Image</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pdf-orientation" className="text-sm font-medium">
                Orientation
              </label>
              <select
                id="pdf-orientation"
                value={orientation}
                onChange={(e) => setOrientation(e.target.value)}
                disabled={pageSize === 'FIT'}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm disabled:opacity-50"
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pdf-margin" className="text-sm font-medium">
                Margin (pt)
              </label>
              <select
                id="pdf-margin"
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value={0}>None (0 pt)</option>
                <option value={24}>Standard (24 pt)</option>
                <option value={48}>Wide (48 pt)</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={handleConvert} disabled={processing || files.length === 0}>
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              {processing ? 'Creating PDF...' : 'Convert to PDF'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFiles([]);
                setPdfBlob(null);
              }}
              disabled={processing}
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {pdfBlob && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">PDF Ready</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              images-to-pdf.pdf • {formatBytes(pdfBlob.size)}
            </p>
            <Button onClick={() => downloadBlob(pdfBlob, 'images-to-pdf.pdf')}>
              <Download className="h-4 w-4" /> Download PDF
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
