import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function HtmlPreviewTool() {
  const [html, setHtml] = useState('<h2>Hello ALP Tools</h2>\n<p>Sandboxed live preview.</p>');
  const [css, setCss] = useState('body { font-family: sans-serif; padding: 16px; color: #0f172a; }');
  const [enableJs, setEnableJs] = useState(false);

  const srcDoc = `<!doctype html><html><head><style>${css}</style></head><body>${html}</body></html>`;

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={enableJs}
          onChange={(e) => setEnableJs(e.target.checked)}
        />
        Enable sandboxed JavaScript (disabled by default; parent DOM &amp; cookies remain isolated)
      </label>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">HTML</CardTitle></CardHeader>
            <CardContent>
              <textarea
                rows={7}
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                className="w-full rounded border p-2 font-mono text-xs bg-background"
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">CSS</CardTitle></CardHeader>
            <CardContent>
              <textarea
                rows={5}
                value={css}
                onChange={(e) => setCss(e.target.value)}
                className="w-full rounded border p-2 font-mono text-xs bg-background"
              />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">Isolated Sandboxed Preview</CardTitle></CardHeader>
          <CardContent>
            <iframe
              title="Sandboxed HTML Preview"
              sandbox={enableJs ? 'allow-scripts' : ''}
              srcDoc={srcDoc}
              className="w-full h-96 rounded border bg-white"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
