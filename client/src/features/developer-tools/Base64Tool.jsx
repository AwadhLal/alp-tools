import { useState } from 'react';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { copyToClipboard } from '@/utils/fileHelpers';
import { decodeBase64Utf8, encodeBase64Utf8 } from '@/utils/toolEngines/devEngines';

export default function Base64Tool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const handleEncode = () => {
    try {
      setOutput(encodeBase64Utf8(input));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDecode = () => {
    try {
      setOutput(decodeBase64Utf8(input));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Base64 Encoder & Decoder (UTF-8)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <textarea
          rows={5}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter text or Base64 string..."
          className="w-full rounded-md border border-input bg-background p-3 font-mono text-sm"
        />
        <div className="flex gap-3">
          <Button onClick={handleEncode}>Encode to Base64</Button>
          <Button variant="outline" onClick={handleDecode}>Decode from Base64</Button>
        </div>
        <textarea
          readOnly
          rows={5}
          value={output}
          placeholder="Output..."
          className="w-full rounded-md border border-input bg-muted/40 p-3 font-mono text-sm"
        />
        <Button
          size="sm"
          variant="outline"
          disabled={!output}
          onClick={() => copyToClipboard(output).then(() => toast.success('Copied.'))}
        >
          <Copy className="h-4 w-4" /> Copy Output
        </Button>
      </CardContent>
    </Card>
  );
}
