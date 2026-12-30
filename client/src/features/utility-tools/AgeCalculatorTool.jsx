import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateAge } from '@/utils/toolEngines/ageEngine';

export default function AgeCalculatorTool() {
  const today = new Date().toISOString().slice(0, 10);
  const [birthDate, setBirthDate] = useState('2000-01-01');
  const [targetDate, setTargetDate] = useState(today);
  const [result, setResult] = useState(() => calculateAge('2000-01-01', today));

  const handleCalculate = (e) => {
    e.preventDefault();
    try {
      setResult(calculateAge(birthDate, targetDate));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Enter Dates</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCalculate} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="dob-input" className="text-sm font-medium">
                Date of Birth
              </label>
              <Input
                id="dob-input"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="target-date-input" className="text-sm font-medium">
                Age at Date (optional, defaults to today)
              </label>
              <Input
                id="target-date-input"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit">Calculate Age</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setBirthDate('');
                  setTargetDate(today);
                  setResult(null);
                }}
              >
                <RotateCcw className="h-4 w-4" /> Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Age Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          {result ? (
            <div className="space-y-4">
              <div className="rounded-lg bg-muted p-4">
                <p className="text-2xl font-bold text-primary">
                  {result.years} years, {result.months} months, {result.days} days
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-muted-foreground">Total Days</dt>
                  <dd className="font-semibold">{result.totalDays.toLocaleString()}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Next Birthday</dt>
                  <dd className="font-semibold">
                    {result.nextBirthdayDate} ({result.daysUntilNextBirthday} days)
                  </dd>
                </div>
              </dl>
              {result.isBornOnLeapDay && (
                <p className="text-xs text-muted-foreground">
                  Leap-day birthday (Feb 29) uses Feb 28 in non-leap years.
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Enter a date of birth and click Calculate Age.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
