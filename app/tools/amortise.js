/* tools/amortise.js — the arithmetic behind the debt page: a level payment, month by month.
   One job: given balance, annual rate and monthly payment, produce the schedule and the total interest. */

/**
 * @param {number} balance  what is owed now
 * @param {number} aprPct   annual rate as a percentage, e.g. 24.71
 * @param {number} payment  fixed monthly payment
 * @returns {{schedule:Array<{month:number,interest:number,principal:number,balance:number}>,
 *            months:number, totalInterest:number, totalPaid:number, cleared:boolean, minimumToClear:number}}
 */
export function amortise(balance, aprPct, payment) {
  const b0 = Math.max(0, Number(balance) || 0);
  const apr = Math.max(0, Number(aprPct) || 0);
  const pay = Math.max(0, Number(payment) || 0);
  const r = apr / 100 / 12;

  // The smallest level payment that ever clears the debt.
  const minimumToClear = r > 0 ? b0 * r : b0 <= 0 ? 0 : b0;

  const schedule = [];
  let bal = b0;
  let totalInterest = 0;
  const cap = 1200; // 100 years; a payment this small is a warning, not a plan

  if (b0 <= 0 || pay <= 0) {
    return { schedule, months: 0, totalInterest: 0, totalPaid: 0, cleared: b0 <= 0, minimumToClear };
  }
  // A payment that does not cover the interest will never clear; show a year of it and say so.
  if (pay <= b0 * r) {
    for (let m = 1; m <= 12; m += 1) {
      const interest = bal * r;
      const principal = pay - interest;
      bal = Math.max(0, bal + interest - pay);
      totalInterest += interest;
      schedule.push({ month: m, interest, principal, balance: bal });
    }
    return { schedule, months: Infinity, totalInterest, totalPaid: pay * 12, cleared: false, minimumToClear };
  }

  let m = 0;
  while (bal > 0.005 && m < cap) {
    m += 1;
    const interest = bal * r;
    let principal = pay - interest;
    let actual = pay;
    if (principal > bal) {
      principal = bal;
      actual = bal + interest;
      bal = 0;
    } else {
      bal -= principal;
    }
    totalInterest += interest;
    schedule.push({ month: m, interest, principal, balance: bal, paid: actual });
  }

  return {
    schedule,
    months: m,
    totalInterest,
    totalPaid: b0 + totalInterest,
    cleared: bal <= 0.005,
    minimumToClear,
  };
}

/** The payment needed to clear a balance in exactly n months. */
export function paymentForTerm(balance, aprPct, months) {
  const b = Math.max(0, Number(balance) || 0);
  const r = (Number(aprPct) || 0) / 100 / 12;
  const n = Math.max(1, Math.round(Number(months) || 1));
  if (b <= 0) return 0;
  if (r === 0) return b / n;
  return (b * r) / (1 - Math.pow(1 + r, -n));
}

/** Months of essential spending a balance covers. */
export function monthsOfCover(balance, essentialMonthly) {
  const e = Math.max(1, Number(essentialMonthly) || 1);
  return Math.max(0, Number(balance) || 0) / e;
}
