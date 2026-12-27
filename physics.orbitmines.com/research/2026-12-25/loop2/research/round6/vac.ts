// N4(b): the vacuum under the WAS probe from an ordinary start: lit fraction and folds over ticks, rays and field.
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wt6/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 24), T = +(process.env.T ?? 600), lit0 = process.env.LIT ?? '.197869', level = process.argv[2] ?? 'field'
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: +(process.env.SEED ?? 1), start: { lit: lit0 }, sources: [] } as any)
const f: any = level === 'field' ? new Field(w, true) : undefined, sp = w.space, W = sp.W, P = sp.P
const out: number[][] = []
for (let t = 0; t <= T; t++) {
  if (t % 5 === 0) { let lit = 0, half = 0
    if (f) { for (const v of f.of.f0) lit += v } else { for (let r = 0; r < P * W; r++) if (w.of.active[r]) { lit++; const n = Math.floor(r / W); if ((sp.at[n * 3] + sp.at[n * 3 + 1] + sp.at[n * 3 + 2]) % 2 === 0) half++ } }
    out.push([t, lit / (P * W), f ? 0 : half / Math.max(1, lit)]) }
  if (f) f.run(1); else w.run(1) }
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/r7/vac_${process.env.TAG ?? 'x'}_${level}_${lit0}_${process.env.SEED ?? 1}.json`, JSON.stringify(out))
console.log(level, process.env.WAS ? 'was' : 'now', lit0, 'lit at', out.filter((_, i) => i % 20 === 0).map(r => r[0] + ':' + r[1].toFixed(3) + (f ? '' : '/' + r[2].toFixed(2))).join(' '))
