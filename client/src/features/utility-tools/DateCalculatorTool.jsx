import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { countWorkingDays } from '@/utils/toolEngines/utilityEngines';

export default function DateCalculatorTool() {
  const today = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [holidays, setHolidays] = useState('');
  const [result, setResult] = useState(null);

  const handleCalc = (e) => {
    e.preventDefault();
    try {
      const holidayList = holidays.split(',').map((s) => s.trim()).filter(Boolean);
      setResult(countWorkingDays(startDate, endDate, { holidays: holidayList }));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Card className="max-w-xl">
      <CardHeader><CardTitle className="text-lg">Date & Working-Day Calculator</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleCalc} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium">Start Date</label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium">End Date</label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium">Optional Holidays (comma-separated YYYY-MM-DD)</label>
            <Input value={holidays} onChange={(e) => setHolidays(e.target.value)} placeholder="2026-01-26, 2026-08-15" />
          </div>
          <Button type="submit">Calculate Days</Button>
        </form>
        {result && (
          <div className="rounded bg-muted p-4 text-sm">
            <p className="font-bold text-primary">
              Total Days: {result.totalDays} • Working Days (excl. Sat/Sun &amp; holidays): {result.workingDays}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
