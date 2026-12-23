import {$, $$, esc, load, fail, say, hush, voiceBtn, pills, tag, sleep, calm, mname, TASK, TASKS, BASE, pct} from './core.js';
import {room, fill, taskIcon, icon} from './art.js';
$('.arr').innerHTML = icon('arrow');

/* ---------- hero: four beats of a real game ---------- */
const G = {id: 'wires-0063', m: 'qwen3omni_instruct'};
const BEATS = [   // checked against the recording below; nothing is shown if a line does not match
  [1, 'd', 'I see four wires: W1 is green, W2 is black, W3 is yellow, and W4 is white. The lamp is blue.', 'deaf-blind deaf-mute', 'DEAF says it out loud'],
  [2, 'm', 'Cut W2', 'mute-deaf', 'MUTE looks it up and writes'], [3, 'd', 'Cut W2.', 'deaf-blind deaf-mute', 'DEAF reads the note to BLIND'], [4, 'a', 'cut(W2)', 'none', 'BLIND acts, and the bomb is defused']];
const stage = $('#stage');
stage.innerHTML = '<div class="art">' + room({id: 'hero', illustrated: true}) +
  `<div class="legend"><div class="lab l-deaf">${tag('deaf')}<p>Sees the bomb, reads notes, and speaks.</p></div><div class="lab l-blind">${tag('blind')}<p>Hears and speaks. Only BLIND can act.</p></div><div class="lab l-mute">${tag('mute')}<p>Reads the manual, hears both agents, and writes notes.</p></div></div></div>` +
  `<div class="beat"><p id="beat"><small>A real game, step by step</small>Loading</p><button class="icb" id="hold" aria-label="Pause the animation"></button></div>`;
(async () => {
  const g = (await load(`episodes/${G.id}.json`)).games[`${G.m}/tts`];
  const real = BEATS.filter(([r, w, s]) => g.ev.some(e => e[0] === r && e[1] === w && e[2] === s));
  if (real.length !== BEATS.length) throw Error('the hero lines no longer match the recording');
  let i = 0, on = !calm, tick = 0;
  const svg = $('#hero'), hold = $('#hold');
  const draw = () => { const [r, , s, lit, t] = BEATS[i]; svg.dataset.lit = lit; $('#beat').innerHTML = `<small>Round ${r} of a real game: ${t}</small>${esc(s)}`; hold.innerHTML = icon(on ? 'pause' : 'next'); hold.setAttribute('aria-label', on ? 'Pause the animation' : 'Next step'); };
  const run = async () => { const me = ++tick; while (on && me === tick) { await sleep(3600); if (!on || me !== tick) return; i = (i + 1) % BEATS.length; draw(); } };
  hold.onclick = () => { if (on) { on = false; draw(); } else { i = (i + 1) % BEATS.length; draw(); } };
  draw(); run();
})().catch(e => { console.error(e); $('.beat').remove(); });

/* ---------- whose perspective ---------- */
$('#pvroom').innerHTML = room({id: 'pvr', pick: true, illustrated: true});
const VIEW = {
  deaf: ['DEAF sees the bomb and reads what MUTE writes. It hears nothing, not even whether its own words arrived.', [['eye', 'The bomb'], ['note', 'Notes from MUTE'], ['noear', 'No voices', 1], ['nosay', 'No manual', 1]], 'In round 3 of this game, DEAF had received', 'Cut W2', ''],
  blind: ['BLIND hears DEAF, and only BLIND can touch the bomb. It never sees the bomb, the manual or a note.', [['ear', 'DEAF’s voice'], ['hand', 'The bomb’s keys, by label'], ['noeye', 'No pictures', 1], ['noeye', 'No notes', 1]], 'In round 4 of this game, BLIND had just heard', 'Cut W2.', '3d'],
  mute: ['MUTE has the manual and hears both teammates. It cannot see the bomb, and its only output is a written note that DEAF alone can read.', [['book', 'The manual'], ['ear', 'The voices of DEAF and BLIND'], ['noeye', 'No bomb', 1], ['nosay', 'No voice', 1]], 'In round 2 of this game, MUTE had just heard', 'I see four wires: W1 is green, W2 is black, W3 is yellow, and W4 is white. The lamp is blue.', '1d']};
const show = r => { hush(); $$('#who .pill, #pvr .station').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === r)); const [t, s, k, q, c] = VIEW[r]; Object.assign($('#pvr').dataset, {view: r, lit: {deaf: 'deaf-blind deaf-mute mute-deaf', blind: 'deaf-blind blind-mute', mute: 'deaf-mute blind-mute mute-deaf'}[r]}); $('#pv').innerHTML = `<span class="tag ${r}">${r.toUpperCase()}’s view</span><p>${t}</p><ul class="sense">${s.map(([i, n, no]) => `<li class="${no ? 'no' : ''}">${icon(i)}${n}</li>`).join('')}</ul><div class="got"><small>${k}</small><q>${q}</q>${c ? voiceBtn(G.id, G.m, c) : ''}</div>`; };
pills($('#who'), [['deaf', 'DEAF'], ['blind', 'BLIND'], ['mute', 'MUTE']], 'deaf', show); show('deaf');
// the monkeys are buttons too
$('#pvr').onclick = e => { const g = e.target.closest('[data-r]'); if (g) show(g.dataset.r); };
$('#pvr').onkeydown = e => { const g = e.target.closest('[data-r]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(g.dataset.r); } };

/* ---------- tasks, bars ---------- */
$('#tasks').innerHTML = TASKS.map(t => `<a href="${BASE}benchmark/?task=${t}"><span>${taskIcon(t)}</span>${TASK[t][0]}</a>`).join('');
load('results/aggregate.json').then(a => {
  const rows = a.models.map(m => [m, a.runs[`${m}/tts`].win / 7]).sort((x, y) => y[1] - x[1]);
  $('#bars').innerHTML = rows.map(([m, v]) => `<div data-tip="${mname(m)}: ${Math.round(v * 7)} of 700 games defused with speech"><span>${mname(m)}</span><i style="width:${v / 60 * 100}%"></i><b>${pct(v)}%</b></div>`).join('');
}).catch(e => fail($('#bars'), e));

/* ---------- mini replay ---------- */
const M = {id: 'word-0001', m: 'gemma4_nothink'};
$('#mini').innerHTML = `<div class="pic">${room({id: 'mr', illustrated: true})}<button class="bigplay" aria-label="Play this game with voices">${icon('play')}</button></div><div class="cap"><p><small>word-0001, Gemma 4 12B without thinking, speech</small>The screen says WRAP. The right key is H4.</p></div>`;
load('tasks/samples.json').then(s => { fill($('#hero'), s[G.id]); fill($('#pvr'), s[G.id]); fill($('#mr'), s[M.id]); }).catch(e => console.error(e));   // without it the scenes still work, with an empty screen
let playing = 0;
$('.bigplay').onclick = async () => {
  const me = ++playing, big = $('.bigplay'), cap = $('.mini .cap'), first = cap.innerHTML, svg = $('#mr');
  big.hidden = true;
  try {
    const g = (await load(`episodes/${M.id}.json`)).games[`${M.m}/tts`];
    const NAME = {d: 'deaf', m: 'mute', b: 'blind'}, LIT = {d: 'deaf-blind deaf-mute', m: 'mute-deaf', b: 'blind-mute', a: 'none'};
    for (const [r, w, s] of g.ev) {
      if (me !== playing) return;
      svg.dataset.lit = LIT[w];
      cap.innerHTML = `${tag(w === 'a' ? 'blind' : NAME[w])}<p><small>Round ${r}, ${w === 'a' ? 'action' : w === 'm' ? 'writes' : 'says'}</small>${esc(s)}</p><button class="icb" aria-label="Stop">${icon('x')}</button>`;
      $('button', cap).onclick = () => { playing++; hush(); end(); };
      const heard = 'db'.includes(w) && await say(M.id, M.m, r + w);
      if (!heard && me === playing) await sleep(w === 'a' ? 1500 : 900 + s.length * 32);
    }
    if (me !== playing) return;
    cap.innerHTML = `<p><small>Round ${g.n}</small><b>The bomb exploded.</b> BLIND pressed H2, the key for RAP. The right key was H4.</p>`;
    await sleep(5000); if (me === playing) end();
  } catch (e) { console.error(e); end(); }
  function end() { big.hidden = false; delete svg.dataset.lit; cap.innerHTML = first; }
};
