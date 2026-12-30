import { useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateInvoiceTotals } from '@/utils/toolEngines/businessEngines';

export default function BillGeneratorTool() {
  const [businessName, setBusinessName] = useState('ALP Store');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [discount, setDiscount] = useState(0);
  const [items, setItems] = useState([{ description: 'Service / Item', quantity: 1, unitPrice: 500, taxRate: 18 }]);

  const totals = calculateInvoiceTotals(items, discount);

  const exportPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    let y = 50;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(`${businessName} — BILL RECEIPT`, 45, y);
    y += 24;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Date: ${new Date().toLocaleDateString()} | Payment Method: ${paymentMethod}`, 45, y);
    y += 24;

    items.forEach((it, idx) => {
      doc.text(`${idx + 1}. ${it.description} (${it.quantity} x ${it.unitPrice}, Tax ${it.taxRate}%)`, 45, y);
      y += 16;
    });
    y += 12;
    doc.text(`Subtotal: ${totals.subtotal} | Discount: ${totals.discount} | Tax: ${totals.taxTotal}`, 45, y);
    y += 18;
    doc.setFont('helvetica', 'bold');
    doc.text(`Grand Total: ${totals.grandTotal}`, 45, y);
    doc.save('bill-receipt.pdf');
    toast.success('Bill PDF downloaded.');
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Bill Generator</CardTitle>
        <Button size="sm" variant="outline" onClick={() => setItems((p) => [...p, { description: 'Item', quantity: 1, unitPrice: 100, taxRate: 0 }])}>
          <Plus className="h-4 w-4" /> Add Item
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input placeholder="Business Name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
            <option value="UPI">UPI</option>
            <option value="Cash">Cash</option>
            <option value="Card">Card</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>
          <Input type="number" min="0" placeholder="Discount" value={discount} onChange={(e) => setDiscount(e.target.value)} />
        </div>

        {items.map((it, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-center">
            <Input className="col-span-5" value={it.description} onChange={(e) => setItems((p) => p.map((x, idx) => (idx === i ? { ...x, description: e.target.value } : x)))} />
            <Input className="col-span-2" type="number" value={it.quantity} onChange={(e) => setItems((p) => p.map((x, idx) => (idx === i ? { ...x, quantity: Number(e.target.value) } : x)))} />
            <Input className="col-span-2" type="number" value={it.unitPrice} onChange={(e) => setItems((p) => p.map((x, idx) => (idx === i ? { ...x, unitPrice: Number(e.target.value) } : x)))} />
            <Input className="col-span-2" type="number" value={it.taxRate} onChange={(e) => setItems((p) => p.map((x, idx) => (idx === i ? { ...x, taxRate: Number(e.target.value) } : x)))} />
            <Button size="icon" variant="ghost" disabled={items.length === 1} onClick={() => setItems((p) => p.filter((_, idx) => idx !== i))}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}

        <div className="rounded bg-muted p-4 text-sm flex flex-wrap justify-between items-center gap-4">
          <span>Subtotal: {totals.subtotal} • Tax: {totals.taxTotal} • <strong>Total: {totals.grandTotal}</strong></span>
          <Button onClick={exportPdf}><Download className="h-4 w-4" /> Export PDF</Button>
        </div>
      </CardContent>
    </Card>
  );
}
