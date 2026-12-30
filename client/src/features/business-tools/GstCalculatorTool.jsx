import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateGst } from '@/utils/toolEngines/businessEngines';

export default function GstCalculatorTool() {
  const [amount, setAmount] = useState(1000);
  const [ratePct, setRatePct] = useState(18);
  const [mode, setMode] = useState('exclusive');
  const [taxType, setTaxType] = useState('cgst_sgst');
  const [result, setResult] = useState(() => calculateGst({ amount: 1000, ratePct: 18, mode: 'exclusive', taxType: 'cgst_sgst' }));

  const handleCalc = (e) => {
    e.preventDefault();
    try {
      setResult(calculateGst({ amount, ratePct, mode, taxType }));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader><CardTitle className="text-lg">GST Calculator</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleCalc} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium">Amount</label>
            <Input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium">GST Rate (%)</label>
            <Input type="number" min="0" max="100" step="0.1" value={ratePct} onChange={(e) => setRatePct(e.target.value)} />
          </div>
          <select value={mode} onChange={(e) => setMode(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
            <option value="exclusive">GST Exclusive (Add GST)</option>
            <option value="inclusive">GST Inclusive (Extract GST)</option>
          </select>
          <select value={taxType} onChange={(e) => setTaxType(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
            <option value="cgst_sgst">Intra-State (CGST + SGST)</option>
            <option value="igst">Inter-State (IGST)</option>
          </select>
          <Button type="submit" className="sm:col-span-2">Calculate GST</Button>
        </form>

        {result && (
          <div className="rounded bg-muted p-4 text-sm space-y-1">
            <p>Base Amount: <strong>{result.baseAmount}</strong></p>
            {taxType === 'cgst_sgst' ? (
              <p>CGST: <strong>{result.cgst}</strong> • SGST: <strong>{result.sgst}</strong></p>
            ) : (
              <p>IGST: <strong>{result.igst}</strong></p>
            )}
            <p className="text-lg font-bold text-primary">Total Amount: {result.totalAmount}</p>
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          Users must verify the applicable GST slab and tax compliance rules for their goods or
          services.
        </p>
      </CardContent>
    </Card>
  );
}
