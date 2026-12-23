// Zet overal hetzelfde versienummer: node scripts/versie.mjs 9
import fs from 'node:fs';
const n = process.argv[2]; if (!/^\d+$/.test(n || '')) throw Error('Geef een nummer');
for (const f of ['app.js', 'rules.js', 'figures.js', 'sync.js', 'style.css', 'sw.js']) {
  const p = new URL('../app/' + f, import.meta.url); let s = fs.readFileSync(p, 'utf8');
  if (f === 'sw.js') s = s.replace(/'weekapp-\d+'/, `'weekapp-${n}'`); else s = `/* weekapp-${n} */\n` + s.replace(/^\/\* weekapp-\d+ \*\/\n/, '');
  fs.writeFileSync(p, s);
}
