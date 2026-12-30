import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateMarksPercentage, calculatePercentageChange } from '@/utils/toolEngines/studentEngines';

export default function PercentageCalculatorTool() {
  const [obtained, setObtained] = useState(425);
  const [total, setTotal] = useState(500);
  const [marksRes, setMarksRes] = useState(null);

  const [oldVal, setOldVal] = useState(100);
  const [newVal, setNewVal] = useState(125);
  const [changeRes, setChangeRes] = useState(null);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Marks to Percentage</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input type="number" value={obtained} onChange={(e) => setObtained(e.target.value)} aria-label="Obtained marks" />
          <Input type="number" value={total} onChange={(e) => setTotal(e.target.value)} aria-label="Total marks" />
          <Button
            onClick={() => {
              try {
                setMarksRes(calculateMarksPercentage(obtained, total));
              } catch (err) {
                toast.error(err.message);
              }
            }}
          >
            Calculate
          </Button>
          {marksRes && <p className="text-lg font-bold text-primary">{marksRes.percentage}%</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Percentage Increase / Decrease</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input type="number" value={oldVal} onChange={(e) => setOldVal(e.target.value)} aria-label="Original value" />
          <Input type="number" value={newVal} onChange={(e) => setNewVal(e.target.value)} aria-label="New value" />
          <Button
            onClick={() => {
              try {
                setChangeRes(calculatePercentageChange(oldVal, newVal));
              } catch (err) {
                toast.error(err.message);
              }
            }}
          >
            Calculate Change
          </Button>
          {changeRes && (
            <p className="text-lg font-bold text-primary">
              {changeRes.percentageChange}% ({changeRes.direction})
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
