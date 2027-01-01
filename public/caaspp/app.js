{
// ---------- helpers ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const f0 = d3.format('.0f'), f1 = d3.format('.1f'), fc = d3.format(',');
const STATE = '00000000000000';
const TESTS = {'1': 'ELA', '2': 'math'};
const SLOTS = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)'];
const PAIRS = {
  econ: {a: '31', b: '111', label: 'Income', names: ['Economically disadvantaged', 'Not economically disadvantaged']},
  el: {a: '160', b: '180', label: 'English learners', names: ['English learners', 'English only']},
  swd: {a: '128', b: '99', label: 'Disability', names: ['Students with disabilities', 'No reported disability']},
  gender: {a: '4', b: '3', label: 'Gender', names: ['Female', 'Male']},
};
const store = {
  get(k, d) { try { const v = localStorage.getItem('caaspp:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('caaspp:' + k, JSON.stringify(v)); } catch (e) {} },
};

const S = {meta: null, ents: [], by: new Map(), latest: [], shards: new Map(), rec: new Map(),
  sel: store.get('sel', null), test: store.get('test', '1'), group: store.get('group', '1'),
  cmp: store.get('cmp', []), pair: store.get('pair', 'econ'), year: null, view: 'trend', onlyCounty: false};

// ---------- data ----------
const getJSON = p => fetch(p).then(r => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); });
function shardOf(cds) { const e = S.by.get(cds); return e ? e[5] : null; }
async function load(cds) {
  if (!cds || S.rec.has(cds)) return;
  const k = shardOf(cds); if (k == null) return;
  if (!S.shards.has(k)) S.shards.set(k, getJSON(`data/shards/${k}.json`));
  const sh = await S.shards.get(k);
  for (const [c, r] of Object.entries(sh)) if (!S.rec.has(c)) S.rec.set(c, r);
}
const R = cds => S.rec.get(cds) || {};
const rows = (cds, t, g) => (R(cds)[t] || {})[g] || [];
const at = (rs, y) => rs.find(r => r[0] === y);
const name = cds => (S.by.get(cds) || [])[2] || '';
function parents(cds) {
  const e = S.by.get(cds); if (!e) return [];
  const county = e[3] + '000000000000', out = [];
  if (e[1] === 'S' && e[4]) out.push(e[4]);
  if (e[1] === 'S' || e[1] === 'D') out.push(county);
  if (e[1] !== 'T') out.push(STATE);
  return out.filter(c => S.by.has(c));
}
function where(cds) {
  const e = S.by.get(cds); if (!e) return '';
  const county = name(e[3] + '000000000000');
  if (e[1] === 'S') return [name(e[4]), county].filter(Boolean).join(' · ');
  if (e[1] === 'D') return county;
  if (e[1] === 'C') return 'County';
  return 'Statewide';
}
const groupName = g => ((S.meta.groups.find(x => String(x[0]) === String(g)) || [])[1] || '');
// how a group reads inside a sentence, "for ___"
const PHRASE = {31: 'economically disadvantaged students', 111: 'students who are not economically disadvantaged', 160: 'English learners',
  8: 'reclassified English learners', 180: 'English-only students', 128: 'students with disabilities', 99: 'students with no reported disability',
  4: 'female students', 3: 'male students', 52: 'homeless students', 28: 'migrant students', 144: 'students of two or more races'};
const groupPhrase = g => PHRASE[g] || (groupName(g) + ' students');
const signed = (v, digits = 0) => { const r = +v.toFixed(digits); return r === 0 ? '0' : (r > 0 ? '+' : '−') + Math.abs(r).toFixed(digits); };

// ---------- chart utilities ----------
function frame(id, h) {
  const box = $(id), svg = d3.select(box.querySelector('svg')), W = box.clientWidth;
  svg.attr('viewBox', `0 0 ${W} ${h}`).attr('height', h).selectAll('*').remove();
  return {box, svg, W, H: h, tip: box.querySelector('.tip')};
}
function showTip(f, html, x, y) {
  const t = f.tip; t.innerHTML = html; t.style.display = 'block';
  const w = t.offsetWidth, h = t.offsetHeight;
  let left = x + 14; if (left + w > f.W) left = x - w - 14; if (left < 0) left = 0;
  t.style.left = left + 'px'; t.style.top = Math.max(0, y - h / 2) + 'px';
}
const hideTip = f => { f.tip.style.display = 'none'; };
function yAxis(g, y, x0, x1) {
  for (const v of [0, 25, 50, 75, 100]) {
    g.append('line').attr('x1', x0).attr('x2', x1).attr('y1', y(v)).attr('y2', y(v)).style('stroke', v ? 'var(--grid)' : 'var(--axis)');
    g.append('text').attr('x', x0 - 8).attr('y', y(v)).attr('dy', '0.32em').attr('text-anchor', 'end').text(v + '%');
  }
}
function yearAxis(g, x, years, yb, narrow) {
  const ys = narrow ? years.filter((d, i) => i % 2 === 0 || d === years[years.length - 1]) : years;
  for (const yr of ys) g.append('text').attr('x', x(yr)).attr('y', yb + 18).attr('text-anchor', 'middle').text(narrow ? "'" + String(yr).slice(2) : yr);
}
function gapBand(g, x, y, years) {
  if (!years.includes(2019) || years.includes(2020)) return;
  g.append('rect').attr('x', x(2019.62)).attr('width', x(2020.38) - x(2019.62)).attr('y', y(100)).attr('height', y(0) - y(100)).style('fill', 'var(--plane)');
  g.append('text').attr('x', x(2020)).attr('y', y(100) + 12).attr('text-anchor', 'middle').style('font-size', '11px').text('no test');
}
// add a null at each missing year so lines break across 2020
function withGaps(rs, years) {
  const m = new Map(rs.map(r => [r[0], r[1]]));
  const all = d3.range(years[0], years[years.length - 1] + 1);
  return all.map(yr => ({y: yr, v: m.has(yr) ? m.get(yr) : null}));
}
function endLabels(g, items, x0, minGap, top, bottom) {
  items = items.filter(d => d.v != null).sort((a, b) => a.py - b.py);
  for (let i = 1; i < items.length; i++) if (items[i].py - items[i - 1].py < minGap) items[i].py = items[i - 1].py + minGap;
  const over = items.length ? items[items.length - 1].py - bottom : 0;
  if (over > 0) items.forEach(d => d.py -= over);
  for (const d of items) {
    const t = g.append('text').attr('class', 'lab').attr('x', x0).attr('y', Math.max(top, d.py)).attr('dy', '0.32em');
    t.append('tspan').style('fill', 'var(--ink)').style('font-weight', 600).text(f0(d.v) + '% ');
    t.append('tspan').text(d.label);
  }
}
function trimText(s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; }

// Generic multi-line chart: series [{label, color, dash, width, rs}]
function lineChart(id, series, opts = {}) {
  const narrow = $(id).clientWidth < 560;
  const f = frame(id, opts.h || (narrow ? 280 : 340));
  const years = S.meta.years;
  const M = {t: 14, r: narrow ? 14 : (opts.right || 215), b: 30, l: 44};
  const x = d3.scaleLinear().domain([years[0], years[years.length - 1]]).range([M.l, f.W - M.r]);
  const y = d3.scaleLinear().domain([0, 100]).range([f.H - M.b, M.t]);
  const g = f.svg.append('g');
  yAxis(g, y, M.l, f.W - M.r); yearAxis(g, x, years, f.H - M.b, narrow); gapBand(g, x, y, years);
  if (opts.under) opts.under(g, x, y);
  const line = d3.line().defined(d => d.v != null).x(d => x(d.y)).y(d => y(d.v));
  const live = series.filter(s => s.rs.length);
  if (!live.length) {
    g.append('text').attr('x', (M.l + f.W - M.r) / 2).attr('y', y(50)).attr('text-anchor', 'middle').style('font-size', '15px').text('No reported results for this selection');
  }
  for (const s of [...live].reverse()) {
    const pts = withGaps(s.rs, years);
    g.append('path').attr('d', line(pts)).style('fill', 'none').style('stroke', s.color).style('stroke-width', s.width || 2)
      .style('stroke-dasharray', s.dash ? '5 4' : null).style('stroke-linejoin', 'round').style('stroke-linecap', 'round');
    // dots for isolated points (a year with no neighbor) so they stay visible
    g.selectAll(null).data(pts.filter((d, i) => d.v != null && (pts[i - 1]?.v == null) && (pts[i + 1]?.v == null))).join('circle')
      .attr('cx', d => x(d.y)).attr('cy', d => y(d.v)).attr('r', 4).style('fill', s.color);
  }
  if (!narrow) {
    endLabels(g, live.map(s => { const last = s.rs[s.rs.length - 1]; return {v: last[1], py: y(last[1]), label: trimText(s.label, opts.trim || 23)}; }), f.W - M.r + 10, 16, M.t, f.H - M.b);
  }
  // crosshair
  const cross = g.append('line').attr('y1', M.t).attr('y2', f.H - M.b).style('stroke', 'var(--axis)').style('display', 'none');
  const dots = g.append('g');
  g.append('rect').attr('x', M.l).attr('width', f.W - M.l - M.r).attr('y', M.t).attr('height', f.H - M.t - M.b).style('fill', 'transparent')
    .on('pointermove', ev => {
      const [px, py] = d3.pointer(ev, f.box);
      const yr = years.reduce((a, b) => Math.abs(x(b) - px) < Math.abs(x(a) - px) ? b : a);
      cross.attr('x1', x(yr)).attr('x2', x(yr)).style('display', null);
      dots.selectAll('*').remove();
      let html = `<div class="h">${yr}</div>`;
      for (const s of live) {
        const r = at(s.rs, yr);
        if (r) dots.append('circle').attr('cx', x(yr)).attr('cy', y(r[1])).attr('r', 4.5).style('fill', s.color).style('stroke', 'var(--bg)').style('stroke-width', 2);
        html += `<div class="r"><span><i style="background:${s.color}"></i>${esc(trimText(s.label, 30))}</span><b>${r && r[1] != null ? f1(r[1]) + '%' : '–'}</b></div>`;
      }
      if (opts.tipExtra) html += opts.tipExtra(yr);
      showTip(f, html, x(yr), py);
    })
    .on('pointerleave', () => { cross.style('display', 'none'); dots.selectAll('*').remove(); hideTip(f); });
  return {f, x, y};
}
function legend(id, series) {
  $(id).innerHTML = series.map(s => `<span><i class="${s.dash ? 'dash' : ''}" style="background:${s.color}"></i>${esc(s.label)}</span>`).join('');
}

// ---------- hero ----------
function hero() {
  const cds = S.sel, t = S.test, g = ['trend', 'compare'].includes(S.view) ? S.group : '1';
  const rs = rows(cds, t, g), last = rs[rs.length - 1];
  const gtxt = g === '1' ? '' : ' for ' + groupPhrase(g);
  $('subline').textContent = where(cds) + (last && last[2] ? ` · ${fc(last[2])} students tested in ${last[0]}` : '');
  if (!last) {
    $('headline').textContent = `${name(cds)}: no reported ${TESTS[t]} results${gtxt}`;
    $('figs').innerHTML = ''; return;
  }
  const prev = rs[rs.length - 2];
  const ch = prev ? last[1] - prev[1] : null;
  const dir = ch == null ? '' : Math.abs(ch) < 0.5 ? `, about the same as ${prev[0]}` : `, ${ch > 0 ? 'up' : 'down'} ${f0(Math.abs(ch))} ${Math.abs(ch) >= 1.5 ? 'points' : 'point'} from ${prev[0]}`;
  $('headline').textContent = `${name(cds)}: ${f0(last[1])}% met or exceeded the ${TESTS[t]} standard${gtxt} in ${last[0]}${dir}`;
  const st = at(rows(STATE, t, g), last[0]);
  const pre = at(rs, 2019);
  const figs = [[f0(last[1]) + '%', `met or exceeded, ${last[0]}`]];
  if (st && cds !== STATE) figs.push([signed(last[1] - st[1]), `points vs. state (${f0(st[1])}%)`]);
  if (pre && last[0] !== 2019) figs.push([signed(last[1] - pre[1]), 'points since 2019']);
  $('figs').innerHTML = figs.map(([b, s]) => `<div class="fig"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
}

// ---------- view: over time ----------
function drawTrend() {
  const cds = S.sel, t = S.test, g = S.group;
  const chain = [cds, ...parents(cds)];
  const series = chain.map((c, i) => ({label: name(c), color: c === STATE ? 'var(--ref)' : SLOTS[i], dash: c === STATE, width: i === 0 ? 3 : 2, rs: rows(c, t, g)}));
  legend('trendLegend', series);
  $('trendNote').textContent = `${TESTS[t] === 'ELA' ? 'English language arts' : 'Math'}, ${groupName(g).toLowerCase()}, all tested grades.`;
  lineChart('trendChart', series, {tipExtra: yr => { const r = at(series[0].rs, yr); return r && r[2] ? `<div class="r"><span>Tested</span><b>${fc(r[2])}</b></div>` : ''; }});
  // table
  const years = S.meta.years;
  $('trendTable').innerHTML = `<table><thead><tr><th>Year</th>${series.map(s => `<th>${esc(trimText(s.label, 22))}</th>`).join('')}</tr></thead><tbody>${
    years.map(yr => `<tr><td>${yr}</td>${series.map(s => { const r = at(s.rs, yr); return `<td>${r && r[1] != null ? f1(r[1]) + '%' : '–'}</td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
  drawLevels(series[0].rs);
  drawGrades();
}
function drawLevels(rs) {
  rs = rs.filter(r => r[1] != null && r[4] != null && r[5] != null);
  const narrow = $('levelChart').clientWidth < 560, rh = 28;
  const f = frame('levelChart', Math.max(60, rs.length * rh + 30));
  if (!rs.length) { f.svg.append('text').attr('x', 10).attr('y', 30).text('No achievement level data for this selection'); return; }
  const M = {l: narrow ? 40 : 96, r: narrow ? 16 : 44, t: 6};
  const x = d3.scaleLinear().domain([-100, 100]).range([M.l, f.W - M.r]);
  const g = f.svg.append('g');
  const parts = r => { const ma = r[1], ex = r[4], near = r[5]; return [
    {k: 'Not met', v: Math.max(0, 100 - ma - near), x0: -(100 - ma), x1: -near, c: 'var(--not)'},
    {k: 'Nearly met', v: near, x0: -near, x1: 0, c: 'var(--near)'},
    {k: 'Met', v: Math.max(0, ma - ex), x0: 0, x1: ma - ex, c: 'var(--met)'},
    {k: 'Exceeded', v: ex, x0: ma - ex, x1: ma, c: 'var(--ex)'}]; };
  rs.forEach((r, i) => {
    const yy = M.t + i * rh;
    if (!narrow) {
      g.append('text').attr('x', x(r[1]) + 6).attr('y', yy + rh / 2 - 2).attr('dy', '0.32em').style('fill', 'var(--ink)').text(f0(r[1]) + '%');
      g.append('text').attr('x', x(-(100 - r[1])) - 6).attr('y', yy + rh / 2 - 2).attr('dy', '0.32em').attr('text-anchor', 'end').text(f0(100 - r[1]) + '%');
    }
    g.append('text').attr('x', M.l - 8).attr('y', yy + rh / 2 - 2).attr('dy', '0.32em').attr('text-anchor', 'end').text(r[0]);
    for (const p of parts(r)) {
      const a = Math.min(x(p.x0), x(p.x1)), w = Math.max(0, Math.abs(x(p.x1) - x(p.x0)) - 2);
      g.append('rect').attr('x', a + 1).attr('y', yy + 3).attr('width', w).attr('height', rh - 10).attr('rx', 3).style('fill', p.c)
        .on('pointermove', ev => { const [px, py] = d3.pointer(ev, f.box); showTip(f, `<div class="h">${r[0]}</div><div class="r"><span>${p.k}</span><b>${f1(p.v)}%</b></div><div class="r"><span>Met or exceeded</span><b>${f1(r[1])}%</b></div>`, px, py); })
        .on('pointerleave', () => hideTip(f));
    }
  });
  g.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', 0).attr('y2', rs.length * rh + 4).style('stroke', 'var(--ink)').style('stroke-width', 1.5);
  const by = rs.length * rh + 22;
  g.append('text').attr('x', x(-50)).attr('y', by).attr('text-anchor', 'middle').text('← below the standard');
  g.append('text').attr('x', x(50)).attr('y', by).attr('text-anchor', 'middle').text('met or exceeded →');
}
function drawGrades() {
  const cds = S.sel, t = S.test, gg = (R(cds).g || {})[t] || {}, sg = (R(STATE).g || {})[t] || {};
  const grades = Object.keys(gg).sort((a, b) => a - b);
  const box = $('gradeGrid');
  if (!grades.length) { box.innerHTML = '<p class="empty">No grade-level results for this selection.</p>'; return; }
  box.innerHTML = grades.map(gr => { const rs = gg[gr], l = rs[rs.length - 1]; return `<div class="mini"><h3>Grade ${esc(gr === '11' ? '11' : gr)} <span style="color:var(--ink2);font-weight:400">· ${l ? f0(l[1]) + '% in ' + l[0] : '–'}</span></h3><div class="chart" id="gr-${esc(gr)}"><svg></svg><div class="tip"></div></div></div>`; }).join('');
  for (const gr of grades) {
    const f = frame('gr-' + gr, 120), years = S.meta.years;
    const x = d3.scaleLinear().domain([years[0], years[years.length - 1]]).range([28, f.W - 8]);
    const y = d3.scaleLinear().domain([0, 100]).range([100, 8]);
    const g = f.svg.append('g');
    for (const v of [0, 50, 100]) { g.append('line').attr('x1', 28).attr('x2', f.W - 8).attr('y1', y(v)).attr('y2', y(v)).style('stroke', v ? 'var(--grid)' : 'var(--axis)'); g.append('text').attr('x', 22).attr('y', y(v)).attr('dy', '0.32em').attr('text-anchor', 'end').style('font-size', '11px').text(v); }
    g.append('text').attr('x', 28).attr('y', 116).style('font-size', '11px').text(years[0]);
    g.append('text').attr('x', f.W - 8).attr('y', 116).attr('text-anchor', 'end').style('font-size', '11px').text(years[years.length - 1]);
    const line = d3.line().defined(d => d.v != null).x(d => x(d.y)).y(d => y(d.v));
    g.append('path').attr('d', line(withGaps(sg[gr] || [], years))).style('fill', 'none').style('stroke', 'var(--ref)').style('stroke-width', 1.5).style('stroke-dasharray', '4 3');
    g.append('path').attr('d', line(withGaps(gg[gr], years))).style('fill', 'none').style('stroke', 'var(--s1)').style('stroke-width', 2.5).style('stroke-linejoin', 'round');
    const cross = g.append('circle').attr('r', 4).style('fill', 'var(--s1)').style('display', 'none');
    g.append('rect').attr('x', 28).attr('width', f.W - 36).attr('y', 0).attr('height', 104).style('fill', 'transparent')
      .on('pointermove', ev => {
        const [px, py] = d3.pointer(ev, f.box);
        const yr = years.reduce((a, b) => Math.abs(x(b) - px) < Math.abs(x(a) - px) ? b : a);
        const r = at(gg[gr], yr), s = at(sg[gr] || [], yr);
        if (r) cross.attr('cx', x(yr)).attr('cy', y(r[1])).style('display', null); else cross.style('display', 'none');
        showTip(f, `<div class="h">Grade ${esc(gr)}, ${yr}</div><div class="r"><span>${esc(trimText(name(cds), 22))}</span><b>${r ? f1(r[1]) + '%' : '–'}</b></div><div class="r"><span>State</span><b>${s ? f1(s[1]) + '%' : '–'}</b></div>`, px, py);
      })
      .on('pointerleave', () => { cross.style('display', 'none'); hideTip(f); });
  }
}

// ---------- view: student groups ----------
function drawGroups() {
  const cds = S.sel, t = S.test, yr = +S.year;
  $('groupsTitle').textContent = `Student groups, ${TESTS[t] === 'ELA' ? 'ELA' : 'math'} ${yr}`;
  $('gLegendName').textContent = name(cds);
  const narrow = $('dotChart').clientWidth < 560;
  const list = [];
  let cat = null;
  for (const [gid, label, c] of S.meta.groups) {
    if (c !== cat) { list.push({head: c === 'All' ? null : c}); cat = c; }
    list.push({gid: String(gid), label, r: at(rows(cds, t, String(gid)), yr), s: at(rows(STATE, t, String(gid)), yr)});
  }
  const items = list.filter(d => d.gid || d.head);
  const rh = 28, hh = 30;
  const top = 20, H = items.reduce((a, d) => a + (d.gid ? rh : hh), 0) + 34 + top;
  const f = frame('dotChart', H);
  const M = {l: narrow ? 150 : 270, r: narrow ? 14 : 80};
  const x = d3.scaleLinear().domain([0, 100]).range([M.l, f.W - M.r]);
  const g = f.svg.append('g');
  const all = list.find(d => d.gid === '1');
  for (const v of [0, 25, 50, 75, 100]) {
    g.append('line').attr('x1', x(v)).attr('x2', x(v)).attr('y1', top).attr('y2', H - 30).style('stroke', 'var(--grid)');
    g.append('text').attr('x', x(v)).attr('y', H - 12).attr('text-anchor', 'middle').text(v + '%');
  }
  if (all && all.r && all.r[1] != null) {
    g.append('line').attr('x1', x(all.r[1])).attr('x2', x(all.r[1])).attr('y1', top).attr('y2', H - 30).style('stroke', 'var(--s1)').style('stroke-dasharray', '3 3').style('opacity', .7);
  }
  if (!narrow) g.append('text').attr('x', f.W - M.r + 10).attr('y', 10).text('Tested');
  let yy = top;
  for (const d of items) {
    if (!d.gid) { yy += hh; g.append('text').attr('x', 0).attr('y', yy - 8).style('fill', 'var(--ink)').style('font-weight', 600).style('font-size', '13px').text(d.head); continue; }
    const cy = yy + rh / 2;
    g.append('text').attr('x', 0).attr('y', cy).attr('dy', '0.32em').style('fill', 'var(--ink)').style('font-size', '13px').text(trimText(d.label, narrow ? 20 : 38));
    const v = d.r && d.r[1] != null ? d.r[1] : null, sv = d.s && d.s[1] != null ? d.s[1] : null;
    if (v != null && sv != null) g.append('line').attr('x1', x(v)).attr('x2', x(sv)).attr('y1', cy).attr('y2', cy).style('stroke', 'var(--axis)').style('stroke-width', 2);
    if (sv != null) g.append('circle').attr('cx', x(sv)).attr('cy', cy).attr('r', 6).style('fill', 'var(--bg)').style('stroke', 'var(--ref)').style('stroke-width', 2);
    if (v != null) g.append('circle').attr('cx', x(v)).attr('cy', cy).attr('r', 7).style('fill', 'var(--s1)').style('stroke', 'var(--bg)').style('stroke-width', 2);
    else g.append('text').attr('x', x(0) + 4).attr('y', cy).attr('dy', '0.32em').style('font-style', 'italic').text(d.r ? 'fewer than 11 tested' : 'not reported');
    if (!narrow && d.r && d.r[2] != null) g.append('text').attr('x', f.W - M.r + 10).attr('y', cy).attr('dy', '0.32em').text(fc(d.r[2]));
    g.append('rect').attr('x', 0).attr('y', yy).attr('width', f.W).attr('height', rh).style('fill', 'transparent')
      .on('pointermove', ev => {
        const [px, py] = d3.pointer(ev, f.box);
        const diff = v != null && sv != null ? v - sv : null;
        showTip(f, `<div class="h">${esc(d.label)}</div><div class="r"><span>${esc(trimText(name(cds), 24))}</span><b>${v != null ? f1(v) + '%' : '–'}</b></div><div class="r"><span>Statewide</span><b>${sv != null ? f1(sv) + '%' : '–'}</b></div>${diff != null ? `<div class="r"><span>Difference</span><b>${diff > 0 ? '+' : ''}${f1(diff)}</b></div>` : ''}${d.r && d.r[2] != null ? `<div class="r"><span>Tested</span><b>${fc(d.r[2])}</b></div>` : ''}`, Math.min(px, f.W - 40), py);
      })
      .on('pointerleave', () => hideTip(f));
    yy += rh;
  }
  drawGap();
}
function drawGap() {
  const p = PAIRS[S.pair], cds = S.sel, t = S.test;
  $('pairSeg').innerHTML = Object.entries(PAIRS).map(([k, v]) => `<button data-p="${k}" aria-pressed="${k === S.pair}">${esc(v.label)}</button>`).join('');
  const A = rows(cds, t, p.a), B = rows(cds, t, p.b);
  const series = [{label: p.names[0], color: 'var(--s1)', width: 2.5, rs: A}, {label: p.names[1], color: 'var(--s2)', width: 2.5, rs: B}];
  legend('gapLegend', series);
  const years = S.meta.years;
  lineChart('gapChart', series, {right: 230, under: (g, x, y) => {
    const ma = new Map(A.map(r => [r[0], r[1]])), mb = new Map(B.map(r => [r[0], r[1]]));
    const pts = d3.range(years[0], years[years.length - 1] + 1).map(yr => ({y: yr, a: ma.get(yr), b: mb.get(yr)}));
    const area = d3.area().defined(d => d.a != null && d.b != null).x(d => x(d.y)).y0(d => y(d.a)).y1(d => y(d.b));
    g.append('path').attr('d', area(pts)).style('fill', 'var(--ink2)').style('opacity', .13);
    const both = pts.filter(d => d.a != null && d.b != null), l = both[both.length - 1];
    if (l) {
      const gap = Math.abs(l.b - l.a), mid = (l.a + l.b) / 2;
      g.append('text').attr('x', x(l.y) - 8).attr('y', y(mid)).attr('dy', '0.32em').attr('text-anchor', 'end').style('fill', 'var(--ink)').style('font-weight', 600).text(`${f0(gap)}-point gap`);
    }
  }, tipExtra: yr => { const a = at(A, yr), b = at(B, yr); return a && b && a[1] != null && b[1] != null ? `<div class="r"><span>Gap</span><b>${f1(Math.abs(b[1] - a[1]))} points</b></div>` : ''; }});
}

// ---------- view: compare ----------
function defaultCompare() {
  const e = S.by.get(S.sel); if (!e) return [];
  const sibs = S.ents.filter(x => x[1] === e[1] && x[0] !== e[0] && (e[1] === 'S' ? x[4] === e[4] : x[3] === e[3])).slice(0, 2);
  return [e[0], ...sibs.map(x => x[0])].map((cds, i) => ({cds, slot: i}));
}
function addCompare(cds) {
  if (S.cmp.some(c => c.cds === cds)) return;
  if (S.cmp.length >= 5) S.cmp.shift();
  const used = new Set(S.cmp.map(c => c.slot));
  S.cmp.push({cds, slot: [0, 1, 2, 3, 4].find(i => !used.has(i))});
  store.set('cmp', S.cmp);
}
function drawCompare() {
  const t = S.test, g = S.group;
  $('chips').innerHTML = S.cmp.map(c => `<span class="chip"><i style="background:${SLOTS[c.slot]}"></i>${esc(name(c.cds))}<button data-rm="${esc(c.cds)}" aria-label="Remove ${esc(name(c.cds))}">✕</button></span>`).join('') || '<span class="empty" style="padding:0">Search above to add a school.</span>';
  const series = S.cmp.map(c => ({label: name(c.cds), color: SLOTS[c.slot], width: 2.5, rs: rows(c.cds, t, g)}));
  series.push({label: name(STATE), color: 'var(--ref)', dash: true, rs: rows(STATE, t, g)});
  lineChart('cmpChart', series);
  const ly = S.meta.latestYear;
  const chg = (rs, y0) => { const a = at(rs, ly), b = at(rs, y0); return a && b && a[1] != null && b[1] != null ? a[1] - b[1] : null; };
  const sg = v => v == null ? '–' : signed(v, 1);
  $('cmpTable').innerHTML = `<table><thead><tr><th>${esc(TESTS[t] === 'ELA' ? 'ELA' : 'Math')}, ${esc(groupName(g).toLowerCase())}</th><th>${ly}</th><th>vs. ${ly - 1}</th><th>vs. 2019</th><th>Tested</th></tr></thead><tbody>${
    series.map(s => { const a = at(s.rs, ly); return `<tr><td><i style="display:inline-block;width:12px;height:3px;border-radius:2px;margin-right:8px;vertical-align:middle;background:${s.color}"></i>${esc(s.label)}</td><td>${a && a[1] != null ? f1(a[1]) + '%' : '–'}</td><td>${sg(chg(s.rs, ly - 1))}</td><td>${sg(chg(s.rs, 2019))}</td><td>${a && a[2] != null ? fc(a[2]) : '–'}</td></tr>`; }).join('')}</tbody></table>`;
}

// ---------- view: every school ----------
function drawScatter() {
  const t = S.test, ly = S.meta.latestYear, vi = t === '1' ? 1 : 3;
  $('scatterTitle').textContent = `Every school in ${ly}, by share of low-income students`;
  const sel = S.by.get(S.sel), county = sel ? sel[3] : null;
  $('sLegendName').textContent = sel && sel[1] === 'S' ? name(S.sel) : 'Selected school';
  let pts = S.latest.filter(r => r[vi] != null && r[5] != null);
  if (S.onlyCounty && county && county !== '00') pts = pts.filter(r => r[0].slice(0, 2) === county);
  const narrow = $('scatter').clientWidth < 560;
  const f = frame('scatter', narrow ? 360 : 460);
  const M = {t: 14, r: 20, b: 44, l: 48};
  const x = d3.scaleLinear().domain([0, 100]).range([M.l, f.W - M.r]);
  const y = d3.scaleLinear().domain([0, 100]).range([f.H - M.b, M.t]);
  const g = f.svg.append('g');
  yAxis(g, y, M.l, f.W - M.r);
  for (const v of [0, 25, 50, 75, 100]) g.append('text').attr('x', x(v)).attr('y', f.H - M.b + 18).attr('text-anchor', 'middle').text(v + '%');
  g.append('text').attr('x', (M.l + f.W - M.r) / 2).attr('y', f.H - 6).attr('text-anchor', 'middle').text('Share of tested students who are economically disadvantaged');
  if (pts.length > 2) {
    const reg = d3.mean(pts, d => d[5]), mx = reg, my = d3.mean(pts, d => d[vi]);
    const b = d3.sum(pts, d => (d[5] - mx) * (d[vi] - my)) / d3.sum(pts, d => (d[5] - mx) ** 2), a = my - b * mx;
    S.fit = v => a + b * v;
    g.append('line').attr('x1', x(0)).attr('x2', x(100)).attr('y1', y(Math.max(0, Math.min(100, a)))).attr('y2', y(Math.max(0, Math.min(100, a + b * 100))))
      .style('stroke', 'var(--ink)').style('stroke-width', 1.5).style('stroke-dasharray', '6 4').style('opacity', .6);
  } else S.fit = null;
  const cmpSet = new Map(S.cmp.map(c => [c.cds, c.slot]));
  g.append('g').selectAll('circle').data(pts.filter(d => d[0] !== S.sel && !cmpSet.has(d[0]))).join('circle')
    .attr('cx', d => x(d[5])).attr('cy', d => y(d[vi])).attr('r', pts.length > 3000 ? 2.5 : 4).style('fill', 'var(--ref)').style('opacity', .45);
  const hl = pts.filter(d => d[0] === S.sel || cmpSet.has(d[0]));
  g.append('g').selectAll('circle').data(hl).join('circle').attr('cx', d => x(d[5])).attr('cy', d => y(d[vi]))
    .attr('r', d => d[0] === S.sel ? 8 : 6).style('fill', d => d[0] === S.sel ? 'var(--s1)' : 'var(--s2)').style('stroke', 'var(--bg)').style('stroke-width', 2);
  for (const d of hl.filter(d => d[0] === S.sel)) g.append('text').attr('class', 'lab').attr('x', x(d[5]) + 12).attr('y', y(d[vi])).attr('dy', '0.32em').style('fill', 'var(--ink)').text(trimText(name(d[0]), 28));
  const ring = g.append('circle').attr('r', 9).style('fill', 'none').style('stroke', 'var(--ink)').style('stroke-width', 2).style('display', 'none');
  const del = d3.Delaunay.from(pts, d => x(d[5]), d => y(d[vi]));
  let hot = null;
  g.append('rect').attr('x', M.l).attr('y', M.t).attr('width', f.W - M.l - M.r).attr('height', f.H - M.t - M.b).style('fill', 'transparent').style('cursor', 'pointer')
    .on('pointermove', ev => {
      if (!pts.length) return;
      const [px, py] = d3.pointer(ev, f.box);
      const d = pts[del.find(px, py)];
      if (Math.hypot(x(d[5]) - px, y(d[vi]) - py) > 30) { hot = null; ring.style('display', 'none'); hideTip(f); return; }
      hot = d; ring.attr('cx', x(d[5])).attr('cy', y(d[vi])).style('display', null);
      const exp = S.fit ? d[vi] - S.fit(d[5]) : null;
      showTip(f, `<div class="h">${esc(name(d[0]))}</div><div style="color:var(--ink2);margin-bottom:4px">${esc(where(d[0]))}</div><div class="r"><span>Met or exceeded</span><b>${f1(d[vi])}%</b></div><div class="r"><span>Low-income share</span><b>${f0(d[5])}%</b></div>${exp != null ? `<div class="r"><span>vs. the line</span><b>${exp > 0 ? '+' : ''}${f1(exp)} points</b></div>` : ''}<div class="r"><span>Tested</span><b>${fc(d[vi + 1])}</b></div>`, x(d[5]), y(d[vi]));
    })
    .on('pointerleave', () => { hot = null; ring.style('display', 'none'); hideTip(f); })
    .on('click', () => { if (hot) { select(hot[0]); location.hash = 'trend'; } });
}

// ---------- search ----------
function setupSearch() {
  const q = $('q'), list = $('qlist');
  let found = [], idx = -1;
  q.placeholder = 'Search, for example a school name';
  const close = () => { list.hidden = true; q.setAttribute('aria-expanded', 'false'); idx = -1; };
  const paint = () => {
    list.innerHTML = found.map((e, i) => `<li role="option" id="opt-${i}" data-c="${esc(e[0])}" aria-selected="${i === idx}">${esc(e[2])}<small>${esc(where(e[0]))}</small></li>`).join('');
    list.hidden = !found.length; q.setAttribute('aria-expanded', String(!!found.length));
    if (idx >= 0) q.setAttribute('aria-activedescendant', 'opt-' + idx); else q.removeAttribute('aria-activedescendant');
  };
  const rank = {T: 0, C: 1, D: 2, S: 3};
  q.addEventListener('input', () => {
    const terms = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) { found = []; close(); return; }
    found = S.ents.filter(e => { const n = e[2].toLowerCase(); return terms.every(t => n.includes(t)); })
      .sort((a, b) => (b[2].toLowerCase().startsWith(terms[0]) - a[2].toLowerCase().startsWith(terms[0])) || (rank[a[1]] - rank[b[1]]) || a[2].localeCompare(b[2])).slice(0, 30);
    idx = found.length ? 0 : -1; paint();
  });
  const pick = cds => { q.value = ''; found = []; close(); if (S.view === 'compare') { addCompare(cds); render(); } else select(cds); };
  q.addEventListener('keydown', ev => {
    if (list.hidden) return;
    if (ev.key === 'ArrowDown') { idx = Math.min(found.length - 1, idx + 1); paint(); ev.preventDefault(); }
    else if (ev.key === 'ArrowUp') { idx = Math.max(0, idx - 1); paint(); ev.preventDefault(); }
    else if (ev.key === 'Enter' && found[idx]) { pick(found[idx][0]); ev.preventDefault(); }
    else if (ev.key === 'Escape') close();
  });
  list.addEventListener('pointerdown', ev => { const li = ev.target.closest('li'); if (li) { ev.preventDefault(); pick(li.dataset.c); } });
  q.addEventListener('blur', () => setTimeout(close, 150));
}

// ---------- state and routing ----------
function select(cds) {
  if (!S.by.has(cds)) return;
  S.sel = cds; store.set('sel', cds);
  if (!S.cmp.some(c => c.cds === cds)) addCompare(cds);
  render();
}
const VIEWS = {trend: drawTrend, groups: drawGroups, compare: drawCompare, schools: drawScatter};
function drawView() {
  hero();
  try { VIEWS[S.view](); } catch (e) { console.error(e); }
}
async function render() {
  const v = (location.hash || '#trend').slice(1);
  S.view = VIEWS[v] ? v : 'trend';
  document.querySelectorAll('nav.tabs a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + S.view ? 'page' : 'false'));
  document.querySelectorAll('section.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + S.view));
  $('groupWrap').hidden = !['trend', 'compare'].includes(S.view);
  $('yearWrap').hidden = S.view !== 'groups';
  document.querySelectorAll('#testSeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === S.test)));
  $('group').value = S.group;
  const need = [S.sel, ...parents(S.sel)];
  if (S.view === 'compare') need.push(...S.cmp.map(c => c.cds));
  await Promise.all(need.map(load));
  drawView();
}

async function boot() {
  try {
    const [meta, ents, latest] = await Promise.all(['data/meta.json', 'data/entities.json', 'data/latest.json'].map(getJSON));
    S.meta = meta; S.ents = ents; S.latest = latest;
    for (const e of ents) S.by.set(e[0], e);
  } catch (e) {
    $('headline').textContent = 'The data files did not load.'; $('subline').textContent = String(e.message || e); return;
  }
  $('demo').hidden = !S.meta.demo;
  if (S.meta.demo) $('foot').insertAdjacentHTML('afterbegin', '<b>Demo data.</b> Every county, district, school and score on this page is invented, in the same layout as the state files. ');
  $('group').innerHTML = S.meta.groups.map(([id, label, c]) => `<option value="${id}">${esc(label)}</option>`).join('');
  $('year').innerHTML = [...S.meta.years].reverse().map(y => `<option>${y}</option>`).join('');
  S.year = S.meta.latestYear;
  if (!S.by.has(S.sel)) S.sel = (S.ents.find(e => e[1] === 'S') || S.ents[0])[0];
  S.cmp = (S.cmp || []).filter(c => S.by.has(c.cds) && Number.isInteger(c.slot));
  if (!S.cmp.length) S.cmp = defaultCompare();
  if (!S.meta.groups.some(g => String(g[0]) === String(S.group))) S.group = '1';
  setupSearch();
  $('testSeg').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; S.test = b.dataset.t; store.set('test', S.test); render(); });
  $('group').addEventListener('change', ev => { S.group = ev.target.value; store.set('group', S.group); render(); });
  $('year').addEventListener('change', ev => { S.year = +ev.target.value; render(); });
  $('pairSeg').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; S.pair = b.dataset.p; store.set('pair', S.pair); drawGap(); });
  $('chips').addEventListener('click', ev => { const b = ev.target.closest('button[data-rm]'); if (!b) return; S.cmp = S.cmp.filter(c => c.cds !== b.dataset.rm); store.set('cmp', S.cmp); render(); });
  $('onlyCounty').addEventListener('change', ev => { S.onlyCounty = ev.target.checked; drawScatter(); });
  addEventListener('hashchange', render);
  let raf = 0, lastW = 0;
  const ro = new ResizeObserver(() => { const w = document.querySelector('main').clientWidth; if (w === lastW) return; lastW = w; cancelAnimationFrame(raf); raf = requestAnimationFrame(drawView); });
  ro.observe(document.querySelector('main'));
  await render();
}
boot();
}
