// does the vacuum churn, and does one flipped ray spread? two worlds, same seed; at t20 one ray at the centre is flipped in one
// args: theory geometry N [ways]
import { readFileSync } from 'node:fs'
const APP = process.env.APP, [th, geo, N] = process.argv.slice(2)
const { read } = await import(APP + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(APP + 'physics/World.ts')
const theory = read.theory(readFileSync(APP + `physics/theories/${th}.ray`, 'utf8')), off = (process.env.RULESOFF ?? '').split(',').filter(Boolean)
const T = off.length ? { ...theory, rules: theory.rules.filter(r => !off.includes(r.id ?? r.name)) } : theory
const space = geo === 'ways' ? { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [+N, +N, +N], ends: ['open', 'open', 'open'] } : { geometry: geo, size: [+N, +N, +N], ends: ['open', 'open', 'open'] }
const mk = () => new World({ theory: T, space, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 7, start: { lit: '.2' }, sources: [] })
const a = mk(), b = mk(); a.run(20); b.run(20)
const s = a.space, W = s.W, c = (() => { let best = 0, bd = 1e9; for (let p = 0; p < s.P; p++) { const d = Math.hypot(s.at[p * 3], s.at[p * 3 + 1], s.at[p * 3 + 2]); if (d < bd) { bd = d; best = p } } return best })(); console.log('centre', s.key(c), s.at[c*3], s.at[c*3+1], s.at[c*3+2], 'P', s.P, 'W', W)
const R = q => Math.hypot(s.at[q * 3] - s.at[c * 3], s.at[q * 3 + 1] - s.at[c * 3 + 1], s.at[q * 3 + 2] - s.at[c * 3 + 2])
let x = c * W; while (b.of.active[x] && x < c * W + W - 1) x++; b.of.active[x] = 1; if (b.of.polarity) b.of.polarity[x] = 1
b.run(1); a.run(1); { let sd = 0; for (let i = 0; i < a.state.length; i++) if (a.state[i] !== b.state[i]) sd++; console.log('after one tick', sd) }
let d0 = 0; for (let y = 0; y < s.P * W; y++) if (a.of.active[y] !== b.of.active[y]) d0++; console.log('differing rays right after the flip', d0, 'way', x - c * W)
let prev = Uint8Array.from(a.of.active)
for (let t = 21; t <= 20 + +(process.env.TT ?? 40); t++) { a.run(1); b.run(1)
  if (t % 5 && t > 23) continue
  const bins = new Array(12).fill(0), tot = new Array(12).fill(0); let ch = 0, lit = 0
  for (let q = 0; q < s.P; q++) { const k = Math.min(11, Math.floor(R(q) / 2)); for (let e = 0; e < W; e++) { const y = q * W + e; tot[k]++; if (a.of.active[y] !== b.of.active[y] || (a.of.polarity && a.of.polarity[y] !== b.of.polarity[y])) bins[k]++; if (a.of.active[y] !== prev[y]) ch++; lit += a.of.active[y] } }
  prev = Uint8Array.from(a.of.active)
  let sd = 0; for (let i = 0; i < a.state.length; i++) if (a.state[i] !== b.state[i]) sd++
  console.log(`t${t} statediff ${sd} rho ${(lit / s.P / W).toFixed(3)} churn/5t ${(ch / s.P / W).toFixed(3)} differing share by r/2: ${bins.join(' ')}`) }
