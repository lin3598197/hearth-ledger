// tools/shoot.mjs — captures screenshots through the DevTools protocol, so the layout viewport is genuinely the
// size asked for (Chrome's --window-size does not always constrain it). Build-time only; not part of the site.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9340;
const profile = mkdtempSync(join(tmpdir(), 'shoot-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let page;
for (let i = 0; i < 80; i += 1) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    page = list.find((t) => t.type === 'page');
    if (page) break;
  } catch { /* not up */ }
  await sleep(250);
}
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    const p = pending.get(m.id); pending.delete(m.id);
    m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result);
  }
});
const send = (method, params = {}) => {
  id += 1; const me = id;
  ws.send(JSON.stringify({ id: me, method, params }));
  return new Promise((res, rej) => pending.set(me, { resolve: res, reject: rej }));
};

await send('Page.enable');
await send('Runtime.enable');

const SHOTS = [
  { file: '1-budget.png', route: 'budget', w: 1280, h: 900 },
  { file: '2-debt.png', route: 'debt', w: 1280, h: 900 },
  { file: '3-benefits.png', route: 'benefits', w: 1280, h: 900 },
  { file: '4-savings-phone.png', route: 'savings', w: 390, h: 844 },
];

for (const s of SHOTS) {
  await send('Emulation.setDeviceMetricsOverride', { width: s.w, height: s.h, deviceScaleFactor: 1, mobile: s.w < 500 });
  await send('Page.navigate', { url: `http://localhost:8098/#/${s.route}` });
  await sleep(1400);
  const over = await send('Runtime.evaluate', {
    expression: 'document.documentElement.scrollWidth - document.documentElement.clientWidth',
    returnByValue: true,
  });
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const path = join('screenshots', s.file);
  writeFileSync(path, Buffer.from(data, 'base64'));
  console.log(`${s.file}  ${s.w}x${s.h}  overflow=${over.result.value}px  ${Buffer.from(data, 'base64').length} bytes`);
}

ws.close();
chrome.kill();
