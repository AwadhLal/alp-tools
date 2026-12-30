import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/services/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function BusinessOverviewPage() {
  const { data } = useQuery({
    queryKey: ['business-reports'],
    queryFn: () => apiRequest('/business/reports'),
  });
  const r = data?.data;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Business Overview</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><CardHeader><CardDescription>Total Income</CardDescription><CardTitle className="text-2xl">{r?.totalIncome ?? 0}</CardTitle></CardHeader></Card>
        <Card><CardHeader><CardDescription>Total Expenses</CardDescription><CardTitle className="text-2xl">{r?.totalExpense ?? 0}</CardTitle></CardHeader></Card>
        <Card><CardHeader><CardDescription>Net Profit</CardDescription><CardTitle className="text-2xl text-primary">{r?.netProfit ?? 0}</CardTitle></CardHeader></Card>
        <Card><CardHeader><CardDescription>Udhaar Balance</CardDescription><CardTitle className="text-2xl">{r?.ledgerBalance ?? 0}</CardTitle></CardHeader></Card>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to="/tools/business/invoice-generator"><Button>New Invoice</Button></Link>
        <Link to="/tools/business/quotation-generator"><Button variant="outline">New Quotation</Button></Link>
      </div>
    </div>
  );
}

export function BusinessCustomersPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const { data } = useQuery({
    queryKey: ['business-customers'],
    queryFn: () => apiRequest('/business/customers'),
  });
  const customers = data?.data?.customers || [];

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/business/customers', { method: 'POST', body: { name, email, phone } });
      setName('');
      setEmail('');
      setPhone('');
      queryClient.invalidateQueries({ queryKey: ['business-customers'] });
      toast.success('Customer added.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    await apiRequest(`/business/customers/${id}`, { method: 'DELETE' });
    queryClient.invalidateQueries({ queryKey: ['business-customers'] });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
      <Card>
        <CardHeader><CardTitle className="text-lg">Add Customer</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <Input placeholder="Customer name" required value={name} onChange={(e) => setName(e.target.value)} />
            <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <Button type="submit">Add Customer</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-4 divide-y text-sm">
          {customers.length === 0 ? (
            <p className="py-6 text-center text-muted-foreground">No customers added yet.</p>
          ) : (
            customers.map((c) => (
              <div key={c._id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.email} {c.phone ? `• ${c.phone}` : ''}</p>
                </div>
                <Button size="icon" variant="ghost" onClick={() => handleDelete(c._id)} aria-label="Delete customer">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function BusinessInvoicesPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['business-invoices'],
    queryFn: () => apiRequest('/business/invoices'),
  });
  const invoices = data?.data?.invoices || [];

  const issueInv = async (id) => {
    await apiRequest(`/business/invoices/${id}/issue`, { method: 'POST' });
    queryClient.invalidateQueries({ queryKey: ['business-invoices'] });
    toast.success('Invoice issued.');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Invoices</h1>
        <Link to="/tools/business/invoice-generator"><Button size="sm">Create Invoice</Button></Link>
      </div>
      <Card>
        <CardContent className="pt-4 divide-y text-sm">
          {invoices.length === 0 ? (
            <p className="py-6 text-center text-muted-foreground">No saved invoices yet.</p>
          ) : (
            invoices.map((inv) => (
              <div key={inv._id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">{inv.invoiceNumber} — {inv.currency} {inv.grandTotal}</p>
                  <p className="text-xs text-muted-foreground"><Badge variant="muted">{inv.status}</Badge></p>
                </div>
                {inv.status === 'DRAFT' && (
                  <Button size="sm" variant="outline" onClick={() => issueInv(inv._id)}>Issue</Button>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function BusinessQuotationsPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['business-quotations'],
    queryFn: () => apiRequest('/business/quotations'),
  });
  const quotations = data?.data?.quotations || [];

  const convert = async (id) => {
    await apiRequest(`/business/quotations/${id}/convert`, { method: 'POST' });
    queryClient.invalidateQueries({ queryKey: ['business-quotations'] });
    queryClient.invalidateQueries({ queryKey: ['business-invoices'] });
    toast.success('Converted to draft invoice.');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Quotations</h1>
        <Link to="/tools/business/quotation-generator"><Button size="sm">Create Quotation</Button></Link>
      </div>
      <Card>
        <CardContent className="pt-4 divide-y text-sm">
          {quotations.length === 0 ? (
            <p className="py-6 text-center text-muted-foreground">No saved quotations yet.</p>
          ) : (
            quotations.map((q) => (
              <div key={q._id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">{q.quotationNumber} — {q.currency} {q.grandTotal}</p>
                  <Badge variant="muted">{q.status}</Badge>
                </div>
                {q.status !== 'CONVERTED' && (
                  <Button size="sm" variant="outline" onClick={() => convert(q._id)}>Convert to Invoice</Button>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function BusinessExpensesPage() {
  const queryClient = useQueryClient();
  const [type, setType] = useState('EXPENSE');
  const [category, setCategory] = useState('Operations');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const { data } = useQuery({
    queryKey: ['business-expenses'],
    queryFn: () => apiRequest('/business/expenses'),
  });
  const expenses = data?.data?.expenses || [];

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/business/expenses', {
        method: 'POST',
        body: { type, category, amount: Number(amount), description },
      });
      setAmount('');
      setDescription('');
      queryClient.invalidateQueries({ queryKey: ['business-expenses'] });
      toast.success('Entry recorded.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Expense &amp; Income Tracker</h1>
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <select value={type} onChange={(e) => setType(e.target.value)} className="h-10 rounded border px-2 text-sm bg-background">
              <option value="EXPENSE">EXPENSE</option>
              <option value="INCOME">INCOME</option>
            </select>
            <Input placeholder="Category" required value={category} onChange={(e) => setCategory(e.target.value)} />
            <Input type="number" step="0.01" min="0.01" placeholder="Amount" required value={amount} onChange={(e) => setAmount(e.target.value)} />
            <Input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
            <Button type="submit">Add Entry</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-4 divide-y text-sm">
          {expenses.length === 0 ? (
            <p className="py-6 text-center text-muted-foreground">No entries recorded yet.</p>
          ) : (
            expenses.map((ex) => (
              <div key={ex._id} className="flex justify-between py-2.5">
                <span>
                  <Badge variant={ex.type === 'INCOME' ? 'default' : 'muted'}>{ex.type}</Badge>{' '}
                  <strong>{ex.category}</strong> — {ex.description}
                </span>
                <span className="font-semibold">{ex.currency} {ex.amount}</span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function BusinessLedgerPage() {
  const queryClient = useQueryClient();
  const [customerId, setCustomerId] = useState('');
  const [entryType, setEntryType] = useState('CREDIT');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const { data: custData } = useQuery({
    queryKey: ['business-customers'],
    queryFn: () => apiRequest('/business/customers'),
  });
  const { data: ledgerData } = useQuery({
    queryKey: ['business-ledger'],
    queryFn: () => apiRequest('/business/ledger'),
  });

  const customers = custData?.data?.customers || [];
  const entries = ledgerData?.data?.entries || [];
  const balance = ledgerData?.data?.balance ?? 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/business/ledger', {
        method: 'POST',
        body: { customerId, entryType, amount: Number(amount), description },
      });
      setAmount('');
      setDescription('');
      queryClient.invalidateQueries({ queryKey: ['business-ledger'] });
      toast.success('Ledger entry recorded.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReverse = async (id) => {
    try {
      await apiRequest(`/business/ledger/${id}/reverse`, { method: 'POST' });
      queryClient.invalidateQueries({ queryKey: ['business-ledger'] });
      toast.success('Compensating reversal entry created.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Udhaar Ledger</h1>
        <Badge variant="muted" className="text-sm">Net Balance: {balance}</Badge>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <select required value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="h-10 rounded border px-2 text-sm bg-background">
              <option value="">Select customer...</option>
              {customers.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <select value={entryType} onChange={(e) => setEntryType(e.target.value)} className="h-10 rounded border px-2 text-sm bg-background">
              <option value="CREDIT">CREDIT (+)</option>
              <option value="DEBIT">DEBIT (-)</option>
            </select>
            <Input type="number" step="0.01" min="0.01" placeholder="Amount" required value={amount} onChange={(e) => setAmount(e.target.value)} />
            <Input placeholder="Note" value={description} onChange={(e) => setDescription(e.target.value)} />
            <Button type="submit">Record Entry</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-4 divide-y text-sm">
          {entries.length === 0 ? (
            <p className="py-6 text-center text-muted-foreground">No ledger entries yet.</p>
          ) : (
            entries.map((en) => (
              <div key={en._id} className="flex items-center justify-between py-2.5">
                <div>
                  <Badge variant={en.entryType === 'CREDIT' ? 'default' : 'outline'}>{en.entryType}</Badge>{' '}
                  <strong>{en.currency} {en.amount}</strong> — {en.description}
                </div>
                {!en.reversalOf && (
                  <Button size="sm" variant="ghost" onClick={() => handleReverse(en._id)}>Reverse</Button>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function BusinessReportsPage() {
  const { accessToken } = useAuthStore();
  const apiBase = import.meta.env.VITE_API_URL || '/api/v1';

  const handleExportCsv = async () => {
    const res = await fetch(`${apiBase}/business/reports/export`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      credentials: 'include',
    });
    const text = await res.text();
    const blob = new Blob([text], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alp-business-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Business Reports &amp; Export</CardTitle>
        <CardDescription>Export your income &amp; expense ledger as CSV.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={handleExportCsv}>
          <Download className="h-4 w-4" /> Export CSV Report
        </Button>
      </CardContent>
    </Card>
  );
}
