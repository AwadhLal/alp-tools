import { useState } from 'react';
import QRCode from 'qrcode';
import { Download, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob } from '@/utils/fileHelpers';

export default function QrCodeGeneratorTool() {
  const [mode, setMode] = useState('url');
  const [text, setText] = useState('https://alptools.example.com');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiSecurity, setWifiSecurity] = useState('WPA');
  const [size, setSize] = useState(256);
  const [darkColor, setDarkColor] = useState('#0f172a');
  const [lightColor, setLightColor] = useState('#ffffff');
  const [pngUrl, setPngUrl] = useState('');
  const [svgMarkup, setSvgMarkup] = useState('');

  const buildPayload = () => {
    if (mode === 'wifi') {
      if (!wifiSsid.trim()) throw new Error('Wi-Fi network name (SSID) is required.');
      return `WIFI:T:${wifiSecurity};S:${wifiSsid};P:${wifiPass};;`;
    }
    if (!text.trim()) throw new Error('Please enter content for the QR code.');
    if (mode === 'email') return `mailto:${text.trim()}`;
    if (mode === 'phone') return `tel:${text.trim()}`;
    return text.trim();
  };

  const handleGenerate = async () => {
    try {
      const payload = buildPayload();
      const opts = {
        width: size,
        margin: 2,
        color: { dark: darkColor, light: lightColor },
      };
      const [dataUrl, svg] = await Promise.all([
        QRCode.toDataURL(payload, opts),
        QRCode.toString(payload, { ...opts, type: 'svg' }),
      ]);
      setPngUrl(dataUrl);
      setSvgMarkup(svg);
      toast.success('QR code generated locally.');
    } catch (err) {
      toast.error(err?.message || 'Failed to generate QR code.');
    }
  };

  const handleDownloadPng = async () => {
    const res = await fetch(pngUrl);
    const blob = await res.blob();
    downloadBlob(blob, 'alp-qr-code.png');
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml' });
    downloadBlob(blob, 'alp-qr-code.svg');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">QR Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'url', label: 'URL / Text' },
              { id: 'email', label: 'Email' },
              { id: 'phone', label: 'Phone' },
              { id: 'wifi', label: 'Wi-Fi' },
            ].map((tab) => (
              <Button
                key={tab.id}
                type="button"
                size="sm"
                variant={mode === tab.id ? 'default' : 'outline'}
                onClick={() => setMode(tab.id)}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          {mode === 'wifi' ? (
            <div className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="wifi-ssid" className="text-sm font-medium">Network Name (SSID)</label>
                <Input
                  id="wifi-ssid"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="MyNetwork"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="wifi-pass" className="text-sm font-medium">Password</label>
                <Input
                  id="wifi-pass"
                  type="text"
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="wifi-sec" className="text-sm font-medium">Security</label>
                <select
                  id="wifi-sec"
                  value={wifiSecurity}
                  onChange={(e) => setWifiSecurity(e.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="WPA">WPA/WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">None</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="qr-input" className="text-sm font-medium">
                {mode === 'email' ? 'Email Address' : mode === 'phone' ? 'Phone Number' : 'URL or Text'}
              </label>
              <Input
                id="qr-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={
                  mode === 'email'
                    ? 'user@example.com'
                    : mode === 'phone'
                    ? '+919876543210'
                    : 'https://...'
                }
              />
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label htmlFor="qr-size" className="text-sm font-medium">Size (px)</label>
              <Input
                id="qr-size"
                type="number"
                min="128"
                max="1024"
                step="32"
                value={size}
                onChange={(e) => setSize(Number(e.target.value) || 256)}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="qr-dark" className="text-sm font-medium">Foreground</label>
              <Input
                id="qr-dark"
                type="color"
                value={darkColor}
                onChange={(e) => setDarkColor(e.target.value)}
                className="p-1"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="qr-light" className="text-sm font-medium">Background</label>
              <Input
                id="qr-light"
                type="color"
                value={lightColor}
                onChange={(e) => setLightColor(e.target.value)}
                className="p-1"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={handleGenerate}>Generate QR Code</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setPngUrl('');
                setSvgMarkup('');
              }}
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Preview & Export</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center space-y-4 min-h-[260px]">
          {pngUrl ? (
            <>
              <img src={pngUrl} alt="Generated QR Code" className="rounded border bg-white p-2" />
              <div className="flex gap-3">
                <Button size="sm" onClick={handleDownloadPng}>
                  <Download className="h-4 w-4" /> Download PNG
                </Button>
                <Button size="sm" variant="outline" onClick={handleDownloadSvg}>
                  <Download className="h-4 w-4" /> Download SVG
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Configure your content and click &quot;Generate QR Code&quot;.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
