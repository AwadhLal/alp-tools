import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const STORAGE_KEY = 'alp-study-planner-tasks';

export default function StudyPlannerTool() {
  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [subject, setSubject] = useState('');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('MEDIUM');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setTasks((prev) => [
      {
        id: crypto.randomUUID(),
        subject: subject.trim() || 'General',
        title: title.trim(),
        dueDate,
        priority,
        completed: false,
      },
      ...prev,
    ]);
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Add Study Task</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={addTask} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <Input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
            <Input placeholder="Task title" required value={title} onChange={(e) => setTitle(e.target.value)} />
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            <div className="flex gap-2">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-2 text-sm"
              >
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
              <Button type="submit">
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Study Tasks ({tasks.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {tasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No study tasks yet. Saved locally in your browser.</p>
          ) : (
            tasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded border p-3 text-sm">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setTasks((prev) =>
                        prev.map((x) => (x.id === t.id ? { ...x, completed: !x.completed } : x))
                      )
                    }
                    aria-label="Toggle completion"
                  >
                    {t.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-primary" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground" />
                    )}
                  </button>
                  <div>
                    <p className={t.completed ? 'line-through text-muted-foreground' : 'font-medium'}>
                      {t.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t.subject} {t.dueDate ? `• Due ${t.dueDate}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="muted">{t.priority}</Badge>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setTasks((prev) => prev.filter((x) => x.id !== t.id))}
                    aria-label="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
