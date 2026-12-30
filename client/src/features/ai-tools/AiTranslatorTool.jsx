import { useState } from 'react';
import { Copy, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { copyToClipboard } from '@/utils/fileHelpers';
import { AiPrivacyConsent } from '@/components/tools/AiPrivacyConsent';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AiTranslatorTool() {
  const { user } = useAuthStore();
  const [text, setText] = useState('');
  const [sourceLanguage, setSourceLanguage] = useState('English');
  const [targetLanguage, setTargetLanguage] = useState('Hindi');
  const [consented, setConsented] = useState(false);
  const [loading, setLoading] = useState(false);
  const [translated, setTranslated] = useState('');

  const handleTranslate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest('/ai/translator', {
        method: 'POST',
        body: { text, sourceLanguage, targetLanguage },
      });
      setTranslated(res.data.result);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle className="text-lg">AI Translator (English / Hindi &amp; More)</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleTranslate} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <select value={sourceLanguage} onChange={(e) => setSourceLanguage(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
              <option value="Auto-detect">Auto-detect</option>
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
            </select>
            <select value={targetLanguage} onChange={(e) => setTargetLanguage(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
              <option value="Hindi">Hindi</option>
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
            </select>
          </div>
          <textarea
            rows={5}
            required
            placeholder="Enter text to translate..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full rounded border p-3 text-sm bg-background"
          />
          <AiPrivacyConsent consented={consented} onConsentChange={setConsented} />
          <Button type="submit" disabled={loading || !user || !consented}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Translate
          </Button>
          <p className="text-xs text-muted-foreground">
            AI translations may contain errors or nuance differences. Verify critical translations.
          </p>
        </form>
        {translated && (
          <div className="space-y-2">
            <textarea rows={5} value={translated} onChange={(e) => setTranslated(e.target.value)} className="w-full rounded border p-3 text-sm bg-background" />
            <Button size="sm" variant="outline" onClick={() => copyToClipboard(translated).then(() => toast.success('Copied.'))}>
              <Copy className="h-4 w-4" /> Copy
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
