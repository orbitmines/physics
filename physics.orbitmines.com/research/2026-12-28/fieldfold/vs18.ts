// rays: W62 M1 (unfolds 'whole hub') against the default over time - does the vacuum freeze? rho, member share, mean hub size, quiet,
// held share by hop shell round an optional body (BODY=b) in the last 100 ticks
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), T = +(process.env.T ?? 300), seed = +(process.env.SEED ?? 1), BODY = process.env.BODY, UNF = process.env.UNF ?? 'root hands back'
const sources = BODY !== undefined ? [{ name: 'A', points: { at: ['0,0,0'] }, bright: BODY }] : []
const w: any = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources, events: [], readings: { ...AS_WRITTEN, unfolds: UNF }, seed, start: { lit: '.2' } } as any)
const { P, W, across } = w.space, np = w.lowered.passes.length
const hop = new Int32Array(P).fill(-1); if (BODY !== undefined) { const o = w.space.index('0,0,0'); hop[o] = 0; let fr = [o]; while (fr.length) { const nx: number[] = []; for (const n of fr) for (let d = 0; d < W; d++) { const x = across[n * W + d]; if (x < 0) continue; const y = Math.floor(x / W); if (hop[y] < 0) { hop[y] = hop[n] + 1; nx.push(y) } } fr = nx } }
const HS = Array.from({ length: 8 }, () => [0, 0]); let live = 0; for (let r = 0; r < P * W; r++) if (across[r] >= 0) live++
console.log('unfolds', UNF, 'L', L, 'seed', seed, 'body', BODY ?? '-'); console.log('t     rho     member  roots   hub     quiet')
for (let t = 0; t < T; t++) {
  const into = w.of.into; let mem = 0, roots = 0; const sz = new Int32Array(P); for (let n = 0; n < P; n++) if (into[n] >= 0) { mem++; sz[into[n]]++ } for (let n = 0; n < P; n++) if (into[n] < 0 && sz[n] > 0) roots++
  let lit = 0; for (let r = 0; r < P * W; r++) if (across[r] >= 0) lit += w.of.active[r] ? 1 : 0
  if (t >= T - 100 && BODY !== undefined) for (let n = 0; n < P; n++) if (hop[n] >= 0 && hop[n] < 8) { HS[hop[n]][0]++; HS[hop[n]][1] += into[n] >= 0 ? 1 : 0 }
  w.step(); let q = 0; for (let n = 0; n < P; n++) { let k = 0; for (let d = 0; d < W; d++) k += w.of.active[n * W + d]; q += k === 0 && !w.of.block[n] ? 1 : 0 }
  for (let i = 1; i < np; i++) w.step()
  if (t % 20 === 0 || t === T - 1) console.log(String(t).padEnd(5), (lit / live).toFixed(4), (mem / P).toFixed(4), (roots / P).toFixed(4), (roots ? 1 + mem / roots : 0).toFixed(2).padStart(6), (q / P).toFixed(5))
}
if (BODY !== undefined) console.log('held share (into >= 0) by hop, last 100:', HS.map((v, i) => v[0] ? `${i}:${(v[1] / v[0]).toFixed(4)}` : '').join(' '))
