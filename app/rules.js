// Alle regels van de app: geen scherm, geen opslag. Getest in test/rules.test.js.
export const GROUPS = {
  borst: ['Borst', 5], rug: ['Rug', 6], schouders: ['Schouders', 5], benen: ['Bovenbenen', 4],
  heup: ['Heupen', 5], kuiten: ['Kuiten', 4], romp: ['Romp', 4], armen: ['Armen', 0],
};
export const FOCUS = {
  Alles: ['borst', 'rug', 'schouders', 'benen', 'heup', 'kuiten', 'romp'],
  Boven: ['borst', 'rug', 'schouders', 'romp'],
  Benen: ['benen', 'heup', 'kuiten', 'romp'],
};
const area = g => g === 'romp' ? 'r' : ['benen', 'heup', 'kuiten'].includes(g) ? 'o' : 'b';

// cost = minuten per set met rust; unit zegt wat het gewicht betekent; inc 0 = eigen gewicht.
const E = (id, n, g, lo, hi, inc, cost, unit = '') => ({ id, n, g, lo, hi, inc, cost, unit });
export const EXERCISES = [
  E('bench', 'Dumbbell bench press', 'borst', 8, 12, 2, 2.75, 'per hand'),
  E('incline', 'Incline chest press', 'borst', 8, 12, 5, 2.75),
  E('row', 'Chest-supported row', 'rug', 8, 12, 5, 2.75),
  E('lat', 'Lat pulldown', 'rug', 8, 12, 5, 2.75),
  E('landmine', 'Landmine press', 'schouders', 8, 12, 2.5, 2.75, 'zonder stang'),
  E('lateral', 'Cable lateral raise', 'schouders', 12, 15, 1.25, 2, 'per kant'),
  E('reverse', 'Reverse pec deck', 'schouders', 12, 15, 5, 2),
  E('press', 'Leg press', 'benen', 10, 12, 10, 2.75),
  E('step', 'Lage step-up', 'benen', 8, 10, 2, 2.75, 'per hand'),
  E('hip', 'Hip thrust', 'heup', 10, 12, 5, 2.75),
  E('curl', 'Seated leg curl', 'heup', 10, 15, 5, 2),
  E('calf', 'Standing calf raise', 'kuiten', 12, 15, 5, 2),
  E('scalf', 'Seated calf raise', 'kuiten', 12, 15, 5, 2),
  E('bug', 'Dead bug', 'romp', 8, 10, 0, 1.5, 'per kant'),
  E('pallof', 'Pallof press', 'romp', 10, 12, 1.25, 1.5, 'per kant'),
  E('triceps', 'Cable triceps pushdown', 'armen', 10, 15, 2.5, 2),
  E('biceps', 'Dumbbell biceps curl', 'armen', 10, 15, 1, 2, 'per hand'),
];

/* Datums: overal 'JJJJ-MM-DD' in lokale tijd */
export const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
export const diff = (a, b) => Math.round((parse(a) - parse(b)) / 864e5);
export const monday = s => addDays(s, -((parse(s).getDay() + 6) % 7));

/* Logboek */
export const inWeek = (log, day) => { const a = monday(day), b = addDays(a, 7); return log.filter(l => l.date >= a && l.date < b); };
export const isVisit = l => l.kind !== 'Trekzak' && l.kind !== 'Fietsen';
const byDate = (a, b) => a.date.localeCompare(b.date) || (a.at || 0) - (b.at || 0);
export function weekStats(state, day) {
  const log = inWeek(state.log, day), sets = {}, used = [];
  for (const l of log) for (const s of l.sets || []) {
    const e = state.ex.find(x => x.id === s.ex); if (!e) continue;
    sets[e.g] = (sets[e.g] || 0) + 1; if (!used.includes(s.ex)) used.push(s.ex);
  }
  const tz = log.filter(l => l.kind === 'Trekzak'), sum = a => a.reduce((t, l) => t + l.min, 0);
  return {
    log: [...log].sort(byDate), sets, used, total: Object.values(sets).reduce((a, b) => a + b, 0),
    visits: log.filter(isVisit).length, min: sum(log.filter(isVisit)),
    tzDays: new Set(tz.map(l => l.date)).size, tzMin: sum(tz), bike: sum(log.filter(l => l.kind === 'Fietsen')),
  };
}

/* Gewichten */
export const e1rm = (kg, r) => Math.round(kg * (1 + r / 30) * 10) / 10;
export function history(state, id) {
  return [...state.log].sort(byDate).filter(l => l.sets?.some(s => s.ex === id)).map(l => {
    const sets = l.sets.filter(s => s.ex === id), kg = Math.max(...sets.map(s => s.kg || 0));
    const best = sets.reduce((a, s) => e1rm(s.kg || 0, s.r) > e1rm(a.kg || 0, a.r) ? s : a);
    return { date: l.date, at: l.at || 0, sets, kg, best, v: e1rm(best.kg || 0, best.r) };
  });
}
// Wat staat er de volgende keer klaar? Een zelf ingesteld gewicht wint tot je er weer mee traint.
export function next(state, ex) {
  const h = history(state, ex.id), last = h.at(-1), own = state.kg[ex.id];
  if (own && (!last || own.at > last.at)) return { kg: own.kg, reps: [ex.lo], up: false, own: true, last };
  if (!last) return { kg: ex.inc ? null : 0, reps: [ex.lo], up: false, last: null };
  const all = last.sets.length >= 2 && last.sets.every(s => s.r >= ex.hi && (s.kg || 0) >= last.kg);
  if (all && ex.inc) return { kg: last.kg + ex.inc, reps: [ex.lo], up: true, last };
  return { kg: last.kg, reps: last.sets.map(s => Math.min(ex.hi, s.r + 1)), up: false, last };
}
export function stuck(state, id) {
  const h = history(state, id); if (h.length < 4) return false;
  return Math.max(...h.slice(-3).map(x => x.v)) <= Math.max(...h.slice(0, -3).map(x => x.v));
}

/* Training samenstellen */
export function planItem(state, ex, n) {
  const x = next(state, ex);
  return { ex: ex.id, sets: Array.from({ length: n }, (_, i) => ({ kg: x.kg, r: x.reps[i] ?? x.reps.at(-1), ok: false })) };
}
const warmup = min => min <= 20 ? 3 : 5;
export function planMinutes(state, plan, min) {
  return Math.round(plan.reduce((a, q) => a + q.sets.length * state.ex.find(e => e.id === q.ex).cost, 0) + warmup(min));
}
export function tiredFrom(log, day) {
  const l = [...log].sort(byDate).filter(l => (l.kind === 'Hardlopen' || l.kind === 'Klimmen') && diff(day, l.date) >= 0 && diff(day, l.date) <= 1).at(-1);
  return l ? { kind: l.kind, area: l.kind === 'Hardlopen' ? 'o' : 'b' } : null;
}
export function buildPlan(state, day, { min, focus, skip }) {
  const week = weekStats(state, day), tired = tiredFrom(state.log, day), p = [], add = {};
  const fresh = new Set(state.log.filter(l => { const d = diff(day, l.date); return d >= 0 && d <= 1; })
    .flatMap(l => l.sets || []).map(s => state.ex.find(e => e.id === s.ex)?.g));
  const seen = id => history(state, id).at(-1)?.at || 0;
  const allowed = FOCUS[focus].filter(g => !skip.includes(g));
  const left = g => GROUPS[g][1] - (week.sets[g] || 0) - (add[g] || 0);
  const extra = allowed.every(g => left(g) <= 0);
  let budget = min - warmup(min);
  for (;;) {
    const c = allowed.map(g => {
      const ex = state.ex.filter(e => e.g === g && !e.off && !p.some(q => q.ex === e.id))
        .sort((a, b) => week.used.includes(a.id) - week.used.includes(b.id) || seen(a.id) - seen(b.id))[0];
      if (!ex) return null;
      const need = extra ? (add[g] ? 0 : 2) : left(g);
      const n = Math.min(3, Math.max(2, need), Math.floor(budget / ex.cost));
      if (need <= 0 || n < 2) return null;
      const s = need / GROUPS[g][1] + (ex.cost > 2.5 ? .15 : 0) - (tired?.area === area(g) ? .6 : 0) - (fresh.has(g) ? .4 : 0)
        - .3 * p.filter(q => area(state.ex.find(e => e.id === q.ex).g) === area(g)).length;
      return { ex, n, s };
    }).filter(Boolean).sort((a, b) => b.s - a.s)[0];
    if (!c) break;
    p.push(planItem(state, c.ex, c.n)); add[c.ex.g] = (add[c.ex.g] || 0) + c.n; budget -= c.n * c.ex.cost;
  }
  const cost = q => state.ex.find(e => e.id === q.ex).cost;
  return p.sort((a, b) => cost(b) - cost(a));
}

/* Hardlopen: blokken uit het trainingsplan. Licht of twee keer goed = stap verder, zwaar = stap terug. */
export const RUNS = [[4, 1, 2], [5, 1, 2], [6, 1, 2], [5, 2, 2], [4, 3, 2], [3, 5, 2], [2, 8, 2], [1, 15, 0]];
export function runStep(log) {
  let i = 0, good = 0;
  for (const l of [...log].sort(byDate)) if (l.kind === 'Hardlopen') {
    if (l.feel === 'Licht') { i++; good = 0; } else if (l.feel === 'Zwaar') { i--; good = 0; }
    else if (l.feel === 'Goed' && ++good === 2) { i++; good = 0; }
    i = Math.max(0, Math.min(RUNS.length - 1, i));
  }
  const [n, jog, walk] = RUNS[i];
  return {
    min: 10 + n * (jog + walk),
    text: n === 1 ? `5 min wandelen, ${jog} min rustig joggen, 5 min uitlopen.` : `5 min wandelen, dan ${n} keer ${jog} min joggen en ${walk} min wandelen, 5 min uitlopen.`,
  };
}

/* Trekzak: klassieke Anki-aanpak. i = tussentijd in dagen, e = groeifactor. */
export const uid = () => Math.random().toString(36).slice(2, 10);
export const newCard = (n, due, all = false) => ({ id: uid(), n, i: 0, e: 2.2, due, last: null, all });
export const newSong = (n, url, due, on = true) => ({ id: uid(), n, url, on, cards: [newCard('Melodie rechts', due), newCard('Bas links', due), newCard('Samen spelen', due, true)] });
export const locked = (s, c) => c.all && !c.last && !c.i && s.cards.some(x => !x.all && x.i < 3);
export const open = s => s.cards.filter(c => !locked(s, c));
export function level(s) {
  if (!s.cards.length) return 'Nieuw';
  const m = Math.min(...s.cards.map(c => c.i));
  return m >= 21 ? 'Automatisch' : m >= 10 ? 'Bijna automatisch' : m >= 4 ? 'Basis beheerst' : s.cards.some(c => c.i || c.last) ? 'Aan het leren' : 'Nieuw';
}
// Uitkomst van knop r (0 Opnieuw, 1 Lastig, 2 Goed, 3 Makkelijk). mode: 'due', 'extra' of 'again'.
export function rate(c, r, day, mode = 'due') {
  const o = { ...c, last: day }, till = n => { o.i = Math.min(60, n); o.due = addDays(day, o.i); return o; };
  if (mode === 'again') return { ...o, due: addDays(day, 1) };
  if (r === 0) { o.e = Math.max(1.4, c.e - .2); o.i = c.i ? Math.max(1, Math.round(c.i * .3)) : 0; o.due = addDays(day, 1); return o; }
  if (mode === 'extra') { if (r > 1) return o; o.e = Math.max(1.4, c.e - .1); o.due = addDays(day, 1); o.i = Math.max(1, Math.round(c.i * .6)); return o; }
  o.e = Math.max(1.4, Math.min(2.8, c.e + [0, -.1, 0, .1][r]));
  if (!c.i) return till([0, 1, 2, 4][r]);
  const good = Math.max(c.i + 1, Math.round(c.i * c.e));
  return till([0, Math.max(1, Math.round(c.i * 1.2)), good, Math.max(good + 1, Math.round(c.i * c.e * 1.3))][r]);
}
export const dueCards = (songs, day) => songs.filter(s => s.on).flatMap(s => open(s).filter(c => c.due <= day).map(c => ({ s: s.id, c: c.id, mode: 'due', card: c })));
export function makeQueue(songs, day, min) {
  const n = { 5: 2, 15: 5, 25: 8 }[min] || 5, d = dueCards(songs, day), late = c => (diff(day, c.due) + 1) / c.i;
  const isNew = c => !c.i && !c.last;
  const started = songs.flatMap(s => s.cards).filter(c => c.last === day && c.first === day).length;
  const old = d.filter(x => !isNew(x.card)).sort((a, b) => (b.card.i ? late(b.card) : 9) - (a.card.i ? late(a.card) : 9));
  const neu = d.filter(x => isNew(x.card)).slice(0, Math.max(0, 2 - started));
  let l = [...old.slice(0, n - (neu.length ? 1 : 0)), ...neu].slice(0, n);
  // Tijd over: zwakste stukjes erbij, eerst wat je vandaag nog niet speelde.
  if (l.length < n) l = l.concat(songs.filter(s => s.on).flatMap(s => open(s).filter(c => c.due > day)
    .map(c => ({ s: s.id, c: c.id, mode: 'extra', card: c })))
    .sort((a, b) => (a.card.last === day) - (b.card.last === day) || a.card.i - b.card.i || (a.card.last || '').localeCompare(b.card.last || '')).slice(0, n - l.length));
  const out = [], cnt = s => l.filter(x => x.s === s).length;
  while (l.length) { // nummers afwisselen
    let c = l.filter(x => x.s !== out.at(-1)?.s); if (!c.length) c = l;
    const m = Math.max(...c.map(x => cnt(x.s))), v = l.length <= 2 * m ? c.find(x => cnt(x.s) === m) : c[0];
    l.splice(l.indexOf(v), 1); out.push(v);
  }
  return out.map(({ s, c, mode }) => ({ s, c, mode }));
}
export function findSongs(text, songs) {
  const key = n => n.toLowerCase().replace(/\bin\b|[^\p{L}\p{N}]/gu, '');
  const re = /https:\/\/(?:youtu\.be|(?:www\.|m\.)?youtube\.com)\/[\w\-?=&/%.]+/;
  const L = text.split('\n').map(l => l.trim()).filter(Boolean), w = L.filter(l => re.test(l));
  // Staat de link op een eigen regel, dan is de regel erboven de titel.
  const items = w.length ? w.map(l => ({ n: l.replace(re, '').replace(/[:\s\-–<>]+$/, '') || (L[L.indexOf(l) - 1] || '').replace(/[:\s]+$/, ''), url: l.match(re)[0] })) : L.slice(0, 10).map(n => ({ n, url: '' }));
  return items.map(f => { const n = (f.n || 'Naamloos').slice(0, 80); return { n, url: f.url, dup: songs.some(s => key(s.n) === key(n) || (f.url && s.url === f.url)) }; });
}
export const emptyState = () => ({ v: 1, ex: structuredClone(EXERCISES), kg: {}, log: [], songs: [], active: null, tz: null, prefs: { min: 30, focus: 'Alles', skip: [], tz: 15 } });
export function valid(s) {
  return !!s && s.v === 1 && ['ex', 'log', 'songs'].every(k => Array.isArray(s[k])) && s.prefs && typeof s.kg === 'object'
    && s.ex.every(e => e.id && GROUPS[e.g] && e.cost > 0) && s.log.every(l => /^\d{4}-\d\d-\d\d$/.test(l.date) && l.kind && Number.isFinite(l.min))
    && s.songs.every(x => x.id && Array.isArray(x.cards));
}
