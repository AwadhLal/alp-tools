import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { AiPrivacyConsent } from '@/components/tools/AiPrivacyConsent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AiInterviewAssistantTool() {
  const { user } = useAuthStore();
  const [role, setRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('junior');
  const [focusArea, setFocusArea] = useState('');
  const [consented, setConsented] = useState(false);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest('/ai/interview-assistant', {
        method: 'POST',
        body: { role, experienceLevel, focusArea },
      });
      setQuestions(res.data.result?.questions || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-lg">AI Interview Assistant</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input required minLength={2} placeholder="Target Role (e.g. React Developer)" value={role} onChange={(e) => setRole(e.target.value)} />
              <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
                <option value="fresher">Fresher</option>
                <option value="junior">Junior (1-3 yrs)</option>
                <option value="mid">Mid-level</option>
                <option value="senior">Senior</option>
              </select>
            </div>
            <Input placeholder="Focus area (e.g. REST APIs, System Design, HR)" value={focusArea} onChange={(e) => setFocusArea(e.target.value)} />
            <AiPrivacyConsent consented={consented} onConsentChange={setConsented} />
            <Button type="submit" disabled={loading || !user || !consented}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Generate Practice Questions
            </Button>
          </form>
        </CardContent>
      </Card>

      {questions.map((q, idx) => (
        <Card key={idx}>
          <CardHeader><CardTitle className="text-base">Q{idx + 1}: {q.question}</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><strong>Sample Answer:</strong> {q.sampleAnswer}</p>
            <p className="text-xs text-muted-foreground"><strong>Tip:</strong> {q.tip}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
