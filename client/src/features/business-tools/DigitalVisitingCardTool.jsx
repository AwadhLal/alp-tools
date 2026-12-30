import { useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob } from '@/utils/fileHelpers';
import { generateVCard } from '@/utils/toolEngines/businessEngines';

export default function DigitalVisitingCardTool() {
  const [name, setName] = useState('Awadh Lal');
  const [organization, setOrganization] = useState('ALP Tools');
  const [title, setTitle] = useState('Founder');
  const [phone, setPhone] = useState('+91 9876543210');
  const [email, setEmail] = useState('contact@alptools.example.com');
  const [website, setWebsite] = useState('https://alptools.example.com');
  const [qrUrl, setQrUrl] = useState('');

  const vcardText = generateVCard({ name, organization, title, phone, email, website });

  const handleGenerateQr = async () => {
    const url = await QRCode.toDataURL(vcardText, { width: 220, margin: 2 });
    setQrUrl(url);
    toast.success('vCard QR code generated locally.');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader><CardTitle className="text-lg">Visiting Card Details</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Input placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Business / Organization" value={organization} onChange={(e) => setOrganization(e.target.value)} />
          <Input placeholder="Role / Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input placeholder="Website" value={website} onChange={(e) => setWebsite(e.target.value)} />
          <div className="flex flex-wrap gap-2 pt-2">
            <Button onClick={handleGenerateQr}>Generate QR Code</Button>
            <Button
              variant="outline"
              onClick={() => downloadBlob(new Blob([vcardText], { type: 'text/vcard' }), 'contact.vcf')}
            >
              <Download className="h-4 w-4" /> Download vCard (.vcf)
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Card Preview</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border bg-card p-6 space-y-1">
            <p className="text-xl font-bold">{name}</p>
            <p className="text-sm text-primary font-medium">{title} — {organization}</p>
            <p className="text-sm text-muted-foreground pt-2">{phone}</p>
            <p className="text-sm text-muted-foreground">{email}</p>
            <p className="text-sm text-muted-foreground">{website}</p>
          </div>
          {qrUrl && <img src={qrUrl} alt="vCard QR" className="rounded border bg-white p-2" />}
        </CardContent>
      </Card>
    </div>
  );
}
