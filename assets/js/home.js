import {$, esc, load, fail, say, hush, voiceBtn, pills, tag, sleep, mname, TASK, TASKS, BASE, pct} from './core.js';
import {taskIcon, icon} from './art.js';
$('.arr').innerHTML = icon('arrow');

/* ---------- hero ---------- */
const G = {id: 'wires-0063', m: 'qwen3omni_instruct'};   // the game quoted in "whose perspective"
$('#stage').innerHTML = `<div class="art"><img class="fig" src="${BASE}assets/figs/main.webp" width="1448" height="1086" alt="Three monkeys at their stations around a stone puzzle" fetchpriority="high">` +
  `<div class="lab l-deaf">${tag('deaf')}</div><div class="lab l-blind">${tag('blind')}</div><div class="lab l-mute">${tag('mute')}</div></div>`;

/* ---------- whose perspective ---------- */
// the perspective pictures, with the three monkeys as buttons (positions in % of the picture)
const SPOT = {deaf: [26, 8, 22, 30], blind: [10, 38, 24, 30], mute: [64, 40, 22, 28]};
$('#pvroom').innerHTML = `<img class="fig" id="pvimg" src="${BASE}assets/figs/perspective-deaf.webp" width="1448" height="1086" alt="">` +
  Object.entries(SPOT).map(([r, [x, y, w, h]]) => `<button class="spot" data-r="${r}" aria-label="${r.toUpperCase()}’s perspective" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`).join('');
['deaf', 'blind', 'mute'].forEach(r => { new Image().src = `${BASE}assets/figs/perspective-${r}.webp`; });   // no flash when switching
const VIEW = {
  deaf: ['DEAF sees the bomb and reads what MUTE writes. It hears nothing, not even whether its own words arrived.', [['eye', 'The bomb'], ['note', 'Notes from MUTE'], ['noear', 'No voices', 1], ['nosay', 'No manual', 1]], 'In round 3 of this game, DEAF had received', 'Cut W2', ''],
  blind: ['BLIND hears DEAF, and only BLIND can touch the bomb. It never sees the bomb, the manual or a note.', [['ear', 'DEAF’s voice'], ['hand', 'The bomb’s keys, by label'], ['noeye', 'No pictures', 1], ['noeye', 'No notes', 1]], 'In round 4 of this game, BLIND had just heard', 'Cut W2.', '3d'],
  mute: ['MUTE has the manual and hears both teammates. It cannot see the bomb, and its only output is a written note that DEAF alone can read.', [['book', 'The manual'], ['ear', 'The voices of DEAF and BLIND'], ['noeye', 'No bomb', 1], ['nosay', 'No voice', 1]], 'In round 2 of this game, MUTE had just heard', 'I see four wires: W1 is green, W2 is black, W3 is yellow, and W4 is white. The lamp is blue.', '1d']};
const ALT = {deaf: 'DEAF highlighted at the screen', blind: 'BLIND highlighted at the controls', mute: 'MUTE highlighted at the manual'};
const show = r => { hush(); document.querySelectorAll('#who .pill, #pvroom .spot').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === r)); const [t, s, k, q, c] = VIEW[r]; Object.assign($('#pvimg'), {src: `${BASE}assets/figs/perspective-${r}.webp`, alt: ALT[r]}); $('#pv').innerHTML = `<span class="tag ${r}">${r.toUpperCase()}’s view</span><p>${t}</p><ul class="sense">${s.map(([i, n, no]) => `<li class="${no ? 'no' : ''}">${icon(i)}${n}</li>`).join('')}</ul><div class="got"><small>${k}</small><q>${q}</q>${c ? voiceBtn(G.id, G.m, c) : ''}</div>`; };
pills($('#who'), [['deaf', 'DEAF'], ['blind', 'BLIND'], ['mute', 'MUTE']], 'deaf', show); show('deaf');
// the monkeys are buttons too
$('#pvroom').onclick = e => { const g = e.target.closest('.spot'); if (g) show(g.dataset.r); };

/* ---------- tasks, bars ---------- */
$('#tasks').innerHTML = TASKS.map(t => `<a href="benchmark/?task=${t}"><span>${taskIcon(t)}</span>${TASK[t][0]}</a>`).join('');
load('results/aggregate.json').then(a => {
  const rows = a.models.map(m => [m, a.runs[`${m}/tts`].win / 7]).sort((x, y) => y[1] - x[1]);
  $('#bars').innerHTML = rows.map(([m, v]) => `<div data-tip="${mname(m)}: ${Math.round(v * 7)} of 700 games defused with speech"><span>${mname(m)}</span><i style="width:${v / 60 * 100}%"></i><b>${pct(v)}%</b></div>`).join('');
}).catch(e => fail($('#bars'), e));

/* ---------- mini replay ---------- */
const M = {id: 'word-0001', m: 'gemma4_nothink'};
// the whole team, then whoever speaks or acts lights up (all four stacked, so they crossfade)
const SCENE = [['main', 'main'], ['deaf', 'perspective-deaf'], ['mute', 'perspective-mute'], ['blind', 'perspective-blind']];
$('#mini').innerHTML = `<div class="pic" id="mr">${SCENE.map(([k, f], i) => `<img class="fig s-${k}" src="${BASE}assets/figs/${f}.webp" width="1448" height="1086" alt="${i ? '' : 'The three monkeys at their stations'}" loading="lazy">`).join('')}<button class="bigplay" aria-label="Play this game with voices">${icon('play')}</button></div><div class="cap"><p><small>word-0001, Gemma 4 12B without thinking, speech</small>The screen says WRAP. The right key is H4.</p></div>`;
let playing = 0;
$('.bigplay').onclick = async () => {
  const me = ++playing, big = $('.bigplay'), cap = $('.mini .cap'), first = cap.innerHTML, svg = $('#mr');
  big.hidden = true;
  try {
    const g = (await load(`episodes/${M.id}.json`)).games[`${M.m}/tts`];
    const NAME = {d: 'deaf', m: 'mute', b: 'blind', a: 'blind'};
    for (const [r, w, s] of g.ev) {
      if (me !== playing) return;
      svg.dataset.lit = NAME[w];
      cap.innerHTML = `${tag(NAME[w])}<p><small>Round ${r}, ${w === 'a' ? 'action' : w === 'm' ? 'writes' : 'says'}</small>${esc(s)}</p><button class="icb" aria-label="Stop">${icon('x')}</button>`;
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
