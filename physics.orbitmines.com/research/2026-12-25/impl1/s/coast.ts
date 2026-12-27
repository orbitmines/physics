// A lone moving body in the settled vacuum (EVEN24, wrapped box N, field): momentum + push gained along its motion per tick,
// with the S hold off (sent) and on (as the presets run). Bodies: a b .04 point at p 1, a hand-mass 4000 point (b .01024) at p 80 (β .02, gravity.pass).
import { readFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts'), { MASS } = await import(W0 + '/physics/Kernel.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 16), T = +(process.env.T ?? 300)
for (const [label, src] of [
  ['b .04 point, p 1', { bright: '.04', momentum: [1, 0, 0] }],
  ['b .01024, hand mass 4000, p 80', { bright: '.01024', mass: 4000, momentum: [80, 0, 0] }],
  ['b .01024, hand mass 4000, p 0', { bright: '.01024', mass: 4000, momentum: [0, 0, 0] }],
] as const) for (const sent of [true, false]) {
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' },
    sources: [{ name: 'B', points: { at: ['0,0,0'] }, moves: true, ...src } as any] })
  const f: any = new Field(w, sent), p = () => [0, 1, 2].map(i => w.of.momentum[i] + f.of.push[i])
  const rows: string[] = []; const a = p()
  for (let t = 1; t <= T; t++) { f.run(); if (t % 50 === 0) rows.push(`t${t} ${p().map(x => x.toFixed(3)).join(',')}`) }
  const b = p()
  console.log(`${label.padEnd(32)} hold ${sent ? 'off' : 'on '}: m ${(w.of.mass[0] / MASS).toFixed(3)}, dp/dt along x ${((b[0] - a[0]) / T).toExponential(3)}, across ${(Math.hypot(b[1] - a[1], b[2] - a[2]) / T).toExponential(2)} | ${rows.join(' ')}`)
}
