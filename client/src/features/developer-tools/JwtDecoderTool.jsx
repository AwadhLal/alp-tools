import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { decodeJwt } from '@/utils/toolEngines/devEngines';

export default function JwtDecoderTool() {
  const [token, setToken] = useState('');
  const [decoded, setDecoded] = useState(null);

  const handleDecode = () => {
    try {
      setDecoded(decodeJwt(token));
    } catch (err) {
      setDecoded(null);
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">JWT Decoder (Local Only)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <textarea
            rows={4}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste JWT (header.payload.signature)..."
            className="w-full rounded-md border border-input bg-background p-3 font-mono text-sm"
          />
          <Button onClick={handleDecode}>Decode JWT</Button>
          <p className="text-xs text-muted-foreground">
            Tokens are decoded strictly in your browser and never sent to any server or logged.
            Decoding does NOT verify cryptographic authenticity.
          </p>
        </CardContent>
      </Card>

      {decoded && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Header</CardTitle></CardHeader>
            <CardContent>
              <pre className="rounded bg-muted p-3 text-xs overflow-auto">
                {JSON.stringify(decoded.header, null, 2)}
              </pre>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Payload {decoded.expiresAt ? `(${decoded.isExpired ? 'Expired' : 'Valid'} — exp: ${decoded.expiresAt})` : ''}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="rounded bg-muted p-3 text-xs overflow-auto">
                {JSON.stringify(decoded.payload, null, 2)}
              </pre>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
