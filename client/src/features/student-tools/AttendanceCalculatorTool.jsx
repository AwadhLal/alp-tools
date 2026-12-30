import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateAttendance } from '@/utils/toolEngines/studentEngines';

export default function AttendanceCalculatorTool() {
  const [attended, setAttended] = useState(30);
  const [conducted, setConducted] = useState(40);
  const [requiredPct, setRequiredPct] = useState(75);
  const [result, setResult] = useState(null);

  const handleCalc = (e) => {
    e.preventDefault();
    try {
      setResult(calculateAttendance({ attended, conducted, requiredPct }));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="text-lg">Attendance Calculator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleCalc} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-medium">Attended</label>
            <Input type="number" min="0" value={attended} onChange={(e) => setAttended(Number(e.target.value))} />
          </div>
          <div>
            <label className="text-xs font-medium">Conducted</label>
            <Input type="number" min="1" value={conducted} onChange={(e) => setConducted(Number(e.target.value))} />
          </div>
          <div>
            <label className="text-xs font-medium">Required (%)</label>
            <Input type="number" min="1" max="100" value={requiredPct} onChange={(e) => setRequiredPct(Number(e.target.value))} />
          </div>
          <Button type="submit" className="sm:col-span-3">Calculate Attendance</Button>
        </form>

        {result && (
          <div className="rounded-lg bg-muted p-4 space-y-1 text-sm">
            <p className="text-lg font-bold text-primary">Current: {result.currentPct}%</p>
            {result.impossible ? (
              <p className="text-destructive">
                Target of {requiredPct}% is mathematically impossible with past absences.
              </p>
            ) : result.status === 'ON_TRACK' ? (
              <p>You can miss up to <strong>{result.canMiss}</strong> more class(es) and stay above {requiredPct}%.</p>
            ) : (
              <p>You need to attend <strong>{result.classesNeeded}</strong> consecutive class(es) to reach {requiredPct}%.</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
