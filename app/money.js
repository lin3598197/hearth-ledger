/* money.js — pounds, weeks and months, and the 2026-27 tax arithmetic.
   One job: turn numbers into UK money strings and pay into take-home pay.
   Rates: GOV.UK, Rates and thresholds for employers 2026 to 2027; Income Tax rates and allowances. */

export const RATES = {
  personalAllowance: 12570,
  basicLimit: 50270,
  higherLimit: 125140,
  basic: 0.20,
  higher: 0.40,
  additional: 0.45,
  niPrimary: 12570,
  niUpper: 50270,
  niMain: 0.08,
  niTop: 0.02,
  year: '2026-27',
  source: 'GOV.UK, Income Tax rates and allowances and Rates and thresholds for employers',
};

const gbp0 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
const gbp2 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** £1,234 — whole pounds, the way a bill is written. */
export function gbp(value) {
  const n = Number(value);
  return Number.isFinite(n) ? gbp0.format(Math.round(n)) : '—';
}

/** £1,234.56 — pence, for rates and per-week figures. */
export function gbpP(value) {
  const n = Number(value);
  return Number.isFinite(n) ? gbp2.format(n) : '—';
}

/** 1,234 — plain grouped integer. */
export function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? new Intl.NumberFormat('en-GB').format(Math.round(n)) : '—';
}

export function pct(value, dp = 1) {
  const n = Number(value);
  return Number.isFinite(n) ? `${n.toFixed(dp)}%` : '—';
}

/** Weekly to monthly: 52 weeks over 12 months, the ONS convention. */
export const weeklyToMonthly = (w) => (Number(w) || 0) * 52 / 12;
/** Monthly to weekly. */
export const monthlyToWeekly = (m) => (Number(m) || 0) * 12 / 52;

export function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

/** Read a number out of an input, falling back to the input's default. */
export function readNum(el, fallback = 0) {
  const v = parseFloat(String(el.value).replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(v) && v >= 0 ? v : fallback;
}

/** Income Tax on a gross annual salary, 2026-27 bands. */
export function incomeTax(gross) {
  const g = Math.max(0, Number(gross) || 0);
  // Personal allowance tapers by £1 for every £2 above £100,000.
  const taper = g > 100000 ? Math.min(RATES.personalAllowance, (g - 100000) / 2) : 0;
  const allowance = RATES.personalAllowance - taper;
  const taxable = Math.max(0, g - allowance);
  let tax = 0;
  const bands = [
    [RATES.basicLimit - RATES.personalAllowance, RATES.basic],
    [RATES.higherLimit - RATES.basicLimit, RATES.higher],
    [Infinity, RATES.additional],
  ];
  let left = taxable;
  for (const [width, rate] of bands) {
    const slice = Math.min(left, width);
    tax += slice * rate;
    left -= slice;
    if (left <= 0) break;
  }
  return tax;
}

/** Class 1 employee National Insurance, 2026-27: 8% to the upper earnings limit, 2% above. */
export function nationalInsurance(gross) {
  const g = Math.max(0, Number(gross) || 0);
  const main = clamp(g, 0, RATES.niUpper) - RATES.niPrimary;
  const top = Math.max(0, g - RATES.niUpper);
  return Math.max(0, main) * RATES.niMain + top * RATES.niTop;
}

/** Gross annual salary to monthly take-home, after Income Tax and employee NI. */
export function takeHome(gross) {
  const tax = incomeTax(gross);
  const ni = nationalInsurance(gross);
  const netYear = gross - tax - ni;
  return {
    gross: Number(gross) || 0,
    tax,
    ni,
    netYear,
    netMonth: netYear / 12,
    deductionRate: gross > 0 ? (tax + ni) / gross : 0,
  };
}

/** The daily rate an annual interest figure implies, for short illustrative lines. */
export function annualToMonthlyRate(apr) {
  return Math.pow(1 + (Number(apr) || 0) / 100, 1 / 12) - 1;
}
