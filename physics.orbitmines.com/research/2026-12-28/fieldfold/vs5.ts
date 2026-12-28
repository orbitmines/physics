// rays: hand-backs split by cause, a merge's new inner edges split by type, and the hub statistics the field's proxies stand for
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', 'G.ray'), 'utf8'))
const L = +(process.env.L ?? 10), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 100), SEEDS = +(process.env.SEEDS ?? 3)
const res: Record<string, number[]> = {}
for (let seed = 1; seed <= SEEDS; seed++) {
  const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed, start: { lit: '.2' } })
  const { P, W, across } = w.space; w.run(SET); const np = w.lowered.passes.length
  const acc: Record<string, number> = {}; const add = (k: string, v = 1) => { acc[k] = (acc[k] ?? 0) + v }
  for (let t = 0; t < T; t++) {
    const into0 = Int32Array.from(w.of.into), r0 = (m: number) => into0[m] < 0 ? m : into0[m]
    w.step() // E
    const intoE = Int32Array.from(w.of.into), rE = (m: number) => intoE[m] < 0 ? m : intoE[m], A = Uint8Array.from(w.of.active as any)
    // folds: new inner edges by type
    for (let r = 0; r < P * W; r++) { const o = across[r]; if (o <= r) continue; const a = Math.floor(r / W), b = Math.floor(o / W)
      if (r0(a) !== r0(b) && rE(a) === rE(b)) { const sa = into0[a] < 0, sb = into0[b] < 0; add(sa && sb ? 'new:root-root' : sa || sb ? 'new:one-hop' : 'new:mem-mem') } }
    let merges = 0; for (let n = 0; n < P; n++) if (into0[n] < 0 && intoE[n] >= 0) merges++; add('folds', merges)
    // the merging hubs' sizes
    const sz0 = new Int32Array(P); for (let n = 0; n < P; n++) sz0[r0(n)]++
    for (let n = 0; n < P; n++) if (into0[n] < 0 && intoE[n] >= 0) { add('fold:sizeB', sz0[n]); add('fold:sizeA', sz0[intoE[n]]) }
    // hub state after E
    const sz = new Int32Array(P), hk = new Int32Array(P), k = new Int32Array(P); for (let n = 0; n < P; n++) { sz[rE(n)]++; for (let d = 0; d < W; d++) k[n] += A[n * W + d]; hk[rE(n)] += k[n] }
    const made0 = Float64Array.from(w.of.made as any)
    for (let i = 1; i < np; i++) w.step() // P (and S)
    const intoP = w.of.into, rP = (m: number) => intoP[m] < 0 ? m : intoP[m]
    const mk = (n: number) => w.of.made[n] > made0[n]
    let mem = 0; for (let n = 0; n < P; n++) if (intoE[n] >= 0) { mem++; add('member-size', sz[rE(n)]) }
    add('members', mem)
    let hubs = 0, hq = 0, rootq = 0; for (let n = 0; n < P; n++) if (intoE[n] < 0 && sz[n] > 1) { hubs++; if (mk(n) && hk[n] === 0) hq++; else if (mk(n)) rootq++ }
    add('hubs', hubs); add('hub-quiet', hq); add('root-alone-quiet', rootq)
    for (let n = 0; n < P; n++) { if (intoE[n] < 0 || intoP[n] >= 0) { if (intoE[n] >= 0 && mk(n)) add('member-made-not-back'); continue }
      const h = intoE[n]; const cause = mk(n) ? 'member-alone' : hk[h] === 0 && mk(h) ? 'hub-quiet' : mk(h) ? 'root-alone' : 'other'
      add(`back:${cause}`); if (sz[h] === 2) add(`back:${cause}:dissolve`)
      let lost = 0; for (let d = 0; d < W; d++) { const o = across[n * W + d]; if (o >= 0 && rE(Math.floor(o / W)) === h) lost++ } add(`lost:${cause}`, lost) }
    // inner edges lost by P overall
    let li = 0, ni = 0; for (let r = 0; r < P * W; r++) { const o = across[r]; if (o <= r) continue; const a = Math.floor(r / W), b = Math.floor(o / W); if (rE(a) === rE(b)) { ni++; if (rP(a) !== rP(b)) li++ } }
    add('lost:all', li); add('inner', ni)
    let lit = 0, live = 0; for (let r = 0; r < P * W; r++) if (across[r] >= 0) { live++; lit += w.of.active[r] } add('rho', lit / live * P)
  }
  for (const kk in acc) (res[kk] ??= []).push(acc[kk] / T / P)
}
const ms = (xs: number[]) => { const m = xs.reduce((a, x) => a + x, 0) / xs.length; return [m, xs.length > 1 ? Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1) / xs.length) : 0] }
console.log(`rays L ${L} settle ${SET} read ${T} seeds ${SEEDS} (per point a tick)`)
for (const kk of Object.keys(res).sort()) { const [m, s] = ms(res[kk]); console.log(kk.padEnd(28), m.toFixed(5), '±', s.toFixed(5)) }
