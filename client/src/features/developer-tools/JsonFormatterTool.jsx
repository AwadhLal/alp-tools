import { useState } from 'react';
import { Copy, Download, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { copyToClipboard, downloadBlob } from '@/utils/fileHelpers';
import { formatJson } from '@/utils/toolEngines/jsonEngine';

export default function JsonFormatterTool() {
  const [input, setInput] = useState('{"platform":"ALP Tools","privacyFirst":true}');
  const [output, setOutput] = useState('');
  const [indent, setIndent] = useState(2);
  const [errorInfo, setErrorInfo] = useState(null);

  const runFormat = (mode) => {
    setErrorInfo(null);
    try {
      const res = formatJson(input, { mode, indent });
      if (res.valid) {
        setOutput(res.output);
      } else {
        setOutput('');
        setErrorInfo(res);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => runFormat('pretty')}>Format / Beautify</Button>
        <Button variant="outline" onClick={() => runFormat('minify')}>
          Minify
        </Button>
        <select
          aria-label="Indentation"
          value={indent}
          onChange={(e) => setIndent(e.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value={2}>2 spaces</option>
          <option value={4}>4 spaces</option>
          <option value="tab">Tab</option>
        </select>
        <Button
          variant="ghost"
          onClick={() => {
            setInput('');
            setOutput('');
            setErrorInfo(null);
          }}
        >
          <RotateCcw className="h-4 w-4" /> Clear
        </Button>
      </div>

      {errorInfo && (
        <div
          role="alert"
          className="rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive"
        >
          <strong>Invalid JSON:</strong> {errorInfo.error}
          {errorInfo.line ? ` (Line ${errorInfo.line}, Column ${errorInfo.column})` : ''}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Input JSON</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={14}
              aria-label="Input JSON"
              className="w-full rounded-md border border-input bg-background p-3 font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Formatted Output</CardTitle>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={!output}
                onClick={async () => {
                  await copyToClipboard(output);
                  toast.success('Copied JSON output.');
                }}
              >
                <Copy className="h-4 w-4" /> Copy
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={!output}
                onClick={() =>
                  downloadBlob(new Blob([output], { type: 'application/json' }), 'formatted.json')
                }
              >
                <Download className="h-4 w-4" /> Download
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <textarea
              readOnly
              value={output}
              rows={14}
              aria-label="Formatted JSON output"
              className="w-full rounded-md border border-input bg-muted/40 p-3 font-mono text-sm"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
