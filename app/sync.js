/* weekapp-8 */
// Automatische kopie naar een privé-repository op GitHub. De sleutel blijft op dit toestel.
import { valid, uid } from './rules.js';
const CFG = 'weekapp-kopie', FILE = 'weekapp.json';
const b64 = s => { const b = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(o); };
const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return s.length + '-' + h; };
export const isEmpty = s => !s.log.length && !s.songs.length && !Object.keys(s.kg).length;
// Een lopende training en je knopkeuzes hoeven geen nieuwe kopie te geven.
const core = s => { const { active, tz, prefs, backup, device, savedAt, ...x } = s; return x; };
export const sum = s => hash(JSON.stringify(core(s)));
const fail = (code, text) => Object.assign(new Error(text), { code });

export function createSync({ get, restore, owner, repo = 'weekapp-data', fetch = (...a) => globalThis.fetch(...a), storage = localStorage, changed = () => { } }) {
  const base = `https://api.github.com/repos/${owner}/${repo}`;
  let cfg = null, busy = false, choice = null;
  try { cfg = JSON.parse(storage.getItem(CFG)); } catch { /* niet gekoppeld */ }
  const keep = () => cfg ? storage.setItem(CFG, JSON.stringify(cfg)) : storage.removeItem(CFG);

  async function call(url, opt = {}, token = cfg.token) {
    let r;
    try { r = await fetch(url, { cache: 'no-store', ...opt, headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', ...opt.headers } }); }
    catch { throw fail('net', 'Geen verbinding'); }
    if (r.status === 401) throw fail('key', 'De sleutel werkt niet (meer)');
    if (r.status === 403 && opt.method === 'PUT') throw fail('key', 'De sleutel mag niet opslaan. Zet Contents op Read and write.');
    return r;
  }
  async function read(token) {
    const r = await call(`${base}/contents/${FILE}`, {}, token);
    if (r.status === 404) {
      if ((await call(base, {}, token)).status !== 200) throw fail('key', `De sleutel kan niet bij ${repo}. Kies die repository bij Repository access.`);
      return null;
    }
    if (!r.ok) throw fail('net', 'GitHub geeft nu geen antwoord');
    const j = await r.json(); let text;
    if (j.content) text = unb64(j.content);
    else { const w = await call(`${base}/contents/${FILE}`, { headers: { Accept: 'application/vnd.github.raw+json' } }, token); if (!w.ok) throw fail('net', 'GitHub geeft nu geen antwoord'); text = await w.text(); }
    let state = null; try { state = JSON.parse(text); } catch { /* onleesbaar */ }
    return { sha: j.sha, state: valid(state) ? state : null };
  }
  const put = (state, sha, extra) => call(`${base}/contents/${FILE}`, {
    method: 'PUT', ...extra, body: JSON.stringify({ message: 'Kopie ' + new Date().toISOString().slice(0, 16).replace('T', ' '), content: b64(JSON.stringify({ ...state, active: null, tz: null, device: cfg.dev, savedAt: new Date().toISOString() })), ...(sha ? { sha } : {}) }),
  });
  const done = (state, sha) => { Object.assign(cfg, { sha, sum: sum(state), ok: Date.now(), err: '' }); keep(); };
  function take(remote) { const { device, savedAt, ...s } = remote.state; s.active = null; s.tz = null; choice = null; restore(s); done(s, remote.sha); }

  async function push(leaving = false) {
    if (!cfg || busy || choice) return false;
    const state = structuredClone(get());
    if (sum(state) === cfg.sum) return true;
    busy = true;
    try {
      if (isEmpty(state) && cfg.sha) { // nooit een volle kopie overschrijven met een lege app
        const r = await read(); if (r?.state && !isEmpty(r.state)) { choice = r; return false; } if (r) cfg.sha = r.sha;
      }
      let r = await put(state, cfg.sha, leaving && JSON.stringify(state).length < 40000 ? { keepalive: true } : {});
      if (r.status === 409 || r.status === 422 || r.status === 404) {
        const now = await read();
        // Eigen vorige poging die toch gelukt was: gewoon doorgaan. Anders laten kiezen.
        if (now?.state && now.state.device !== cfg.dev) { choice = now; return false; }
        r = await put(state, now?.sha);
      }
      if (!r.ok) throw fail('net', 'GitHub geeft nu geen antwoord');
      done(state, (await r.json()).content.sha); return true;
    } catch (e) { cfg.err = e.code === 'key' ? e.message : ''; keep(); return false; }
    finally { busy = false; changed(); }
  }
  return {
    push,
    async connect(token) {
      token = token.trim(); if (!token) throw fail('key', 'Plak eerst je sleutel');
      const r = await read(token), local = get();
      cfg = { token, dev: uid(), sha: r?.sha || null, sum: '', ok: 0, err: '' }; choice = null; keep();
      if (r?.state && !isEmpty(r.state) && sum(r.state) !== sum(local)) { if (isEmpty(local)) { take(r); return 'terug'; } choice = r; return 'kies'; }
      if (await push()) return 'ok';
      const m = cfg.err; if (m) { cfg = null; keep(); throw fail('key', m); } return 'later';
    },
    choose(remote) { const r = choice; if (!r) return; choice = null; if (remote) take(r); else { cfg.sha = r.sha; cfg.sum = ''; keep(); return push(); } },
    disconnect() { cfg = null; choice = null; keep(); },
    get status() {
      if (!cfg) return { on: false };
      const dirty = sum(get()) !== cfg.sum;
      return { on: true, ok: cfg.ok, dirty, err: cfg.err, choice: choice && { log: choice.state.log.length, at: choice.state.savedAt }, warn: !!cfg.err || !!choice || (dirty && cfg.ok > 0 && Date.now() - cfg.ok > 3 * 864e5) };
    },
  };
}
