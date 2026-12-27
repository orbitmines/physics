// dynamics.selfpush made concrete: a body going at β along x, held by nothing, in the settled vacuum (field, every rule): dp_x/dt over
// windows, a = (dp/dt)/mass in steps/tick². Neighbours (held) optional: NB = "R" one at (0,R,0); RING = "R:k" k bodies round x in the
// yz plane at R; BG = fraction of points with a dim held body (b BB). READ=A: the body is pushed by what it sends.
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed', { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const readings = process.env.READ === 'A' ? { ...AS_WRITTEN, carried: 'is pushed by what it sends' } : AS_WRITTEN
const N = +(process.env.N ?? 24), b = process.env.B ?? '.01', beta = +(process.env.BETA ?? .1), T = +(process.env.T ?? 150), DT = +(process.env.DT ?? 25), PTS = process.env.PTS ?? 'at', LV = process.env.LV ?? 'field', SEEDS = +(process.env.SEEDS ?? 1)
const q = beta / Math.sqrt(1 - beta * beta)
const others: any[] = []
if (process.env.NBX) others.push({ name: 'X', points: { at: [`${process.env.NBX},0,0`] }, bright: process.env.NBB ?? b })
if (process.env.NB) others.push({ name: 'N', points: { at: [`0,${process.env.NB},0`] }, bright: process.env.NBB ?? b })
if (process.env.RING) { const [R, k] = process.env.RING.split(':').map(Number); for (let i = 0; i < k; i++) { const a = 2 * Math.PI * i / k; others.push({ name: 'R' + i, points: { at: [`0,${Math.round(R * Math.cos(a))},${Math.round(R * Math.sin(a))}`] }, bright: process.env.NBB ?? b }) } }
if (process.env.BG) others.push({ name: 'BG', points: { where: `mod(x * 7 + y * 13 + z * 29 + 1000, 100) < ${+process.env.BG * 100} & x * x + y * y + z * z > 9` }, bright: process.env.BB ?? '.01' })
const npts = +(process.env.NPTS ?? 1), mass0 = +(process.env.MASS ?? 2000) * npts
const body = { name: 'A', points: PTS === 'at' ? { at: ['0,0,0'] } : { where: PTS }, bright: b, moves: true, mass: mass0, momentum: [Math.round(q * mass0), 0, 0] as number[] }
const res: number[][] = []
for (let sd = 1; sd <= SEEDS; sd++) {
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings, seed: sd, start: { lit: '.197869' }, sources: [body, ...others] } as any)
  const m = 1; const x0 = () => w.of.body_x ? w.of.body_x[0] : 0
  const f: any = LV === 'field' ? new Field(w, true) : null, P = () => w.of.momentum[0] + (f ? f.of.push[0] + (f.of.pushl ? f.of.pushl[0] : 0) : 0), PY = () => w.of.momentum[1] + (f ? f.of.push[1] + (f.of.pushl ? f.of.pushl[1] : 0) : 0)
  const out: number[] = []; let p0 = P(), y0 = PY()
  for (let t = 0; t < T; t += DT) { if (f) f.run(DT); else w.run(DT); const p1 = P(), y1 = PY(); out.push((p1 - p0) / DT / m, (y1 - y0) / DT / m); p0 = p1; y0 = y1 }
  res.push(out)
}
const mean = res[0].map((_, i) => res.reduce((a, r) => a + r[i], 0) / res.length)
console.error('mass', res.length, 'p0'); console.log(JSON.stringify({ read: process.env.READ ?? 'c0', LV, N, b: +b, beta, PTS, NB: process.env.NB, RING: process.env.RING, BG: process.env.BG, ax: mean.filter((_, i) => i % 2 === 0), ay: mean.filter((_, i) => i % 2 === 1) }))
