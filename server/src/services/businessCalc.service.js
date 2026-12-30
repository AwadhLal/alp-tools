import Decimal from 'decimal.js';

export function computeDocumentTotals(items, discountAmount = 0) {
  let subtotal = new Decimal(0);
  let taxTotal = new Decimal(0);

  for (const item of items) {
    const lineBase = new Decimal(item.quantity).times(item.unitPrice);
    const lineTax = lineBase.times(item.taxRate || 0).div(100);
    subtotal = subtotal.plus(lineBase);
    taxTotal = taxTotal.plus(lineTax);
  }

  const discount = Decimal.min(subtotal, new Decimal(discountAmount || 0));
  const grandTotal = Decimal.max(0, subtotal.minus(discount).plus(taxTotal));

  return {
    subtotal: Number(subtotal.toFixed(2)),
    discount: Number(discount.toFixed(2)),
    taxTotal: Number(taxTotal.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
  };
}

export function computeLedgerBalance(entries) {
  let balance = new Decimal(0);
  for (const entry of entries) {
    const amt = new Decimal(entry.amount);
    if (entry.entryType === 'CREDIT') {
      balance = balance.plus(amt);
    } else if (entry.entryType === 'DEBIT') {
      balance = balance.minus(amt);
    }
  }
  return Number(balance.toFixed(2));
}
