// Mäter hur lång tid världen tar att räkna fram och hur många fyrkanter den blir
import { handle } from '../src/worker.js';
handle({ t: 'init', seed: 7331 });
let t = performance.now(), q = 0, d = 0, n = 0, mx = 0;
for (let r = 0; r <= 5; r++) for (let z = -r; z <= r; z++) for (let x = -r; x <= r; x++) { if (Math.max(Math.abs(x), Math.abs(z)) !== r) continue; const a = performance.now(); const o = handle({ t: 'chunk', cx: x, cz: z, decor: r < 4 })[0]; mx = Math.max(mx, performance.now() - a); q += o.n; d += o.dn || 0; n++; }
console.log('ytor', n, 'ms/yta', ((performance.now() - t) / n).toFixed(1), 'max', mx.toFixed(1), 'fyrkanter/yta', q / n | 0, 'småsaker/yta', d / 49 | 0);
t = performance.now(); q = 0; n = 0; for (let z = -4; z < 4; z++) for (let x = -4; x < 4; x++) { q += handle({ t: 'far', tx: x, tz: z })[0].n; n++; }
console.log('fjärran', n, 'ms', ((performance.now() - t) / n).toFixed(1), 'fyrkanter', q / n | 0);
