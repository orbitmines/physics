// A1 reframed (scratch, no new rule): a clock whose motion is its own rays'. G on the rays (engine APP, env TREAD), EVEN24 closed box L.
// After SETTLE ticks, every point within RP of C lights one dark way, drawn with weight exp(KAPPA u_x), and tags it (a passive marker).
// Tags follow their ray through /c and pass on at /t to the way newly lit there nearest their heading (reading b); a dark slot kills them.
// Read per tick: alive N, Σu over tags (β_h = |Σu|/N), the tags' centroid, trades (turns) and deaths this tick. A held dim source at
// the origin if SRC is set; the packet then sits at (PC, 0, 0) for each PC in PCS, all from one settled state per seed.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.APP
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/G.ray'), 'utf8'))
const L = +(process.env.L ?? 32), RP = +(process.env.RP ?? 3), KAPPAS = (process.env.KAPPAS ?? '0').split(',').map(Number), PCS = (process.env.PCS ?? '0').split(',').map(Number), SETTLE = +(process.env.SETTLE ?? 100), T = +(process.env.T ?? 12), SEEDS = +(process.env.SEEDS ?? 8), S0 = +(process.env.S0 ?? 1)
const SRC = process.env.SRC ? +process.env.SRC : null
const runs = Object.fromEntries(KAPPAS.flatMap(k => PCS.map(c => [`${k}@${c}`, []])))
for (let seed = S0; seed < S0 + SEEDS; seed++) {
  const w = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: Array(3).fill(process.env.ENDS ?? 'closed') }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' },
    sources: SRC !== null ? [{ name: 'S', points: { at: ['0,0,0'] }, bright: process.env.SB ?? '.05' }] : [] })
  const s = w.space, W = s.W, un = [...Array(W).keys()].map(d => { const o = [0, 1, 2].map(j => s.offset[d * 3 + j]), l = Math.hypot(...o) || 1; return o.map(c => c / l) })
  if (SRC !== null && seed === S0) { const n = s.index('0,0,0'); console.error('source at', [0, 1, 2].map(j => s.at[n * 3 + j])) }
  w.run(SETTLE)
  const saved = w.save()
  for (const KAPPA of KAPPAS) for (const PC of PCS) { w.load(saved)
  let h = ((seed * 2654435761) ^ Math.imul(KAPPA * 1000 + PC * 7 + 7, 0x9e3779b1)) >>> 0; const rnd = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296 }
  const pts = [...Array(s.P).keys()].filter(n => Math.hypot(s.at[n * 3] - PC, s.at[n * 3 + 1], s.at[n * 3 + 2]) <= RP + 1e-9)
  let tags = []
  for (const n of pts) for (let tp = 0; tp < +(process.env.TPP ?? 1); tp++) { const ds = [...Array(W).keys()].filter(d => !w.of.active[n * W + d]); if (!ds.length) continue; const wt = ds.map(d => Math.exp(KAPPA * un[d][0])), tot = wt.reduce((a, b) => a + b, 0); let x = rnd() * tot, k = 0; while (x > wt[k] && k < ds.length - 1) { x -= wt[k]; k++ } const r = n * W + ds[k]; w.of.active[r] = 1; tags.push(r) }
  const before = new Int32Array(w.of.active.length), rows = [], took = w.of.took
  const snap = (tr, dead) => { let sx = 0, sy = 0, sz = 0, cx = 0, cy = 0, cz = 0; for (const r of tags) { const d = r % W, n = Math.floor(r / W); sx += un[d][0]; sy += un[d][1]; sz += un[d][2]; cx += s.at[n * 3]; cy += s.at[n * 3 + 1]; cz += s.at[n * 3 + 2] } const N = tags.length; rows.push([N, sx, sy, sz, cx / N, cy / N, cz / N, tr, dead]) }
  snap(0, 0)
  const next = r => { const a = s.across[r]; return a < 0 ? -1 : Math.floor(a / W) * W + (r % W) }
  for (let t = 0; t < T; t++) { let offw = 0, tr = 0, dead = 0, unw = [], tri = 0, tre = 0, di = 0, de = 0
    for (let p = 0; p < w.rules.length; p++) { const rule = w.rules[w.pass], id = rule.id ?? rule.name; if (id === '/t') took.fill(0); before.set(w.of.active); w.step(); const act = w.of.active, moved = new Map(), movedAt = new Map(), refill = new Set(); if (id === '/t') { for (let q = 0; q < act.length; q++) if (took[q] > 0) { if (act[q]) { const o = took[q] - 1; moved.set(o, q); refill.add(q); const n = Math.floor(o / W); if (!movedAt.has(n)) movedAt.set(n, []); movedAt.get(n).push(o) } } took.fill(0) } const keep = [], tagset = new Set(tags), diedAt = new Map(), Vc = new Map()
      const vac = n => { if (!Vc.has(n)) { const v = []; for (let e = 0; e < W; e++) { const q = n * W + e; if (before[q] && !act[q]) v.push(q) } Vc.set(n, v) } return Vc.get(n) }
      const died = [], die = r => { died.push(r); dead++ }
      for (const r of tags) {
        if (id === '/c') { const q = next(r); if (q >= 0 && act[q]) keep.push(q); else die(r); continue }
        if (act[r] && (id !== '/t' || (!refill.has(r) && !moved.has(r)))) { keep.push(r); continue }
        if (id === '/t') { const q = moved.get(r); if (q !== undefined && act[q]) { keep.push(q); tr++; if ((q % W) !== (r % W)) offw++
            const n = Math.floor(r / W), ms = movedAt.get(n) ?? []; let k = 0, o = 0; for (const x of ms) if (x !== r) { o++; if (tagset.has(x)) k++ } const fi = o ? k / o : 0; tri += fi; tre += 1 - fi; continue } }
        die(r) }
      { const pts = new Set(died.map(r => Math.floor(r / W))); for (const r of died) { const n = Math.floor(r / W), a = s.across[r], m = a >= 0 ? Math.floor(a / W) : -1; let other = 0; for (const x of died) if (x !== r && Math.floor(x / W) === n) other = 1; if (id === '/1' ? (m >= 0 && pts.has(m)) : other) di++; else de++ } }
      tags = keep }
    snap(tr, dead); rows.at(-1).push(tri, tre, di, de, offw) }
  // unwrap the centroid is not needed for T << L / 2
  runs[`${KAPPA}@${PC}`].push(rows); console.error(`seed ${seed} kappa ${KAPPA} at ${PC}: N ${rows[0][0]} -> ${rows.at(-1)[0]}, beta_h0 ${(Math.hypot(rows[0][1], rows[0][2], rows[0][3]) / rows[0][0]).toFixed(3)}`) }
}
console.log(JSON.stringify({ TREAD: process.env.TREAD ?? 'R0', L, RP, KAPPAS, PCS, SETTLE, T, SRC, runs }))
