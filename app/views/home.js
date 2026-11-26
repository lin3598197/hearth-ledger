/* views/home.js — the front page: what the site is, the five headline figures, and a route into every tool. */

import { gbp, gbpP, pct } from '../money.js';
import { MEDIAN_DISPOSABLE_YEAR, MEDIAN_DISPOSABLE_MONTH, ESSENTIAL_MONTHLY, MONTHLY } from '../data/costs.js';
import { sourceLine } from '../data/sources.js';

const TOOLS = [
  { route: 'budget', no: 'Tool 01', t: 'Budget calculator', d: 'Take-home pay in, the bills a UK household actually faces out, and the surplus or deficit it leaves — with a chart of where the money goes.' },
  { route: 'debt', no: 'Tool 02', t: 'Debt and interest', d: 'Balance, rate and monthly payment, amortised month by month, with the total interest and the full schedule.' },
  { route: 'savings', no: 'Tool 03', t: 'Savings and buffer', d: 'How many months of essentials a balance buys, priced against this site\u2019s own sourced spending figure, with a target and progress.' },
  { route: 'benefits', no: 'Reference', t: 'Benefits and support', d: 'Eight supports in plain words, with 2026-27 thresholds, plus a Universal Credit estimate worked from the published taper.' },
  { route: 'cost-of-living', no: 'Reference', t: 'Cost of living', d: 'Rent, energy, food, transport, childcare, council tax and water — each with its source and the share of median income it takes.' },
  { route: 'income-bands', no: 'Reference', t: 'Households by income', d: 'What the lowest tenth to the highest tenth of UK households actually spend, category by category, from the ONS survey.' },
  { route: 'numbers', no: 'Guide', t: 'Your numbers', d: 'What to gather before you start, what to check each month, and the mistakes that quietly break a household budget.' },
  { route: 'glossary', no: 'Guide', t: 'Glossary', d: 'APR, disposable income, essential spending, real and nominal, the taper — the words these pages use, in plain English.' },
];

export const homeView = {
  kicker: 'United Kingdom · pounds sterling',
  title: 'A household budget desk that shows its sources',
  lede: 'Eight pages of calculators and reference, built entirely on figures published by the Office for National Statistics, Ofgem, the Department for Work and Pensions, the Bank of England and the Government. No invented averages, no account to open, nothing loaded from the internet.',
  meta: 'Figures checked 26 November 2026<br>All amounts in GBP (£)',

  render(root) {
    root.innerHTML = `
      <div class="stats" style="margin-bottom:8px">
        <div class="stat">
          <div class="k">Median household income</div>
          <div class="v">${gbp(MEDIAN_DISPOSABLE_YEAR)}</div>
          <div class="n">a year, after direct tax · ONS, FYE 2025</div>
        </div>
        <div class="stat">
          <div class="k">Average weekly spend</div>
          <div class="v">£676.60</div>
          <div class="n">per household · ONS, FYE 2025</div>
        </div>
        <div class="stat">
          <div class="k">Energy price cap</div>
          <div class="v">£1,723</div>
          <div class="n">a year, typical use · Ofgem, to 31 Dec 2026</div>
        </div>
        <div class="stat">
          <div class="k">Inflation, CPI</div>
          <div class="v">3.6%</div>
          <div class="n">12 months to Oct 2026 · ONS</div>
        </div>
        <div class="stat">
          <div class="k">Bank Rate</div>
          <div class="v">4.00%</div>
          <div class="n">raised 5 Nov 2026 · Bank of England</div>
        </div>
      </div>
      <p class="src" style="border-top:0;padding-top:0;margin-top:0">${sourceLine('onsIncome')}; ${sourceLine('onsSpending')}; ${sourceLine('ofgemCap')}; ${sourceLine('onsCpi')}; ${sourceLine('boeRate')}. Every figure on every page carries a source like this one, and the <a href="#/sources">data notes</a> list all 22 of them with their release dates.</p>

      <h2>Start where you are</h2>
      <p class="sub">If you have twenty minutes, the budget calculator. If you have a bill in front of you, the cost-of-living page will tell you whether it is normal. If money has already run short, go to benefits first — it is the page that finds money you may already be owed.</p>
      <ul class="cards">
        ${TOOLS.map((t) => `<li><a href="#/${t.route}">
          <div class="no">${t.no}</div>
          <div class="t">${t.t}</div>
          <p class="d">${t.d}</p>
        </a></li>`).join('')}
      </ul>

      <h2>What a month of essentials costs</h2>
      <p class="sub">Seven lines, each a published figure, summed into the number the savings page uses. It is not a budget — it is the floor a household has to stand on.</p>
      <div class="grid grid-side">
        <div class="panel">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Essential</th><th class="num">A month</th><th class="num">Share of median income</th><th>Source</th></tr></thead>
              <tbody>
                ${[
                  ['Private rent, England', MONTHLY.rentEngland, 'ONS, Oct 2026'],
                  ['Gas and electricity', MONTHLY.energyCap, 'Ofgem, Oct–Dec 2026'],
                  ['Food and non-alcoholic drink', MONTHLY.food, 'ONS, FYE 2025'],
                  ['Transport', MONTHLY.transport, 'ONS, FYE 2025'],
                  ['Childcare, 25 hours a week', MONTHLY.childcare25h, 'Coram, 2026'],
                  ['Council tax, Band D', MONTHLY.councilTax, 'MHCLG, 2026-27'],
                  ['Water and sewerage', MONTHLY.water, 'Water UK, 2026-27'],
                ].map(([label, v, src]) => `<tr>
                  <td>${label}</td>
                  <td class="num">${gbp(v)}</td>
                  <td class="num">${pct((v / MEDIAN_DISPOSABLE_MONTH) * 100, 1)}</td>
                  <td class="small mute">${src}</td>
                </tr>`).join('')}
                <tr class="is-total">
                  <td>Total essential spending</td>
                  <td class="num">${gbp(ESSENTIAL_MONTHLY)}</td>
                  <td class="num">${pct((ESSENTIAL_MONTHLY / MEDIAN_DISPOSABLE_MONTH) * 100, 1)}</td>
                  <td class="small">${gbp(ESSENTIAL_MONTHLY * 12)} a year</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <div class="panel">
            <div class="panel-head"><h3>Why the figure is high</h3></div>
            <p style="font-size:13px;margin:0">It includes a rent and a childcare place that many households do not pay at the same time: a homeowner with no young children would replace the first two lines with a mortgage and nothing. Take those out and the floor is about ${gbp(ESSENTIAL_MONTHLY - MONTHLY.rentEngland - MONTHLY.childcare25h)} a month. <span class="mute">The savings page lets you test your own version.</span></p>
          </div>
          <div class="panel" style="margin-top:16px">
            <div class="panel-head"><h3>Three facts worth knowing</h3></div>
            <ul class="plain" style="font-size:12.5px">
              <li>The poorest fifth of households spends ${gbpP(291.30 * 52 / 12)} a month; the richest fifth ${gbpP(1345.60 * 52 / 12)}. <span class="mute">ONS, FYE 2025.</span></li>
              <li>Energy bills rise 26% on 1 January 2027, to an annualised £2,166. <span class="mute">Ofgem.</span></li>
              <li>Around 6 million households get the £150 Warm Home Discount this winter. <span class="mute">GOV.UK.</span></li>
            </ul>
          </div>
        </div>
      </div>

      <h2>How this site works</h2>
      <div class="grid grid-3">
        <div class="panel">
          <div class="panel-head"><h3>Every figure is published</h3></div>
          <p style="font-size:13px;margin:0">Each number names its publisher, the period it describes and the release date. Where a figure is an average it says so; where it is a cap it says so. Nothing is rounded into a claim it cannot support.</p>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>The calculators are live</h3></div>
          <p style="font-size:13px;margin:0">Nothing is a screenshot. The budget calculator adds your lines as you type, the debt page amortises the balance month by month, and the Universal Credit check applies the 55p taper to your earnings.</p>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>It is not advice</h3></div>
          <p style="font-size:13px;margin:0">This is a planning tool. It cannot see your circumstances, and rules change every April. For a decision about debt, benefits or a mortgage, take it to Citizens Advice, MoneyHelper or an independent adviser.</p>
        </div>
      </div>
    `;
  },
};
