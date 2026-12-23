// Shared by every page: data access, names, voices, tooltips, header and footer.
import {face, logo, icon, wave} from './art.js';
export const BASE = document.documentElement.dataset.base || '';
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const sleep = ms => new Promise(r => setTimeout(r, ms));

const cache = {};
export const load = path => cache[path] ??= fetch(BASE + 'data/' + path).then(r => { if (!r.ok) throw Error(`${path}: ${r.status}`); return r.json(); }).catch(e => { delete cache[path]; throw e; });
export const fail = (el, e) => { console.error(e); el.innerHTML = `<p class="err">This part could not be loaded (${esc(e.message)}). If you opened the file directly, start a local server first.</p>`; };

export const MODELS = {
  gemma4_think: ['Gemma 4 12B', 'thinking'], qwen3omni_thinking: ['Qwen3-Omni 30B', 'Thinking'], nemotron_think: ['Nemotron 3 Nano Omni', 'thinking'],
  gemma4_nothink: ['Gemma 4 12B', 'no thinking'], qwen3omni_instruct: ['Qwen3-Omni 30B', 'Instruct'], minicpm_nothink: ['MiniCPM-o 4.5', 'no thinking'], nemotron_nothink: ['Nemotron 3 Nano Omni', 'no thinking'], lfm3: ['LFM3-Omni 2B', '']};
export const mname = m => MODELS[m].filter(Boolean).join(', ');
export const TASKS = ['wires', 'change', 'stroop', 'word', 'symbols', 'knob', 'maze'];
export const TASK = {
  wires: ['Wires', 'Find the lamp’s color in the manual. Cut the wire whose color is listed next to it.', 'the lamp and four wires', 'lamp color to wire color', 'cut(W?)', 'Cut the wire that the lamp color points to.'],
  change: ['Change', 'The bomb shows a copy of the manual’s picture with exactly one cell changed. Press that cell.', 'a 3 x 3 grid of colored shapes', 'the original grid', 'press(D?)', 'Press the one cell that differs from the original.'],
  stroop: ['Stroop', 'Each key is a color word printed in another ink. The manual says which of the two counts, and which color to find.', 'four color words in misleading ink', 'word or ink, and the color to find', 'press(C?)', 'Go by the word or by its ink, as the manual says.'],
  word: ['Word', 'Find the exact word from the screen in the manual and press the key marked in red. Some words sound the same.', 'one word on the screen', 'six words, each with its key', 'press(H?)', 'Find the exact word among words that sound alike.'],
  symbols: ['Symbols', 'Only one column holds all four symbols. Press the keys in that column’s order, top to bottom.', 'four keys with symbols', 'four columns of symbols', 'press(S?, S?, S?, S?)', 'Press four symbols in the order of one column.'],
  knob: ['Knob', 'Find the row with the same lights, then turn the knob to its three positions in order.', 'three lights and a knob', 'light patterns, each with three turns', 'turn(K?, K?, K?)', 'Turn the knob to three positions in order.'],
  maze: ['Maze', 'The bomb shows start and goal, but no walls. Find the matching maze and walk it without hitting a wall.', 'a start and a goal', 'three mazes with walls', 'press(M?, M?, ...)', 'Walk from start to goal through walls only MUTE sees.']};
export const ROLE = {d: 'deaf', m: 'mute', b: 'blind'};
export const COND = {tts: 'Speech', text: 'Transcript'};
// the poster's categories. said = DEAF had spoken every pressed label before BLIND acted
export const OUT = {
  W: ['Defused', 'win', 'Defused, on keys DEAF had said', 'BLIND pressed keys that DEAF had already spoken, and they were right.'],
  w: ['Defused', 'win', 'Defused, on keys never said', 'BLIND pressed the right keys although DEAF had not spoken them. Part of these are guesses.'],
  F: ['Exploded', 'lose', 'Exploded, on keys DEAF had said', 'BLIND pressed keys that DEAF had spoken, but they were wrong. DEAF may have passed on a wrong answer, or only described the bomb.'],
  f: ['Exploded', 'lose', 'Exploded, on keys never said', 'BLIND pressed keys that DEAF had never spoken.'],
  e: ['Exploded', 'lose', 'Exploded before hearing DEAF', 'BLIND acted before it had heard anything from DEAF.'],
  t: ['Timed out', 'to', 'No action in 20 rounds', 'Nobody touched the bomb within 20 rounds, which counts as a failure.']};
export const outcome = o => `<span class="res ${OUT[o][1]}">${icon({win: 'check', lose: 'boom', to: 'clock'}[OUT[o][1]])}${OUT[o][0]}</span>`;
export const tag = r => `<span class="tag ${r}">${r.toUpperCase()}</span>`;
export const no = id => +id.slice(-4);
export const iid = (t, n) => `${t}-${String(n).padStart(4, '0')}`;

/* ---------- header, footer ---------- */
const here = document.documentElement.dataset.page;
const NAV = [['overview', 'overview/', 'Overview'], ['benchmark', 'benchmark/', 'Benchmark'], ['play', 'play/', 'Playground'], ['replay', 'replay/', 'Replay'], ['results', 'results/', 'Results']];
const home = BASE || './';
const nav = `<nav aria-label="Main">${NAV.map(([k, h, n]) => `<a href="${BASE + h}"${k === here ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
$('header.top').innerHTML = `<div class="wrap"><a class="brand" href="${home}">${logo()}3uper Monkeys</a>${nav}</div>`;
const footer = $('footer');
if (footer) footer.innerHTML = `<div class="wrap"><a class="brand" href="${home}">${logo()}3uper Monkeys</a><p class="fine">A cooperative bomb-defusal benchmark for agents under modality asymmetry. Voices on this site are the experiment’s messages, synthesized again with the same Kokoro voices.</p><a href="https://huggingface.co/datasets/jingjin412/3uper-monkey">Dataset</a></div>`;

/* ---------- tooltip: any element with data-tip ---------- */
const tip = document.body.appendChild(Object.assign(document.createElement('div'), {id: 'tip'}));
tip.setAttribute('role', 'status');
const put = (el, x, y) => { tip.textContent = el.dataset.tip; const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.transform = `translate(${Math.max(8, Math.min(innerWidth - w - 8, x - w / 2))}px,${y - h - 14 < 8 ? y + 20 : y - h - 14}px)`; tip.style.opacity = 1; };
addEventListener('pointermove', e => { const el = e.target.closest?.('[data-tip]'); el ? put(el, e.clientX, e.clientY) : (tip.style.opacity = 0); });
addEventListener('focusin', e => { const el = e.target.closest?.('[data-tip]'); if (el && el.matches(':focus-visible')) { const b = el.getBoundingClientRect(); put(el, b.x + b.width / 2, b.y); } else tip.style.opacity = 0; });
addEventListener('scroll', () => { tip.style.opacity = 0; }, {passive: true});

/* ---------- voices ---------- */
const players = {}; let now = null;
export const hasVoice = async (id, model) => !!(await load('audio.json'))[`${id}/${model}`];
export const hush = () => { if (now) { now.a.pause(); clearTimeout(now.t); now.el?.classList.remove('playing'); const d = now.done; now = null; d(false); } };
/** Plays one message, for example say('wires-0063', 'qwen3omni_instruct', '1d'). Resolves true at its end, false if there is no file or it was stopped. */
export async function say(id, model, clip, el, rate = 1) {
  hush();
  const f = (await load('audio.json'))[`${id}/${model}`], c = f?.clips[clip];
  if (!c) return false;
  const a = players[f.file] ??= new Audio(BASE + f.file);
  return new Promise(async done => {
    now = {a, el, done}; const mine = now;
    try {
      if (a.readyState < 1) await new Promise((ok, no) => { a.addEventListener('loadedmetadata', ok, {once: true}); a.addEventListener('error', no, {once: true}); a.load(); });
      if (now !== mine) return;
      a.currentTime = c[0]; a.playbackRate = rate; await a.play();
      if (now !== mine) { a.pause(); return; }
      el?.classList.add('playing');
      const stop = () => { if (now !== mine) return; if (a.currentTime >= c[0] + c[1] - .03 || a.ended) { a.pause(); el?.classList.remove('playing'); now = null; done(true); } else mine.t = setTimeout(stop, 60); };
      stop();
    } catch (e) { if (now === mine) { now = null; el?.classList.remove('playing'); done(false); } }
  });
}
export const voiceBtn = (id, model, clip, who = 'deaf', label = 'Listen') => `<button class="voice ${who}" data-voice="${id}/${model}/${clip}">${wave(9)}${label}</button>`;
addEventListener('click', e => { const b = e.target.closest?.('[data-voice]'); if (!b) return; if (b.classList.contains('playing')) return hush(); const [i, m, c] = b.dataset.voice.split('/'); say(i, m, c, b); });

export const pills = (el, list, on, pick) => {
  el.innerHTML = list.map(([k, n]) => `<button class="pill" data-r="${k}" aria-pressed="${k === on}">${k === 'all' ? icon('eye') : face(k)}${n}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('.pill'); if (!b || b.disabled) return; $$('.pill', el).forEach(x => x.setAttribute('aria-pressed', x === b)); pick(b.dataset.r); };
};
export const seg = (el, list, on, pick) => {
  el.innerHTML = list.map(([k, n]) => `<button data-k="${k}" aria-pressed="${k === on}">${n}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('button', el).forEach(x => x.setAttribute('aria-pressed', x === b)); pick(b.dataset.k); };
};
export const query = () => Object.fromEntries(new URLSearchParams(location.search));
export const setQuery = q => history.replaceState(null, '', '?' + new URLSearchParams(Object.entries(q).filter(([, v]) => v !== '' && v != null)));
export const save = (name, text, type = 'text/plain') => { const a = Object.assign(document.createElement('a'), {href: URL.createObjectURL(new Blob([text], {type})), download: name}); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
export const copyLink = async b => { let ok = true; try { await navigator.clipboard.writeText(location.href); } catch { ok = false; } const t = b.innerHTML; b.innerHTML = ok ? icon('check') + 'Copied' : 'Copy it from the address bar'; setTimeout(() => { b.innerHTML = t; }, 1800); };
export const pct = x => (Math.round(x * 10) / 10).toFixed(1);
