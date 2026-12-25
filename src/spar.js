// Flytta ett äventyr mellan webbläsare: sparfilen packas till en kod som går att klistra in eller ha i en länk
import { CLASS } from './items.js';
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const fran = t => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
const MAX = 4e6;
export async function packa(s) {
  const u = new TextEncoder().encode(JSON.stringify(s)); try { return 'F1' + b64(new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())); } catch (e) { return 'F0' + b64(u); }
}
// En kod kan komma från vem som helst. Därför tvättas allt: inga tecken som kan bli kod på sidan, inga konstiga nycklar
let kvar = 0; function tvatta(v, d) {
  if (--kvar < 0 || d > 9) throw Error('stor'); if (typeof v === 'string') return v.slice(0, 12000).replace(/[<>&"'`\\\u0000-\u001f]/g, ''); if (typeof v === 'number') return isFinite(v) ? v : 0; if (typeof v === 'boolean' || v === null) return v;
  if (Array.isArray(v)) return v.map(q => tvatta(q, d + 1)); if (typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) if (/^[\w!:.åäöÅÄÖ-]{1,60}$/.test(k) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') o[k] = tvatta(v[k], d + 1); return o; } return null;
}
export async function packaUpp(t) { // kod eller hel länk in, sparfil ut. Kastar fel om den är trasig
  t = String(t).trim().replace(/^.*#spar=/s, '').replace(/\s+/g, ''); if (!/^F[01][\w-]{40,}$/.test(t) || t.length > MAX) throw Error('kod'); let u = fran(t.slice(2));
  if (t[1] === '1') { const r = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), D = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > MAX) throw Error('stor'); D.push(value); } u = new Uint8Array(n); n = 0; for (const d of D) { u.set(d, n); n += d.length; } }
  kvar = 60000; const s = tvatta(JSON.parse(new TextDecoder().decode(u)), 0); if (!s || s.v !== 1 || !Object.hasOwn(CLASS, String(s.cls)) || !(s.level >= 1) || !s.eq || !Array.isArray(s.bag)) throw Error('spar'); return s;
}
