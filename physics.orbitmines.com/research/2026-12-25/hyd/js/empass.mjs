// em.pass for /c (and every rule): one pass, rays (24 seeds) against the field, as ElectroDynamics.ts onePass
import { readFileSync } from 'node:fs'
const APP = process.env.APP
const { onePass, theoryOf } = await import(APP + 'physics/ElectroDynamics.ts')
const th = theoryOf(readFileSync(process.env.THEORY ?? APP + 'physics/theories/XOR+XOR.ray', 'utf8'))
const t0 = Date.now(), out = onePass(th, +(process.env.SEEDS ?? 24))
for (const p of out) console.log(p.id.padEnd(5), p.seen.map(s => `${s.name.replace(/\\/g,'')}: rays ${s.rays.toExponential(3)} ±${s.err.toExponential(1)} field ${s.field.toExponential(3)} (${((s.field - s.rays) / Math.max(1e-12, s.err)).toFixed(1)}σ)`).join(' | '))
console.log('seconds', ((Date.now() - t0) / 1000).toFixed(0))
