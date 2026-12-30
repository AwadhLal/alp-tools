import { useState } from 'react';
import { Copy, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { copyToClipboard } from '@/utils/fileHelpers';
import { AiPrivacyConsent } from '@/components/tools/AiPrivacyConsent';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AiGrammarCheckerTool() {
  const { user } = useAuthStore();
  const [text, setText] = useState('');
  const [consented, setConsented] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleCheck = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest('/ai/grammar-checker', { method: 'POST', body: { text } });
      setResult(res.data.result);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle className="text-lg">AI Grammar Checker</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleCheck} className="space-y-3">
          <textarea
            rows={6}
            required
            minLength={5}
            placeholder="Paste text to check grammar and clarity..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full rounded border p-3 text-sm bg-background"
          />
          <AiPrivacyConsent consented={consented} onConsentChange={setConsented} />
          <Button type="submit" disabled={loading || !user || !consented}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Check Grammar
          </Button>
        </form>
        {result && (
          <div className="space-y-3 text-sm">
            <textarea readOnly rows={5} value={result.correctedText} className="w-full rounded border p-3 bg-muted/40" />
            <Button size="sm" variant="outline" onClick={() => copyToClipboard(result.correctedText).then(() => toast.success('Copied.'))}>
              <Copy className="h-4 w-4" /> Copy Corrected Text
            </Button>
            {result.issues?.length > 0 && (
              <ul className="space-y-2">
                {result.issues.map((iss, i) => (
                  <li key={i} className="rounded border p-2.5">
                    <p><strong>{iss.original}</strong> → {iss.suggestion}</p>
                    <p className="text-xs text-muted-foreground">{iss.explanation}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
