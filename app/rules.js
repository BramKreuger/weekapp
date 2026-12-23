/* weekapp-8 */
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
  // Alleen om naar te wisselen, tot je ze zelf in je schema zet.
  ...[
    E('chestm', 'Chest press machine', 'borst', 8, 12, 5, 2.75), E('idb', 'Incline dumbbell press', 'borst', 8, 12, 2, 2.75, 'per hand'), E('pushup', 'Push-up', 'borst', 8, 15, 0, 2.75),
    E('crow', 'Seated cable row', 'rug', 8, 12, 5, 2.75), E('dbrow', 'Dumbbell row', 'rug', 8, 12, 2, 2.75, 'per hand'), E('closelat', 'Lat pulldown, smalle greep', 'rug', 8, 12, 5, 2.75), E('pullup', 'Pull-up', 'rug', 4, 10, 0, 2.75),
    E('dbpress', 'Dumbbell shoulder press', 'schouders', 8, 12, 2, 2.75, 'per hand'), E('spm', 'Shoulder press machine', 'schouders', 8, 12, 5, 2.75), E('dblat', 'Dumbbell lateral raise', 'schouders', 12, 15, 1, 2, 'per hand'),
    E('face', 'Face pull', 'schouders', 12, 15, 2.5, 2), E('rearfly', 'Dumbbell reverse fly', 'schouders', 12, 15, 1, 2, 'per hand'),
    E('goblet', 'Goblet squat', 'benen', 8, 12, 2, 2.75), E('split', 'Split squat', 'benen', 8, 12, 2, 2.75, 'per hand'), E('ext', 'Leg extension', 'benen', 10, 15, 5, 2),
    E('bridge', 'Glute bridge', 'heup', 12, 20, 0, 2), E('rdl', 'Romanian deadlift', 'heup', 8, 12, 2, 2.75, 'per hand'), E('backext', 'Back extension', 'heup', 10, 15, 0, 2), E('lcurl', 'Lying leg curl', 'heup', 10, 15, 5, 2),
    E('lpcalf', 'Kuiten op de leg press', 'kuiten', 12, 15, 10, 2), E('onecalf', 'Calf raise op één been', 'kuiten', 10, 15, 2, 2, 'in je hand'),
    E('birddog', 'Bird dog', 'romp', 8, 10, 0, 1.5, 'per kant'), E('woodchop', 'Cable woodchop', 'romp', 10, 12, 1.25, 1.5, 'per kant'),
    E('ohtri', 'Overhead triceps extension', 'armen', 10, 15, 2, 2), E('ccurl', 'Cable biceps curl', 'armen', 10, 15, 2.5, 2), E('hammer', 'Hammer curl', 'armen', 10, 15, 1, 2, 'per hand'),
  ].map(e => ({ ...e, alt: true })),
];
// Oefeningen in hetzelfde rijtje vragen ongeveer dezelfde beweging.
const MOVES = ['bench incline chestm idb pushup', 'row crow dbrow', 'lat closelat pullup', 'landmine dbpress spm', 'lateral dblat', 'reverse face rearfly', 'press goblet', 'step split', 'ext', 'hip bridge', 'rdl backext', 'curl lcurl', 'calf lpcalf onecalf', 'scalf', 'bug birddog', 'pallof woodchop', 'triceps ohtri', 'biceps ccurl hammer'].map(x => x.split(' '));
export function swaps(state, id, busy = []) {
  const e = state.ex.find(x => x.id === id), m = MOVES.find(x => x.includes(id)) || [];
  const L = state.ex.filter(x => x.g === e.g && x.id !== id && !x.off && !busy.includes(x.id)), known = x => history(state, x.id).length > 0;
  const sort = a => a.sort((p, q) => known(q) - known(p));
  // Bij armen is een andere beweging ook een andere spier.
  return { same: sort(L.filter(x => m.includes(x.id))), group: sort(L.filter(x => !m.includes(x.id) && (e.g !== 'armen' || !m.length))) };
}
// Nieuwe oefeningen erbij zetten zonder iets van jou te wijzigen.
export function addNew(state) {
  const miss = EXERCISES.filter(e => !state.ex.some(x => x.id === e.id)); return miss.length ? { ...state, ex: [...state.ex, ...structuredClone(miss)] } : state;
}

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

export const lastWorkout = log => log.filter(l => l.sets?.length).sort(byDate).at(-1) || null;

/* Overzicht per dag. Woon-werk is een lichte dag, anders kleurt fietsen alles vol. */
export function dayMap(log, what = 'Alles') {
  const m = {};
  for (const l of log) { const t = l.kind === 'Trekzak'; if ((what === 'Sport' && t) || (what === 'Trekzak' && !t)) continue; (m[l.date] ??= { min: 0, w: 0 }).min += l.min; m[l.date].w += l.commute ? Math.min(10, l.min) : l.min; }
  for (const d of Object.values(m)) d.lv = d.w <= 0 ? 0 : d.w < 15 ? 1 : d.w < 30 ? 2 : d.w < 60 ? 3 : 4;
  return m;
}
// Vandaag telt pas als er iets staat; nog niets gedaan breekt je reeks niet.
export function streaks(map, day) {
  const D = Object.keys(map).filter(d => map[d].lv && d <= day).sort(); let run = 0, best = 0, prev = null;
  for (const d of D) { run = prev && diff(d, prev) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return { now: prev && diff(day, prev) <= 1 ? run : 0, best, month: D.filter(d => diff(day, d) < 30).length };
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
      const ex = state.ex.filter(e => e.g === g && !e.off && !e.alt && !p.some(q => q.ex === e.id))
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

/* Trekzak: jij kiest wat je speelt, dit geeft alleen een voorstel. i = tussentijd in dagen, e = groeifactor. */
export const uid = () => Math.random().toString(36).slice(2, 10);
export const LEVELS = { 1: ['Begrijpen', 'Je weet wat er moet gebeuren'], 2: ['Langzaam', 'Met twee handen, stoppen mag'], 3: ['Vloeiend', 'Met bladmuziek of video, heel weinig fouten'], 4: ['Uit je hoofd', 'Zonder hulp'] };
export const newSong = (n, url, due, on = true) => ({ id: uid(), n, url, on, lv: 1, i: 0, e: 2.2, due, last: null, note: '' });
// r: 0 Lastig, 1 Ging wel, 2 Goed
export function rateSong(s, r, day) {
  const o = { ...s, last: day }, till = n => { o.i = Math.max(1, Math.min(s.lv === 3 ? 21 : 60, n)); o.due = addDays(day, o.i); return o; };
  if (s.lv <= 2) return till(r === 2 ? 2 : 1);
  if (r === 0) { o.e = Math.max(1.4, s.e - .2); return till(Math.round(s.i * .3)); }
  if (!s.i || !s.last) return till(Math.max(s.i, [0, 2, 4][r]));
  // Speelde je het lang voor de voorgestelde dag, dan groeit de tussentijd niet mee.
  if (r === 1 || diff(day, s.last) < s.i / 2) return s.last === day ? o : till(s.i);
  return till(Math.max(s.i + 1, Math.round(s.i * s.e)));
}
export function setLevel(s, lv, day) {
  const o = { ...s, lv }; if (lv <= 2 && o.i > 2) { o.i = 2; if (o.due > addDays(day, 2)) o.due = addDays(day, 2); } return o;
}
// Hooguit twee voorstellen: iets om te leren en iets om bij te houden.
export function suggest(songs, day) {
  const late = s => (diff(day, s.due) + 1) / Math.max(1, s.i), d = songs.filter(s => s.on && s.last !== day && s.due <= day);
  const learn = d.filter(s => s.lv <= 2).sort((a, b) => (a.last || '9').localeCompare(b.last || '9')), hold = d.filter(s => s.lv > 2).sort((a, b) => late(b) - late(a));
  return [learn.shift(), hold.shift(), ...learn, ...hold].filter(Boolean).slice(0, 2);
}
export function why(s, day) {
  const n = s.last ? diff(day, s.last) : null;
  return n === null ? (s.lv <= 2 ? 'aan het leren' : 'bijhouden') : n === 0 ? 'vandaag gespeeld' : n === 1 ? 'gisteren gespeeld' : `${n} dagen geleden`;
}
// Tijd per nummer (ms) naar hele minuten. Samen nooit meer dan de sessie, ook als je die achteraf inkort.
export function splitMin(ms, total) {
  const sum = Object.values(ms).reduce((x, y) => x + y, 0) / 6e4, f = sum > total ? total / sum : 1, out = {}; let c = 0;
  for (const [id, v] of Object.entries(ms)) { const n = c + v / 6e4 * f; out[id] = Math.round(n) - Math.round(c); c = n; }
  return out;
}
export function songTime(log, id, from = '') {
  const by = {}; let min = 0;
  for (const l of log) if (l.date >= from) for (const x of l.songs || []) if (x.s === id && x.min) { min += x.min; by[x.lv] = (by[x.lv] || 0) + x.min; }
  return { min, by };
}
// Eerdere versies deelden een nummer op in kaarten per hand. Zet die om naar een nummer met een niveau.
export function migrate(state) {
  if (!state.songs.some(s => s.cards)) return state;
  const auto = ['Melodie rechts', 'Bas links', 'Samen spelen', 'Hele nummer'];
  const songs = state.songs.map(({ cards, ...s }) => {
    if (!cards) return s;
    const own = cards.filter(c => !auto.includes(c.n)).map(c => c.n), whole = cards.length > 0 && cards.every(c => c.n === 'Hele nummer');
    const i = cards.length ? Math.min(...cards.map(c => c.i || 0)) : 0, last = cards.map(c => c.last).filter(Boolean).sort().at(-1) || null;
    const due = cards.map(c => c.due).filter(Boolean).sort()[0] || last || '2026-12-22';
    return { ...s, lv: whole ? 3 : 1, i: whole ? Math.min(i, 21) : Math.min(i, 2), e: 2.2, due, last, note: own.join(', ') };
  });
  return { ...state, songs, tz: null };
}
export function findSongs(text, songs) {
  const key = n => n.toLowerCase().replace(/\bin\b|[^\p{L}\p{N}]/gu, '');
  const re = /https:\/\/(?:youtu\.be|(?:www\.|m\.)?youtube\.com)\/[\w\-?=&/%.]+/;
  const L = text.split('\n').map(l => l.trim()).filter(Boolean), w = L.filter(l => re.test(l));
  // Staat de link op een eigen regel, dan is de regel erboven de titel.
  const items = w.length ? w.map(l => ({ n: l.replace(re, '').replace(/[:\s\-–<>]+$/, '') || (L[L.indexOf(l) - 1] || '').replace(/[:\s]+$/, ''), url: l.match(re)[0] })) : L.slice(0, 10).map(n => ({ n, url: '' }));
  return items.map(f => { const n = (f.n || 'Naamloos').slice(0, 80); return { n, url: f.url, dup: songs.some(s => key(s.n) === key(n) || (f.url && s.url === f.url)) }; });
}
export const emptyState = () => ({ v: 1, ex: structuredClone(EXERCISES), kg: {}, log: [], songs: [], active: null, tz: null, prefs: { min: 30, focus: 'Alles', skip: [] } });
export function valid(s) {
  return !!s && s.v === 1 && ['ex', 'log', 'songs'].every(k => Array.isArray(s[k])) && s.prefs && typeof s.kg === 'object'
    && s.ex.every(e => e.id && GROUPS[e.g] && e.cost > 0) && s.log.every(l => /^\d{4}-\d\d-\d\d$/.test(l.date) && l.kind && Number.isFinite(l.min))
    && s.songs.every(x => x.id && (Array.isArray(x.cards) || LEVELS[x.lv]));
}
