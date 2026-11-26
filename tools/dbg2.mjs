import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9336;
const profile = mkdtempSync(join(tmpdir(), 'cdp4-'));
const chrome = spawn(CHROME, ['--headless=new','--disable-gpu','--no-first-run',`--remote-debugging-port=${PORT}`,`--user-data-dir=${profile}`,'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let page;
for (let i = 0; i < 60; i++) { try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); page = l.find(t=>t.type==='page'); if (page) break; } catch {} await sleep(250); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); } });
const send = (method, params={}) => { id++; const me = id; ws.send(JSON.stringify({id:me, method, params})); return new Promise((res,rej)=>pending.set(me,{resolve:res,reject:rej})); };
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await send('Page.navigate', { url: 'http://localhost:8098/#/' + (process.argv[2] || '') });
await sleep(1200);
console.log(JSON.stringify(await ev(`(() => {
  const vw = document.documentElement.clientWidth;
  const bad = [];
  for (const el of document.querySelectorAll('#view *')) {
    const r = el.getBoundingClientRect();
    if (r.right > vw + 1) bad.push({ tag: el.tagName, cls: String(el.className||''), w: Math.round(r.width), right: Math.round(r.right), p: (el.parentElement?.className||'').toString().slice(0,30), txt: (el.textContent||'').trim().slice(0,30) });
  }
  return { vw, n: bad.length, worst: bad.slice(0, 10) };
})()`), null, 1));
ws.close(); chrome.kill();
