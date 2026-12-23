// Guided playground: one seat of a recorded game. Only the seat's own file is fetched before the visitor decides (see build/build_play.py).
import {$, $$, esc, load, fail, say, hush, voiceBtn, pills, seg, tag, TASK, mname, BASE, query, setQuery} from './core.js';
import {face, icon, seat, leaf, C} from './art.js';
import {monitorArt, deviceArt, manualArt} from './props.js';
const q = query(), SEATS = {deaf: 'DEAF', mute: 'MUTE', blind: 'BLIND'};
let games = [], G, S, asked = 0, busy = false;
const S0 = () => ({i: 0, seq: [], cc: false, over: false, mine: []});
let role = SEATS[q.seat] ? q.seat : 'deaf', id = q.game || 'wires-0063';

/* ---------- the room behind the seat ---------- */
const sil = (x, r) => `<g transform="translate(${x} 96)"><rect width="250" height="250" rx="16" fill="#f7f2e8" stroke="#8c9a63" stroke-width="7"/><g fill="#cdbba8" transform="translate(65 52) scale(.5)"><path d="M54 300C48 226 76 178 120 178S192 226 186 300Z"/><circle cx="39" cy="108" r="26"/><circle cx="201" cy="108" r="26"/><ellipse cx="120" cy="105" rx="80" ry="79"/></g><path d="M14 202h222v34H14z" fill="#dccdb8"/><path d="M22 20l54-6L30 120z" fill="#fff" opacity=".5"/></g>`;
const others = () => Object.keys(SEATS).filter(r => r !== role);
function backdrop() {
  if (role === 'blind') return `<svg viewBox="0 0 900 620" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><rect width="900" height="620" fill="#2b2320"/><ellipse cx="560" cy="330" rx="420" ry="300" fill="#352b27"/><path d="M0 540h900v80H0z" fill="#4a3027"/><path d="M0 540h900" stroke="#1d1614" stroke-width="5"/></svg>${seat(role)}`;
  const vine = (x, n) => Array.from({length: n}, (_, i) => leaf(x + (i % 2 ? 12 : -12), 20 + i * 26, i % 2 ? 118 : 242, 32, i % 3 ? C.olive : '#94a263')).join('');
  return `<svg viewBox="0 0 900 620" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><rect width="900" height="620" fill="#f3ecdf"/><path d="M0 0h900v64H0z" fill="#e6dccb"/><path d="M0 430h900v190H0z" fill="#e2d3bb"/><path d="M0 430h900" stroke="#cbb898" stroke-width="4"/>${sil(292, 0)}${sil(612, 1)}<path d="M36 0v150M864 0v112" stroke="#6b7a3f" stroke-width="4"/>${vine(36, 6)}${vine(864, 5)}
    <path d="M150 548h750v72H120z" fill="#c78c5a" stroke="${C.line}" stroke-width="6" stroke-linejoin="round"/><path d="M150 548h750v14H146z" fill="#dba574"/></svg>${seat(role)}`;
}

/* ---------- one round ---------- */
const inbox = r => {
  if (role === 'deaf') return r.inbox.length ? r.inbox.map(m => `<div class="msg mute"><small>MUTE wrote</small><q>${esc(m.text)}</q></div>`).join('') : `<p class="none">${icon('note')}No note has arrived yet.</p>`;
  return r.inbox.length ? r.inbox.map(m => `<div class="msg ${m.from}"><small>${m.from.toUpperCase()} said</small>${S.cc ? `<q>${esc(m.text)}</q><br>` : ''}${voiceBtn(G.id, G.model, m.clip, m.from, 'Play voice')}</div>`).join('') : `<p class="none">${icon('sound')}Nobody has spoken yet.</p>`;
};
const past = () => S.i && role !== 'deaf' ? `<details><summary>Voices from earlier rounds</summary>${G.rounds.slice(0, S.i).flatMap(r => r.inbox.map(m => `<div class="msg ${m.from}" style="margin-top:8px"><small>Round ${r.r}, ${m.from.toUpperCase()}</small>${S.cc ? `<q>${esc(m.text)}</q><br>` : ''}${voiceBtn(G.id, G.model, m.clip, m.from, 'Play voice')}</div>`)).join('') || '<p class="fine">None.</p>'}</details>` : '';
const keypad = k => `${k.len > 1 ? `<div class="seqbox">${S.seq.length ? S.seq.map(x => `<b>${x}</b>`).join('') + '<button data-act="undo">Undo</button>' : `<span>Choose ${k.len} keys, in order.</span>`}</div>` : ''}<div class="keys">${k.keys.map(x => `<button data-key="${x}"${S.seq.includes(x) ? ' disabled' : ''}>${k.len > 1 || role === 'mute' ? '' : k.verb === 'cut' ? 'Cut ' : 'Press '}${x}</button>`).join('')}</div>`;
function draw() {
  const r = G.rounds[S.i], sc = $('#scene');
  $('#rn').textContent = `Round ${r.r} / ${G.max_rounds}`; $('#dots').innerHTML = Array.from({length: G.max_rounds}, (_, i) => `<i class="${i < r.r ? 'on' : ''}"></i>`).join('');
  sc.className = `scene ${role}${role === 'blind' ? ' dark' : ''}`;
  sc.innerHTML = backdrop() + `<div class="mates">${others().map(o => `<div>${face(o)}<b>${SEATS[o]}</b> recorded AI</div>`).join('')}</div>` +
    (role === 'blind' ? `<div class="pad"><p>You cannot see the bomb. You can feel ${r.keys.keys.length} ${G.task === 'wires' ? 'wires' : 'keys'} and you get one try.</p>${keypad(r.keys)}</div>` : `<div class="screen">${role === 'deaf' ? monitorArt(G.task, G.bomb) : manualArt(G.task, G.manual, {bare: true})}</div>`);
  const cc = role === 'deaf' ? '' : `<button class="link" data-act="cc">${S.cc ? 'Hide the transcript' : 'Show a transcript (accessibility option, the agents did not get one)'}</button>`;
  let turn;
  if (role === 'blind') turn = r.options.length ? `<p class="ask">Act on the bomb, or wait for more.</p><div class="opts"><button data-opt="0">${r.options[0].text ? `Wait, and tell MUTE: “${esc(r.options[0].text)}”` : 'Wait one round and say nothing'}</button></div>` : '<p class="ask">This is the round in which the recorded agent acted. Nothing new will arrive, so make your choice.</p>';
  else if (r.keys) turn = `<p class="ask">${r.ask}</p>${keypad(r.keys)}`;
  else turn = `<p class="ask">${r.ask}</p><div class="opts">${r.options.map((o, i) => `<button data-opt="${i}">${o.text ? esc(o.text) : 'Send nothing'}</button>`).join('')}</div>`;
  const out = {deaf: ['Say out loud', 'BLIND and MUTE will hear it next round.'], mute: ['Write a note', 'Only DEAF can read it, next round.'], blind: ['Your move', 'Only MUTE hears you.']}[role];
  $('#comm').innerHTML = `<h2>Communication</h2>${role === 'mute' ? `<p class="rule"><b>Your manual says:</b> ${TASK[G.task][1]}</p>` : ''}<div><h3>${role === 'deaf' ? 'Notes you can read' : 'Voices you hear'}</h3>${inbox(r)}${past()}</div>${cc}<hr><div><h3>${out[0]}. ${out[1]}</h3>${turn}</div>${role === 'deaf' ? `<hr><p class="none">${icon('mute')}You are deaf. No sound will play.</p>` : ''}`;
}
function advance() { S.seq = []; S.i++; draw(); $('#comm h2').setAttribute('tabindex', -1); $('#comm h2').focus({preventScroll: true}); }

/* ---------- choices ---------- */
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
// the answers are fetched only now, after a choice; null if the visitor restarted meanwhile
async function outcomes() { const mine = S; busy = true; try { const X = await load(`play/${id}/outcome.json`); return S === mine ? X : null; } finally { busy = false; } }
async function choose(n) {
  const r = G.rounds[S.i], o = r.options[n];
  hush(); S.mine.push([r.r, role, o.text]);
  if (role === 'blind') return advance();
  const X = await outcomes(); if (!X) return;
  if (role === 'mute') return S.i === G.rounds.length - 1 ? end(true, X, []) : advance();
  const res = X.roles.deaf[r.r][n];
  if (!res.ok) return end(false, X, res.chain);
  S.i === G.rounds.length - 1 ? end(true, X, []) : advance();
}
async function press(k) {
  const r = G.rounds[S.i];
  S.seq.push(k);
  if (S.seq.length < r.keys.len) return draw();
  const mine = S.seq, X = await outcomes(); if (!X) return;
  const ok = same(mine, X.answer), list = mine.join(', ');
  hush(); S.mine.push([r.r, role, role === 'mute' ? r.template.replace('{}', list) : `${r.keys.verb}(${list})`]);
  if (role === 'mute') return ok ? advance() : end(false, X, [['mute', X.roles.mute.why[k] || `You wrote ${list}. The manual says ${X.answer.join(', ')}.`], ['deaf', `DEAF reads your note out loud: ${list}.`], ['blind', `BLIND does as told: ${r.keys.verb}(${list}).`]]);
  const early = r.r < X.action_round;
  if (ok) return end(true, X, [], early ? 'You were right, but nobody had told you which one yet.' : '');
  end(false, X, [['blind', `You did ${r.keys.verb}(${list}). The right one was ${X.answer.join(', ')}.`], early ? ['deaf', `DEAF had not passed on MUTE’s answer yet. That came in round ${X.action_round}.`] : ['deaf', 'The answer was in DEAF’s last message.']]);
}
const BURST = '<svg class="burst" viewBox="0 0 200 200" aria-hidden="true"><path d="M100 4l16 38 34-26-5 42 45-5-30 34 38 15-38 14 30 34-45-5 5 43-34-27-16 39-16-39-34 27 5-43-45 5 30-34-38-14 38-15L12 53l45 5-5-42 34 26Z" fill="#d0432a"/><path d="M100 42l11 24 24-15-4 27 28-1-20 21 25 9-26 8 18 22-29-3 2 27-21-17-10 25-10-25-21 17 2-27-29 3 18-22-26-8 25-9-20-21 28 1-4-27 24 15Z" fill="#ffd45c"/></svg>';
function end(win, X, chain, extra = '') {
  S.over = true;
  const last = role === 'blind' ? '' : `BLIND did ${X.action} in round ${X.action_round}.`;
  const why = win && role === 'mute' ? X.roles.mute.right_why : '';
  $('#scene').insertAdjacentHTML('beforeend', `<div class="end ${win ? 'win' : 'lose'}" role="alert">${win ? '' : BURST}<h2>${win ? 'Bomb defused' : 'The bomb exploded'}</h2>${win ? `<p>${[last, extra, why].filter(Boolean).join(' ') || 'You waited for the answer and followed it.'}</p>` : `<ul class="chain">${chain.map(([r, t]) => `<li>${tag(r)}<span>${esc(t)}</span></li>`).join('')}</ul>`}<button class="btn" data-act="again">${icon('again')}Try again</button></div>`);
  if (!win) { $('#scene').classList.remove('shake'); void $('#scene').offsetWidth; $('#scene').classList.add('shake'); }
  $('#comm').innerHTML = `<h2>${win ? 'You played it like the agents did' : 'The recorded team survived this one'}</h2><p>${win ? 'Now take another seat of the same game. It feels different when you cannot see, hear or speak.' : 'In the recording, every message was passed on correctly. One wrong link is enough to lose.'}</p><div class="opts">${others().map(o => `<button data-seat="${o}">Play the same game as ${SEATS[o]}</button>`).join('')}</div><hr><p class="fine">Playground results are not part of the benchmark. The wrong branches are scripted: the puzzle’s solver works out where your choice leads.</p>`;
  const A = $('#after'); A.hidden = false;
  A.innerHTML = `<h2 class="swash">What everyone knew</h2><div class="two"><div>${[['deaf', 'bomb', 'saw this'], ['mute', 'manual', 'held this']].map(([r, k, t]) => `<figure><figcaption>${tag(r)} ${t}</figcaption>${(k === 'bomb' ? deviceArt : manualArt)(G.task, X[k])}</figure>`).join('')}</div><div><h3>The recorded game</h3><p class="fine" style="margin:4px 0 10px">${id}, ${mname(X.model)}, speech. <a href="../replay/?instance=${id}&model=${X.model}&channel=tts">Open it in the replay</a>, or see <a href="../benchmark/?instance=${id}&pictures=original">the pictures the models saw</a>.</p><ol class="log">${X.log.map(([r, w, t]) => `<li><b>${r}</b>${tag(w)}<span>${esc(t)}</span></li>`).join('')}<li><b>${X.action_round}</b>${tag('blind')}<b>${esc(X.action)}</b></li></ol></div></div>`;
}

/* ---------- start ---------- */
async function start() {
  const me = ++asked;
  hush(); S = S0(); $('#after').hidden = true;
  setQuery({game: id, seat: role});
  $$('#seats .pill').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === role));
  try { const g = await load(`play/${id}/${role}.json`); if (me === asked) { G = g; draw(); } } catch (e) { if (me === asked) fail($('#comm'), e); }
}
$('#again').innerHTML = icon('again') + 'Restart';
$('#again').onclick = start;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-opt],[data-key],[data-act],[data-seat]'); if (!b) return;
  if (b.dataset.seat) { role = b.dataset.seat; start(); $('.ttl').scrollIntoView({block: 'nearest'}); return; }
  if (b.dataset.act === 'again') return start();
  if (S.over || busy) return;
  if (b.dataset.act === 'cc') { S.cc = !S.cc; return draw(); }
  if (b.dataset.act === 'undo') { S.seq.pop(); return draw(); }
  if (b.dataset.key) return press(b.dataset.key).catch(x => fail($('#comm'), x));
  choose(+b.dataset.opt).catch(x => fail($('#comm'), x));
});
load('play/index.json').then(l => {
  games = l; if (!l.some(g => g.id === id)) id = l[0].id;
  seg($('#games'), l.map(g => [g.id, TASK[g.task][0]]), id, k => { id = k; start(); });
  pills($('#seats'), Object.entries(SEATS), role, r => { role = r; start(); });
  start();
}).catch(e => fail($('#comm'), e));
