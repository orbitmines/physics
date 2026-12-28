// how often /c's landing has two rays for one way, XOR against XOR+XOR (charged start): the share due to steering (HERE, TH, LAND)
import { readFileSync } from 'node:fs'
const here = process.env.HERE, { read } = await import(here + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(here + '/physics/World.ts')
const th = read.theory(readFileSync(here + `/physics/theories/${process.env.TH}.ray`, 'utf8')), ci = th.rules.findIndex(r => r.id === '/c')
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [12, 12, 12], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2', ...(process.env.Q ? { charge: 'sign(mod(x, 2) - .5)' } : {}) }, sources: [] })
w.run(60); let lost = 0, n = 0, ch = 0
for (let t = 0; t < 40; t++) for (let i = 0; i < th.rules.length; i++) { const a = w.count('active'); w.step(); if (i === ci) { lost += a - w.count('active'); n += a } }
if (w.of.charge) for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r] && w.of.charge[r]) ch++
console.log(process.env.TH, process.env.Q ? 'charged start' : '', 'LAND', process.env.LAND ?? 'theory', 'lost at /c a ray a tick', (lost / n).toFixed(5), 'charged rays left', ch)
