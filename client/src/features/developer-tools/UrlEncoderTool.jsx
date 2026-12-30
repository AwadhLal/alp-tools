import { useState } from 'react';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { copyToClipboard } from '@/utils/fileHelpers';

export default function UrlEncoderTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const handleEncode = () => setOutput(encodeURIComponent(input));
  const handleDecode = () => {
    try {
      setOutput(decodeURIComponent(input));
    } catch {
      toast.error('Malformed percent-encoded URL string.');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">URL Encoder & Decoder</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <textarea
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter URL or query parameter value..."
          className="w-full rounded border p-3 font-mono text-sm bg-background"
        />
        <div className="flex gap-3">
          <Button onClick={handleEncode}>Encode</Button>
          <Button variant="outline" onClick={handleDecode}>Decode</Button>
        </div>
        <textarea
          readOnly
          rows={4}
          value={output}
          className="w-full rounded border p-3 font-mono text-sm bg-muted/40"
        />
        <Button
          size="sm"
          variant="outline"
          disabled={!output}
          onClick={() => copyToClipboard(output).then(() => toast.success('Copied.'))}
        >
          <Copy className="h-4 w-4" /> Copy
        </Button>
      </CardContent>
    </Card>
  );
}
