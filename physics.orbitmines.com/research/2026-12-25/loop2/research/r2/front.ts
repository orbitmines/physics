// First-difference map: twin runs, one flashed at E (every ray of E flipped); T[n] = first tick any ray of n differs, and the first tick
// the body's momentum / any fold record differs. usage: N ticks seed body(none|b) [what flips: rays|one]
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const [Ns, tk, ss, body] = process.argv.slice(2), N = +Ns, ticks = +tk, seed = +ss
const E = process.env.E ?? `${-Math.floor(N / 2) + 4},0,0`, BODY = process.env.BODY ?? '0,0,0', BR = process.env.BR ?? '.25'
const sources = body === 'none' ? [] : [{ name: 'S', points: { where: `(x-(${BODY.split(',')[0]}))*(x-(${BODY.split(',')[0]}))+(y-(${BODY.split(',')[1]}))*(y-(${BODY.split(',')[1]}))+(z-(${BODY.split(',')[2]}))*(z-(${BODY.split(',')[2]})) < ${process.env.R2 ?? '2.5'}` }, bright: BR }]
const events = (process.env.JOIN ?? '').split(';').filter(Boolean).map(j => ({ tick: 0, edit: { do: 'join', from: j.split('|')[0], to: j.split('|')[1] } }))
const mk = () => new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events, readings: AS_WRITTEN, seed, start: { lit: '.197869' }, sources } as any)
const A: any = mk(); A.run(20); const B: any = mk(); B.load(A.save())
const sp = A.space, P = sp.P, W = sp.W, e = sp.index(E)
for (let d = 0; d < W; d++) B.of.active[e * W + d] ^= 1
const T = new Int32Array(P).fill(-1), Tf = new Int32Array(P).fill(-1), Td = new Int32Array(P).fill(-1); let Tbody = -1
for (let t = 1; t <= ticks; t++) {
  A.run(1); B.run(1)
  for (let n = 0; n < P; n++) {
    if (T[n] < 0) for (let d = 0; d < W; d++) if (A.of.active[n * W + d] !== B.of.active[n * W + d]) { T[n] = t; break }
    if (Tf[n] < 0) for (let d = 0; d < W; d++) if (A.of.folds[n * W + d] !== B.of.folds[n * W + d]) { Tf[n] = t; break }
    if (Td[n] < 0 && (A.of.density[n] !== B.of.density[n] || A.of.into[n] !== B.of.into[n])) Td[n] = t
  }
  if (Tbody < 0 && A.S && (A.of.momentum[0] !== B.of.momentum[0] || A.of.momentum[1] !== B.of.momentum[1] || A.of.momentum[2] !== B.of.momentum[2])) Tbody = t
}
writeFileSync(`front_${N}_${body}_${seed}${process.env.TAG ?? ""}.json`, JSON.stringify({ N, E, BODY, body, at: Array.from(sp.at), T: Array.from(T), Tf: Array.from(Tf), Td: Array.from(Td), Tbody }))
console.log('done', Tbody)
