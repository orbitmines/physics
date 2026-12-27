// Frames for the film: on the RAYS, every tick from the first, the z = -1..1 slab through a bright source (ball r 2) and a dim
// held test body at (R, 0, 0): for each place, 1 where the point has no lit ray (the dark vacuum), else 0. Raw bytes per tick.
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/rot-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 28), R = +(process.env.R ?? 6), BA = process.env.BA ?? '1', T = +(process.env.T ?? 240), OUT = process.env.OUT!
const ball: string[] = []; for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) if (x * x + y * y + z * z <= 4) ball.push(`${x},${y},${z}`)
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['vacuum', 'vacuum', 'vacuum'] }, events: [], readings: { ...AS_WRITTEN, keeps: 'nothing' }, seed: 1, start: { lit: '.197869' },
  sources: [{ name: 'A', points: { at: ball }, bright: BA }, { name: 'B', points: { at: [`${R},0,0`] }, bright: '.02' }] } as any)
const { W } = w.space, lo = -Math.floor(N / 2), frames = new Uint8Array(T * N * N * 3 + N * N)
const pt = (x: number, y: number, z: number) => w.space.index(`${x},${y},${z}`)
const idx: number[] = []; for (let z = -1; z <= 1; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) idx.push(pt(lo + x, lo + y, z))
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const n = pt(lo + x, lo + y, 0); frames[T * N * N * 3 + y * N + x] = w.of.source[n] + 1 }
for (let t = 0; t < T; t++) {
  idx.forEach((n, i) => { let l = 0; for (let d = 0; d < W; d++) l += w.of.active[n * W + d]; frames[t * N * N * 3 + i] = l ? 0 : 1 })
  w.run(1)
}
writeFileSync(OUT, frames); console.log('frames', T, N)
