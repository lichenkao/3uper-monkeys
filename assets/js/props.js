// The bomb and the manual, drawn as vectors from the puzzle data (data/tasks/<task>/instances.json), in the style of the design guide.
//   deviceArt   the bomb module on its machine wall     monitorArt   DEAF's monitor with the bomb on it
//   manualArt   the manual page, full size              screenIn / pageIn   the same puzzle, tiny, inside the shared scene
// Everything that decides the answer is drawn from the data. Nothing here knows the answer.
import {monkey} from './monkeys.js';
const L = '#38211a', INK = '#33241d', SLATE = '#2f3b4c';
const COL = {red: '#cf4b36', green: '#5f9a48', blue: '#4a7cc0', yellow: '#ecbd3c', purple: '#8d63b3', white: '#fffdf8', black: '#3a3431'};
const LITE = {red: '#f58570', green: '#86cf79', blue: '#86b6f4', yellow: '#f7d566', purple: '#c9a3ee'};   // the same colors as ink on a dark key
const cap = s => s[0].toUpperCase() + s.slice(1);
const f = n => +n.toFixed(1);
const text = (x, y, s, size, o = {}) => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" font-family="${o.mono ? 'ui-monospace,Menlo,Consolas,monospace' : o.serif ? "'Source Serif 4',Georgia,serif" : "'Source Sans 3',Arial,sans-serif"}" font-weight="${o.w || 600}" fill="${o.fill || INK}" text-anchor="${o.a || 'middle'}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.len ? ` textLength="${o.len}" lengthAdjust="spacingAndGlyphs"` : ''}>${s}</text>`;
const box = (x, y, w, h, r, fill, sw = 4, st = L) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fill}" stroke="${st}" stroke-width="${sw}"/>`;
const line = (d, sw = 4, st = L, more = '') => `<path d="${d}" fill="none" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const arrow = (x, y, len = 40, sw = 4, st = L) => line(`M${x} ${y}h${len}m${-sw * 2.6} ${-sw * 2.3}l${sw * 2.6} ${sw * 2.3}l${-sw * 2.6} ${sw * 2.3}`, sw, st);

/* ---------- the shapes, each in a box of radius 44 ---------- */
const star = Array.from({length: 10}, (_, i) => { const r = i % 2 ? 19 : 45, a = -Math.PI / 2 + i * Math.PI / 5; return `${f(r * Math.cos(a))} ${f(r * Math.sin(a) + 3)}`; }).join('L');
const spiral = 'M' + Array.from({length: 46}, (_, i) => { const a = i / 45 * Math.PI * 5.1, r = 3 + 37 * i / 45; return `${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`; }).join('L');
const PATH = {
  circle: 'M-37 0A37 37 0 1 1 37 0A37 37 0 1 1 -37 0Z', square: 'M-33 -33H33V33H-33Z', diamond: 'M0 -44L34 0L0 44L-34 0Z', triangle: 'M0 -38L42 33H-42Z',
  cross: 'M-14 -39H14V-14H39V14H14V39H-14V14H-39V-14H-14Z', star: `M${star}Z`, drop: 'M0 -44C12 -20 30 -6 30 14A30 30 0 0 1 -30 14C-30 -6 -12 -20 0 -44Z',
  heart: 'M0 38C-62 -2 -40 -42 -18 -36C-8 -34 -2 -26 0 -18C2 -26 8 -34 18 -36C40 -42 62 -2 0 38Z', arrow: 'M0 -43L35 -6H14V41H-14V-6H-35Z', bolt: 'M12 -45L-28 8H-5L-13 45L28 -11H5Z'};
export function sym(kind, x, y, r, fill, sw = 4) {
  const k = r / 44, w = f(sw / k), at = `<g transform="translate(${f(x)} ${f(y)}) scale(${k.toFixed(3)})" stroke-linejoin="round" stroke-linecap="round">`;
  if (kind === 'spiral') return `${at}<path d="${spiral}" fill="none" stroke="${fill}" stroke-width="8.500"/></g>`;
  if (kind === 'eye') return `${at}<path d="M-46 0Q0 -48 46 0Q0 48 -46 0Z" fill="#fffdf8" stroke="${fill}" stroke-width="7"/><circle r="15" fill="${fill}"/></g>`;
  return `${at}<path d="${PATH[kind]}" fill="${fill}" stroke="${L}" stroke-width="${w}"/></g>`;
}
const bulb = (x, y, r, c, sw = 4) => `<circle cx="${x}" cy="${y}" r="${f(r * 1.36)}" fill="${c}" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${L}" stroke-width="${sw}"/><path d="M${f(x - r * .5)} ${f(y - r * .1)}A${f(r * .55)} ${f(r * .55)} 0 0 1 ${f(x - r * .05)} ${f(y - r * .55)}" fill="none" stroke="#fff" stroke-width="${f(r * .2)}" stroke-linecap="round" opacity=".8"/>`;
const light = (x, y, r, on, sw = 3) => on === 'on' ? bulb(x, y, r, '#ffd24d', sw) : `<circle cx="${x}" cy="${y}" r="${r}" fill="#4b5665" stroke="${L}" stroke-width="${sw}"/>`;
const wire = (x1, x2, y, c, i, w) => { const d = `M${x1} ${y}C${x1 + (x2 - x1) * .3} ${y + [16, -14, 13, -16][i]} ${x1 + (x2 - x1) * .7} ${y - [14, -15, 16, -12][i]} ${x2} ${y}`; return line(d, w + 8, L) + line(d, w, COL[c]) + line(d, w * .22, '#fff', ` opacity="${c === 'white' ? 0 : .4}" transform="translate(0 ${-w * .2})"`); };
const DEG = [0, -90, 0, 90, 180];                                                        // K1 up, K2 right, K3 down, K4 left
const dial = (x, y, r, deg, sw = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8a7565" stroke="${L}" stroke-width="${sw}"/><circle cx="${x}" cy="${y}" r="${f(r * .74)}" fill="#a38c79"/><g transform="translate(${x} ${y}) rotate(${deg})">`;
const four = [[0, 0], [1, 0], [0, 1], [1, 1]];

/* ---------- what the live module shows, in a 420 x 400 box. t: tiny, for the scene (no labels, thicker lines) ---------- */
const BOMB = {
  wires: ({lamp, wires}, t) => t
    ? bulb(210, 62, 42, COL[lamp], 10) + wires.map((c, i) => wire(26, 394, 158 + i * 68, c, i, 26)).join('')
    : text(210, 26, 'LAMP', 21, {ls: 2}) + bulb(210, 74, 31, COL[lamp]) + box(0, 128, 420, 270, 16, '#efe5d3') +
      wires.map((c, i) => { const y = 166 + i * 65; return wire(104, 372, y, c, i, 15) + [86, 368].map(x => box(x, y - 17, 24, 34, 5, '#8d96a3')).join('') + text(44, y + 10, 'W' + (i + 1), 29, {w: 700}); }).join(''),
  change: ({grid}, t) => (t ? line('M140 14V386M280 14V386M14 133H406M14 267H406', 9, '#7c90ab') : '') + grid.map(([s, c], i) => {
    const x = i % 3, y = i / 3 | 0;
    return t ? `${c === 'white' ? `<rect x="${x * 140 + 9}" y="${y * 133 + 9}" width="122" height="116" fill="#cfd9e6"/>` : ''}${sym(s, x * 140 + 70, y * 133 + 67, 44, COL[c], 9)}`
      : box(x * 141 + 3, y * 134 + 2, 132, 126, 10, '#dde5ee') + text(x * 141 + 13, y * 134 + 25, 'D' + (i + 1), 20, {a: 'start', w: 700, fill: '#53606f'}) + sym(s, x * 141 + 72, y * 134 + 71, 39, COL[c]);
  }).join(''),
  stroop: ({words, inks}, t) => four.map(([c, r], i) => {
    const x = c * 214, y = r * 206, w = 206, h = t ? 186 : 158, s = words[i].toUpperCase();
    return box(x, y + 9, w, h, 20, '#1c2430', t ? 9 : 4) + box(x, y, w, h, 20, SLATE, t ? 9 : 4) + text(x + w / 2, y + h / 2 + 17, s, t ? 54 : 48, {w: 700, fill: LITE[inks[i]], len: s.length > 5 ? 172 : 0}) + (t ? '' : text(x + w / 2, y + 195, 'C' + (i + 1), 25, {w: 700}));
  }).join(''),
  word: ({word}, t) => box(0, 0, 420, t ? 164 : 146, 16, '#1d3326', t ? 10 : 5) + box(13, 13, 394, t ? 138 : 120, 8, '#24402f', 0) + text(210, t ? 114 : 100, word, word.length > 6 ? 78 : 88, {mono: 1, w: 700, fill: '#9fe88f', ls: 4, len: word.length > 6 ? 376 : 0}) +
    four.map(([c, r], i) => { const x = c * 214, y = (t ? 190 : 176) + r * 108; return box(x, y + 9, 206, 90, 16, '#c9b592', t ? 9 : 4) + box(x, y, 206, 88, 16, '#f6ecd8', t ? 9 : 4) + (t ? '' : text(x + 103, y + 57, 'H' + (i + 1), 36, {w: 700})); }).join(''),
  symbols: ({keys}, t) => four.map(([c, r], i) => {
    const x = c * 214, y = r * 204;
    return box(x, y + 9, 206, 182, 20, '#c9b592', t ? 9 : 4) + box(x, y, 206, 182, 20, '#f6ecd8', t ? 9 : 4) + sym(keys[i], x + (t ? 103 : 112), y + 92, t ? 66 : 56, '#4a3329', 1) + (t ? '' : text(x + 16, y + 34, 'S' + (i + 1), 25, {a: 'start', w: 700, fill: '#6b5a4b'}));
  }).join(''),
  knob: ({lights}, t) => (t ? '' : text(210, 24, 'LIGHTS', 21, {ls: 2})) + box(66, t ? 0 : 38, 288, t ? 112 : 78, t ? 40 : 30, SLATE, t ? 10 : 4) + lights.map((o, i) => light(130 + i * 80, t ? 56 : 77, t ? 30 : 23, o, t ? 7 : 4)).join('') +
    `${dial(210, 262, t ? 112 : 84, -45, t ? 10 : 5)}<path d="M0 ${t ? -26 : -20}V${t ? -88 : -66}" stroke="#fffaf0" stroke-width="${t ? 20 : 12}" stroke-linecap="round"/></g>` +
    (t ? '' : [[210, 166, 'K1'], [332, 272, 'K2'], [210, 384, 'K3'], [88, 272, 'K4']].map(([x, y, s]) => text(x, y, s, 30, {w: 700})).join('')),
  maze: ({start, goal}, t) => {
    const g = t ? 118 : 82, o = t ? [92, 82] : [128, 118], m = t ? 4 : 0, B = t ? [6, 0, 408, 400] : [82, 72, 256, 256], at = ([r, c]) => [o[0] + (c - 1) * g, o[1] + (r - 1) * g];
    return box(...B, 18, SLATE, t ? 10 : 5) + [1, 2, 3].flatMap(r => [1, 2, 3].map(c => { const [x, y] = at([r, c]); return `<circle cx="${x}" cy="${y}" r="${5 + m}" fill="#8b9bb0"/>`; })).join('') +
      sym('circle', ...at(start), t ? 44 : 29, COL.green, t ? 8 : 3) + sym('triangle', ...at(goal), t ? 48 : 31, COL.red, t ? 8 : 3) +
      (t ? '' : [1, 2, 3].map(i => text(o[0] + (i - 1) * g, 66, i, 18, {fill: '#5b5048'}) + text(70, o[1] + 6 + (i - 1) * g, i, 18, {fill: '#5b5048'})).join('') +
        [[210, 26, 0, 'M1', 254, 34], [384, 200, 90, 'M2', 384, 252], [210, 374, 180, 'M3', 254, 382], [36, 200, 270, 'M4', 36, 252]].map(([x, y, d, s, a, b]) => `<circle cx="${x}" cy="${y}" r="25" fill="#f6ecd8" stroke="${L}" stroke-width="4"/><path transform="translate(${x} ${y}) rotate(${d})" d="M0 -12L12 9H-12Z" fill="${INK}"/>` + text(a, b, s, 26, {w: 700, a: a === 254 ? 'start' : 'middle'})).join(''));
  }};

/* ---------- the manual ---------- */
const RULE = {   // the words on the experiment's manual pages; *x* is highlighted there too
  wires: 'Look at the colour of the LAMP on the bomb and find it in the table. Cut the *one* wire whose colour is listed next to it.',
  change: 'Below is the ORIGINAL picture. The bomb’s screen shows a copy in which exactly *ONE* cell is different: another *shape* or another *colour*. Press that cell.',
  stroop: 'Each key shows a colour WORD printed in an INK colour, and the two never match. The sign below says whether the *word* or the *ink* counts, and which colour to find: press that key.',
  word: 'The bomb’s screen shows one of the words below. Find that *exact* word: its small keypad shows the four keys as they sit on the bomb, and the key marked in *red* is the one to press.',
  symbols: 'Exactly *one* column holds all four keypad symbols. Press the four keys in that column’s order, *top to bottom*.',
  knob: 'Find the row whose three lights match the LIGHTS on the bomb (left to right). Turn the knob *three times*, in the row’s order (1st, 2nd, 3rd): each time to the mark that the small knob points at.',
  maze: 'The bomb’s screen shows the start (green circle) and the goal (red triangle), but *not* the walls. Find the maze below with the *same* start and goal, then press the arrows to walk from the start to the goal. Any route works, but walking into a wall explodes the bomb.'};
const wrap = (s, n, first) => s.split(' ').reduce((l, w) => { (l.at(-1) + ' ' + w).replaceAll('*', '').length > (l.length > 1 ? n : first) ? l.push(w) : l.push((l.pop() + ' ' + w).trim()); return l; }, ['']);
const mini4 = (x, y, s, on, sw = 3) => four.map(([c, r], i) => box(x + c * s, y + r * s, s - 5, s - 5, 5, i + 1 === on ? COL.red : '#f1eadd', sw)).join('');
const swatch = (x, y, c, w = 58, h = 20, sw = 3) => box(x, y - h / 2, w, h, h / 2.4, COL[c], sw);
/** One maze, cells of size g with the top left corner at (x, y). Every pair of neighbours that is not "open" gets a wall. */
function maze({start, goal, open}, x, y, g, sw, r) {
  const ok = (a, b) => open.some(o => o.join() === [...a, ...b].join() || o.join() === [...b, ...a].join()), at = ([r, c]) => [x + (c - .5) * g, y + (r - .5) * g];
  let d = '', dots = '';
  for (let i = 1; i < 4; i++) for (let j = 1; j < 4; j++) {
    const [cx, cy] = at([i, j]); dots += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(g * .04)}" fill="#a99a89"/>`;
    if (j < 3 && !ok([i, j], [i, j + 1])) d += `M${f(x + j * g)} ${f(y + (i - 1) * g)}v${g}`;
    if (i < 3 && !ok([i, j], [i + 1, j])) d += `M${f(x + (j - 1) * g)} ${f(y + i * g)}h${g}`;
  }
  return `<rect x="${x}" y="${y}" width="${3 * g}" height="${3 * g}" fill="#fffdf8"/>` + dots + sym('circle', ...at(start), r, COL.green, sw * .45) + sym('triangle', ...at(goal), r * 1.08, COL.red, sw * .45) + `<path d="${d}M${x} ${y}h${3 * g}v${3 * g}h${-3 * g}z" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// each draws below y = 0 in a box 760 wide and h high
const PAGE = {
  wires: ({table}, h) => {
    const x = 90, w = 580, rh = Math.min(66, (h - 50) / 4), y0 = 48;
    return text(x + 145, 30, 'LAMP', 21, {ls: 2}) + text(x + 435, 30, 'CUT THE WIRE', 21, {ls: 2}) + line(`M${x} ${y0 - 4}h${w}M${x + 290} 6V${y0 + rh * 4}`, 2.5, '#8d7a68') + table.map(([a, b], i) => {
      const y = y0 + rh * (i + .5);
      return bulb(x + 58, y, 16, COL[a], 3) + text(x + 96, y + 10, cap(a), 31, {a: 'start', serif: 1}) + arrow(x + 262, y, 50) + wire(x + 340, x + 410, y, b, i, 10).replace(/C(\S+) (\S+) (\S+) (\S+)/g, (_, p, q, s, u) => `C${p} ${f(y + (q - y) * .4)} ${s} ${f(y + (u - y) * .4)}`) + text(x + 434, y + 10, cap(b), 31, {a: 'start', serif: 1}) + line(`M${x} ${f(y0 + rh * (i + 1))}h${w}`, 1.8, '#b9a894');
    }).join('');
  },
  change: ({original}, h) => {
    const g = Math.min(118, h / 3), x = 380 - 1.5 * g;
    return text(x - 26, 28, 'ORIGINAL', 21, {a: 'end', ls: 2}) + original.map(([s, c], i) => { const a = x + i % 3 * g, b = (i / 3 | 0) * g; return box(a, b, g, g, 3, '#dde5ee', 3.5) + text(a + 8, b + 20, 'D' + (i + 1), 17, {a: 'start', w: 700, fill: '#53606f'}) + sym(s, a + g / 2 + 5, b + g / 2 + 4, g * .31, COL[c], 3.5); }).join('');
  },
  stroop: ({by, color}, h) => {
    const y = Math.max(0, h / 2 - 105);
    return box(60, y, 640, 190, 18, '#fffdf8', 3.5) + text(210, y + 42, 'WHAT COUNTS', 21, {ls: 2}) + text(545, y + 42, 'COLOUR TO FIND', 21, {ls: 2}) + box(118, y + 66, 184, 84, 42, '#f3cf6b', 4) + text(210, y + 122, by.toUpperCase(), 42, {w: 700}) + arrow(336, y + 108, 76, 5) + box(446, y + 66, 198, 84, 16, COL[color], 4) + text(545, y + 178, '', 20) + text(545, y + 120, cap(color), 34, {serif: 1, w: 700, fill: color === 'yellow' ? INK : '#fff'});
  },
  word: ({entries}, h) => entries.map(([w, k], i) => {
    const rh = Math.min(100, h / 3), x = i % 2 * 390, y = (i / 2 | 0) * rh;
    return box(x, y, 370, rh - 12, 14, '#fffdf8', 3) + text(x + 112, y + rh / 2 + 6, w, 35, {serif: 1, w: 700, ls: 1}) + arrow(x + 214, y + rh / 2 - 6, 40) + mini4(x + 284, y + rh / 2 - 6 - 33.5, 36, k);
  }).join(''),
  symbols: ({columns}, h) => columns.map((c, i) => {
    const x = 20 + i * 184, rh = (h - 34) / 6;
    return text(x + 84, 20, 'column ' + (i + 1), 21, {fill: '#6b5a4b'}) + box(x, 32, 168, rh * 6, 12, '#fffdf8', 3.5) + c.map((s, j) => (j ? line(`M${x} ${f(32 + rh * j)}h168`, 2, '#b9a894') : '') + sym(s, x + 84, 32 + rh * (j + .5), rh * .38, '#4a3329', 1)).join('');
  }).join(''),
  knob: ({rows}, h) => {
    const rh = Math.min(72, (h - 40) / 4), x = 90, y0 = 38;
    return text(x + 140, 25, 'LIGHTS', 21, {ls: 2}) + ['1st', '2nd', '3rd'].map((s, i) => text(x + 336 + i * 104, 25, s, 23)).join('') + line(`M${x} ${y0}h590M${x + 280} 4V${f(y0 + rh * 4)}`, 2.5, '#8d7a68') + rows.map((r, i) => {
      const y = y0 + rh * (i + .5);
      return box(x + 52, y - 23, 176, 46, 22, SLATE, 3) + r.lights.map((o, j) => light(x + 92 + j * 48, y, 13, o, 2.5)).join('') + r.turns.map((k, j) => `${dial(x + 336 + j * 104, y, 25, DEG[k], 3)}<path d="M-9 0H15M7 -7L16 0L7 7" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('') + line(`M${x} ${f(y0 + rh * (i + 1))}h590`, 1.8, '#b9a894');
    }).join('');
  },
  maze: ({mazes}, h) => mazes.map((m, i) => { const g = Math.min(74, (h - 44) / 3), x = 128 + i * 252 - 1.5 * g; return text(128 + i * 252, 18, 'maze ' + (i + 1), 21, {fill: '#6b5a4b'}) + [1, 2, 3].map(k => text(x + (k - .5) * g, 38, k, 16, {fill: '#7d6b5b'}) + text(x - 14, 49 + (k - .5) * g, k, 16, {fill: '#7d6b5b'})).join('') + maze(m, x, 44, g, 7, g * .27); }).join('')};
const NAME = {wires: 'Wires', change: 'Change', stroop: 'Stroop', word: 'Word', symbols: 'Symbols', knob: 'Knob', maze: 'Maze'};

/* ---------- in words, for screen readers ---------- */
const cells = l => l.map(([s, c], i) => `D${i + 1} ${c} ${s}`).join(', ');
const SAYB = {
  wires: b => `Lamp ${b.lamp}. ${b.wires.map((c, i) => `W${i + 1} ${c}`).join(', ')}`, change: b => cells(b.grid), stroop: b => b.words.map((w, i) => `C${i + 1} says ${w} in ${b.inks[i]} ink`).join(', '), word: b => `The screen says ${b.word}. Keys H1 to H4`,
  symbols: b => b.keys.map((k, i) => `S${i + 1} ${k}`).join(', '), knob: b => `Lights ${b.lights.join(', ')}. A knob with marks K1 up, K2 right, K3 down, K4 left`, maze: b => `Start at row ${b.start[0]}, column ${b.start[1]}. Goal at row ${b.goal[0]}, column ${b.goal[1]}. M1 up, M2 right, M3 down, M4 left`};
const SAYM = {
  wires: m => m.table.map(([a, b]) => `lamp ${a}: cut ${b}`).join(', '), change: m => cells(m.original), stroop: m => `The ${m.by} counts. Find ${m.color}`, word: m => m.entries.map(([w, k]) => `${w}: H${k}`).join(', '), symbols: m => m.columns.map((c, i) => `Column ${i + 1}: ${c.join(', ')}`).join('. '),
  knob: m => m.rows.map(r => `lights ${r.lights.join(', ')}: turn ${r.turns.map(t => ['', 'up', 'right', 'down', 'left'][t]).join(', ')}`).join('. '),
  maze: m => m.mazes.map((z, i) => `Maze ${i + 1}: start row ${z.start}, goal row ${z.goal}, open steps ${z.open.map(o => `${o[0]},${o[1]} to ${o[2]},${o[3]}`).join('; ')}`.replace(/(start|goal) row (\d),(\d)/g, '$1 row $2 column $3')).join('. ')};
export const bombText = (t, b) => SAYB[t](b);
export const manualText = (t, m) => `${RULE[t].replaceAll('*', '')} ${SAYM[t](m)}`;
const svg = (vb, label, body, cls) => `<svg class="${cls}" viewBox="${vb}" role="img" aria-label="${label}">${body}</svg>`;

/* ---------- full pictures ---------- */
const bolt = (x, y, a) => `<circle cx="${x}" cy="${y}" r="17" fill="#6d7683" stroke="${L}" stroke-width="4"/><path d="M-9 0H9M0 -9V9" transform="translate(${x} ${y}) rotate(${a})" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`;
const WALL = `<rect width="1000" height="640" fill="#5a6472"/><path d="M0 0H1000V74H0zM0 566H1000V640H0z" fill="#4d5664"/><path d="M0 74H1000M0 566H1000M150 74V566M850 74V566" stroke="#3b4350" stroke-width="5"/>` +
  [[24, 118], [24, 424], [876, 128], [876, 400]].map(([x, y]) => box(x, y, 100, 96, 14, '#6b7584', 5) + box(x + 26, y + 26, 48, 44, 8, '#454e5b', 4)).join('') +
  [['M74 214C52 300 104 330 74 424', COL.red], ['M926 224C950 300 900 330 926 400', COL.yellow], ['M124 470C176 486 176 520 230 520', COL.blue]].map(([d, c]) => line(d, 27, L) + line(d, 18, c) + line(d, 4, '#fff', ' opacity=".35" transform="translate(-4 0)"')).join('') +
  [40, 500, 960].map(x => `<circle cx="${x}" cy="36" r="9" fill="#6d7683" stroke="#3b4350" stroke-width="4"/><circle cx="${x}" cy="604" r="9" fill="#6d7683" stroke="#3b4350" stroke-width="4"/>`).join('');
const PLATE = '<path d="M222 40H778L812 74V566L778 600H222L188 566V74Z" transform="translate(0 12)" fill="#3f4753"/>' + `<path d="M222 40H778L812 74V566L778 600H222L188 566V74Z" fill="#aab2be" stroke="${L}" stroke-width="7" stroke-linejoin="round"/><path d="M230 58H770L794 82V558L770 582H230L206 558V82Z" fill="#bcc3cd"/>` +
  line('M762 152l22 -22M762 172l30 -30M762 192l30 -30', 6, '#6d7683') + bolt(236, 90, 20) + bolt(764, 90, 65) + bolt(236, 550, 40) + bolt(764, 550, 5);
/** The live module of the bomb, 1000 x 640. */
export const deviceArt = (task, bomb, label = '') => svg('0 0 1000 640', label || `The bomb. ${bombText(task, bomb)}`, WALL + PLATE + `<g transform="translate(269.500 100) scale(1.1)">${BOMB[task](bomb)}</g>`, 'prop');
/** DEAF's monitor, 760 x 590. */
export const monitorArt = (task, bomb) => svg('0 0 760 590', `The bomb you see. ${bombText(task, bomb)}`,
  `<path d="M318 520h124l22 48h-168z" fill="#3a4a63" stroke="${L}" stroke-width="7" stroke-linejoin="round"/>` + box(10, 16, 740, 524, 34, '#24334a', 7) + box(6, 6, 736, 522, 34, '#3a4b68', 7) + box(38, 36, 672, 462, 16, '#8fb2c4', 6) + `<path d="M44 300L330 40H470L44 430Z" fill="#fff" opacity=".13"/>` + box(136, 48, 476, 438, 18, '#fffaf0', 5) + `<g transform="translate(169 72) scale(.975)">${BOMB[task](bomb)}</g>`, 'prop');
const ring = y => `<path d="M104 ${y}C104 ${y - 28} 44 ${y - 34} 40 ${y - 4}C38 ${y + 14} 60 ${y + 20} 74 ${y + 12}" fill="none" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M104 ${y}C104 ${y - 28} 44 ${y - 34} 40 ${y - 4}C38 ${y + 14} 60 ${y + 20} 74 ${y + 12}" fill="none" stroke="#b9bfc7" stroke-width="7" stroke-linecap="round"/><circle cx="104" cy="${y + 2}" r="9" fill="${L}"/>`;
const DESK = `<rect width="1000" height="640" fill="#b98056"/><path d="M0 128H1000M0 262H1000M0 392H1000M0 520H1000" stroke="#9c6640" stroke-width="5"/><path d="M40 60q90 12 170 0M700 196q110 14 220 0M20 330q50 8 90 0M860 458q60 10 120 0M60 584q90 10 200 0" fill="none" stroke="#a87049" stroke-width="5" stroke-linecap="round"/>`;
const SHEET = `<path d="M84 34H948Q962 34 962 48V606Q962 620 948 620H84Q70 620 70 606V48Q70 34 84 34Z" fill="#000" opacity=".16" transform="translate(6 10)"/><g transform="rotate(1.100 500 320)">${box(74, 28, 884, 588, 14, '#e6d7ba', 5)}</g><g transform="rotate(-.6 500 320)">${box(70, 28, 884, 588, 14, '#f2e7cf', 5)}</g>` + box(66, 26, 884, 588, 14, '#fffaee', 5) +
  '<path d="M150 48H906Q908 66 926 68V572Q908 574 906 592H150Q148 574 130 572V68Q148 66 150 48Z" fill="none" stroke="#a08a74" stroke-width="2.500"/>' + [150, 320, 490].map(ring).join('');
/** The manual page, 1000 x 640. bare: without the desk around it. */
export function manualArt(task, manual, {bare = false, label = ''} = {}) {
  const lines = wrap(RULE[task], 66, 54), y = 160, h0 = y + lines.length * 31 + 4;
  const rule = lines.map((l, i) => `<text x="160" y="${y + i * 31}" font-size="27" font-weight="400" font-family="'Source Sans 3',Arial,sans-serif" fill="${INK}">${l.replace(/\*([^*]+)\*/g, '<tspan font-weight="700" fill="#a63f22">$1</tspan>')}</text>`).join('');
  return svg(bare ? '30 14 942 616' : '0 0 1000 640', label || `The manual. ${manualText(task, manual)}`, (bare ? '' : DESK) + SHEET + text(160, 104, `${NAME[task]} Module`, 44, {serif: 1, w: 700, a: 'start', fill: '#4d2b1f'}) + line('M160 122H770', 2.5, '#8d7a68') +
    `<g transform="translate(800 54) scale(.125)">${monkey('mute')}</g>` + rule + `<g transform="translate(150 ${h0})">${PAGE[task](manual, 574 - h0)}</g>`, 'prop');
}

/* ---------- tiny, for the shared scene ---------- */
/** The puzzle on DEAF's screen, 420 x 400. */
export const screenIn = (task, bomb) => BOMB[task](bomb, true);
const words = (y, n) => Array.from({length: n}, (_, i) => line(`M14 ${y + i * 24}h${i === n - 1 ? 90 : 152}`, 7, '#cdb793')).join('');
/** The open book: [left page, right page], 180 x 140 each. */
const TINY = {
  wires: ({table}) => [0, 2].map(k => table.slice(k, k + 2).map(([a, b], i) => `<circle cx="32" cy="${36 + i * 68}" r="19" fill="${COL[a]}" stroke="${L}" stroke-width="7"/>${arrow(66, 36 + i * 68, 32, 6)}${swatch(116, 36 + i * 68, b, 54, 27, 7)}`).join('')),
  change: ({original}) => [words(20, 5), line('M66 8V132M114 8V132M20 49H160M20 91H160', 5, '#8fa1b8') + original.map(([s, c], i) => sym(s, 42 + i % 3 * 48, 28 + (i / 3 | 0) * 42, 17, COL[c], 5)).join('')],
  stroop: ({by, color}) => [words(18, 2) + box(20, 72, 140, 56, 28, '#f3cf6b', 7) + text(90, 113, by.toUpperCase(), 40, {w: 700}), arrow(14, 70, 34, 7) + box(66, 34, 100, 72, 14, COL[color], 7)],
  word: ({entries}) => [0, 1].map(k => entries.filter((_, i) => i % 2 === k).map(([w, n], i) => text(8, 32 + i * 47, w, 30, {a: 'start', serif: 1, w: 700, len: w.length > 5 ? 100 : 0}) + mini4(124, 3 + i * 47, 21, n, 4)).join('')),
  symbols: ({columns}) => [0, 2].map(k => columns.slice(k, k + 2).map((c, i) => box(12 + i * 82, 2, 70, 136, 8, '#fffdf8', 5) + c.map((s, j) => sym(s, 47 + i * 82, 14 + j * 22.4, 9.5, '#4a3329', 1)).join('')).join('')),
  knob: ({rows}) => [0, 2].map(k => rows.slice(k, k + 2).map((r, i) => box(2, 12 + i * 68, 70, 34, 15, SLATE, 5) + r.lights.map((o, j) => `<circle cx="${17 + j * 20}" cy="${29 + i * 68}" r="7.500" fill="${o === 'on' ? '#ffd24d' : '#6a7686'}"/>`).join('') + r.turns.map((t, j) => `${dial(97 + j * 34, 29 + i * 68, 15, DEG[t], 4)}<path d="M-2 0H11" stroke="#fffaf0" stroke-width="6" stroke-linecap="round"/></g>`).join('')).join('')),
  maze: ({mazes: [a, b, c]}) => [maze(a, 38, 16, 36, 8, 11), maze(b, 2, 28, 28, 7, 9) + maze(c, 96, 28, 28, 7, 9)]};
export const pageIn = (task, manual) => TINY[task](manual);

/** Both halves of a puzzle side by side, for the task cards. 640 x 380. */
export const thumbArt = (task, bomb, manual) => `<svg viewBox="0 0 640 380" aria-hidden="true"><rect width="640" height="380" fill="#5a6472"/><path d="M330 0H640V380H330Z" fill="#b98056"/><path d="M330 120H640M330 250H640" stroke="#9c6640" stroke-width="5"/><path d="M330 0V380" stroke="${L}" stroke-width="7"/>
  <path d="M40 20H290L312 42V338L290 360H40L18 338V42Z" fill="#b6bdc8" stroke="${L}" stroke-width="7" stroke-linejoin="round"/><g transform="translate(39 65) scale(.6)">${BOMB[task](bomb, true)}</g>
  <g transform="rotate(2 490 190)">${box(362, 22, 256, 338, 10, '#e6d7ba', 6)}</g>${box(358, 20, 256, 338, 10, '#fffaee', 6)}${TINY[task](manual).map((p, i) => `<g transform="translate(378 ${36 + i * 160}) scale(1.2 1.05)">${p}</g>`).join('')}</svg>`;
