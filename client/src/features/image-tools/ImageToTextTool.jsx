import { useEffect, useRef, useState } from 'react';
import { createWorker } from 'tesseract.js';
import { Copy, Download, Loader2, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { copyToClipboard, downloadBlob } from '@/utils/fileHelpers';

export default function ImageToTextTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [lang, setLang] = useState('eng');
  const [progress, setProgress] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [text, setText] = useState('');
  const workerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate().catch(() => {});
        workerRef.current = null;
      }
    };
  }, []);

  const handleExtract = async () => {
    if (!files.length) return;
    setProcessing(true);
    setProgress(0);
    setText('');

    try {
      const worker = await createWorker(lang, 1, {
        workerPath: '/ocr/worker.min.js',
        corePath: '/ocr',
        langPath: '/ocr/lang-data',
        workerBlobURL: false,
        logger: (m) => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });
      workerRef.current = worker;
      const { data } = await worker.recognize(files[0]);
      setText(data.text || '');
      toast.success('OCR completed locally.');
    } catch (err) {
      toast.error(err?.message || 'OCR failed. Ensure language data can be loaded.');
    } finally {
      if (workerRef.current) {
        await workerRef.current.terminate().catch(() => {});
        workerRef.current = null;
      }
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Image to Text (Tesseract OCR)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            files={files}
            onFilesChange={setFiles}
            acceptedFormats={tool.acceptedFormats}
            maxFileSizeMB={tool.maxFileSizeMB}
            multiple={false}
            onError={(msg) => toast.error(msg)}
          />
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="OCR Language"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="eng">English (eng)</option>
              <option value="hin">Hindi (hin)</option>
              <option value="eng+hin">English + Hindi</option>
            </select>
            <Button onClick={handleExtract} disabled={processing || !files.length}>
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              {processing ? `Extracting (${progress}%)` : 'Extract Text'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={async () => {
                if (workerRef.current) {
                  await workerRef.current.terminate().catch(() => {});
                  workerRef.current = null;
                }
                setProcessing(false);
                setFiles([]);
                setText('');
                setProgress(0);
              }}
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            OCR accuracy depends on image resolution, lighting, and font clarity. Review extracted
            text before using it.
          </p>
        </CardContent>
      </Card>

      {text && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Extracted Text (Editable)</CardTitle>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => copyToClipboard(text).then(() => toast.success('Copied.'))}>
                <Copy className="h-4 w-4" /> Copy
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => downloadBlob(new Blob([text], { type: 'text/plain' }), 'ocr-output.txt')}
              >
                <Download className="h-4 w-4" /> Download .txt
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <textarea
              rows={8}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full rounded-md border border-input bg-background p-3 text-sm"
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
