import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateSubjectMarks } from '@/utils/toolEngines/studentEngines';

export default function MarksCalculatorTool() {
  const [subjects, setSubjects] = useState([
    { name: 'Mathematics', obtained: 88, max: 100, weight: 1 },
    { name: 'Science', obtained: 82, max: 100, weight: 1 },
  ]);
  const [result, setResult] = useState(null);

  const handleCalc = () => {
    try {
      setResult(calculateSubjectMarks(subjects));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Subject Marks Calculator</CardTitle>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setSubjects((s) => [...s, { name: `Subject ${s.length + 1}`, obtained: 0, max: 100, weight: 1 }])}
        >
          <Plus className="h-4 w-4" /> Add Subject
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {subjects.map((sub, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-center">
            <Input
              className="col-span-5"
              value={sub.name}
              onChange={(e) => setSubjects((prev) => prev.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))}
            />
            <Input
              className="col-span-3"
              type="number"
              value={sub.obtained}
              onChange={(e) => setSubjects((prev) => prev.map((x, idx) => (idx === i ? { ...x, obtained: e.target.value } : x)))}
            />
            <Input
              className="col-span-3"
              type="number"
              value={sub.max}
              onChange={(e) => setSubjects((prev) => prev.map((x, idx) => (idx === i ? { ...x, max: e.target.value } : x)))}
            />
            <Button
              size="icon"
              variant="ghost"
              disabled={subjects.length === 1}
              onClick={() => setSubjects((prev) => prev.filter((_, idx) => idx !== i))}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button onClick={handleCalc}>Calculate Totals</Button>
        {result && (
          <div className="rounded bg-muted p-4 text-sm space-y-1">
            <p className="font-bold text-primary">
              Total: {result.totalObtained} / {result.totalMax} ({result.percentage}%) • Grade: {result.grade}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
