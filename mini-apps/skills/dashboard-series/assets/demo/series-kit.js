/* SeriesKit v1 — standalone count overlays. No fetching, provider or AWB dependency.
 * Attribution groups must be disjoint; the third group is unknown attribution.
 * Supplied totals represent distinct period counts, not necessarily daily sums.
 * bind delegates events only; the host owns selection and readout updates. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SeriesKit = api;
})(globalThis, function () {
  'use strict';
  const colors = ['#604bdc', '#0e9389', '#c17a22'];
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  const valueAt = (values, i) => finite(values?.[i]) ? values[i] : null;
  const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const format = (v, signed = false) => finite(v) ? (signed && v > 0 ? '+' : '') + v.toLocaleString('en-US', {maximumFractionDigits: 6}) : 'unavailable';
  const percent = (part, total, signed = false) => finite(part) && finite(total) && total !== 0 && finite(part / total * 100) ? (signed && part / total > 0 ? '+' : '') + (100 * part / total).toFixed(1) + '%' : 'unavailable';
  // Code-point-aware UTF-8 limits work in browsers without Buffer/TextEncoder.
  function clip(text, bytes) {
    let out = '', used = 0;
    for (const c of String(text)) {
      const p = c.codePointAt(0), size = p <= 127 ? 1 : p <= 2047 ? 2 : p <= 65535 ? 3 : 4;
      if (used + size > bytes) return out;
      out += c; used += size;
    }
    return out;
  }
  function model(input) {
    if (!input || !['measures','attribution','gap'].includes(input.mode)) throw new TypeError('Invalid series mode');
    if (!['line','area','bar','table'].includes(input.kind)) throw new TypeError('Invalid series kind');
    const count = input.names?.length;
    if (!Array.isArray(input.names) || (input.mode === 'gap' ? count !== 2 : input.mode === 'attribution' ? count !== 3 : count < 2 || count > 3)) throw new TypeError('Expected two gap sources, three attribution groups, or two to three measures');
    if (input.names.some(n => typeof n !== 'string' || !n.trim())) throw new TypeError('Series names must be nonempty strings');
    if (!Array.isArray(input.rows)) throw new TypeError('Rows must be an array');
    const expand = values => {
      const out = Array.from({length:count}, (_, j) => valueAt(values,j));
      if (input.mode === 'gap') out.push(out.every(finite) && finite(out[1] - out[0]) ? out[1] - out[0] : null);
      return out;
    };
    const rows = input.rows.map(row => {
      if (!row || typeof row.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.date) || !finite(Date.parse(row.date)) || new Date(row.date).toISOString().slice(0,10) !== row.date) throw new TypeError('Expected an exact valid YYYY-MM-DD date');
      if (!Array.isArray(row.values) || row.values.length !== count) throw new TypeError('Values must match input series count');
      return {date:row.date, values:expand(row.values)};
    });
    if (rows.some((row,i)=>i > 0 && row.date <= rows[i-1].date)) throw new TypeError('Dates must be unique and in increasing order');
    const incompletePeriod = input.mode === 'gap' && rows.some((row,i)=>i > 0 && Date.parse(row.date)-Date.parse(rows[i-1].date) !== 86400000);
    if (input.totals !== undefined && (!Array.isArray(input.totals) || input.totals.length !== count)) throw new TypeError('Totals must match input series count');
    const totals = input.totals !== undefined ? expand(input.totals) : expand(Array.from({length:count}, (_, j) => {
      if (!rows.length || incompletePeriod || rows.some(row => !finite(row.values[j]))) return null;
      const total = rows.reduce((sum,row) => sum + row.values[j],0);
      return finite(total) ? total : null;
    }));
    return {id:String(input.id ?? ''),title:String(input.title ?? ''),scope:String(input.scope ?? ''),unit:String(input.unit ?? 'count'),kind:input.kind,mode:input.mode,notice:String(input.notice ?? ''),names:input.mode === 'gap' ? [...input.names,'Gap'] : [...input.names],rows,totals};
  }
  const coverage = values => values.every(finite) ? percent(values[0]+values[1],values[0]+values[1]+values[2]) : 'unavailable';
  const withUnit = (m,v,signed) => finite(v) ? format(v,signed) + (m.unit ? ' ' + clip(m.unit,32) : '') : 'unavailable';
  function details(m, values) {
    const labels = m.names.map(n=>clip(n,80));
    const parts = labels.map((name,j) => name + ': ' + withUnit(m,valueAt(values,j),m.mode === 'gap' && j === 2));
    if (m.mode === 'attribution') parts.push('Attribution coverage: ' + coverage(values) + ' (' + labels[0] + ' + ' + labels[1] + ' / all three disjoint groups; ' + labels[2] + ' is unknown)');
    if (m.mode === 'gap') {
      const gap = valueAt(values,2);
      parts.push('Gap = ' + labels[1] + ' − ' + labels[0] + '; gap / ' + labels[1] + ': ' + percent(gap,valueAt(values,1),true));
      if (finite(gap)) parts.push(gap === 0 ? 'Sources equal' : labels[1] + (gap > 0 ? ' higher' : ' lower') + ' than ' + labels[0]);
    }
    return parts.join(' · ');
  }
  function describe(m,index) {
    const row = Number.isInteger(index) && index >= 0 ? m.rows[index] : null;
    return clip([clip(m.scope,100),row ? row.date : 'No observation available',details(m,row?.values || m.names.map(()=>null)),clip(m.title,100),clip(m.notice,120)].filter(Boolean).join(' · '),1024);
  }
  function summary(m) {
    return clip([clip(m.scope,100),clip(m.title,100),'Totals',details(m,m.totals),clip(m.notice,120)].filter(Boolean).join(' · '),900);
  }
  function plot(m, names) {
    const rows = m.rows || [];
    if (!rows.length) return '<div class="series-empty">No daily observations available.</div>';
    const available = rows.flatMap(r => names.map((_, j) => valueAt(r.values, j))).filter(finite);
    if (!available.length) return '<div class="series-empty">No daily values available<span>Missing data is not treated as zero.</span></div>';
    const W = 520, H = 230, L = 55, R = 508, T = 14, B = 197;
    const low = available.reduce((a,v)=>Math.min(a,v),0), high = available.reduce((a,v)=>Math.max(a,v),0);
    const span = high - low || 1, raw = span / 4, power = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map(v => v * power).find(v => v >= raw) || power * 10;
    const min = Math.floor(low / step) * step, max = Math.ceil((high || (low === 0 ? 1 : 0)) / step) * step;
    const top = max === min ? min + step : max;
    const dx = (R - L) / rows.length, x = i => L + dx * (i + .5), y = v => B - (v - min) / (top - min) * (B - T);
    const compact = v => { const a = Math.abs(v); return a >= 1e9 ? +(v / 1e9).toFixed(1) + 'b' : a >= 1e6 ? +(v / 1e6).toFixed(1) + 'm' : a >= 1e3 ? +(v / 1e3).toFixed(1) + 'k' : +v.toFixed(2); };
    const axes = [];
    for (let v = min, n = 0; v <= top + step / 100 && n < 12; v += step, n++) axes.push(`<g class="series-tick"><path d="M${L} ${y(v)}H${R}" class="${Math.abs(v) < step / 100 ? 'series-zero' : 'series-grid'}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${compact(v)}</text></g>`);
    const count = Math.min(4, rows.length);
    for (let k = 0; k < count; k++) {
      const i = Math.round(k * (rows.length - 1) / Math.max(1, count - 1));
      axes.push(`<text class="series-date" x="${count === 1 ? x(i) : k === 0 ? L : k === count - 1 ? R : x(i)}" y="${H - 9}" text-anchor="${count === 1 ? 'middle' : k === 0 ? 'start' : k === count - 1 ? 'end' : 'middle'}">${esc(rows[i].date)}</text>`);
    }
    const bars = m.kind === 'bar';
    const traces = names.map((name, j) => {
      const color = colors[j];
      if (bars) {
        const w = Math.min(28, dx * .8 / names.length);
        return rows.map((r, i) => { const v = valueAt(r.values, j); return v === null ? '' : `<rect class="series-bar" x="${x(i) + (j - names.length / 2) * w}" y="${Math.min(y(v), y(0))}" width="${Math.max(.4, w - Math.min(2, w * .12))}" height="${Math.max(1, Math.abs(y(v) - y(0)))}" rx="1.5" fill="${color}"/>`; }).join('');
      }
      // Each contiguous run is its own path: nulls and absent calendar days break it.
      const runs = []; let run = [];
      rows.forEach((r, i) => {
        const v = valueAt(r.values, j), jump = i > 0 && Date.parse(r.date) - Date.parse(rows[i - 1].date) > 86400000;
        if (v === null || jump) { if (run.length) runs.push(run); run = []; }
        if (v !== null) run.push([x(i), y(v)]);
      });
      if (run.length) runs.push(run);
      return runs.map(points => {
        const path = points.map((p, k) => (k ? 'L' : 'M') + p.join(' ')).join(' ');
        const area = m.kind === 'area' && points.length > 1 ? `<path d="${path} L${points[points.length - 1][0]} ${y(0)} L${points[0][0]} ${y(0)}Z" fill="${color}" fill-opacity=".09"/>` : '';
        return area + `<path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      }).join('');
    }).join('');
    const marks = rows.map((r, i) => {
      const label = esc(describe(m, i));
      const dots = bars ? '' : names.map((_, j) => { const v = valueAt(r.values, j); return v === null ? '' : `<circle cx="${x(i)}" cy="${y(v)}" r="${rows.length === 1 ? 4.5 : 2.7}" fill="${colors[j]}" stroke="white" stroke-width="1.3"/>`; }).join('');
      return `<g class="series-hit" role="button" tabindex="0" aria-label="${label}" data-series-index="${i}"><title>${label}</title><rect class="series-target" x="${L + dx * i}" y="${T - 5}" width="${dx}" height="${B - T + 10}" fill="transparent"/>${dots}</g>`;
    }).join('');
    const label = esc(clip(m.scope + ' · ' + m.title + ' · Daily ' + names.join(', ') + '. Shared count axis; missing observations are not connected.',1000));
    return `<svg class="series-plot" viewBox="0 0 ${W} ${H}" role="group" aria-label="${label}"><title>${label}</title>${axes.join('')}${traces}${marks}</svg>`;
  }

  function render(m) {
    const tiles = m.names.map((name,j) => `<div class="series-total series-color-${j}" data-awb="${esc(clip(m.title+' · '+m.scope+' · '+name+': '+withUnit(m,m.totals[j],m.mode==='gap'&&j===2),1000))}"><span class="series-name">${esc(name)}</span><strong>${esc(withUnit(m,m.totals[j],m.mode === 'gap' && j === 2))}</strong></div>`).join('');
    const stat = m.mode === 'attribution' ? 'Attribution coverage: ' + coverage(m.totals) + '. First two groups / all three disjoint groups; third group is unknown.' : m.mode === 'gap' ? 'Gap = ' + m.names[1] + ' − ' + m.names[0] + '; gap / ' + m.names[1] + ': ' + percent(m.totals[2],m.totals[1],true) : 'Independent measures · shared count axis · not summed';
    const table = () => `<div class="series-table"><table><caption>${esc(m.title)} · ${esc(m.scope)} · ${esc(m.unit)}. Missing values are unavailable, not zero.</caption><thead><tr><th scope="col">Date</th>${m.names.map(name=>`<th scope="col">${esc(name)}</th>`).join('')}</tr></thead><tbody>${m.rows.map((r,i)=>`<tr data-awb="${esc(describe(m,i))}"><th scope="row"><button type="button" data-series-index="${i}" aria-label="${esc(describe(m,i))}">${esc(r.date)}</button></th>${m.names.map((_,j)=>`<td>${esc(withUnit(m,r.values[j],m.mode === 'gap' && j === 2))}</td>`).join('')}</tr>`).join('')}</tbody></table>${m.rows.length ? '' : '<p>No daily observations available.</p>'}</div>`;
    return `<section class="series-kit" data-awb="${esc(summary(m))}" data-series-id="${esc(m.id)}" aria-label="${esc(m.title)}"><h3 class="series-title">${esc(m.title)}</h3><div class="series-context">${esc(m.scope)} · ${esc(m.unit)}</div><p class="series-summary">${esc(stat)}</p><div class="series-totals series-count-${m.names.length}">${tiles}</div>${m.kind === 'table' ? table() : plot(m,m.names)}${m.notice ? `<p class="series-notice" role="note">${esc(m.notice)}</p>` : ''}<p class="series-readout">Select a day for all series. Missing values are unavailable, not zero.</p></section>`;
  }
  function bind(root,getModel,onSelect) {
    const select = event => {
      if (event.type === 'keydown' && (event.repeat || !['Enter',' '].includes(event.key))) return;
      const target = event.target?.closest?.('[data-series-index]');
      if (!target || !root.contains(target)) return;
      const raw = target.dataset.seriesIndex;
      if (!/^\d+$/.test(raw)) return;
      const index = Number(raw), m = getModel();
      if (!m || !Number.isSafeInteger(index) || index >= m.rows.length) return;
      // Native buttons synthesize a click for these keys: prevent the duplicate.
      if (event.type === 'keydown') event.preventDefault();
      onSelect(index);
    };
    root.addEventListener('click',select);
    root.addEventListener('keydown',select);
    return () => {root.removeEventListener('click',select);root.removeEventListener('keydown',select);};
  }
  return Object.freeze({model,render,describe,summary,bind});
});
