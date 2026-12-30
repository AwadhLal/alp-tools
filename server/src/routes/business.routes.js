import { Router } from 'express';
import { z } from 'zod';
import {
  listCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  listInvoices,
  createInvoice,
  getInvoice,
  updateInvoice,
  issueInvoice,
  cancelInvoice,
  listQuotations,
  createQuotation,
  updateQuotation,
  convertQuotationToInvoice,
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  listLedger,
  createLedgerEntry,
  reverseLedgerEntry,
  getBusinessReports,
  exportBusinessReportCsv,
} from '../controllers/business.controller.js';
import { requireAuth, requireDb } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();

const customerSchema = z.object({
  name: z.string().trim().min(1).max(140),
  email: z.string().trim().email().optional().or(z.literal('')),
  phone: z.string().trim().max(30).optional().default(''),
  billingAddress: z.string().trim().max(500).optional().default(''),
  taxIdentifier: z.string().trim().max(40).optional().default(''),
  notes: z.string().trim().max(500).optional().default(''),
});

const itemSchema = z.object({
  description: z.string().trim().min(1).max(200),
  quantity: z.coerce.number().positive(),
  unitPrice: z.coerce.number().nonnegative(),
  taxRate: z.coerce.number().min(0).max(100).default(0),
});

const invoiceSchema = z.object({
  customerId: z.string().optional(),
  invoiceNumber: z.string().trim().min(1).max(60),
  dueDate: z.string().optional(),
  currency: z.string().trim().max(10).default('INR'),
  sellerSnapshot: z.record(z.string(), z.any()).optional(),
  customerSnapshot: z.record(z.string(), z.any()).optional(),
  items: z.array(itemSchema).min(1),
  discount: z.coerce.number().nonnegative().default(0),
  notes: z.string().trim().max(1000).optional().default(''),
  terms: z.string().trim().max(1000).optional().default(''),
});

const quotationSchema = z.object({
  customerId: z.string().optional(),
  quotationNumber: z.string().trim().min(1).max(60),
  customerSnapshot: z.record(z.string(), z.any()).optional(),
  items: z.array(itemSchema).min(1),
  currency: z.string().trim().max(10).default('INR'),
  validUntil: z.string().optional(),
});

const expenseSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  category: z.string().trim().min(1).max(80),
  amount: z.coerce.number().positive(),
  currency: z.string().trim().max(10).default('INR'),
  description: z.string().trim().max(400).optional().default(''),
  transactionDate: z.string().optional(),
});

const ledgerSchema = z.object({
  customerId: z.string().min(1),
  entryType: z.enum(['CREDIT', 'DEBIT']),
  amount: z.coerce.number().positive(),
  currency: z.string().trim().max(10).default('INR'),
  description: z.string().trim().max(400).optional().default(''),
  dueDate: z.string().optional(),
});

router.use(requireDb, requireAuth);

router.get('/customers', listCustomers);
router.post('/customers', validateBody(customerSchema), createCustomer);
router.patch('/customers/:id', validateBody(customerSchema.partial()), updateCustomer);
router.delete('/customers/:id', deleteCustomer);

router.get('/invoices', listInvoices);
router.post('/invoices', validateBody(invoiceSchema), createInvoice);
router.get('/invoices/:id', getInvoice);
router.patch('/invoices/:id', validateBody(invoiceSchema.partial()), updateInvoice);
router.post('/invoices/:id/issue', issueInvoice);
router.post('/invoices/:id/cancel', cancelInvoice);

router.get('/quotations', listQuotations);
router.post('/quotations', validateBody(quotationSchema), createQuotation);
router.patch('/quotations/:id', validateBody(quotationSchema.partial()), updateQuotation);
router.post('/quotations/:id/convert', convertQuotationToInvoice);

router.get('/expenses', listExpenses);
router.post('/expenses', validateBody(expenseSchema), createExpense);
router.patch('/expenses/:id', validateBody(expenseSchema.partial()), updateExpense);
router.delete('/expenses/:id', deleteExpense);

router.get('/ledger', listLedger);
router.post('/ledger', validateBody(ledgerSchema), createLedgerEntry);
router.post('/ledger/:id/reverse', reverseLedgerEntry);

router.get('/reports', getBusinessReports);
router.get('/reports/export', exportBusinessReportCsv);

export default router;
