// From a sharp ray state, one /M.1 + /c pass: field (noisy, or with NONOISY the expected-B one) against the rays, per ray.
import { readFileSync } from 'node:fs'
const here = process.env.APP ?? '/tmp/claude-1000/s/682900924797/scratchpad/hyd-wt/physics.orbitmines.com/'
const { read } = await import(here + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(here + 'physics/World.ts'), { Field } = await import(here + 'physics/Field.ts')
const t0 = read.theory(readFileSync(here + 'physics/theories/XOR+XOR.ray', 'utf8')), theory = { ...t0, rules: t0.rules.filter(r => r.id !== '/t' && !(process.env.DROP ?? '').split(',').includes(r.id)) }
const join = process.env.JOINS === '1'
const s = { theory, space: { ...(process.env.GEO ? JSON.parse(process.env.GEO) : { geometry: 'ways', ways: 48, fine: 2, dimension: 3 }), size: [9, 9, 9], ends: Array(3).fill(process.env.ENDS ?? 'open') }, sources: [], events: [...(join ? [{ tick: 0, edit: { do: 'join', from: '3,3,3', to: '-3,-3,-3' } }] : []), { tick: 2, edit: { do: 'light', points: { where: 'x * x + y * y + z * z < 4' }, polarity: 1, charge: 1 } }, ...(process.env.ELEC ? [{ tick: +(process.env.T ?? 6) - 2, edit: { do: 'light', points: { where: 'abs(sqrt(x * x + y * y + z * z) - 3) < .3' }, polarity: -1, charge: 1 } }] : [])], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' } }
const w = new World(s); w.run(+(process.env.T ?? 6)); for (let i = 0; i < +(process.env.PRE ?? 0); i++) w.step()
const mkF = (env) => { for (const k of ['XSALL', 'NONOISY']) delete process.env[k]; Object.assign(process.env, env); const F = new Field(new World(s)); for (const x of F.species) F.of[x.name].fill(0)
  for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { const i = F.species.findIndex(x => (x.kind.polarity ?? 0) === w.of.polarity[r] && (x.kind.charge ?? 0) === w.of.charge[r] && (x.kind.bounced ?? 0) === w.of.bounced[r]); F.of[F.species[i].name][r] = 1 }
  return F }
const which = (process.env.WHICH ?? 'exact,old,noisy').split(','), envs = { exact: { XSALL: '1' }, old: { NONOISY: '1' }, noisy: {} }
const Fs = which.map(k => [k, mkF(envs[k])])
const S0 = w.save(), SEEDS = +(process.env.SEEDS ?? 24), mean = new Float64Array(w.of.active.length), litm = new Float64Array(w.of.active.length)
for (let sd = 2; sd < 2 + SEEDS; sd++) { const v = new World({ ...s, seed: sd }); v.load(S0); for (let i = 0; i < +(process.env.STEPS ?? 2); i++) v.step(); for (let r = 0; r < mean.length; r++) mean[r] += v.of.active[r] * v.of.polarity[r] / SEEDS; for (let r = 0; r < mean.length; r++) litm[r] += v.of.active[r] / SEEDS }
const net = (F, r) => F.species.reduce((a, x) => a + F.of[x.name][r] * (x.kind.polarity ?? 0), 0)
for (const [k, F] of Fs) { for (let i = 0; i < +(process.env.STEPS ?? 2); i++) F.step(); let e = 0, big = 0; for (let r = 0; r < mean.length; r++) { const d = Math.abs(net(F, r) - mean[r]); e += d; if (d > 0.75) big++ } const sp = w.space, W = sp.W; let ei = 0, eb = 0, mi = 0, mb = 0; for (let r = 0; r < mean.length; r++) { const m = Math.floor(r / W); const c3 = [m % 9, Math.floor(m / 9) % 9, Math.floor(m / 81)], inner = c3.every(c => c > 1 && c < 7); const x = Math.abs(net(F, r) - mean[r]); if (inner) { ei += x; mi += Math.abs(mean[r]) } else { eb += x; mb += Math.abs(mean[r]) } }
  { let a = 0, b = 0, a2 = 0, b2 = 0; for (let r = 0; r < mean.length; r++) { const m = Math.floor(r / W), f = F.species.reduce((x, y) => x + F.of[y.name][r], 0), face = sp.across[r] < 0; if (face) { a2 += litm[r]; b2 += f } else { a += litm[r]; b += f } } console.log(k, 'lit, rays', a.toFixed(1), 'field', b.toFixed(1), '| on ways to nowhere, rays', a2.toFixed(1), 'field', b2.toFixed(1)) }
  console.log(k, 'error inside', ei.toFixed(1), 'of', mi.toFixed(1), '| within two of the faces', eb.toFixed(1), 'of', mb.toFixed(1))
console.log('joins', join, k, '|field - rays mean over', SEEDS, 'seeds| summed', e.toFixed(1), 'off by > 0.75:', big) }
