/* views/sources.js — every source named with publisher, title, period and release date,
   plus the plain statement that this is a planning tool and not financial advice. */

import { allSources, CHECKED } from '../data/sources.js';

export const sourcesView = {
  kicker: 'About the data',
  title: 'Where every number comes from',
  lede: 'Twenty-two published sources sit behind this site. Each one is named here with its publisher, the period it describes and the day it was released, so any figure can be traced back to the release it came from. Nothing was estimated, and nothing was invented.',
  meta: `All sources read on ${CHECKED}<br>United Kingdom · GBP`,

  render(root) {
    root.innerHTML = `
      <div class="note warn">
        <b>This is a planning tool, not financial advice.</b> Hearth Ledger is not authorised or regulated by the Financial Conduct Authority. It does not know your income, your debts, your family or your postcode, and it cannot tell you what to do. The figures are published statistics and statutory rates, reproduced as accurately as we can; rules change, and a figure that was right in April may be wrong by October. For a decision about borrowing, benefits, a mortgage or a pension, speak to Citizens Advice, MoneyHelper, or an independent financial adviser.
      </div>

      <h2>The full list</h2>
      <p class="sub">Grouped by publisher, in the order they are first used on the site.</p>
      <div class="table-wrap panel panel-flush">
        <table>
          <thead>
            <tr>
              <th>Publisher and release</th>
              <th>Period it describes</th>
              <th>Released</th>
              <th>What it gives the site</th>
            </tr>
          </thead>
          <tbody>
            ${allSources.map(([id, s]) => `
              <tr>
                <td><strong>${s.publisher}</strong><span class="sub">${s.title}</span></td>
                <td class="small" style="white-space:nowrap">${s.as}</td>
                <td class="small mute" style="white-space:nowrap">${s.released}</td>
                <td class="small">${s.note}<span class="sub">cited on the site as <code>${id}</code></span></td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>

      <h2>How the figures were handled</h2>
      <div class="grid grid-2">
        <div class="panel">
          <div class="panel-head"><h3>Conversions we made</h3></div>
          <ul class="plain">
            <li><strong>Weeks to months.</strong> The ONS publishes weekly household spending. We multiply by 52 and divide by 12 — the convention the ONS itself uses — and label the result "a month, converted".</li>
            <li><strong>Annual to monthly.</strong> The energy price cap, council tax, the TV licence and the water bill are annual figures. We divide by twelve and say so.</li>
            <li><strong>Shares of income.</strong> Percentages on the cost-of-living page divide a monthly cost by the median UK household disposable income of £3,267 a month, from the ONS release of 2 October 2026. That is a comparison, not a recommendation.</li>
            <li><strong>Essential spending.</strong> The savings page adds seven sourced lines into one monthly figure. It is this site's own construction from published numbers, not an official statistic, and the page says which lines are in it.</li>
          </ul>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>What we did not do</h3></div>
          <ul class="plain">
            <li><strong>No estimates.</strong> Where a figure could not be sourced, it is not on the site. The ONS does not publish health and education spending by income decile, so those rows are blank rather than guessed.</li>
            <li><strong>No projections.</strong> We do not forecast next year's prices. Where a future change is published — the 26% energy cap rise from 1 January 2027 — it is stated with its source and the date it applies from.</li>
            <li><strong>No personal data.</strong> The calculators run in your browser. Nothing you type is sent anywhere, because the site makes no network requests at all.</li>
            <li><strong>No recommendations.</strong> The order-of-attack comments (buffer before debt, expensive debt before cheap) are general arithmetic, not advice about your situation.</li>
          </ul>
        </div>
      </div>

      <h2>Corrections</h2>
      <p class="sub">If a figure is wrong, it is a fault in the site, not a matter of taste. Each release below has a date, and the site states the date it was checked: <strong>${CHECKED}</strong>. When a new release supersedes one of these — the energy cap changes every three months, and benefits every April — the figure and the date should both change.</p>
      <div class="panel">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Figure</th><th>Current value</th><th>Next scheduled change</th></tr></thead>
            <tbody>
              <tr><td>Energy price cap</td><td>£1,723 a year, to 31 December 2026</td><td>£2,166 from 1 January 2027 (Ofgem, 25 November 2026)</td></tr>
              <tr><td>Benefit and pension rates</td><td>2026-27 rates, from 6 April 2026</td><td>April 2027, uprated by CPI</td></tr>
              <tr><td>Bank Rate</td><td>4.00%, since 5 November 2026</td><td>Next Monetary Policy Committee decision, December 2026</td></tr>
              <tr><td>Council tax, Band D</td><td>£2,392, 2026-27</td><td>April 2027</td></tr>
              <tr><td>National Living Wage</td><td>£12.71 an hour, from April 2026</td><td>£13.21 from April 2027 (GOV.UK)</td></tr>
              <tr><td>TV licence</td><td>£180 a year, from 1 April 2026</td><td>April 2027, in line with CPI</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <h2>Licensing and reuse</h2>
      <p class="sub">Most of the statistics here are Crown copyright, published under the Open Government Licence v3.0, which permits reuse with attribution. Where a figure comes from a non-government body — the Joseph Rowntree Foundation, Coram Family and Childcare, Moneyfacts, Water UK — it is a published figure quoted with attribution, and the publisher's own terms apply to reuse of it. The site's own text and code are MIT licensed.</p>
    `;
  },
};
