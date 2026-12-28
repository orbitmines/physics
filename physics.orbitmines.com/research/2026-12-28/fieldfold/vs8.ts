// rays: at each fold, the folded pair's adjacent members and how many of them touch the other end; and the geometric baseline
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', 'G.ray'), 'utf8'))
const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [10, 10, 10], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' } })
const { P, W, across } = w.space; w.run(200); const np = w.lowered.passes.length
const nb = Array.from({ length: P }, (_, n) => { const m = new Map<number, number>(); for (let d = 0; d < W; d++) { const o = across[n * W + d]; if (o >= 0) { const y = Math.floor(o / W); m.set(y, (m.get(y) ?? 0) + 1) } } return m })
// baseline: adjacent pair n-m, every neighbour x of n (x != m): edges x-m
let bs = 0, bn = 0; for (const [m, k] of nb[0]) for (const [x] of nb[0]) if (x !== m) { bs += nb[x].get(m) ?? 0; bn++ }
console.log('geometric: edges x-m per neighbour x of n (n-m adjacent)', (bs / bn).toFixed(4))
let ft = 0, fn = 0, at_ = 0, an_ = 0, adj = 0, touch = 0, folds = 0, pairEdges = 0, parallelPair = 0, adjAll = 0, touchAll = 0, pairs = 0
for (let t = 0; t < 100; t++) {
  const into0 = Int32Array.from(w.of.into); w.step(); const intoE = w.of.into
  for (let v = 0; v < P; v++) if (into0[v] < 0 && intoE[v] >= 0) { const u = intoE[v]; folds++; pairEdges += nb[v].get(u) ?? 0
    for (const [a, b] of [[u, v], [v, u]]) for (const [x] of nb[a]) if (x !== b && into0[x] === a) { adj++; touch += nb[x].get(b) ?? 0; if (nb[x].has(b)) ft++; else fn++ } }
  // all standing adjacent pairs (not folding): the same counts
  for (let n = 0; n < P; n++) if (into0[n] < 0) for (const [m] of nb[n]) if (m > n && into0[m] < 0 && (into0[n] < 0 ? n : 0) !== m) { pairs++; for (const [a, b] of [[n, m], [m, n]]) for (const [x] of nb[a]) if (x !== b && into0[x] === a) { adjAll++; touchAll += nb[x].get(b) ?? 0; if (nb[x].has(b)) at_++; else an_++ } }
  for (let i = 1; i < np; i++) w.step()
}
console.log('folds', folds, 'edges in the fold pair', (pairEdges / folds).toFixed(3), 'adjacent members per fold', (adj / folds).toFixed(3), 'edges to the other end per adjacent member', (touch / adj).toFixed(4))
console.log('all standing adjacent pairs: adjacent members per pair', (adjAll / pairs).toFixed(3), 'edges to the other end per adjacent member', (touchAll / adjAll).toFixed(4))
console.log('per fold: adjacent members touching the other end', (ft / folds).toFixed(3), 'not touching', (fn / folds).toFixed(3), '| per standing pair: touching', (at_ / pairs).toFixed(3), 'not', (an_ / pairs).toFixed(3))
