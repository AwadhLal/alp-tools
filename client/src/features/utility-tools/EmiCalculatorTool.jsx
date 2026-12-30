import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateEmi } from '@/utils/toolEngines/utilityEngines';

export default function EmiCalculatorTool() {
  const [principal, setPrincipal] = useState(500000);
  const [annualRate, setAnnualRate] = useState(8.5);
  const [months, setMonths] = useState(60);
  const [result, setResult] = useState(() => calculateEmi({ principal: 500000, annualRate: 8.5, months: 60 }));

  const handleCalc = (e) => {
    e.preventDefault();
    try {
      setResult(calculateEmi({ principal, annualRate, months }));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-lg">Loan EMI Calculator</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleCalc} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="text-xs font-medium">Principal</label>
              <Input type="number" min="1" value={principal} onChange={(e) => setPrincipal(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium">Annual Rate (%)</label>
              <Input type="number" min="0" step="0.1" value={annualRate} onChange={(e) => setAnnualRate(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium">Duration (Months)</label>
              <Input type="number" min="1" max="600" value={months} onChange={(e) => setMonths(Number(e.target.value))} />
            </div>
            <Button type="submit">Calculate EMI</Button>
          </form>
          <p className="text-xs text-muted-foreground">
            Estimates only; excludes unspecified lender processing fees, taxes, or penalties.
          </p>
        </CardContent>
      </Card>

      {result && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card><CardHeader><p className="text-xs text-muted-foreground">Monthly EMI</p><CardTitle className="text-2xl text-primary">{result.monthlyEmi.toLocaleString()}</CardTitle></CardHeader></Card>
          <Card><CardHeader><p className="text-xs text-muted-foreground">Total Interest</p><CardTitle className="text-2xl">{result.totalInterest.toLocaleString()}</CardTitle></CardHeader></Card>
          <Card><CardHeader><p className="text-xs text-muted-foreground">Total Repayment</p><CardTitle className="text-2xl">{result.totalRepayment.toLocaleString()}</CardTitle></CardHeader></Card>
        </div>
      )}
    </div>
  );
}
