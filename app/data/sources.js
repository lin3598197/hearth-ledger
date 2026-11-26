/* sources.js — the bibliography. Every number on the site names one of these ids.
   `as` is the period the figure describes; `checked` is when we last read the release.
   No addresses are stored: publishers are named, not linked, because the site loads nothing from the network. */

export const CHECKED = '26 November 2026';

export const sources = {
  onsSpending: {
    publisher: 'Office for National Statistics',
    title: 'Family spending in the UK: April 2024 to March 2025 (Workbook 1, Table A1; Workbook 2, Tables A4 and A23)',
    as: 'Financial year ending March 2025',
    released: '11 June 2026',
    note: 'Average weekly household expenditure from the Living Costs and Food Survey, around 5,000 households.',
  },
  onsIncome: {
    publisher: 'Office for National Statistics',
    title: 'Average household income, UK: financial year ending 2025',
    as: 'Financial year ending March 2025',
    released: '2 October 2026',
    note: 'Median household disposable income after direct taxes, from the Household Finances Survey.',
  },
  onsCpi: {
    publisher: 'Office for National Statistics',
    title: 'Consumer price inflation, UK: October 2026',
    as: '12 months to October 2026',
    released: '18 November 2026',
    note: 'CPI 3.6%, CPIH 3.7%. Fourth consecutive monthly increase.',
  },
  onsRent: {
    publisher: 'Office for National Statistics',
    title: 'Private rent and house prices, UK: November 2026',
    as: '12 months to October 2026',
    released: '18 November 2026',
    note: 'Average monthly private rent, provisional estimate.',
  },
  ofgemCap: {
    publisher: 'Ofgem',
    title: 'Changes to the energy price cap between 1 October and 31 December 2026',
    as: '1 October to 31 December 2026',
    released: '26 August 2026',
    note: 'Unit rates and standing charges for a typical dual-fuel household paying by Direct Debit.',
  },
  ofgemCapJan: {
    publisher: 'Ofgem',
    title: 'Energy price cap to rise by 26% from January 2027',
    as: '1 January to 31 March 2027',
    released: '25 November 2026',
    note: 'Annualised cap level £2,166 at the 2026 Typical Domestic Consumption Values.',
  },
  boeRate: {
    publisher: 'Bank of England',
    title: 'Monetary Policy Summary, November 2026',
    as: 'Decision of 4 November 2026',
    released: '5 November 2026',
    note: 'Bank Rate raised by 0.25 percentage points to 4%.',
  },
  boeRates: {
    publisher: 'Bank of England',
    title: 'Money and Credit, September 2026, and quoted household interest rates (series IUMBX67, IUMHPTL, IUMCCTL, IUMODTL)',
    as: 'September 2026',
    released: '3 November 2026',
    note: 'Effective and quoted rates on mortgages, cards, loans and overdrafts.',
  },
  dwpRates: {
    publisher: 'Department for Work and Pensions',
    title: 'Benefit and pension rates 2026 to 2027',
    as: 'From 6 April 2026',
    released: '16 February 2026',
    note: 'The statutory rate tables for Universal Credit, Pension Credit, disability benefits and the State Pension.',
  },
  govUc: {
    publisher: 'GOV.UK (Department for Work and Pensions)',
    title: 'Universal Credit: what you\u2019ll get, and Universal Credit and childcare costs',
    as: 'Rates from April 2026',
    released: 'Updated 2026',
    note: 'Standard allowance, child element, childcare element maxima and the 85% reimbursement rule.',
  },
  govTax: {
    publisher: 'GOV.UK (HM Revenue & Customs)',
    title: 'Income Tax rates and allowances; Rates and thresholds for employers 2026 to 2027',
    as: 'Tax year 2026-27',
    released: '2026',
    note: 'Personal allowance, the three rates, and Class 1 employee National Insurance.',
  },
  govChildBenefit: {
    publisher: 'GOV.UK (HM Revenue & Customs)',
    title: 'Child Benefit: what you\u2019ll get; Child Benefit, Guardian\u2019s Allowance and tax credits rates',
    as: 'Tax year 2026-27',
    released: '2026',
    note: 'Weekly rates for the eldest and each additional child, and the High Income Child Benefit Charge.',
  },
  govWarm: {
    publisher: 'GOV.UK (Department for Energy Security and Net Zero)',
    title: 'Households to receive £150 Warm Home Discount confirmation letter',
    as: 'Winter 2026-27',
    released: '22 October 2026',
    note: 'The rebate and who qualifies automatically in England and Wales.',
  },
  govEnergyPayment: {
    publisher: 'GOV.UK (Ministry of Housing, Communities and Local Government)',
    title: 'Household Energy Payment 2027: guidance for billing authorities',
    as: 'Payment from 4 January 2027',
    released: '2026',
    note: 'One-off £100 payment to eligible households in council tax bands A to D in England.',
  },
  mhclgCouncil: {
    publisher: 'Ministry of Housing, Communities and Local Government',
    title: 'Council Tax levels set by local authorities in England 2026 to 2027',
    as: 'Financial year 2026-27',
    released: '25 March 2026',
    note: 'Average Band D council tax including adult social care and parish precepts.',
  },
  waterUk: {
    publisher: 'Water UK',
    title: 'Annual average bill changes 2026-27',
    as: '1 April 2026 to 31 March 2027',
    released: '28 January 2026',
    note: 'Forecast average household water and sewerage bill, England and Wales.',
  },
  coram: {
    publisher: 'Coram Family and Childcare',
    title: 'Childcare Survey 2026',
    as: 'Survey of local authorities, October to December 2025; prices for 2026',
    released: 'March 2026',
    note: 'Average weekly cost of 25 and 50 hours of care, by age of child and nation.',
  },
  jrfMis: {
    publisher: 'Joseph Rowntree Foundation / Loughborough University CRSP',
    title: 'A Minimum Income Standard for the United Kingdom in 2026',
    as: '2026 budgets',
    released: '8 September 2026',
    note: 'What the public agrees a household needs for a minimum acceptable standard of living.',
  },
  moneyfacts: {
    publisher: 'Moneyfacts UK Savings Trends Treasury Report',
    title: 'Savings market analysis, average rates, November 2026',
    as: 'November 2026',
    released: '16 November 2026',
    note: 'Average rates on a £5,000 deposit across easy access, notice and fixed accounts.',
  },
  lpc: {
    publisher: 'Low Pay Commission',
    title: 'The National Minimum Wage in 2026; GOV.UK National Minimum Wage and National Living Wage rates',
    as: 'From 1 April 2026',
    released: '1 April 2026',
    note: 'National Living Wage £12.71 an hour for workers aged 21 and over.',
  },
  tvLicence: {
    publisher: 'Department for Culture, Media and Sport',
    title: 'Cost of TV licence fee set for 2026/27',
    as: 'From 1 April 2026',
    released: '6 February 2026',
    note: 'Colour licence £180 a year, up 3.14% in line with CPI.',
  },
  fuel: {
    publisher: 'Department for Energy Security and Net Zero',
    title: 'Weekly road fuel prices: UK average pump prices, petrol and diesel',
    as: 'November 2026',
    released: '26 November 2026',
    note: 'UK average pump prices, provisional for the month in progress.',
  },
  coramNote: {
    publisher: 'Coram Family and Childcare',
    title: 'Childcare Survey 2026, Table 3 and Table 5',
    as: '2026',
    released: 'March 2026',
    note: 'Costs for children not eligible for the funded working-parent entitlement.',
  },
};

export function cite(id) {
  const s = sources[id];
  if (!s) return '';
  return `${s.publisher}, ${s.title.split(';')[0].split('(')[0].trim()} (${s.as})`;
}

/** A short chip for use under a table or figure. */
export function sourceLine(id, extra = '') {
  const s = sources[id];
  if (!s) return extra;
  return `${s.publisher}, ${s.as}${extra ? ` · ${extra}` : ''}`;
}

export const allSources = Object.entries(sources);
