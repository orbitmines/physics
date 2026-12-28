// rays: the correlations the product field drops, read at the tick's start (before E) and after E
//   edge: an edge's two ends lit together, against the product;
//   point: two ways of one point lit together (two lines, and the line's two ends), against the product;
//   quiet: two neighbours quiet together, against the product; and an edge's state given its near end's point is quiet
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 100), seed = +(process.env.SEED ?? 1)
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed, start: { lit: '.2' } })
const { P, W, across, opposite } = w.space; w.run(SET); const np = w.lowered.passes.length
const S: Record<string, number> = {}; const add = (k: string, x: number) => { S[k] = (S[k] ?? 0) + x }
for (let t = 0; t < T; t++) {
  const A0 = Uint8Array.from(w.of.active as any)
  w.step(); const A1 = Uint8Array.from(w.of.active as any), q = new Uint8Array(P)
  for (let n = 0; n < P; n++) { let k = 0; for (let d = 0; d < W; d++) k += A1[n * W + d]; q[n] = k === 0 && !w.of.block[n] ? 1 : 0; add('quiet', q[n]); add('points', 1) }
  for (let r = 0; r < P * W; r++) { const o = across[r]; if (o < 0) continue; add('cells', 1); add('lit', A0[r]); add('lit after E', A1[r])
    if (o > r) { add('edges', 1); add('edge both lit', A0[r] & A0[o]); add('edge both dark', +(!A0[r] && !A0[o])) }
    const z = opposite[r]; if (z !== r && across[z] >= 0 && z > r) { add('line pairs', 1); add('line both lit', A0[r] & A0[z]); add('line both lit after E', A1[r] & A1[z]) } }
  // two ways of one point on different lines (a fixed pair: way 0 with every other way not its opposite)
  for (let n = 0; n < P; n++) { const r = n * W; for (let d = 1; d < W; d++) { const s = n * W + d; if (s === opposite[r]) continue; add('point pairs', 1); add('point both lit', A0[r] & A0[s]) } }
  // neighbours quiet together, and an edge given its near point quiet
  for (let r = 0; r < P * W; r++) { const o = across[r]; if (o < 0) continue; const n = Math.floor(r / W), m = Math.floor(o / W)
    add('nbr pairs', 1); add('nbr both quiet', q[n] & q[m])
    if (q[n]) { add('q edges', 1); add(`q edge ${A0[r]}${A0[o]}`, 1); add('q far quiet', q[m]) } }
  for (let i = 1; i < np; i++) w.step()
}
const f = (k: string) => (S[k] ?? 0)
const rho = f('lit') / f('cells'), qt = f('quiet') / f('points')
console.log('rho', rho.toFixed(5), 'quiet', qt.toFixed(5), 'rho after E', (f('lit after E') / f('cells')).toFixed(5))
console.log('edge both lit / rho^2', (f('edge both lit') / f('edges') / rho ** 2).toFixed(4), ' both dark / (1-rho)^2', (f('edge both dark') / f('edges') / (1 - rho) ** 2).toFixed(4))
console.log('line ends both lit / rho^2', (f('line both lit') / f('line pairs') / rho ** 2).toFixed(4), ' after E', (f('line both lit after E') / f('line pairs') / (f('lit after E') / f('cells')) ** 2).toFixed(4))
console.log('point two lines both lit / rho^2', (f('point both lit') / f('point pairs') / rho ** 2).toFixed(4))
console.log('neighbours both quiet / quiet^2', (f('nbr both quiet') / f('nbr pairs') / qt ** 2).toFixed(4), ' P(far quiet | near quiet)', (f('q far quiet') / f('q edges')).toFixed(5))
const qe = f('q edges'); for (const s of ['00', '01', '10', '11']) { const a = s[0] === '1' ? rho : 1 - rho, b = s[1] === '1' ? rho : 1 - rho; console.log(`given near quiet, edge ${s} at start`, (f(`q edge ${s}`) / qe).toFixed(5), 'product', (a * b).toFixed(5)) }
