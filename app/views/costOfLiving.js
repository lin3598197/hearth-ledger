/* views/costOfLiving.js — what each essential costs, what share of a typical income it takes,
   and how the figures were collected. */

import { gbp, gbpP, monthlyToWeekly, pct } from '../money.js';
import { costLines, shareOfMedian, MEDIAN_DISPOSABLE_MONTH, MEDIAN_DISPOSABLE_YEAR, ESSENTIAL_MONTHLY, MONTHLY } from '../data/costs.js';
import { hbars } from '../charts/bar.js';
import { sourceLine } from '../data/sources.js';

export const costOfLivingView = {
  kicker: 'Reference · Cost of living',
  title: 'What the essentials cost, in pounds and in share',
  lede: 'One sourced price for each thing a household cannot do without, next to the share of median household income it swallows. Rents, energy, food, transport and childcare are all measured differently — the basis column says how, so you are not comparing a survey diary with a regulated cap.',
  meta: 'England and the UK · 2026 prices<br>Benchmark: median disposable income £39,200 a year (ONS, FYE 2025)',

  render(root) {
    const totalShare = shareOfMedian(ESSENTIAL_MONTHLY);
    root.innerHTML = `
      <div class="stats" style="margin-bottom:22px">
        <div class="stat">
          <div class="k">Median household income</div>
          <div class="v">${gbp(MEDIAN_DISPOSABLE_YEAR)}</div>
          <div class="n">a year, after direct taxes · ONS, FYE 2025</div>
        </div>
        <div class="stat">
          <div class="k">The essentials on this page</div>
          <div class="v">${gbp(ESSENTIAL_MONTHLY)}</div>
          <div class="n">a month, summed · ${pct(totalShare, 0)} of that income</div>
        </div>
        <div class="stat">
          <div class="k">Inflation, CPI</div>
          <div class="v">3.6%</div>
          <div class="n">12 months to October 2026 · ONS</div>
        </div>
        <div class="stat">
          <div class="k">Bank Rate</div>
          <div class="v">4.00%</div>
          <div class="n">raised 5 November 2026 · Bank of England</div>
        </div>
      </div>

      <h2>The share each essential takes</h2>
      <p class="sub">Measured against the median UK household's disposable income of ${gbp(MEDIAN_DISPOSABLE_MONTH)} a month. The sum is not a budget: rent and a mortgage are alternatives, and childcare only applies to households with a young child.</p>
      <div class="panel">
        <div id="cl-chart"></div>
        <p class="src"><b>Reading it.</b> Bars are the monthly cost of each line, in pounds. Percentages on the right are that line's share of the median monthly income of ${gbp(MEDIAN_DISPOSABLE_MONTH)}.</p>
      </div>

      <h2>Each line, its price and its basis</h2>
      <div class="table-wrap panel panel-flush">
        <table>
          <thead>
            <tr>
              <th>Essential</th>
              <th class="num">Published figure</th>
              <th class="num">A month</th>
              <th class="num">Share of median</th>
              <th>What the figure measures</th>
            </tr>
          </thead>
          <tbody>
            ${costLines.map((l) => `
              <tr>
                <td><strong>${l.label}</strong>${l.essential ? '' : ' <span class="pill">not essential</span>'}</td>
                <td class="num">${l.figure}</td>
                <td class="num">${gbp(l.monthly)}</td>
                <td class="num">${pct(shareOfMedian(l.monthly), 1)}</td>
                <td>${l.basis}<span class="sub">${l.detail}</span></td>
              </tr>`).join('')}
            <tr class="is-total">
              <td>Essentials summed</td>
              <td class="num">—</td>
              <td class="num">${gbp(ESSENTIAL_MONTHLY)}</td>
              <td class="num">${pct(totalShare, 1)}</td>
              <td>Excludes mortgage or rent being double-counted with the other lines; a real household picks one housing cost.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="src"><b>Sources.</b> Rent: ${sourceLine('onsRent')}. Energy: ${sourceLine('ofgemCap')}. Food and transport: ${sourceLine('onsSpending')}. Childcare: ${sourceLine('coram')}. Council tax: ${sourceLine('mhclgCouncil')}. Water: ${sourceLine('waterUk')}. TV licence: ${sourceLine('tvLicence')}. Income: ${sourceLine('onsIncome')}. Inflation: ${sourceLine('onsCpi')}. Bank Rate: ${sourceLine('boeRate')}.</p>

      <h2>Three things the averages hide</h2>
      <div class="grid grid-3">
        <div class="panel">
          <div class="panel-head"><h3>Housing is a spread, not a number</h3></div>
          <p style="font-size:13px;margin:0">The average private rent in England is ${gbp(MONTHLY.rentEngland)} a month, but the ONS also publishes the spread across regions: rents in the North East are less than half those in London. A household deciding where to live should compare the rent against local wages, not against the national mean. <span class="mute">ONS, Private rent and house prices, November 2026.</span></p>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>Energy is about to jump</h3></div>
          <p style="font-size:13px;margin:0">The price cap is £1,723 a year at the 2026 consumption values until 31 December 2026. Ofgem raised it 26% for 1 January to 31 March 2027, to an annualised £2,166 — ${gbp((2166 - 1723) / 12)} a month more for a typical household. <span class="mute">Ofgem, 25 November 2026.</span></p>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>Childcare is the swing line</h3></div>
          <p style="font-size:13px;margin:0">A part-time nursery place for a child under two costs £188.75 a week where the family is not eligible for funded hours — ${gbp(MONTHLY.childcare25h)} a month, ${pct(shareOfMedian(MONTHLY.childcare25h), 0)} of median income, before any second child. <span class="mute">Coram Childcare Survey 2026.</span></p>
        </div>
      </div>

      <h2>What a family actually spends, week by week</h2>
      <p class="sub">The ONS Living Costs and Food Survey asks households to keep a diary for two weeks. These are the totals for the household types most people recognise, in the financial year to March 2025.</p>
      <div class="table-wrap panel panel-flush">
        <table>
          <thead>
            <tr><th>Household</th><th class="num">Total, a week</th><th class="num">A month</th><th class="num">Housing</th><th class="num">Food</th><th class="num">Transport</th></tr>
          </thead>
          <tbody>
            ${[
              ['Single adult, no children', 446.90, 114.00, 40.30, 54.30],
              ['Two adults, no children', 787.30, 132.50, 73.20, 115.10],
              ['Single adult with children', 502.30, 144.40, 55.00, 42.90],
              ['Two adults, one child', 795.80, 126.30, 81.60, 120.40],
              ['Two adults, two children', 883.20, 119.80, 98.30, 133.10],
              ['Two adults, three or more children', 758.60, 159.50, 119.60, 106.10],
              ['Three or more adults, no children', 882.10, 160.90, 110.10, 140.50],
            ].map(([label, total, housing, food, transport]) => `
              <tr>
                <td>${label}</td>
                <td class="num">${gbpP(total)}</td>
                <td class="num">${gbp(total * 52 / 12)}</td>
                <td class="num">${gbpP(housing)}</td>
                <td class="num">${gbpP(food)}</td>
                <td class="num">${gbpP(transport)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <p class="src"><b>Source.</b> ${sourceLine('onsSpending')}. Housing is net rent plus fuel and power, excluding mortgage interest and council tax, which ONS puts in "other items". Weekly figures converted to monthly at 52 weeks over 12 months. The two-adults-three-children total is lower than the two-child total because few such households were sampled and their composition differs.</p>
    `;

    root.querySelector('#cl-chart').innerHTML = hbars(
      costLines.map((l) => ({ label: l.label, value: l.monthly, colour: l.essential ? '#16453B' : '#A9803A' })),
      { fmt: (n) => `${gbp(n)} · ${pct(shareOfMedian(n), 1)}`, rowH: 30, padL: 200, width: 620 }
    );
  },
};
