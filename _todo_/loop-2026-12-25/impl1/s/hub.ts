// CREATE=all: H on rays and field, and on the rays whether room is made where space is held (density-weighted against per-point rates)
import { readFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = 10, T = +(process.env.T ?? 14), D = 3
const mk = () => new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: [] } as any)
{ const w: any = mk(), f: any = new Field(w), P = w.space.P, V = () => f.of.space.reduce((a: number, b: number) => a + b, 0) / P
  let v = V(); const hs: string[] = []; for (let t = 1; t <= T; t++) { f.run(); const u = V(); hs.push(((u - v) / v / D).toFixed(4)); v = u } console.log('field H', hs.join(' ')) }
{ const w: any = mk(), P = w.space.P, top = (n: number) => w.of.into[n] < 0
  const V = () => { let s = 0; for (let n = 0; n < P; n++) if (top(n)) s += w.of.density[n]; return s }
  const hs: string[] = [], rs: string[] = []
  for (let t = 1; t <= T; t++) {
    const d0 = Int32Array.from(w.of.density), t0 = Int32Array.from(w.of.into), v = V(); w.run(1); const u = V(); hs.push(((u - v) / v / D).toFixed(4))
    // points free (top, unfolded) both before and after: their own growth over their own space, as a mean over points (no weighting), and weighted
    let a = 0, c = 0, sw = 0, sd = 0, lo = 0, hi = 0, nlo = 0, nhi = 0
    const ds = [...d0].filter((_, n) => t0[n] < 0 && top(n)).sort((x, y) => x - y), med = ds[ds.length >> 1]
    for (let n = 0; n < P; n++) if (t0[n] < 0 && top(n)) { const g = (w.of.density[n] - d0[n]) / d0[n]; a += g; c++; sw += w.of.density[n] - d0[n]; sd += d0[n]; if (d0[n] > med) { hi += g; nhi++ } else { lo += g; nlo++ } }
    rs.push(`${(a / c).toFixed(3)}|${(sw / sd).toFixed(3)}|lo ${(lo / Math.max(1, nlo)).toFixed(3)} hi ${(hi / Math.max(1, nhi)).toFixed(3)}`)
  }
  console.log('rays H', hs.join(' ')); console.log('rays free points, growth a tick: mean over points | weighted by space | below/above median space'); console.log(rs.join('\n'))
}
