import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { analyzeTextCounts } from '@/utils/toolEngines/studentEngines';

export default function WordCounterTool() {
  const [text, setText] = useState('');
  const stats = analyzeTextCounts(text);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          ['Words', stats.words],
          ['Characters', stats.charactersWithSpaces],
          ['No Spaces', stats.charactersWithoutSpaces],
          ['Sentences', stats.sentences],
          ['Paragraphs', stats.paragraphs],
          ['Read Time', `${stats.readingTimeMinutes} min`],
        ].map(([label, val]) => (
          <Card key={label}>
            <CardHeader className="p-4">
              <p className="text-xs text-muted-foreground">{label}</p>
              <CardTitle className="text-xl">{val}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          <textarea
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type text here (Unicode-aware)..."
            aria-label="Text to count"
            className="w-full rounded-md border border-input bg-background p-3 text-sm"
          />
        </CardContent>
      </Card>
    </div>
  );
}
