// Heading through each pass on XOR / XOR+XOR rays (wrapped EVEN24 box 16, no sources), by the landing reading (env LAND).
// Reads Σ heading (x, y, z) of the lit rays before and after every pass; per rule: mean change, rms change, and the count of rays.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here, READ } from '../../harness/engine.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { World } = await import(join(here, 'physics/World.ts'))
const TH = process.env.TH ?? 'XOR+XOR', theory = read.theory(readFileSync(process.env.THF ?? join(here, `physics/theories/${TH}.ray`), 'utf8'))
const N = +(process.env.N ?? 16), T = +(process.env.T ?? 60)
const w = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['joined', 'joined', 'joined'] }, events: [], readings: READ, seed: +(process.env.SEED ?? 1), start: { lit: '.2', ...(TH === 'XOR+XOR' ? { charge: process.env.Q ?? '' } : {}) }, sources: [] })
const sp = w.space, W = sp.W, U = [...Array(W).keys()].map(d => [0, 1, 2].map(j => sp.offset[d * 3 + j])).map(o => { const l = Math.hypot(...o) || 1; return process.env.UNIT ? o.map(c => c / l) : o })
const H = () => { const h = [0, 0, 0, 0]; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { const u = U[r % W]; h[0] += u[0]; h[1] += u[1]; h[2] += u[2]; h[3]++ } return h }
const ids = w.rules.map(r => r.id ?? r), acc = ids.map(() => ({ s: [0, 0, 0], ss: 0, n: 0, dn: 0 }))
for (let t = 0; t < T; t++) for (let k = 0; k < ids.length; k++) { const a = H(); w.step(); const b = H(); if (t < 10) continue; const d = [0, 1, 2].map(i => b[i] - a[i]), x = acc[k]; x.s = x.s.map((v, i) => v + d[i]); x.ss += d[0] ** 2 + d[1] ** 2 + d[2] ** 2; x.n++; x.dn += b[3] - a[3] }
console.log(TH, process.env.LAND ?? 'default', 'Q', process.env.Q ?? '-', ids.map((id, k) => `${id}: mean ${acc[k].s.map(v => (v / acc[k].n).toFixed(2)).join(',')} rms ${Math.sqrt(acc[k].ss / acc[k].n).toFixed(1)} dN ${(acc[k].dn / acc[k].n).toFixed(1)}`).join(' | '))
{ let n = 0, live = 0; for (let r = 0; r < w.of.active.length; r++) { if (w.of.active[r]) n++; } for (let q = 0; q < sp.P; q++) if (w.of.there[q]) live++; console.log('lit share at the end', (n / (live * W)).toFixed(4), 'points', live) }
