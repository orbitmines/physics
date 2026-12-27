// B4: Sorkin's I2 and I3 on the rays. A beam (plane x 2 lights its +x way with chance FILL every tick) onto a wall (planes XW, XW+1
// removed) with three slits of width SW at y = yc - SD, yc, yc + SD; each of the 7 open sets. Read: rays on the +x way on a far band
// (x in [XF-2, XF+2]) per y, summed over z, ticks T0..T; beam run minus a no-beam run with the same wall and seed (the vacuum).
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0!, { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(`${W0}/physics/theories/G.ray`, 'utf8'))
const FILL = +(process.env.FILL ?? 1), X = +(process.env.X ?? 64), Y = +(process.env.Y ?? 48), Z = +(process.env.Z ?? 4), T = +(process.env.T ?? 200), T0 = +(process.env.T0 ?? 80)
const XW = +(process.env.XW ?? 16), XF = +(process.env.XF ?? 44), SD = +(process.env.SD ?? 6), SW = +(process.env.SW ?? 2), seed = +(process.env.SEED ?? 1)
const space = { geometry: 'EVEN24', size: [X, Y, Z], ends: ['open', 'closed', 'closed'] }
const w0: any = new World({ theory, space, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' }, sources: [] } as any)
let x0 = Infinity, y0 = Infinity; for (let n = 0; n < w0.space.P; n++) { x0 = Math.min(x0, Math.round(w0.space.at[n * 3])); y0 = Math.min(y0, Math.round(w0.space.at[n * 3 + 1])) }
const yc = y0 + Y / 2, xw = x0 + XW, cs = [yc - SD - .5, yc - .5, yc + SD - .5]
const out: any = {}
for (const set of ['A', 'B', 'C', 'AB', 'BC', 'AC', 'ABC']) {
  const closed = [0, 1, 2].filter(i => !set.includes('ABC'[i])).map(i => `abs(y - ${cs[i]}) < ${SW / 2}`)
  const where = `x > ${xw - .5} & x < ${xw + 1.5} & ` + [0, 1, 2].map(i => `abs(y - ${cs[i]}) >= ${SW / 2}`).join(' & ')
  const evs = [{ tick: 0, edit: { do: 'remove', points: { where } } }, ...closed.map(c => ({ tick: 0, edit: { do: 'remove', points: { where: `x > ${xw - .5} & x < ${xw + 1.5} & ${c}` } } }))]
  const acc = [new Float64Array(Y), new Float64Array(Y)]
  for (const beam of [1, 0]) {
    const w: any = new World({ theory, space, events: evs, readings: AS_WRITTEN, seed, start: { lit: '.2' }, sources: [] } as any), s = w.space, W = s.W
    let D = -1; for (let d = 0; d < W; d++) if (s.offset[d * 3] > 0 && !s.offset[d * 3 + 1] && !s.offset[d * 3 + 2]) D = d
    const xs = new Int32Array(s.P), ys = new Int32Array(s.P); for (let n = 0; n < s.P; n++) { xs[n] = Math.round(s.at[n * 3]) - x0; ys[n] = Math.round(s.at[n * 3 + 1]) - y0 }
    const plane = [...Array(s.P).keys()].filter(n => xs[n] === 2 && !s.holes?.[n]), band = [...Array(s.P).keys()].filter(n => Math.abs(xs[n] - XF) <= 2 && !s.holes?.[n])
    let k = 0
    for (let t = 0; t < T; t++) {
      if (beam) for (const n of plane) { const r = n * W + D; k++; if (!w.of.active[r] && s.across[r] >= 0 && ((Math.imul(k, 0x9e3779b1) ^ Math.imul(seed, 0x85ebca6b)) >>> 0) / 4294967296 < FILL) w.of.active[r] = 1 }
      w.run(1)
      if (t >= T0) for (const n of band) if (w.of.active[n * W + D]) acc[beam ? 0 : 1][ys[n]]++ }
  }
  out[set] = [...acc[0]].map((v, i) => (v - acc[1][i]) / (T - T0))
}
writeFileSync(process.env.OUT ?? 'sorkin.json', JSON.stringify({ X, Y, Z, XW, XF, SD, SW, FILL, seed, yc: Y / 2, out }))
