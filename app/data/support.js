/* support.js — the main UK supports a household can claim, in plain words, with the 2026-27 threshold.
   Everything is monthly unless the row says weekly, and every row names a source id from data/sources.js.
   This is a map of what exists, not an entitlement decision: the Department for Work and Pensions decides. */

export const supports = [
  {
    key: 'uc',
    name: 'Universal Credit',
    what: 'A monthly payment for households on a low income, in or out of work. It replaces the six older means-tested benefits, and it is the one most working families are on.',
    who: 'Households with savings under £16,000 and a low income. There is no upper age limit for new claims in most cases, and you can claim while working.',
    money: [
      { label: 'Single, under 25', amount: 338.58, unit: 'month' },
      { label: 'Single, 25 or over', amount: 424.90, unit: 'month' },
      { label: 'Couple, both under 25', amount: 528.34, unit: 'month' },
      { label: 'Couple, one or both 25 or over', amount: 666.97, unit: 'month' },
      { label: 'Child element, each child', amount: 303.94, unit: 'month' },
      { label: 'Childcare, one child', amount: 1071.09, unit: 'month' },
      { label: 'Childcare, two or more children', amount: 1836.16, unit: 'month' },
    ],
    rules: [
      'Earnings reduce the award by 55p for every £1 above your work allowance — £710 a month if you get help with housing costs, £427 if you do not and have children or limited capability for work.',
      'Childcare is reimbursed at 85% of what you pay, up to the monthly maxima above. You pay the provider first and claim it back.',
      'Capital between £6,000 and £16,000 is assumed to produce income of £4.35 a month for every £250.',
      'The benefit cap limits total awards to £25,323 a year in Greater London and £16,967 elsewhere for a single adult with no children.',
    ],
    src: 'dwpRates',
    extra: 'govUc',
  },
  {
    key: 'childBenefit',
    name: 'Child Benefit',
    what: 'A weekly payment for anyone responsible for a child under 16, or under 20 in approved education or training. It is paid whether or not you work, and it also protects your National Insurance record.',
    who: 'One person per child claims it. There is no means test to claim, but a tax charge claws it back from higher earners.',
    money: [
      { label: 'Eldest or only child', amount: 27.05, unit: 'week' },
      { label: 'Each additional child', amount: 17.90, unit: 'week' },
    ],
    rules: [
      'The High Income Child Benefit Charge starts at £60,000 of adjusted net income and takes back 1% of the benefit for every £200 above it, so at £80,000 the whole amount is repaid.',
      'The charge falls on the higher earner in the household, not the person who claims.',
      'Claiming even at nil payment keeps National Insurance credits going while a parent is out of work.',
    ],
    src: 'govChildBenefit',
  },
  {
    key: 'pensionCredit',
    name: 'Pension Credit',
    what: 'Tops up the income of a pensioner household to a guaranteed weekly minimum. It also unlocks a free TV licence for the over-75s, help with housing costs and the Warm Home Discount.',
    who: 'Single people and couples over State Pension age whose weekly income is below the guarantee. Savings above £10,000 are assumed to produce income.',
    money: [
      { label: 'Single', amount: 238.00, unit: 'week' },
      { label: 'Couple', amount: 363.25, unit: 'week' },
      { label: 'Severe disability addition, single', amount: 86.05, unit: 'week' },
      { label: 'Carer addition', amount: 48.15, unit: 'week' },
    ],
    rules: [
      'Savings Credit tops up the guarantee for people who reached State Pension age before April 2016, with a maximum of £17.96 a week for a single person and £20.10 for a couple.',
      'Around 1.4 million households get Pension Credit; the Department for Work and Pensions has said hundreds of thousands who are eligible do not claim.',
      'The full new State Pension is £241.30 a week, and the basic State Pension is £184.90.',
    ],
    src: 'dwpRates',
  },
  {
    key: 'carers',
    name: 'Carer\u2019s Allowance',
    what: 'A weekly payment for someone who spends at least 35 hours a week caring for a person with a disability or health condition.',
    who: 'Aged 16 or over, not in full-time education, and earning no more than £204 a week after tax, National Insurance and permitted expenses.',
    money: [
      { label: 'Carer\u2019s Allowance', amount: 86.45, unit: 'week' },
      { label: 'Carer element in Universal Credit', amount: 209.34, unit: 'month' },
    ],
    rules: [
      'The £204 earnings limit is a cliff edge: £1 over and the whole award stops for that week.',
      'The person you care for must get a qualifying disability benefit such as PIP daily living, Disability Living Allowance middle or higher care, or Attendance Allowance.',
      'Carer\u2019s Allowance cannot be paid on top of the State Pension if the pension is higher; you may still get the underlying entitlement, which carries other help.',
    ],
    src: 'dwpRates',
  },
  {
    key: 'disability',
    name: 'PIP and Attendance Allowance',
    what: 'Tax-free payments for the extra cost of living with a disability or health condition. PIP is for people under State Pension age; Attendance Allowance is for those over it.',
    who: 'Assessed on how your condition affects daily life, not on your income or savings. There is no means test.',
    money: [
      { label: 'PIP daily living, standard', amount: 76.70, unit: 'week' },
      { label: 'PIP daily living, enhanced', amount: 114.60, unit: 'week' },
      { label: 'PIP mobility, standard', amount: 30.30, unit: 'week' },
      { label: 'PIP mobility, enhanced', amount: 80.00, unit: 'week' },
      { label: 'Attendance Allowance, lower', amount: 76.70, unit: 'week' },
      { label: 'Attendance Allowance, higher', amount: 114.60, unit: 'week' },
    ],
    rules: [
      'A claim can be worth more than £500 a month when both PIP components are at the enhanced rate.',
      'PIP is not affected by earnings, savings or a partner\u2019s income, and it is not taxed.',
      'Getting PIP daily living can make a carer eligible for Carer\u2019s Allowance, and adds the carer element to a Universal Credit award.',
    ],
    src: 'dwpRates',
  },
  {
    key: 'energyHelp',
    name: 'Help with energy bills',
    what: 'Three separate schemes this winter: the Warm Home Discount, a one-off Household Energy Payment, and VAT removed from electricity until 31 March 2027.',
    who: 'Warm Home Discount: the billpayer or their partner on a qualifying means-tested benefit. Household Energy Payment: council tax bands A to D in England.',
    money: [
      { label: 'Warm Home Discount', amount: 150, unit: 'year' },
      { label: 'Household Energy Payment, bands A to D', amount: 100, unit: 'one-off' },
      { label: 'VAT removed from electricity', amount: 50, unit: 'year, typical household' },
    ],
    rules: [
      'Around 6 million households across Great Britain get the Warm Home Discount, credited to the electricity account by 31 March 2027.',
      'The Household Energy Payment is paid by your council from 4 January 2027, automatically if you are on the right band and get council tax support.',
      'The VAT cut runs to 31 March 2027 and applies to every household on a default energy tariff.',
    ],
    src: 'govWarm',
    extra: 'govEnergyPayment',
  },
  {
    key: 'councilTaxSupport',
    name: 'Council tax support',
    what: 'A local reduction of the council tax bill for households on a low income. Every council runs its own scheme, so the rules differ by postcode.',
    who: 'Working-age households on a low income, and pensioners, who are protected by national rules. Savings limits vary by council.',
    money: [
      { label: 'Average Band D bill before support', amount: 2392, unit: 'year' },
      { label: 'Single person discount', amount: 25, unit: 'per cent off' },
    ],
    rules: [
      'The single person discount takes 25% off the bill where only one adult lives there.',
      'Pensioner households and some working-age households get a 100% reduction; many working-age schemes ask for a minimum payment.',
      'Apply to your council, not to the Department for Work and Pensions — it is administered locally.',
    ],
    src: 'mhclgCouncil',
  },
  {
    key: 'freeChildcare',
    name: 'Funded childcare hours',
    what: 'Government-funded hours at a registered provider, which cut the bill rather than paying cash. The 30-hour entitlement for working parents in England now covers children from nine months to four years.',
    who: 'England: both parents working and each earning under £100,000, at least 16 hours a week at the minimum wage. 15 hours for families on certain benefits.',
    money: [
      { label: 'Working parent entitlement, England', amount: 30, unit: 'hours a week, 38 weeks' },
      { label: 'Universal entitlement, 3 and 4 year olds', amount: 15, unit: 'hours a week, 38 weeks' },
      { label: 'Average full-time nursery place, under two', amount: 372.06, unit: 'week' },
    ],
    rules: [
      'The funded hours are term-time only: stretching them across the year usually works out at about 22 hours a week.',
      'Providers may charge separately for consumables, nappies and trips, which are not covered by the funded hours.',
      'You cannot use Tax-Free Childcare and the Universal Credit childcare element for the same costs at the same time.',
    ],
    src: 'coram',
  },
];

/** The one-figure benchmark for what a household needs: JRF's Minimum Income Standard for 2026. */
export const mis2026 = [
  { label: 'Single adult', gross: 31500, note: 'A single working-age adult living alone.' },
  { label: 'Lone parent, two children', gross: 67600, note: 'One adult working, two children.' },
  { label: 'Couple, two children', gross: 77400, note: 'Both adults working, two children.' },
];
