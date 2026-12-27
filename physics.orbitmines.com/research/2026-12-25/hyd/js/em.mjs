// The em.* theorem inputs (physics/ElectroDynamics.ts) at a smaller size, under the landing reading in LAND: rays against field.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const E = await import(join(here, 'physics/ElectroDynamics.ts')), L = process.env.LAND ?? 'merge'
const em = E.theoryOf(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8')), x = E.theoryOf(readFileSync(join(here, 'physics/theories/XOR.ray'), 'utf8'))
const out = { L, passEM: E.onePass(em, 8, 10), passX: E.onePass(x, 8, 10), steer: E.steering(em, 12, 30), keep: E.keeping(x, [.05, .2, .4], 6, 8) }
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/em_${L}.json`, JSON.stringify(out))
for (const p of out.passEM) console.log(L, 'EM', p.id, p.seen.map(s => `${s.name}: rays ${s.rays.toExponential(2)}±${s.err.toExponential(1)} field ${s.field.toExponential(2)}`).join(' | '))
console.log(L, 'steer', JSON.stringify(out.steer).slice(0, 300)); console.log(L, 'keep', JSON.stringify(out.keep).slice(0, 400))
