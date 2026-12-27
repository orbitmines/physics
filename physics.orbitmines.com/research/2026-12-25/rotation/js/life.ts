// Dark lifetime on the rays: chance a wholly dark point (no lit way, read at the start of each tick) is still wholly dark a tick later.
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/rot-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 20), T0 = 60, T = +(process.env.T ?? 200)
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['vacuum', 'vacuum', 'vacuum'] }, events: [], readings: { ...AS_WRITTEN, keeps: 'nothing' }, seed: 1, start: { lit: '.197869' }, sources: [] } as any)
const { P, W, calm } = w.space; let prev: Uint8Array | null = null, dk = 0, stay = 0, pts = 0
const runs = new Map<number, number>(), age = new Int32Array(P)
while (w.tick < T0 + T) { w.run(1); if (w.tick < T0) continue
  const now = new Uint8Array(P); for (let n = 0; n < P; n++) { if (calm[n]) continue; let l = 0; for (let d = 0; d < W; d++) l += w.of.active[n * W + d]; now[n] = l ? 0 : 1; pts++ }
  if (prev) for (let n = 0; n < P; n++) { if (calm[n]) continue; if (prev[n]) { dk++; if (now[n]) stay++ } }
  prev = now }
console.log(JSON.stringify({ RVK: process.env.RVK ?? '', darkShare: dk / pts, stayDark: stay / dk, lifetime: 1 / (1 - stay / dk) }))
