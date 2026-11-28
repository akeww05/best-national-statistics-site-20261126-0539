// Charts — hand-drawn inline SVG, no libraries, no network.
// Every builder takes plain data and returns an SVG string.

const CHART = {
  teal: '#0e4f4a',
  tealLight: '#2e7d74',
  amber: '#c97b12',
  amberLight: '#f2b544',
  grey: '#b9b09a',
  grid: '#e5ddc8',
  ink: '#1d2b29',
  soft: '#43524f',
  bad: '#b3372e',
  good: '#1e7a4c',
};

function escText(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function niceTicks(min, max, count) {
  const span = max - min || 1;
  const step = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step)));
  const norm = step / mag;
  const nice = norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10;
  const stepNice = nice * mag;
  const ticks = [];
  for (let v = Math.ceil(min / stepNice) * stepNice; v <= max + 1e-9; v += stepNice) {
    ticks.push(Math.round(v * 100) / 100);
  }
  return ticks;
}

// Vertical bar chart. data: [{label, value}], valueLabel formats a value.
function barChart(data, opts) {
  const o = Object.assign({ width: 640, height: 300, color: CHART.teal, negativeColor: CHART.bad, format: (v) => String(v), yLabel: '' }, opts || {});
  const W = o.width, H = o.height, padL = 52, padR = 12, padT = 14, padB = 34;
  const vals = data.map((d) => d.value);
  const max = Math.max(0, ...vals);
  const min = Math.min(0, ...vals);
  const ticks = niceTicks(min, max, 4);
  const top = Math.max(max, ticks[ticks.length - 1] || max);
  const bot = Math.min(min, ticks[0] || min);
  const plotH = H - padT - padB;
  const plotW = W - padL - padR;
  const y = (v) => padT + ((top - v) / (top - bot || 1)) * plotH;
  const zeroY = y(0);
  const slot = plotW / data.length;
  const barW = Math.min(44, slot * 0.62);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart: ${escText(o.yLabel || 'values by year')}">`;
  ticks.forEach((t) => {
    s += `<line x1="${padL}" y1="${y(t)}" x2="${W - padR}" y2="${y(t)}" stroke="${CHART.grid}" stroke-width="1"/>`;
    s += `<text x="${padL - 6}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="${CHART.soft}">${escText(o.format(t))}</text>`;
  });
  s += `<line x1="${padL}" y1="${zeroY}" x2="${W - padR}" y2="${zeroY}" stroke="${CHART.ink}" stroke-width="1"/>`;
  data.forEach((d, i) => {
    const cx = padL + slot * i + slot / 2;
    const yTop = y(Math.max(d.value, 0));
    const yBot = y(Math.min(d.value, 0));
    const col = d.value < 0 ? o.negativeColor : (d.color || o.color);
    s += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, yBot - yTop).toFixed(1)}" rx="2" fill="${col}"><title>${escText(d.label)}: ${escText(o.format(d.value))}</title></rect>`;
    s += `<text x="${cx.toFixed(1)}" y="${(yTop - 5).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="${CHART.ink}">${escText(o.format(d.value))}</text>`;
    s += `<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="11" fill="${CHART.soft}">${escText(d.label)}</text>`;
  });
  s += '</svg>';
  return s;
}

// Line chart with dots. data: [{label, value}].
function lineChart(data, opts) {
  const o = Object.assign({ width: 640, height: 300, color: CHART.teal, format: (v) => String(v), yLabel: '' }, opts || {});
  const W = o.width, H = o.height, padL = 52, padR = 16, padT = 16, padB = 34;
  const vals = data.map((d) => d.value);
  const max = Math.max(...vals), min = Math.min(...vals);
  const pad = (max - min) * 0.15 || 1;
  const top = max + pad, bot = min - pad;
  const ticks = niceTicks(bot, top, 4);
  const plotH = H - padT - padB, plotW = W - padL - padR;
  const y = (v) => padT + ((top - v) / (top - bot)) * plotH;
  const x = (i) => padL + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart: ${escText(o.yLabel || 'trend')}">`;
  ticks.forEach((t) => {
    s += `<line x1="${padL}" y1="${y(t)}" x2="${W - padR}" y2="${y(t)}" stroke="${CHART.grid}" stroke-width="1"/>`;
    s += `<text x="${padL - 6}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="${CHART.soft}">${escText(o.format(t))}</text>`;
  });
  const pts = data.map((d, i) => `${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ');
  s += `<polyline points="${pts}" fill="none" stroke="${o.color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  data.forEach((d, i) => {
    s += `<circle cx="${x(i).toFixed(1)}" cy="${y(d.value).toFixed(1)}" r="4" fill="#fff" stroke="${o.color}" stroke-width="2"><title>${escText(d.label)}: ${escText(o.format(d.value))}</title></circle>`;
    // A value label sitting on a gridline tick label is unreadable, so
    // skip the label when the point is within 10px of a tick line.
    const nearTick = ticks.some((t) => Math.abs(y(t) - y(d.value)) < 10);
    if (!nearTick) s += `<text x="${x(i).toFixed(1)}" y="${(y(d.value) - 10).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="${CHART.ink}">${escText(o.format(d.value))}</text>`;
    s += `<text x="${x(i).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="11" fill="${CHART.soft}">${escText(d.label)}</text>`;
  });
  s += '</svg>';
  return s;
}

// Horizontal bar chart for ranked lists. data: [{label, value}].
function hbarChart(data, opts) {
  const o = Object.assign({ width: 640, rowH: 30, color: CHART.teal, format: (v) => String(v), maxValue: null }, opts || {});
  const max = o.maxValue || Math.max(...data.map((d) => d.value));
  const W = o.width, labelW = 190, valW = 56;
  const H = data.length * o.rowH + 8;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Horizontal bar chart">`;
  data.forEach((d, i) => {
    const y = 8 + i * o.rowH;
    const barMax = W - labelW - valW - 8;
    const w = Math.max(2, (d.value / max) * barMax);
    // Long names (e.g. "Agriculture, forestry & fishing") would run under
    // the bars on a phone-width chart, so shorten them with an ellipsis.
    const label = d.label.length > 32 ? d.label.slice(0, 31) + '…' : d.label;
    s += `<text x="0" y="${y + 15}" font-size="12" fill="${CHART.ink}"><title>${escText(d.label)}</title>${escText(label)}</text>`;
    s += `<rect x="${labelW}" y="${y + 4}" width="${w.toFixed(1)}" height="16" rx="3" fill="${d.color || o.color}"><title>${escText(d.label)}: ${escText(o.format(d.value))}</title></rect>`;
    s += `<text x="${labelW + w + 6}" y="${y + 17}" font-size="12" font-weight="700" fill="${CHART.ink}">${escText(o.format(d.value))}</text>`;
  });
  s += '</svg>';
  return s;
}

// Donut chart. data: [{label, value, color}].
function donutChart(data, opts) {
  const o = Object.assign({ size: 260, thickness: 46, format: (v) => String(v) }, opts || {});
  const total = data.reduce((a, d) => a + d.value, 0);
  const cx = o.size / 2, cy = o.size / 2, r = cx - 6, inner = r - o.thickness;
  let s = `<svg viewBox="0 0 ${o.size} ${o.size}" role="img" aria-label="Donut chart">`;
  let angle = -Math.PI / 2;
  data.forEach((d) => {
    const frac = d.value / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1), yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0), yi0 = cy + inner * Math.sin(a0);
    s += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${d.color}"><title>${escText(d.label)}: ${escText(o.format(d.value))}</title></path>`;
    angle = a1;
  });
  s += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="24" font-weight="700" fill="${CHART.ink}">${escText(o.format(total))}</text>`;
  s += `<text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" fill="${CHART.soft}">total</text>`;
  s += '</svg>';
  return s;
}

// Grouped bars: two series side by side. data: [{label, a, b}].
function groupedBarChart(data, opts) {
  const o = Object.assign({ width: 640, height: 300, colorA: CHART.teal, colorB: CHART.amber, format: (v) => String(v), labelA: 'A', labelB: 'B' }, opts || {});
  const W = o.width, H = o.height, padL = 52, padR = 12, padT = 14, padB = 34;
  const max = Math.max(0, ...data.flatMap((d) => [d.a, d.b]));
  const ticks = niceTicks(0, max, 4);
  const top = Math.max(max, ticks[ticks.length - 1] || max);
  const plotH = H - padT - padB, plotW = W - padL - padR;
  const y = (v) => padT + ((top - v) / (top || 1)) * plotH;
  const slot = plotW / data.length;
  const barW = Math.min(26, slot * 0.34);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grouped bar chart: ${escText(o.labelA)} vs ${escText(o.labelB)}">`;
  ticks.forEach((t) => {
    s += `<line x1="${padL}" y1="${y(t)}" x2="${W - padR}" y2="${y(t)}" stroke="${CHART.grid}" stroke-width="1"/>`;
    s += `<text x="${padL - 6}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="${CHART.soft}">${escText(o.format(t))}</text>`;
  });
  data.forEach((d, i) => {
    const cx = padL + slot * i + slot / 2;
    const aH = y(0) - y(d.a), bH = y(0) - y(d.b);
    s += `<rect x="${(cx - barW - 2).toFixed(1)}" y="${y(d.a).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, aH).toFixed(1)}" rx="2" fill="${o.colorA}"><title>${escText(d.label)} ${escText(o.labelA)}: ${escText(o.format(d.a))}</title></rect>`;
    s += `<rect x="${(cx + 2).toFixed(1)}" y="${y(d.b).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, bH).toFixed(1)}" rx="2" fill="${o.colorB}"><title>${escText(d.label)} ${escText(o.labelB)}: ${escText(o.format(d.b))}</title></rect>`;
    s += `<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="11" fill="${CHART.soft}">${escText(d.label)}</text>`;
  });
  s += '</svg>';
  return s;
}
