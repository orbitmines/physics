// rays' vacuum statistics on the two-phase tick: rho, held (1 - single), roles, quiet by role, all-clear ratio, fold/unfold rates, hub sizes
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const TH = process.env.TH ?? 'G', th = read.theory(readFileSync(join(here, 'physics/theories', `${TH}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 100), SEEDS = +(process.env.SEEDS ?? 3)
const res: Record<string, number[]> = {}; const put = (k: string, v: number) => (res[k] ??= []).push(v)
for (let seed = 1; seed <= SEEDS; seed++) {
  const start: any = { lit: '.2' }; if (th.carried.includes('polarity')) start.polarity = 'sign(sin(7*x+3*y+z) + .01)'
  const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed, start })
  const { P, W, across } = w.space; w.run(SET); const np = w.lowered.passes.length
  const acc: Record<string, number> = {}; const add = (k: string, v: number) => { acc[k] = (acc[k] ?? 0) + v }
  let prevInto = Int32Array.from(w.of.into)
  for (let t = 0; t < T; t++) {
    const root = (m: number) => w.of.into[m] < 0 ? m : w.of.into[m]
    // after P (tick boundary)
    let lit = 0, live = 0; for (let r = 0; r < P * W; r++) if (across[r] >= 0) { live++; lit += w.of.active[r] }
    add('rho', lit / live)
    const size = new Int32Array(P); for (let n = 0; n < P; n++) size[root(n)]++
    let single = 0, roots = 0, mem = 0, hubs = 0, inHub = 0; for (let n = 0; n < P; n++) { if (w.of.into[n] >= 0) mem++; else if (size[n] > 1) { roots++; hubs++ } else single++; if (size[root(n)] > 1) inHub++ }
    add('single', single / P); add('root', roots / P); add('member', mem / P); add('hubsize', hubs ? inHub / hubs : 0)
    let inner = 0, edges = 0; for (let r = 0; r < P * W; r++) { const o = across[r]; if (o > r) { edges++; if (root(Math.floor(r / W)) === root(Math.floor(o / W))) inner++ } } add('phi', inner / edges)
    // E
    w.step(); const A = w.of.active
    let q = 0; const qr = [0, 0, 0], nr = [0, 0, 0], clr = [0, 0, 0], pw = [0, 0, 0], wl = [0, 0, 0]
    for (let n = 0; n < P; n++) { const role = w.of.into[n] >= 0 ? 2 : size[n] > 1 ? 1 : 0; nr[role]++
      let k = 0; for (let d = 0; d < W; d++) k += A[n * W + d]; const quiet = k === 0 && !w.of.block[n] ? 1 : 0; q += quiet; qr[role] += quiet; if (k === 0) clr[role]++
      for (let d = 0; d < W; d++) if (across[n * W + d] >= 0) { wl[role]++; pw[role] += A[n * W + d] } }
    add('quiet', q / P); for (const [i, nm] of ['single', 'root', 'member'].entries()) { add(`quiet|${nm}`, nr[i] ? qr[i] / nr[i] : 0); add(`noarr|${nm}`, nr[i] ? clr[i] / nr[i] : 0); add(`noarr-indep|${nm}`, wl[i] ? (1 - pw[i] / wl[i]) ** (wl[i] / nr[i]) : 0) }
    add('singles-share-of-quiet', q ? qr[0] / q : 0)
    for (let i = 1; i < np; i++) w.step()
    let fo = 0, un = 0; for (let n = 0; n < P; n++) { if (prevInto[n] < 0 && w.of.into[n] >= 0) fo++; if (prevInto[n] >= 0 && w.of.into[n] < 0) un++ } prevInto = Int32Array.from(w.of.into)
    add('folds/pt', fo / P); add('unfolds/pt', un / P)
  }
  for (const k in acc) put(k, acc[k] / T)
}
const ms = (xs: number[]) => { const m = xs.reduce((a, x) => a + x, 0) / xs.length; return [m, xs.length > 1 ? Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1) / xs.length) : 0] }
console.log(`${TH} rays L ${L} settle ${SET} read ${T} seeds ${SEEDS}`)
for (const k in res) { const [m, s] = ms(res[k]); console.log(k.padEnd(24), m.toFixed(5), '±', s.toFixed(5)) }
