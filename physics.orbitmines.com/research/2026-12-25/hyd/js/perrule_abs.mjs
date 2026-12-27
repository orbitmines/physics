// Where a lit + ball loses its polarity: net + and total rays in the ball after every rule pass, lit vs unlit twin.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const holds = process.argv[2] ?? 'one', frac = process.argv[3]
const space = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [+(process.env.NB ?? 13), +(process.env.NB ?? 13), +(process.env.NB ?? 13)], ends: ['open', 'open', 'open'] }
const w0 = new World({ theory, space, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [] }), s0 = w0.space
const far = [...Array(s0.P).keys()].sort((a, c) => Math.hypot(...s0.at.slice(c * 3, c * 3 + 3)) - Math.hypot(...s0.at.slice(a * 3, a * 3 + 3)))
const ev = (lit) => [{ tick: 0, edit: { do: 'join', from: s0.key(far[0]), to: s0.key(far[1]) } }, ...(lit ? [{ tick: +(process.env.T0 ?? 20), edit: { do: 'light', points: { where: 'r < 1.55' }, polarity: 1, charge: 0, ...(frac ? { ways: `i - ${frac} * floor(i / ${frac}) == 0` } : {}) } }] : [])]
const mk = (lit) => { const w = new World({ theory, space, events: ev(lit), readings: { ...AS_WRITTEN, carried: 'goes along', holds }, seed: 1, start: { lit: '.2' }, sources: [] }); return { w, f: new Field(w) } }
const A = mk(true), O = mk(false), s = A.w.space, W = s.W, names = A.f.species.map(x => x.name), pol = A.f.species.map(x => x.kind.polarity ?? 0)
const ball = [...Array(s.P).keys()].filter(q => Math.hypot(s.at[q * 3], s.at[q * 3 + 1], s.at[q * 3 + 2]) < 99)
const m = (f) => { let net = 0, tot = 0; for (const q of ball) for (let e = 0; e < W; e++) for (let i = 0; i < names.length; i++) { const v = f.of[names[i]][q * W + e]; tot += v; net += v * pol[i] } return [net, tot] }
const rules = theory.rules.map(r => r.id ?? r.name)
A.f.run(+(process.env.T0 ?? 20)); O.f.run(+(process.env.T0 ?? 20))
for (let t = +(process.env.T0 ?? 20); t < +(process.env.T0 ?? 20) + 2; t++) for (let p = 0; p < rules.length; p++) { A.f.step(); O.f.step(); const [a, b] = m(A.f), [c, d] = m(O.f); console.log(`t${t} ${String(rules[p]).padEnd(5)} lit: net ${a.toFixed(1)} rays ${b.toFixed(1)}   unlit: net ${c.toFixed(1)} rays ${d.toFixed(1)}`) }
