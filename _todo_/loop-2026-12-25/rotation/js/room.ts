// The never-settling room round a source, shell by shell, rays or field, G as is (keeps 'nothing'): rays - room held per point
// (density, which a fold moves to its hub and a hand-back returns) and the cumulative grown (sum of grew_n, every tick); field -
// space per point (cumulative) and fresh (room made a point this tick). Snapshots at ticks SNAP.
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/rot-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const LEVEL = process.env.LEVEL ?? 'rays', N = +(process.env.N ?? 28), BA = process.env.BA ?? '1', RMAX = +(process.env.RMAX ?? 9), OUT = process.env.OUT
const SNAP = (process.env.SNAP ?? '50,100,200,300,400').split(',').map(Number), T = Math.max(...SNAP)
const ball: string[] = []; for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) if (x * x + y * y + z * z <= 4) ball.push(`${x},${y},${z}`)
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['vacuum', 'vacuum', 'vacuum'] }, events: [], readings: { ...AS_WRITTEN, keeps: 'nothing' }, seed: 1, start: { lit: '.197869' }, sources: [{ name: 'A', points: { at: ball }, bright: BA }] } as any)
const f: any = LEVEL === 'field' ? new Field(w, true) : null, run: any = f ?? w
const { P, at } = w.space, of = w.of, mid = w.space.index('0,0,0'), step = w.space.step
const shell = new Int32Array(P).fill(-1), cnt = new Float64Array(RMAX + 1)
for (let n = 0; n < P; n++) { if (of.source[n] >= 0) continue; const k = Math.round(Math.hypot(...[0, 1, 2].map(i => (at[n * 3 + i] - at[mid * 3 + i]) / step))); if (k >= 1 && k <= RMAX) { shell[n] = k; cnt[k]++ } }
const grown = new Float64Array(P), out: any = { LEVEL, N, BA, snaps: {} }
while (run.tick < T) {
  const t = run.tick; run.step()
  if (run.tick !== t) {
    if (!f) for (let n = 0; n < P; n++) grown[n] += of.grew_n[n]; else for (let n = 0; n < P; n++) grown[n] += f.of.fresh[n]
    if (SNAP.includes(run.tick)) { const room = new Float64Array(RMAX + 1), gr = new Float64Array(RMAX + 1), now = new Float64Array(RMAX + 1)
      for (let n = 0; n < P; n++) { const k = shell[n]; if (k < 0) continue; room[k] += f ? f.of.space[n] : of.density[n]; gr[k] += grown[n]; now[k] += f ? f.of.fresh[n] : of.grew_n[n] }
      out.snaps[run.tick] = { room: [...room].map((x, k) => cnt[k] ? x / cnt[k] : 0), grown: [...gr].map((x, k) => cnt[k] ? x / cnt[k] : 0), rate: [...now].map((x, k) => cnt[k] ? x / cnt[k] : 0) } }
  }
}
console.log(JSON.stringify(out)); if (OUT) writeFileSync(OUT, JSON.stringify(out))
