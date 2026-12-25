// Skriver fillistan och versionen i sw.js. Kör före varje uppladdning: node tools/version.js (med "kolla" ändras inget)
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), ls = d => fs.readdirSync(path.join(R, d)).filter(f => !/^\.|LICENSE/i.test(f)).sort().map(f => d + '/' + f);
const F = ['index.html', 'manifest.webmanifest', ...ls('css'), ...ls('font'), ...ls('img'), ...ls('lib'), ...ls('src')], h = createHash('sha256'); for (const f of F) h.update(f).update(fs.readFileSync(path.join(R, f))); const V = h.digest('hex').slice(0, 10);
const p = path.join(R, 'sw.js'), o = fs.readFileSync(p, 'utf8'), n = o.replace(/^const V = .*$/m, `const V = '${V}';`).replace(/^const F = .*$/m, `const F = ${JSON.stringify(['./', ...F.filter(f => f !== 'index.html')])};`);
if (o !== n) { if (process.argv[2] === 'kolla') { console.log('sw.js är gammal, kör node tools/version.js'); process.exit(1); } fs.writeFileSync(p, n); } console.log('version', V, F.length, 'filer');
