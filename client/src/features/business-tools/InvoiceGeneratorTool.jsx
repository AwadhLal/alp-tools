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

export default function InvoiceGeneratorTool() {
  const { user } = useAuthStore();
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${Date.now().toString().slice(-6)}`);
  const [sellerName, setSellerName] = useState('ALP Business');
  const [customerName, setCustomerName] = useState('Client Name');
  const [currency, setCurrency] = useState('INR');
  const [discount, setDiscount] = useState(0);
  const [items, setItems] = useState([
    { description: 'Consulting Service', quantity: 1, unitPrice: 2500, taxRate: 18 },
  ]);

  const totals = calculateInvoiceTotals(items, discount);

  const exportPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    let y = 50;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(`INVOICE #${invoiceNumber}`, 45, y);
    y += 22;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`From: ${sellerName} | To: ${customerName} | Currency: ${currency}`, 45, y);
    y += 24;
    items.forEach((it, idx) => {
      doc.text(`${idx + 1}. ${it.description} — Qty ${it.quantity} x ${it.unitPrice} (GST ${it.taxRate}%)`, 45, y);
      y += 16;
    });
    y += 14;
    doc.text(`Subtotal: ${currency} ${totals.subtotal} | Discount: ${totals.discount} | Tax: ${totals.taxTotal}`, 45, y);
    y += 18;
    doc.setFont('helvetica', 'bold');
    doc.text(`Grand Total: ${currency} ${totals.grandTotal}`, 45, y);
    doc.save(`${invoiceNumber}.pdf`);
    toast.success('Invoice PDF downloaded.');
  };

  const saveToAccount = async () => {
    try {
      await apiRequest('/business/invoices', {
        method: 'POST',
        body: {
          invoiceNumber,
          currency,
          sellerSnapshot: { name: sellerName },
          customerSnapshot: { name: customerName },
          items,
          discount: Number(discount) || 0,
        },
      });
      toast.success('Invoice saved as DRAFT in Business Workspace.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Invoice Generator</CardTitle>
        <Button size="sm" variant="outline" onClick={() => setItems((p) => [...p, { description: 'Item', quantity: 1, unitPrice: 100, taxRate: 18 }])}>
          <Plus className="h-4 w-4" /> Add Line Item
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <Input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="Invoice #" />
          <Input value={sellerName} onChange={(e) => setSellerName(e.target.value)} placeholder="Your Business" />
          <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Customer Name" />
          <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
          </select>
        </div>

        {items.map((it, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-center">
            <Input className="col-span-5" value={it.description} onChange={(e) => setItems((p) => p.map((x, idx) => (idx === i ? { ...x, description: e.target.value } : x)))} />
            <Input className="col-span-2" type="number" min="0.01" step="0.01" value={it.quantity} onChange={(e) => setItems((p) => p.map((x, idx) => (idx === i ? { ...x, quantity: Number(e.target.value) } : x)))} />
            <Input className="col-span-2" type="number" min="0" step="0.01" value={it.unitPrice} onChange={(e) => setItems((p) => p.map((x, idx) => (idx === i ? { ...x, unitPrice: Number(e.target.value) } : x)))} />
            <Input className="col-span-2" type="number" min="0" max="100" value={it.taxRate} onChange={(e) => setItems((p) => p.map((x, idx) => (idx === i ? { ...x, taxRate: Number(e.target.value) } : x)))} />
            <Button size="icon" variant="ghost" disabled={items.length === 1} onClick={() => setItems((p) => p.filter((_, idx) => idx !== i))}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-4 rounded bg-muted p-4 text-sm">
          <div>
            Subtotal: {currency} {totals.subtotal} • Tax: {currency} {totals.taxTotal} •{' '}
            <strong>Total: {currency} {totals.grandTotal}</strong>
          </div>
          <div className="flex gap-2">
            <Input type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} className="w-28 bg-background" placeholder="Discount" />
            <Button onClick={exportPdf}><Download className="h-4 w-4" /> Export PDF</Button>
            {user && (
              <Button variant="outline" onClick={saveToAccount}>
                <Save className="h-4 w-4" /> Save Draft
              </Button>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Configurable GST fields are provided for convenience; verify applicable tax compliance
          with your accountant.
        </p>
      </CardContent>
    </Card>
  );
}
