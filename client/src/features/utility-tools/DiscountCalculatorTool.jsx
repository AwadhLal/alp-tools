import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateDiscount } from '@/utils/toolEngines/utilityEngines';

export default function DiscountCalculatorTool() {
  const [price, setPrice] = useState(1000);
  const [discountPct, setDiscountPct] = useState(20);
  const [taxPct, setTaxPct] = useState(0);
  const [result, setResult] = useState(() => calculateDiscount({ price: 1000, discountPct: 20, taxPct: 0 }));

  const handleCalc = (e) => {
    e.preventDefault();
    try {
      setResult(calculateDiscount({ price, discountPct, taxPct }));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Card className="max-w-xl">
      <CardHeader><CardTitle className="text-lg">Discount Calculator</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleCalc} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-medium">Original Price</label>
            <Input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium">Discount (%)</label>
            <Input type="number" min="0" max="100" value={discountPct} onChange={(e) => setDiscountPct(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium">Additional Tax (%)</label>
            <Input type="number" min="0" max="100" value={taxPct} onChange={(e) => setTaxPct(e.target.value)} />
          </div>
          <Button type="submit" className="sm:col-span-3">Calculate Final Price</Button>
        </form>
        {result && (
          <div className="rounded bg-muted p-4 text-sm space-y-1">
            <p className="text-lg font-bold text-primary">Final Price: {result.finalPrice}</p>
            <p>You Save: {result.savings} • Tax Added: {result.taxAmount}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
