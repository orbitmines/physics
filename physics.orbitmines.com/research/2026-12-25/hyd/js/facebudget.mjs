// One /c pass on the sharp state of sharpens.mjs: for the rays on ways to nowhere, what share each kernel turns (stp+stm, tow) against the rays.
import { readFileSync } from 'node:fs'
const here = process.env.APP ?? '/tmp/claude-1000/s/682900924797/scratchpad/hyd-wt/physics.orbitmines.com/'
const { read } = await import(here + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(here + 'physics/World.ts'), { Field } = await import(here + 'physics/Field.ts')
const t0 = read.theory(readFileSync(here + 'physics/theories/XOR+XOR.ray', 'utf8')), theory = { ...t0, rules: t0.rules.filter(r => !['/t', '/M.2'].includes(r.id)) }
const s = { theory, space: { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [9, 9, 9], ends: ['open', 'open', 'open'] }, sources: [], events: [{ tick: 0, edit: { do: 'join', from: '3,3,3', to: '-3,-3,-3' } }, { tick: 2, edit: { do: 'light', points: { where: 'x * x + y * y + z * z < 4' }, polarity: 1, charge: 1 } }, { tick: 4, edit: { do: 'light', points: { where: 'abs(sqrt(x * x + y * y + z * z) - 3) < .3' }, polarity: -1, charge: 1 } }], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' } }
const w = new World(s); w.run(6); const sp = w.space, W = sp.W
const F = new Field(new World(s)); for (const x of F.species) F.of[x.name].fill(0)
for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { const i = F.species.findIndex(x => (x.kind.polarity ?? 0) === w.of.polarity[r] && (x.kind.charge ?? 0) === w.of.charge[r] && (x.kind.bounced ?? 0) === w.of.bounced[r]); F.of[F.species[i].name][r] = 1 }
console.log('buffers', Object.keys(F.of).filter(k => /^(stp|stm|tow|much|aim|grew|pack)$/.test(k)).join(','))
const v = new World({ ...s, seed: 5 }); v.load(w.save()); v.step(); v.step()
const dead = r => sp.across[r] < 0
let n0 = 0; for (let r = 0; r < W * sp.P; r++) if (w.of.active[r] && dead(r)) n0++
F.step(); F.step()
let tp = 0, tm = 0, mu = 0; for (let r = 0; r < W * sp.P; r++) if (w.of.active[r] && dead(r)) { tp += F.of.stp?.[r] ?? NaN; tm += F.of.stm?.[r] ?? NaN; mu += F.of.much?.[r] ?? NaN }
let after = 0; for (let r = 0; r < W * sp.P; r++) after += v.of.active[r]
console.log('rays on ways to nowhere', n0, 'field turned share summed there, + ', tp.toFixed(1), ' - ', tm.toFixed(1), '| much', mu.toFixed(1), '| rays after a pass', after)
// the rays: how many rays on ways to nowhere were turned (the ray at the same point on another way appears)?
let lost = 0; for (let n = 0; n < sp.P; n++) { let a = 0, b = 0; for (let d = 0; d < W; d++) { a += w.of.active[n * W + d] }
}
