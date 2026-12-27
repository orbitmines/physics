// From a sharp ray state, one /M.1 + /c pass: field (noisy, or with NONOISY the expected-B one) against the rays, per ray.
import { readFileSync } from 'node:fs'
import { here } from './common.mjs'
const { read } = await import(here + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(here + 'physics/World.ts'), { Field } = await import(here + 'physics/Field.ts')
const t0 = read.theory(readFileSync(here + 'physics/theories/XOR+XOR.ray', 'utf8')), theory = { ...t0, rules: t0.rules.filter(r => r.id !== '/t') }
const join = process.env.JOINS === '1'
const s = { theory, space: { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [9, 9, 9], ends: ['open', 'open', 'open'] }, sources: [], events: [...(join ? [{ tick: 0, edit: { do: 'join', from: '3,3,3', to: '-3,-3,-3' } }] : []), { tick: 2, edit: { do: 'light', points: { where: 'x * x + y * y + z * z < 4' }, polarity: 1, charge: 1 } }, ...(process.env.ELEC ? [{ tick: +(process.env.T ?? 6) - 2, edit: { do: 'light', points: { where: 'abs(sqrt(x * x + y * y + z * z) - 3) < .3' }, polarity: -1, charge: 1 } }] : [])], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' } }
const w = new World(s); w.run(+(process.env.T ?? 6))
const F = new Field(new World(s)); for (const x of F.species) F.of[x.name].fill(0)
for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { const i = F.species.findIndex(x => (x.kind.polarity ?? 0) === w.of.polarity[r] && (x.kind.charge ?? 0) === w.of.charge[r] && (x.kind.bounced ?? 0) === w.of.bounced[r]); F.of[F.species[i].name][r] = 1 }
F.step(); F.step(); w.step(); w.step()
const net = r => F.species.reduce((a, x) => a + F.of[x.name][r] * (x.kind.polarity ?? 0), 0)
let bad = 0, abs = 0; for (let r = 0; r < w.of.active.length; r++) { const d = Math.abs(net(r) - w.of.active[r] * w.of.polarity[r]); abs += d; if (d > 1.5) bad++ }
const own = new Set(); const so = F.extra.steer_of; if (so) for (let r = 0; r < so.length; r++) if (so[r] > 48) own.add(Math.floor(r / F.world.space.W)); let fo = 0, fl = 0, eo = 0, el = 0; for (let r = 0; r < w.of.active.length; r++) { const d = Math.abs(net(r) - w.of.active[r] * w.of.polarity[r]); const n = Math.floor(r / F.world.space.W); if (own.has(n)) { eo += d; if (d > 1.5) fo++ } else { el += d; if (d > 1.5) fl++ } } console.log("own points", own.size, "err/flips own", eo.toFixed(0), fo, "others", el.toFixed(0), fl)
