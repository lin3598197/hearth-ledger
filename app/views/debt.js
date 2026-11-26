/* views/debt.js — the repayment calculator: balance, rate, monthly payment, and the schedule it implies.
   Rates are the Bank of England's published quoted and effective rates, not invented ones. */

import { gbp, gbpP, pct, readNum } from '../money.js';
import { amortise, paymentForTerm } from '../tools/amortise.js';
import { sourceLine } from '../data/sources.js';

const RATE_CHOICES = [
  { key: 'card', label: 'Credit card, average quoted rate', rate: 24.71, balance: 3000, note: 'Bank of England, September 2026' },
  { key: 'overdraft', label: 'Overdraft, average quoted rate', rate: 34.52, balance: 1200, note: 'Bank of England, September 2026' },
  { key: 'loan5k', label: 'Personal loan, £5,000', rate: 11.52, balance: 5000, note: 'Bank of England, September 2026' },
  { key: 'loan10k', label: 'Personal loan, £10,000', rate: 6.98, balance: 10000, note: 'Bank of England, September 2026' },
  { key: 'newMortgage', label: 'New mortgage, effective rate', rate: 4.63, balance: 200000, note: 'Bank of England, September 2026' },
  { key: 'stockMortgage', label: 'Mortgage stock, effective rate', rate: 4.03, balance: 180000, note: 'Bank of England, September 2026' },
];

export const debtView = {
  kicker: 'Tool 02 · Debt and interest',
  title: 'What a balance really costs to clear',
  lede: 'Put in what you owe, the rate you are charged, and what you can pay each month. The schedule below is calculated month by month, interest on the outstanding balance first. The rates in the menu are the Bank of England\u2019s published averages for September 2026.',
  meta: 'Rate: Bank of England, Money and Credit, September 2026<br>Bank Rate 4.00% since 5 November 2026',

  render(root) {
    root.innerHTML = `
      <div class="grid grid-tool">
        <section class="panel">
          <div class="panel-head"><h3>What you owe</h3><span class="tag">£ sterling</span></div>

          <label class="field">
            <span>Which rate to start from</span>
            <select class="select" id="d-preset">
              ${RATE_CHOICES.map((r) => `<option value="${r.key}">${r.label} — ${r.rate}%</option>`).join('')}
            </select>
            <em class="field-hint" id="d-note">Bank of England, September 2026</em>
          </label>

          <div class="row">
            <label class="field">
              <span>Balance owed</span>
              <div class="input-money"><span>£</span><input class="input" id="d-balance" type="number" min="0" step="50" value="3000" inputmode="decimal"></div>
            </label>
            <label class="field">
              <span>Annual rate (APR)</span>
              <div class="input-money"><span></span><input class="input" id="d-rate" type="number" min="0" max="200" step="0.01" value="24.71" inputmode="decimal"><span>%</span></div>
            </label>
          </div>

          <label class="field">
            <span>Monthly payment</span>
            <div class="input-money"><span>£</span><input class="input" id="d-payment" type="number" min="0" step="5" value="150" inputmode="decimal"></div>
            <input type="range" id="d-slider" min="10" max="600" step="5" value="150" aria-label="Monthly payment slider">
            <em class="field-hint">Drag to see how the total interest moves. The Bank of England's average credit card balance is paid off slowly at the minimum, which is why the term matters more than the rate.</em>
          </label>

          <div class="btn-row">
            <button class="btn btn-ghost" id="d-clear36" type="button">Clear it in 3 years</button>
            <button class="btn btn-ghost" id="d-clear60" type="button">Clear it in 5 years</button>
          </div>
        </section>

        <div>
          <div id="d-result" class="result" aria-live="polite"></div>

          <div class="panel" style="margin-top:18px">
            <div class="panel-head"><h3>Balance, month by month</h3><span class="tag">first 36 payments</span></div>
            <div id="d-chart"></div>
          </div>
        </div>
      </div>

      <h2>The schedule</h2>
      <p class="sub" id="d-summary">Interest is charged on the balance at one twelfth of the annual rate, then your payment comes off. Early payments are mostly interest; later ones are mostly capital.</p>
      <div class="table-wrap panel panel-flush" style="max-height:420px;overflow-y:auto">
        <table>
          <thead><tr><th class="num">Month</th><th class="num">Payment</th><th class="num">Interest</th><th class="num">Off the balance</th><th class="num">Balance left</th></tr></thead>
          <tbody id="d-rows"></tbody>
        </table>
      </div>
      <p class="src"><b>Source for the rates.</b> ${sourceLine('boeRates')}. The quoted rate is the average advertised rate on representative products; the effective rate is what borrowers actually paid. Your own rate depends on your credit record, and lenders need only give the advertised rate to 51% of successful applicants. Bank Rate context: ${sourceLine('boeRate')}.</p>

      <h2>What the interest means in practice</h2>
      <div class="grid grid-3">
        <div class="panel">
          <div class="panel-head"><h3>Why the minimum payment traps people</h3></div>
          <p style="font-size:13px;margin:0">A credit card at ${pct(24.71, 2)} charges about ${gbpP(3000 * 0.2471 / 12)} of interest a month on a £3,000 balance. Pay £75 and almost all of it goes on interest; the balance barely moves. Pay ${gbp(150)} and the debt clears in a few years. Same rate, same balance — the only difference is the payment.</p>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>Order of attack</h3></div>
          <p style="font-size:13px;margin:0">Clear the highest rate first, not the biggest balance. An overdraft at ${pct(34.52, 2)} costs more per pound than a card at ${pct(24.71, 2)}, and both cost far more than a mortgage at ${pct(4.63, 2)}. Once the expensive debt is gone, the money that was servicing it can go to the next one.</p>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>Rates are moving up</h3></div>
          <p style="font-size:13px;margin:0">The Bank of England raised Bank Rate to 4.00% on 5 November 2026 and said it expects inflation to reach about 5% by mid-2027. Variable-rate debt will follow. If a fixed rate is ending, the replacement rate — not the old one — is what your budget has to carry.</p>
        </div>
      </div>
    `;

    const presetEl = root.querySelector('#d-preset');
    const balEl = root.querySelector('#d-balance');
    const rateEl = root.querySelector('#d-rate');
    const payEl = root.querySelector('#d-payment');
    const sliderEl = root.querySelector('#d-slider');
    const noteEl = root.querySelector('#d-note');
    const resultEl = root.querySelector('#d-result');
    const rowsEl = root.querySelector('#d-rows');
    const chartEl = root.querySelector('#d-chart');
    const summaryEl = root.querySelector('#d-summary');

    function paint() {
      const balance = readNum(balEl, 0);
      const rate = readNum(rateEl, 0);
      const payment = readNum(payEl, 0);
      const res = amortise(balance, rate, payment);

      const years = res.months === Infinity ? null : res.months / 12;
      const interestShare = res.totalPaid > 0 ? (res.totalInterest / balance) * 100 : 0;

      if (!res.cleared && res.months === Infinity) {
        resultEl.className = 'result is-deficit';
        resultEl.innerHTML = `
          <div class="k" style="font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)">This payment never clears the debt</div>
          <div class="amount">${gbp(res.minimumToClear)}</div>
          <p class="verdict">At ${pct(rate, 2)}, the interest alone is ${gbp(res.minimumToClear)} a month. Any payment at or below that leaves the balance standing or growing. You need to pay more than ${gbp(res.minimumToClear)} to make progress.</p>`;
      } else {
        const tone = interestShare > 50 ? 'is-deficit' : 'is-surplus';
        resultEl.className = `result ${tone}`;
        resultEl.innerHTML = `
          <div class="k" style="font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)">Debt-free in</div>
          <div class="amount">${res.months} month${res.months === 1 ? '' : 's'}</div>
          <p class="verdict">
            ${years !== null ? `That is ${years.toFixed(1)} years. ` : ''}
            You will pay <strong>${gbp(res.totalInterest)}</strong> in interest — ${pct(interestShare, 0)} of the balance — and ${gbp(res.totalPaid)} in all.
            ${interestShare > 50 ? ' More than half of what you pay is interest, so a bigger monthly payment is worth far more than shopping for a slightly lower rate.' : ''}
          </p>`;
      }

      // Schedule rows — capped so the DOM stays small, with a note when cut.
      const shown = res.schedule.slice(0, 120);
      rowsEl.innerHTML = shown.map((r) => `
        <tr>
          <td class="num">${r.month}</td>
          <td class="num">${gbpP(r.paid ?? payment)}</td>
          <td class="num">${gbpP(r.interest)}</td>
          <td class="num">${gbpP(r.principal)}</td>
          <td class="num">${gbpP(r.balance)}</td>
        </tr>`).join('') + (res.schedule.length > 120
        ? `<tr><td colspan="5" style="text-align:center;color:var(--mute);font-size:12px">Showing the first 120 of ${res.schedule.length} payments. The totals above use them all.</td></tr>`
        : '');

      summaryEl.textContent = res.cleared
        ? `Paying ${gbp(payment)} a month clears ${gbp(balance)} in ${res.months} payments. The last payment is smaller than the rest. Total interest ${gbp(res.totalInterest)}.`
        : `At ${gbp(payment)} a month the balance is not falling. Interest of ${gbp(balance * (rate / 100) / 12)} a month is being added.`;

      // Balance curve
      const pts = res.schedule.slice(0, 36);
      if (pts.length) {
        const W = 520, H = 150, padL = 52, padR = 10, padT = 10, padB = 24;
        const maxB = Math.max(balance, ...pts.map((p) => p.balance));
        const plotW = W - padL - padR, plotH = H - padT - padB;
        const x = (i) => padL + (i / Math.max(1, pts.length - 1)) * plotW;
        const y = (b) => padT + plotH - (b / (maxB || 1)) * plotH;
        const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(p.balance).toFixed(1)}`).join(' ');
        const area = `${line} L${x(pts.length - 1).toFixed(1)} ${padT + plotH} L${padL} ${padT + plotH} Z`;
        chartEl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="chart-bars" role="img" aria-label="Balance falling over the first 36 payments">
          <path d="${area}" fill="#DCE9E3"/>
          <path d="${line}" fill="none" stroke="#16453B" stroke-width="2"/>
          <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#CBBEA6"/>
          <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" class="axis-label">${gbp(maxB)}</text>
          <text x="${padL - 6}" y="${padT + plotH}" text-anchor="end" class="axis-label">£0</text>
          <text x="${padL}" y="${H - 6}" class="axis-label">month 1</text>
          <text x="${W - padR}" y="${H - 6}" text-anchor="end" class="axis-label">month ${pts.length}</text>
        </svg>`;
      } else {
        chartEl.innerHTML = '';
      }
    }

    presetEl.addEventListener('change', () => {
      const c = RATE_CHOICES.find((r) => r.key === presetEl.value);
      if (!c) return;
      rateEl.value = c.rate;
      balEl.value = c.balance;
      noteEl.textContent = c.note;
      sliderEl.max = String(Math.max(600, Math.ceil(c.balance / 40)));
      payEl.value = Math.max(10, Math.round(c.balance * 0.03));
      sliderEl.value = payEl.value;
      paint();
    });
    payEl.addEventListener('input', () => { sliderEl.value = payEl.value; paint(); });
    sliderEl.addEventListener('input', () => { payEl.value = sliderEl.value; paint(); });
    balEl.addEventListener('input', paint);
    rateEl.addEventListener('input', paint);
    root.querySelector('#d-clear36').addEventListener('click', () => {
      const p = paymentForTerm(readNum(balEl, 0), readNum(rateEl, 0), 36);
      payEl.value = Math.ceil(p); sliderEl.value = Math.ceil(p); paint();
    });
    root.querySelector('#d-clear60').addEventListener('click', () => {
      const p = paymentForTerm(readNum(balEl, 0), readNum(rateEl, 0), 60);
      payEl.value = Math.ceil(p); sliderEl.value = Math.ceil(p); paint();
    });

    paint();
  },
};
