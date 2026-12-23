// The illustrations as SVG strings: the workstations, plants and task icons. The monkeys are in monkeys.js.
export const C = {
  ink: '#292724', line: '#38211a', fur: '#83513a', furD: '#653b2a', furL: '#9a654a', skin: '#f4cd9d', skinD: '#e3ae7c',
  chestnut: '#795039', olive: '#78884B', blue: '#8198BD', terra: '#B45D43',
  oliveD: '#56662c', blueD: '#4c6489', terraD: '#97452e', stone: '#e9e3d8', stoneD: '#cfc6b6', stoneL: '#f6f2ea'};
export const ROLE_COLOR = {deaf: C.olive, mute: C.blue, blind: C.terra};
import {monkey} from './monkeys.js';
import {screenIn, pageIn} from './props.js';
export {face, logo, crew, seat} from './monkeys.js';

/* ---------- plants and small props ---------- */
export const leaf = (x, y, r, l, c = C.olive) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0C${l * .34} ${-l * .3} ${l * .3} ${-l * .8} 0 ${-l}C${-l * .3} ${-l * .8} ${-l * .34} ${-l * .3} 0 0Z" fill="${c}"/><path d="M0 0C${l * .34} ${-l * .3} ${l * .3} ${-l * .8} 0 ${-l}Z" fill="#000" opacity=".1"/><path d="M0 0V${-l * .82}" stroke="#fff" stroke-opacity=".28" stroke-width="2"/></g>`;
export const bush = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${[[-66, 62, '#94a263'], [-38, 84, C.olive], [-12, 98, '#8b9a59'], [16, 94, '#6a7a3f'], [42, 80, C.olive], [70, 58, '#94a263']].map(([r, l, c]) => leaf(0, 0, r, l, c)).join('')}</g>`;
export const sprig = '<svg class="sprig" viewBox="0 0 64 40" aria-hidden="true"><path d="M4 36Q30 30 58 6" fill="none" stroke="#78884B" stroke-width="2.500" stroke-linecap="round"/>' + [[18, 32, -10], [30, 26, -20], [42, 18, -24]].map(([x, y, r]) => leaf(x, y, r, 17) + leaf(x, y, r + 118, 15, '#94a263')).join('') + '</svg>';

/* ---------- the shared room: three workstations around one bomb ---------- */
const desk = (x, y, w, h, d, top, front, side) => `<g><path d="M${x} ${y}h${w}l${d} ${h * .42}v${h * .58}h${-w - 2 * d}v${-h * .58}z" fill="${front}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/><path d="M${x} ${y}h${w}l${d} ${h * .42}h${-w - 2 * d}z" fill="${top}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/><path d="M${x + w * .62} ${y + h * .45}h${w * .38 + d - 4}v${h * .52}h${-w * .38 - d + 4}z" fill="${side}" opacity=".45"/></g>`;
const lamp = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-7 0h14v112h-14z" fill="#5a5149" stroke="${C.line}" stroke-width="4"/><path d="M-20 112h40l6 14h-52z" fill="#5a5149" stroke="${C.line}" stroke-width="4" stroke-linejoin="round"/><path d="M-19-50h38l-6 50h-26z" fill="#ffe7a6" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/><path d="M0-48V-2" stroke="${C.line}" stroke-width="3"/><path d="M-26-50L0-76L26-50Z" fill="#6b6158" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/></g>`;

/** Draws a puzzle {task, bomb, manual} on DEAF's screen and in MUTE's book. */
export function fill(svg, {task, bomb, manual}) {
  svg.querySelector('.scr').innerHTML = screenIn(task, bomb);
  pageIn(task, manual).forEach((p, i) => { svg.querySelectorAll('.pg')[i].innerHTML = p; });
}
const HIT = {deaf: [322, 18, 520, 340], blind: [136, 316, 344, 342], mute: [728, 304, 366, 352]};
const PILL = {deaf: [344, 44], blind: [122, 342], mute: [1034, 352]};
const names = () => Object.entries(PILL).map(([r, [x, y]]) => `<g class="nm nm-${r}" data-r="${r}" transform="translate(${x} ${y})"><g><rect x="-56" y="-23" width="112" height="46" rx="23" stroke="${ROLE_COLOR[r]}" stroke-width="4"/><text y="9" text-anchor="middle" font-size="25" font-weight="700">${r.toUpperCase()}</text></g></g>`).join('');
const FIGS = new URL('../figs/', import.meta.url).href;
const FIGURE = {deaf: [395, 34, 226, 267], blind: [136, 321, 229, 268], mute: [853, 306, 234, 275]};
const figure = (name, x, y, w, h) => `<image href="${FIGS}${name}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
/** The scene. Fill it with fill(). pick: the three stations are buttons (data-r). Groups .st-deaf .st-mute .st-blind .bomb .route-xy are for CSS. */
export function room({id = 'room', pick = false, illustrated = false} = {}) {
  const st = r => `<g class="station st-${r}"${pick ? ` data-r="${r}" role="button" tabindex="0" aria-label="See it as ${r.toUpperCase()}"` : ''}>${pick ? `<rect class="hit" x="${HIT[r][0]}" y="${HIT[r][1]}" width="${HIT[r][2]}" height="${HIT[r][3]}" rx="26"/>` : ''}`;
  const at = (role, x, y, s) => illustrated ? figure(role, ...FIGURE[role]) : `<g transform="translate(${x} ${y}) scale(${s})">${monkey(role)}</g>`;
  const wall = [];
  for (let i = 0; i < 17; i++) { const a = Math.PI * (1.02 + i * .96 / 16), x = 600 + 520 * Math.cos(a), y = 420 + 250 * Math.sin(a), n = Math.cos(a); wall.push(`<rect x="${x - 47}" y="${y - 30}" width="94" height="66" rx="13" transform="rotate(${n * 20} ${x} ${y})" fill="${i % 3 ? C.stone : '#ded6c8'}" stroke="#b9ae9c" stroke-width="4"/>`); }
  const slab = [[250, 640, 120, 44], [386, 676, 150, 44], [556, 688, 170, 46], [742, 678, 140, 44], [890, 642, 126, 44]].map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="17" fill="${i % 2 ? '#ded6c8' : C.stone}" stroke="#b9ae9c" stroke-width="4"/>`).join('');
  const ground = illustrated ? `${figure('stone', 63, 198, 1074, 545)}${lamp(324, 180)}` : `<ellipse cx="600" cy="478" rx="566" ry="252" fill="#efe9de"/>${bush(130, 330, 1.05)}${bush(1076, 330, 1.05)}${lamp(262, 170)}${wall.join('')}
  <ellipse cx="600" cy="466" rx="512" ry="224" fill="url(#${id}g)" stroke="#cbbfab" stroke-width="4"/>
  <path d="M186 440Q330 408 420 470M470 640Q520 560 480 500M1010 440Q880 410 790 474M740 640Q690 566 724 506" fill="none" stroke="#d9ccb6" stroke-width="4" stroke-linecap="round"/>${slab}${bush(196, 678, .8)}${bush(1022, 676, .8)}`;
  return `<svg class="room${pick ? ' pick' : ''}" id="${id}" viewBox="0 0 1200 760" role="${pick ? 'group' : 'img'}" aria-label="Three monkeys at three workstations around one bomb: DEAF at a screen, BLIND at a control box, MUTE at the manual">
  <defs><radialGradient id="${id}g" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#fbf6ec"/><stop offset="1" stop-color="#eee4d2"/></radialGradient>
  <marker id="${id}a" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.200" markerHeight="4.200" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="context-stroke"/></marker></defs>
  <g class="ground">${ground}</g>
  ${st('deaf')}<path d="M344 330h480l22 26h-524z" fill="#000" opacity=".07"/>${at('deaf', 326, 24, .335)}
    ${illustrated ? desk(366, 252, 432, 96, 26, '#899995', '#667c76', '#4d625d') : desk(366, 252, 432, 96, 26, '#97a765', C.olive, C.oliveD)}
    <path d="M690 236h70l14 34h-98z" fill="#33445f" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/><g transform="translate(630 66) rotate(4)"><rect x="9" y="7" width="196" height="184" rx="22" fill="#24334a" stroke="${C.line}" stroke-width="6"/><rect width="194" height="182" rx="22" fill="#44587a" stroke="${C.line}" stroke-width="6"/><rect x="16" y="15" width="162" height="152" rx="9" fill="#fffaf0" stroke="${C.line}" stroke-width="5"/><g class="scr" transform="translate(24 21) scale(.348)"></g></g>
    <path d="M516 268l74-6 12 24-82 6z" fill="#fff8ea" stroke="${C.line}" stroke-width="4" stroke-linejoin="round"/><path d="M532 273l46-4M536 281l44-3" stroke="#c9b28f" stroke-width="3.500" stroke-linecap="round"/></g>
  <g class="bomb" transform="translate(0 16)"><ellipse cx="600" cy="536" rx="138" ry="26" fill="#000" opacity=".1"/>
    <path d="M480 412L536 448V540L480 504ZM720 412L664 448V540L720 504Z" fill="#b8aa97" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/><path d="M536 448H664V540H536Z" fill="#cfc3b0" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M536 348H664L720 378V412L664 448H536L480 412V378Z" fill="#e8dfd0" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/><path d="M548 361H652L697 385V407L652 434H548L503 407V385Z" fill="#4c4844" stroke="${C.line}" stroke-width="4.500" stroke-linejoin="round"/>
    <g class="glow"><g opacity=".3" fill="#ffd36a"><circle cx="548" cy="400" r="24"/><circle cx="600" cy="392" r="27"/><circle cx="652" cy="400" r="24"/></g><g fill="#ffe9a6" stroke="#e0a63c" stroke-width="3" stroke-linejoin="round"><rect x="535" y="389" width="26" height="22" rx="3"/><path d="M600 372L620 407H580Z"/><ellipse cx="652" cy="400" rx="14" ry="12"/></g></g>
    <rect x="570" y="464" width="60" height="60" rx="5" fill="#5b5650" stroke="${C.line}" stroke-width="4.500"/><circle cx="600" cy="494" r="12" fill="#e0a45a" stroke="${C.line}" stroke-width="4"/><path d="M494 442L522 460V504L494 486ZM706 442L678 460V504L706 486Z" fill="#5b5650" stroke="${C.line}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="508" cy="473" rx="6" ry="9" fill="#e0a45a" stroke="${C.line}" stroke-width="3"/><ellipse cx="692" cy="473" rx="6" ry="9" fill="#e0a45a" stroke="${C.line}" stroke-width="3"/>
    ${bush(486, 548, .34)}${bush(716, 548, .34)}</g>
  ${st('blind')}${at('blind', 148, 322, .29)}
    ${illustrated ? desk(172, 546, 268, 104, 28, '#c48d65', '#9e6447', '#7d4e37') : desk(172, 546, 268, 104, 28, '#cb7c5f', C.terra, C.terraD)}
    <g><path d="M206 556h150l16 30H190z" fill="#f3dfb9" stroke="${C.line}" stroke-width="4.500" stroke-linejoin="round"/><ellipse cx="244" cy="570" rx="21" ry="8.500" fill="#a86f4b" stroke="${C.line}" stroke-width="4"/><ellipse cx="308" cy="570" rx="21" ry="8.500" fill="#a86f4b" stroke="${C.line}" stroke-width="4"/><path d="M404 570v-46" stroke="${C.line}" stroke-width="13" stroke-linecap="round"/><circle cx="404" cy="512" r="18" fill="#c64a35" stroke="${C.line}" stroke-width="5"/><circle cx="398" cy="506" r="5" fill="#fff" opacity=".6"/></g></g>
  ${st('mute')}${at('mute', 747, 311, .33)}
    ${illustrated ? desk(764, 546, 296, 104, 28, '#8d9ba7', '#6b7d8d', '#4c6270') : desk(764, 546, 296, 104, 28, '#8ea3c4', C.blue, C.blueD)}
    <g transform="translate(776 468) rotate(-3) skewX(-9)"><path d="M-7 12L-3 112Q50 98 112 114Q172 98 229 112L232 12Z" fill="#8a5a38" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/><path d="M2 104C40 92 86 94 112 108C140 94 184 92 224 104V12H2Z" fill="#e9d8b4" stroke="${C.line}" stroke-width="3.500" stroke-linejoin="round"/>
      <path d="M2 96C40 84 86 86 112 100C140 86 184 84 224 96V2C184 -10 140 -8 112 6C86 -8 40 -10 2 2Z" fill="#fffaee" stroke="${C.line}" stroke-width="4.500" stroke-linejoin="round"/><path d="M112 6V100" stroke="${C.line}" stroke-width="3" opacity=".45"/>
      <g class="pg" transform="matrix(.52 .01 0 .54 10 6)"></g><g class="pg" transform="matrix(.52 -.01 0 .54 121 8)"></g></g>
    <g transform="translate(1000 514) rotate(9)"><rect width="58" height="68" rx="6" fill="#a9713f" stroke="${C.line}" stroke-width="4.500"/><rect x="6" y="9" width="46" height="53" rx="3" fill="#fff8ea" stroke="${C.line}" stroke-width="3"/><path d="M13 26h32M13 36h32M13 46h20" stroke="#c9b28f" stroke-width="3.500" stroke-linecap="round"/><rect x="17" y="-6" width="24" height="15" rx="4" fill="#5d6b80" stroke="${C.line}" stroke-width="4"/></g></g>
  <g class="routes" fill="none" stroke-width="9" stroke-linecap="round">
    <path class="route r-deaf-blind" d="M476 372C446 384 428 402 420 432" stroke="${C.olive}" marker-end="url(#${id}a)"/>
    <path class="route r-deaf-mute" d="M712 372C744 382 764 398 776 424" stroke="${C.olive}" marker-end="url(#${id}a)"/>
    <path class="route r-blind-mute" d="M486 598C560 634 650 634 722 600" stroke="${C.terra}" marker-end="url(#${id}a)"/>
    <path class="route r-mute-deaf" d="M968 300C960 226 910 184 838 178" stroke="${C.blueD}" stroke-dasharray="3 17" marker-end="url(#${id}a)"/></g>${pick && !illustrated ? `<g class="names" aria-hidden="true">${names()}</g>` : ''}</svg>`;
}

/* ---------- task icons ---------- */
const K = 'stroke="#38211a" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"';
export const TASK_ICON = {
  wires: `<path d="M22 24C60 24 60 66 98 66M22 45C60 45 60 24 98 24M22 66C60 66 60 45 98 45" fill="none" stroke="#38211a" stroke-width="9"/><path d="M22 24C60 24 60 66 98 66" fill="none" stroke="#5f7fb8" stroke-width="5"/><path d="M22 45C60 45 60 24 98 24" fill="none" stroke="#c4513a" stroke-width="5"/><path d="M22 66C60 66 60 45 98 45" fill="none" stroke="#7d8f49" stroke-width="5"/>${[24, 45, 66].map(y => `<circle cx="20" cy="${y}" r="6" fill="#d9d2c4" ${K}/><rect x="94" y="${y - 6}" width="12" height="12" rx="2" fill="#d9d2c4" ${K}/>`).join('')}`,
  change: `<rect x="18" y="14" width="24" height="24" rx="3" fill="#6f8bbd" ${K}/><path d="M52 26h15m-6-6 6 6-6 6" fill="none" ${K}/><circle cx="90" cy="26" r="13" fill="#c4513a" ${K}/><path d="M30 52 43 76H17Z" fill="#7d8f49" ${K}/><path d="M52 64h15m-6-6 6 6-6 6" fill="none" ${K}/><path d="M90 51 103 75H77Z" fill="#7d8f49" ${K}/>`,
  stroop: '<g font-family="Source Sans 3,sans-serif" font-weight="800" font-size="24" text-anchor="middle"><text x="60" y="30" fill="#4f72ad">RED</text><text x="60" y="54" fill="#bd4a33">GREEN</text><text x="60" y="78" fill="#6d7f3c">BLUE</text></g>',
  word: ['T', 'A', 'I', 'L'].map((c, i) => `<rect x="${9 + i * 26}" y="28" width="24" height="32" rx="4" fill="#fffdf8" ${K}/><text x="${21 + i * 26}" y="52" text-anchor="middle" font-family="Source Serif 4,serif" font-weight="700" font-size="21" fill="#38211a">${c}</text>`).join(''),
  symbols: `<path d="M17 12h86v66H17zM46 12v66M75 12v66M17 45h86" fill="#fffdf8" ${K}/><path d="M31 18l3 7 8 .5-6 5 2 8-7-4.500-7 4.500 2-8-6-5 8-.5z" fill="#dba53a"/><path d="M60 17l9 11-9 11-9-11z" fill="#6f8bbd"/><path d="M89 19v19M79.500 28.500h19" stroke="#6b6158" stroke-width="6"/><circle cx="31" cy="61" r="9" fill="#c4513a"/><path d="M60 51l10 18H50z" fill="#7d8f49"/><rect x="80" y="52" width="18" height="18" rx="2" fill="#dba53a"/>`,
  knob: `<path d="M60 8v7M26 22l5 5M94 22l-5 5M14 52h7M106 52h-7" ${K}/><circle cx="60" cy="50" r="27" fill="#756c63" stroke="#38211a" stroke-width="4"/><circle cx="60" cy="50" r="19" fill="#8b8279"/><path d="M60 50V27" stroke="#c4513a" stroke-width="6" stroke-linecap="round"/>`,
  maze: `<path d="M18 12h84v66H18zM18 34h22v22M40 12v0M62 12v44h20M62 56v22M82 34h20" fill="#fffdf8" ${K}/><path d="M92 24V6l12 5-12 5" fill="#c4513a" ${K}/><circle cx="29" cy="67" r="5" fill="#7d8f49"/>`};
export const taskIcon = t => `<svg viewBox="0 0 120 90" aria-hidden="true">${TASK_ICON[t]}</svg>`;

/* ---------- line icons ---------- */
const I = {eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>', noeye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM4 20 20 4"/>',
  ear: '<path d="M7 9.500a5 5 0 0 1 10 0c0 4-3.500 4.500-4 8a3 3 0 0 1-5.500 1M9.800 9.700a2.200 2.200 0 0 1 4.400 0c0 1.500-1.700 2-1.700 3.300"/>', noear: '<path d="M7 9.500a5 5 0 0 1 10 0c0 4-3.500 4.500-4 8a3 3 0 0 1-5.500 1M4 20 20 4"/>',
  say: '<path d="M4 5h16v11h-9l-4.500 4v-4H4z"/>', nosay: '<path d="M4 5h16v11h-9l-4.500 4v-4H4zM3 21 21 3"/>', note: '<path d="M5 4h14v16H5zM8.500 9h7M8.500 12.500h7M8.500 16h4"/>', hand: '<path d="M8 12V6a1.500 1.500 0 0 1 3 0V4.500a1.500 1.500 0 0 1 3 0V6a1.500 1.500 0 0 1 3 0v8c0 4-2 6.500-5.500 6.500S7 19 5 15l-1-2.500a1.600 1.600 0 0 1 2.700-1.500z"/>',
  play: '<path d="M7.500 5v14l11-7z" fill="currentColor"/>', pause: '<path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="3.500"/>', prev: '<path d="M17 6v12l-8-6zM7 6v12" fill="currentColor"/>', next: '<path d="M7 6v12l8-6zM17 6v12" fill="currentColor"/>',
  left: '<path d="m14.500 6-6 6 6 6"/>', right: '<path d="m9.500 6 6 6-6 6"/>', arrow: '<path d="M4 12h15m-5-5.500 5.500 5.500-5.500 5.500"/>', down: '<path d="M12 4v11m-4.500-4 4.500 4.500 4.500-4.500M5 19.500h14"/>', zoom: '<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5M10.500 8v5M8 10.500h5"/>',
  sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9.500l5 5M20.500 9.500l-5 5"/>', link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>', book: '<path d="M12 6.500C9.500 4.800 6.500 4.500 3.500 5v13c3-.5 6-.2 8.500 1.500 2.500-1.700 5.500-2 8.500-1.500V5c-3-.5-6-.2-8.500 1.500zm0 0v13"/>',
  again: '<path d="M5 12a7 7 0 1 1 2.200 5.100M5 12l-2-3M5 12l3-2"/>', exit: '<path d="M10 4H4.500v16H10M9.500 12H20m-4-4 4 4-4 4"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>', boom: '<path d="M12 2.500l2 5 5-2-1.500 5 4 2.500-4.500 2 1.500 5-5-1.500L12 22l-2-3.500L5 20l1.500-5L2 13l4-2.500L4.500 5.500l5.500 2z"/>'};
export const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
export const wave = (n = 13) => `<svg class="wave" viewBox="0 0 ${n * 7} 32" aria-hidden="true">${Array.from({length: n}, (_, i) => { const h = 6 + 22 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .6)); return `<rect x="${i * 7 + 1.500}" y="${16 - h / 2}" width="3.600" height="${h}" rx="1.800" style="animation-delay:${-(i * .13).toFixed(2)}s"/>`; }).join('')}</svg>`;
