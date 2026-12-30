import { useState } from 'react';
import { Copy, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { copyToClipboard } from '@/utils/fileHelpers';
import { AiPrivacyConsent } from '@/components/tools/AiPrivacyConsent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AiEmailWriterTool() {
  const { user } = useAuthStore();
  const [purpose, setPurpose] = useState('');
  const [recipientContext, setRecipientContext] = useState('');
  const [tone, setTone] = useState('formal');
  const [length, setLength] = useState('medium');
  const [consented, setConsented] = useState(false);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest('/ai/email-writer', {
        method: 'POST',
        body: { purpose, recipientContext, tone, length },
      });
      setDraft(res.data.result);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle className="text-lg">AI Email Writer</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleGenerate} className="space-y-3">
          <Input required minLength={5} placeholder="Email purpose (e.g. Follow up after interview)" value={purpose} onChange={(e) => setPurpose(e.target.value)} />
          <Input placeholder="Recipient context (e.g. Hiring Manager)" value={recipientContext} onChange={(e) => setRecipientContext(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <select value={tone} onChange={(e) => setTone(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
              <option value="formal">Formal</option>
              <option value="friendly">Friendly</option>
              <option value="concise">Concise</option>
              <option value="persuasive">Persuasive</option>
            </select>
            <select value={length} onChange={(e) => setLength(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
              <option value="short">Short</option>
              <option value="medium">Medium</option>
              <option value="detailed">Detailed</option>
            </select>
          </div>
          <AiPrivacyConsent consented={consented} onConsentChange={setConsented} />
          <Button type="submit" disabled={loading || !user || !consented}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Generate Draft
          </Button>
        </form>

        {draft && (
          <div className="space-y-2 pt-2">
            <textarea rows={8} value={draft} onChange={(e) => setDraft(e.target.value)} className="w-full rounded border p-3 text-sm bg-background" />
            <Button size="sm" variant="outline" onClick={() => copyToClipboard(draft).then(() => toast.success('Copied draft.'))}>
              <Copy className="h-4 w-4" /> Copy Draft
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
