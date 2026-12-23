// The monkeys. Every pose is drawn in its own coordinate space, given as {w, h}; place it with translate and scale.
const LINE = '#3a211a', FUR = '#8b5534', FUR_D = '#6f4128', FUR_L = '#9d6540', SKIN = '#fdd5a3', SKIN_D = '#eeb27c', NOSE = '#6b3a24';
let uid = 0;
const p = d => `<path d="${d}"/>`;
const ell = (x, y, rx, ry, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}/>`;
/** Several shapes with one common outline: the lines between them disappear. */
const blob = (shapes, fill, w = 13) => `<g fill="${LINE}" stroke="${LINE}" stroke-width="${w * 2}" stroke-linejoin="round">${shapes}</g><g fill="${fill}">${shapes}</g>`;
const ink = (d, w = 7) => `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const crease = (d, w = 5.5) => `<path d="${d}" fill="none" stroke="#7c4527" stroke-width="${w}" stroke-linecap="round"/>`;
const eye = (x, y, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="23" ry="36" fill="#2c1a14"/><ellipse cx="4" cy="-17" rx="7.5" ry="8.5" fill="#fff"/><ellipse cx="-6" cy="16" rx="8" ry="6" fill="#7b4c35" opacity=".55"/></g>`;
const blush = (x, y, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${30 * s}" ry="${18 * s}" fill="#f08a62" opacity=".32"/>`;
const paint = (id, top = 490) => `<defs><radialGradient id="${id}f" cx=".4" cy=".28" r=".82"><stop offset="0" stop-color="${FUR_L}"/><stop offset=".55" stop-color="${FUR}"/><stop offset="1" stop-color="${FUR_D}"/></radialGradient><linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${top + 420}"><stop offset="0" stop-color="#7d4b2e"/><stop offset=".35" stop-color="${FUR}"/><stop offset="1" stop-color="${FUR_D}"/></linearGradient><radialGradient id="${id}s" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#ffdfb4"/><stop offset=".7" stop-color="${SKIN}"/><stop offset="1" stop-color="#f6c38f"/></radialGradient></defs>`;
const tail = d => `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="78" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${FUR}" stroke-width="52" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${FUR_L}" stroke-width="12" stroke-linecap="round" transform="translate(-9 -5)" opacity=".5"/>`;
/** Head and tuft: one outline, no seam. */
const headBlob = (head, tuft, F, w) => blob(head + tuft, F, w).replace(/<\/g>$/, `</g><g fill="#925b39">${tuft}</g>`);
const TUFT = 'M400 134C370 126 358 106 370 95C384 87 398 97 409 107C398 80 402 55 420 54C441 54 452 84 456 110C466 84 490 54 511 55C531 60 530 90 520 122Z';

/* ---------- hands over the ears ---------- */
function deaf() {
  const id = 'mk' + uid++, F = `url(#${id}f)`, S = `url(#${id}s)`, B = `url(#${id}b)`;
  const head = p('M490 103C350 103 250 195 243 322C238 462 345 552 492 552C648 552 742 452 740 326C738 200 640 99 490 103Z');
  return paint(id) +
    // torso and arms as one shape, then the folds
    blob(p('M345 500C300 600 262 720 246 900H742C732 740 706 600 650 500Z') + p('M205 470C140 530 84 592 58 645C28 706 60 768 130 772C196 772 262 738 330 690L420 560L300 480Z') + p('M838 432C892 486 934 560 950 636C966 710 928 768 860 772C796 772 730 740 660 690L590 560L738 470Z'), B) + `<g fill="${S}">${ell(496, 796, 92, 118)}</g>` +
    ink('M296 540C274 598 246 644 208 686', 11) + ink('M262 742C294 724 318 698 332 660', 11) + ink('M742 534C762 596 790 644 822 684', 11) + ink('M722 742C692 724 672 698 660 660', 11) +
    // ears
    blob(ell(214, 384, 66, 92, 5), FUR) + `<g fill="${S}">${ell(196, 388, 40, 70, 5)}</g>` + blob(ell(786, 342, 58, 100, -8), FUR) +
    headBlob(head, p(TUFT), F) +
    `<path d="M525 236C490 210 420 208 380 242C343 276 336 340 360 386C370 402 384 408 398 415C395 452 412 480 446 495C500 516 590 512 638 484C672 462 690 430 689 392C702 370 706 330 697 292C683 236 640 199 600 199C565 199 541 214 525 236Z" fill="${S}"/>` +
    eye(449, 336, -4) + eye(628, 311, -6) + `<path d="M529 356Q556 341 583 353Q577 375 557 377Q537 375 529 356Z" fill="${NOSE}"/><path d="M541 354Q555 348 568 352" stroke="#b57a56" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    `<path d="M492 426Q556 442 612 412Q604 476 558 480Q510 480 492 426Z" fill="#6a2a1e" stroke="${LINE}" stroke-width="7" stroke-linejoin="round"/><path d="M520 462Q554 440 588 454Q576 476 556 477Q534 477 520 462Z" fill="#e77a63"/>` + blush(406, 412) + blush(664, 378, .9) +
    // hands
    blob(p('M203 462C184 420 184 360 205 326C222 298 264 298 287 316C310 342 320 400 313 452C309 490 288 504 262 501C246 499 238 489 236 481C225 485 210 480 203 462Z'), S) + crease('M233 332C222 352 219 372 222 394') + crease('M274 322C262 346 260 372 264 396') +
    blob(p('M742 440C750 400 758 350 747 310C737 270 752 247 783 251C824 261 846 310 841 370C838 420 822 452 790 455C770 456 750 452 742 440Z'), S) + crease('M763 268C790 284 801 312 803 342') + crease('M806 288C820 306 824 330 822 350');
}

/* ---------- hands over the eyes ---------- */
function blind() {
  const id = 'mk' + uid++, F = `url(#${id}f)`, S = `url(#${id}s)`, B = `url(#${id}b)`;
  const tuft = `<g transform="translate(-60 -18)">${p(TUFT)}</g>`;
  return paint(id) + tail('M200 860C90 900 6 820 34 720C44 680 70 664 92 676') +
    blob(p('M262 590C226 700 196 830 190 960H724C720 830 696 720 632 610Z'), B) + `<g fill="${S}">${ell(470, 850, 104, 128)}</g>` +
    blob(ell(127, 472, 80, 102, -6), FUR) + `<g fill="${S}">${ell(134, 474, 56, 78, -6)}</g>` + crease('M104 452C122 424 170 424 192 462', 7) + blob(ell(706, 292, 52, 88, -22), FUR) +
    headBlob(p('M422 98C262 98 137 202 124 350C114 520 242 632 430 632C620 632 742 522 738 362C730 200 602 98 422 98Z'), tuft, F) +
    `<path d="M522 236C482 205 402 212 352 258C318 300 326 390 402 440C386 500 398 548 440 574C500 606 592 606 642 572C692 536 698 470 682 402C722 332 702 250 642 220C592 205 552 212 522 236Z" fill="${S}"/>` +
    `<path d="M514 384Q546 366 578 372Q572 392 550 394Q526 396 514 384Z" fill="${NOSE}"/><g transform="rotate(8 562 502)"><ellipse cx="562" cy="502" rx="36" ry="46" fill="#5c2519" stroke="${LINE}" stroke-width="8"/><ellipse cx="560" cy="524" rx="23" ry="19" fill="#e77a63"/></g>` + blush(452, 498) + blush(652, 470, .8) +
    // arms, over the face
    blob(p('M296 372C270 432 200 502 172 572C140 642 140 702 172 738C212 774 276 770 314 732C346 690 376 600 390 500C394 478 400 462 412 446Z'), B) + ink('M390 486C370 570 334 640 286 690', 10) +
    blob(p('M738 296C812 342 876 442 890 552C900 652 822 722 694 722C664 690 646 650 640 612C684 592 716 570 742 546C726 482 706 422 674 376Z'), B) + ink('M742 500C752 536 760 566 772 594', 10) +
    blob(p('M300 370C300 328 322 270 372 245C412 225 462 222 472 246C507 250 527 290 517 335C502 380 452 420 414 434C396 438 386 432 376 436C366 424 352 420 346 408C336 398 322 400 318 388Z'), S) + crease('M382 306C406 284 440 268 470 268') + crease('M428 352C450 326 480 311 510 309') +
    blob(p('M540 250C545 225 572 207 612 208C672 208 722 240 744 300C748 332 732 342 724 352C720 370 702 382 674 376C642 361 602 361 577 346C542 326 535 281 540 250Z'), S) + crease('M556 247C592 240 632 246 662 263') + crease('M554 300C592 295 627 300 654 313');
}

/* ---------- hands over the mouth ---------- */
const HEAD3 = 'M500 40C340 36 238 142 233 290C232 422 330 506 490 506C660 506 774 402 771 265C766 130 652 42 500 40Z';
const MASK3 = 'M452 204C430 167 380 151 340 158C290 172 267 230 269 290C273 340 300 372 332 392C318 446 350 500 430 506C522 506 592 462 588 387C622 360 642 320 638 270C632 210 590 179 540 179C505 179 475 188 452 204Z';
const tuft3 = `<g transform="translate(28 -62)">${p(TUFT)}</g>`;
const ears3 = S => [blob(ell(212, 284, 52, 86, 4), FUR) + `<g fill="${S}">${ell(208, 284, 33, 64, 4)}</g>`, blob(ell(762, 374, 80, 90, 14), FUR) + `<g fill="${S}">${ell(764, 376, 56, 66, 14)}</g>` + crease('M734 356C746 334 780 332 794 352', 7)];
function mute() {
  const id = 'mk' + uid++, F = `url(#${id}f)`, S = `url(#${id}s)`, B = `url(#${id}b)`, [l, r] = ears3(S);
  return paint(id) + tail('M770 800C880 830 960 760 936 660C926 620 900 606 880 620') +
    blob(p('M330 470C300 570 276 690 262 860H800C808 740 806 620 740 540C700 496 640 480 600 480Z'), B) + `<g fill="${S}">${ell(486, 790, 96, 120)}</g>` + l + headBlob(p(HEAD3), tuft3, F) + r +
    `<path d="${MASK3}" fill="${S}"/>` + eye(345, 272, 4) + eye(530, 299, 7) + blush(318, 350, .9) + blush(590, 366, .85) + `<path d="M390 340C400 320 440 323 456 348Z" fill="${NOSE}"/>` +
    blob(p('M306 366C210 410 106 462 62 542C44 592 62 636 112 642C174 640 262 590 330 500Z'), B) + blob(p('M524 392C612 438 716 516 772 592C804 650 776 704 704 696C622 676 540 612 484 512Z'), B) +
    blob(p('M300 410C298 374 340 344 396 345C414 350 420 372 421 402C420 452 400 476 370 489C345 501 320 491 316 466C310 446 316 430 300 410Z'), S) + crease('M344 384C360 376 376 376 392 378') + crease('M348 422C364 416 380 416 394 420') +
    blob(p('M432 352C482 350 517 376 532 416C537 432 517 446 502 456C494 481 492 506 478 513C450 501 405 461 402 411C402 381 415 356 432 352Z'), S) + crease('M438 386C454 388 468 394 480 402') + crease('M432 424C448 424 462 430 472 438');
}

/* ---------- the same head with free hands, for groups ---------- */
const MOUTH = {
  smile: `<path d="M398 428Q446 462 496 436" fill="none" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/>`,
  laugh: `<path d="M384 408Q446 430 506 418Q500 488 442 488Q392 482 384 408Z" fill="#6a2a1e" stroke="${LINE}" stroke-width="8" stroke-linejoin="round"/><path d="M412 466Q444 442 484 462Q470 484 442 484Q424 482 412 466Z" fill="#e77a63"/>`,
  hmm: `<path d="M416 442Q440 426 466 438" fill="none" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/>`};
function free({mouth = 'smile', eyes = 'open'} = {}) {
  const id = 'mk' + uid++, F = `url(#${id}f)`, S = `url(#${id}s)`, [l, r] = ears3(S);
  const shut = '<g fill="none" stroke="#2c1a14" stroke-width="10" stroke-linecap="round"><path d="M318 286Q344 314 374 292M504 306Q532 334 562 310"/></g>';
  return {defs: paint(id), F, S, B: `url(#${id}b)`, head: l + headBlob(p(HEAD3), tuft3, F) + r + `<path d="${MASK3}" fill="${S}"/>` + (eyes === 'shut' ? shut : eye(345, 272, 4) + eye(530, 299, 7)) + `<path d="M412 356Q438 344 462 358Q456 376 436 377Q418 374 412 356Z" fill="${NOSE}"/>` + MOUTH[mouth] + blush(318, 366) + blush(584, 390, .9)};
}
export const POSE = {deaf: {w: 1000, h: 900, draw: deaf}, blind: {w: 940, h: 960, draw: blind}, mute: {w: 980, h: 860, draw: mute}};
export const monkey = role => `<g class="mk mk-${role}">${POSE[role].draw()}</g>`;

/* ---------- small faces for the logo, buttons and tracks ---------- */
const mirror = s => s + `<g transform="translate(740 0) scale(-1 1)">${s}</g>`;
export function face(role, cls = '') {
  const W = 17, ear = blob(ell(128, 288, 62, 86), SKIN, W), top = p('M370 82C240 82 160 176 156 290C152 420 236 496 370 496S588 420 584 290C580 176 500 82 370 82Z');
  const mask = `<path d="M370 196C340 160 262 154 226 204C200 244 200 300 212 336C196 376 204 424 238 450C272 474 330 480 370 480S468 474 502 450C536 424 544 376 528 336C540 300 540 244 514 204C478 154 400 160 370 196Z" fill="${SKIN}"/>`;
  const dot = x => `<ellipse cx="${x}" cy="292" rx="19" ry="28" fill="#2c1a14"/><circle cx="${x + 4}" cy="280" r="6.500" fill="#fff"/>`;
  const nose = `<path d="M346 346q8 7 16 0M378 346q8 7 16 0" fill="none" stroke="${LINE}" stroke-width="11" stroke-linecap="round"/>`;
  const cheeks = '<g fill="#f08a62" opacity=".34"><ellipse cx="248" cy="372" rx="26" ry="16"/><ellipse cx="492" cy="372" rx="26" ry="16"/></g>';
  const smile = `<path d="M338 392Q370 424 402 392" fill="none" stroke="${LINE}" stroke-width="12" stroke-linecap="round"/>`;
  const fingers = d => `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/>`;
  const art = {
    deaf: blob(top, FUR, W) + mask + dot(290) + dot(450) + nose + smile + cheeks + mirror(blob(p('M150 176C94 170 58 250 60 330C62 410 92 462 136 458C176 452 172 392 166 330C162 270 196 196 150 176Z'), SKIN, W) + fingers('M146 204C122 230 112 256 110 284')),
    blind: mirror(ear) + blob(top, FUR, W) + mask + nose + `<path d="M334 414H406" stroke="${LINE}" stroke-width="13" stroke-linecap="round"/>` + mirror(blob(p('M276 214C232 206 196 222 168 262L86 372C62 412 100 474 152 474C184 474 204 450 222 426L300 330C318 296 312 236 276 214Z'), SKIN, W) + fingers('M272 236L204 292') + fingers('M294 282L242 326')),
    mute: mirror(ear) + blob(top, FUR, W) + mask + dot(290) + dot(450) + `<path d="M352 334q8 7 15 0M373 334q8 7 15 0" fill="none" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/>` + cheeks +
      blob(p('M356 392C400 354 470 362 512 398L560 446C596 490 560 528 500 526C440 524 390 510 350 484Z'), SKIN, W) + blob(p('M396 388C360 356 290 356 246 392L196 442C156 488 192 530 262 530C330 528 400 500 428 462C446 430 428 398 396 388Z'), SKIN, W) + fingers('M352 412C376 402 398 408 410 424') + fingers('M344 448C366 440 384 442 398 452')};
  return `<svg class="face ${cls}" viewBox="30 50 680 500" aria-hidden="true">${art[role]}</svg>`;
}
export const logo = () => `<span class="logo-faces">${face('blind')}${face('deaf')}${face('mute')}</span>`;

/* ---------- the visitor's seat, from behind ---------- */
const SEAT = {deaf: ['#4c5f26', '#78884B', '#93a35f'], mute: ['#3d5682', '#7089b3', '#94a9cc'], blind: ['#8a3d26', '#b45d43', '#cd7c60']};
/** The monkey looks to the right, at whatever stands there. */
export function seat(role) {
  const id = 'mk' + uid++, F = `url(#${id}f)`, S = `url(#${id}s)`, B = `url(#${id}b)`, [dark, mid, light] = SEAT[role], w = 11;
  const head = p('M400 34C250 34 148 140 146 262C146 340 176 392 226 418C300 446 430 448 520 420C566 436 622 414 640 350C650 312 644 290 630 276C634 268 622 254 608 250C616 120 530 34 400 34Z'), hair = `<g transform="translate(-34 -48) scale(.92)">${p(TUFT)}</g>`;
  const profile = `<path d="M566 152C522 160 508 214 520 254C526 280 540 290 542 300C516 330 508 380 524 412C560 434 618 414 636 352C646 312 641 290 629 280C628 266 616 256 606 254C606 206 596 152 566 152Z" fill="${S}"/>`;
  const look = `<ellipse cx="577" cy="243" rx="12.500" ry="27" fill="#2c1a14"/><circle cx="580" cy="230" r="5" fill="#fff"/>`, grin = `<path d="M590 346C594 366 612 370 624 362" fill="none" stroke="${LINE}" stroke-width="7" stroke-linecap="round"/>`;
  const ear = blob(ell(404, 278, 62, 76, 4), FUR, w) + `<g fill="${S}">${ell(410, 280, 40, 52, 4)}</g>` + crease('M388 262C402 242 428 250 434 274', 6);
  const torso = blob(p('M150 400C90 470 50 560 46 660V900H560C566 780 560 640 520 420Z'), B, w);
  const far = role === 'deaf' ? blob(ell(140, 268, 44, 92, 8), SKIN_D, w) + blob(p('M112 356C74 410 48 470 50 540H210V380Z'), B, w) : blob(p('M170 390C100 430 60 500 52 580H220Z'), B, w);
  const near = {
    deaf: blob(p('M366 380C378 430 396 470 412 500C440 560 470 610 520 600C566 580 576 520 560 470C548 430 500 388 462 350Z'), B, w) + ink('M372 392C382 432 394 466 408 494', 9) +
      blob(p('M368 380C332 342 322 280 340 226C356 184 388 160 404 172C416 160 440 166 446 184C466 176 480 190 474 222C462 270 456 310 460 346C430 352 396 364 368 380Z'), S, w) + crease('M402 180C388 202 380 226 376 250') + crease('M444 190C430 208 424 230 420 252'),
    mute: ear + blob(p('M430 452C440 540 490 604 560 590C620 570 652 490 652 420L596 392C570 424 520 440 470 436Z'), B, w) + blob(p('M590 404C566 384 566 352 590 340C612 326 652 330 664 350C680 376 672 420 648 436C626 440 606 424 590 404Z'), S, w) + crease('M606 362C622 354 640 356 652 366') + crease('M604 388C622 382 640 384 652 392'),
    blind: ear + blob(p('M430 452C440 540 500 604 566 582C628 556 648 440 640 300L560 280C566 350 530 420 470 430Z'), B, w) + ink('M556 330C552 372 536 404 508 424', 9) + blob(p('M560 296C528 270 528 214 556 190C580 170 634 178 646 204C658 240 656 286 640 312C616 322 584 314 560 296Z'), S, w) + crease('M574 218C594 206 618 208 634 218') + crease('M566 250C590 240 618 242 638 252')}[role];
  const lf = (d, vein, c = '#78884B') => blob(p(d), c, 8) + `<path d="${vein}" fill="none" stroke="#4c5f26" stroke-width="6" stroke-linecap="round"/>`;
  const scarf = lf('M170 440C186 398 268 384 326 412C292 456 218 470 170 440Z', 'M250 418C276 412 300 412 322 412', '#8a9a59') + lf('M326 412C346 396 372 396 396 408L404 474C366 462 336 444 326 412Z', 'M344 418C358 428 372 436 386 440') + lf('M322 412C340 446 330 492 300 524H224C234 468 274 424 322 412Z', 'M256 500C272 466 294 438 316 420');
  const chair = blob(p('M20 560C22 520 60 494 104 498L400 540C450 548 474 572 482 612L532 900H40Z'), light, w) + `<path d="M46 588C48 556 72 540 104 544L388 584C424 590 440 606 446 634L492 900H66Z" fill="${mid}"/><g fill="${light}" transform="translate(206 652)">${p('M-6 18C-40 14 -62 -10 -62 -38C-30 -36 -8 -14 -6 18Z')}${p('M-2 18C0 -18 24 -44 60 -48C62 -14 34 14 -2 18Z')}</g>`;
  const plate = `<rect x="82" y="694" width="352" height="84" rx="18" fill="${dark}" stroke="#fdf3dc" stroke-width="5"/><text x="258" y="752" text-anchor="middle" fill="#fff" font-family="Source Sans 3,sans-serif" font-weight="700" font-size="44">YOU: ${role.toUpperCase()}</text>`;
  return `<svg class="seat" viewBox="0 -14 690 844" aria-hidden="true">${paint(id)}${torso}${far}${headBlob(head, hair, F, w)}${profile}${role === 'blind' ? grin : role === 'mute' ? look : look + grin}${scarf}${near}${chair}${plate}</svg>`;
}

/* ---------- the three of them reading a chart ---------- */
export function crew() {
  const top = free({mouth: 'laugh'}), left = free({eyes: 'shut'}), right = free({mouth: 'hmm'});
  const flip = (x, y, s, r, inner) => `<g transform="translate(${x} ${y}) scale(${-s} ${s}) rotate(${r})">${inner}</g>`, put = (x, y, s, r, inner) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${r})">${inner}</g>`;
  const bars = [[0, 26], [1, 40], [2, 56], [3, 74]].map(([i, h]) => `<rect x="${i * 46}" y="${78 - h}" width="30" height="${h}" rx="4" fill="${['#b9836b', '#ab6d53', '#9c573d', '#8b4229'][i]}"/>`).join('');
  const shine = '<g stroke="#c98a3c" stroke-width="11" stroke-linecap="round"><path d="M711 38L721 -4M764 70L796 38M792 122L836 110"/></g>';
  return `<svg class="crew" viewBox="-10 -30 970 960" aria-hidden="true">${top.defs}${left.defs}${right.defs}
    ${tail('M250 420C120 400 90 250 190 170C216 150 246 152 262 172')}
    ${blob(p('M300 330C270 420 262 520 270 800H660C660 560 620 420 580 330Z'), top.B, 9)}
    ${flip(748, 28, .66, 8, top.head)}
    ${blob(p('M560 380C610 440 668 430 684 384C692 350 676 320 660 306L606 330C612 350 600 366 580 366Z'), top.B, 9)}
    <path d="M640 300L664 214" stroke="${LINE}" stroke-width="30" stroke-linecap="round"/><path d="M641 296L664 214" stroke="#8a7a6b" stroke-width="13" stroke-linecap="round"/><circle cx="684" cy="150" r="72" fill="#dfeaf3" fill-opacity=".8" stroke="${LINE}" stroke-width="26"/><circle cx="684" cy="150" r="72" fill="none" stroke="#7d6e60" stroke-width="9"/><path d="M644 134Q654 104 688 100" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>
    ${blob(p('M612 330C600 306 612 280 640 276C668 274 688 292 684 318C680 342 660 352 640 350C626 348 616 342 612 330Z'), top.S, 9)}${crease('M628 298C644 292 660 294 672 302')}${crease('M628 320C644 314 660 316 670 322')}${shine}
    ${blob(p('M120 640C60 700 40 780 56 860C140 900 330 900 430 850C440 760 410 690 360 640Z'), left.B, 9)}
    ${flip(520, 366, .62, 4, left.head)}
    ${blob(p('M560 640C500 700 470 780 484 850C600 900 780 900 860 850C880 760 850 690 790 640Z'), right.B, 9)}
    ${put(392, 372, .62, -4, right.head)}
    <g><path d="M300 776H606L690 902Q450 922 196 894Z" fill="#fffdf8" stroke="${LINE}" stroke-width="10" stroke-linejoin="round"/><path d="M324 804H420M310 830H404M296 856H384" stroke="#d3c4b2" stroke-width="8" stroke-linecap="round"/><g transform="translate(440 798)">${bars}</g></g>
    ${blob(p('M96 740C60 800 70 868 140 872C200 874 250 862 286 842L250 752C200 770 150 770 96 740Z'), left.B, 9)}${blob(p('M236 760C262 744 304 752 316 784C324 812 308 838 276 844C246 848 222 832 218 806C216 786 222 770 236 760Z'), left.S, 9)}${crease('M276 776C290 780 300 788 306 800')}${crease('M268 804C282 806 292 812 298 822')}
    ${blob(p('M780 700C850 720 890 790 868 846C840 880 760 876 712 838C660 790 610 740 588 694L636 660C680 690 730 720 780 700Z'), right.B, 9)}${blob(p('M578 700C558 676 562 646 588 634C614 624 646 634 654 660C660 688 646 710 620 716C602 718 588 712 578 700Z'), right.S, 9)}${crease('M584 664C598 656 612 656 624 662')}${crease('M590 688C602 682 614 682 626 688')}</svg>`;
}
