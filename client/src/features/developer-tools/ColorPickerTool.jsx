import { useState } from 'react';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { copyToClipboard } from '@/utils/fileHelpers';
import { calculateContrastRatio, hexToRgb, rgbToHsl } from '@/utils/toolEngines/devEngines';

export default function ColorPickerTool() {
  const [hex, setHex] = useState('#2563EB');
  const [bgHex, setBgHex] = useState('#F8FAFC');

  let rgb = { r: 37, g: 99, b: 235 };
  let hsl = { h: 221, s: 83, l: 53 };
  let ratio = 4.6;
  try {
    rgb = hexToRgb(hex);
    hsl = rgbToHsl(rgb);
    ratio = calculateContrastRatio(hex, bgHex);
  } catch {
    // keep previous valid display while typing
  }

  const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Color Formats</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Input
              type="color"
              value={hex}
              onChange={(e) => setHex(e.target.value)}
              className="w-16 p-1"
              aria-label="Pick foreground color"
            />
            <Input value={hex} onChange={(e) => setHex(e.target.value)} aria-label="HEX value" />
          </div>
          {[
            ['HEX', hex],
            ['RGB', rgbStr],
            ['HSL', hslStr],
          ].map(([label, val]) => (
            <div key={label} className="flex items-center justify-between rounded border px-3 py-2 text-sm">
              <span><strong>{label}:</strong> {val}</span>
              <Button size="sm" variant="ghost" onClick={() => copyToClipboard(val).then(() => toast.success(`Copied ${label}`))}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">WCAG Contrast Checker</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium">Background:</label>
            <Input type="color" value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="w-16 p-1" />
            <Input value={bgHex} onChange={(e) => setBgHex(e.target.value)} />
          </div>
          <div className="rounded-lg border p-6 text-center font-semibold" style={{ backgroundColor: bgHex, color: hex }}>
            Sample Preview Text
          </div>
          <p className="text-sm">
            Contrast Ratio: <strong>{ratio}:1</strong>{' '}
            ({ratio >= 4.5 ? 'Passes WCAG AA Normal Text' : 'Below WCAG AA 4.5:1'})
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
