/* costs.js — what living in the UK costs, and what share of a household's money each line takes.
   Every figure is straight off a published table; see `src` for the entry in data/sources.js.
   Shares are computed against one stated denominator so they can be compared with each other. */

/** Median UK household disposable income, FYE 2025 — after Income Tax, National Insurance and Council Tax.
 *  ONS, Average household income, UK: financial year ending 2025. £39,200 a year. */
export const MEDIAN_DISPOSABLE_YEAR = 39200;
export const MEDIAN_DISPOSABLE_MONTH = MEDIAN_DISPOSABLE_YEAR / 12;

/** One-off monthly figures the site uses in more than one place. */
export const MONTHLY = {
  energyCap: 1723 / 12,          // Ofgem cap, 1 Oct–31 Dec 2026, annualised £1,723
  energyCapJan: 2166 / 12,       // Ofgem cap, 1 Jan–31 Mar 2027, annualised £2,166
  councilTax: 2392 / 12,         // MHCLG average Band D, 2026-27
  water: 639 / 12,               // Water UK national average, 2026-27
  tvLicence: 180 / 12,           // DCMS colour licence, from 1 April 2026
  rentEngland: 1472,             // ONS average monthly private rent, England, Oct 2026
  rentUK: 1411,                  // ONS average monthly private rent, UK, Oct 2026
  food: 73.70 * 52 / 12,         // ONS food and non-alcoholic drinks, per week to per month
  transport: 96.40 * 52 / 12,    // ONS transport
  childcare25h: 188.75 * 52 / 12, // Coram, 25 hours a week nursery, child under two, not eligible for funded hours
  childcare50h: 372.06 * 52 / 12, // Coram, 50 hours a week nursery, child under two
};

/** The cost-of-living table. `monthly` is what a household pays; `basis` says how it was turned into a month.
 *  `essential` marks the lines the site treats as unavoidable in its savings cover figure. */
export const costLines = [
  {
    key: 'rent',
    label: 'Private rent',
    monthly: MONTHLY.rentEngland,
    figure: '£1,472 a month',
    basis: 'Average monthly private rent, England (UK average £1,411)',
    detail: 'Up 4.0% on the year. Rents are a mean across all private tenancies, so a two-bed flat in a city costs more and a room in a shared house less.',
    src: 'onsRent',
    essential: true,
  },
  {
    key: 'energy',
    label: 'Gas and electricity',
    monthly: MONTHLY.energyCap,
    figure: '£1,723 a year',
    basis: 'Price cap for a typical household paying by Direct Debit, 1 Oct–31 Dec 2026',
    detail: '26.32p per kWh of electricity and 7.97p per kWh of gas, plus standing charges of 54.83p and 29.68p a day. From 1 January 2027 the cap rises 26%, to an annualised £2,166.',
    src: 'ofgemCap',
    essential: true,
  },
  {
    key: 'food',
    label: 'Food and non-alcoholic drink',
    monthly: MONTHLY.food,
    figure: '£73.70 a week',
    basis: 'Average household spending on food eaten at home, FYE 2025',
    detail: 'The average household spends another £49.20 a week on restaurants and hotels, which includes takeaways and holidays.',
    src: 'onsSpending',
    essential: true,
  },
  {
    key: 'transport',
    label: 'Transport',
    monthly: MONTHLY.transport,
    figure: '£96.40 a week',
    basis: 'Average household spending, FYE 2025',
    detail: 'Includes £18.40 a week on petrol and diesel, £14.30 on vehicle insurance and £5.30 on fares. Households without a car spend far less.',
    src: 'onsSpending',
    essential: true,
  },
  {
    key: 'childcare',
    label: 'Childcare, one child under two',
    monthly: MONTHLY.childcare25h,
    figure: '£188.75 a week',
    basis: '25 hours a week at a nursery, England, for a family not eligible for funded hours',
    detail: 'A full-time 50-hour place averages £372.06 a week. Eligible working parents in England now get 30 funded hours a week in term time, which takes a part-time place to nil during term.',
    src: 'coram',
    essential: true,
  },
  {
    key: 'councilTax',
    label: 'Council tax, Band D',
    monthly: MONTHLY.councilTax,
    figure: '£2,392 a year',
    basis: 'England average including adult social care and parish precepts, 2026-27',
    detail: 'Up £111, or 4.9%, on 2025-26. Bands A to C pay less; E to H pay more, on a fixed proportion of the Band D figure.',
    src: 'mhclgCouncil',
    essential: true,
  },
  {
    key: 'water',
    label: 'Water and sewerage',
    monthly: MONTHLY.water,
    figure: '£639 a year',
    basis: 'National average household bill, England and Wales, 2026-27',
    detail: 'Up £33, or 5.4%. Company averages run from £535 (Northumbrian) to £759 (Southern).',
    src: 'waterUk',
    essential: true,
  },
  {
    key: 'tv',
    label: 'TV licence',
    monthly: MONTHLY.tvLicence,
    figure: '£180 a year',
    basis: 'Colour licence from 1 April 2026',
    detail: 'Up 3.14% in line with CPI. Free for households where someone is 75 or over and gets Pension Credit.',
    src: 'tvLicence',
    essential: false,
  },
];

/** Share of median household disposable income, as a percentage. */
export function shareOfMedian(monthly) {
  return (Number(monthly) || 0) / MEDIAN_DISPOSABLE_MONTH * 100;
}

/** The sum of the essential lines above — the site's own sourced figure for what a household cannot avoid.
 *  Used by the savings page to price a month of cover. */
export const ESSENTIAL_MONTHLY = costLines
  .filter((l) => l.essential)
  .reduce((sum, l) => sum + l.monthly, 0);

export const ESSENTIAL_ANNUAL = ESSENTIAL_MONTHLY * 12;

/** ONS expenditure by gross income decile, FYE 2025. Weekly pounds, straight from Workbook 2, Table A4.
 *  Health and education are not published by decile (too few households record them), so they are omitted. */
export const incomeBands = {
  groups: [
    { key: 'd1', label: 'Lowest tenth', income: 210 },
    { key: 'd2', label: 'Second tenth', income: 391 },
    { key: 'd3', label: 'Third tenth', income: 544 },
    { key: 'd4', label: 'Fourth tenth', income: 697 },
    { key: 'd5', label: 'Fifth tenth', income: 858 },
    { key: 'd6', label: 'Sixth tenth', income: 1026 },
    { key: 'd7', label: 'Seventh tenth', income: 1235 },
    { key: 'd8', label: 'Eighth tenth', income: 1500 },
    { key: 'd9', label: 'Ninth tenth', income: 1930 },
    { key: 'd10', label: 'Highest tenth', income: 3535 },
  ],
  all: { label: 'All households', income: null },
  rows: [
    { label: 'Food and non-alcoholic drink', values: [41.70, 50.60, 58.30, 69.40, 68.10, 77.70, 85.40, 86.70, 94.90, 104.20], all: 73.70 },
    { label: 'Alcohol, tobacco and narcotics', values: [7.40, 8.00, 7.40, 12.40, 9.40, 13.20, 12.00, 11.40, 15.70, 15.90], all: 11.30 },
    { label: 'Clothing and footwear', values: [6.00, 9.70, 12.40, 13.90, 15.40, 17.30, 21.00, 21.70, 27.60, 34.80], all: 18.00 },
    { label: 'Housing, fuel and power (net rent)', values: [79.70, 103.40, 103.30, 117.90, 119.60, 130.00, 134.00, 133.80, 109.90, 152.50], all: 118.40 },
    { label: 'Household goods and services', values: [18.80, 21.00, 28.40, 34.10, 28.50, 34.20, 39.50, 46.80, 54.70, 100.10], all: 40.60 },
    { label: 'Transport', values: [22.00, 36.20, 48.50, 74.20, 77.10, 87.90, 110.30, 133.40, 148.70, 226.30], all: 96.40 },
    { label: 'Communication', values: [13.30, 15.20, 18.00, 21.90, 22.00, 23.00, 25.20, 25.50, 28.80, 31.00], all: 22.40 },
    { label: 'Recreation and culture', values: [24.00, 37.90, 52.50, 65.20, 64.10, 79.90, 84.80, 105.00, 136.20, 171.70], all: 82.10 },
    { label: 'Restaurants and hotels', values: [14.40, 20.20, 25.20, 32.30, 41.20, 47.70, 53.90, 63.50, 73.20, 120.60], all: 49.20 },
    { label: 'Miscellaneous goods and services', values: [20.80, 30.70, 33.80, 38.00, 42.10, 48.10, 52.10, 54.90, 76.80, 100.70], all: 49.80 },
    { label: 'Other items (mortgage interest, council tax, transfers)', values: [32.20, 34.90, 56.00, 60.50, 73.00, 82.30, 105.50, 136.50, 147.10, 213.30], all: 94.10 },
  ],
  totals: [291.30, 376.50, 453.90, 555.20, 574.20, 653.10, 740.70, 841.00, 935.80, 1345.60],
  allTotal: 676.60,
};

/** Household types from Workbook 2, Table A23 — weekly total expenditure and the big lines. */
export const householdTypes = [
  { label: 'Single adult, no children', total: 446.90, housing: 114.00, food: 40.30, transport: 54.30 },
  { label: 'Two adults, no children', total: 787.30, housing: 132.50, food: 73.20, transport: 115.10 },
  { label: 'Single adult with children', total: 502.30, housing: 144.40, food: 55.00, transport: 42.90 },
  { label: 'Two adults, one child', total: 795.80, housing: 126.30, food: 81.60, transport: 120.40 },
  { label: 'Two adults, two children', total: 883.20, housing: 119.80, food: 98.30, transport: 133.10 },
  { label: 'Two adults, three or more children', total: 758.60, housing: 159.50, food: 119.60, transport: 106.10 },
  { label: 'Three or more adults, no children', total: 882.10, housing: 160.90, food: 110.10, transport: 140.50 },
];

/** Household bills a budget starts from: the line names a household recognises, with a sourced default. */
export const budgetDefaults = {
  income: 3267, // median disposable income a month, ONS FYE 2025 — a starting point, not a recommendation
  lines: [
    { group: 'Housing', key: 'rent', label: 'Rent or mortgage', value: Math.round(MONTHLY.rentEngland), src: 'onsRent' },
    { group: 'Housing', key: 'councilTax', label: 'Council tax', value: Math.round(MONTHLY.councilTax), src: 'mhclgCouncil' },
    { group: 'Housing', key: 'energy', label: 'Gas and electricity', value: Math.round(MONTHLY.energyCap), src: 'ofgemCap' },
    { group: 'Housing', key: 'water', label: 'Water and sewerage', value: Math.round(MONTHLY.water), src: 'waterUk' },
    { group: 'Housing', key: 'insurance', label: 'Home and contents insurance', value: Math.round(6.30 * 52 / 12), src: 'onsSpending' },
    { group: 'Everyday', key: 'food', label: 'Food shopping', value: Math.round(MONTHLY.food), src: 'onsSpending' },
    { group: 'Everyday', key: 'transport', label: 'Transport and fuel', value: Math.round(MONTHLY.transport), src: 'onsSpending' },
    { group: 'Everyday', key: 'communication', label: 'Phone and broadband', value: Math.round(22.40 * 52 / 12), src: 'onsSpending' },
    { group: 'Everyday', key: 'childcare', label: 'Childcare', value: 0, src: 'coram' },
    { group: 'Everyday', key: 'tv', label: 'TV licence and subscriptions', value: Math.round(MONTHLY.tvLicence), src: 'tvLicence' },
    { group: 'Commitments', key: 'debt', label: 'Loan and card repayments', value: 0, src: 'boeRates' },
    { group: 'Commitments', key: 'savings', label: 'Savings and investments', value: 100, src: 'jrfMis' },
    { group: 'Commitments', key: 'leisure', label: 'Leisure, eating out, holidays', value: Math.round(49.20 * 52 / 12), src: 'onsSpending' },
  ],
};
