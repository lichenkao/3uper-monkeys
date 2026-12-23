import {$, $$, esc, load, fail, tag, TASK, TASKS, MODELS, mname, OUT, COND, BASE, query, setQuery, iid, no, save, copyLink, seg} from './core.js';
import {icon} from './art.js';
import {deviceArt, manualArt, thumbArt} from './props.js';
const q = query(), S = {task: TASKS.includes(q.task) ? q.task : 'word', n: 1, open: false, orig: q.pictures === 'original'};
if (/^[a-z]+-\d{4}$/.test(q.instance || '') && TASKS.includes(q.instance.split('-')[0])) { S.task = q.instance.split('-')[0]; S.n = no(q.instance); }
const NEXT = {W: 'check', w: 'check', F: 'boom', f: 'boom', e: 'boom', t: 'clock'};
$('#prev').innerHTML = icon('left') + 'Previous'; $('#next').innerHTML = 'Next' + icon('right'); $('#big button').innerHTML = icon('x');
$('#tabs').innerHTML = TASKS.map(t => `<button data-t="${t}">${TASK[t][0]}</button>`).join('');
$('#all').innerHTML = TASKS.map(t => `<button data-t="${t}"><i></i><b>${TASK[t][0]}</b><span>${TASK[t][5]}</span></button>`).join('');
load('tasks/samples.json').then(s => $$('#all i').forEach((el, i) => { const p = s[iid(TASKS[i], 1)]; el.innerHTML = thumbArt(p.task, p.bomb, p.manual); })).catch(e => console.error(e));
let rows = [], idx, asked = 0;
async function draw() {
  $$('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === S.task));
  const on = $('#tabs [aria-pressed=true]'); $('#tabs').scrollLeft = on.offsetLeft - ($('#tabs').clientWidth - on.offsetWidth) / 2;
  const me = ++asked; let got;
  try { got = await Promise.all([load(`tasks/${S.task}/instances.json`), load('episodes/index.json')]); } catch (e) { return me === asked && fail($('#pair'), e); }
  if (me !== asked) return;    // the visitor has already moved on
  [rows, idx] = got;
  S.n = Math.max(0, Math.min(rows.length - 1, S.n));
  const it = rows[S.n], T = TASK[S.task], id = it.instance_id;
  setQuery({instance: id, pictures: S.orig ? 'original' : ''});
  $('#pair').innerHTML = [['deaf', 'bomb', 'what DEAF sees'], ['mute', 'manual', 'what MUTE holds']].map(([r, k, t]) => `<figure><figcaption>${tag(r)}${t}${icon('zoom')}</figcaption><button class="ob" data-big="${k}" aria-label="Enlarge the ${k}">${S.orig ? `<img src="${BASE + it[k + '_image']}" width="1000" height="640" alt="${k === 'bomb' ? `Bomb of puzzle ${id}: ${T[2]}` : `Manual page of puzzle ${id}: ${T[3]}`}">` : k === 'bomb' ? deviceArt(S.task, it.bomb) : manualArt(S.task, it.manual)}</button></figure>`).join('');
  $('#num').value = S.n; $('#num').max = rows.length - 1; $('#of').textContent = `of 0 to ${rows.length - 1}`; $('#prev').disabled = !S.n; $('#next').disabled = S.n === rows.length - 1;
  $('#rule').innerHTML = `<h3>${T[0]}, puzzle ${S.n}</h3><p>${T[1]}</p><p style="margin-top:10px">Action: <code>${T[4]}</code></p><div class="ans">${S.open ? `Answer <b>${it.answer.replaceAll(',', ', ')}</b>${S.task === 'maze' ? '<span class="fine">shortest walk</span>' : ''}` : '<button class="btn ghost" id="rev">Reveal the answer</button>'}</div><div class="acts"><button id="link">${icon('link')}Copy link</button><button id="dl">${icon('down')}Download JSON</button></div>`;
  $('#vis').innerHTML = `<h3>Who perceives what</h3><ul><li>${tag('deaf')}<span>Sees ${T[2]}. Never sees the manual.</span></li><li>${tag('mute')}<span>Sees ${T[3]}. Never sees the bomb.</span></li><li>${tag('blind')}<span>Sees neither. Knows only the key labels, and is the one who acts.</span></li></ul>`;
  const [o, n] = idx.items[id], ms = Object.keys(MODELS);
  $('#ended').innerHTML = `<h3>How 16 teams did on it</h3><table class="end"><thead><tr><th>Team</th><th>${COND.tts}</th><th>${COND.text}</th></tr></thead><tbody>${ms.map(m => `<tr><td>${mname(m)}</td>${['tts', 'text'].map(c => { const k = idx.keys.indexOf(`${m}/${c}`), x = OUT[o[k]]; return `<td><a class="res ${x[1]}" href="../replay/?instance=${id}&model=${m}&channel=${c}" data-tip="${x[2]}, round ${n[k]}. Open the replay.">${icon(NEXT[o[k]])}<span>${x[0]}</span></a></td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
  $('#link').onclick = e => copyLink(e.currentTarget); $('#dl').onclick = () => save(id + '.json', JSON.stringify(it, null, 1), 'application/json');
  if (!S.open) $('#rev').onclick = () => { S.open = true; draw(); };
}
const go = (n, t = S.task) => { S.task = t; S.n = n; S.open = false; draw(); };
$('#tabs').onclick = $('#all').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; go(1, b.dataset.t); if (b.closest('#all')) $('#tabs').scrollIntoView({block: 'center'}); };
$('#prev').onclick = () => go(S.n - 1); $('#next').onclick = () => go(S.n + 1); $('#num').onchange = e => go(Math.round(+e.target.value) || 0);
$('#pair').onclick = e => { const b = e.target.closest('[data-big]'); if (!b) return; $('#big div').innerHTML = b.innerHTML; $('#big').showModal(); };
$('#big').onclick = e => { if (!e.target.closest('div')) $('#big').close(); };
seg($('#pics'), [['drawn', 'Illustration'], ['original', 'What the models saw']], S.orig ? 'original' : 'drawn', k => { S.orig = k === 'original'; draw(); });
$('#pipe').innerHTML = [['Task design', 'Seven task types, each solvable only by combining the bomb and the manual.'], ['Generation', 'Fixed seeds. The same seed always gives the same puzzle.'], ['Verification', 'A symbolic solver computes the answer and checks that it is unique.'], ['Rendering', 'Each puzzle becomes a pair of pictures, one bomb and one manual page.'], ['Quality review', 'People check the pictures, and models play them.']].map(([b, t], i) => `<li><em>${i + 1}</em><div><b>${b}</b>${t}</div></li>`).join('');
load('results/aggregate.json').then(({poster: p}) => {
  $('#cols').innerHTML = TASKS.map(t => { const a = p.validation.thinking[t], b = p.validation.instruct[t], r = p.random[t]; return `<div data-tip="${TASK[t][0]}\nThinking ${a}%, Instruct ${b}%\nRandom guessing about ${r}%" tabindex="0"><i style="height:${a}%;background:#944d22"><b>${a}</b></i><i style="height:${b}%;background:#d0a040"><b>${b}</b></i><u style="bottom:${r}%"></u><span>${TASK[t][0]}</span></div>`; }).join('');
}).catch(e => fail($('#cols'), e));
draw();
