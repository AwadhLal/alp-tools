import { useEffect, useRef, useState } from 'react';
import { Download, Eye, EyeOff, Loader2, Lock, RotateCcw, X } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob, formatBytes } from '@/utils/fileHelpers';

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

export default function ProtectPdfTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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

  const handleProtect = async () => {
    if (!files.length) return;
    if (password.length < 4 || password.length > 128) {
      toast.error('Password must be between 4 and 128 characters.');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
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

      const res = await fetch(`${API_BASE}/processing/pdf/protect`, {
        method: 'POST',
        body: form,
        credentials: 'include',
        signal: controller.signal,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        throw new Error(errJson?.message || `Encryption failed (${res.status})`);
      }

      const blob = await res.blob();
      setResult({
        blob,
        url: URL.createObjectURL(blob),
        filename: `protected-${files[0].name}`,
        size: blob.size,
      });
      toast.success('PDF encrypted with AES-256.');
    } catch (err) {
      if (err.name === 'AbortError') {
        toast.info('PDF encryption cancelled.');
      } else {
        toast.error(err.message || 'Could not protect PDF.');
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
    setConfirmPassword('');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Upload PDF &amp; Set Password</CardTitle>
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
            label="Drop a PDF document to encrypt"
            onError={(msg) => toast.error(msg)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="protect-pw" className="text-sm font-medium">
                Password (AES-256)
              </label>
              <div className="relative">
                <Input
                  id="protect-pw"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 4 characters"
                  autoComplete="new-password"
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
            <div className="space-y-1.5">
              <label htmlFor="protect-pw-confirm" className="text-sm font-medium">
                Confirm Password
              </label>
              <Input
                id="protect-pw-confirm"
                type={showPw ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                autoComplete="new-password"
              />
            </div>
          </div>

          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Passwords are never stored, logged, or saved in analytics. Store your password safely—lost
            passwords cannot be recovered.
          </p>

          <div className="flex flex-wrap gap-3">
            <Button onClick={handleProtect} disabled={processing || !files.length}>
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              {processing ? 'Encrypting...' : 'Protect PDF'}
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
              <p className="text-muted-foreground">AES-256 Encrypted • {formatBytes(result.size)}</p>
            </div>
            <Button onClick={() => downloadBlob(result.blob, result.filename)}>
              <Download className="h-4 w-4" /> Download Protected PDF
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
