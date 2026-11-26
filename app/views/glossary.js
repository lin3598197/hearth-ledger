/* views/glossary.js — the words the site uses, in plain English, with the UK-specific meaning where it differs. */

const TERMS = [
  ['APR', 'Annual percentage rate', 'The interest rate on borrowing expressed as a yearly rate, including most fees. It is the number to compare between two loans, but not the number that tells you what you will pay — a £3,000 card at 24.71% APR costs about £62 a month in interest alone if you pay nothing off.'],
  ['AER', 'Annual equivalent rate', 'The same idea for savings: what an account pays over a year, with compounding included. A monthly-interest account quoting 2.50% a month-equivalent is about 2.53% AER.'],
  ['Bank Rate', 'The Bank of England base rate', 'The rate the Bank of England pays on reserves, set eight times a year. It is 4.00% from 5 November 2026. Mortgages, cards and savings follow it loosely, not exactly.'],
  ['Benefit cap', 'A ceiling on total benefit income', 'A limit on the total means-tested benefits a household can receive: £25,323 a year in Greater London, £16,967 outside it, for a couple or a single person with a child; £16,967 for a single adult without children.'],
  ['CPI', 'Consumer Prices Index', 'The main measure of inflation, tracking a basket of goods and services. It was 3.6% in the 12 months to October 2026. CPIH adds owner-occupiers\u2019 housing costs and stood at 3.7%.'],
  ['Disposable income', 'What is left after direct taxes', 'Income after Income Tax, National Insurance and Council Tax, including benefits and pensions. Median UK household disposable income was £39,200 in the year to March 2025 — the benchmark this site uses for shares.'],
  ['Emergency fund', 'Money set aside for the unexpected', 'Cash you can reach in days, held against a job loss, a boiler or a car repair. Measured in months of essential spending, not in pounds, because a month costs different amounts to different households.'],
  ['Equivalisation', 'Adjusting income for household size', 'The statistical correction that lets a single person\u2019s income be compared with a family\u2019s. A household of four needs more than one person, but not four times as much; ONS uses the modified OECD scale.'],
  ['Essential spending', 'The bills you cannot stop', 'On this site: rent, energy, food, transport, childcare, council tax and water — summed from published figures. It is a construction, not an official statistic, and the savings page lists every line in it.'],
  ['Gross and net', 'Before and after deductions', 'Gross pay is the figure on the contract; net pay is what reaches the bank after Income Tax, National Insurance and pension contributions. A budget is built on net pay, because gross pay was never yours to spend.'],
  ['High Income Child Benefit Charge', 'The clawback on Child Benefit', 'A tax charge on households where one adult earns over £60,000. It takes back 1% of the Child Benefit for every £200 above that, so at £80,000 the whole amount is repaid — but claiming still protects National Insurance credits.'],
  ['Means-tested', 'Paid according to income and savings', 'A benefit where entitlement depends on what you earn and what you have saved, not on a contribution record. Universal Credit and Pension Credit are means-tested; Child Benefit and PIP are not.'],
  ['Minimum Income Standard', 'What the public says a household needs', 'A benchmark from the Joseph Rowntree Foundation and Loughborough University, built by asking focus groups what a minimum acceptable life requires. For 2026: £31,500 for a single adult, £67,600 for a lone parent with two children, £77,400 for a couple with two children, before tax.'],
  ['National Living Wage', 'The statutory minimum for 21 and over', '£12.71 an hour from April 2026, rising to £13.21 in April 2027. It is a legal floor, not a living standard — the Minimum Income Standard for a single adult is well above what it pays.'],
  ['Nominal and real', 'With and without inflation', 'A nominal rise is the number on the payslip; a real rise is that number after inflation. Average weekly household spending rose 9% nominally in the year to March 2025 but only 5% in real terms.'],
  ['Personal allowance', 'The tax-free slice of income', '£12,570 for 2026-27, frozen since 2022. It tapers away above £100,000 of income, by £1 for every £2, so the effective marginal rate between £100,000 and £125,140 is 60%.'],
  ['Price cap', 'The limit on energy unit rates', 'Ofgem\u2019s ceiling on what suppliers can charge per unit and per day on a default tariff. It is not a cap on the bill: use more, pay more. It is £1,723 a year for a typical household to 31 December 2026, and £2,166 from 1 January 2027.'],
  ['Standard allowance', 'The basic Universal Credit amount', 'The part of Universal Credit that depends only on who is claiming and their age: £424.90 a month for a single person aged 25 or over. Children, childcare, housing, disability and caring are added on top as separate elements.'],
  ['Taper', 'How benefits fall as earnings rise', 'Universal Credit is reduced by 55p for every £1 of net earnings above the work allowance — £710 a month if you get help with housing costs, £427 if not. The taper means a pay rise raises income but by less than the gross amount.'],
  ['Work allowance', 'The earnings Universal Credit ignores', 'The amount you can earn before the taper starts. £710 a month with housing support, £427 without, for a household with children or limited capability for work.'],
];

export const glossaryView = {
  kicker: 'Guide · Glossary',
  title: 'The words these pages use',
  lede: 'Twenty terms, each with the UK meaning and the current figure where there is one. If a page used a word you had to guess at, it should be here.',
  meta: 'Figures as at 26 November 2026<br>UK tax year 2026-27',

  render(root) {
    root.innerHTML = `
      <div class="grid grid-2">
        <div class="panel">
          <div class="panel-head"><h3>A to M</h3><span class="tag">10 terms</span></div>
          <dl class="defs">
            ${TERMS.slice(0, 10).map(([word, full, def]) => `<dt>${word} <span class="mute" style="font-weight:400;font-size:12px">· ${full}</span></dt><dd>${def}</dd>`).join('')}
          </dl>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>M to W</h3><span class="tag">10 terms</span></div>
          <dl class="defs">
            ${TERMS.slice(10).map(([word, full, def]) => `<dt>${word} <span class="mute" style="font-weight:400;font-size:12px">· ${full}</span></dt><dd>${def}</dd>`).join('')}
          </dl>
        </div>
      </div>

      <h2>The three that cause the most confusion</h2>
      <div class="grid grid-3">
        <div class="panel">
          <div class="panel-head"><h3>Gross vs net</h3></div>
          <p style="font-size:13px;margin:0">Your contract says £40,000. On 2026-27 rates, Income Tax takes £5,486 and National Insurance £2,198, so about £2,693 a month reaches the bank. Every budget on this site is built on the net figure. <span class="mute">GOV.UK, 2026-27.</span></p>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>APR vs what you pay</h3></div>
          <p style="font-size:13px;margin:0">APR is a rate, not a total. A £3,000 balance at 24.71% costs £741 in interest over a year if you pay nothing off, and £402 in total interest if you clear it over two years at £150 a month. The rate is the same; the term is not.</p>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>Nominal vs real</h3></div>
          <p style="font-size:13px;margin:0">A 2.54% savings rate against 3.6% inflation is a real loss of about 1.06% a year. The balance grows on the statement and shrinks in what it can buy. Both are true at once, which is why "my savings are up" is not the same as "I am better off".</p>
        </div>
      </div>

      <div class="note">
        <b>A note on the word "affordable".</b> You will see rules of thumb — rent at a third of income, total debt at 40% — and they are not on this site because they are not sourced to an official statistic. Lenders have their own affordability tests, which you can ask about directly. If you need a judgement about what you can afford, that is a conversation with an adviser, not a calculator.
      </div>
    `;
  },
};
