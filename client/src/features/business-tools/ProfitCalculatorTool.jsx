import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateProfit } from '@/utils/toolEngines/businessEngines';

export default function ProfitCalculatorTool() {
  const [costPrice, setCostPrice] = useState(500);
  const [sellingPrice, setSellingPrice] = useState(750);
  const [expenses, setExpenses] = useState(50);
  const [result, setResult] = useState(() => calculateProfit({ costPrice: 500, sellingPrice: 750, expenses: 50 }));

  const handleCalc = (e) => {
    e.preventDefault();
    try {
      setResult(calculateProfit({ costPrice, sellingPrice, expenses }));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Card className="max-w-xl">
      <CardHeader><CardTitle className="text-lg">Profit &amp; Margin Calculator</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleCalc} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-medium">Cost Price</label>
            <Input type="number" min="0" step="0.01" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium">Additional Expenses</label>
            <Input type="number" min="0" step="0.01" value={expenses} onChange={(e) => setExpenses(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium">Selling Price</label>
            <Input type="number" min="0" step="0.01" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} />
          </div>
          <Button type="submit" className="sm:col-span-3">Calculate</Button>
        </form>
        {result && (
          <div className="rounded bg-muted p-4 text-sm space-y-1">
            <p className={`text-lg font-bold ${result.isProfit ? 'text-primary' : 'text-destructive'}`}>
              {result.isProfit ? 'Net Profit' : 'Net Loss'}: {result.profit}
            </p>
            <p>Profit Margin: {result.marginPct}% • Markup: {result.markupPct}%</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
