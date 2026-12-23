import { IDS, figure, cue } from '../app/figures.js';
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
const song = (o = {}) => ({ ...R.newSong('A', '', D), ...o });
test('leren komt vaak terug, bijhouden groeit rustig', () => {
  let s = song(); assert.equal(R.rateSong(s, 2, D).i, 2); assert.equal(R.rateSong(s, 0, D).i, 1);
  s = song({ lv: 4 }); let d = D, g = []; for (let i = 0; i < 6; i++) { s = R.rateSong(s, 2, d); g.push(s.i); d = s.due; } assert.deepEqual(g, [4, 9, 20, 44, 60, 60]);
  s = song({ lv: 3, i: 20, last: '2026-12-15' }); assert.equal(R.rateSong(s, 2, D).i, 21); assert.equal(R.rateSong(s, 0, D).i, 6);
});
test('vaker spelen dan voorgesteld blaast de tussentijd niet op', () => {
  let s = song({ lv: 4, i: 20, last: D, due: R.addDays(D, 20) }); for (let k = 1; k < 6; k++) s = R.rateSong(s, 2, R.addDays(D, k)); assert.equal(s.i, 20); assert.equal(s.due, R.addDays(D, 25));
  const x = R.rateSong(s, 2, s.last); assert.equal(x.due, s.due); assert.equal(R.rateSong(s, 0, s.last).due, R.addDays(s.last, 6));
});
test('voorstel: een om te leren, een om bij te houden, nooit wat je vandaag al speelde', () => {
  const L = [song({ n: 'hold', lv: 4, i: 9 }), song({ n: 'learn', last: '2027-01-01' }), song({ n: 'nieuw' }), song({ n: 'later', on: false }), song({ n: 'net', last: D })];
  assert.deepEqual(R.suggest(L, D).map(s => s.n), ['learn', 'hold']); assert.deepEqual(R.suggest([L[4]], D), []); assert.deepEqual(R.suggest(L.slice(1, 3), D).map(s => s.n), ['learn', 'nieuw']);
});
test('niveau omlaag laat een nummer weer vaker terugkomen', () => { const s = R.setLevel(song({ lv: 4, i: 30, due: '2027-02-01' }), 2, D); assert.deepEqual([s.lv, s.i, s.due], [2, 2, '2027-01-06']); assert.equal(R.setLevel(song({ lv: 3, i: 9 }), 4, D).i, 9); });
test('oude kaarten worden nummers met een niveau, logboek blijft', () => {
  const c = (n, i, last = null) => ({ id: R.uid(), n, i, e: 2, due: D, last }); const s = { ...st(), tz: { queue: [] }, log: [{ id: 'a', date: D, kind: 'Trekzak', min: 12 }], songs: [{ id: 'p', n: 'Pepijn', url: 'u', on: true, cards: [c('Hele nummer', 22, D)] }, { id: 'd', n: 'Sailor', url: '', on: false, cards: [c('Melodie rechts', 2, D), c('Bas links', 0), c('wissel van rij', 0), c('Samen spelen', 0)] }, { id: 'z', n: 'leeg', url: '', on: true, cards: [] }] };
  assert.ok(R.valid(s)); const m = R.migrate(s); assert.ok(R.valid(m)); assert.equal(m.log.length, 1); assert.equal(m.tz, null);
  assert.deepEqual(m.songs.map(x => [x.id, x.lv, x.i, x.last, x.note, x.on]), [['p', 3, 21, D, '', true], ['d', 1, 0, D, 'wissel van rij', false], ['z', 1, 0, null, '', true]]); assert.equal(R.migrate(m), m);
});
test('lesmail lezen', () => {
  const t = "Video's:\nDrunken Sailor (in Am) https://youtu.be/aaa\nDen tweerijer: https://youtu.be/bbb\n\nWals voor Petra\nhttps://www.youtube.com/watch?v=ccc\ngroet";
  const f = R.findSongs(t, [R.newSong('Drunken Sailor (Am)', '', D)]); assert.deepEqual(f.map(x => [x.n, x.dup]), [['Drunken Sailor (in Am)', true], ['Den tweerijer', false], ['Wals voor Petra', false]]);
  assert.deepEqual(R.findSongs("Carré de l'Est", []).map(x => x.n), ["Carré de l'Est"]);
});
test('back-up controleren', () => { assert.ok(R.valid(JSON.parse(JSON.stringify(st())))); assert.ok(!R.valid({ v: 1 })); assert.ok(!R.valid(null)); });

test('tijd per nummer past altijd in de sessie', () => {
  assert.deepEqual(R.splitMin({ a: 10 * 6e4, b: 5 * 6e4 }, 20), { a: 10, b: 5 }); assert.deepEqual(R.splitMin({ a: 90 * 6e4, b: 30 * 6e4 }, 20), { a: 15, b: 5 });
  const r = R.splitMin({ a: 9e4, b: 9e4, c: 9e4, d: 9e4 }, 6); assert.equal(Object.values(r).reduce((x, y) => x + y), 6); assert.deepEqual(R.splitMin({}, 5), {});
});
test('totale tijd per nummer en per niveau', () => { const log = [{ date: '2027-01-01', songs: [{ s: 'a', lv: 1, min: 10 }, { s: 'b', lv: 3, min: 4 }] }, { date: D, songs: [{ s: 'a', lv: 2, min: 5 }, { s: 'a', r: 2 }] }, { date: D }]; assert.deepEqual(R.songTime(log, 'a'), { min: 15, by: { 1: 10, 2: 5 } }); assert.equal(R.songTime(log, 'a', D).min, 5); });

test('elke oefening heeft een tekening, uitleg en meestal een wissel', () => {
  for (const e of R.EXERCISES) { assert.ok(IDS.includes(e.id), e.id); assert.ok(cue(e.id)); assert.ok(!/NaN|undefined/.test(figure(e.id)), e.id); const s = R.swaps(st(), e.id); assert.ok(s.same.length + s.group.length, e.id); assert.ok([...s.same, ...s.group].every(x => x.g === e.g && x.id !== e.id)); }
  assert.equal(new Set(R.EXERCISES.map(e => e.id)).size, IDS.length); assert.ok(!R.swaps(st(), 'bench', ['pushup']).same.some(e => e.id === 'pushup')); assert.equal(R.swaps(st(), 'biceps').group.length, 0);
});
test('nieuwe oefeningen erbij laat bestaande gegevens gelijk en verandert het schema niet', () => {
  const s = st(); s.ex = s.ex.filter(e => !e.alt); s.ex[0].n = 'Mijn naam'; s.ex[1].off = true; const o = structuredClone(s), n = R.addNew(s);
  assert.deepEqual(s, o); assert.deepEqual(n.ex.slice(0, o.ex.length), o.ex); assert.equal(n.ex.length, R.EXERCISES.length); assert.equal(R.addNew(n), n);
  for (const min of [20, 30, 45, 60]) { const p = { min, focus: 'Alles', skip: [] }; assert.deepEqual(R.buildPlan(n, D, p), R.buildPlan(o, D, p)); }
});
test('overzicht en reeksen', () => {
  const l = (date, kind, min, x = {}) => ({ date, kind, min, ...x }), L = [l('2027-01-01', 'Trekzak', 20), l('2027-01-02', 'Fietsen', 60, { commute: true }), l('2027-01-03', 'Kracht', 48), l('2027-01-03', 'Trekzak', 27)], m = R.dayMap(L);
  assert.deepEqual(Object.values(m).map(x => x.lv), [2, 1, 4]); assert.equal(m['2027-01-02'].min, 60); assert.deepEqual(Object.keys(R.dayMap(L, 'Trekzak')), ['2027-01-01', '2027-01-03']);
  assert.deepEqual(R.streaks(m, '2027-01-04'), { now: 3, best: 3, month: 3 }); assert.equal(R.streaks(m, '2027-01-05').now, 0); assert.deepEqual(R.streaks({}, D), { now: 0, best: 0, month: 0 });
});

test('alle bestanden hebben hetzelfde versienummer', async () => {
  const fs = await import('node:fs'), read = f => fs.readFileSync(new URL('../app/' + f, import.meta.url), 'utf8'), v = read('sw.js').match(/'(weekapp-\d+)'/)[1];
  for (const f of ['app.js', 'rules.js', 'figures.js', 'sync.js', 'style.css']) assert.ok(read(f).startsWith(`/* ${v} */`), f);
});
test('vorige workout is de laatste met sets', () => { const L = [{ id: 1, date: '2027-01-02', sets: [{}] }, { id: 2, date: '2027-01-03', sets: [{}] }, { id: 3, date: '2027-01-04', kind: 'Trekzak' }, { id: 4, date: '2027-01-01', sets: [{}] }]; assert.equal(R.lastWorkout(L).id, 2); assert.equal(R.lastWorkout([]), null); assert.equal(L[0].id, 1); });
