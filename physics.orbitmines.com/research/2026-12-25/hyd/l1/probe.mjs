import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.APP
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/G.ray'), 'utf8'))
const w = new World({ theory, space: { geometry: 'EVEN24', size: [12, 12, 12], ends: ['open', 'open', 'open'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' }, sources: [] })
const s = w.space, W = s.W, n0 = s.index('0,0,0'); console.log('rules', w.rules.map(r => r.id ?? r.name ?? r), 'W', W, 'WAYS', s.WAYS, 'of keys', Object.keys(w.of).join(','))
let D = 0, bx = -9; for (let d = 0; d < W; d++) { const o = [0, 1, 2].map(j => s.offset[d * 3 + j]), c = o[0] / Math.hypot(...o); if (c > bx + 1e-9) { bx = c; D = d } }
console.log('+x way', D, [0, 1, 2].map(j => s.offset[D * 3 + j]))
w.of.active[n0 * W + D] = 1
const where = () => [...w.of.active.keys()].filter(r => w.of.active[r]).map(r => { const n = Math.floor(r / W); return `${s.key(n)}:${r % W}` })
for (let p = 0; p < 12; p++) { const name = w.rules[w.pass]; w.step(); console.log('after pass', p, JSON.stringify(name?.id ?? name?.name ?? name), where().join(' ')) }
console.log('across/opposite', s.across[n0 * W + D], s.opposite[s.across[n0 * W + D]], 'next point', s.key(Math.floor(s.across[n0 * W + D] / W)))
