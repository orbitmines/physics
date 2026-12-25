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
const which = (process.env.WHICH ?? 'exact,old,noisy').split(','), envs = { exact: { XSALL: '1' }, old: { NONOISY: '1' }, noisy: {} }
const Fs = which.map(k => [k, mkF(envs[k])])
const S0 = w.save(), SEEDS = +(process.env.SEEDS ?? 24), mean = new Float64Array(w.of.active.length)
for (let sd = 2; sd < 2 + SEEDS; sd++) { const v = new World({ ...s, seed: sd }); v.load(S0); v.step(); v.step(); for (let r = 0; r < mean.length; r++) mean[r] += v.of.active[r] * v.of.polarity[r] / SEEDS }
const net = (F, r) => F.species.reduce((a, x) => a + F.of[x.name][r] * (x.kind.polarity ?? 0), 0)
for (const [k, F] of Fs) { F.step(); F.step(); let e = 0, big = 0; for (let r = 0; r < mean.length; r++) { const d = Math.abs(net(F, r) - mean[r]); e += d; if (d > 0.75) big++ } console.log('joins', join, k, '|field - rays mean over', SEEDS, 'seeds| summed', e.toFixed(1), 'off by > 0.75:', big) }
