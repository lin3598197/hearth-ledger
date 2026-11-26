/* views/benefits.js — the main supports, in plain words, with 2026-27 thresholds and an eligibility
   quick-check for Universal Credit that computes from the published allowance and taper. */

import { gbp, gbpP, pct, readNum } from '../money.js';
import { supports, mis2026 } from '../data/support.js';
import { sourceLine } from '../data/sources.js';
import { clamp } from '../money.js';

const UC = {
  singleUnder25: 338.58,
  single25: 424.90,
  coupleUnder25: 528.34,
  couple25: 666.97,
  child: 303.94,
  workAllowanceWithHousing: 710,
  workAllowanceWithout: 427,
  taper: 0.55,
  capitalLimit: 16000,
  capitalDisregard: 6000,
  tariffPer250: 4.35,
};

export const benefitsView = {
  kicker: 'Reference · Benefits and support',
  title: 'What a UK household can claim, and on what threshold',
  lede: 'Eight supports, each with the 2026-27 amount and the rule that decides who gets it. The quick check below does the Universal Credit arithmetic from the published standard allowance, child element and 55p taper — it is an illustration, not a decision.',
  meta: 'Rates from 6 April 2026 · Department for Work and Pensions<br>Child Benefit: HM Revenue &amp; Customs',

  render(root) {
    root.innerHTML = `
      <div class="note">
        <b>Read this first.</b> Entitlement depends on your household, your savings, your earnings and where you live. Nothing here is a decision — the Department for Work and Pensions and your council make those. Use this page to know what exists, what it pays, and which question to ask, then claim through GOV.UK or an advice agency such as Citizens Advice.
      </div>

      <h2>Universal Credit: a quick estimate</h2>
      <p class="sub">The standard allowance for your household, plus £303.94 a month for each child, minus 55p for every £1 of earnings above your work allowance. It does not include the housing element, childcare, the carer element or the health element.</p>
      <div class="grid grid-tool">
        <section class="panel">
          <div class="panel-head"><h3>Your household</h3><span class="tag">monthly</span></div>
          <label class="field">
            <span>Who is claiming</span>
            <select class="select" id="u-who">
              <option value="singleUnder25">Single, under 25 — £338.58</option>
              <option value="single25" selected>Single, 25 or over — £424.90</option>
              <option value="coupleUnder25">Couple, both under 25 — £528.34</option>
              <option value="couple25">Couple, one or both 25 or over — £666.97</option>
            </select>
          </label>
          <div class="row">
            <label class="field">
              <span>Children</span>
              <input class="input" id="u-children" type="number" min="0" max="8" step="1" value="2" inputmode="numeric">
            </label>
            <label class="field">
              <span>Monthly earnings</span>
              <div class="input-money"><span>£</span><input class="input" id="u-earnings" type="number" min="0" step="50" value="1200" inputmode="decimal"></div>
            </label>
          </div>
          <label class="field">
            <span>Do you get help with housing costs?</span>
            <select class="select" id="u-housing">
              <option value="yes">Yes — work allowance £710 a month</option>
              <option value="no" selected>No — work allowance £427 a month</option>
            </select>
          </label>
          <label class="field">
            <span>Savings and capital</span>
            <div class="input-money"><span>£</span><input class="input" id="u-capital" type="number" min="0" step="500" value="2000" inputmode="decimal"></div>
            <em class="field-hint">Above £6,000 each £250 is assumed to pay £4.35 a month. At £16,000 Universal Credit stops.</em>
          </label>
        </section>
        <div>
          <div id="u-result" class="result" aria-live="polite"></div>
          <div class="panel" style="margin-top:18px">
            <div class="panel-head"><h3>The working, line by line</h3></div>
            <ul class="legend" id="u-breakdown" style="font-size:13px"></ul>
          </div>
        </div>
      </div>
      <p class="src"><b>Source.</b> ${sourceLine('dwpRates')}; ${sourceLine('govUc')}. Work allowances and the 55p taper are the April 2026 rates. The benefit cap, the housing element and the two-child limit are not modelled here.</p>

      <h2>The eight supports</h2>
      <p class="sub">Amounts are weekly unless the row says monthly. Each support names the publisher and period it comes from.</p>
      ${supports.map((s, i) => `
        <section class="panel" style="margin-bottom:14px">
          <div class="panel-head">
            <h3>${String(i + 1).padStart(2, '0')} · ${s.name}</h3>
            <span class="tag">${s.money[0].unit === 'week' ? 'weekly' : s.money[0].unit === 'month' ? 'monthly' : 'annual'}</span>
          </div>
          <div class="grid grid-detail">
            <div>
              <p style="font-size:13.5px;margin:0 0 8px">${s.what}</p>
              <p style="font-size:13px;color:var(--ink-2);margin:0 0 8px"><strong>Who qualifies.</strong> ${s.who}</p>
              <ul class="plain" style="margin-top:8px">${s.rules.map((r) => `<li>${r}</li>`).join('')}</ul>
            </div>
            <div>
              <table style="font-size:12.5px">
                <tbody>
                  ${s.money.map((m) => `<tr>
                    <td style="padding:5px 8px">${m.label}</td>
                    <td class="num" style="padding:5px 8px;font-weight:650">${
                      m.unit === 'per cent off' || m.unit === 'hours a week, 38 weeks' || m.unit === 'week'
                        ? (m.unit === 'week' ? gbpP(m.amount) : `${m.amount}${m.unit === 'per cent off' ? '%' : ''}`)
                        : gbp(m.amount)
                    }</td>
                    <td style="padding:5px 8px;color:var(--mute);font-size:11px">${m.unit}</td>
                  </tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>
          <p class="src" style="margin-top:12px"><b>Source.</b> ${sourceLine(s.src)}${s.extra ? `; ${sourceLine(s.extra)}` : ''}</p>
        </section>`).join('')}

      <h2>What a household actually needs to earn</h2>
      <p class="sub">The Joseph Rowntree Foundation's Minimum Income Standard is the most-cited benchmark for a minimum acceptable standard of living in the UK. It is not a benefits threshold; it is what the public, in deliberative groups, agrees a household needs.</p>
      <div class="table-wrap panel panel-flush">
        <table>
          <thead><tr><th>Household</th><th class="num">Gross income needed, a year</th><th class="num">A month</th><th>Note</th></tr></thead>
          <tbody>
            ${mis2026.map((m) => `<tr>
              <td><strong>${m.label}</strong></td>
              <td class="num">${gbp(m.gross)}</td>
              <td class="num">${gbp(m.gross / 12)}</td>
              <td>${m.note}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <p class="src"><b>Source.</b> ${sourceLine('jrfMis')}. For comparison, the National Living Wage is £12.71 an hour from April 2026, which is about £24,800 a year for a 37.5-hour week worked all year — ${sourceLine('lpc')}.</p>

      <div class="note warn" style="margin-top:24px">
        <b>If a claim is refused.</b> Ask for a mandatory reconsideration in writing, with the decision letter's date and reference. Citizens Advice, a local advice centre or the Money Advice Service can help with it free. Do not take a payday loan to cover a gap while a claim is being decided — the interest will outlast the problem.
      </div>
    `;

    const whoEl = root.querySelector('#u-who');
    const childEl = root.querySelector('#u-children');
    const earnEl = root.querySelector('#u-earnings');
    const housingEl = root.querySelector('#u-housing');
    const capEl = root.querySelector('#u-capital');
    const resultEl = root.querySelector('#u-result');
    const breakEl = root.querySelector('#u-breakdown');

    function paint() {
      const who = whoEl.value;
      const children = clamp(Math.round(readNum(childEl, 0)), 0, 8);
      const earnings = readNum(earnEl, 0);
      const capital = readNum(capEl, 0);
      const allowance = UC[who];
      const childAmount = children * UC.child;
      const maxAward = allowance + childAmount;

      const workAllowance = housingEl.value === 'yes' ? UC.workAllowanceWithHousing : UC.workAllowanceWithout;
      const excess = Math.max(0, earnings - workAllowance);
      const taperCut = excess * UC.taper;

      const tariff = capital > UC.capitalDisregard
        ? Math.ceil((Math.min(capital, UC.capitalLimit) - UC.capitalDisregard) / 250) * UC.tariffPer250
        : 0;

      let award = Math.max(0, maxAward - taperCut - tariff);
      if (capital >= UC.capitalLimit) award = 0;

      resultEl.className = `result ${award > 0 ? 'is-surplus' : 'is-deficit'}`;
      resultEl.innerHTML = `
        <div class="k" style="font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)">Estimated Universal Credit</div>
        <div class="amount">${gbp(award)}</div>
        <p class="verdict">
          ${capital >= UC.capitalLimit
            ? `Savings of ${gbp(capital)} are at or above the £16,000 limit, so there is no entitlement to Universal Credit.`
            : award > 0
              ? `A month, before the housing element and any childcare. That is ${gbp(award * 12)} a year. Your maximum award is ${gbp(maxAward)}; earnings above the work allowance cut it by ${gbp(taperCut)}${tariff > 0 ? `, and assumed income from savings by ${gbpP(tariff)}` : ''}.`
              : `Your earnings are high enough that the taper has reduced the award to nil. You may still qualify for help with childcare or a council tax reduction.`}
        </p>`;

      breakEl.innerHTML = `
        <li><span>Standard allowance</span><span class="amt">${gbpP(allowance)}</span></li>
        <li><span>Child element, ${children} × £303.94</span><span class="amt">${gbpP(childAmount)}</span></li>
        <li style="border-top:1px solid var(--rule);padding-top:5px;margin-top:3px"><span>Maximum award</span><span class="amt"><strong>${gbpP(maxAward)}</strong></span></li>
        <li><span>Work allowance</span><span class="amt">−${gbpP(workAllowance)}</span></li>
        <li><span>Earnings above it</span><span class="amt">${gbpP(excess)}</span></li>
        <li><span>Taper at 55p in the £1</span><span class="amt">−${gbpP(taperCut)}</span></li>
        ${tariff > 0 ? `<li><span>Assumed income from savings</span><span class="amt">−${gbpP(tariff)}</span></li>` : ''}
        <li style="border-top:1px solid var(--rule);padding-top:5px;margin-top:3px"><span><strong>Estimated award</strong></span><span class="amt"><strong>${gbpP(award)}</strong></span></li>
      `;
    }

    whoEl.addEventListener('change', paint);
    housingEl.addEventListener('change', paint);
    for (const el of [childEl, earnEl, capEl]) el.addEventListener('input', paint);
    paint();
  },
};
