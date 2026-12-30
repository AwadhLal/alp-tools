import { Link } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function UdhaarManagerTool() {
  const { user } = useAuthStore();

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="text-lg">Udhaar Ledger Manager</CardTitle>
        <CardDescription>
          Manage customer credit/debit entries with computed balances and immutable reversal entries.
          No bank credentials are ever stored.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {user ? (
          <Link to="/business/ledger">
            <Button>Open Udhaar Ledger Workspace</Button>
          </Link>
        ) : (
          <Link to="/login">
            <Button>Sign In to Manage Ledger</Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
