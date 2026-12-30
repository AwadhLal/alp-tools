import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateCgpa } from '@/utils/toolEngines/cgpaEngine';

export default function CgpaCalculatorTool() {
  const [scale, setScale] = useState(10);
  const [multiplier, setMultiplier] = useState(9.5);
  const [semesters, setSemesters] = useState([
    {
      name: 'Semester 1',
      subjects: [
        { name: 'Subject 1', credits: 4, gradePoint: 8.5 },
        { name: 'Subject 2', credits: 3, gradePoint: 9.0 },
      ],
    },
  ]);
  const [result, setResult] = useState(null);

  const addSemester = () => {
    setSemesters((prev) => [
      ...prev,
      {
        name: `Semester ${prev.length + 1}`,
        subjects: [{ name: 'Subject 1', credits: 3, gradePoint: 8 }],
      },
    ]);
  };

  const addSubject = (semIdx) => {
    setSemesters((prev) =>
      prev.map((sem, idx) =>
        idx === semIdx
          ? {
              ...sem,
              subjects: [
                ...sem.subjects,
                { name: `Subject ${sem.subjects.length + 1}`, credits: 3, gradePoint: 8 },
              ],
            }
          : sem
      )
    );
  };

  const updateSubject = (semIdx, subIdx, field, value) => {
    setSemesters((prev) =>
      prev.map((sem, sIdx) =>
        sIdx === semIdx
          ? {
              ...sem,
              subjects: sem.subjects.map((sub, idx) =>
                idx === subIdx ? { ...sub, [field]: value } : sub
              ),
            }
          : sem
      )
    );
  };

  const removeSubject = (semIdx, subIdx) => {
    setSemesters((prev) =>
      prev.map((sem, sIdx) =>
        sIdx === semIdx
          ? { ...sem, subjects: sem.subjects.filter((_, idx) => idx !== subIdx) }
          : sem
      )
    );
  };

  const handleCalculate = () => {
    try {
      const res = calculateCgpa(semesters, { scale, multiplier, offset: 0 });
      setResult(res);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Grading Scale & Conversion Rule</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="cgpa-scale" className="text-sm font-medium">
              Grading Scale
            </label>
            <select
              id="cgpa-scale"
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value={10}>10-Point Scale</option>
              <option value={4}>4-Point Scale</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cgpa-multiplier" className="text-sm font-medium">
              Custom Percentage Multiplier (University Rule)
            </label>
            <Input
              id="cgpa-multiplier"
              type="number"
              step="0.1"
              value={multiplier}
              onChange={(e) => setMultiplier(Number(e.target.value) || 0)}
            />
          </div>
        </CardContent>
      </Card>

      {semesters.map((sem, semIdx) => (
        <Card key={sem.name + semIdx}>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">{sem.name}</CardTitle>
            <Button type="button" size="sm" variant="outline" onClick={() => addSubject(semIdx)}>
              <Plus className="h-4 w-4" /> Add Subject
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {sem.subjects.map((sub, subIdx) => (
              <div key={subIdx} className="grid grid-cols-12 gap-2 items-center">
                <Input
                  className="col-span-5"
                  value={sub.name}
                  onChange={(e) => updateSubject(semIdx, subIdx, 'name', e.target.value)}
                  aria-label="Subject name"
                />
                <Input
                  className="col-span-3"
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={sub.credits}
                  onChange={(e) => updateSubject(semIdx, subIdx, 'credits', e.target.value)}
                  aria-label="Credits"
                />
                <Input
                  className="col-span-3"
                  type="number"
                  min="0"
                  max={scale}
                  step="0.1"
                  value={sub.gradePoint}
                  onChange={(e) => updateSubject(semIdx, subIdx, 'gradePoint', e.target.value)}
                  aria-label="Grade point"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="col-span-1"
                  disabled={sem.subjects.length === 1}
                  onClick={() => removeSubject(semIdx, subIdx)}
                  aria-label="Remove subject"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={addSemester}>
          <Plus className="h-4 w-4" /> Add Semester
        </Button>
        <Button type="button" onClick={handleCalculate}>
          Calculate CGPA
        </Button>
      </div>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-lg bg-muted p-4">
                <p className="text-xs text-muted-foreground">Cumulative CGPA</p>
                <p className="text-2xl font-bold text-primary">
                  {result.cgpa} / {scale}
                </p>
              </div>
              <div className="rounded-lg bg-muted p-4">
                <p className="text-xs text-muted-foreground">Total Credits</p>
                <p className="text-2xl font-bold">{result.totalCredits}</p>
              </div>
              <div className="rounded-lg bg-muted p-4">
                <p className="text-xs text-muted-foreground">
                  Estimated % (CGPA × {multiplier})
                </p>
                <p className="text-2xl font-bold">{result.estimatedPercentage}%</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Formula: CGPA = Σ(Credits × Grade Point) / Σ(Credits). Percentage conversion varies by
              institution; verify your university&apos;s official rule.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
