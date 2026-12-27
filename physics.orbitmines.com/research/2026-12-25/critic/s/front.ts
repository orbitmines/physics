// node front.ts N: field level; a source switched on at t=0 vs none: first tick each point's rays differ, by direction
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/critic-wt/physics.orbitmines.com'
const { read } = await import(E + '/ray/Program.ts'); const { AS_WRITTEN, World } = await import(E + '/physics/World.ts'); const { Field } = await import(E + '/physics/Field.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/G.ray`, 'utf8'))
const N = +process.argv[2]
const mk = (b: string) => { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: b }], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } }); return { w, f: new Field(w, true) as any } }
const A = mk('.2'), O = mk('0'), sp = A.w.space, W = sp.W
const first = new Int32Array(sp.P).fill(-1)
for (let t = 1; t <= N; t++) { A.f.run(1); O.f.run(1)
  for (let p = 0; p < sp.P; p++) { if (first[p] >= 0) continue; let d = 0; for (const s of A.f.species) for (let k = 0; k < W; k++) d += Math.abs(A.f.of[s.name][p * W + k] - O.f.of[s.name][p * W + k]); if (d > 1e-12) first[p] = t } }
const dirs: Record<string, number[]> = { x: [1, 0, 0], xy: [1, 1, 0], xyz: [1, 1, 1] }
for (const [nm, u] of Object.entries(dirs)) { const row: string[] = []
  for (let k = 1; k * Math.max(...u) <= N / 2 - 1; k++) { const key = u.map(c => c * k).join(','), p = sp.index(key); if (p < 0) continue; const r = Math.hypot(...u) * k; row.push(`r=${r.toFixed(2)}:t=${first[p]}(v=${(r / first[p]).toFixed(3)})`) }
  console.log(nm, row.join(' ')) }
