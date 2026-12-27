// C4: the pull between two held dim points on 'ways' 48 at fine F, field (64-bit), along x. F on B = both - B alone (A dark).
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const fine = +(process.env.FINE ?? 2), L = +(process.env.L ?? 16), b = process.env.B ?? '.01', T0 = +(process.env.T0 ?? 40), T = +(process.env.T ?? 100)
const RS = (process.env.RS ?? '3,4,5,6,8').split(',').map(Number), n = L * fine
const run = (R: number, bA: string) => { const a = -Math.floor(R * fine / 2), c = a + R * fine
  const w: any = new World({ theory, space: { geometry: 'ways', ways: 48, fine, dimension: 3, size: [n, n, n], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: process.env.LIT ?? '.115' },
    sources: [{ name: 'A', points: { at: [`${a},0,0`] }, bright: bA }, { name: 'B', points: { at: [`${c},0,0`] }, bright: b }] } as any)
  const f: any = new Field(w, true), P = () => w.of.momentum[3] + f.of.push[3] + (f.of.pushl ? f.of.pushl[3] : 0)
  f.run(T0); const p0 = P(); f.run(T); let lit = 0; for (const x of f.of.f0) lit += x; return { F: (P() - p0) / T, rho: lit / f.of.f0.length } }
for (const R of RS) { const both = run(R, b), alone = run(R, '0'); console.log(JSON.stringify({ tap: process.env.NOTAP ? 'off' : 'on', fine, L, b, R, F: both.F - alone.F, Fdark: alone.F, rho: both.rho })) }
