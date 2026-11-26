/* views/budget.js — the budget calculator: income in, fixed and variable costs out, surplus or deficit,
   and a chart of where the money goes. Every default is a published figure from data/costs.js. */

import { gbp, monthlyToWeekly, readNum, pct } from '../money.js';
import { budgetDefaults, MEDIAN_DISPOSABLE_MONTH, ESSENTIAL_MONTHLY } from '../data/costs.js';
import { donut } from '../charts/donut.js';
import { sourceLine } from '../data/sources.js';

const GROUPS = [
  { key: 'Housing', colour: '#16453B', note: 'Rent or mortgage, council tax, energy, water, insurance' },
  { key: 'Everyday', colour: '#A8401C', note: 'Food, transport, phones, childcare, TV' },
  { key: 'Commitments', colour: '#A9803A', note: 'Debt, savings, leisure' },
];

export const budgetView = {
  kicker: 'Tool 01 · Budget calculator',
  title: 'Where this month\u2019s money goes',
  lede: 'Start from your take-home pay, then work through the bills a UK household actually faces. Every figure in the boxes is a published average — change any of them to your own and the total, the verdict and the chart follow.',
  meta: 'Defaults: ONS Family Spending FYE 2025, Ofgem price cap, MHCLG, Water UK, Coram',

  render(root) {
    root.innerHTML = `
      <div class="grid grid-tool">
        <section class="panel">
          <div class="panel-head">
            <h3>Money in and out, per month</h3>
            <span class="tag">£ sterling</span>
          </div>

          <label class="field">
            <span>Take-home pay, all adults</span>
            <div class="input-money"><span>£</span><input id="b-income" class="input" type="number" min="0" step="10" value="${Math.round(MEDIAN_DISPOSABLE_MONTH)}" inputmode="decimal"></div>
            <em class="field-hint">Median UK household disposable income is £39,200 a year, £${Math.round(MEDIAN_DISPOSABLE_MONTH)} a month, after tax and council tax. <b>ONS, FYE 2025</b></em>
          </label>

          <div id="b-lines"></div>

          <div class="btn-row">
            <button class="btn-ghost btn" id="b-reset" type="button">Reset to published averages</button>
            <button class="btn-ghost btn" id="b-essential" type="button">Show essentials only</button>
          </div>
        </section>

        <div>
          <div id="b-result" class="result is-surplus" aria-live="polite"></div>
          <div class="panel" style="margin-top:18px">
            <div class="panel-head"><h3>Where the money goes</h3><span class="tag">share of spending</span></div>
            <div class="grid grid-donut">
              <div id="b-donut"></div>
              <ul class="legend" id="b-legend"></ul>
            </div>
          </div>
        </div>
      </div>

      <h2>What the verdict is telling you</h2>
      <p class="sub">A surplus is money that has not been given a job. A deficit is not automatically a crisis — it may be one month with a car repair in it — but a deficit that repeats needs a decision, not a loan.</p>

      <div class="grid grid-3">
        <div class="panel">
          <div class="panel-head"><h3>If you are in surplus</h3></div>
          <ul class="plain">
            <li>Fill an emergency fund before anything else: three months of essential spending is the site's own target, priced on the <a href="#/savings">savings page</a>.</li>
            <li>Then clear the most expensive debt. A credit card at the Bank of England's average quoted rate costs more than any savings account pays — see <a href="#/debt">debt and interest</a>.</li>
            <li>Only then raise pension contributions or overpay a mortgage.</li>
          </ul>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>If you are in deficit</h3></div>
          <ul class="plain">
            <li>Sort the real essentials from the rest. Housing, energy, water, food and council tax are not negotiable; a subscription is.</li>
            <li>Check what you are entitled to rather than borrowing: the <a href="#/benefits">benefits page</a> lists the 2026-27 thresholds.</li>
            <li>Ring the creditor before you miss a payment — most have a hardship route, and a missed payment costs more than a phone call.</li>
          </ul>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>What this cannot see</h3></div>
          <ul class="plain">
            <li>Irregular income. If you are paid weekly or on shifts, budget on the lowest normal month and treat the rest as a buffer.</li>
            <li>Annual bills that are not monthly: car insurance, MOT, school uniform. Divide them by twelve and put the line in.</li>
            <li>Debt repayments you have already missed, which will show as arrears rather than a monthly figure.</li>
          </ul>
        </div>
      </div>

      <p class="src"><b>Sources.</b> ${sourceLine('onsSpending')}; ${sourceLine('ofgemCap')}; ${sourceLine('mhclgCouncil')}; ${sourceLine('waterUk')}; ${sourceLine('coram')}; ${sourceLine('tvLicence')}; ${sourceLine('onsRent')}. Income benchmark: ${sourceLine('onsIncome')}.</p>
    `;

    const linesEl = root.querySelector('#b-lines');
    const incomeEl = root.querySelector('#b-income');
    const resultEl = root.querySelector('#b-result');
    const donutEl = root.querySelector('#b-donut');
    const legendEl = root.querySelector('#b-legend');

    // Build the input rows, grouped.
    let html = '';
    for (const g of GROUPS) {
      html += `<h4 style="margin:16px 0 6px">${g.key}</h4>`;
      for (const line of budgetDefaults.lines.filter((l) => l.group === g.key)) {
        html += `<label class="field" style="margin-bottom:8px">
          <span style="display:flex;justify-content:space-between;align-items:baseline">
            <span>${line.label}</span>
            <span style="font-size:11px;color:var(--mute);font-weight:400">${line.group === 'Commitments' ? '' : 'average'}</span>
          </span>
          <div class="input-money"><span>£</span>
            <input class="input b-line" type="number" min="0" step="1" value="${line.value}" data-key="${line.key}" data-group="${line.group}" inputmode="decimal">
          </div>
        </label>`;
      }
    }
    linesEl.innerHTML = html;

    function collect() {
      const lines = [...linesEl.querySelectorAll('.b-line')].map((el) => ({
        key: el.dataset.key,
        group: el.dataset.group,
        value: readNum(el, 0),
      }));
      return { income: readNum(incomeEl, 0), lines };
    }

    function paint() {
      const { income, lines } = collect();
      const spend = lines.reduce((s, l) => s + l.value, 0);
      const net = income - spend;
      const isDeficit = net < 0;

      const groupTotals = GROUPS.map((g) => ({
        label: g.key,
        colour: g.colour,
        value: lines.filter((l) => l.group === g.key).reduce((s, l) => s + l.value, 0),
      }));

      // The verdict panel
      const biggest = [...lines].sort((a, b) => b.value - a.value)[0];
      const biggestLabel = biggest ? budgetDefaults.lines.find((l) => l.key === biggest.key)?.label : '';
      const pctOfIncome = income > 0 ? (spend / income) * 100 : 0;
      resultEl.className = `result ${isDeficit ? 'is-deficit' : 'is-surplus'}`;
      resultEl.innerHTML = `
        <div class="k" style="font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)">
          ${isDeficit ? 'Deficit this month' : 'Surplus this month'}
        </div>
        <div class="amount">${isDeficit ? '\u2212' : ''}${gbp(Math.abs(net))}</div>
        <p class="verdict">
          ${income > 0 ? `${pct(pctOfIncome, 1)} of take-home pay is committed. ` : ''}
          ${biggest ? `Your largest line is ${biggestLabel} at ${gbp(biggest.value)}. ` : ''}
          ${isDeficit
            ? `You are spending ${gbp(Math.abs(net))} a month more than comes in — ${gbp(Math.abs(net) * 12)} a year.`
            : `That is ${gbp(net * 12)} a year that could go to a buffer, a debt or a pension before it gets spent.`}
        </p>`;

      // The donut and legend
      const totalSpend = groupTotals.reduce((s, g) => s + g.value, 0);
      donutEl.innerHTML = donut(groupTotals, {
        value: gbp(totalSpend),
        sub: 'spent',
        aria: 'Spending split across housing, everyday costs and commitments',
      });
      legendEl.innerHTML = groupTotals.map((g) => `
        <li><span class="swatch" style="background:${g.colour}"></span>
          <span>${g.label}</span>
          <span class="sh">${totalSpend > 0 ? pct((g.value / totalSpend) * 100, 0) : '0%'}</span>
          <span class="amt">${gbp(g.value)}</span>
        </li>`).join('') + `
        <li style="border-top:1px solid var(--rule);padding-top:6px;margin-top:3px">
          <span class="swatch" style="background:${isDeficit ? '#9C2B1B' : '#2F6B4F'}"></span>
          <span>${isDeficit ? 'Shortfall' : 'Left over'}</span>
          <span class="sh">${totalSpend > 0 ? pct((Math.abs(net) / (totalSpend + Math.abs(net))) * 100, 0) : '0%'}</span>
          <span class="amt">${gbp(net)}</span></li>
        <li style="font-size:11px;color:var(--mute);line-height:1.45;margin-top:4px">
          A week, that is ${gbp(monthlyToWeekly(spend))} of spending against ${gbp(monthlyToWeekly(income))} coming in.
        </li>`;
    }

    linesEl.addEventListener('input', paint);
    incomeEl.addEventListener('input', paint);
    root.querySelector('#b-reset').addEventListener('click', () => {
      incomeEl.value = Math.round(MEDIAN_DISPOSABLE_MONTH);
      for (const el of linesEl.querySelectorAll('.b-line')) {
        const def = budgetDefaults.lines.find((l) => l.key === el.dataset.key);
        el.value = def ? def.value : 0;
      }
      paint();
    });
    root.querySelector('#b-essential').addEventListener('click', () => {
      // Zero the discretionary lines and put the essentials back to their published averages.
      for (const el of linesEl.querySelectorAll('.b-line')) {
        const key = el.dataset.key;
        if (key === 'savings' || key === 'leisure' || key === 'tv') el.value = 0;
        else {
          const def = budgetDefaults.lines.find((l) => l.key === key);
          if (def) el.value = def.value;
        }
      }
      paint();
    });

    paint();
  },
};
