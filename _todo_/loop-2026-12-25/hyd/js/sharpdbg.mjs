// From a sharp ray state, one /M.1 + /c pass: field (noisy, or with NONOISY the expected-B one) against the rays, per ray.
import { readFileSync } from 'node:fs'
import { here } from './common.mjs'
const { read } = await import(here + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(here + 'physics/World.ts'), { Field } = await import(here + 'physics/Field.ts')
const t0 = read.theory(readFileSync(here + 'physics/theories/XOR+XOR.ray', 'utf8')), theory = { ...t0, rules: t0.rules.filter(r => r.id !== '/t') }
const join = process.env.JOINS === '1'
const s = { theory, space: { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [9, 9, 9], ends: ['open', 'open', 'open'] }, sources: [], events: [...(join ? [{ tick: 0, edit: { do: 'join', from: '3,3,3', to: '-3,-3,-3' } }] : []), { tick: 2, edit: { do: 'light', points: { where: 'x * x + y * y + z * z < 4' }, polarity: 1, charge: 1 } }, ...(process.env.ELEC ? [{ tick: +(process.env.T ?? 6) - 2, edit: { do: 'light', points: { where: 'abs(sqrt(x * x + y * y + z * z) - 3) < .3' }, polarity: -1, charge: 1 } }] : [])], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' } }
const w = new World(s); w.run(+(process.env.T ?? 6))
const mkF = (env) => { for (const k of ['XSALL', 'NONOISY']) delete process.env[k]; Object.assign(process.env, env); const F = new Field(new World(s)); for (const x of F.species) F.of[x.name].fill(0)
  for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { const i = F.species.findIndex(x => (x.kind.polarity ?? 0) === w.of.polarity[r] && (x.kind.charge ?? 0) === w.of.charge[r] && (x.kind.bounced ?? 0) === w.of.bounced[r]); F.of[F.species[i].name][r] = 1 }
  return F }
const A = mkF({ XSALL: '1' }), B = A
const before = { act: Float64Array.from(w.of.active), pol: Float64Array.from(w.of.polarity), ch: Float64Array.from(w.of.charge) }
A.step(); B.step(); w.step(); const midA = A.species.map(x => Float64Array.from(A.of[x.name])), midB = B.species.map(x => Float64Array.from(B.of[x.name]))
let m1 = 0; for (let i = 0; i < midA.length; i++) for (let r = 0; r < midA[i].length; r++) m1 += Math.abs(midA[i][r] - midB[i][r])
console.log('after /M.1: |A-B| summed', m1.toFixed(3))
A.step(); B.step(); w.step()
const net = (F, r) => F.species.reduce((a, x) => a + F.of[x.name][r] * (x.kind.polarity ?? 0), 0), lit = (F, r) => F.species.reduce((a, x) => a + F.of[x.name][r], 0)
const W = w.space.W; let ea = 0, eb = 0, ab = 0; const cls = {}
for (let r = 0; r < w.of.active.length; r++) { const ra = w.of.active[r] * w.of.polarity[r], a = net(A, r), b = net(B, r); ea += Math.abs(a - ra); eb += Math.abs(b - ra); ab += Math.abs(a - b)
  if (Math.abs(a - b) > 0.3) { const n = Math.floor(r / W); let chg = 0, lt = 0; for (let e = 0; e < W; e++) { const q = n * W + e; if (before.act[q]) { lt++; if (before.ch[q]) chg++ } } const k = `rays ${ra} noisyExact ${a.toFixed(2)} old ${b.toFixed(2)}`; cls[k] = (cls[k] ?? 0) + 1 } }
for (let r = 0; r < w.of.active.length; r++) { const ra = w.of.active[r] * w.of.polarity[r], a = net(A, r); if (Math.abs(a - ra) > 1.5) { const o = w.of.came[r] - 1, n = Math.floor(r / W), d = r - n * W
  const src = []; for (let y = 0; y < w.of.active.length; y++) if (before.act[y] && w.space.across[y] >= 0) { const m = Math.floor(w.space.across[y] / W); if (m === n) src.push(y) }
  console.log('flip at', n, d, 'rays', ra, 'field', a.toFixed(2), 'rays came from', o, o >= 0 ? [Math.floor(o / W), o % W, before.pol[o], before.ch[o]] : '', 'lit before at r', before.act[r], before.pol[r], 'sources into point', src.map(y => [Math.floor(y / W), y % W, before.pol[y], before.ch[y]]).slice(0, 8)) } }
console.log('|A-rays|', ea.toFixed(0), '|B-rays|', eb.toFixed(0), '|A-B|', ab.toFixed(0)); console.log(Object.entries(cls).sort((x, y) => y[1] - x[1]).slice(0, 12))
