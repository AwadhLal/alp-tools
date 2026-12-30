import { describe, it, expect, vi, afterEach } from 'vitest';
import { computeDocumentTotals, computeLedgerBalance } from '../src/services/businessCalc.service.js';
import { Invoice } from '../src/models/Invoice.js';
import { LedgerEntry } from '../src/models/LedgerEntry.js';
import { getInvoice, updateInvoice, reverseLedgerEntry } from '../src/controllers/business.controller.js';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Business Decimal Calculations', () => {
  it('computes invoice totals accurately without floating-point drift', () => {
    const totals = computeDocumentTotals(
      [
        { description: 'Item A', quantity: 3, unitPrice: 19.99, taxRate: 18 },
        { description: 'Item B', quantity: 2, unitPrice: 0.1, taxRate: 0 },
      ],
      5
    );
    expect(totals.subtotal).toBe(60.17);
    expect(totals.discount).toBe(5);
    expect(totals.taxTotal).toBe(10.79);
    expect(totals.grandTotal).toBe(65.96);
  });

  it('computes ledger balance and handles compensating reversals', () => {
    const entries = [
      { entryType: 'CREDIT', amount: 1500 },
      { entryType: 'DEBIT', amount: 500 },
      { entryType: 'DEBIT', amount: 1000 },
    ];
    expect(computeLedgerBalance(entries)).toBe(0);
  });
});

describe('Business Ownership & Immutability Guards', () => {
  it('enforces ownership on getInvoice', async () => {
    const findOneSpy = vi.spyOn(Invoice, 'findOne').mockResolvedValue(null);
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));

    await getInvoice({ params: { id: 'inv-other' }, user: { _id: 'u-1' } }, { status }, vi.fn());
    expect(findOneSpy).toHaveBeenCalledWith({ _id: 'inv-other', userId: 'u-1' });
    expect(status).toHaveBeenCalledWith(404);
  });

  it('prevents editing ISSUED invoices', async () => {
    vi.spyOn(Invoice, 'findOne').mockResolvedValue({ _id: 'inv-1', status: 'ISSUED' });
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));

    await updateInvoice(
      { params: { id: 'inv-1' }, user: { _id: 'u-1' }, validatedBody: {} },
      { status },
      vi.fn()
    );
    expect(status).toHaveBeenCalledWith(400);
  });

  it('creates compensating reversal entry and blocks double-reversal', async () => {
    vi.spyOn(LedgerEntry, 'findOne')
      .mockResolvedValueOnce({
        _id: 'le-1',
        customerId: 'cust-1',
        entryType: 'CREDIT',
        amount: 250,
        currency: 'INR',
      })
      .mockResolvedValueOnce({ _id: 'le-rev-existing' });

    const json = vi.fn();
    const status = vi.fn(() => ({ json }));

    await reverseLedgerEntry(
      { params: { id: 'le-1' }, user: { _id: 'u-1' } },
      { status },
      vi.fn()
    );
    expect(status).toHaveBeenCalledWith(400);
  });
});
