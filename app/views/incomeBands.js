/* views/incomeBands.js — what households at each income level actually spend, from the ONS decile table,
   with a selector that redraws the spend profile for the chosen band. */

import { gbp, gbpP, readNum } from '../money.js';
import { incomeBands } from '../data/costs.js';
import { hbars, stacked, columns } from '../charts/bar.js';
import { sourceLine } from '../data/sources.js';

const PALETTE = ['#16453B', '#A8401C', '#A9803A', '#3C6C8A', '#6A4A6C', '#2F6B4F', '#8C5A2B', '#4A5D3A', '#8A3B4A', '#5A6B7A', '#7C7365'];

export const incomeBandsView = {
  kicker: 'Reference · Households by income',
  title: 'What households at every income level spend',
  lede: 'The Office for National Statistics sorts households into ten equal groups by gross income and publishes what each group spends, category by category. Pick a group to see its spending profile, or read down the whole table to see how the pattern changes.',
  meta: 'Gross income deciles, financial year ending March 2025<br>Around 5,000 households in the survey each year',

  render(root) {
    const { groups, rows, totals, allTotal } = incomeBands;

    root.innerHTML = `
      <h2>The whole distribution at a glance</h2>
      <p class="sub">Average weekly household expenditure by gross income decile. The lowest tenth lives on £210 a week before tax; the highest tenth on £3,535 — and spends 4.6 times as much.</p>
      <div class="panel">
        <div id="ib-columns"></div>
        <p class="src"><b>Reading it.</b> Bars are total weekly expenditure. The lowest and highest tenths are labelled "lowest ten per cent" and "highest ten per cent" because ONS does not publish a lower boundary above the ninth decile.</p>
      </div>

      <div class="grid grid-side" style="margin-top:26px">
        <div class="panel">
          <div class="panel-head"><h3>Spending profile of one group</h3><span class="tag">a week</span></div>
          <label class="field">
            <span>Which group</span>
            <select class="select" id="ib-pick">
              ${groups.map((g, i) => `<option value="${i}"${i === 5 ? ' selected' : ''}>${g.label} — £${g.income} a week gross</option>`).join('')}
              <option value="all">All households — £676.60 a week</option>
            </select>
          </label>
          <div id="ib-stack" style="margin:10px 0 12px"></div>
          <div id="ib-hbars"></div>
        </div>
        <div>
          <div class="panel">
            <div class="panel-head"><h3>The ratios that matter</h3></div>
            <div id="ib-stats"></div>
          </div>
          <div class="panel" style="margin-top:16px">
            <div class="panel-head"><h3>What changes with income</h3></div>
            <ul class="plain" style="font-size:12.5px">
              <li><strong>Food is close to flat.</strong> The lowest tenth spends £41.70 a week, the highest £104.20 — 2.5 times, against 4.6 times for total spending.</li>
              <li><strong>Transport is not.</strong> £22.00 against £226.30, a factor of ten, mostly cars.</li>
              <li><strong>Housing rises then dips.</strong> The ninth tenth spends £109.90 a week on net rent and fuel, below the seventh at £134.00, because more of them own outright.</li>
              <li><strong>Recreation tracks income closely.</strong> £24.00 against £171.70 — holidays, sport, subscriptions, eating out.</li>
            </ul>
          </div>
        </div>
      </div>

      <h2>The full table</h2>
      <p class="sub">Average weekly household expenditure in pounds. Health and education are blank because too few households record them to publish by decile; the all-household column shows the national average where ONS does publish it.</p>
      <div class="table-wrap panel panel-flush">
        <table>
          <thead>
            <tr><th>Category</th>${groups.map((g) => `<th class="num">${g.label.replace(' tenth', '')}<span class="sub">£${g.income}</span></th>`).join('')}<th class="num">All households</th></tr>
          </thead>
          <tbody>
            ${rows.map((r) => `<tr>
              <td>${r.label}</td>
              ${r.values.map((v) => `<td class="num">${gbpP(v)}</td>`).join('')}
              <td class="num">${gbpP(r.all)}</td>
            </tr>`).join('')}
            <tr class="is-total">
              <td>Total expenditure</td>
              ${totals.map((t) => `<td class="num">${gbpP(t)}</td>`).join('')}
              <td class="num">${gbpP(allTotal)}</td>
            </tr>
            <tr>
              <td>Spent as a share of gross income</td>
              ${groups.map((g, i) => `<td class="num">${Math.round((totals[i] / g.income) * 100)}%</td>`).join('')}
              <td class="num">—</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="src"><b>Source.</b> ${sourceLine('onsSpending')}. Gross income is the lower boundary of each decile group. The top group's mean income is £3,535 a week, so its spending share is understated by using the boundary rather than the mean. Housing is net rent, excluding mortgage interest payments and council tax, which ONS includes in "other items".</p>

      <div class="note">
        <b>Why this is not a budget.</b> These are survey means, and a mean is pulled up by a few very large spenders in each band. They describe what people do, not what they should do. The <a href="#/budget">budget calculator</a> is where you build a plan from your own figures; this page is the context for it.
      </div>
    `;

    root.querySelector('#ib-columns').innerHTML = columns(
      groups.map((g, i) => ({ label: g.label.replace(' tenth', ''), value: totals[i], note: `spends £${totals[i].toFixed(0)}` })),
      { fmt: (n) => gbp(n), colour: '#16453B', aria: 'Total weekly spending by income decile' }
    );

    const pickEl = root.querySelector('#ib-pick');
    const stackEl = root.querySelector('#ib-stack');
    const hbarsEl = root.querySelector('#ib-hbars');
    const statsEl = root.querySelector('#ib-stats');

    function paint() {
      const v = pickEl.value;
      const isAll = v === 'all';
      const idx = isAll ? -1 : Number(v);
      const values = rows.map((r) => (isAll ? r.all : r.values[idx]));
      const total = isAll ? allTotal : totals[idx];
      const income = isAll ? null : groups[idx].income;

      const parts = rows.map((r, i) => ({ label: r.label, value: values[i], colour: PALETTE[i % PALETTE.length] }));

      stackEl.innerHTML = stacked(parts, { aria: 'Share of spending by category' });

      hbarsEl.innerHTML = hbars(
        [...parts].sort((a, b) => b.value - a.value).map((p) => ({ ...p, label: p.label.length > 26 ? p.label.slice(0, 25) + '…' : p.label })),
        { fmt: (n) => gbpP(n), rowH: 25, padL: 178, width: 520, aria: 'Weekly spending by category' }
      );

      const housing = values[3];
      const food = values[0];
      const transport = values[5];
      const recreation = values[7];
      const other = values[10];

      statsEl.innerHTML = `
        <ul class="legend" style="font-size:12.5px">
          <li><span>Total spending, a week</span><span class="amt"><strong>${gbpP(total)}</strong></span></li>
          <li><span>Total spending, a month</span><span class="amt"><strong>${gbp(total * 52 / 12)}</strong></span></li>
          ${income ? `<li><span>Gross income, a week</span><span class="amt">${gbpP(income)}</span></li>
          <li><span>Spending as a share of income</span><span class="amt">${Math.round((total / income) * 100)}%</span></li>` : ''}
          <li style="border-top:1px solid var(--rule);padding-top:6px;margin-top:4px"><span>Housing, fuel and power</span><span class="amt">${gbpP(housing)} · ${Math.round((housing / total) * 100)}%</span></li>
          <li><span>Food and non-alcoholic drink</span><span class="amt">${gbpP(food)} · ${Math.round((food / total) * 100)}%</span></li>
          <li><span>Transport</span><span class="amt">${gbpP(transport)} · ${Math.round((transport / total) * 100)}%</span></li>
          <li><span>Recreation and culture</span><span class="amt">${gbpP(recreation)} · ${Math.round((recreation / total) * 100)}%</span></li>
          <li><span>Other items, incl. mortgage interest and council tax</span><span class="amt">${gbpP(other)} · ${Math.round((other / total) * 100)}%</span></li>
        </ul>
        ${income ? `<p class="src" style="margin-top:10px">A month, this group spends ${gbp(total * 52 / 12)} against gross income of ${gbp(income * 52 / 12)}. ONS measures income before tax, so the gap is not savings.</p>` : ''}
      `;
    }

    pickEl.addEventListener('change', paint);
    paint();
  },
};
