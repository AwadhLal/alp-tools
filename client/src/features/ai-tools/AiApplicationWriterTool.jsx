import { useState } from 'react';
import { Copy, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { copyToClipboard } from '@/utils/fileHelpers';
import { AiPrivacyConsent } from '@/components/tools/AiPrivacyConsent';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AiApplicationWriterTool() {
  const { user } = useAuthStore();
  const [applicationType, setApplicationType] = useState('leave');
  const [tone, setTone] = useState('formal');
  const [details, setDetails] = useState('');
  const [consented, setConsented] = useState(false);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest('/ai/application-writer', {
        method: 'POST',
        body: { applicationType, tone, details },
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
      <CardHeader><CardTitle className="text-lg">AI Application Writer</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <select value={applicationType} onChange={(e) => setApplicationType(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
              <option value="leave">Leave Application</option>
              <option value="college">College Application</option>
              <option value="job">Job Application</option>
              <option value="formal_request">Formal Request</option>
              <option value="custom">Custom</option>
            </select>
            <select value={tone} onChange={(e) => setTone(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
              <option value="formal">Formal</option>
              <option value="polite">Polite</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <textarea
            rows={5}
            required
            minLength={10}
            placeholder="Describe dates, reason, recipient, and key details..."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="w-full rounded border p-3 text-sm bg-background"
          />
          <AiPrivacyConsent consented={consented} onConsentChange={setConsented} />
          <Button type="submit" disabled={loading || !user || !consented}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Generate Application
          </Button>
        </form>
        {draft && (
          <div className="space-y-2">
            <textarea rows={7} value={draft} onChange={(e) => setDraft(e.target.value)} className="w-full rounded border p-3 text-sm bg-background" />
            <Button size="sm" variant="outline" onClick={() => copyToClipboard(draft).then(() => toast.success('Copied.'))}>
              <Copy className="h-4 w-4" /> Copy
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
