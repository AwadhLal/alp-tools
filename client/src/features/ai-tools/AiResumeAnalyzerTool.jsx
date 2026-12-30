import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { AiPrivacyConsent } from '@/components/tools/AiPrivacyConsent';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function AiResumeAnalyzerTool() {
  const { user } = useAuthStore();
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [consented, setConsented] = useState(false);
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState(null);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!consented) {
      toast.error('Please accept the AI privacy notice first.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest('/ai/resume-analyzer', {
        method: 'POST',
        body: { resumeText, jobDescription },
      });
      setOutput(res.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-lg">AI Resume Analyzer</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleAnalyze} className="space-y-4">
            <textarea
              rows={6}
              required
              minLength={30}
              placeholder="Paste your resume text (min 30 chars)..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              className="w-full rounded border p-3 text-sm bg-background"
            />
            <textarea
              rows={5}
              required
              minLength={20}
              placeholder="Paste target job description (min 20 chars)..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="w-full rounded border p-3 text-sm bg-background"
            />
            <AiPrivacyConsent consented={consented} onConsentChange={setConsented} />
            <Button type="submit" disabled={loading || !user || !consented}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Analyze Resume
            </Button>
          </form>
        </CardContent>
      </Card>

      {output?.result && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Heuristic Match Score: {output.result.heuristicMatchScore}%
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <p className="text-xs text-muted-foreground">{output.disclaimer}</p>
            <div>
              <p className="font-semibold mb-1">Matched Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {output.result.matchedSkills.map((s) => <Badge key={s}>{s}</Badge>)}
              </div>
            </div>
            <div>
              <p className="font-semibold mb-1">Missing Keywords</p>
              <div className="flex flex-wrap gap-1.5">
                {output.result.missingKeywords.map((k) => <Badge key={k} variant="outline">{k}</Badge>)}
              </div>
            </div>
            <div>
              <p className="font-semibold mb-1">Suggestions</p>
              <ul className="list-disc pl-5 space-y-1">
                {output.result.suggestions.map((sug, i) => <li key={i}>{sug}</li>)}
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
