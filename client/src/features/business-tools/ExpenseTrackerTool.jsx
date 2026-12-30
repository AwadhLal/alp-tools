import { Link } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ExpenseTrackerTool() {
  const { user } = useAuthStore();

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="text-lg">Expense &amp; Income Tracker</CardTitle>
        <CardDescription>
          Record income and expenses, filter by category, and export CSV reports in your private
          Business Workspace.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {user ? (
          <Link to="/business/expenses">
            <Button>Open Expense Tracker Workspace</Button>
          </Link>
        ) : (
          <Link to="/login">
            <Button>Sign In to Track Expenses</Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
