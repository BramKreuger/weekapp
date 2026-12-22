import test from 'node:test'; import assert from 'node:assert/strict';
import { createSync, isEmpty } from '../app/sync.js'; import { emptyState, newSong } from '../app/rules.js';
const mem = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; }, removeItem: k => { delete m[k]; }, m }; };
const hub = () => { // bootst GitHub na zoals gemeten: 422 zonder sha, 409 bij foute sha
  const h = { file: null, sha: null, n: 0, puts: 0, mode: 'ok', big: false };
  h.fetch = async (u, o = {}) => {
    const R = (s, b) => new Response(typeof b === 'string' ? b : JSON.stringify(b), { status: s });
    if (h.mode === 'off') throw new TypeError('x'); if (o.headers.Authorization !== 'Bearer goed') return R(401, {}); if (h.mode === 'norepo') return R(404, {});
    if (!u.endsWith('weekapp.json')) return R(200, {});
    if (o.method === 'PUT') {
      if (h.mode === 'readonly') return R(403, {}); const b = JSON.parse(o.body);
      if (h.file && !b.sha) return R(422, {}); if (h.file && b.sha !== h.sha) return R(409, {});
      h.file = Buffer.from(b.content, 'base64').toString(); h.sha = 's' + ++h.n; h.puts++;
      if (h.mode === 'lost') { h.mode = 'ok'; throw new TypeError('antwoord kwijt'); } return R(200, { content: { sha: h.sha } });
    }
    if (!h.file) return R(404, {}); if (o.headers.Accept.includes('raw')) return R(200, h.file);
    return R(200, { sha: h.sha, content: h.big ? '' : Buffer.from(h.file).toString('base64').replace(/(.{60})/g, '$1\n') });
  }; return h;
};
const dev = (h, s = emptyState()) => { const d = { s, st: mem() }; d.make = () => createSync({ get: () => d.s, restore: x => { d.s = x; }, owner: 'o', fetch: h.fetch, storage: d.st }); d.y = d.make(); return d; };
const full = n => { const s = emptyState(); for (let i = 0; i < n; i++) s.log.push({ id: 'l' + i, at: i, date: '2027-01-04', kind: 'Kracht', min: 30, sets: [{ ex: 'bench', kg: 22.5, r: 8 }], note: 'één ✓' }); s.songs.push(newSong("Carré de l'Est", '', '2027-01-04')); return s; };
const saved = h => JSON.parse(h.file);

test('koppelen bewaart, alleen echte wijzigingen geven een nieuwe kopie', async () => {
  const h = hub(), d = dev(h, full(2)); assert.equal(await d.y.connect(' goed\n'), 'ok'); assert.equal(saved(h).log[0].note, 'één ✓'); assert.ok(!h.file.includes('goed'));
  d.s.active = { x: 1 }; d.s.prefs.min = 60; await d.y.push(); assert.equal(h.puts, 1); d.s.log.push({ ...d.s.log[0], id: 'n' }); await d.y.push(); assert.equal(h.puts, 2); assert.equal(saved(h).active, null);
});
test('nieuwe telefoon krijgt alles terug, ook bij een groot bestand', async () => { for (const big of [false, true]) { const h = hub(), a = dev(h, full(3)); await a.y.connect('goed'); h.big = big; const b = dev(h); assert.equal(await b.y.connect('goed'), 'terug'); assert.equal(b.s.log.length, 3); assert.equal(b.s.songs[0].n, "Carré de l'Est"); assert.equal(b.s.device, undefined); assert.equal(b.y.status.dirty, false); } });
test('leeg geraakte app overschrijft de kopie niet', async () => { const h = hub(), d = dev(h, full(3)); await d.y.connect('goed'); d.s = emptyState(); assert.equal(await d.y.push(), false); assert.equal(saved(h).log.length, 3); assert.equal(d.y.status.choice.log, 3); d.y.choose(true); assert.equal(d.s.log.length, 3); });
test('twee toestellen: vragen, niets stil overschrijven', async () => {
  const h = hub(), a = dev(h, full(3)); await a.y.connect('goed'); const b = dev(h, full(1)); assert.equal(await b.y.connect('goed'), 'kies'); assert.equal(await b.y.push(), false); assert.equal(saved(h).log.length, 3);
  await b.y.choose(false); assert.equal(saved(h).log.length, 1); a.s.log.pop(); await a.y.push(); assert.equal(saved(h).log.length, 1); assert.ok(a.y.status.choice);
});
test('zonder bereik later alsnog, ook na herstart', async () => { const h = hub(), d = dev(h, full(1)); await d.y.connect('goed'); h.mode = 'off'; d.s.log.push({ ...d.s.log[0], id: 'n' }); assert.equal(await d.y.push(), false); assert.equal(d.y.status.err, ''); h.mode = 'ok'; d.y = d.make(); assert.ok(d.y.status.dirty); assert.equal(await d.y.push(), true); assert.equal(saved(h).log.length, 2); });
test('kwijtgeraakt antwoord geeft geen conflict', async () => { const h = hub(), d = dev(h, full(1)); await d.y.connect('goed'); h.mode = 'lost'; d.s.log.push({ ...d.s.log[0], id: 'n' }); assert.equal(await d.y.push(), false); assert.equal(await d.y.push(), true); assert.equal(d.y.status.choice, null); });
test('foute sleutels geven een duidelijke melding en koppelen niet', async () => { for (const [k, m, t] of [['fout', 'ok', /werkt niet/], ['goed', 'norepo', /kan niet bij/], ['goed', 'readonly', /Read and write/], ['goed', 'off', /verbinding/], ['', 'ok', /Plak/]]) { const h = hub(), d = dev(h, full(1)); h.mode = m; await assert.rejects(d.y.connect(k), t); assert.equal(d.y.status.on, false); } });
test('ingetrokken sleutel waarschuwt', async () => { const h = hub(), d = dev(h, full(1)); await d.y.connect('goed'); d.st.m['weekapp-kopie'] = d.st.m['weekapp-kopie'].replace('goed', 'weg'); d.y = d.make(); d.s.log = []; d.s.log.push(full(2).log[1]); await d.y.push(); assert.ok(d.y.status.warn && d.y.status.err); });
test('oude waarschuwing na drie dagen', async () => { const h = hub(), d = dev(h, full(1)); await d.y.connect('goed'); const c = JSON.parse(d.st.m['weekapp-kopie']); c.ok -= 4 * 864e5; d.st.m['weekapp-kopie'] = JSON.stringify(c); d.y = d.make(); assert.ok(!d.y.status.warn); d.s.log.pop(); assert.ok(d.y.status.warn); assert.ok(isEmpty(emptyState())); });
