// rays: hub geometry by role (pair-level inner degree, members adjacent to a standing point, hub size), and the fold's ends
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', `${process.env.TH ?? 'G'}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 50)
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } })
const { P, W, across } = w.space; w.run(SET); const np = w.lowered.passes.length
const nbrs = Array.from({ length: P }, (_, n) => [...new Set(Array.from({ length: W }, (_, d) => across[n * W + d]).filter(o => o >= 0).map(o => Math.floor(o / W)))])
const c: Record<string, [number, number]> = {}; const add = (k: string, x: number) => { const v = c[k] ??= [0, 0]; v[0] += x; v[1]++ }
for (let t = 0; t < T; t++) {
  const into = w.of.into, root = (m: number) => into[m] < 0 ? m : into[m], sz = new Int32Array(P); for (let n = 0; n < P; n++) sz[root(n)]++
  for (let n = 0; n < P; n++) { const role = into[n] >= 0 ? 'member' : sz[n] > 1 ? 'root' : 'single'; let inner = 0, toRoot = 0, adjMem = 0
    for (const x of nbrs[n]) { if (root(x) === root(n)) { inner++; if (into[n] >= 0 && x === into[n]) toRoot++; if (into[n] < 0 && into[x] === n) adjMem++ } }
    add(`inner pairs | ${role}`, inner); if (role === 'member') add('member adjacent to its root', toRoot); if (role !== 'member') add('members adjacent | standing', adjMem); if (role === 'root') add('members adjacent | root', adjMem)
    if (role === 'root') add('hub size | root', sz[n]) }
  const cnt = () => { let a = 0; for (let r = 0; r < P * W; r++) a += w.of.active[r]; return a / P }
  const a0 = cnt(); w.step(); const a1 = cnt(); for (let i = 1; i < np; i++) w.step(); const a2 = cnt(); add('rays/pt', a0); add('annihilated/pt (E)', a0 - a1); add('created/pt (P)', a2 - a1)
}
for (const k of Object.keys(c).sort()) console.log(k.padEnd(34), (c[k][0] / c[k][1]).toFixed(4), 'n', c[k][1])
