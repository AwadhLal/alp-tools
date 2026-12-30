import { useState } from 'react';
import { Copy, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { copyToClipboard } from '@/utils/fileHelpers';
import { AiPrivacyConsent } from '@/components/tools/AiPrivacyConsent';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AiTextSummarizerTool() {
  const { user } = useAuthStore();
  const [text, setText] = useState('');
  const [length, setLength] = useState('medium');
  const [format, setFormat] = useState('bullet_points');
  const [consented, setConsented] = useState(false);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState('');

  const handleSummarize = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest('/ai/summarizer', {
        method: 'POST',
        body: { text, length, format },
      });
      setSummary(res.data.result);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle className="text-lg">AI Text Summarizer</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSummarize} className="space-y-3">
          <textarea
            rows={7}
            required
            minLength={50}
            placeholder="Paste text to summarize (min 50 chars)..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full rounded border p-3 text-sm bg-background"
          />
          <div className="grid grid-cols-2 gap-3">
            <select value={length} onChange={(e) => setLength(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
              <option value="short">Short</option>
              <option value="medium">Medium</option>
              <option value="detailed">Detailed</option>
            </select>
            <select value={format} onChange={(e) => setFormat(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
              <option value="bullet_points">Bullet Points</option>
              <option value="paragraphs">Paragraphs</option>
            </select>
          </div>
          <AiPrivacyConsent consented={consented} onConsentChange={setConsented} />
          <Button type="submit" disabled={loading || !user || !consented}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Summarize
          </Button>
        </form>
        {summary && (
          <div className="space-y-2">
            <textarea readOnly rows={6} value={summary} className="w-full rounded border p-3 text-sm bg-muted/40" />
            <Button size="sm" variant="outline" onClick={() => copyToClipboard(summary).then(() => toast.success('Copied.'))}>
              <Copy className="h-4 w-4" /> Copy
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
