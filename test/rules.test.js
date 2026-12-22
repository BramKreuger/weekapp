import test from 'node:test'; import assert from 'node:assert/strict';
import * as R from '../app/rules.js';
const D = '2027-01-04'; // maandag
const st = () => R.emptyState();
let at = 0;
const doPlan = (s, day, p) => s.log.push({ id: R.uid(), at: ++at, date: day, kind: 'Kracht', min: 30, sets: p.flatMap(q => q.sets.map(x => ({ ex: q.ex, kg: x.kg ?? 20, r: x.r }))) });
const sess = (s, day, ex, kg, reps) => s.log.push({ id: R.uid(), at: ++at, date: day, kind: 'Kracht', min: 30, sets: reps.map(r => ({ ex, kg, r })) });

test('datums en zomertijd', () => {
  assert.equal(R.monday('2027-01-10'), D); assert.equal(R.monday(D), D);
  assert.equal(R.addDays('2027-03-27', 2), '2027-03-29'); assert.equal(R.diff('2027-03-29', '2027-03-27'), 2);
});
for (const [n, min, days] of [[5, 20, [0, 1, 2, 4, 5]], [3, 30, [0, 2, 4]], [2, 45, [0, 3]]])
  test(`${n}x${min} vult de week en blijft binnen de tijd`, () => {
    const s = st();
    for (const d of days) { const p = R.buildPlan(s, R.addDays(D, d), { min, focus: 'Alles', skip: [] }); assert.ok(p.length); assert.ok(R.planMinutes(s, p, min) <= min); doPlan(s, R.addDays(D, d), p); }
    const w = R.weekStats(s, D); assert.ok(w.total >= 28, 'sets ' + w.total); assert.equal(w.visits, n);
    for (const g of R.FOCUS.Alles) assert.ok(w.sets[g] >= 2, g);
  });
test('eerste training mengt boven en onder', () => { const s = st(), g = R.buildPlan(s, D, { min: 30, focus: 'Alles', skip: [] }).map(q => s.ex.find(e => e.id === q.ex).g); assert.ok(g.some(x => 'benen heup kuiten'.includes(x)) && g.some(x => 'borst rug schouders'.includes(x))); });
test('overslaan en uitgezette oefening', () => { const s = st(); s.ex.find(e => e.id === 'bench').off = true; const p = R.buildPlan(s, D, { min: 60, focus: 'Alles', skip: ['benen'] }); assert.ok(!p.some(q => ['press', 'step', 'bench'].includes(q.ex))); });
test('volle week geeft lichte extra training', () => { const s = st(); for (let i = 0; i < 6; i++) doPlan(s, D, R.buildPlan(s, D, { min: 60, focus: 'Alles', skip: [] })); const p = R.buildPlan(s, D, { min: 30, focus: 'Alles', skip: [] }); assert.ok(p.length && p.every(q => q.sets.length === 2)); });
test('na hardlopen geen zware beenoefening in een korte training', () => { const s = st(); s.log.push({ id: 'a', at: 1, date: D, kind: 'Hardlopen', min: 25 }); const p = R.buildPlan(s, D, { min: 20, focus: 'Alles', skip: [] }); assert.ok(!p.some(q => ['press', 'step', 'hip'].includes(q.ex))); });
test('gewicht: herhaling erbij, dan zwaarder, eigen gewicht wint', () => {
  const s = st(), b = s.ex[0]; assert.equal(R.next(s, b).kg, null);
  sess(s, D, 'bench', 22, [10, 9]); assert.deepEqual([R.next(s, b).kg, R.next(s, b).reps], [22, [11, 10]]);
  sess(s, '2027-01-06', 'bench', 22, [12, 12]); assert.deepEqual([R.next(s, b).kg, R.next(s, b).up], [24, true]);
  s.kg.bench = { kg: 18, at: ++at }; assert.equal(R.next(s, b).kg, 18);
  sess(s, '2027-01-08', 'bench', 18, [8, 8]); assert.equal(R.next(s, b).kg, 18); assert.equal(R.next(s, b).own, undefined);
});
test('eigen gewicht gaat nooit omhoog in kilo', () => { const s = st(), b = s.ex.find(e => e.id === 'bug'); sess(s, D, 'bug', 0, [10, 10]); assert.deepEqual([R.next(s, b).kg, R.next(s, b).up], [0, false]); });
test('stilstand na drie keer', () => { const s = st(); for (let i = 0; i < 4; i++) sess(s, R.addDays(D, i * 3), 'row', 40, [10]); assert.ok(R.stuck(s, 'row')); sess(s, '2027-01-20', 'row', 40, [12]); assert.ok(!R.stuck(s, 'row')); });
test('hardloopstappen', () => { const l = (f, i) => ({ date: R.addDays(D, i), kind: 'Hardlopen', min: 25, feel: f }); assert.equal(R.runStep([]).min, 22); assert.equal(R.runStep([l('Licht', 0)]).min, 25); assert.equal(R.runStep([l('Goed', 0), l('Goed', 2)]).min, 25); assert.equal(R.runStep([l('Zwaar', 0)]).min, 22); assert.equal(R.runStep(Array.from({ length: 20 }, (_, i) => l('Licht', i))).min, 25); });
test('tussentijden groeien rustig', () => { let c = R.newCard('x', D), d = D, g = []; for (let i = 0; i < 6; i++) { c = R.rate(c, 2, d); g.push(c.i); d = c.due; } assert.deepEqual(g, [2, 4, 9, 20, 44, 60]); });
test('opnieuw, nogmaals en extra', () => {
  const c = { ...R.newCard('x', D), i: 20, last: D }; const a = R.rate(c, 0, D); assert.equal(a.i, 6); assert.equal(a.due, '2027-01-05');
  assert.equal(R.rate(a, 3, D, 'again').i, 6); assert.equal(R.rate({ ...c, due: '2027-01-20' }, 2, D, 'extra').due, '2027-01-20'); assert.equal(R.rate({ ...c, due: '2027-01-20' }, 1, D, 'extra').due, '2027-01-05');
});
test('samen spelen komt vrij en blijft vrij', () => { const s = R.newSong('A', '', D); assert.equal(R.open(s).length, 2); s.cards[0].i = s.cards[1].i = 4; assert.equal(R.open(s).length, 3); s.cards[2].last = D; s.cards[0].i = 1; assert.equal(R.open(s).length, 3); });
test('60 dagen oefenen: altijd een volle sessie, hooguit 2 nieuw', () => {
  const songs = Array.from({ length: 5 }, (_, i) => R.newSong('N' + i, '', D));
  for (let k = 0; k < 60; k++) { const day = R.addDays(D, k), q = R.makeQueue(songs, day, 15); if (k > 3) assert.equal(q.length, 5, 'dag ' + k);
    const get = x => songs.find(s => s.id === x.s).cards; assert.ok(q.filter(x => !get(x).find(c => c.id === x.c).last).length <= 2);
    for (const x of q) { const L = get(x), i = L.findIndex(c => c.id === x.c); L[i] = { ...R.rate(L[i], 2, day, x.mode), first: L[i].first || day }; } }
  assert.ok(songs.every(s => s.cards.every(c => c.i >= 9)));
});
test('lesmail lezen', () => {
  const t = "Video's:\nDrunken Sailor (in Am) https://youtu.be/aaa\nDen tweerijer: https://youtu.be/bbb\n\nWals voor Petra\nhttps://www.youtube.com/watch?v=ccc\ngroet";
  const f = R.findSongs(t, [R.newSong('Drunken Sailor (Am)', '', D)]); assert.deepEqual(f.map(x => [x.n, x.dup]), [['Drunken Sailor (in Am)', true], ['Den tweerijer', false], ['Wals voor Petra', false]]);
  assert.deepEqual(R.findSongs("Carré de l'Est", []).map(x => x.n), ["Carré de l'Est"]);
});
test('back-up controleren', () => { assert.ok(R.valid(JSON.parse(JSON.stringify(st())))); assert.ok(!R.valid({ v: 1 })); assert.ok(!R.valid(null)); });
test('tweede sessie op dezelfde dag is ook vol en verschuift niets bij Goed', () => {
  const songs = Array.from({ length: 3 }, (_, i) => ({ ...R.newSong('N' + i, '', D), cards: [R.newCard('a', D), R.newCard('b', D)].map(c => ({ ...c, i: 5 })) }));
  const play = () => { const q = R.makeQueue(songs, D, 15); for (const x of q) { const L = songs.find(s => s.id === x.s).cards, i = L.findIndex(c => c.id === x.c); L[i] = R.rate(L[i], 2, D, x.mode); } return q; };
  play(); play(); const before = JSON.stringify(songs), q = play(); assert.equal(q.length, 5); assert.equal(JSON.stringify(songs), before);
});
