// Verhoog de versie bij elke wijziging met: node scripts/versie.mjs <nummer>
const VERSION = 'weekapp-8';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'rules.js', 'figures.js', 'sync.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
// Pas overstappen als alle bestanden bij elkaar horen. Is er een nog oud, dan blijft de vorige versie werken en volgt later een nieuwe poging.
self.addEventListener('install', e => e.waitUntil((async () => {
  const got = await Promise.all(FILES.map(async f => {
    const r = await fetch(new Request(f + '?v=' + VERSION, { cache: 'reload' })); if (!r.ok) throw Error(f);
    const body = await r.arrayBuffer(); // eerst helemaal binnen
    if (/\.(js|css)$/.test(f) && !new TextDecoder().decode(body.slice(0, 40)).startsWith(`/* ${VERSION} */`)) throw Error('Andere versie: ' + f);
    return [f, new Response(body, { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } })];
  }));
  const c = await caches.open(VERSION); await Promise.all(got.map(([f, r]) => c.put(f, r))); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('weekapp-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
