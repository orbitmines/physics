// Decision 2: does creation keep the heading? Σ of every lit ray's heading, per pass, in an empty wrapped box (rays).
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wt6/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(process.env.TF ?? (W0 + '/physics/theories/G.ray'), 'utf8')), N = +(process.env.N ?? 12), T = +(process.env.T ?? 40)
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: process.env.SRC ? [{ name: 'S', points: { at: ['0,0,0'] }, bright: process.env.SRC }] : [] } as any)
const sp = w.space, W = sp.W, ids = w.rules.map((r: any) => r.id), H = () => { const h = [0, 0, 0]; for (let r = 0; r < sp.P * W; r++) if (w.of.active[r]) for (let j = 0; j < 3; j++) h[j] += sp.offset[(r % W) * 3 + j]; return h }
const d: Record<string, number> = {}, dr: Record<string, number[]> = {}, dm: Record<string, number[]> = {}; let lit = 0
while (w.tick < T) { const id = ids[w.pass], a = H(), ma = [0, 1, 2].map(j => w.of.momentum[j]); w.step(); const b = H(), mb = [0, 1, 2].map(j => w.of.momentum[j]); d[id] = (d[id] ?? 0) + Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]) + Math.abs(b[2] - a[2])
  dr[id] ??= [0, 0, 0]; dm[id] ??= [0, 0, 0]; for (let j = 0; j < 3; j++) { dr[id][j] += b[j] - a[j]; dm[id][j] += mb[j] - ma[j] } }
if (process.env.SRC) console.log('rays Δheading by pass', JSON.stringify(dr), 'body Δp by pass', JSON.stringify(dm))
for (let r = 0; r < sp.P * W; r++) lit += w.of.active[r]
console.log(process.env.TAG ?? '', 'Σ|Δheading| per pass over', T, 'ticks:', JSON.stringify(d), 'lit', (lit / sp.P / W).toFixed(4))
