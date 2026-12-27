import { box, World, AS_WRITTEN, theoryOf } from './lib.ts'
const TH: any = (() => { const t: any = theoryOf('G'); return { ...t, rules: t.rules.filter((r: any) => r.id !== '/t') } })()
const w: any = new World({ ...box(4).setup, theory: TH, space: { geometry: 'EVEN24', size: [16, 8, 8], ends: ['closed', 'closed', 'closed'] }, readings: AS_WRITTEN, seed: 1 } as any)
w.run(40); const P = w.space.P, W = w.space.W
let st = 0, litSt = 0, litAll = 0; for (let n = 0; n < P; n++) { const s = w.of.into[n] < 0; if (s) st++; for (let d = 0; d < W; d++) if (w.of.active[n * W + d]) { litAll++; if (s) litSt++ } }
console.log({ standing: st / P, raysOnStanding: litSt / litAll, rho: litAll / P / W })
