// A lone moving body in the settled vacuum (EVEN24, wrapped box N, field): momentum + push gained along its motion per tick, hold off
// (sent) and on. Bodies set by CASES="b:mass:p;..." (mass 0 = no hand mass).
import { readFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 16), T = +(process.env.T ?? 300), holds = (process.env.HOLDS ?? 'off,on').split(',')
for (const c of (process.env.CASES ?? '.001:4000:80;.01024:4000:80').split(';')) { const [b, mass, p] = c.split(':').map(Number)
  for (const h of holds) { const sent = h === 'off'
    const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' },
      sources: [{ name: 'B', points: { at: ['0,0,0'] }, moves: true, bright: String(b), ...(mass ? { mass } : {}), momentum: [p, 0, 0] } as any] })
    const f: any = new Field(w, sent), P = () => [0, 1, 2].map(i => w.of.momentum[i] + f.of.push[i] + (f.of.pushl ? f.of.pushl[i] : 0)), a = P()
    f.run(T); const z = P()
    console.log(`b ${b} mass ${mass || 'sent'} p ${p} hold ${h}: dp/dt along x ${((z[0] - a[0]) / T).toExponential(3)}`)
  } }
