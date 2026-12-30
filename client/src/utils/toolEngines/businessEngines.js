import Decimal from 'decimal.js';

export function calculateGst({ amount, ratePct, mode = 'exclusive', taxType = 'cgst_sgst' }) {
  const amt = new Decimal(amount);
  const rate = new Decimal(ratePct);
  if (amt.lt(0)) throw new Error('Amount cannot be negative.');
  if (rate.lt(0) || rate.gt(100)) throw new Error('GST rate must be between 0% and 100%.');

  let baseAmount;
  let gstAmount;
  let totalAmount;

  if (mode === 'inclusive') {
    baseAmount = amt.div(rate.div(100).plus(1));
    gstAmount = amt.minus(baseAmount);
    totalAmount = amt;
  } else {
    baseAmount = amt;
    gstAmount = amt.times(rate).div(100);
    totalAmount = baseAmount.plus(gstAmount);
  }

  const halfGst = gstAmount.div(2);
  return {
    baseAmount: Number(baseAmount.toFixed(2)),
    gstAmount: Number(gstAmount.toFixed(2)),
    totalAmount: Number(totalAmount.toFixed(2)),
    cgst: taxType === 'cgst_sgst' ? Number(halfGst.toFixed(2)) : 0,
    sgst: taxType === 'cgst_sgst' ? Number(halfGst.toFixed(2)) : 0,
    igst: taxType === 'igst' ? Number(gstAmount.toFixed(2)) : 0,
  };
}

export function calculateProfit({ costPrice, sellingPrice, expenses = 0 }) {
  const cost = new Decimal(costPrice).plus(expenses || 0);
  const sell = new Decimal(sellingPrice);
  if (cost.lt(0) || sell.lt(0)) throw new Error('Prices and expenses cannot be negative.');

  const profit = sell.minus(cost);
  const marginPct = sell.gt(0) ? profit.div(sell).times(100) : new Decimal(0);
  const markupPct = cost.gt(0) ? profit.div(cost).times(100) : new Decimal(0);

  return {
    totalCost: Number(cost.toFixed(2)),
    profit: Number(profit.toFixed(2)),
    isProfit: profit.gte(0),
    marginPct: Number(marginPct.toFixed(2)),
    markupPct: Number(markupPct.toFixed(2)),
  };
}

export function calculateInvoiceTotals(items, discountAmount = 0) {
  let subtotal = new Decimal(0);
  let taxTotal = new Decimal(0);

  for (const item of items) {
    const lineBase = new Decimal(item.quantity || 0).times(item.unitPrice || 0);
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

export function generateVCard({ name, organization, title, phone, email, website }) {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${name || ''}`,
    organization ? `ORG:${organization}` : '',
    title ? `TITLE:${title}` : '',
    phone ? `TEL;TYPE=WORK,VOICE:${phone}` : '',
    email ? `EMAIL;TYPE=INTERNET:${email}` : '',
    website ? `URL:${website}` : '',
    'END:VCARD',
  ].filter(Boolean);
  return lines.join('\r\n');
}
