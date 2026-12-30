import Decimal from 'decimal.js';

export function calculateEmi({ principal, annualRate, months }) {
  const p = new Decimal(principal);
  const n = Number(months);
  const rAnnual = new Decimal(annualRate);

  if (p.lte(0)) throw new Error('Principal amount must be greater than 0.');
  if (!Number.isInteger(n) || n <= 0 || n > 600) {
    throw new Error('Loan duration must be between 1 and 600 months.');
  }
  if (rAnnual.lt(0)) throw new Error('Interest rate cannot be negative.');

  let emi;
  if (rAnnual.eq(0)) {
    emi = p.div(n);
  } else {
    const r = rAnnual.div(1200);
    const factor = r.plus(1).pow(n);
    emi = p.times(r).times(factor).div(factor.minus(1));
  }

  const totalRepayment = emi.times(n);
  const totalInterest = totalRepayment.minus(p);

  const schedule = [];
  let balance = p;
  const rMonthly = rAnnual.div(1200);
  for (let m = 1; m <= n; m += 1) {
    const interest = rAnnual.eq(0) ? new Decimal(0) : balance.times(rMonthly);
    const principalPaid = emi.minus(interest);
    balance = Decimal.max(0, balance.minus(principalPaid));
    schedule.push({
      month: m,
      emi: Number(emi.toFixed(2)),
      principal: Number(principalPaid.toFixed(2)),
      interest: Number(interest.toFixed(2)),
      balance: Number(balance.toFixed(2)),
    });
  }

  return {
    monthlyEmi: Number(emi.toFixed(2)),
    totalInterest: Number(totalInterest.toFixed(2)),
    totalRepayment: Number(totalRepayment.toFixed(2)),
    schedule,
  };
}

const UNIT_FACTORS = {
  length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048, in: 0.0254 },
  weight: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237, oz: 0.028349523125 },
  area: { sqm: 1, sqkm: 1e6, sqft: 0.09290304, acre: 4046.8564224, ha: 10000 },
  volume: { l: 1, ml: 0.001, gal: 3.785411784, cup: 0.2365882365 },
  speed: { mps: 1, kmh: 1 / 3.6, mph: 0.44704 },
  storage: { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 },
};

export function convertUnit({ category, value, from, to }) {
  const val = new Decimal(value);
  if (category === 'temperature') {
    let celsius;
    if (from === 'C') celsius = val;
    else if (from === 'F') celsius = val.minus(32).times(5).div(9);
    else if (from === 'K') celsius = val.minus(273.15);
    else throw new Error('Unsupported temperature unit.');

    let out;
    if (to === 'C') out = celsius;
    else if (to === 'F') out = celsius.times(9).div(5).plus(32);
    else if (to === 'K') out = celsius.plus(273.15);
    else throw new Error('Unsupported temperature unit.');

    return Number(out.toFixed(4));
  }

  const table = UNIT_FACTORS[category];
  if (!table || !table[from] || !table[to]) {
    throw new Error('Unsupported unit conversion.');
  }
  const base = val.times(table[from]);
  return Number(base.div(table[to]).toFixed(6));
}

export function calculateDiscount({ price, discountPct, taxPct = 0 }) {
  const p = new Decimal(price);
  const d = new Decimal(discountPct);
  const t = new Decimal(taxPct);

  if (p.lt(0)) throw new Error('Original price cannot be negative.');
  if (d.lt(0) || d.gt(100)) throw new Error('Discount percentage must be between 0 and 100.');
  if (t.lt(0) || t.gt(100)) throw new Error('Tax percentage must be between 0 and 100.');

  const savings = p.times(d).div(100);
  const discounted = p.minus(savings);
  const taxAmount = discounted.times(t).div(100);
  const finalPrice = discounted.plus(taxAmount);

  return {
    savings: Number(savings.toFixed(2)),
    discountedPrice: Number(discounted.toFixed(2)),
    taxAmount: Number(taxAmount.toFixed(2)),
    finalPrice: Number(finalPrice.toFixed(2)),
  };
}

export function countWorkingDays(startStr, endStr, { weekendDays = [0, 6], holidays = [] } = {}) {
  const start = new Date(`${startStr}T00:00:00Z`);
  const end = new Date(`${endStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error('Invalid date provided.');
  }
  if (start > end) throw new Error('Start date must be before or equal to end date.');

  const holidaySet = new Set(holidays.map((h) => h.trim()).filter(Boolean));
  let totalDays = 0;
  let workingDays = 0;
  const cursor = new Date(start);

  while (cursor <= end) {
    totalDays += 1;
    const iso = cursor.toISOString().slice(0, 10);
    const day = cursor.getUTCDay();
    if (!weekendDays.includes(day) && !holidaySet.has(iso)) {
      workingDays += 1;
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return { totalDays, workingDays };
}

export function convertTextCase(text, caseType) {
  const str = String(text || '');
  const words = str
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  switch (caseType) {
    case 'upper':
      return str.toUpperCase();
    case 'lower':
      return str.toLowerCase();
    case 'title':
      return str.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
    case 'sentence':
      return str.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());
    case 'camel':
      return words
        .map((w, i) =>
          i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        )
        .join('');
    case 'snake':
      return words.map((w) => w.toLowerCase()).join('_');
    case 'kebab':
      return words.map((w) => w.toLowerCase()).join('-');
    default:
      return str;
  }
}
