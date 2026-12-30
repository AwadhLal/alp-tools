import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { evaluateRegex } from '@/utils/toolEngines/devEngines';

export default function RegexTesterTool() {
  const [pattern, setPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('Contact us at support@alptools.example.com or admin@example.org.');

  let matches = [];
  let error = '';
  try {
    matches = evaluateRegex(pattern, flags, text);
  } catch (err) {
    error = err.message;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Regex Tester</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <Input
            className="sm:col-span-3 font-mono"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            aria-label="Regex pattern"
          />
          <Input
            className="font-mono"
            value={flags}
            onChange={(e) => setFlags(e.target.value)}
            placeholder="Flags (g, i, m)"
            aria-label="Regex flags"
          />
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <textarea
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded-md border border-input bg-background p-3 font-mono text-sm"
        />

        <div className="space-y-2 text-sm">
          <p className="font-semibold">Matches ({matches.length})</p>
          <ul className="space-y-1">
            {matches.map((m, idx) => (
              <li key={idx} className="rounded border px-3 py-1.5 font-mono text-xs">
                #{idx + 1} at index {m.index}: <strong>{m.match}</strong>
                {m.groups.length > 0 ? ` | groups: ${JSON.stringify(m.groups)}` : ''}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
