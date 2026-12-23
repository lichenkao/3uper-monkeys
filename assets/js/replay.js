import {$, $$, esc, load, fail, say, hush, hasVoice, pills, tag, TASK, TASKS, MODELS, mname, OUT, outcome, COND, ROLE, BASE, query, setQuery, iid, no, copyLink, sleep, calm} from './core.js';
import {face, icon, room, fill, C} from './art.js';
import {deviceArt, manualArt} from './props.js';
const q = query(), S = {model: MODELS[q.model] ? q.model : 'gemma4_nothink', cond: COND[q.channel] ? q.channel : 'tts', task: TASKS.includes(q.task) ? q.task : 'word', out: q.outcome || '', id: q.instance || '', view: ['deaf', 'mute', 'blind'].includes(q.view) ? q.view : 'all', i: 0, snd: true, run: 0, other: ''};
if (/^[a-z]+-\d{4}$/.test(S.id) && TASKS.includes(S.id.split('-')[0])) S.task = S.id.split('-')[0]; else S.id = '';
const GROUP = {'': 'Any', win: 'Defused', lose: 'Exploded', t: 'Timed out', W: OUT.W[2], w: OUT.w[2], F: OUT.F[2], f: OUT.f[2], e: OUT.e[2]};
const inGroup = o => S.out === '' || S.out === o || S.out === OUT[o][1];
if (!(S.out in GROUP)) S.out = '';
let idx, data, puz, G, E, voiced = false, asked = 0;
const opt = (l, on) => l.map(([k, n]) => `<option value="${k}"${k === on ? ' selected' : ''}>${esc(n)}</option>`).join('');
$('#model').innerHTML = opt(Object.keys(MODELS).map(m => [m, mname(m)]), S.model); $('#task').innerHTML = opt(TASKS.map(t => [t, TASK[t][0]]), S.task);
$('#channel').innerHTML = opt(Object.entries(COND), S.cond); $('#out').innerHTML = opt(Object.entries(GROUP), S.out);
$('#link').innerHTML = icon('link') + 'Copy link'; $('#prev').innerHTML = icon('prev'); $('#next').innerHTML = icon('next'); $('#link').onclick = e => copyLink(e.currentTarget);

/* who receives what: the experiment's routing */
const TO = {d: ['mute', 'blind'], m: ['deaf'], b: ['mute'], a: []}, LIT = {d: 'deaf-blind deaf-mute', m: 'mute-deaf', b: 'blind-mute', a: 'none'};
const who = e => e[1] === 'a' ? 'blind' : ROLE[e[1]];
const verb = e => e[1] === 'a' ? 'acts' : e[1] === 'm' ? 'writes to DEAF' : e[1] === 'd' ? 'says to BLIND and MUTE' : 'says to MUTE';
const sees = e => S.view === 'all' || who(e) === S.view || TO[e[1]].includes(S.view);
const txt = e => esc(e[2]) + (e[1] !== 'a' && e[3] ? ` <small class="soft">[${e[3]} more characters not shown]</small>` : '');

/* ---------- choosing a game ---------- */
function list() {
  const k = idx.keys.indexOf(`${S.model}/${S.cond}`), all = Object.keys(idx.items).filter(i => i.startsWith(S.task + '-')), ok = all.filter(i => inGroup(idx.items[i][0][k]));
  const M = {W: '✓', w: '✓', F: '✗', f: '✗', e: '✗', t: '–'};
  if (!ok.includes(S.id)) S.id = ok[0] || '';
  $('#inst').innerHTML = ok.length ? ok.map(i => `<option value="${i}"${i === S.id ? ' selected' : ''}>${no(i)} ${M[idx.items[i][0][k]]}</option>`).join('') : '<option>None</option>';
  $('#inst').disabled = !ok.length;
  return ok.length;
}
async function open() {
  const me = ++asked;          // a slower, older request must not overwrite a newer choice
  stop();
  if (!list()) { G = null; $('#stage').innerHTML = `<p class="note">No ${TASK[S.task][0]} game of ${mname(S.model)} ended this way. Choose another outcome.</p>`; $('#log').innerHTML = $('#track').innerHTML = $('#what').innerHTML = $('#track2').innerHTML = ''; return; }
  let d, v, z;
  try { [d, z] = await Promise.all([load(`episodes/${S.id}.json`), load(`tasks/${S.task}/instances.json`)]); v = S.cond === 'tts' && await hasVoice(S.id, S.model); } catch (e) { return me === asked && fail($('#stage'), e); }
  if (me !== asked) return;
  data = d; voiced = v; puz = {...z.find(p => p.instance_id === S.id), task: S.task};
  G = data.games[`${S.model}/${S.cond}`];
  E = [...G.ev].sort((a, b) => a[0] - b[0] || 'dmba'.indexOf(a[1]) - 'dmba'.indexOf(b[1]));
  S.i = 0;
  $('#vnote').textContent = voiced ? '' : S.cond === 'text' ? 'In this channel, spoken words were delivered as transcripts.' : 'No voice file is bundled for this game, so it plays as text.';
  $('#snd').hidden = !voiced;
  if (S.view === 'all') stageRoom(); build(); draw(); compare();
}
const state = () => setQuery({instance: S.id, model: S.model, channel: S.cond, outcome: S.out, view: S.view === 'all' ? '' : S.view});

/* ---------- stage ---------- */
function stageRoom() { $('#stage').innerHTML = room({id: 'rr'}) + '<div id="bubs"></div>'; fill($('#rr'), puz); }
function stage() {
  const e = E[S.i], last = S.i === E.length - 1, fin = last ? `<div class="fin ${OUT[G.o][1]}">${outcome(G.o)} in round ${G.n}</div>` : '';
  if (S.view === 'all') {
    if (!$('#rr')) stageRoom();
    $('#rr').dataset.lit = LIT[e[1]];
    $('#bubs').innerHTML = `<div class="bub ${who(e)}${e[1] === 'a' ? ' act' : ''}"><small>${who(e).toUpperCase()} ${verb(e)}</small>${txt(e)}</div>${fin}`;
    return;
  }
  const got = E.filter((x, n) => TO[x[1]].includes(S.view) && x[0] < e[0]), v = S.view;
  const view = v === 'deaf' ? deviceArt(puz.task, puz.bomb) : v === 'mute' ? manualArt(puz.task, puz.manual) : `<div class="blank">${face('blind')}BLIND sees nothing.</div>`;
  $('#stage').innerHTML = `<div class="solo"><div>${view}<p class="k">${{deaf: 'DEAF sees the bomb. It hears nothing.', mute: 'MUTE sees its manual, never the bomb.', blind: 'BLIND only hears DEAF. It knows the key labels.'}[v]}</p></div><div><h3>Received by round ${e[0]}</h3><ul class="in">${got.length ? got.map(x => `<li class="${who(x)}"><small>Round ${x[0]}, ${who(x).toUpperCase()}</small>${txt(x)}</li>`).join('') : `<li class="soft">Nothing yet. A message arrives one round after it is sent.</li>`}</ul></div></div>${fin}`;
  const u = $('.in'); u.scrollTop = u.scrollHeight;
}

/* ---------- log and timeline ---------- */
function track(ev, n, main) {
  const W = Math.max(main ? 1100 : 900, 120 + n * (main ? 150 : 92)), x0 = 128, cw = (W - x0 - 20) / n, y = {d: 62, m: 108, b: 154, a: 154}, col = {d: [C.olive, '#eef1e2'], m: ['#44608f', '#e9eef7'], b: [C.terra, '#f8eae4'], a: ['#97452e', '#97452e']};
  const w = Math.min(50, cw * .42), rows = [['d', 'DEAF'], ['m', 'MUTE'], ['b', 'BLIND']];
  const mark = (e, i) => {
    const cx = x0 + (e[0] - 1) * cw + cw * ({d: .3, m: .3, b: .3, a: .3 + Math.min(.42, (w + 9) / cw)})[e[1]], [s, f] = col[e[1]], cy = y[e[1]];
    const g = e[1] === 'm' ? `<path d="M${cx - 9} ${cy - 5}h18M${cx - 9} ${cy}h18M${cx - 9} ${cy + 5}h11" stroke="${s}" stroke-width="2"/>` : e[1] === 'a' ? `<g transform="translate(${cx - 11} ${cy - 11}) scale(.92)" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="M8 12V6a1.5 1.5 0 0 1 3 0V4.5a1.5 1.5 0 0 1 3 0V6a1.5 1.5 0 0 1 3 0v8c0 4-2 6.5-5.5 6.5S7 19 5 15l-1-2.5a1.6 1.6 0 0 1 2.7-1.5z"/></g>` : [-12, -8, -4, 0, 4, 8, 12].map((d, k) => `<path d="M${cx + d} ${cy - [3, 6, 4, 8, 5, 7, 3][k]}v${2 * [3, 6, 4, 8, 5, 7, 3][k]}" stroke="${s}" stroke-width="2" stroke-linecap="round"/>`).join('');
    return `<g class="ev" data-i="${i}"${main ? ' tabindex="0" role="button"' : ''} data-tip="${esc(`Round ${e[0]}, ${who(e).toUpperCase()} ${verb(e)}\n${e[2].slice(0, 150)}${e[2].length > 150 ? '…' : ''}`)}" aria-label="${esc(`Round ${e[0]}, ${who(e).toUpperCase()}: ${e[2].slice(0, 90)}`)}"><rect x="${cx - w / 2}" y="${cy - 14}" width="${w}" height="28" rx="14" fill="${f}" stroke="${s}" stroke-width="2"/>${w > 26 ? g : ''}</g>`;
  };
  return `<svg class="tr" width="${W}" height="188" viewBox="0 0 ${W} 188" role="group" aria-label="Messages by round">${Array.from({length: n}, (_, r) => `<path d="M${x0 + r * cw} 34V176" stroke="#ece6dd"/><text x="${x0 + r * cw + cw * .3}" y="24" text-anchor="middle" font-size="15" font-weight="600" fill="#625c55">${r ? '' : 'Round '}${r + 1}</text>`).join('')}${rows.map(([k, t]) => `<path d="M${x0} ${y[k]}H${W - 12}" stroke="${col[k][0]}" stroke-width="2" opacity=".45"/><text x="4" y="${y[k] + 5}" font-size="16" font-weight="700" fill="${col[k][0]}">${t}</text>`).join('')}${ev.map(mark).join('')}</svg>`;
}
function build() {
  $('#track').innerHTML = track(E, G.n, true);
  $('#log').innerHTML = E.map((e, i) => `<button data-i="${i}" class="${e[1] === 'a' ? 'act' : ''} ${sees(e) ? '' : 'hid'}"><b>${e[0]}</b>${tag(who(e))}<q>${sees(e) ? (e[1] === 'a' ? `<b>${txt(e)}</b>` : txt(e)) : `${S.view.toUpperCase()} does not receive this.`}</q></button>`).join('');
  const lastHeard = [...E].reverse().find(e => e[1] === 'd' && e[0] < (G.ar || 99)), o = OUT[G.o];
  $('#what').innerHTML = `<div>${outcome(G.o)}<p class="soft">round ${G.n} of 20</p></div><dl><dt>Right answer</dt><dd>${data.answer.replaceAll(',', ', ')}</dd><dt>BLIND did</dt><dd>${esc(G.act || 'nothing')}</dd></dl><div><b>${o[2]}</b><p>${o[3]}</p>${lastHeard ? `<p style="margin-top:8px"><span class="soft">The last thing BLIND had heard (round ${lastHeard[0]}):</span> ${txt(lastHeard)}</p>` : ''}<p class="fine" style="margin-top:8px">The category compares the pressed keys with what DEAF had said. It does not judge whether a message was understood.</p></div>`;
}
function draw() {
  state(); stage();
  $$('#log button').forEach((b, i) => { i === S.i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); b.classList.toggle('later', i > S.i); });
  $$('#track .ev').forEach((g, i) => { g.classList.toggle('now', i === S.i); g.classList.toggle('later', i > S.i); });
  const b = $('#log [aria-current]'), l = $('#log'); if (b) l.scrollTop = Math.max(0, b.offsetTop - l.clientHeight / 2 + b.offsetHeight / 2);
  const g = $('#track .now rect'), t = $('#track'); if (g) t.scrollLeft = +g.getAttribute('x') - t.clientWidth / 2;
  $('#prev').disabled = !S.i; $('#next').disabled = S.i === E.length - 1;
  $('#play').innerHTML = icon(S.run ? 'pause' : 'play'); $('#play').setAttribute('aria-label', S.run ? 'Pause' : 'Play');
  $('#snd').innerHTML = icon(S.snd ? 'sound' : 'mute') + (S.snd ? 'Voices on' : 'Voices off'); $('#snd').setAttribute('aria-pressed', S.snd);
}
function stop() { S.run = 0; hush(); }
const hears = e => S.view === 'all' || (S.view !== 'deaf' && (TO[e[1]].includes(S.view)));
let serial = 0;
async function play() {
  if (S.run) { stop(); return draw(); }
  if (S.i === E.length - 1) S.i = 0;
  const me = S.run = ++serial;
  draw();
  while (S.run === me) {
    const e = E[S.i], rate = +$('#rate').value;
    const spoke = voiced && S.snd && 'db'.includes(e[1]) && hears(e) && await say(S.id, S.model, e[0] + e[1], null, rate);
    if (S.run !== me) return;
    await sleep((spoke ? 250 : Math.min(5200, 1000 + e[2].length * 30)) / rate);
    if (S.run !== me) return;
    if (S.i === E.length - 1) { S.run = 0; return draw(); }
    S.i++; draw();
  }
}
const seek = i => { stop(); S.i = Math.max(0, Math.min(E.length - 1, i)); draw(); };

/* ---------- comparison ---------- */
function compare() {
  const mine = `${S.model}/${S.cond}`, keys = Object.keys(data.games).filter(k => k !== mine), name = k => { const [m, c] = k.split('/'); return `${mname(m)}, ${COND[c].toLowerCase()}`; };
  if (!keys.includes(S.other)) S.other = `${S.model}/${S.cond === 'tts' ? 'text' : 'tts'}`;
  $('#other').innerHTML = opt(keys.map(k => [k, `${{win: '✓', lose: '✗', to: '–'}[OUT[data.games[k].o][1]]} ${name(k)}`]), S.other);
  const g = data.games[S.other], [m, c] = S.other.split('/');
  $('#track2').innerHTML = track([...g.ev].sort((a, b) => a[0] - b[0]), g.n, false);
  $('#cnote').innerHTML = `${outcome(g.o)} in round ${g.n}${g.act ? `, with ${esc(g.act)}` : ''}. ${OUT[g.o][2]}. CoT, Self and ToM runs are not in the released logs, so they cannot be compared here.`;
  $('#swap').href = `?instance=${S.id}&model=${m}&channel=${c}`;
}

/* ---------- controls ---------- */
const on = (id, k, reset) => { $(id).onchange = e => { S[k] = e.target.value; if (reset) S.id = ''; open(); }; };
on('#model', 'model'); on('#task', 'task', true); on('#channel', 'cond'); on('#out', 'out'); on('#inst', 'id');
$('#other').onchange = e => { S.other = e.target.value; compare(); };
$('#play').onclick = play; $('#prev').onclick = () => seek(S.i - 1); $('#next').onclick = () => seek(S.i + 1);
$('#snd').onclick = () => { S.snd = !S.snd; if (!S.snd) hush(); draw(); };
$('#log').onclick = $('#track').onclick = e => { const b = e.target.closest('[data-i]'); if (b) seek(+b.dataset.i); };
$('#track').onkeydown = e => { const b = e.target.closest('[data-i]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); seek(+b.dataset.i); $(`#track [data-i="${S.i}"]`)?.focus(); } };
addEventListener('keydown', e => { if (!G || /INPUT|SELECT|BUTTON|A/.test(e.target.tagName) && e.key === ' ' || /INPUT|SELECT/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') seek(S.i + 1); else if (e.key === 'ArrowLeft') seek(S.i - 1); else if (e.key === ' ') { e.preventDefault(); play(); } });
pills($('#views'), [['all', 'Observer'], ['deaf', 'DEAF'], ['mute', 'MUTE'], ['blind', 'BLIND']], S.view, v => { S.view = v; if (!G) return; hush(); if (v === 'all') stageRoom(); build(); draw(); });
load('episodes/index.json').then(x => { idx = x; return open(); }).catch(e => fail($('#stage'), e));
