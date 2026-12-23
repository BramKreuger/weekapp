/* weekapp-8 */
import * as R from './rules.js';
import { figure, cue } from './figures.js';
import { createSync } from './sync.js';
const $ = document.getElementById('app'), KEY = 'weekapp';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nl = x => String(Math.round(x * 100) / 100).replace('.', ',');
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : null; };
const today = () => R.ymd(new Date());
const uur = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} u${m % 60 ? ' ' + m % 60 : ''}`;
const over = n => n <= 0 ? 'vandaag' : n === 1 ? 'morgen' : `over ${n} dagen`;
const ago = d => { const n = R.diff(today(), d); return n <= 0 ? 'vandaag' : n === 1 ? 'gisteren' : n + ' dagen geleden'; };
const fmt = (d, o) => R.parse(d).toLocaleDateString('nl-NL', o);
const dag = d => fmt(d, { day: 'numeric', month: 'short' }).replace('.', '');
const cap = s => s[0].toUpperCase() + s.slice(1);

/* Opslag: alles blijft op dit toestel */
const fresh = s => { s = R.addNew(R.migrate(s)); if (s.tz && !s.tz.r) s.tz = null; return s; };
let S = load();
function load() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return R.emptyState();
  let s = null; try { s = JSON.parse(raw); } catch { /* hieronder */ }
  // Een fout in de app zelf stopt het laden hier. Zo wordt een goed logboek nooit vervangen door een leeg.
  if (R.valid(s)) return fresh(s);
  localStorage.setItem(KEY + '-kapot', raw); return R.emptyState();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('Opslaan lukt niet. Maak een back-up.'); } }
addEventListener('storage', e => { if (e.key === KEY) { S = load(); render(); } });

/* Automatische kopie: na een halve minuut rust, en direct als je de app weglegt */
const OWNER = location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : 'BramKreuger';
const Y = createSync({ get: () => S, owner: OWNER, restore: s => { S = fresh(s); save(); }, changed: () => { if (['', 'kopie', 'voortgang'].includes(location.hash.slice(1)) && !document.activeElement?.matches('input,textarea')) redraw(); } });
let yt; const later = () => { clearTimeout(yt); yt = setTimeout(() => Y.push(), 30000); };
addEventListener('online', () => Y.push());
const KEYURL = 'https://github.com/settings/personal-access-tokens/new?name=Weekapp&description=Automatische+kopie&expires_in=none&contents=write';
const moment = t => new Date(t).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const kopieText = y => !y.on ? 'Staat uit' : y.choice ? 'Je moet even kiezen' : y.err ? y.err : !y.ok ? 'Nog geen kopie gemaakt' : y.dirty ? `Laatste kopie ${moment(y.ok)}, nieuwe volgt vanzelf` : `Bijgewerkt, ${moment(y.ok)}`;

let tt; function toast(t) { const el = document.getElementById('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2600); }
const go = r => { if (location.hash === '#' + r) render(); else location.hash = r; };
const btn = (act, t, c = 'link', x = '') => `<button class="${c}" data-a="${esc(act)}" ${x}>${t}</button>`;
const back = (r, t = 'Terug') => btn('go|' + r, t, 'link', 'style="padding-top:0"');
const cta = (t, act) => `<div class="cta"><div>${btn(act, t, 'go')}</div></div>`;
const nav = c => `<div class="cta" style="padding:8px 16px calc(8px + env(safe-area-inset-bottom))"><nav class="nav">${[['', 'Week'], ['gewichten', 'Gewichten'], ['voortgang', 'Voortgang']].map(([r, t]) => btn('go|' + r, t, '', r === c ? 'aria-current="page"' : '')).join('')}</nav></div>`;
const chips = (a, on, act) => `<div class="chips">${a.map(([v, t]) => btn(act + '|' + v, esc(t), '', `aria-pressed="${!!on(v)}"`)).join('')}</div>`;
const bar = (n, m) => `<div class="bar" aria-hidden="true">${Array.from({ length: m }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
const stepper = (path, v, d, label) => `<span class="step">${btn(`step|${path}|${-d}`, '−', '', `aria-label="${label} minder"`)}<input inputmode="decimal" aria-label="${label}" data-i="${path}" value="${v == null ? '' : nl(v)}" placeholder="?">${btn(`step|${path}|${d}`, '+', '', `aria-label="${label} meer"`)}</span>`;
const ex = id => S.ex.find(e => e.id === id);
const kgText = (e, kg) => !e.inc ? 'Eigen gewicht' : kg == null ? 'Nog invullen' : nl(kg) + ' kg';
const since = t => Math.max(1, Math.round((Date.now() - t) / 6e4));
const hms = t => { const s = Math.max(0, Math.floor((Date.now() - t) / 1000)), p = n => String(n).padStart(2, '0'); return (s >= 3600 ? Math.floor(s / 3600) + ':' + p(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + p(s % 60); };
const clock = t => `<span class="clock" data-t="${t}">${hms(t)}</span>`;
const long = m => m > 150 ? '<p class="small">Timer laten doorlopen? Pas de tijd hier aan.</p>' : '';
const unit = e => e.unit ? ' ' + e.unit : '';

const groupsOf = l => [...new Set((l.sets || []).map(s => ex(s.ex)?.g).filter(Boolean))].map(g => R.GROUPS[g][0].toLowerCase()).join(', ');
const lastBtn = () => { const l = R.lastWorkout(S.log); return l ? btn('go|log/' + l.id, `<span><b>Vorige workout</b><br><span class="mute small">${cap(ago(l.date))}, ${uur(l.min)}, ${new Set(l.sets.map(s => s.ex)).size} oefeningen</span></span><span aria-hidden="true">›</span>`, 'card row') : ''; };

/* Schermen */
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const help = e => `${figure(e.id, 0, still)}${cue(e.id) ? `<p>${cue(e.id)}</p>` : ''}<p class="small"><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.n + ' oefening uitvoering')}" target="_blank" rel="noopener noreferrer">Filmpje zoeken</a></p>`;
const CELLS = 19;
function heat() {
  const d = today(), what = S.prefs.heat || 'Alles', map = R.dayMap(S.log, what), z = R.streaks(map, d), from = R.addDays(R.monday(d), -7 * (CELLS - 1)), p = 18;
  let g = '', months = '', last = '', lx = -99;
  for (let w = 0; w < CELLS; w++) {
    const mo = R.addDays(from, w * 7), m = fmt(mo, { month: 'short' }).replace('.', ''); if (m !== last) { if (w * p - lx > 34 && w < CELLS - 1) { months += `<text x="${w * p}" y="10">${m}</text>`; lx = w * p; } last = m; }
    for (let i = 0; i < 7; i++) { const x = R.addDays(mo, i); if (x > d) break; g += `<rect data-a="day|${x}" class="h${map[x]?.lv || 0}${x === picked ? ' sel' : ''}" x="${w * p + 1}" y="${i * p + 17}" width="15" height="15" rx="4"/>`; }
  }
  const L = S.log.filter(l => l.date === picked && (what === 'Alles' || (l.kind === 'Trekzak') === (what === 'Trekzak')));
  return `<div class="card heat">${chips(['Alles', 'Sport', 'Trekzak'].map(x => [x, x]), v => v === what, 'heat')}
  <svg viewBox="0 0 ${CELLS * p} 144" role="img" aria-label="Laatste ${CELLS} weken: ${z.month} actieve dagen in de laatste 30 dagen">${months}${g}</svg>
  <div class="row small mute"><span aria-live="polite">${picked ? `${cap(fmt(picked, { weekday: 'short' }).replace('.', ''))} ${dag(picked)}: ${L.map(l => `${esc((l.name || l.kind).toLowerCase())} ${uur(l.min)}`).join(', ') || 'niets gelogd'}` : 'Tik op een dag'}</span><span class="legend" aria-hidden="true">minder ${[0, 1, 2, 3, 4].map(i => `<i class="h${i}"></i>`).join('')} meer</span></div>
  <div class="stats"><span><b>${z.now}</b>${z.now === 1 ? 'dag' : 'dagen'} op rij</span><span><b>${z.best}</b>langste reeks</span><span><b>${z.month}</b>van 30 dagen</span></div></div>`;
}
let picked = null, swapped = {};
const preview = () => R.buildPlan(S, today(), S.prefs).map(q => swapped[q.ex] && ex(swapped[q.ex]) ? { ...R.planItem(S, ex(swapped[q.ex]), q.sets.length), from: q.ex } : q);
let weekOf = null, act = null, found = [], opened = {};
const V = {
  ''() {
    const d = today(), w = R.weekStats(S, weekOf || d), now = !weekOf || R.monday(weekOf) === R.monday(d), tip = R.suggest(S.songs, d).map(s => esc(s.n)).join(' of ');
    const goal = Object.values(R.GROUPS).reduce((a, g) => a + g[1], 0), ww = commute();
    const m = R.monday(weekOf || d), title = now ? cap(fmt(d, { weekday: 'long' })) : `${dag(m)} – ${dag(R.addDays(m, 6))}`;
    const sport = `<span class="row"><span class="big">Sport</span><span>${w.visits} keer</span></span>${bar(w.visits, Math.max(3, w.visits))}<span class="mute small">${uur(w.min)}. Kracht: ${w.total} van ongeveer ${goal} sets</span>`;
    const tz = `<span class="row"><span class="big">Trekzak</span><span>${w.tzDays} van 5 dagen</span></span>${bar(w.tzDays, Math.max(5, w.tzDays))}<span class="mute small">${uur(w.tzMin)}${now ? '. ' + (!S.songs.length ? 'Voeg je eerste nummer toe' : tip ? 'Voorstel: ' + tip : 'Speel waar je zin in hebt') : ''}</span>`;
    return `<div class="row"><h1>${title}</h1><span>${btn('week|-7', '‹', '', 'aria-label="Vorige week" style="width:44px;font-size:24px"')}${now ? '' : btn('week|7', '›', '', 'aria-label="Volgende week" style="width:44px;font-size:24px"')}</span></div>
    ${now ? heat() : ''}
    ${now && Y.status.warn ? btn('go|kopie', `<b>Je kopie heeft aandacht nodig</b><br><span class="small">${esc(Y.status.err || (Y.status.choice ? 'Kies welke gegevens je wilt houden.' : 'Er is al dagen geen kopie gemaakt.'))}</span>`, 'card') : now && !Y.status.on ? btn('go|kopie', '<b>Zet je automatische kopie aan</b><br><span class="mute small">Nu staat alles alleen op dit toestel</span>', 'card') : ''}
    ${now ? lastBtn() : ''}
    ${now && S.active ? btn('go|training', `<span class="big">Ga verder met je training</span>${clock(S.active.start)}`, 'card row') : ''}
    ${now && S.tz ? btn('go|' + (S.tz.min ? 'gespeeld' : 'oefen'), `<span class="big">${S.tz.min ? 'Rond je trekzaksessie af' : 'Je bent aan het oefenen'}</span>${S.tz.min ? '' : clock(S.tz.start)}`, 'card row') : ''}
    ${now ? btn('go|sport', sport, 'card') + btn('go|trekzak', tz, 'card') : `<div class="card">${sport}</div><div class="card">${tz}</div>`}
    ${now ? btn('commute', `<span><span class="big">Woon-werk gefietst</span><br><span class="mute small">${ww ? 'Staat erin. Tik om terug te draaien.' : 'Eén tik, 1 uur'}</span></span><span class="ok ${ww ? 'on' : ''}">✓</span>`, 'card row', `aria-pressed="${!!ww}"`) : ''}
    <h2>${now ? 'Gedaan deze week' : 'Gedaan'}</h2>${w.log.map(l => btn('go|log/' + l.id, `<span>${cap(fmt(l.date, { weekday: 'short' }).replace('.', ''))} ${esc(l.name || l.kind)}</span><span class="mute">${uur(l.min)}${sub(l)}</span>`, 'line')).join('') || '<p class="mute">Nog niets.</p>'}
    ${w.bike ? `<p class="mute small">Samen ${uur(w.bike)} gefietst.</p>` : ''}${nav('')}`;
  },
  sport() {
    const k = S.prefs.kind || 'Kracht', head = `${back('')}<h1>Sport vandaag</h1>${chips(['Kracht', 'Hardlopen', 'Fietsen', 'Klimmen', 'Rekken', 'Anders'].map(x => [x, x]), v => v === k, 'kind')}`;
    if (k !== 'Kracht') return other(head, k);
    if (S.active) return `${head}<h2>Je bent nog bezig</h2><p>Er staat een training open van ${dag(S.active.date)}.</p>${btn('cancelTraining', 'Weggooien en opnieuw kiezen', 'link red')}${cta('Ga verder', 'go|training')}`;
    const p = S.prefs, plan = preview(), tired = R.tiredFrom(S.log, today());
    const l = R.lastWorkout(S.log), again = l && R.diff(today(), l.date) === 1;
    return `${head}<div style="margin-top:14px">${lastBtn()}</div>${again ? '<p class="small">Gisteren trainde je ook. Vandaag weer mag gewoon. Houd het liefst op 20 of 30 minuten en sla over wat nog stijf voelt.</p>' : ''}<h2>Hoeveel tijd heb je?</h2>${chips([20, 30, 45, 60].map(m => [m, m + ' min']), v => v === p.min, 'min')}
    <h2>Waar heb je zin in?</h2>${chips(['Alles', 'Boven', 'Benen'].map(x => [x, x]), v => v === p.focus, 'focus')}
    <details data-d="skip" ${p.skip.length || opened.skip ? 'open' : ''}><summary>Iets overslaan</summary>${chips(R.FOCUS.Alles.map(g => [g, R.GROUPS[g][0]]), v => p.skip.includes(v), 'skip')}<p class="mute small">Blijft overgeslagen tot je het weer uitzet.</p></details>
    <h2>Dit wordt het</h2>${tired ? `<p class="small">Je deed net ${tired.kind.toLowerCase()}, dus je ${tired.area === 'o' ? 'benen krijgen' : 'bovenlichaam krijgt'} minder voorrang.</p>` : ''}
    ${plan.length ? `<p class="mute small">${plan.reduce((a, q) => a + q.sets.length, 0)} sets, ongeveer ${R.planMinutes(S, plan, p.min)} min met opwarmen</p>${plan.map(q => { const e = ex(q.ex); return `<div class="line"><span>${esc(e.n)}<br><span class="mute small">${q.sets.length} × ${e.lo}–${e.hi}, ${kgText(e, q.sets[0].kg).toLowerCase()}</span></span>${btn('go|wissel/p' + q.ex, 'Wissel', 'swap', `aria-label="${esc(e.n)} wisselen"`)}</div>`; }).join('')}` : '<p>Hier past nu niets. Kies meer tijd of een andere focus.</p>'}
    ${plan.length ? cta('Start training', 'start') : ''}`;
  },
  training() {
    const a = S.active; if (!a) return V.sport();
    const d = a.plan.flatMap(q => q.sets).filter(s => s.ok).length, t = a.plan.flatMap(q => q.sets).length;
    return `${back('')}<div class="row"><h1>Training</h1>${clock(a.start)}</div>${rest()}<p class="mute">${d} van ${t} sets klaar. Volgorde maakt niet uit.</p>
    ${a.plan.map((q, i) => { const e = ex(q.ex), k = q.sets.filter(s => s.ok).length; return `<div class="line">${btn('go|oef/' + i, `<span><b>${esc(e.n)}</b><br><span class="mute small">${k === q.sets.length ? 'Klaar' : `${k} van ${q.sets.length} sets`}</span></span><span class="kg">${kgText(e, q.sets[0].kg)}</span>`, 'pick row')}${k === q.sets.length ? '<span class="ok on">✓</span>' : btn('go|wissel/' + i, 'Wissel', 'swap', `aria-label="${esc(e.n)} wisselen"`)}</div>`; }).join('')}
    <details data-d="add"><summary class="link">Oefening erbij</summary>${S.ex.filter(e => !e.off && !a.plan.some(q => q.ex === e.id)).map(e => btn('addEx|' + e.id, `<span>${esc(e.n)}</span><span class="mute small">${R.GROUPS[e.g][0]}</span>`, 'line')).join('')}</details>
    ${d ? btn('stopTraining', 'Stop en afronden') : btn('cancelTraining', 'Training weggooien', 'link red')}${d === t && t ? cta('Stop en afronden', 'stopTraining') : t ? cta(d ? 'Volgende oefening' : 'Begin', 'nextEx') : ''}`;
  },
  oef(i) {
    const q = S.active?.plan[i]; if (!q) return V.training();
    const e = ex(q.ex), n = R.next(S, e), l = n.last;
    const tip = n.up ? `Alles gehaald. Probeer ${nl(n.kg)} kg.` : R.stuck(S, e.id) ? 'Drie keer geen vooruitgang. Ga 10% lichter en bouw weer op, of wissel de oefening.' : !l && !n.own ? (e.inc ? 'Eerste keer. Kies een gewicht waarbij je er nog 3 over hebt.' : 'Eerste keer. Rustig en netjes.') : n.own ? 'Dit gewicht heb je zelf ingesteld.' : 'Probeer een herhaling meer dan vorige keer.';
    return `<div class="row">${back('training', 'Overzicht')}${clock(S.active.start)}</div><div class="row"><h1>${esc(e.n)}</h1>${rest()}</div>${help(e)}
    ${l ? `<p class="mute">Vorige keer (${dag(l.date)}): ${setsText(e, l.sets)}</p>` : ''}<p>${tip}</p>
    <div class="set head mute small"><span></span><span>${e.inc ? 'kg' + esc(unit(e)) : ''}</span><span>herhalingen</span><span>klaar</span></div>
    ${q.sets.map((s, j) => `<div class="set"><span>Set ${j + 1}</span>${e.inc ? stepper(`set.${i}.${j}.kg`, s.kg, e.inc, `Kilo set ${j + 1}`) : '<span class="mute small">Eigen gewicht</span>'}${stepper(`set.${i}.${j}.r`, s.r, 1, `Herhalingen set ${j + 1}`)}${btn(`tick|${i}|${j}`, '✓', 'ok' + (s.ok ? ' on' : ''), `aria-pressed="${s.ok}" aria-label="Set ${j + 1} klaar"`)}</div>`).join('')}
    <div class="chips" style="margin-top:20px">${btn(`sets|${i}|1`, 'Set erbij', '')}${q.sets.length > 1 ? btn(`sets|${i}|-1`, 'Set minder', '') : ''}${btn('go|wissel/' + i, 'Andere oefening', '')}${btn('dropEx|' + i, 'Vandaag niet', '')}</div>
    ${q.sets.every(s => s.ok) ? cta('Volgende', 'nextEx') : cta('Set klaar', `tick|${i}|${q.sets.findIndex(s => !s.ok)}`)}`;
  },
  wissel(k) {
    const pre = k?.[0] === 'p', plan = pre ? preview() : S.active?.plan, i = pre ? plan.findIndex(q => q.ex === k.slice(1)) : +k, q = plan?.[i]; if (!q) return pre ? V.sport() : V.training();
    const e = ex(q.ex), a = R.swaps(S, q.ex, plan.map(p => p.ex)), row = x => { const n = R.next(S, x); return btn(pre ? `preswap|${q.from || q.ex}|${x.id}` : `swap|${i}|${x.id}`, `${figure(x.id, 1, still)}<span>${esc(x.n)}<br><span class="mute small">${n.last ? kgText(x, n.kg) : x.inc ? 'Nog niet gedaan' : 'Eigen gewicht'}</span></span>`, 'line alt'); };
    return `${back(pre ? 'sport' : 'oef/' + i)}<h1>Wissel ${esc(e.n)}</h1><p class="mute">${pre || !q.sets.some(s => s.ok) ? 'Tik aan wat je liever doet.' : 'Je gedane sets blijven staan. De rest doe je met de nieuwe oefening.'}</p>
    ${a.same.length ? `<h2>Zelfde beweging</h2>${a.same.map(row).join('')}` : ''}${a.group.length ? `<h2>Zelfde spiergroep, andere beweging</h2>${a.group.map(row).join('')}` : ''}${a.same.length + a.group.length ? '' : '<p>Alles voor deze spiergroep staat al in je training.</p>'}`;
  },
  klaar() {
    const a = S.active; if (!a) return V['']();
    a.min ??= since(a.start);
    return `${back('training', 'Terug naar training')}<h1>Lekker bezig</h1>${a.plan.filter(q => q.sets.some(s => s.ok)).map(q => `<div class="line"><span>${esc(ex(q.ex).n)}</span><span class="mute">${setsText(ex(q.ex), q.sets.filter(s => s.ok))}</span></div>`).join('')}
    <h2>Hoe lang?</h2><div class="two">${stepper('active.min', a.min, 5, 'Minuten')}</div>${long(a.min)}<h2>Hoe ging het?</h2><textarea rows="3" aria-label="Notitie" data-i="active.note" placeholder="Mag leeg blijven">${esc(a.note)}</textarea>
    <p class="mute small">Wat je niet deed, blijft openstaan voor de volgende keer.</p>${cta('Opslaan', 'finish')}`;
  },
  gewichten() {
    return `<h1>Mijn gewichten</h1><p class="mute">Dit staat klaar voor je volgende training.</p>${Object.entries(R.GROUPS).map(([g, [n]]) => { const L = S.ex.filter(e => e.g === g && !e.off && (!e.alt || S.kg[e.id] || R.history(S, e.id).length)); return L.length ? `<h2>${n}</h2>${L.map(e => { const x = R.next(S, e); return btn('go|ex/' + e.id, `<span>${esc(e.n)}<br><span class="mute small">${x.last ? `${dag(x.last.date)}: ${setsText(e, x.last.sets)}` : 'Nog niet gedaan'}</span></span><span class="kg">${kgText(e, x.kg)}${x.up ? '<br><span class="small" style="color:var(--green)">zwaarder</span>' : e.inc && e.unit ? `<br><span class="mute small" style="font-weight:400">${esc(e.unit)}</span>` : ''}</span>`, 'line'); }).join('')}` : ''; }).join('')}
    <details><summary>Alle wisseloefeningen</summary>${S.ex.filter(e => e.alt && !e.off).map(e => btn('go|ex/' + e.id, `<span>${esc(e.n)}</span><span class="mute small">${R.GROUPS[e.g][0]}</span>`, 'line')).join('')}</details>
    ${S.ex.some(e => e.off) ? `<h2>Uitgezet</h2>${S.ex.filter(e => e.off).map(e => btn('go|ex/' + e.id, `<span>${esc(e.n)}</span><span class="mute small">bekijken</span>`, 'line')).join('')}` : ''}${btn('go|nieuw', 'Oefening toevoegen')}${nav('gewichten')}`;
  },
  ex(id) {
    const e = ex(id); if (!e) return V.gewichten();
    const h = R.history(S, id), x = R.next(S, e), best = h.reduce((a, b) => !a || b.v > a.v ? b : a, null);
    return `${back('gewichten')}<h1>${esc(e.n)}</h1><p class="mute">${R.GROUPS[e.g][0]}, ${e.lo}–${e.hi} herhalingen</p>${help(e)}
    ${e.inc ? `<h2>Volgende keer</h2><div class="two">${stepper('kg.' + id, x.kg, e.inc, 'Gewicht')}<span class="mute" style="align-self:center">kg${esc(unit(e))}</span></div><p class="small">${x.up ? 'Vorige keer haalde je alles, dus dit is een stap zwaarder.' : 'Pas aan als je een ander gewicht wilt klaarzetten.'}</p>` : ''}
    ${best && e.inc ? `<h2>Beste set</h2><p>${nl(best.best.kg)} kg × ${best.best.r} op ${dag(best.date)}</p>` : ''}${e.inc && h.length > 1 ? `<h2>Geschatte maximale kracht</h2>${chart(h.slice(-12))}` : ''}
    ${h.length ? `<h2>Alles wat je deed</h2><table><tr><th>Datum</th><th>Sets</th></tr>${[...h].reverse().slice(0, 40).map(r => `<tr><td>${dag(r.date)}</td><td>${setsText(e, r.sets)}</td></tr>`).join('')}</table>` : ''}
    ${e.off ? '' : e.alt ? btn('altEx|' + id, 'In mijn schema opnemen') + '<p class="mute small">Nu komt deze alleen voor als je ernaar wisselt.</p>' : btn('altEx|' + id, 'Alleen gebruiken om te wisselen')}
    ${btn('offEx|' + id, e.off ? 'Oefening weer gebruiken' : 'Oefening uitzetten')}`;
  },
  nieuw() {
    return `${back('gewichten')}<h1>Oefening toevoegen</h1><label class="f">Naam<input class="t" id="nn" maxlength="60"></label>
    <h2>Spiergroep</h2><select id="ng" aria-label="Spiergroep">${Object.entries(R.GROUPS).map(([k, g]) => `<option value="${k}">${g[0]}</option>`).join('')}</select>
    <h2>Herhalingen</h2><div class="two"><label class="f">Van<input class="t" id="nl" inputmode="numeric" value="8"></label><label class="f">Tot<input class="t" id="nh" inputmode="numeric" value="12"></label></div>
    <h2>Stap in kilo's</h2><input class="t" id="ni" inputmode="decimal" value="2,5" aria-label="Stap in kilo's"><p class="mute small">Vul 0 in voor een oefening met eigen gewicht.</p>${cta('Toevoegen', 'saveEx')}`;
  },
  log(id) {
    const l = S.log.find(x => x.id === id); if (!l) return V['']();
    const by = {}; for (const s of l.sets || []) (by[s.ex] ??= []).push(s);
    return `${back('')}<h1>${esc(l.name || l.kind)}</h1><p class="mute">${cap(fmt(l.date, { weekday: 'long', day: 'numeric', month: 'long' }))}${l.feel ? ', voelde ' + l.feel.toLowerCase() : ''}${l.km ? `, ${nl(l.km)} km` : ''}</p>
    ${l.sets?.length ? `<p class="small">${cap(groupsOf(l))}</p>` : ''}${Object.entries(by).map(([k, s]) => ex(k) ? `<div class="line"><span>${esc(ex(k).n)}</span><span class="mute">${setsText(ex(k), s)}</span></div>` : '').join('')}
    ${(l.songs || []).map(x => `<div class="line"><span>${esc(x.n)}</span><span class="mute">${[x.min && uur(x.min), RATE[x.r]].filter(Boolean).join(', ')}</span></div>`).join('')}
    <h2>Tijd in minuten</h2><div class="two">${stepper('log.' + id + '.min', l.min, 5, 'Minuten')}</div><h2>Notitie</h2><textarea rows="3" aria-label="Notitie" data-i="log.${id}.note">${esc(l.note)}</textarea>${btn('delLog|' + id, 'Verwijderen', 'link red')}`;
  },
  trekzak() {
    if (S.tz) return S.tz.min ? V.gespeeld() : V.oefen();
    const tip = R.suggest(S.songs, today()), rest = S.songs.filter(s => s.on && !tip.includes(s)), later = S.songs.filter(s => !s.on);
    return `${back('')}<h1>Trekzak</h1>${tip.length ? `<h2>Voorstel voor vandaag</h2>${tip.map(songLine).join('')}<p class="mute small">Je kiest zelf wat je speelt.</p>` : ''}
    ${rest.length ? `<h2>${tip.length ? 'Andere nummers' : 'Mijn nummers'}</h2>${rest.map(songLine).join('')}` : ''}${later.length ? `<h2>Voor later</h2>${later.map(songLine).join('')}` : ''}${S.songs.length ? '' : '<p>Voeg een nummer toe, of start gewoon de timer.</p>'}
    ${btn('go|muziek', 'Nummer toevoegen')}${btn('playLate', 'Timer vergeten? Achteraf loggen')}${cta('Start met oefenen', 'play')}`;
  },
  oefen() {
    const t = S.tz; if (!t) return V.trekzak(); if (t.min) return V.gespeeld();
    return `${back('')}<h1>Aan het oefenen</h1><p class="huge">${clock(t.start)}</p><p class="mute">Tik een nummer aan als je eraan begint, dan telt de tijd mee.</p>${rateList()}${cta('Stop', 'stopPlay')}`;
  },
  gespeeld() {
    const t = S.tz; if (!t) return V.trekzak(); if (!t.min) return V.oefen();
    return `${t.late ? '' : btn('resume', 'Toch nog even door', 'link', 'style="padding-top:0"')}<h1>${t.late ? 'Achteraf loggen' : 'Lekker gespeeld'}</h1><h2>Hoeveel minuten?</h2><div class="two">${stepper('tz.min', t.min, 5, 'Minuten')}</div>${long(t.min)}
    <p class="mute">Tik aan wat je speelde. Leeg laten mag ook.</p>${rateList()}${btn('dropPlay', 'Sessie weggooien', 'link red')}${cta('Opslaan', 'savePlay')}`;
  },
  nummer(id) {
    const s = S.songs.find(x => x.id === id); if (!s) return V.trekzak(); const tm = R.songTime(S.log, id);
    return `${back('trekzak')}<h1>${esc(s.n)}</h1><p class="mute">${s.on ? cap(R.why(s, today())) + (s.last ? `. Voorstel: ${over(R.diff(s.due, today()))}` : '') : 'Voor later'}</p>${tm.min ? `<p>Samen <b>${uur(tm.min)}</b> geoefend.</p>` : ''}${video(s)}
    <h2>Mijn niveau</h2>${Object.entries(R.LEVELS).map(([k, [n, d]]) => btn(`lv|${id}|${k}`, `<span><b>${k}. ${n}</b><br><span class="mute small">${d}${tm.by[k] ? `<br>${uur(tm.by[k])} geoefend op dit niveau` : ''}</span></span><span class="ok ${+k === s.lv ? 'on' : ''}">✓</span>`, 'line', `aria-pressed="${+k === s.lv}"`)).join('')}
    <h2>Waar let je op?</h2><input class="t" maxlength="120" aria-label="Aandachtspunt" data-i="song.${id}.note" value="${esc(s.note)}" placeholder="Bijvoorbeeld regel 3 hapert"><p class="mute small">Dit zie je terug als je gaat oefenen.</p>
    ${btn('songOn|' + id, s.on ? 'Bewaren voor later' : 'Nu gaan leren')}${btn('delSong|' + id, 'Nummer verwijderen', 'link red')}`;
  },
  muziek() {
    return `${back('trekzak')}<h1>Nummer toevoegen</h1><p>Typ een titel, of plak de hele lesmail. De app haalt de nummers en video's eruit.</p><textarea id="mail" rows="7" aria-label="Titel of lesmail" data-i="mail" placeholder="Bijvoorbeeld: De Lifter"></textarea><div id="res"></div>`;
  },
  voortgang() {
    const d = today(), w = R.weekStats(S, d), wk = Array.from({ length: 6 }, (_, i) => R.addDays(R.monday(d), -7 * i)).map(m => [m, R.weekStats(S, m)]);
    const up = S.ex.filter(e => e.inc).map(e => { const h = R.history(S, e.id), old = h.filter(x => R.diff(d, x.date) >= 28).at(-1) || h[0]; return h.length > 1 && { e, a: old, b: h.at(-1) }; }).filter(x => x && x.b.v > x.a.v).sort((a, b) => b.b.v / b.a.v - a.b.v / a.a.v).slice(0, 5);
    return `<h1>Voortgang</h1><h2>Sterker geworden</h2>${up.map(({ e, a, b }) => btn('go|ex/' + e.id, `<span>${esc(e.n)}<br><span class="mute small">sinds ${dag(a.date)}</span></span><span>${nl(a.best.kg)} × ${a.best.r} → <b>${nl(b.best.kg)} × ${b.best.r}</b></span>`, 'line')).join('') || '<p class="mute">Dit vult zich na een paar trainingen.</p>'}
    <h2>Sets deze week</h2>${R.FOCUS.Alles.map(k => { const n = w.sets[k] || 0, g = R.GROUPS[k]; return `<div class="g"><span>${g[0]}</span><div><i style="width:${Math.min(100, n / g[1] * 100)}%"></i></div><span>${n}/${g[1]}</span></div>`; }).join('')}
    <h2>Per week</h2><table><tr><th>Vanaf</th><th>Sport</th><th>Sets</th><th>Trekzak</th></tr>${wk.map(([m, x]) => `<tr><td>${dag(m)}</td><td>${x.visits}×, ${uur(x.min)}</td><td>${x.total}</td><td>${x.tzDays} ${x.tzDays === 1 ? 'dag' : 'dagen'}</td></tr>`).join('')}</table>
    ${S.songs.length ? `<h2>Trekzak</h2>${S.songs.filter(s => s.on).map(songLine).join('')}` : ''}
    ${(() => { const L = S.songs.map(s => [s, R.songTime(S.log, s.id, R.addDays(d, -27)).min]).filter(x => x[1]).sort((a, b) => b[1] - a[1]); return L.length ? `<h2>Oefentijd, laatste 4 weken</h2>${L.map(([s, m]) => `<div class="g"><span>${esc(s.n)}</span><div><i style="width:${m / L[0][1] * 100}%"></i></div><span>${uur(m)}</span></div>`).join('')}` : ''; })()}
    <h2>Kopie</h2>${btn('go|kopie', `<span>Automatische kopie</span><span class="mute small">${esc(kopieText(Y.status))}</span>`, 'line')}<p class="mute small">Je kunt ook zelf een bestand bewaren.</p>${btn('export', 'Back-up bewaren')}<label class="link" style="cursor:pointer">Back-up terugzetten<input type="file" accept=".json,application/json" id="imp" style="position:absolute;opacity:0;width:1px"></label>${nav('voortgang')}`;
  },
  kopie() {
    const y = Y.status;
    if (y.choice) return `${back('voortgang')}<h1>Welke gegevens wil je houden?</h1><p>De kopie en dit toestel zijn verschillend.</p><button class="card" data-a="choose|1"><b>De kopie</b><br><span class="mute small">${y.choice.log} keer iets gelogd${y.choice.at ? ', van ' + moment(y.choice.at) : ''}</span></button><button class="card" data-a="choose|0"><b>Dit toestel</b><br><span class="mute small">${S.log.length} keer iets gelogd</span></button><p class="mute small">De andere versie blijft op GitHub bewaard als je dit toestel kiest. Kies je de kopie, dan vervangt die wat er nu op dit toestel staat.</p>`;
    if (y.on) return `${back('voortgang')}<h1>Automatische kopie</h1><p>${esc(kopieText(y))}</p>${y.err ? btn('unlink', 'Nieuwe sleutel invoeren') : btn('pushNow', 'Nu een kopie maken')}<p><a href="https://github.com/${OWNER}/weekapp-data/commits/main/weekapp.json" target="_blank" rel="noopener noreferrer">Oude versies bekijken</a></p><p class="mute small">De app bewaart na elke training of oefensessie. Zonder bereik gebeurt dat zodra je de app weer met internet opent.</p>${btn('unlink', 'Kopie uitzetten', 'link red')}`;
    return `${back('voortgang')}<h1>Automatische kopie</h1><p>Je logboek gaat naar een privé-map op je eigen GitHub. Dit stel je één keer in.</p>
    <h2>1. Open GitHub</h2><p><a href="${KEYURL}" target="_blank" rel="noopener noreferrer">Sleutel maken op GitHub</a></p><p class="mute small">Log in als dat nodig is. De naam en het recht zijn al ingevuld.</p>
    <h2>2. Kies de map</h2><p>Kies bij <b>Repository access</b> voor <b>Only select repositories</b> en selecteer <b>weekapp-data</b>.</p>
    <h2>3. Maak en kopieer</h2><p>Tik onderaan op <b>Generate token</b> en kopieer de sleutel. Hij begint met <b>github_pat_</b>.</p>
    <h2>4. Plak hier</h2><input class="t" id="key" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Sleutel" placeholder="github_pat_…"><p class="mute small">De sleutel blijft op dit toestel. Deel hem met niemand.</p>${cta('Koppelen', 'link')}`;
  },
  start() {
    return `<h1>Startgegevens inladen?</h1><p>In deze link zitten ${pending.songs.length} nummers voor je trekzak.</p><p class="mute">Je sportlog blijft staan.</p>${cta('Inladen', 'loadStart')}`;
  },
};
let pending = null;
const setsText = (e, s) => !e.inc ? s.map(x => x.r).join(', ') : new Set(s.map(x => x.kg)).size === 1 ? `${nl(s[0].kg || 0)} kg × ${s.map(x => x.r).join(', ')}` : s.map(x => `${nl(x.kg || 0)} × ${x.r}`).join(', ');
const sub = l => l.sets ? `, ${l.sets.length} sets` : l.km ? `, ${nl(l.km)} km` : l.commute ? ', woon-werk' : l.songs?.length ? `, ${l.songs.length} ${l.songs.length === 1 ? 'nummer' : 'nummers'}` : '';
const songLine = s => btn('go|nummer/' + s.id, `<span>${esc(s.n)}${s.on ? `<br><span class="mute small">${cap(R.why(s, today()))}</span>` : ''}</span><span class="mute small">${s.on ? R.LEVELS[s.lv][0] : ''}</span>`, 'line');
const RATE = ['Lastig', 'Ging wel', 'Goed'];
const played = () => { const t = S.tz, m = { ...t.ms }; if (t.cur) m[t.cur.s] = (m[t.cur.s] || 0) + Date.now() - t.cur.t; return m; };
const flush = () => { S.tz.ms = played(); delete S.tz.cur; };
function rateRow(s) {
  const t = S.tz, on = t.cur?.s === s.id, ms = t.ms?.[s.id] || 0, name = `<span><b>${esc(s.n)}</b>${s.note ? `<br><span class="small">${esc(s.note)}</span>` : ''}</span>`;
  const time = on ? clock(t.cur.t - ms) : ms >= 2e4 ? `<span class="mute small">${uur(Math.max(1, t.min ? R.splitMin(t.ms, t.min)[s.id] : Math.round(ms / 6e4)))}</span>` : '';
  return `<div class="song ${on ? 'now' : ''}"><div class="row">${t.min ? `<div class="pick row">${name}${time}</div>` : btn('playSong|' + s.id, `<span class="tri" aria-hidden="true">${on ? '❚❚' : '▶'}</span>${name}${time}`, 'pick row', `aria-pressed="${on}"`)}${btn('go|nummer/' + s.id, R.LEVELS[s.lv][0] + ' ›', 'mute small')}</div><div class="chips three">${RATE.map((x, i) => btn(`mark|${s.id}|${i}`, x, '', `aria-pressed="${t.r[s.id] === i}" aria-label="${esc(s.n)}: ${x}"`)).join('')}</div></div>`;
}
function rateList() {
  const tip = R.suggest(S.songs, S.tz.date), rest = S.songs.filter(s => s.on && !tip.includes(s)), later = S.songs.filter(s => !s.on);
  return `${tip.length ? `<h2>Voorstel</h2>${tip.map(rateRow).join('')}` : ''}${rest.length ? `<h2>${tip.length ? 'Andere nummers' : 'Mijn nummers'}</h2>${rest.map(rateRow).join('')}` : ''}${later.length ? `<details data-d="later" ${opened.later || later.some(s => s.id in S.tz.r || S.tz.ms?.[s.id] || S.tz.cur?.s === s.id) ? 'open' : ''}><summary>Voor later</summary>${later.map(rateRow).join('')}</details>` : ''}`;
}
const video = s => /^https:\/\//.test(s.url || '') ? `<p><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Video bekijken</a></p>` : '';
const commute = () => S.log.find(l => l.commute && l.date === today());
const rest = () => S.active?.rest > Date.now() ? '<span class="rest" id="rest"></span>' : '';
const TIP = { Fietsen: 'Voor andere ritten. Woon-werk tik je aan op het weekscherm.', Klimmen: 'Klim wat je wilt. Je bovenlichaam krijgt daarna minder voorrang bij kracht.', Rekken: 'Heupbuigers, hamstrings, kuiten, borst en bovenrug. Elk 2 × 40 seconden.', Anders: 'Zwemmen, voetbal, wandelen: alles telt.' };
function other(head, k) {
  const run = R.runStep(S.log);
  if (act?.k !== k) act = { k, min: { Hardlopen: run.min, Fietsen: 30, Klimmen: 90, Rekken: 10, Anders: 30 }[k], km: 0, feel: '', name: '', note: '' };
  return `${head}<h2>Voorstel</h2><p>${k === 'Hardlopen' ? run.text : TIP[k]}</p>${k === 'Anders' ? `<label class="f">Wat deed je?<input class="t" data-i="act.name" maxlength="40" value="${esc(act.name)}" placeholder="Bijvoorbeeld zwemmen"></label>` : ''}
  <h2>Loggen</h2><div class="two"><div class="f">Minuten${stepper('act.min', act.min, 5, 'Minuten')}</div>${k === 'Hardlopen' || k === 'Fietsen' ? `<div class="f">Kilometer${stepper('act.km', act.km, .5, 'Kilometer')}</div>` : ''}</div>
  <h2>Hoe voelde het?</h2>${chips(['Licht', 'Goed', 'Zwaar'].map(x => [x, x]), v => v === act.feel, 'feel')}<textarea style="margin-top:12px" rows="2" aria-label="Notitie" data-i="act.note" placeholder="Notitie, mag leeg blijven">${esc(act.note)}</textarea>${cta('Opslaan', 'saveAct')}`;
}
function chart(h) {
  const lo = Math.min(...h.map(x => x.v)), hi = Math.max(...h.map(x => x.v)), X = i => 16 + i * 308 / (h.length - 1), Y = v => 100 - (hi === lo ? .5 : (v - lo) / (hi - lo)) * 76, w = 308 / (h.length - 1);
  const label = i => `${nl(h[i].v)} kg op ${dag(h[i].date)} (${nl(h[i].best.kg)} kg × ${h[i].best.r})`;
  return `<div class="card"><p id="pt" aria-live="polite">${label(h.length - 1)}</p><svg viewBox="0 0 340 132" role="img" aria-label="Geschatte maximale kracht, ${h.length} trainingen"><line x1="16" x2="324" y1="110" y2="110" stroke="var(--line)"/><polyline fill="none" stroke="var(--green)" stroke-width="2" points="${h.map((x, i) => X(i) + ',' + Y(x.v)).join(' ')}"/>${h.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.v)}" r="5" fill="var(--green)" stroke="var(--card)" stroke-width="2"/><rect data-pt="${esc(label(i))}" x="${X(i) - w / 2}" y="0" width="${w}" height="132" fill="transparent"/>`).join('')}<text x="10" y="128" font-size="12" fill="var(--mute)">${dag(h[0].date)}</text><text x="330" y="128" font-size="12" text-anchor="end" fill="var(--mute)">${dag(h.at(-1).date)}</text></svg></div>`;
}

/* Acties */
const redraw = () => { const y = scrollY; render(true); scrollTo(0, y); };
const val = id => document.getElementById(id)?.value.trim() || '';
const add = l => S.log.push({ id: R.uid(), at: Date.now(), date: today(), ...l });
const A = {
  go: r => go(r),
  week(n) { weekOf = R.addDays(weekOf || today(), +n); if (R.monday(weekOf) >= R.monday(today())) weekOf = null; render(); },
  commute() { const l = commute(); if (l) S.log = S.log.filter(x => x !== l); else add({ kind: 'Fietsen', min: 60, commute: true }); redraw(); },
  kind(v) { S.prefs.kind = v; redraw(); }, min(v) { S.prefs.min = +v; redraw(); }, focus(v) { S.prefs.focus = v; redraw(); }, feel(v) { act.feel = act.feel === v ? '' : v; redraw(); },
  skip(v) { const s = S.prefs.skip; S.prefs.skip = s.includes(v) ? s.filter(x => x !== v) : [...s, v]; opened.skip = true; redraw(); },
  start() { S.active = { date: today(), start: Date.now(), plan: preview().map(({ from, ...q }) => q), rest: 0, note: '' }; swapped = {}; go('training'); },
  cancelTraining() { if (confirm('Deze training weggooien?')) { S.active = null; go('sport'); } },
  nextEx() { const i = S.active.plan.findIndex(q => q.sets.some(s => !s.ok)); i < 0 ? A.stopTraining() : go('oef/' + i); },
  stopTraining() { S.active.min = since(S.active.start); go('klaar'); },
  tick(i, j) {
    const q = S.active.plan[i], s = q.sets[j], e = ex(q.ex);
    if (!s.ok && e.inc && s.kg == null) { toast('Vul eerst je gewicht in'); document.querySelector(`[data-i="set.${i}.${j}.kg"]`)?.focus(); return; }
    s.ok = !s.ok; S.active.rest = s.ok ? Date.now() + (e.cost > 2.5 ? 120 : 75) * 1000 : 0; delete S.active.min; redraw();
  },
  sets(i, n) { const s = S.active.plan[i].sets; if (+n > 0) s.push({ ...s.at(-1), ok: false }); else if (s.length > 1) s.pop(); redraw(); },
  swap(i, id) { const q = S.active.plan[i], done = q.sets.filter(s => s.ok); const it = R.planItem(S, ex(id), Math.max(1, q.sets.length - done.length)); if (done.length) { q.sets = done; S.active.plan.splice(+i + 1, 0, it); go('oef/' + (+i + 1)); } else { S.active.plan[i] = it; go('oef/' + i); } },
  addEx(id) { S.active.plan.push(R.planItem(S, ex(id), 2)); go('oef/' + (S.active.plan.length - 1)); },
  dropEx(i) { const q = S.active.plan[i], done = q.sets.filter(s => s.ok); if (done.length) q.sets = done; else S.active.plan.splice(i, 1); go('training'); },
  finish() {
    const a = S.active, sets = a.plan.flatMap(q => q.sets.filter(s => s.ok).map(s => ({ ex: q.ex, kg: s.kg || 0, r: s.r })));
    if (sets.length) add({ date: a.date, kind: 'Kracht', min: a.min, note: a.note.trim(), sets }); S.active = null; toast('Training opgeslagen'); go('');
  },
  saveAct() { const a = act; if (!a.min) return toast('Vul de tijd in'); add({ kind: a.k, name: a.k === 'Anders' ? a.name.trim() : '', min: a.min, km: a.km, feel: a.feel, note: a.note.trim() }); act = null; toast('Opgeslagen'); go(''); },
  delLog(id) { if (confirm('Dit verwijderen uit je logboek?')) { S.log = S.log.filter(l => l.id !== id); go(''); } },
  heat(v) { S.prefs.heat = v; redraw(); }, day(d) { picked = picked === d ? null : d; redraw(); },
  preswap(a, b) { if (a === b) delete swapped[a]; else swapped[a] = b; go('sport'); },
  altEx(id) { const e = ex(id); if (e.alt) delete e.alt; else e.alt = true; redraw(); },
  offEx(id) { const e = ex(id); e.off = !e.off; go('gewichten'); },
  saveEx() {
    const n = val('nn'), lo = num(val('nl')), hi = num(val('nh')), inc = num(val('ni')); if (!n) return toast('Geef de oefening een naam');
    if (!lo || !hi || hi < lo || inc == null) return toast('Controleer de herhalingen en de stap');
    S.ex.push({ id: 'x' + R.uid(), n, g: val('ng'), lo: Math.round(lo), hi: Math.round(hi), inc, cost: 2.5, unit: '' }); toast('Toegevoegd'); go('gewichten');
  },
  play() { S.tz = { date: today(), start: Date.now(), r: {} }; go('oefen'); },
  playLate() { S.tz = { date: today(), start: Date.now(), r: {}, min: 15, late: true }; go('gespeeld'); },
  playSong(id) { const c = S.tz.cur?.s; flush(); if (c !== id) S.tz.cur = { s: id, t: Date.now() }; redraw(); },
  stopPlay() { flush(); S.tz.min = since(S.tz.start); go('gespeeld'); },
  resume() { S.tz.start = Date.now() - S.tz.min * 6e4; delete S.tz.min; go('oefen'); },
  dropPlay() { if (confirm('Deze sessie weggooien?')) { S.tz = null; go('trekzak'); } },
  mark(id, i) { const r = S.tz.r; if (r[id] === +i) delete r[id]; else r[id] = +i; redraw(); },
  savePlay() {
    const t = S.tz; if (!t.min) return toast('Vul de tijd in'); const ms = t.ms || {}, min = R.splitMin(ms, t.min), did = S.songs.filter(s => s.id in t.r || ms[s.id] >= 2e4);
    add({ date: t.date, kind: 'Trekzak', min: t.min, songs: did.map(s => ({ s: s.id, n: s.n, lv: s.lv, r: t.r[s.id], min: min[s.id] || 0 })) });
    S.songs = S.songs.map(s => s.id in t.r ? R.rateSong(s, t.r[s.id], t.date) : did.includes(s) ? { ...s, last: t.date } : s); S.tz = null; toast('Opgeslagen'); go('');
  },
  lv(id, n) { S.songs = S.songs.map(s => s.id === id ? R.setLevel(s, +n, today()) : s); redraw(); },
  songOn(id) { const s = S.songs.find(s => s.id === id); s.on = !s.on; redraw(); },
  delSong(id) { if (confirm('Dit nummer en de voortgang verwijderen?')) { S.songs = S.songs.filter(s => s.id !== id); go('trekzak'); } },
  putSongs() { found.filter(f => f.on).forEach(f => S.songs.push(R.newSong(f.n, f.url, today()))); toast('Toegevoegd'); go('trekzak'); },
  async export() {
    S.backup = today(); save(); const f = new File([JSON.stringify(S)], `weekapp-${today()}.json`, { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); redraw();
  },
  async link() {
    const k = val('key'); toast('Even controleren…');
    try { const r = await Y.connect(k); toast({ ok: 'Gelukt, je eerste kopie staat klaar', terug: 'Gelukt, alles staat terug', kies: 'Gekoppeld, kies nog even', later: 'Gekoppeld, kopie volgt' }[r]); go(r === 'terug' ? '' : 'kopie'); render(); } catch (e) { toast(e.message); }
  },
  unlink() { if (confirm('Kopie op dit toestel uitzetten? Wat al op GitHub staat, blijft daar.')) { Y.disconnect(); render(); } },
  async pushNow() { toast(await Y.push() ? 'Kopie is bijgewerkt' : 'Lukt nu niet, de app probeert het later weer'); render(); },
  async choose(v) { await Y.choose(v === '1'); toast(v === '1' ? 'Teruggezet' : 'Dit toestel is bewaard'); go(''); },
  loadStart() { S.songs = pending.songs; pending = null; toast('Ingeladen'); go(''); },
};
function results() {
  const n = found.filter(f => f.on).length;
  document.getElementById('res').innerHTML = found.length ? `<h2>Gevonden</h2>${found.map((f, i) => f.dup ? `<div class="line"><span>${esc(f.n)}</span><span class="mute small">heb je al</span></div>` : `<label class="line"><span>${esc(f.n)}</span><input type="checkbox" data-f="${i}" ${f.on ? 'checked' : ''}></label>`).join('')}<p class="mute small">Een nieuw nummer begint op niveau 1. Tik het later aan om dat te veranderen.</p>${n ? cta(n === 1 ? '1 nummer toevoegen' : n + ' nummers toevoegen', 'putSongs') : ''}` : '';
}
function put(path, v) { // schrijf een ingevuld veld weg
  const p = path.split('.');
  if (p[0] === 'mail') { found = R.findSongs(v, S.songs).map(f => ({ ...f, on: !f.dup })); return results(); }
  if (p[0] === 'act' && (p[1] === 'name' || p[1] === 'note')) { act[p[1]] = v; return; }
  if (p.at(-1) === 'note') { const o = p[0] === 'active' ? S.active : (p[0] === 'song' ? S.songs : S.log).find(l => l.id === p[1]); if (o) o.note = v; return; }
  const n = num(v); if (n == null) return;
  if (p[0] === 'set') { const q = S.active.plan[p[1]].sets, j = +p[2]; q.forEach((s, k) => { if (k === j || (p[3] === 'kg' && k > j && !s.ok)) s[p[3]] = p[3] === 'r' ? Math.round(n) : n; }); }
  else if (p[0] === 'kg') S.kg[p[1]] = { kg: n, at: Date.now() };
  else if (p[0] === 'act') act[p[1]] = n;
  else if (p[0] === 'tz') S.tz.min = Math.round(n);
  else if (p[0] === 'active') S.active.min = Math.round(n);
  else if (p[0] === 'log') S.log.find(l => l.id === p[1]).min = Math.round(n);
}
A.step = (path, d) => { const el = document.querySelector(`[data-i="${path}"]`), v = Math.max(0, (num(el.value) ?? 0) + +d); put(path, String(v)); redraw(); };

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const [f, ...x] = b.dataset.a.split('|'); A[f](...x); save(); later(); });
document.addEventListener('input', e => { const p = e.target.dataset.i; if (p) { put(p, e.target.value); save(); later(); } });
document.addEventListener('change', async e => {
  if (e.target.dataset.f) { found[e.target.dataset.f].on = e.target.checked; results(); }
  else if (/^(set|kg|act\.|tz\.min|active\.min|log\..*\.min)/.test(e.target.dataset.i || '') && !/note|name/.test(e.target.dataset.i)) setTimeout(() => { if (!document.activeElement?.dataset?.i) redraw(); });
  else if (e.target.id === 'imp' && e.target.files[0]) {
    try { const s = JSON.parse(await e.target.files[0].text()); if (!R.valid(s)) throw 0; if (confirm(`Back-up terugzetten? Er staan ${s.log.length} dingen in. Dit vervangt wat er nu in de app staat.`)) { S = fresh(s); save(); toast('Teruggezet'); go(''); } } catch { toast('Dit is geen geldige back-up'); }
    e.target.value = '';
  }
});
document.addEventListener('toggle', e => { const d = e.target.dataset?.d; if (d) opened[d] = e.target.open; }, true);
for (const t of ['pointerover', 'click']) document.addEventListener(t, e => { const p = e.target.dataset?.pt; if (p) document.getElementById('pt').textContent = p; });

let lastRoute = null, lock = null;
function render(keep) {
  const [r, x] = decodeURIComponent(location.hash.slice(1)).split('/'), v = Object.hasOwn(V, r) && (r !== 'start' || pending) ? r : '';
  if (location.hash !== lastRoute) { opened = {}; lastRoute = location.hash; }
  $.innerHTML = V[v](x); if (!keep) scrollTo(0, 0); save(); tickRest(); wake(v);
}
async function wake(v) { const want = ['training', 'oef', 'oefen'].includes(v); try { if (want && (!lock || lock.released)) lock = await navigator.wakeLock?.request('screen'); else if (!want && lock) { await lock.release(); lock = null; } } catch { /* mag mislukken */ } }
function tickRest() {
  const el = document.getElementById('rest'); if (!S.active?.rest) return;
  const s = Math.ceil((S.active.rest - Date.now()) / 1000);
  if (s <= 0) { S.active.rest = 0; navigator.vibrate?.(300); el?.remove(); return save(); }
  if (el) el.textContent = `Rust ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
setInterval(() => { tickRest(); document.querySelectorAll('.clock').forEach(e => { const t = hms(+e.dataset.t); if (e.textContent !== t) e.textContent = t; }); }, 500);
let seen = today();
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') { Y.push(true); return; } Y.push(); if (seen !== today()) { seen = today(); render(); } wake(location.hash.slice(1).split('/')[0]); });
addEventListener('hashchange', () => { if (!readStart()) render(); });

// Persoonlijke startlink: gegevens staan na het #-teken en gaan dus nooit naar een server.
function readStart() {
  const m = location.hash.match(/^#start=([\w-]+)$/); if (!m) return false;
  try {
    const t = new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))), d = JSON.parse(t);
    if (Array.isArray(d) && !S.songs.length) { pending = R.migrate({ songs: d.map(([n, url, on, cards]) => ({ id: R.uid(), n: String(n), url: String(url || ''), on: !!on, cards: cards.map(([c, i, due]) => ({ n: String(c), i: +i || 0, due: R.addDays(today(), +due || 0), last: null })) })) }); }
    else toast('Er staan al nummers in je app');
  } catch { toast('Deze startlink klopt niet'); }
  history.replaceState(null, '', pending ? '#start' : '#'); render(); return true;
}
if (!readStart()) render();
navigator.storage?.persist?.(); Y.push();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
