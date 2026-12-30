import Decimal from 'decimal.js';
import { Customer } from '../models/Customer.js';
import { Invoice } from '../models/Invoice.js';
import { Quotation } from '../models/Quotation.js';
import { Expense } from '../models/Expense.js';
import { LedgerEntry } from '../models/LedgerEntry.js';
import { computeDocumentTotals, computeLedgerBalance } from '../services/businessCalc.service.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

// ================= CUSTOMERS =================
export async function listCustomers(req, res, next) {
  try {
    const customers = await Customer.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, { message: 'Customers fetched', data: { customers } });
  } catch (err) {
    return next(err);
  }
}

export async function createCustomer(req, res, next) {
  try {
    const customer = await Customer.create({ ...req.validatedBody, userId: req.user._id });
    return sendSuccess(res, { statusCode: 201, message: 'Customer created', data: { customer } });
  } catch (err) {
    return next(err);
  }
}

export async function updateCustomer(req, res, next) {
  try {
    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: req.validatedBody },
      { new: true }
    );
    if (!customer) {
      return sendError(res, { statusCode: 404, message: 'Customer not found', code: 'NOT_FOUND' });
    }
    return sendSuccess(res, { message: 'Customer updated', data: { customer } });
  } catch (err) {
    return next(err);
  }
}

export async function deleteCustomer(req, res, next) {
  try {
    const deleted = await Customer.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) {
      return sendError(res, { statusCode: 404, message: 'Customer not found', code: 'NOT_FOUND' });
    }
    return sendSuccess(res, { message: 'Customer deleted' });
  } catch (err) {
    return next(err);
  }
}

// ================= INVOICES =================
export async function listInvoices(req, res, next) {
  try {
    const invoices = await Invoice.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, { message: 'Invoices fetched', data: { invoices } });
  } catch (err) {
    return next(err);
  }
}

export async function createInvoice(req, res, next) {
  try {
    const body = req.validatedBody;
    let customerSnapshot = body.customerSnapshot || {};
    if (body.customerId) {
      const cust = await Customer.findOne({ _id: body.customerId, userId: req.user._id });
      if (!cust) {
        return sendError(res, { statusCode: 404, message: 'Customer not found', code: 'NOT_FOUND' });
      }
      customerSnapshot = {
        name: cust.name,
        email: cust.email,
        phone: cust.phone,
        billingAddress: cust.billingAddress,
        taxIdentifier: cust.taxIdentifier,
      };
    }

    const totals = computeDocumentTotals(body.items, body.discount);
    const invoice = await Invoice.create({
      ...body,
      userId: req.user._id,
      customerSnapshot,
      ...totals,
      status: 'DRAFT',
    });

    return sendSuccess(res, { statusCode: 201, message: 'Invoice created', data: { invoice } });
  } catch (err) {
    return next(err);
  }
}

export async function getInvoice(req, res, next) {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, userId: req.user._id });
    if (!invoice) {
      return sendError(res, { statusCode: 404, message: 'Invoice not found', code: 'NOT_FOUND' });
    }
    return sendSuccess(res, { message: 'Invoice fetched', data: { invoice } });
  } catch (err) {
    return next(err);
  }
}

export async function updateInvoice(req, res, next) {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, userId: req.user._id });
    if (!invoice) {
      return sendError(res, { statusCode: 404, message: 'Invoice not found', code: 'NOT_FOUND' });
    }
    if (invoice.status !== 'DRAFT') {
      return sendError(res, {
        statusCode: 400,
        message: 'Only DRAFT invoices can be modified',
        code: 'INVOICE_LOCKED',
      });
    }

    const body = req.validatedBody;
    const items = body.items || invoice.items;
    const discount = body.discount ?? invoice.discount;
    const totals = computeDocumentTotals(items, discount);

    Object.assign(invoice, body, totals);
    await invoice.save();

    return sendSuccess(res, { message: 'Invoice updated', data: { invoice } });
  } catch (err) {
    return next(err);
  }
}

export async function issueInvoice(req, res, next) {
  try {
    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, status: 'DRAFT' },
      { $set: { status: 'ISSUED', issueDate: new Date() } },
      { new: true }
    );
    if (!invoice) {
      return sendError(res, {
        statusCode: 404,
        message: 'Draft invoice not found',
        code: 'NOT_FOUND',
      });
    }
    return sendSuccess(res, { message: 'Invoice issued', data: { invoice } });
  } catch (err) {
    return next(err);
  }
}

export async function cancelInvoice(req, res, next) {
  try {
    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, status: { $ne: 'CANCELLED' } },
      { $set: { status: 'CANCELLED' } },
      { new: true }
    );
    if (!invoice) {
      return sendError(res, { statusCode: 404, message: 'Invoice not found', code: 'NOT_FOUND' });
    }
    return sendSuccess(res, { message: 'Invoice cancelled', data: { invoice } });
  } catch (err) {
    return next(err);
  }
}

// ================= QUOTATIONS =================
export async function listQuotations(req, res, next) {
  try {
    const quotations = await Quotation.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, { message: 'Quotations fetched', data: { quotations } });
  } catch (err) {
    return next(err);
  }
}

export async function createQuotation(req, res, next) {
  try {
    const body = req.validatedBody;
    const totals = computeDocumentTotals(body.items, 0);
    const quotation = await Quotation.create({
      ...body,
      userId: req.user._id,
      subtotal: totals.subtotal,
      taxTotal: totals.taxTotal,
      grandTotal: totals.grandTotal,
    });
    return sendSuccess(res, { statusCode: 201, message: 'Quotation created', data: { quotation } });
  } catch (err) {
    return next(err);
  }
}

export async function updateQuotation(req, res, next) {
  try {
    const quotation = await Quotation.findOne({ _id: req.params.id, userId: req.user._id });
    if (!quotation) {
      return sendError(res, { statusCode: 404, message: 'Quotation not found', code: 'NOT_FOUND' });
    }
    const items = req.validatedBody.items || quotation.items;
    const totals = computeDocumentTotals(items, 0);
    Object.assign(quotation, req.validatedBody, {
      subtotal: totals.subtotal,
      taxTotal: totals.taxTotal,
      grandTotal: totals.grandTotal,
    });
    await quotation.save();
    return sendSuccess(res, { message: 'Quotation updated', data: { quotation } });
  } catch (err) {
    return next(err);
  }
}

export async function convertQuotationToInvoice(req, res, next) {
  try {
    const quotation = await Quotation.findOne({ _id: req.params.id, userId: req.user._id });
    if (!quotation) {
      return sendError(res, { statusCode: 404, message: 'Quotation not found', code: 'NOT_FOUND' });
    }
    if (quotation.status === 'CONVERTED') {
      return sendError(res, {
        statusCode: 400,
        message: 'Quotation already converted to an invoice',
        code: 'ALREADY_CONVERTED',
      });
    }

    const invoice = await Invoice.create({
      userId: req.user._id,
      customerId: quotation.customerId,
      invoiceNumber: `INV-${quotation.quotationNumber}-${Date.now().toString().slice(-4)}`,
      currency: quotation.currency,
      customerSnapshot: quotation.customerSnapshot,
      items: quotation.items,
      subtotal: quotation.subtotal,
      discount: 0,
      taxTotal: quotation.taxTotal,
      grandTotal: quotation.grandTotal,
      status: 'DRAFT',
    });

    quotation.status = 'CONVERTED';
    quotation.convertedInvoiceId = invoice._id;
    await quotation.save();

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Quotation converted to draft invoice',
      data: { invoice, quotation },
    });
  } catch (err) {
    return next(err);
  }
}

// ================= EXPENSES =================
export async function listExpenses(req, res, next) {
  try {
    const expenses = await Expense.find({ userId: req.user._id }).sort({ transactionDate: -1 });
    return sendSuccess(res, { message: 'Expenses fetched', data: { expenses } });
  } catch (err) {
    return next(err);
  }
}

export async function createExpense(req, res, next) {
  try {
    const expense = await Expense.create({ ...req.validatedBody, userId: req.user._id });
    return sendSuccess(res, { statusCode: 201, message: 'Entry added', data: { expense } });
  } catch (err) {
    return next(err);
  }
}

export async function updateExpense(req, res, next) {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: req.validatedBody },
      { new: true }
    );
    if (!expense) {
      return sendError(res, { statusCode: 404, message: 'Entry not found', code: 'NOT_FOUND' });
    }
    return sendSuccess(res, { message: 'Entry updated', data: { expense } });
  } catch (err) {
    return next(err);
  }
}

export async function deleteExpense(req, res, next) {
  try {
    const deleted = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) {
      return sendError(res, { statusCode: 404, message: 'Entry not found', code: 'NOT_FOUND' });
    }
    return sendSuccess(res, { message: 'Entry deleted' });
  } catch (err) {
    return next(err);
  }
}

// ================= UDHAAR LEDGER =================
export async function listLedger(req, res, next) {
  try {
    const filter = { userId: req.user._id };
    if (req.query.customerId) filter.customerId = req.query.customerId;
    const entries = await LedgerEntry.find(filter).sort({ transactionDate: -1 });
    const balance = computeLedgerBalance(entries);
    return sendSuccess(res, { message: 'Ledger fetched', data: { entries, balance } });
  } catch (err) {
    return next(err);
  }
}

export async function createLedgerEntry(req, res, next) {
  try {
    const { customerId } = req.validatedBody;
    const customer = await Customer.findOne({ _id: customerId, userId: req.user._id });
    if (!customer) {
      return sendError(res, { statusCode: 404, message: 'Customer not found', code: 'NOT_FOUND' });
    }
    const entry = await LedgerEntry.create({ ...req.validatedBody, userId: req.user._id });
    return sendSuccess(res, { statusCode: 201, message: 'Ledger entry added', data: { entry } });
  } catch (err) {
    return next(err);
  }
}

export async function reverseLedgerEntry(req, res, next) {
  try {
    const original = await LedgerEntry.findOne({ _id: req.params.id, userId: req.user._id });
    if (!original) {
      return sendError(res, { statusCode: 404, message: 'Ledger entry not found', code: 'NOT_FOUND' });
    }

    const existingReversal = await LedgerEntry.findOne({
      userId: req.user._id,
      reversalOf: original._id,
    });
    if (existingReversal) {
      return sendError(res, {
        statusCode: 400,
        message: 'This ledger entry has already been reversed',
        code: 'ALREADY_REVERSED',
      });
    }

    const reversal = await LedgerEntry.create({
      userId: req.user._id,
      customerId: original.customerId,
      entryType: original.entryType === 'CREDIT' ? 'DEBIT' : 'CREDIT',
      amount: original.amount,
      currency: original.currency,
      description: `Reversal of entry ${original._id}`,
      reversalOf: original._id,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Reversal entry recorded',
      data: { entry: reversal },
    });
  } catch (err) {
    return next(err);
  }
}

// ================= REPORTS =================
export async function getBusinessReports(req, res, next) {
  try {
    const [expenses, invoices, ledgerEntries] = await Promise.all([
      Expense.find({ userId: req.user._id }),
      Invoice.find({ userId: req.user._id, status: { $ne: 'CANCELLED' } }),
      LedgerEntry.find({ userId: req.user._id }),
    ]);

    let totalIncome = new Decimal(0);
    let totalExpense = new Decimal(0);
    for (const e of expenses) {
      if (e.type === 'INCOME') totalIncome = totalIncome.plus(e.amount);
      else totalExpense = totalExpense.plus(e.amount);
    }

    let invoicedTotal = new Decimal(0);
    for (const inv of invoices) {
      invoicedTotal = invoicedTotal.plus(inv.grandTotal);
    }

    const ledgerBalance = computeLedgerBalance(ledgerEntries);

    return sendSuccess(res, {
      message: 'Business report generated',
      data: {
        totalIncome: Number(totalIncome.toFixed(2)),
        totalExpense: Number(totalExpense.toFixed(2)),
        netProfit: Number(totalIncome.minus(totalExpense).toFixed(2)),
        invoicedTotal: Number(invoicedTotal.toFixed(2)),
        invoiceCount: invoices.length,
        ledgerBalance,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function exportBusinessReportCsv(req, res, next) {
  try {
    const expenses = await Expense.find({ userId: req.user._id }).sort({ transactionDate: -1 });
    const header = 'Date,Type,Category,Amount,Currency,Description\n';
    const rows = expenses
      .map((e) => {
        const date = new Date(e.transactionDate).toISOString().slice(0, 10);
        const desc = `"${String(e.description || '').replace(/"/g, '""')}"`;
        return `${date},${e.type},${e.category},${e.amount},${e.currency},${desc}`;
      })
      .join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="alp-business-report.csv"');
    return res.status(200).send(header + rows);
  } catch (err) {
    return next(err);
  }
}
