/* views/numbers.js — the checklist page: what to gather, what to check each month, the mistakes. */

export const numbersView = {
  kicker: 'Guide · Your numbers',
  title: 'What to gather, and what to check every month',
  lede: 'A budget fails on missing information more often than on arithmetic. This is the paperwork to collect once, the five-minute check to run each month, and the mistakes that quietly turn a working budget into a wrong one.',
  meta: 'Written for a UK household<br>Figures referenced from the 2026-27 tax year',

  render(root) {
    root.innerHTML = `
      <h2>Gather these once</h2>
      <p class="sub">Most of it is on one payslip, one bank statement and one council letter. Put the numbers in a note on your phone, not in your head.</p>
      <div class="grid grid-2">
        <div class="panel">
          <div class="panel-head"><h3>Income</h3></div>
          <ul class="check">
            <li>The last three payslips, for each adult — the net figure, not the gross</li>
            <li>Any benefit award letters, with the monthly amount and the review date</li>
            <li>Pension income, and any annuity or drawdown statement</li>
            <li>Interest and dividends, if savings are outside an ISA</li>
            <li>Child Benefit award letter, and whether the High Income Child Benefit Charge applies</li>
            <li>Any irregular income — overtime, bonuses, self-employment — averaged over twelve months</li>
          </ul>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>Outgoings, fixed</h3></div>
          <ul class="check">
            <li>Rent or mortgage statement: the monthly payment and the rate, and when a fix ends</li>
            <li>Council tax bill: the band, the annual amount, and any single-person discount</li>
            <li>Energy: the tariff, the unit rates, the standing charge, and the monthly Direct Debit</li>
            <li>Water: metered or unmetered, and the annual bill</li>
            <li>Insurance: home, contents, car, life — the renewal dates matter more than the premium</li>
            <li>Childcare invoices, and whether you are claiming funded hours or the 85% Universal Credit element</li>
          </ul>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>Outgoings, variable</h3></div>
          <ul class="check">
            <li>Three months of bank statements, so the average is real rather than remembered</li>
            <li>Food: the weekly shop, plus the top-up shops that are easy to forget</li>
            <li>Transport: fuel, fares, parking, and the annual cost of an MOT and service</li>
            <li>Subscriptions: phone, broadband, streaming, gym — list them individually</li>
            <li>Debt: every balance, its rate, and its minimum payment</li>
          </ul>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>Debts and savings</h3></div>
          <ul class="check">
            <li>Each debt's outstanding balance and APR, not just the monthly payment</li>
            <li>Any 0% offer and the date it ends — that is when the rate jumps</li>
            <li>Savings: which accounts, the rates, and whether the money is accessible</li>
            <li>Whether savings interest will cross the Personal Savings Allowance (£1,000 for a basic-rate taxpayer, £500 for a higher-rate one)</li>
          </ul>
        </div>
      </div>

      <h2>The five-minute monthly check</h2>
      <p class="sub">Do it on the same day each month — the day after payday is easiest. Five questions, in this order.</p>
      <div class="panel">
        <div class="table-wrap">
          <table>
            <thead><tr><th style="width:26px">#</th><th>Question</th><th>What to do with the answer</th></tr></thead>
            <tbody>
              <tr><td class="num">1</td><td>Did the money in match what I expected?</td><td>If not, check the payslip before anything else. A change in tax code is the usual cause.</td></tr>
              <tr><td class="num">2</td><td>What is left after the fixed bills?</td><td>That is the number the variable spending has to fit inside. If it is negative, the budget is wrong, not you.</td></tr>
              <tr><td class="num">3</td><td>Has any Direct Debit changed?</td><td>Energy and mortgage payments move. Re-run the <a href="#/budget">budget calculator</a> with the new figure.</td></tr>
              <tr><td class="num">4</td><td>Did I add to the buffer, or take from it?</td><td>Both are fine, once. A pattern of taking from it means the budget is too tight.</td></tr>
              <tr><td class="num">5</td><td>Is any debt balance going up?</td><td>If a card balance grew, the interest is now compounding against you. Go to <a href="#/debt">debt and interest</a>.</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <h2>Ten mistakes that break a budget</h2>
      <div class="grid grid-2">
        <div class="panel">
          <ul class="plain">
            <li><strong>Budgeting on gross pay.</strong> You never see the £12,570 personal allowance — it is not income. Budget the net figure on the payslip.</li>
            <li><strong>Forgetting the annual bills.</strong> Car insurance, MOT, TV licence, school uniform, Christmas. Divide each by twelve and put a line in.</li>
            <li><strong>Treating a credit card minimum as a repayment.</strong> At the Bank of England's 24.71% average quoted rate, a small minimum mostly pays interest.</li>
            <li><strong>Using the national average rent.</strong> It is a mean over the whole country. Your postcode is the only figure that matters.</li>
            <li><strong>Assuming a fixed rate is permanent.</strong> Note the end date, and budget the replacement rate, not the one you have.</li>
          </ul>
        </div>
        <div class="panel">
          <ul class="plain">
            <li><strong>Saving at 2.54% while carrying a card at 24.71%.</strong> Clear the card first; the gap is twenty-two percentage points.</li>
            <li><strong>Claiming nothing because "we earn too much".</strong> Child Benefit has no means test, and the charge only starts at £60,000.</li>
            <li><strong>Ignoring the taper.</strong> Universal Credit falls 55p for every £1 above the work allowance — a raise can leave you barely better off.</li>
            <li><strong>One budget for a variable income.</strong> Budget the worst normal month and let the good months fill the buffer.</li>
            <li><strong>Never revising it.</strong> A budget written in April is wrong by October. Re-run it when a bill changes.</li>
          </ul>
        </div>
      </div>

      <h2>When to get help</h2>
      <div class="grid grid-3">
        <div class="panel">
          <div class="panel-head"><h3>Debt is unmanageable</h3></div>
          <p style="font-size:13px;margin:0">StepChange, National Debtline and Citizens Advice all give free debt advice and can negotiate with creditors. A debt management plan or an IVA is a legal arrangement, not a loan — do not pay a fee for one.</p>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>A benefit claim is refused</h3></div>
          <p style="font-size:13px;margin:0">Ask for a mandatory reconsideration within one month of the decision letter, in writing, and keep a copy. Most refusals that are overturned are overturned at this stage, before a tribunal.</p>
        </div>
        <div class="panel">
          <div class="panel-head"><h3>You cannot pay a bill</h3></div>
          <p style="font-size:13px;margin:0">Call the supplier before the due date and ask for a payment plan or a hardship fund. Energy suppliers have an obligation to offer one; councils have a discretionary hardship scheme.</p>
        </div>
      </div>

      <div class="note">
        <b>One number to remember.</b> Your essential monthly spending — the figure on the <a href="#/savings">savings page</a> — is the number that decides how much buffer you need and how long a job loss can be absorbed. Work it out once and keep it written down; it changes less often than the rest of the budget.
      </div>
    `;
  },
};
