// the field's news front: a twin with one point's ways flipped; per tick the furthest point (max |coordinate|) whose lit differs at all.
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt6/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8')), N = 32
const mk = () => new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: [] } as any)
const wa: any = mk(), fa: any = new Field(wa, true), wb: any = mk(), fb: any = new Field(wb, true); fa.run(30); fb.run(30)
const sp = wb.space, W = sp.W; let o = -1; for (let n = 0; n < sp.P; n++) if (!sp.at[n * 3] && !sp.at[n * 3 + 1] && !sp.at[n * 3 + 2]) o = n
for (const s of fb.species) for (let d = 0; d < W; d++) fb.of[s.name][o * W + d] = s === fb.species[0] ? 1 - fb.of[s.name][o * W + d] : fb.of[s.name][o * W + d]
const row: number[] = []
for (let t = 1; t <= 10; t++) { fa.run(1); fb.run(1); let far = 0
  for (let n = 0; n < sp.P; n++) { let diff = 0; for (const s of fa.species) for (let d = 0; d < W; d++) diff += Math.abs(fa.of[s.name][n * W + d] - fb.of[s.name][n * W + d]); if (diff > 1e-12) far = Math.max(far, Math.abs(sp.at[n * 3]), Math.abs(sp.at[n * 3 + 1]), Math.abs(sp.at[n * 3 + 2])) }
  row.push(far) }
console.log(process.env.OWN ? 'own' : process.env.TAG ?? 'was', 'field front', row.join(','))
