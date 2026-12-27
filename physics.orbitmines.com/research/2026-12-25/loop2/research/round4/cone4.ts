// N4(a)/(b): the flip's news along +x on the 64-bit field: the twin difference of each point's lit, at r = 1..RMAX, ticks 1..T.
// WAS=1 (probe): creation reads the lit as the tick began. Output: rows d[t][r].
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt5/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 64), T0 = +(process.env.T0 ?? 40), T = +(process.env.T ?? 40), RMAX = +(process.env.RMAX ?? 32)
const mk = () => new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: [] } as any)
const wa: any = mk(), fa: any = new Field(wa, true), wb: any = mk(), fb: any = new Field(wb, true), sp = wa.space, W = sp.W
const idx: number[] = []; for (let x = 0; x <= RMAX; x++) for (let n = 0; n < sp.P; n++) if (sp.at[n * 3] === x && !sp.at[n * 3 + 1] && !sp.at[n * 3 + 2]) idx.push(n)
const diag: number[] = []; for (let x = 0; x <= RMAX; x++) for (let n = 0; n < sp.P; n++) if (sp.at[n * 3] === x && sp.at[n * 3 + 1] === x && !sp.at[n * 3 + 2]) diag.push(n)
fa.run(T0); fb.run(T0); let lit = 0; for (const v of fa.of.f0) lit += v; const rho = lit / fa.of.f0.length
const o = idx[0]; for (let d = 0; d < W; d++) fb.of.f0[o * W + d] = 1 - fb.of.f0[o * W + d]
const lp = (f: any, n: number) => { let s = 0; for (let d = 0; d < W; d++) s += f.of.f0[n * W + d]; return s }
const D: number[][] = [], G: number[][] = []
for (let t = 1; t <= T; t++) { fa.run(1); fb.run(1); D.push(idx.map(n => lp(fb, n) - lp(fa, n))); G.push(diag.map(n => lp(fb, n) - lp(fa, n))) }
writeFileSync(`cone4_${process.env.WAS ? 'was' : 'now'}_${N}.json`, JSON.stringify({ N, rho, D, G }))
console.log('rho', rho)
