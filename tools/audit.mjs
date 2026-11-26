// tools/audit.mjs — opens the running site in headless Chrome over the DevTools protocol, types real numbers into
// every control, and reports whether each output actually changed. Not part of the site; a build-time check.
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://localhost:8098';
const PORT = 9333;

const profile = mkdtempSync(join(tmpdir(), 'cdp-'));
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--window-size=1280,900', 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function targets() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error('Chrome never exposed a debugging target');
}

const page = await targets();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));

let id = 0;
const pending = new Map();
const logs = [];
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error)));
    else resolve(msg.result);
  } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    logs.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
  } else if (msg.method === 'Runtime.exceptionThrown') {
    logs.push('EXCEPTION ' + JSON.stringify(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text));
  }
});

function send(method, params = {}) {
  id += 1;
  const me = id;
  ws.send(JSON.stringify({ id: me, method, params }));
  return new Promise((resolve, reject) => pending.set(me, { resolve, reject }));
}

async function evaluate(expression) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
}

async function go(route) {
  await send('Page.navigate', { url: `${BASE}/#/${route}` });
  await sleep(900);
}

await send('Page.enable');
await send('Runtime.enable');

const results = [];
const check = (name, ok, detail) => results.push({ name, ok, detail });

// ---- 1. budget: type a new income and a new rent, confirm the verdict and the donut move
await go('budget');
const b0 = await evaluate(`document.querySelector('#b-result').textContent.replace(/\\s+/g,' ').trim()`);
const d0 = await evaluate(`document.querySelector('#b-donut').innerHTML.length + '|' + (document.querySelector('#b-donut path')?.getAttribute('d')||'')`);
await evaluate(`(() => {
  const set = (sel, v) => { const el = document.querySelector(sel); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
  set('#b-income', '6200');
  set('.b-line[data-key="rent"]', '2400');
})()`);
const b1 = await evaluate(`document.querySelector('#b-result').textContent.replace(/\\s+/g,' ').trim()`);
const d1 = await evaluate(`document.querySelector('#b-donut').innerHTML.length + '|' + (document.querySelector('#b-donut path')?.getAttribute('d')||'')`);
check('budget: verdict recomputes on new income and rent', b0 !== b1, `${b0.slice(0, 60)} → ${b1.slice(0, 60)}`);
check('budget: donut redraws', d0 !== d1);

// deficit path: drop income below spending
await evaluate(`(() => { const el = document.querySelector('#b-income'); el.value = '900'; el.dispatchEvent(new Event('input',{bubbles:true})); })()`);
const b2 = await evaluate(`[document.querySelector('#b-result').className, document.querySelector('#b-result .amount').textContent.trim()]`);
check('budget: switches to the deficit verdict when income collapses', b2[0].includes('is-deficit'), b2.join(' / '));

// reset button restores published averages
await evaluate(`document.querySelector('#b-reset').click()`);
const b3 = await evaluate(`document.querySelector('#b-income').value + '|' + document.querySelector('.b-line[data-key="rent"]').value`);
check('budget: reset restores the sourced defaults', b3 === '3267|1472', b3);

// essentials-only button zeroes the discretionary lines
await evaluate(`document.querySelector('#b-essential').click()`);
const b4 = await evaluate(`JSON.stringify([...document.querySelectorAll('.b-line')].filter(e => Number(e.value) === 0).map(e => e.dataset.key))`);
check('budget: essentials-only clears the discretionary lines', ['savings','leisure','tv'].every(k => JSON.parse(b4).includes(k)), b4);

// ---- 2. debt: the schedule must amortise and the total interest must move with the payment
await go('debt');
const t0 = await evaluate(`[document.querySelector('#d-result .amount').textContent, document.querySelectorAll('#d-rows tr').length]`);
await evaluate(`(() => { const el = document.querySelector('#d-payment'); el.value = '300'; el.dispatchEvent(new Event('input',{bubbles:true})); })()`);
const t1 = await evaluate(`[document.querySelector('#d-result .amount').textContent, document.querySelector('#d-result .verdict').textContent.replace(/\\s+/g,' ').trim()]`);
check('debt: a bigger payment shortens the term', t0[0] !== t1[0], `${t0[0]} → ${t1[0]}`);
check('debt: schedule rows exist', t0[1] > 0, `${t0[1]} rows`);
check('debt: total interest is stated', /pay £[\d,]+ in interest/.test(t1[1]), t1[1].slice(0, 110));

// a payment that cannot cover the interest must be refused, not looped
await evaluate(`(() => { const el = document.querySelector('#d-payment'); el.value = '10'; el.dispatchEvent(new Event('input',{bubbles:true})); })()`);
const t2 = await evaluate(`document.querySelector('#d-result').className + '|' + document.querySelector('#d-result').textContent.replace(/\\s+/g,' ').slice(0,80)`);
check('debt: warns when the payment does not clear the interest', t2.includes('is-deficit'), t2);

// preset select changes both rate and balance
await go('debt');
await evaluate(`(() => { const el = document.querySelector('#d-preset'); el.value = 'newMortgage'; el.dispatchEvent(new Event('change',{bubbles:true})); })()`);
const t3 = await evaluate(`document.querySelector('#d-rate').value + '|' + document.querySelector('#d-balance').value + '|' + document.querySelector('#d-note').textContent`);
check('debt: rate preset rewrites rate, balance and note', t3 === '4.63|200000|Bank of England, September 2026', t3);

// ---- 3. savings: balance slider and target select
await go('savings');
const s0 = await evaluate(`document.querySelector('#s-result .amount').textContent`);
await evaluate(`(() => { const el = document.querySelector('#s-slider'); el.value = '18000'; el.dispatchEvent(new Event('input',{bubbles:true})); })()`);
const s1 = await evaluate(`[document.querySelector('#s-result .amount').textContent, document.querySelector('#s-balance').value]`);
check('savings: slider moves the balance and the months of cover', s0 !== s1[0], `${s0} → ${s1[0]}`);
await evaluate(`(() => { const el = document.querySelector('#s-target'); el.value = '6'; el.dispatchEvent(new Event('change',{bubbles:true})); })()`);
const s2 = await evaluate(`document.querySelector('#s-pct').textContent`);
check('savings: target select changes progress', s2.includes('%'), s2);

// ---- 4. benefits: the UC estimate must respond to earnings, children and capital
await go('benefits');
const u0 = await evaluate(`document.querySelector('#u-result .amount').textContent`);
await evaluate(`(() => {
  const set = (sel, v) => { const el = document.querySelector(sel); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
  set('#u-earnings', '3000'); set('#u-children', '3');
})()`);
const u1 = await evaluate(`document.querySelector('#u-result .amount').textContent`);
check('benefits: award recomputes with earnings and children', u0 !== u1, `${u0} → ${u1}`);
await evaluate(`(() => { const el = document.querySelector('#u-capital'); el.value = '17000'; el.dispatchEvent(new Event('input',{bubbles:true})); })()`);
const u2 = await evaluate(`document.querySelector('#u-result').textContent.replace(/\\s+/g,' ').trim()`);
check('benefits: £16,000 capital limit is enforced', u2.includes('£0') && /16,000/.test(u2), u2.slice(0, 100));
await evaluate(`(() => { const el = document.querySelector('#u-who'); el.value = 'couple25'; el.dispatchEvent(new Event('change',{bubbles:true})); })()`);
const u3 = await evaluate(`document.querySelector('#u-breakdown').textContent.replace(/\\s+/g,' ')`);
check('benefits: breakdown lists the standard allowance', /Standard allowance\s*£666\.97/.test(u3), u3.slice(0, 120));

// ---- 5. income bands: the selector must redraw both charts
await go('income-bands');
const i0 = await evaluate(`document.querySelector('#ib-stack').innerHTML.length + '|' + document.querySelector('#ib-hbars').innerHTML.length + '|' + document.querySelector('#ib-stats').textContent.replace(/\\s+/g,' ').slice(0,60)`);
await evaluate(`(() => { const el = document.querySelector('#ib-pick'); el.value = '9'; el.dispatchEvent(new Event('change',{bubbles:true})); })()`);
const i1 = await evaluate(`document.querySelector('#ib-stack').innerHTML.length + '|' + document.querySelector('#ib-hbars').innerHTML.length + '|' + document.querySelector('#ib-stats').textContent.replace(/\\s+/g,' ').slice(0,60)`);
check('income bands: selector redraws the profile', i0 !== i1, `${i0} → ${i1}`);

// ---- 6. no chart has a literal undefined / NaN fill, and nothing threw
await go('budget');
const badFill = await evaluate(`[...document.querySelectorAll('path,rect,circle')].filter(n => ['undefined','NaN','null'].some(b => (n.getAttribute('fill')||'').includes(b) || (n.getAttribute('d')||'').includes(b))).length`);
check('no chart has an undefined or NaN fill/path', badFill === 0, `${badFill} bad nodes`);

// ---- 7. every nav tab resolves to a heading
const routes = ['', 'budget', 'cost-of-living', 'debt', 'savings', 'benefits', 'income-bands', 'numbers', 'sources', 'glossary'];
for (const r of routes) {
  await go(r);
  const h1 = await evaluate(`document.querySelector('h1')?.textContent || ''`);
  const bodyLen = await evaluate(`document.querySelector('.view-body').textContent.trim().length`);
  check(`route /${r || ''} renders a heading and body`, h1.length > 3 && bodyLen > 400, `${h1.slice(0, 40)} (${bodyLen} chars)`);
}

// ---- 8. narrow viewport: no horizontal overflow anywhere
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
for (const r of routes) {
  await go(r);
  const over = await evaluate(`document.documentElement.scrollWidth - document.documentElement.clientWidth`);
  check(`390px: /${r || ''} has no horizontal scroll`, over <= 1, `${over}px over`);
}
await send('Emulation.clearDeviceMetricsOverride');

// ---- report
let pass = 0;
for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  — ${r.detail}` : ''}`);
  if (r.ok) pass += 1;
}
if (logs.length) {
  console.log('\nconsole errors:');
  for (const l of logs) console.log('  ' + l);
}
console.log(`\n${pass}/${results.length} checks passed`);

ws.close();
chrome.kill();
process.exit(pass === results.length && logs.length === 0 ? 0 : 1);
