import { useState } from 'react';
import { Copy, Download, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { copyToClipboard, downloadBlob } from '@/utils/fileHelpers';

function generateBatch(count) {
  const safeCount = Math.min(100, Math.max(1, Number(count) || 1));
  return Array.from({ length: safeCount }, () => crypto.randomUUID());
}

export default function UuidGeneratorTool() {
  const [count, setCount] = useState(5);
  const [uuids, setUuids] = useState(() => generateBatch(5));

  const textOutput = uuids.join('\n');

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="text-lg">UUID v4 Generator (Web Crypto)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            type="number"
            min="1"
            max="100"
            value={count}
            onChange={(e) => setCount(e.target.value)}
            className="w-28"
            aria-label="UUID count"
          />
          <Button onClick={() => setUuids(generateBatch(count))}>
            <RefreshCw className="h-4 w-4" /> Generate
          </Button>
          <Button
            variant="outline"
            onClick={() => copyToClipboard(textOutput).then(() => toast.success('Copied UUIDs.'))}
          >
            <Copy className="h-4 w-4" /> Copy All
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              downloadBlob(new Blob([textOutput], { type: 'text/plain' }), 'uuids.txt')
            }
          >
            <Download className="h-4 w-4" /> Download .txt
          </Button>
        </div>

        <textarea
          readOnly
          rows={Math.min(12, uuids.length + 1)}
          value={textOutput}
          className="w-full rounded-md border border-input bg-muted/40 p-3 font-mono text-sm"
        />
      </CardContent>
    </Card>
  );
}
