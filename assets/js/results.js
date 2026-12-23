import {$, esc, load, fail, seg, save, pct, MODELS, mname, TASKS, TASK, OUT, COND, query, setQuery} from './core.js';
import {crew, icon} from './art.js';
const q = query(), S = {view: q.view === 'further' ? 'more' : 'main', cond: COND[q.channel] ? q.channel : 'tts'};
const ORDER = ['W', 'w', 'F', 'f', 'e', 't'], SHORT = {W: 'Defused, keys said', w: 'Defused, keys never said', F: 'Exploded, keys said', f: 'Exploded, keys never said', e: 'Exploded before hearing DEAF', t: 'Timed out'};
const nm = m => `${MODELS[m][0].replace(' Nano Omni', ' Nano')}<small>${MODELS[m][1] || '&nbsp;'}</small>`, pp = x => (x > 0 ? '+' : x < 0 ? '−' : '') + pct(Math.abs(x)) + ' pp';
const legend = (el, l, dot) => { $(el).innerHTML = l.map(([c, t]) => `<span><i class="${dot ? 'o' : ''}" style="background:${c}"></i>${t}</span>`).join(''); };
const link = (m, c, t, o = '') => `../replay/?model=${m}&channel=${c}&task=${t}${o ? '&outcome=' + o : ''}`;
let D;

function heat() {
  const cell = (v, r, href, tip, cls = '') => `<td class="${cls}"><a class="${v > 60 ? 'd' : ''}" style="background:color-mix(in oklab,#7d3218 ${v}%,#fdf4ee)" href="${href}" data-tip="${esc(tip)}">${r}</a></td>`;
  const tip = (m, t, x) => `${mname(m)}, ${t}\n${x.win} of ${x.n} defused\n95% interval ${pct(x.ci[0])} to ${pct(x.ci[1])}%`;
  $('#heat').innerHTML = `<table class="heat"><thead><tr><th><span class="vh">Model</span></th>${TASKS.map(t => `<th scope="col">${TASK[t][0]}</th>`).join('')}<th scope="col" class="all">Overall</th></tr></thead><tbody>${D.models.map(m => { const r = D.runs[`${m}/${S.cond}`]; return `<tr><th scope="row">${nm(m)}</th>${TASKS.map(t => { const x = r.tasks[t]; return x ? cell(100 * x.win / x.n, Math.round(100 * x.win / x.n), link(m, S.cond, t), tip(m, TASK[t][0], x)) : '<td><span>N/A</span></td>'; }).join('')}${cell(100 * r.win / r.n, pct(100 * r.win / r.n), link(m, S.cond, 'word'), tip(m, 'all tasks', r), 'all')}</tr>`; }).join('')}
    <tr class="rnd"><th scope="row">Random guessing</th>${[...TASKS, 'overall'].map(t => `<td class="${t === 'overall' ? 'all' : ''}"><span>${D.poster.random[t] ?? 'N/A'}</span></td>`).join('')}</tr></tbody></table>`;
}
function fails() {
  $('#fails').innerHTML = D.models.map(m => { const r = D.runs[`${m}/${S.cond}`]; return `<div class="fb"><span>${nm(m)}</span><div class="stack">${ORDER.filter(o => r.out[o]).map(o => { const n = r.out[o], p = 100 * n / r.n, t = TASKS.reduce((a, b) => (r.tasks[b].out[o] || 0) > (r.tasks[a].out[o] || 0) ? b : a); return `<a class="${o}" style="flex:${n} 1 0" href="${link(m, S.cond, t, o)}" aria-label="${esc(`${mname(m)}: ${SHORT[o]}, ${n} of ${r.n} games`)}" data-tip="${esc(`${mname(m)}\n${OUT[o][2]}: ${n} of ${r.n} games (${pct(p)}%)\nMost often in ${TASK[t][0]}. Select to replay.`)}">${p >= 9 ? Math.round(p) + '%' : ''}</a>`; }).join('')}</div></div>`; }).join('');
  $('#failT').innerHTML = `<table class="tb"><thead><tr><th>Games</th>${ORDER.map(o => `<th>${SHORT[o]}</th>`).join('')}</tr></thead><tbody>${D.models.map(m => `<tr><td>${mname(m)}</td>${ORDER.map(o => `<td>${D.runs[`${m}/${S.cond}`].out[o] || 0}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
/* one row of dots on a 0 to 100 axis; close labels alternate above and below */
function dots(pts, near = 9) {
  const s = [...pts].sort((a, b) => a[0] - b[0]); let last = -99, low = false;
  return `<div class="ax"><s style="left:${s[0][0]}%;width:${s.at(-1)[0] - s[0][0]}%"></s>${s.map(([v, c, t, l]) => { low = v - last < near ? !low : false; last = v; return `<i style="left:${v}%;background:${c}" data-tip="${esc(t)}"></i><b class="${low ? 'lo' : ''}" style="left:${v}%">${l}</b>`; }).join('')}</div>`;
}
const axis = '<div class="ax">' + [0, 25, 50, 75, 100].map(v => `<b style="left:${v}%">${v}%</b>`).join('') + '</div>';
function solo() {
  const rate = (m, c) => { const r = D.runs[`${m}/${c}`]; return 100 * r.win / r.n; };
  $('#solo').innerHTML = `<div class="db"><div class="dl hd"><span></span>${axis}<em>Transcript<br>minus solo</em><em>Speech minus<br>transcript</em></div>${D.models.map(m => { const [v, approx] = D.poster.solo[m] || [null], a = rate(m, 'tts'), b = rate(m, 'text'), z = approx ? '≈' : ''; return `<div class="dl"><span>${nm(m)}</span>${dots([...(v == null ? [] : [[v, 'var(--solo)', `${mname(m)}, solo: ${z}${v}% (poster)`, z + v]]), [b, 'var(--text)', `${mname(m)}, transcript: ${pct(b)}% of 700 games`, pct(b)], [a, 'var(--tts)', `${mname(m)}, speech: ${pct(a)}% of 700 games`, pct(a)]])}<em>${v == null ? 'N/A' : approx ? `≈${pp(Math.round(b - v)).replace('.0', '')}` : pp(b - v)}</em><em>${pp(a - b)}</em></div>`; }).join('')}</div>`;
}
const P3 = [['cot', '#c99a2e', 'CoT'], ['self', '#5d7322', 'Self'], ['tom', '#4273c0', 'ToM']];
function focus() {
  const F = D.poster.focus, short = f => { const [a, b] = f.model.split(', '); return a.includes('Qwen3-Omni ') ? ['Qwen3-Omni', a.replace('Qwen3-Omni ', '')] : [a, b || 'no thinking']; };
  $('#focus').innerHTML = `<div class="gb">${F.map(f => `<div>${P3.map(([k, c, n]) => f[k] == null ? `<i class="na" data-tip="${n}: not readable in our copy of the poster"><b>N/A</b></i>` : `<i style="height:${f[k]}%;background:${c}" data-tip="${esc(f.model)}\n${n}: ${f[k]}%"><b>${f[k]}</b></i>`).join('')}<span>${short(f)[0]}<small>${short(f)[1]}</small></span></div>`).join('')}</div>`;
  $('#focusT').innerHTML = `<table class="tb"><thead><tr><th>Success rate, %</th>${P3.map(p => `<th>${p[2]}</th>`).join('')}</tr></thead><tbody>${F.map(f => `<tr><td>${short(f).join(', ')}</td>${P3.map(p => `<td>${f[p[0]] ?? 'N/A'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function mods() {
  $('#mods').innerHTML = [['thinking', 'With thinking'], ['nothink', 'Without thinking']].map(([k, t], i) => `<h3>${t}</h3>${D.poster.modules.map(r => { const [a, b] = r[k]; return `<div class="dl"><span>${r.task}</span>${dots([[a, '#944d22', `${r.task}, one module: ${a}%`, a], [b, '#d0a040', `${r.task}, three modules: ${b}%`, b]], 10.5)}<em>${pp(b - a).replace('.0', '')}</em></div>`; }).join('')}${i ? `<div class="dl hd" style="align-items:start"><span></span>${axis}<em></em></div>` : ''}`).join('');
}
function cum() {
  const ks = Object.keys(D.runs[`${D.models[0]}/tts`].cum).map(Number), W = 270, H = 150, X = k => 26 + (k - 1) * (W - 64) / 19, Y = v => H - 22 - v * (H - 34) / 100;
  $('#cum').innerHTML = D.models.map(m => { const l = ['tts', 'text'].map(c => ks.map(k => D.runs[`${m}/${c}`].cum[k])), e = l.map(a => a.at(-1)), up = e[0] >= e[1] ? 0 : 1, near = Math.abs(e[0] - e[1]) < 13;
    return `<div><h3>${MODELS[m][0]} <small>${MODELS[m][1]}</small></h3><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${mname(m)}: by round 20, ${e[0]}% defused by speech and ${e[1]}% by transcript`)}">${[0, 50, 100].map(v => `<path d="M26 ${Y(v)}H${W - 38}" stroke="${v ? '#ece6dd' : '#bdb3a6'}"/><text x="20" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join('')}${[1, 5, 10, 15, 20].map(k => `<text x="${X(k)}" y="${H - 4}" text-anchor="middle">${k}</text>`).join('')}${l.map((a, i) => `<path d="M${a.map((v, j) => `${X(ks[j])} ${Y(v)}`).join('L')}" fill="none" stroke="var(--${['tts', 'text'][i]})" stroke-width="2" stroke-linejoin="round"/><circle cx="${X(20)}" cy="${Y(e[i])}" r="4" fill="var(--${['tts', 'text'][i]})" stroke="#fff" stroke-width="2"/><text class="v" x="${X(20) + 8}" y="${near ? Y((e[0] + e[1]) / 2) + (i === up ? -3 : 12) : Y(e[i]) + 5}">${pct(e[i])}</text>`).join('')}${ks.map((k, j) => { const a = j ? (X(ks[j - 1]) + X(k)) / 2 : X(k) - 5, b = j < ks.length - 1 ? (X(ks[j + 1]) + X(k)) / 2 : X(k) + 6; return `<rect class="h" x="${a}" y="8" width="${b - a}" height="${H - 30}" fill="transparent" data-tip="${esc(`${mname(m)}, by round ${k}\nSpeech ${pct(l[0][j])}%\nTranscript ${pct(l[1][j])}%`)}"/>`; }).join('')}</svg></div>`; }).join('');
  $('#cumT').innerHTML = `<table class="tb"><thead><tr><th>Defused by round, %</th>${ks.map(k => `<th>${k}</th>`).join('')}</tr></thead><tbody>${D.models.flatMap(m => ['tts', 'text'].map(c => `<tr><td>${mname(m)}, ${COND[c].toLowerCase()}</td>${ks.map(k => `<td>${pct(D.runs[`${m}/${c}`].cum[k])}</td>`).join('')}</tr>`)).join('')}</tbody></table>`;
}
function csv() {
  const R = [['section', 'model', 'condition', 'task', 'measure', 'value', 'games', 'ci95_low', 'ci95_high', 'source']], logs = D.source;
  for (const m of D.models) for (const c of ['tts', 'text']) {
    const r = D.runs[`${m}/${c}`];
    for (const [t, x] of [...Object.entries(r.tasks), ['overall', r]]) { R.push(['success', mname(m), COND[c], t, 'success_percent', pct(100 * x.win / x.n), x.n, ...x.ci, logs]); for (const o of ORDER) R.push(['outcome', mname(m), COND[c], t, SHORT[o], x.out[o] || 0, x.n, '', '', logs]); }
    for (const [k, v] of Object.entries(r.cum)) R.push(['by_round', mname(m), COND[c], 'overall', `defused_percent_by_round_${k}`, v, r.n, '', '', logs]);
  }
  const p = D.poster;
  for (const [t, v] of Object.entries(p.random)) R.push(['random', '', '', t, 'success_percent', v, '', '', '', 'poster']);
  for (const [m, [v, a]] of Object.entries(p.solo)) R.push(['solo', mname(m), 'Solo', 'overall', 'success_percent', v, '', '', '', a ? 'poster, read off its chart by eye' : 'poster']);
  for (const f of p.focus) P3.forEach(([k, , n]) => R.push(['perspective', f.model, n, 'overall', 'success_percent', f[k] ?? 'N/A', '', '', '', 'poster']));
  for (const r of p.modules) for (const k of ['thinking', 'nothink']) r[k].forEach((v, i) => R.push(['modules', 'not named on the poster', k === 'thinking' ? 'Thinking' : 'No thinking', r.task, i ? 'success_percent_3_modules' : 'success_percent_1_module', v, '', '', '', 'poster']));
  return R.map(r => r.map(x => /[",\n]/.test(x) ? `"${String(x).replaceAll('"', '""')}"` : x).join(',')).join('\n') + '\n';
}
function draw() {
  $('#main').hidden = S.view !== 'main'; $('#more').hidden = S.view === 'main';
  setQuery({view: S.view === 'more' ? 'further' : '', channel: S.cond === 'text' ? 'text' : ''});
  $('#chanNote').textContent = S.cond === 'tts' ? 'DEAF and BLIND speak aloud. Their teammates get only the audio.' : 'The same setup, but spoken words arrive as written transcripts.';
  if (S.view === 'main') { heat(); fails(); }
}
$('#crew').innerHTML = crew(); $('#csv').innerHTML = icon('down') + 'Download data';
seg($('#view'), [['main', 'Main results'], ['more', 'Further analysis']], S.view, v => { S.view = v; draw(); });
seg($('#chan'), Object.entries(COND), S.cond, c => { S.cond = c; draw(); });
load('results/aggregate.json').then(d => {
  D = d; $('#csv').onclick = () => save('3uper-monkeys-results.csv', csv(), 'text/csv');
  legend('#lgF', ORDER.map(o => [`var(--${{W: 'w1', w: 'w2', F: 'l1', f: 'l2', e: 'l3', t: 'to'}[o]})`, SHORT[o]])); legend('#lgS', [['var(--solo)', 'Solo'], ['var(--text)', 'Team, transcript'], ['var(--tts)', 'Team, speech']], 1);
  legend('#lgP', P3.map(p => [p[1], {cot: 'CoT: explain your reasoning', self: 'Self: consider yourself', tom: 'ToM: consider the other two'}[p[0]]])); legend('#lgM', [['#944d22', 'One module'], ['#d0a040', 'Three modules']], 1); legend('#lgC', [['var(--tts)', 'Speech'], ['var(--text)', 'Transcript']], 1);
  draw(); solo(); focus(); mods(); cum();
}).catch(e => fail($('#main'), e));
