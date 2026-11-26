/* charts/donut.js — a single-ring breakdown of a total, drawn as inline SVG.
   No library: one <path> per slice, computed from the same numbers shown in the legend. */

const SIZE = 240;
const R = 92;
const R_IN = 58;
const CX = SIZE / 2;
const CY = SIZE / 2;

/** Angles in radians, starting at 12 o'clock and running clockwise. */
function arcPath(start, end, r, ri) {
  const big = end - start > Math.PI ? 1 : 0;
  const p = (a, rad) => [CX + rad * Math.sin(a), CY - rad * Math.cos(a)];
  const [x1, y1] = p(start, r);
  const [x2, y2] = p(end, r);
  const [x3, y3] = p(end, ri);
  const [x4, y4] = p(start, ri);
  return [
    `M${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A${r} ${r} 0 ${big} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L${x3.toFixed(2)} ${y3.toFixed(2)}`,
    `A${ri} ${ri} 0 ${big} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/**
 * @param {Array<{label:string,value:number,color:string}>} slices
 * @param {{centre:string, sub:string}} centre
 * @returns {string} SVG markup
 */
export function donut(slices, centre = {}) {
  const total = slices.reduce((s, d) => s + Math.max(0, d.value), 0);
  if (!(total > 0)) {
    return `<svg class="chart-donut" viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="Nothing to show yet">
      <circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#E3D8C4" stroke-width="${R - R_IN}"/>
      <text x="${CX}" y="${CY}" text-anchor="middle" class="donut-centre">No costs entered</text>
    </svg>`;
  }
  let a = 0;
  const paths = slices
    .filter((d) => d.value > 0)
    .map((d) => {
      const sweep = (d.value / total) * Math.PI * 2;
      // A full circle cannot be drawn as one arc; split it.
      const end = a + Math.min(sweep, Math.PI * 2 - 0.0001);
      const seg = `<path d="${arcPath(a, end, R, R_IN)}" fill="${d.color || d.colour}"><title>${escapeAttr(d.label)}: ${Math.round(d.value)}</title></path>`;
      a += sweep;
      return seg;
    })
    .join('');

  return `<svg class="chart-donut" viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="${escapeAttr(centre.aria || 'Breakdown of spending')}">
    ${paths}
    ${centre.value ? `<text x="${CX}" y="${CY - 4}" text-anchor="middle" class="donut-value">${escapeAttr(centre.value)}</text>` : ''}
    ${centre.sub ? `<text x="${CX}" y="${CY + 15}" text-anchor="middle" class="donut-sub">${escapeAttr(centre.sub)}</text>` : ''}
  </svg>`;
}

function escapeAttr(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
