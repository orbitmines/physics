// Decision 2 as the user means it (sends: 'every way but its step'): a lone dim body, mass = what it sends, a hand mass, set going at p0 in the
// settled vacuum (EVEN24, closed box N, field), hold off/on: β along x over time, against the coin (as written)
import { readFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts'), { AS_WRITTEN, MASS } = await import(W0 + '/physics/Kernel.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 16), T = +(process.env.T ?? 600), every = +(process.env.EVERY ?? 100)
for (const c of (process.env.CASES ?? '.001:4000:80;.001:4000:400;.001:4000:2000;.01:4000:80;.01:4000:400;.01:4000:2000').split(';')) { const [b, mass, p0] = c.split(':').map(Number)
  for (const sends of ['what it stands of its step', 'every way but its step']) for (const h of (process.env.HOLDS ?? 'off').split(',')) {
    const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: { ...AS_WRITTEN, sends }, seed: 1, start: { lit: '.197869' },
      sources: [{ name: 'B', points: { at: ['0,0,0'] }, moves: true, bright: String(b), mass, momentum: [p0, 0, 0] } as any] })
    const f: any = new Field(w, h === 'off'), beta = () => { const p = (w.of.momentum[0] + f.of.push[0]) * MASS, m = w.of.mass[0]; return p / Math.hypot(m, p) }
    const P = () => w.of.momentum[0] + f.of.push[0] + (f.of.pushl ? f.of.pushl[0] : 0); f.run(10); const a = P(), b0 = beta(); f.run(T); const dp = (P() - a) / T
    const out = [`β ${b0.toFixed(4)} → ${beta().toFixed(4)}, dp/dt ${dp.toExponential(3)}, over b·β ${(dp / (b * b0)).toFixed(3)}`]
    console.log(`b ${b} mass ${mass} p0 ${p0} ${sends === 'every way but its step' ? 'NO-STEP-SEND' : 'coin'} hold ${h}: ${out.join(', ')}`)
  } }
