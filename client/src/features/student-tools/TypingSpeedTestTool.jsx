import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const PASSAGE =
  'Privacy-first software processes your documents locally whenever possible so your personal files stay under your control.';

export default function TypingSpeedTestTool() {
  const [duration, setDuration] = useState(60);
  const [timeLeft, setTimeLeft] = useState(60);
  const [running, setRunning] = useState(false);
  const [typed, setTyped] = useState('');

  useEffect(() => {
    if (!running) return undefined;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setRunning(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const handleType = (val) => {
    if (!running && timeLeft > 0 && val.length > 0) setRunning(true);
    setTyped(val);
    if (val.length >= PASSAGE.length) setRunning(false);
  };

  const reset = (sec = duration) => {
    setRunning(false);
    setDuration(sec);
    setTimeLeft(sec);
    setTyped('');
  };

  const elapsedMin = Math.max(1 / 60, (duration - timeLeft) / 60);
  let correctChars = 0;
  for (let i = 0; i < typed.length; i += 1) {
    if (typed[i] === PASSAGE[i]) correctChars += 1;
  }
  const wpm = Math.round(correctChars / 5 / elapsedMin);
  const accuracy = typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 100;

  return (
    <Card className="max-w-2xl">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Typing Speed Test</CardTitle>
        <div className="flex gap-2">
          {[30, 60].map((s) => (
            <Button key={s} size="sm" variant={duration === s ? 'default' : 'outline'} onClick={() => reset(s)}>
              {s}s
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-6 text-sm font-medium">
          <span>Time: {timeLeft}s</span>
          <span>WPM: {wpm}</span>
          <span>Accuracy: {accuracy}%</span>
        </div>

        <p className="rounded bg-muted p-4 font-mono text-sm leading-relaxed select-none">
          {[...PASSAGE].map((ch, idx) => {
            let cls = 'text-muted-foreground';
            if (idx < typed.length) {
              cls = typed[idx] === ch ? 'text-primary' : 'bg-destructive/20 text-destructive';
            }
            return <span key={idx} className={cls}>{ch}</span>;
          })}
        </p>

        <textarea
          rows={3}
          disabled={timeLeft === 0}
          value={typed}
          onChange={(e) => handleType(e.target.value)}
          placeholder="Start typing the passage above..."
          className="w-full rounded-md border border-input bg-background p-3 font-mono text-sm"
        />

        <Button variant="outline" onClick={() => reset(duration)}>
          <RotateCcw className="h-4 w-4" /> Restart
        </Button>
      </CardContent>
    </Card>
  );
}
