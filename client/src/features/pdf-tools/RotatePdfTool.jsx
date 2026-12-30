import { useState } from 'react';
import { Download, RotateCcw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob, formatBytes } from '@/utils/fileHelpers';
import { getPdfPageCount } from '@/utils/toolEngines/pdfEngine';
import { rotatePdfBuffer } from '@/utils/toolEngines/pdfRotateEngine';

export default function RotatePdfTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [angle, setAngle] = useState(90);
  const [rangeStr, setRangeStr] = useState('');
  const [processing, setProcessing] = useState(false);
  const [outputBlob, setOutputBlob] = useState(null);

  const handleFiles = async (next) => {
    setOutputBlob(null);
    setFiles(next);
    if (!next.length) {
      setTotalPages(0);
      return;
    }
    try {
      const count = await getPdfPageCount(await next[0].arrayBuffer());
      setTotalPages(count);
    } catch (err) {
      toast.error(err.message);
      setTotalPages(0);
    }
  };

  const handleRotate = async () => {
    if (!files.length) return;
    setProcessing(true);
    try {
      const bytes = await rotatePdfBuffer(await files[0].arrayBuffer(), { angle, rangeStr });
      setOutputBlob(new Blob([bytes], { type: 'application/pdf' }));
      toast.success('PDF pages rotated locally.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Upload PDF & Rotation Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            files={files}
            onFilesChange={handleFiles}
            acceptedFormats={tool.acceptedFormats}
            maxFileSizeMB={tool.maxFileSizeMB}
            multiple={false}
            onError={(msg) => toast.error(msg)}
          />
          {totalPages > 0 && (
            <p className="text-xs text-muted-foreground">Total pages: {totalPages}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="rot-angle" className="text-sm font-medium">Rotation Angle</label>
              <select
                id="rot-angle"
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value={90}>90° Clockwise</option>
                <option value={180}>180°</option>
                <option value={270}>270° (90° Counter-Clockwise)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="rot-pages" className="text-sm font-medium">
                Pages (blank = all, or e.g. 1-3, 5)
              </label>
              <Input
                id="rot-pages"
                value={rangeStr}
                onChange={(e) => setRangeStr(e.target.value)}
                placeholder="All pages"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleRotate} disabled={processing || !files.length}>
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              Rotate PDF
            </Button>
            <Button type="button" variant="outline" onClick={() => handleFiles([])}>
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {outputBlob && (
        <Card>
          <CardContent className="pt-6 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              rotated.pdf • {formatBytes(outputBlob.size)}
            </span>
            <Button onClick={() => downloadBlob(outputBlob, 'rotated.pdf')}>
              <Download className="h-4 w-4" /> Download PDF
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
