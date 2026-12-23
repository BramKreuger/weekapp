/* weekapp-8 */
// Eigen bewegende tekeningen per oefening. a = begin, b = eind; ellebogen en knieën worden berekend.
// s schouder, h heup, d hand, f voet (enkel); d2/f2 tweede arm of been; E/K vaste elleboog of knie; t teen.
const st = { s: [80, 30], h: [80, 62], f: [80, 110], d: [82, 64] };
const seat = (x, y = 86) => `M${x - 12} ${y}h26M${x} ${y}V112`;
const sit = { h: [60, 80], s: [58, 48], f: [88, 110] };
const lie = { h: [62, 78], s: [94, 78], f: [42, 110] };
const F = {
  bench: { a: { ...lie, d: [90, 63] }, b: { d: [94, 45] }, el: -1, kn: -1, w: 'db', p: 'M54 84H112M62 84V112M104 84V112', c: 'Lig plat, laat je ellebogen schuin zakken en duw recht omhoog.' },
  idb: { a: { h: [70, 80], s: [90, 55], f: [44, 110], d: [76, 48] }, b: { d: [82, 23] }, el: -1, kn: -1, w: 'db', p: 'M62 86H78L102 56M74 86V112', c: 'Bank schuin. Duw recht omhoog boven je bovenborst.' },
  incline: { a: { h: [70, 80], s: [90, 55], f: [44, 110], d: [76, 48] }, b: { d: [70, 29] }, el: -1, kn: -1, w: 'lever', x: [40, 14], p: 'M62 86H78L102 56M74 86V112M34 14H46', c: 'Rug tegen het schuine kussen, duw de handgrepen van je af.' },
  chestm: { a: { ...sit, d: [72, 54] }, b: { d: [91, 52] }, el: 1, kn: -1, w: 'lever', x: [84, 8], p: seat(60) + 'M50 86V40M50 8H84', c: 'Rug tegen de leuning, duw de handgrepen recht naar voren.' },
  pushup: { a: { s: [112, 97], h: [80, 101], f: [33, 107], d: [112, 110] }, b: { s: [112, 77], h: [82, 88] }, el: 1, kn: -1, w: '', p: '', c: 'Lichaam in één lijn. Te zwaar? Zet je handen op een bank.' },
  row: { a: { h: [64, 78], s: [90, 58], f: [50, 110], d: [94, 91] }, b: { d: [80, 74] }, el: 1, kn: -1, w: 'db', p: 'M66 88L102 60M84 75V112', c: 'Borst op het kussen, trek je ellebogen naar achteren.' },
  crow: { a: { h: [54, 88], s: [57, 56], f: [100, 98], d: [88, 66] }, b: { d: [68, 71], s: [54, 56] }, el: 1, kn: -1, w: 'cable', x: [148, 72], p: 'M40 94H68M54 94V112M108 86V108M148 40V112', c: 'Rechtop zitten, trek de greep naar je buik.' },
  dbrow: { a: { h: [58, 66], s: [89, 59], f: [54, 110], d: [89, 93], d2: [104, 86] }, b: { d: [78, 70] }, el: 1, kn: -1, w: 'db', p: 'M92 88H132M98 88V112M126 88V112', c: 'Steun op een bank, trek de dumbbell naar je heup.' },
  lat: { a: { h: [76, 88], s: [76, 56], f: [96, 110], d: [84, 23] }, b: { d: [89, 50], s: [73, 57] }, el: 1, kn: -1, w: 'cable', bar: 1, x: [88, -6], p: seat(76, 94) + 'M88 76H104', c: 'Trek de stang naar je bovenborst, ellebogen omlaag.' },
  closelat: { a: { h: [76, 88], s: [76, 56], f: [96, 110], d: [84, 23] }, b: { d: [85, 54], s: [71, 57] }, el: 1, kn: -1, w: 'cable', x: [88, -6], p: seat(76, 94) + 'M88 76H104', c: 'Smalle greep, trek naar je borst zonder te zwaaien.' },
  pullup: { a: { s: [78, 42], h: [78, 74], f: [62, 116], d: [82, 9] }, b: { s: [76, 21], h: [74, 53], f: [58, 95] }, el: 1, kn: -1, w: '', p: 'M60 7H104', c: 'Trek je borst naar de stang en zak rustig helemaal uit.' },
  landmine: { a: { s: [78, 31], h: [74, 62], f: [72, 110], d: [90, 42] }, b: { s: [84, 32], d: [108, 14] }, el: 1, kn: -1, w: 'lever', x: [152, 110], p: '', c: 'Duw het uiteinde van de stang schuin omhoog en van je af.' },
  dbpress: { a: { h: [74, 82], s: [73, 50], f: [100, 110], d: [83, 43] }, b: { d: [76, 17] }, el: 1, kn: -1, w: 'db', p: seat(74, 88) + 'M64 88V44', c: 'Rug tegen de leuning, duw recht boven je hoofd.' },
  spm: { a: { h: [74, 82], s: [73, 50], f: [100, 110], d: [85, 42] }, b: { d: [78, 17] }, el: 1, kn: -1, w: 'lever', x: [44, 34], p: seat(74, 88) + 'M64 88V44M44 34V112', c: 'Rug tegen de leuning, duw de handgrepen omhoog.' },
  lateral: { v: 1, a: { d: [84, 62], d2: [66, 62] }, b: { d: [122, 33] }, w: 'cable', x: [36, 110], p: 'M36 30V112', c: 'Kabel laag aan de andere kant. Til je arm zijwaarts tot schouderhoogte.' },
  dblat: { v: 1, a: { d: [95, 63], d2: [65, 63] }, b: { d: [122, 33], d2: [38, 33] }, w: 'db', w2: 1, p: '', c: 'Til beide armen zijwaarts tot schouderhoogte.' },
  reverse: { v: 1, up: -14, a: { d: [84, 48], d2: [76, 48] }, b: { d: [122, 48], d2: [38, 48] }, w: 'grip', w2: 1, sit: 1, p: 'M64 90H96M80 90V112', c: 'Borst tegen het kussen, open je armen naar achteren.' },
  rearfly: { v: 1, bent: 1, a: { d: [86, 88], d2: [74, 88] }, b: { d: [120, 56], d2: [40, 56] }, w: 'db', w2: 1, p: '', c: 'Buig voorover met rechte rug, open je armen opzij.' },
  face: { a: { ...st, d: [113, 26] }, b: { d: [90, 20] }, el: 1, kn: -1, w: 'cable', x: [150, 22], p: 'M150 0V112', c: 'Trek het touw naar je gezicht, ellebogen hoog en wijd.' },
  press: { a: { h: [54, 92], s: [32, 69], f: [82, 74], d: [54, 86] }, b: { f: [90, 62] }, el: 1, kn: -1, w: 'plate', p: 'M22 72L48 100H64M48 100V112', c: 'Duw de plaat weg vanuit je hele voet. Houd je onderrug tegen het kussen.' },
  goblet: { a: { ...st, d: [92, 42] }, b: { h: [64, 88], s: [77, 59], d: [90, 70] }, el: 1, kn: -1, w: 'db', p: '', c: 'Dumbbell tegen je borst, zak tussen je knieën.' },
  step: { a: { h: [76, 67], s: [82, 36], f: [98, 94], f2: [66, 110], d: [80, 69] }, b: { h: [98, 46], s: [99, 14], f2: [94, 94], d: [100, 48] }, el: 1, kn: -1, w: 'db', p: 'M86 95H124V112M86 95V112', c: 'Zet je hele voet op het lage opstapje en stap rustig op en af.' },
  split: { a: { h: [76, 66], s: [77, 34], f: [98, 110], f2: [50, 108], d: [77, 68] }, b: { h: [76, 84], s: [78, 52], d: [78, 86] }, el: 1, kn: -1, w: 'db', p: '', c: 'Eén voet voor, zak recht naar beneden en kom weer op.' },
  ext: { a: { h: [60, 74], s: [55, 42], K: [84, 74], f: [80, 98], d: [62, 74] }, b: { f: [108, 72] }, el: 1, kn: -1, w: 'pad', p: seat(64, 80) + 'M48 80L43 44', c: 'Strek je knieën rustig en laat gecontroleerd zakken.' },
  curl: { a: { h: [60, 74], s: [55, 42], K: [84, 74], f: [108, 76], d: [62, 74] }, b: { f: [79, 98] }, el: 1, kn: -1, w: 'pad', p: seat(64, 80) + 'M48 80L43 44M74 66H84', c: 'Trek je hielen onder de stoel en laat rustig terugkomen.' },
  lcurl: { a: { h: [72, 76], s: [104, 74], K: [48, 77], f: [24, 78], d: [112, 94] }, b: { f: [41, 54] }, el: -1, kn: -1, w: 'pad', p: 'M50 83H116M60 83V112M108 83V112', c: 'Lig op je buik en trek je hielen naar je billen.' },
  hip: { a: { s: [46, 76], h: [70, 97], f: [108, 110], d: [68, 92] }, b: { h: [78, 76], d: [76, 71] }, el: 1, up: 1, kn: -1, w: 'hipbar', p: 'M22 82H48V112M22 82V112', c: 'Schouders op de bank, duw je heupen omhoog tot je recht bent.' },
  bridge: { a: { s: [42, 105], h: [74, 106], f: [100, 110], d: [74, 109] }, b: { h: [70, 90] }, el: 1, up: 1, kn: -1, w: '', p: '', c: 'Lig op je rug, duw je heupen omhoog en knijp je billen aan.' },
  rdl: { a: { ...st, d: [84, 63] }, b: { h: [64, 65], s: [92, 50], d: [90, 83] }, el: 1, kn: -1, w: 'db', p: '', c: 'Heupen naar achteren, rug recht, gewicht dicht langs je benen.' },
  backext: { a: { h: [72, 66], s: [90, 92], f: [40, 101], d: [84, 86] }, b: { s: [100, 51], d: [90, 58] }, el: 1, kn: -1, w: '', p: 'M66 72L82 74M74 73V112M32 104H52', c: 'Kom op tot je lichaam recht is, niet verder.' },
  calf: { a: { s: [80, 28], h: [80, 60], f: [80, 108], t: [90, 102], d: [90, 22] }, b: { s: [80, 15], h: [80, 47], f: [80, 95], d: [90, 9] }, el: 1, kn: -1, w: 'shoulder', p: 'M85 104H106V112M85 104V112', c: 'Zak met je hiel diep en kom hoog op je tenen.' },
  onecalf: { a: { s: [80, 28], h: [80, 60], f: [80, 108], t: [90, 102], f2: [62, 92], d: [82, 66] }, b: { s: [80, 15], h: [80, 47], f: [80, 95], f2: [62, 80], d: [82, 54] }, el: 1, kn: -1, w: 'db', p: 'M85 104H106V112M85 104V112', c: 'Op één been op een randje. Houd je met je vrije hand vast.' },
  scalf: { a: { h: [54, 78], s: [54, 46], f: [80, 108], t: [90, 102], d: [74, 72] }, b: { f: [80, 96], d: [74, 64] }, el: 1, kn: -1, w: 'knee', p: seat(54, 84) + 'M85 104H106V112M85 104V112', c: 'Gewicht op je knieën, kom hoog op je tenen.' },
  lpcalf: { a: { h: [54, 92], s: [32, 69], f: [91, 62], t: [88, 52], d: [54, 86] }, b: { t: [99, 56] }, el: 1, kn: -1, w: 'toeplate', p: 'M22 72L48 100H64M48 100V112', c: 'Benen bijna recht, duw de plaat alleen met je voorvoet.' },
  bug: { a: { s: [58, 104], h: [90, 104], f: [112, 80], f2: [112, 80], d: [58, 71], d2: [58, 71] }, b: { f2: [136, 100], d2: [26, 94] }, el: 1, kn: -1, w: '', p: '', c: 'Onderrug op de grond. Strek langzaam één arm en het andere been.' },
  birddog: { a: { s: [98, 78], h: [66, 82], K: [66, 108], f: [42, 108], f2: [42, 108], d: [98, 110], d2: [98, 110] }, b: { f2: [20, 78], d2: [131, 70] }, el: 1, kn: -1, w: '', p: '', c: 'Op handen en knieën. Strek één arm en het andere been, romp stil.' },
  pallof: { a: { ...st, d: [90, 42] }, b: { d: [113, 38] }, el: 1, kn: -1, w: 'cable', x: [40, 50], p: 'M40 0V112', c: 'Kabel naast je op borsthoogte. Strek je armen en draai niet mee.' },
  woodchop: { v: 1, a: { d: [112, 16], d2: [112, 16] }, b: { d: [52, 66], d2: [52, 66] }, w: 'cable', x: [146, 0], p: 'M146 0V112', c: 'Trek de kabel schuin van hoog naar laag, draai vanuit je romp.' },
  triceps: { a: { ...st, E: [79, 47], d: [94, 38] }, b: { d: [84, 63] }, el: 1, kn: -1, w: 'cable', x: [100, -6], p: '', c: 'Ellebogen tegen je zij, strek je armen naar beneden.' },
  ohtri: { a: { ...st, E: [84, 13], d: [68, 18] }, b: { d: [82, -4] }, el: 1, kn: -1, w: 'db', p: '', c: 'Bovenarmen naast je hoofd, strek je armen omhoog.' },
  biceps: { a: { ...st, E: [79, 47], d: [83, 63] }, b: { d: [92, 36] }, el: 1, kn: -1, w: 'db', p: '', c: 'Ellebogen stil, buig je armen zonder te zwaaien.' },
  ccurl: { a: { ...st, E: [79, 47], d: [84, 63] }, b: { d: [92, 36] }, el: 1, kn: -1, w: 'cable', x: [112, 108], p: '', c: 'Kabel laag, ellebogen stil, buig je armen.' },
  hammer: { a: { ...st, E: [79, 47], d: [83, 63] }, b: { d: [92, 36] }, el: 1, kn: -1, w: 'hammer', p: '', c: 'Als een gewone curl, maar met je duimen omhoog.' },
};
export const IDS = Object.keys(F), cue = id => F[id]?.c || '';

const mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k), r1 = n => Math.round(n * 10) / 10;
const turn = (c, p, q, k) => { // draai om een vast gewricht
  const A = Math.atan2(p[1] - c[1], p[0] - c[0]); let d = Math.atan2(q[1] - c[1], q[0] - c[0]) - A; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
  const R = Math.hypot(p[0] - c[0], p[1] - c[1]) * (1 - k) + Math.hypot(q[0] - c[0], q[1] - c[1]) * k; return [c[0] + R * Math.cos(A + d * k), c[1] + R * Math.sin(A + d * k)];
};
function joint(p, q, l, dir) { const x = q[0] - p[0], y = q[1] - p[1], D = Math.hypot(x, y) || 1, h = Math.sqrt(Math.max(0, l * l - D * D / 4)) * dir; return [p[0] + x / 2 - y / D * h, p[1] + y / 2 + x / D * h]; }
function pose(f, k) {
  const at = n => { const p = f.a[n], q = f.b[n] || p; return p && mix(p, q, k); }, o = {};
  if (f.v) { // van voren
    const y = f.bent ? 22 : -(f.up || 0), s = 30 + y, hip = f.bent ? 66 : 62 + y; o.head = [80, s - 13 + (f.bent ? 5 : 0)];
    o.L = [[[80, s - 4], [80, hip]], [[70, s], [90, s]], [[90, s], mix([90, s], at('d'), .5), at('d')], [[70, s], mix([70, s], at('d2'), .5), at('d2')], ...(f.sit ? [[[80, hip], [94, hip + 6], [94, 110]], [[80, hip], [66, hip + 6], [66, 110]]] : [[[80, hip], [89, 110]], [[80, hip], [71, 110]]])]; o.d = at('d'); o.d2 = at('d2'); return o;
  }
  const s = at('s'), h = at('h'), E = at('E'), K = at('K'), d = E ? turn(E, f.a.d, f.b.d || f.a.d, k) : at('d'), ft = K && !f.a.f2 ? turn(K, f.a.f, f.b.f || f.a.f, k) : at('f');
  const kn = K || joint(h, ft, 24, f.kn), el = E || joint(s, d, 17, f.el), T = Math.hypot(s[0] - h[0], s[1] - h[1]), t = at('t') || [ft[0] + 9, ft[1]];
  const flat = Math.abs(s[1] - h[1]) < 20 || f.w === 'plate' || f.w === 'toeplate';
  o.head = [s[0] + (s[0] - h[0]) / T * 13 + (flat ? 0 : 2), s[1] + (s[1] - h[1]) / T * 13];
  if (f.up) o.head[1] = Math.min(o.head[1], s[1] - 1); // ligt op bank of grond
  o.L = [[s, h], [h, kn, ft, ...(flat && !f.a.t ? [] : [t])], [s, el, d]]; o.back = [];
  if (f.a.d2) { const p = at('d2'); o.back.push([s, joint(s, p, 17, f.el), p]); }
  if (f.a.f2) { const p = at('f2'); o.back.push([h, joint(h, p, 24, f.kn), p]); }
  return Object.assign(o, { d, f: ft, kn, h, s, t });
}
const wave = [0, 0, .06, .25, .5, .75, .94, 1, 1, .94, .75, .5, .25, .06, 0];
export function figure(id, small, still) {
  const f = F[id]; if (!f) return '';
  const ks = still ? [1] : wave, P = ks.map(k => pose(f, k)), pt = p => r1(p[0]) + ',' + r1(p[1]);
  const anim = (n, v) => still ? '' : `<animate attributeName="${n}" dur="3.2s" repeatCount="indefinite" values="${v.join(';')}"/>`;
  const line = (get, c) => { const v = P.map(p => get(p).map(pt).join(' ')); return `<polyline class="${c}" points="${v[0]}">${anim('points', v)}</polyline>`; };
  const around = (get, c) => line(p => { const [x, y] = get(p); return c.map(([a, b]) => [x + a, y + b]); }, 'fw');
  const W = { db: [[-6, 0], [6, 0]], hammer: [[0, -6], [0, 6]], grip: [[0, -4], [0, 4]], pad: [[-3, -3], [3, 3]], cable: f.bar ? [[-9, 1], [9, -1]] : [[-3, -3], [3, 3]], lever: [[-3, -3], [3, 3]] }[f.w];
  const w = (W ? around(p => p.f && f.w === 'pad' ? p.f : p.d, W) + (f.w2 ? around(p => p.d2, W) : '') : '')
    + (f.w === 'hipbar' ? around(p => [p.h[0], p.h[1] - 7], [[-6, 0], [6, 0]]) : f.w === 'shoulder' ? around(p => [p.s[0], p.s[1] - 4], [[-8, 0], [8, 0]]) : f.w === 'knee' ? around(p => [p.kn[0], p.kn[1] - 5], [[-8, 0], [8, 0]]) : f.w === 'plate' ? around(p => p.f, [[-9, -13], [12, 10]]) : f.w === 'toeplate' ? around(p => p.t, [[-9, -9], [9, 13]]) : '');
  const rope = f.x ? line(p => [p.d, f.x], f.w === 'lever' ? 'fl' : 'fc') : '', H = P.map(p => p.head);
  return `<svg class="fig${small ? ' mini' : ''}" viewBox="0 -14 160 130" aria-hidden="true"><path class="fp" d="M8 113H152${f.p}"/>${rope}${(P[0].back || []).map((_, i) => line(p => p.back[i], 'fb')).join('')}<circle class="fh" r="7" cx="${r1(H[0][0])}" cy="${r1(H[0][1])}">${anim('cx', H.map(h => r1(h[0])))}${anim('cy', H.map(h => r1(h[1])))}</circle>${P[0].L.map((_, i) => line(p => p.L[i], 'fm')).join('')}${w}</svg>`;
}
