import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { AiPrivacyConsent } from '@/components/tools/AiPrivacyConsent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AiDocumentAssistantTool() {
  const { user } = useAuthStore();
  const [documentText, setDocumentText] = useState('');
  const [question, setQuestion] = useState('');
  const [consented, setConsented] = useState(false);
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState('');

  const handleAsk = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest('/ai/document-assistant', {
        method: 'POST',
        body: { documentText, question },
      });
      setAnswer(res.data.result);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle className="text-lg">AI Document Assistant</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleAsk} className="space-y-3">
          <textarea
            rows={7}
            required
            minLength={20}
            placeholder="Paste extracted document text (min 20 chars)..."
            value={documentText}
            onChange={(e) => setDocumentText(e.target.value)}
            className="w-full rounded border p-3 text-sm bg-background"
          />
          <Input
            required
            minLength={3}
            placeholder="Ask a question about this document..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <AiPrivacyConsent consented={consented} onConsentChange={setConsented} />
          <Button type="submit" disabled={loading || !user || !consented}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Ask Document
          </Button>
          <p className="text-xs text-muted-foreground">
            Document text is treated as untrusted content and is not stored on our servers.
          </p>
        </form>
        {answer && (
          <div className="rounded border bg-muted/40 p-4 text-sm whitespace-pre-wrap">
            {answer}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
