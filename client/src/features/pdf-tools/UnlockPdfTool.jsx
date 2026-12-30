import { useEffect, useRef, useState } from 'react';
import { Download, Eye, EyeOff, Loader2, RotateCcw, Unlock, X } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob, formatBytes } from '@/utils/fileHelpers';

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

export default function UnlockPdfTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleUnlock = async () => {
    if (!files.length) return;
    if (!password) {
      toast.error('Please enter the current PDF password.');
      return;
    }

    setProcessing(true);
    if (result?.url) URL.revokeObjectURL(result.url);
    setResult(null);

    const controller = new window.AbortController();
    abortRef.current = controller;

    try {
      const form = new FormData();
      form.append('file', files[0]);
      form.append('password', password);

      const res = await fetch(`${API_BASE}/processing/pdf/unlock`, {
        method: 'POST',
        body: form,
        credentials: 'include',
        signal: controller.signal,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        throw new Error(errJson?.message || `Unlock failed (${res.status})`);
      }

      const blob = await res.blob();
      setResult({
        blob,
        url: URL.createObjectURL(blob),
        filename: `unlocked-${files[0].name}`,
        size: blob.size,
      });
      toast.success('PDF unlocked successfully.');
    } catch (err) {
      if (err.name === 'AbortError') {
        toast.info('PDF unlock cancelled.');
      } else {
        toast.error(err.message || 'Could not unlock PDF.');
      }
    } finally {
      abortRef.current = null;
      setProcessing(false);
    }
  };

  const handleReset = () => {
    if (abortRef.current) abortRef.current.abort();
    if (result?.url) URL.revokeObjectURL(result.url);
    setResult(null);
    setFiles([]);
    setPassword('');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Upload Encrypted PDF &amp; Enter Password</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            files={files}
            onFilesChange={(next) => {
              if (result?.url) URL.revokeObjectURL(result.url);
              setResult(null);
              setFiles(next);
            }}
            acceptedFormats={tool.acceptedFormats}
            maxFileSizeMB={tool.maxFileSizeMB}
            multiple={false}
            label="Drop a password-protected PDF document"
            onError={(msg) => toast.error(msg)}
          />

          <div className="space-y-1.5 max-w-sm">
            <label htmlFor="unlock-pw" className="text-sm font-medium">
              Current PDF Password
            </label>
            <div className="relative">
              <Input
                id="unlock-pw"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter authorized password"
                autoComplete="off"
              />
              <button
                type="button"
                aria-label={showPw ? 'Hide password' : 'Show password'}
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Only use this tool on documents you own or are authorized to decrypt. No password
            cracking is performed and passwords are never saved.
          </p>

          <div className="flex flex-wrap gap-3">
            <Button onClick={handleUnlock} disabled={processing || !files.length}>
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              {processing ? 'Unlocking...' : 'Unlock PDF'}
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

      {result && (
        <Card>
          <CardContent className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-sm">
              <p className="font-semibold">{result.filename}</p>
              <p className="text-muted-foreground">Encryption Removed • {formatBytes(result.size)}</p>
            </div>
            <Button onClick={() => downloadBlob(result.blob, result.filename)}>
              <Download className="h-4 w-4" /> Download Unlocked PDF
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
