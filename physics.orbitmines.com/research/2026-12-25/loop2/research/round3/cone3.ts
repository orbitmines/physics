// picture data: the flip's twin difference of lit density on the z = 0 plane, ticks 0..T, with all rules and with /2 dropped. No body.
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const t0: any = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = 32, T0 = 30, T = 10, out: any = {}
for (const drop of ['', '/2']) {
  const theory = drop ? { ...t0, rules: t0.rules.filter((q: any) => q.id !== drop) } : t0
  const mk = () => new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: [] } as any)
  const plane = (w: any, f: any) => { const sp = w.space, W = sp.W, g = new Float64Array(N * N); for (let n = 0; n < sp.P; n++) if (sp.at[n * 3 + 2] === 0) { let s = 0; for (let d = 0; d < W; d++) s += f.of.f0[n * W + d]; g[(sp.at[n * 3 + 1] + N / 2) * N + sp.at[n * 3] + N / 2] = s } return g }
  const wa: any = mk(), fa: any = new Field(wa, true), wb: any = mk(), fb: any = new Field(wb, true); fa.run(T0); fb.run(T0)
  const sp = wb.space, W = sp.W; let o = -1; for (let n = 0; n < sp.P; n++) if (!sp.at[n * 3] && !sp.at[n * 3 + 1] && !sp.at[n * 3 + 2]) o = n
  for (let d = 0; d < W; d++) fb.of.f0[o * W + d] = 1 - fb.of.f0[o * W + d]
  const frames: number[][] = []; for (let t = 0; t <= T; t++) { const a = plane(wa, fa), b = plane(wb, fb); frames.push([...b].map((v, i) => v - a[i])); fa.run(1); fb.run(1) }
  out[drop || 'all'] = frames }
writeFileSync('cone_planes.json', JSON.stringify({ N, out }))
