import { useState } from 'react';
import { Copy, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { copyToClipboard } from '@/utils/fileHelpers';
import { generateSecurePassword } from '@/utils/toolEngines/passwordEngine';

export default function PasswordGeneratorTool() {
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [password, setPassword] = useState(() =>
    generateSecurePassword({ length: 16, uppercase: true, lowercase: true, numbers: true, symbols: true })
  );

  const handleGenerate = () => {
    try {
      const next = generateSecurePassword({
        length,
        uppercase,
        lowercase,
        numbers,
        symbols,
        excludeAmbiguous,
      });
      setPassword(next);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCopy = async () => {
    if (!password) return;
    await copyToClipboard(password);
    toast.success('Password copied to clipboard. Not saved anywhere.');
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="text-lg">Secure Password Generator (Web Crypto API)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex gap-2">
          <Input
            readOnly
            value={password}
            aria-label="Generated password"
            className="font-mono text-base"
          />
          <Button type="button" onClick={handleCopy} aria-label="Copy password">
            <Copy className="h-4 w-4" /> Copy
          </Button>
          <Button type="button" variant="outline" onClick={handleGenerate} aria-label="Regenerate">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <label htmlFor="pw-length" className="font-medium">
              Password Length
            </label>
            <span className="font-semibold">{length}</span>
          </div>
          <input
            id="pw-length"
            type="range"
            min="4"
            max="64"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} />
            Uppercase (A-Z)
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={lowercase} onChange={(e) => setLowercase(e.target.checked)} />
            Lowercase (a-z)
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={numbers} onChange={(e) => setNumbers(e.target.checked)} />
            Numbers (0-9)
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} />
            Symbols (!@#$...)
          </label>
          <label className="flex items-center gap-2 sm:col-span-2">
            <input
              type="checkbox"
              checked={excludeAmbiguous}
              onChange={(e) => setExcludeAmbiguous(e.target.checked)}
            />
            Exclude ambiguous characters (0, O, 1, l, I)
          </label>
        </div>

        <p className="text-xs text-muted-foreground">
          Generated locally using cryptographically secure randomness. Passwords are never saved or
          transmitted.
        </p>
      </CardContent>
    </Card>
  );
}
