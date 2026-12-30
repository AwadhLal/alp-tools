import { useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBlob } from '@/utils/fileHelpers';

export default function PassportPhotoTool({ tool }) {
  const [files, setFiles] = useState([]);
  const [widthMm, setWidthMm] = useState(35);
  const [heightMm, setHeightMm] = useState(45);
  const [dpi, setDpi] = useState(300);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [copies, setCopies] = useState(6);

  const renderPhotoDataUrl = async () => {
    const file = files[0];
    const url = URL.createObjectURL(file);
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    URL.revokeObjectURL(url);

    const pxW = Math.round((widthMm / 25.4) * dpi);
    const pxH = Math.round((heightMm / 25.4) * dpi);
    const canvas = document.createElement('canvas');
    canvas.width = pxW;
    canvas.height = pxH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, pxW, pxH);

    const scale = Math.max(pxW / img.naturalWidth, pxH / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, (pxW - dw) / 2, (pxH - dh) / 2, dw, dh);
    return canvas;
  };

  const handleExportJpg = async () => {
    if (!files.length) return;
    const canvas = await renderPhotoDataUrl();
    canvas.toBlob((blob) => downloadBlob(blob, 'passport-photo.jpg'), 'image/jpeg', 0.95);
    toast.success('Passport photo JPG exported.');
  };

  const handleExportSheetPdf = async () => {
    if (!files.length) return;
    const canvas = await renderPhotoDataUrl();
    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    const cols = Math.max(1, Math.floor(190 / (widthMm + 5)));
    for (let i = 0; i < copies; i += 1) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 10 + col * (widthMm + 5);
      const y = 10 + row * (heightMm + 5);
      if (y + heightMm > 285) break;
      pdf.addImage(dataUrl, 'JPEG', x, y, widthMm, heightMm);
    }
    pdf.save('passport-photo-sheet.pdf');
    toast.success('Printable A4 PDF sheet exported.');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Passport Size Photo Maker</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <FileDropzone
          files={files}
          onFilesChange={setFiles}
          acceptedFormats={tool.acceptedFormats}
          maxFileSizeMB={tool.maxFileSizeMB}
          multiple={false}
          onError={(msg) => toast.error(msg)}
        />
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label className="text-xs font-medium">Width (mm)</label>
            <Input type="number" min="10" max="100" value={widthMm} onChange={(e) => setWidthMm(Number(e.target.value) || 35)} />
          </div>
          <div>
            <label className="text-xs font-medium">Height (mm)</label>
            <Input type="number" min="10" max="100" value={heightMm} onChange={(e) => setHeightMm(Number(e.target.value) || 45)} />
          </div>
          <div>
            <label className="text-xs font-medium">DPI</label>
            <Input type="number" min="72" max="600" value={dpi} onChange={(e) => setDpi(Number(e.target.value) || 300)} />
          </div>
          <div>
            <label className="text-xs font-medium">Sheet Copies</label>
            <Input type="number" min="1" max="24" value={copies} onChange={(e) => setCopies(Number(e.target.value) || 6)} />
          </div>
          <div>
            <label className="text-xs font-medium">Background</label>
            <Input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="p-1" />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={handleExportJpg} disabled={!files.length}>
            <Download className="h-4 w-4" /> Export Single JPG
          </Button>
          <Button variant="outline" onClick={handleExportSheetPdf} disabled={!files.length}>
            <Download className="h-4 w-4" /> Export A4 Sheet (PDF)
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setFiles([]);
              setWidthMm(35);
              setHeightMm(45);
              setDpi(300);
              setBgColor('#ffffff');
              setCopies(6);
            }}
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Verify official dimensions, background, and biometric rules with your issuing authority;
          no government acceptance is guaranteed.
        </p>
      </CardContent>
    </Card>
  );
}
