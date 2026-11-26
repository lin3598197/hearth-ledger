/* charts/bar.js — grouped vertical bars and horizontal bar rows, as inline SVG.
   Two jobs in one small file: `groupedBars` for comparing categories across income bands,
   and `hbars` for a ranked list where the label sits left of the bar. */

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/**
 * A single-series column chart.
 * @param {Array<{label:string,value:number,note?:string}>} data
 * @param {{height?:number, colour?:string, fmt?:(n:number)=>string, aria?:string}} opts
 */
export function columns(data, opts = {}) {
  const W = opts.width || 640;
  const H = opts.height || 220;
  const padL = 44, padR = 8, padT = 14, padB = 46;
  const max = Math.max(...data.map((d) => d.value), 1);
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const step = plotW / data.length;
  const bw = Math.min(46, step * 0.62);
  const colour = opts.colour || '#16453B';
  const fmt = opts.fmt || ((n) => String(Math.round(n)));

  // three gridlines
  const ticks = [0, 0.5, 1].map((f) => {
    const y = padT + plotH - f * plotH;
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E3D8C4" stroke-width="1"/>
      <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="axis-label">${esc(fmt(max * f))}</text>`;
  }).join('');

  const bars = data.map((d, i) => {
    const h = Math.max(0, (d.value / max) * plotH);
    const x = padL + step * i + (step - bw) / 2;
    const y = padT + plotH - h;
    return `<g class="bar-col">
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${colour}" rx="1.5"/>
      <text x="${(x + bw / 2).toFixed(1)}" y="${(padT + plotH + 16).toFixed(1)}" text-anchor="middle" class="axis-label">${esc(d.label)}</text>
      ${d.note ? `<text x="${(x + bw / 2).toFixed(1)}" y="${(padT + plotH + 30).toFixed(1)}" text-anchor="middle" class="axis-note">${esc(d.note)}</text>` : ''}
      <title>${esc(d.label)}: ${esc(fmt(d.value))}</title>
    </g>`;
  }).join('');

  return `<svg viewBox="0 0 ${W} ${H}" class="chart-bars" role="img" aria-label="${esc(opts.aria || 'Column chart')}">
    ${ticks}
    <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#CBBEA6"/>
    ${bars}
  </svg>`;
}

/**
 * Horizontal ranked bars — label on the left, value at the end of the bar.
 * @param {Array<{label:string,value:number,colour?:string,note?:string}>} data
 */
export function hbars(data, opts = {}) {
  const W = opts.width || 560;
  const rowH = opts.rowH || 27;
  const padL = opts.padL || 172;
  const padR = 64;
  const padT = 4;
  const H = padT + data.length * rowH + 4;
  const max = Math.max(...data.map((d) => d.value), 1);
  const fmt = opts.fmt || ((n) => String(Math.round(n)));
  const barW = W - padL - padR;

  const rows = data.map((d, i) => {
    const w = Math.max(1, (d.value / max) * barW);
    const y = padT + i * rowH;
    const colour = d.colour || '#16453B';
    return `<g>
      <text x="0" y="${(y + rowH / 2 + 4).toFixed(1)}" class="hbar-label">${esc(d.label)}</text>
      <rect x="${padL}" y="${(y + rowH / 2 - 8).toFixed(1)}" width="${barW}" height="16" fill="#F1E7D6" rx="1"/>
      <rect x="${padL}" y="${(y + rowH / 2 - 8).toFixed(1)}" width="${w.toFixed(1)}" height="16" fill="${colour}" rx="1"/>
      <text x="${(padL + barW + 6).toFixed(1)}" y="${(y + rowH / 2 + 4).toFixed(1)}" class="hbar-value">${esc(fmt(d.value))}</text>
      <title>${esc(d.label)}: ${esc(fmt(d.value))}</title>
    </g>`;
  }).join('');

  return `<svg viewBox="0 0 ${W} ${H}" class="chart-hbars" role="img" aria-label="${esc(opts.aria || 'Ranked bars')}">${rows}</svg>`;
}

/**
 * A stacked bar for one household's spending split across categories.
 * @param {Array<{label:string,value:number,colour:string}>} parts
 */
export function stacked(parts, opts = {}) {
  const W = opts.width || 560;
  const H = 42;
  const total = parts.reduce((s, p) => s + Math.max(0, p.value), 0) || 1;
  let x = 0;
  const segs = parts.filter((p) => p.value > 0).map((p) => {
    const w = (p.value / total) * W;
    const seg = `<rect x="${x.toFixed(1)}" y="0" width="${Math.max(0, w - 1).toFixed(1)}" height="18" fill="${p.colour}"><title>${esc(p.label)}: ${Math.round(p.value)}</title></rect>`;
    x += w;
    return seg;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart-stack" role="img" aria-label="${esc(opts.aria || 'Share of spending')}">${segs}</svg>`;
}
