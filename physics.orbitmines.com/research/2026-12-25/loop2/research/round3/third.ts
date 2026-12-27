// R5(a): third law on the committed tree, field. F on each = both shining - that body with the other dark. Along x.
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wtA/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts'), { MASS } = await import(W0 + '/physics/Kernel.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 28), T0 = +(process.env.T0 ?? 40), T = +(process.env.T ?? 100), sent = (process.env.HOLD ?? 'off') === 'off'
const P = (w: any, f: any, k: number) => w.of.momentum[k * 3] + f.of.push[k * 3] + (f.of.pushl ? f.of.pushl[k * 3] : 0)
const cache = new Map<string, number[]>()
function run(bA: number, bB: number, R: number) { const key = `${bA},${bB},${R}`; if (!cache.has(key)) cache.set(key, run0(bA, bB, R)); return cache.get(key)! }
function run0(bA: number, bB: number, R: number) {
  const a = -Math.floor(R / 2), b = a + R
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: process.env.READ === 'A' ? { ...AS_WRITTEN, carried: 'is pushed by what it sends' } : AS_WRITTEN, seed: 1, start: { lit: '.197869' },
    sources: [{ name: 'A', points: { at: [`${a},0,0`] }, bright: String(bA) }, { name: 'B', points: { at: [`${b},0,0`] }, bright: String(bB) }] } as any)
  const f: any = new Field(w, sent); f.run(T0); const p0 = [P(w, f, 0), P(w, f, 1)]; f.run(T); const p1 = [P(w, f, 0), P(w, f, 1)]
  return [(p1[0] - p0[0]) / T, (p1[1] - p0[1]) / T]
}
for (const bB of (process.env.BB ?? '.001,.004').split(',').map(Number)) for (const ratio of (process.env.RATIOS ?? '1,3,10').split(',').map(Number)) for (const R of (process.env.RS ?? '6,8,12').split(',').map(Number)) {
  const bA = bB * ratio, both = run(bA, bB, R), Aal = run(bA, 0, R), Bal = run(0, bB, R)
  const FA = both[0] - Aal[0], FB = both[1] - Bal[1]
  console.log(JSON.stringify({ read: process.env.READ ?? 'c0', hold: sent ? 'off' : 'on', bA, bB, R, FA, FB, sum: FA + FB, imb: (FA + FB) / Math.abs(FA), darkA: Bal[0], darkB: Aal[1] }))
}
