import { useState } from 'react';
import { Copy, Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { copyToClipboard, downloadBlob } from '@/utils/fileHelpers';
import { convertTextCase } from '@/utils/toolEngines/utilityEngines';

const CASES = [
  ['upper', 'UPPERCASE'],
  ['lower', 'lowercase'],
  ['title', 'Title Case'],
  ['sentence', 'Sentence case'],
  ['camel', 'camelCase'],
  ['snake', 'snake_case'],
  ['kebab', 'kebab-case'],
];

export default function TextCaseConverterTool() {
  const [text, setText] = useState('ALP Tools makes digital tasks simple.');

  return (
    <Card>
      <CardHeader><CardTitle className="text-lg">Text Case Converter</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <textarea
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded border p-3 text-sm bg-background"
        />
        <div className="flex flex-wrap gap-2">
          {CASES.map(([id, label]) => (
            <Button key={id} size="sm" variant="outline" onClick={() => setText(convertTextCase(text, id))}>
              {label}
            </Button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => copyToClipboard(text).then(() => toast.success('Copied.'))}>
            <Copy className="h-4 w-4" /> Copy
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => downloadBlob(new Blob([text], { type: 'text/plain' }), 'converted-text.txt')}
          >
            <Download className="h-4 w-4" /> Download .txt
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
