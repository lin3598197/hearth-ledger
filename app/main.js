/* main.js — the only entry point. Wires the views into the router and starts it.
   Nothing else lives here: every page is its own module under views/. */

import { createRouter } from './router.js';
import { homeView } from './views/home.js';
import { budgetView } from './views/budget.js';
import { costOfLivingView } from './views/costOfLiving.js';
import { debtView } from './views/debt.js';
import { savingsView } from './views/savings.js';
import { benefitsView } from './views/benefits.js';
import { incomeBandsView } from './views/incomeBands.js';
import { numbersView } from './views/numbers.js';
import { sourcesView } from './views/sources.js';
import { glossaryView } from './views/glossary.js';

const views = {
  home: homeView,
  budget: budgetView,
  'cost-of-living': costOfLivingView,
  debt: debtView,
  savings: savingsView,
  benefits: benefitsView,
  'income-bands': incomeBandsView,
  numbers: numbersView,
  sources: sourcesView,
  glossary: glossaryView,
};

createRouter({
  views,
  mount: document.getElementById('view'),
  tabs: document.getElementById('tabs'),
}).start();
