import { useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { apiRequest } from '@/services/apiClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateInvoiceTotals } from '@/utils/toolEngines/businessEngines';

export default function QuotationGeneratorTool() {
  const { user } = useAuthStore();
  const [quotationNumber, setQuotationNumber] = useState(`QT-${Date.now().toString().slice(-6)}`);
  const [customerName, setCustomerName] = useState('Prospective Client');
  const [validUntil, setValidUntil] = useState('');
  const [items, setItems] = useState([
    { description: 'Web Development Package', quantity: 1, unitPrice: 15000, taxRate: 18 },
  ]);

  const totals = calculateInvoiceTotals(items, 0);

  const exportPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    let y = 50;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(`QUOTATION #${quotationNumber}`, 45, y);
    y += 22;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Prepared for: ${customerName}${validUntil ? ` | Valid Until: ${validUntil}` : ''}`, 45, y);
    y += 24;
    items.forEach((it, idx) => {
      doc.text(`${idx + 1}. ${it.description} — Qty ${it.quantity} x ${it.unitPrice} (Tax ${it.taxRate}%)`, 45, y);
      y += 16;
    });
    y += 16;
    doc.setFont('helvetica', 'bold');
    doc.text(`Estimated Total: INR ${totals.grandTotal}`, 45, y);
    doc.save(`${quotationNumber}.pdf`);
    toast.success('Quotation PDF downloaded.');
  };

  const saveQuotation = async () => {
    try {
      await apiRequest('/business/quotations', {
        method: 'POST',
        body: {
          quotationNumber,
          customerSnapshot: { name: customerName },
          items,
          validUntil: validUntil || undefined,
        },
      });
      toast.success('Quotation saved to Business Workspace.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Quotation Generator</CardTitle>
        <Button size="sm" variant="outline" onClick={() => setItems((p) => [...p, { description: 'Item', quantity: 1, unitPrice: 100, taxRate: 18 }])}>
          <Plus className="h-4 w-4" /> Add Item
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input value={quotationNumber} onChange={(e) => setQuotationNumber(e.target.value)} placeholder="Quotation #" />
          <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Customer Name" />
          <Input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} aria-label="Valid until" />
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

        <div className="flex flex-wrap items-center justify-between gap-4 rounded bg-muted p-4 text-sm">
          <span><strong>Estimated Total: INR {totals.grandTotal}</strong> (Tax: {totals.taxTotal})</span>
          <div className="flex gap-2">
            <Button onClick={exportPdf}><Download className="h-4 w-4" /> Export PDF</Button>
            {user && (
              <Button variant="outline" onClick={saveQuotation}>
                <Save className="h-4 w-4" /> Save Quotation
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
