/* views/savings.js — the emergency fund: how many months of cover a balance buys, priced against
   the site's own sourced essential-spending figure, with a target and a progress ring. */

import { gbp, gbpP, pct, readNum, clamp } from '../money.js';
import { ESSENTIAL_MONTHLY, ESSENTIAL_ANNUAL, costLines } from '../data/costs.js';
import { donut } from '../charts/donut.js';
import { sourceLine } from '../data/sources.js';

const TARGETS = [
  { months: 1, label: 'One month', note: 'Enough to stop a single missed payslip becoming a debt.' },
  { months: 3, label: 'Three months', note: 'The site\u2019s default target for a household with two earners.' },
  { months: 6, label: 'Six months', note: 'The usual target for a single earner or a variable income.' },
  { months: 9, label: 'Nine months', note: 'For a self-employed household or one where a job change is likely.' },
];

export const savingsView = {
  kicker: 'Tool 03 · Savings and buffer',
  title: 'How many months of cover you really have',
  lede: 'An emergency fund is priced in months, not pounds. This page takes the essentials on the cost-of-living page — rent, energy, food, transport, childcare, council tax and water — sums them into one monthly figure, and tells you how long a balance would last against it.',
  meta: 'Essential spending: built from ONS, Ofgem, MHCLG, Water UK and Coram figures<br>Savings rate: Moneyfacts average, November 2026',

  render(root) {
    root.innerHTML = `
      <div class="stats" style="margin-bottom:22px">
        <div class="stat">
          <div class="k">Essential spending, a month</div>
          <div class="v">${gbp(ESSENTIAL_MONTHLY)}</div>
          <div class="n">the site's own sourced figure</div>
        </div>
        <div class="stat">
          <div class="k">A year of essentials</div>
          <div class="v">${gbp(ESSENTIAL_ANNUAL)}</div>
          <div class="n">twelve times the monthly figure</div>
        </div>
        <div class="stat">
          <div class="k">Average easy access rate</div>
          <div class="v">2.54%</div>
          <div class="n">a £5,000 balance · Moneyfacts, Nov 2026</div>
        </div>
        <div class="stat">
          <div class="k">Real return after CPI</div>
          <div class="v" style="color:var(--bad)">−1.06%</div>
          <div class="n">against 3.6% inflation · ONS, Oct 2026</div>
        </div>
      </div>

      <div class="grid grid-tool">
        <section class="panel">
          <div class="panel-head"><h3>Your buffer</h3><span class="tag">£ sterling</span></div>

          <label class="field">
            <span>What you have set aside</span>
            <div class="input-money"><span>£</span><input class="input" id="s-balance" type="number" min="0" step="100" value="4000" inputmode="decimal"></div>
            <input type="range" id="s-slider" min="0" max="40000" step="250" value="4000" aria-label="Balance slider">
          </label>

          <label class="field">
            <span>What you add each month</span>
            <div class="input-money"><span>£</span><input class="input" id="s-monthly" type="number" min="0" step="10" value="150" inputmode="decimal"></div>
          </label>

          <label class="field">
            <span>Months of cover you are aiming for</span>
            <select class="select" id="s-target">
              ${TARGETS.map((t) => `<option value="${t.months}"${t.months === 3 ? ' selected' : ''}>${t.label} — ${gbp(ESSENTIAL_MONTHLY * t.months)}</option>`).join('')}
            </select>
            <em class="field-hint" id="s-target-note">${TARGETS[1].note}</em>
          </label>

          <div class="btn-row">
            <button class="btn btn-ghost" id="s-apply" type="button">Use the site's three-month target</button>
          </div>
        </section>

        <div>
          <div id="s-result" class="result" aria-live="polite"></div>
          <div class="panel" style="margin-top:18px">
            <div class="panel-head"><h3>Progress to target</h3><span class="tag" id="s-pct">0%</span></div>
            <div class="grid grid-donut">
              <div id="s-ring"></div>
              <div>
                <div id="s-eta" style="font-size:13px;line-height:1.55;color:var(--ink-2)"></div>
                <div id="s-detail" style="margin-top:10px"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <h2>What counts as an essential</h2>
      <p class="sub">The monthly figure this page is built on. Add up only the lines a household cannot stop paying if income stops — the ones below, in order of size.</p>
      <div class="table-wrap panel panel-flush">
        <table>
          <thead><tr><th>Line</th><th class="num">A month</th><th class="num">Share of the total</th><th>What it is</th></tr></thead>
          <tbody>
            ${costLines.filter((l) => l.essential).sort((a, b) => b.monthly - a.monthly).map((l) => `
              <tr>
                <td>${l.label}</td>
                <td class="num">${gbp(l.monthly)}</td>
                <td class="num">${pct((l.monthly / ESSENTIAL_MONTHLY) * 100, 0)}</td>
                <td>${l.basis}</td>
              </tr>`).join('')}
            <tr class="is-total">
              <td>Total essential spending</td>
              <td class="num">${gbp(ESSENTIAL_MONTHLY)}</td>
              <td class="num">100%</td>
              <td>Room for error: this figure includes a national-average rent, which many households do not pay.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="src"><b>Sources.</b> ${sourceLine('onsRent')}; ${sourceLine('ofgemCap')}; ${sourceLine('onsSpending')}; ${sourceLine('coram')}; ${sourceLine('mhclgCouncil')}; ${sourceLine('waterUk')}; ${sourceLine('onsCpi')}; ${sourceLine('moneyfacts')}.</p>

      <h2>How to build the buffer</h2>
      <div class="grid grid-3">
        <div class="panel">
          <div class="panel-head"><h3>Where to keep it</h3></div>
          <ul class="plain">
            <li>Easy access, not a fixed bond. The point of the money is that it is there in a week.</li>
            <li>The average easy access account pays 2.54%; a notice account pays 3.44% and a one-year fixed bond 4.51%. <span class="mute">Moneyfacts, November 2026.</span></li>
            <li>With CPI at 3.6%, cash in an easy access account is losing about 1% a year in real terms. That is the price of having it available.</li>
          </ul>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>What it is for</h3></div>
          <ul class="plain">
            <li>A boiler, a car repair, a deposit on a new flat, a period between jobs.</li>
            <li>Not for a holiday, a wedding, or a deposit on a house — those are separate savings with their own date.</li>
            <li>Once you spend it, you refill it before you do anything else. That is the rule that makes it work.</li>
          </ul>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>If you cannot get there</h3></div>
          <ul class="plain">
            <li>Start with one month, not six. A fund you can actually build beats a target you abandon.</li>
            <li>Check what you are entitled to on the <a href="#/benefits">benefits page</a> — the £150 Warm Home Discount and council tax support are help with the same bills.</li>
            <li>A low-income household may be better served by clearing a 24.71% card than by saving at 2.54%. The maths is not close.</li>
          </ul>
        </div>
      </div>
    `;

    const balEl = root.querySelector('#s-balance');
    const sliderEl = root.querySelector('#s-slider');
    const monthlyEl = root.querySelector('#s-monthly');
    const targetEl = root.querySelector('#s-target');
    const noteEl = root.querySelector('#s-target-note');
    const resultEl = root.querySelector('#s-result');
    const ringEl = root.querySelector('#s-ring');
    const etaEl = root.querySelector('#s-eta');
    const detailEl = root.querySelector('#s-detail');
    const pctEl = root.querySelector('#s-pct');

    function paint() {
      const balance = readNum(balEl, 0);
      const monthly = readNum(monthlyEl, 0);
      const months = Number(targetEl.value) || 3;
      const target = ESSENTIAL_MONTHLY * months;
      const cover = balance / ESSENTIAL_MONTHLY;
      const progress = clamp((balance / target) * 100, 0, 100);
      const gap = Math.max(0, target - balance);
      const monthsToTarget = monthly > 0 ? Math.ceil(gap / monthly) : Infinity;

      resultEl.className = `result ${cover >= months ? 'is-surplus' : cover >= 1 ? '' : 'is-deficit'}`;
      resultEl.innerHTML = `
        <div class="k" style="font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)">Your balance covers</div>
        <div class="amount">${cover.toFixed(1)} months</div>
        <p class="verdict">
          ${gbp(balance)} against ${gbp(ESSENTIAL_MONTHLY)} a month of essentials.
          ${cover >= months
            ? `That clears your ${months}-month target with ${gbp(balance - target)} to spare.`
            : `Your ${months}-month target is ${gbp(target)}: you are ${gbp(gap)} short, ${pct(progress, 0)} of the way there.`}
        </p>`;

      ringEl.innerHTML = donut(
        [
          { label: 'Saved', value: Math.min(balance, target), color: '#16453B' },
          { label: 'Still to save', value: Math.max(0, target - balance), color: '#E3D8C4' },
        ],
        { value: `${Math.round(progress)}%`, sub: 'of target', aria: `Progress to a ${months}-month emergency fund` }
      );

      pctEl.textContent = `${pct(progress, 0)} of ${gbp(target)}`;

      etaEl.innerHTML = gap <= 0
        ? `Target met. Every extra pound here is money that could be doing something else — a pension contribution, an overpayment, or a separate savings goal.`
        : monthly > 0
          ? `At ${gbp(monthly)} a month, you reach ${gbp(target)} in <strong>${monthsToTarget} months</strong> — around ${(monthsToTarget / 12).toFixed(1)} years.`
          : `You have not set a monthly amount, so the gap of ${gbp(gap)} is not closing.`;

      const interest = balance * 0.0254;
      detailEl.innerHTML = `<ul class="plain" style="font-size:12.5px">
        <li>At the average easy access rate of 2.54%, ${gbp(balance)} earns about ${gbp(interest)} a year before tax.</li>
        <li>Inflation at 3.6% means that money buys ${gbpP(balance * 0.0106)} less in a year in real terms.</li>
        <li>One month of essentials is ${gbp(ESSENTIAL_MONTHLY)}; six months is ${gbp(ESSENTIAL_MONTHLY * 6)}.</li>
      </ul>`;
    }

    balEl.addEventListener('input', () => { sliderEl.value = clamp(readNum(balEl, 0), 0, 40000); paint(); });
    sliderEl.addEventListener('input', () => { balEl.value = sliderEl.value; paint(); });
    monthlyEl.addEventListener('input', paint);
    targetEl.addEventListener('change', () => {
      const t = TARGETS.find((x) => String(x.months) === targetEl.value);
      if (t) noteEl.textContent = t.note;
      paint();
    });
    root.querySelector('#s-apply').addEventListener('click', () => {
      targetEl.value = '3';
      noteEl.textContent = TARGETS[1].note;
      paint();
    });

    paint();
  },
};
