// L1 (critic round 10, scratch, no new rule): tagged light trains on the rays past a held dim source. G, EVEN24, open box [X, Y, Z].
// Source (bright SB) at the origin, held SETTLE ticks. Trains: the +x way of the point (X0, y, 0), y in YS, lit at the start of every tick.
// Each ray so lit gets a tag (a passive marker; coins untouched). The tag follows its ray through /c (same way, next point). If its
// slot goes dark at any other pass, the tag dies there; at /t two readings run side by side: (a) it dies, (b) it passes to the way at
// the same point that /t newly lit, nearest its own heading. Read at the plane x = XP: survival, exit hop (u_y, u_z), exit y, z, transit
// time, trades. A twin with no source, the same seed, gives the baseline.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { here, DATA, READ } from './engine.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/G.ray'), 'utf8'))
const [X, Y, Z] = (process.env.BOX ?? '48,40,32').split(',').map(Number), X0 = +(process.env.X0 ?? -8), XP = +(process.env.XP ?? 8)
const YS = (process.env.YS ?? '-8,-6,-4,-3,3,4,6,8').split(',').map(Number), SETTLE = +(process.env.SETTLE ?? 150), T = +(process.env.T ?? 200), SEED = +(process.env.SEED ?? 1)
const SB = process.env.SB ?? '.05'
const mk = src => new World({ theory, space: { geometry: 'EVEN24', size: [X, Y, Z], ends: ['open', 'open', 'open'] }, events: [], readings: READ, seed: SEED, start: { lit: '.197869' },
  sources: src ? [{ name: 'S', points: { at: ['0,0,0'] }, bright: SB }] : [] })
const worlds = { src: mk(true), none: mk(false) }, s = worlds.src.space, W = s.W
const si = s.index('0,0,0'); if (si < 0 || Math.hypot(s.at[si * 3], s.at[si * 3 + 1], s.at[si * 3 + 2]) > 1e-9) throw new Error('source not on grid')
const un = [...Array(W).keys()].map(d => { const o = [0, 1, 2].map(j => s.offset[d * 3 + j]), l = Math.hypot(...o) || 1; return o.map(c => c / l) })
let D = 0, bx = -9; for (let d = 0; d < W; d++) if (un[d][0] > bx + 1e-9) { bx = un[d][0]; D = d }
const RING = process.env.RING ? +process.env.RING : null
const starts = RING !== null ? [...Array(s.P).keys()].filter(n => Math.abs(s.at[n * 3] - X0) < 1e-9 && Math.abs(Math.hypot(s.at[n * 3 + 1], s.at[n * 3 + 2]) - RING) < .5)
  : YS.map(y => { const n = s.index(`${X0},${y},0`); if (n < 0) throw new Error(`train at y ${y} not on grid`); return n })
const st = starts.map(n => [s.at[n * 3 + 1], s.at[n * 3 + 2]]); console.error('trains', starts.length, 'at', JSON.stringify(st.map(v => v.map(c => +c.toFixed(2)))))
const PLANES = (process.env.PLANES ?? '0,4,8').split(',').map(Number)
console.error(`box ${X},${Y},${Z} seed ${SEED} SB ${SB} trains at x ${X0}, y ${YS}; +x way ${D} ${un[D]}; plane ${XP}`)
const next = r => { const a = s.across[r]; return a < 0 ? -1 : Math.floor(a / W) * W + (r % W) }
const RS = RING ?? 4, shellPts = [...Array(s.P).keys()].filter(n => Math.abs(Math.hypot(s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2]) - RS) < .5)
const shellOut = w => { let h = 0, c = 0; for (const n of shellPts) { const p = [0, 1, 2].map(j => s.at[n * 3 + j]), r = Math.hypot(...p); for (let d = 0; d < W; d++) if (w.of.active[n * W + d]) { c++; h += (un[d][0] * p[0] + un[d][1] * p[1] + un[d][2] * p[2]) / r } } return [h, c] }
const settle = []
for (let t = 0; t < SETTLE; t += 25) { for (const w of Object.values(worlds)) w.run(Math.min(25, SETTLE - t)); const a = shellOut(worlds.src), b = shellOut(worlds.none); settle.push([t + 25, +(a[0] - b[0]).toFixed(2), a[1] - b[1], a[1], b[1]]); console.error('settle', JSON.stringify(settle.at(-1))) }
const out = {}
for (const [name, w] of Object.entries(worlds)) {
  // a tag: [slot, train, born, trades, reading]  (reading 0 = a, 1 = b)
  let tags = []; const dead = { a: {}, b: {} }, arr = [], age = { a: new Array(64).fill(0), b: new Array(64).fill(0) }
  const before = new Int32Array(w.of.active.length)
  for (let t = 0; t < T; t++) {
    starts.forEach((n, k) => { const r = n * W + D; w.of.active[r] = 1; tags.push([r, k, w.tick, 0, 0, 0], [r, k, w.tick, 0, 1, 0]) })
    for (let p = 0; p < w.rules.length; p++) {
      const rule = w.rules[w.pass]; before.set(w.of.active); w.step(); const id = rule.id ?? rule.name ?? String(rule), act = w.of.active
      const keep = []
      for (const g of tags) { const r = g[0]
        if (id === '/c') { const q = next(r); if (q >= 0 && act[q]) { g[0] = q; keep.push(g) } else { const k = g[4] ? 'b' : 'a'; dead[k][id] = (dead[k][id] ?? 0) + 1; age[k][Math.min(63, w.tick - g[2])]++ } continue }
        if (act[r]) { keep.push(g); continue }
        if (id === '/t' && g[4] === 1) { const n = Math.floor(r / W), d0 = r % W; let best = -1, bd = -9
          for (let e = 0; e < W; e++) { const q = n * W + e; if (act[q] && !before[q]) { const dot = un[e][0] * un[d0][0] + un[e][1] * un[d0][1] + un[e][2] * un[d0][2]; if (dot > bd) { bd = dot; best = q } } }
          if (best >= 0) { g[0] = best; g[3]++; keep.push(g); continue } }
        const k = g[4] ? 'b' : 'a'; dead[k][id] = (dead[k][id] ?? 0) + 1; age[k][Math.min(63, w.tick - g[2])]++ }
      tags = []
      for (const g of keep) { const n = Math.floor(g[0] / W), x = s.at[n * 3]; let gone = false
        while (g[5] < PLANES.length && x >= PLANES[g[5]] - 1e-9) { const d = g[0] % W; arr.push([g[1], g[4], g[3], w.tick - g[2], +un[d][1].toFixed(4), +un[d][2].toFixed(4), s.at[n * 3 + 1], s.at[n * 3 + 2], g[5]]); g[5]++; if (g[5] === PLANES.length) gone = true }
        if (!gone) tags.push(g) }
    }
  }
  out[name] = { arr, dead, age, alive: tags.length }
  console.error(name, 'arrived', arr.length, 'dead', JSON.stringify(dead), 'alive', tags.length, 'age a', age.a.slice(0, 12).join(','), 'age b', age.b.slice(0, 12).join(','))
}
console.log(JSON.stringify({ TREAD: process.env.TREAD ?? 'R0', settle, X, Y, Z, X0, XP, YS, RING, PLANES, st, SETTLE, T, SEED, SB, out }))
