// B4 on the field: Sorkin I2, I3 with three slits (width SW, centres SD apart). The field is the rays' mean, deterministic, so one run
// per open set: beam (plane x 2's +x way filled toward 1 every tick) minus beamless twin, same wall; forward heading per (x, y), z-summed,
// averaged over the last 40 of T ticks. Lines read at XS.
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0!, { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(`${W0}/physics/theories/G.ray`, 'utf8'))
const X = +(process.env.X ?? 64), Y = +(process.env.Y ?? 48), Z = +(process.env.Z ?? 4), T = +(process.env.T ?? 160), XW = 16, SD = +(process.env.SD ?? 3), SW = +(process.env.SW ?? 2), SET = process.env.SET!
const space = { geometry: 'EVEN24', size: [X, Y, Z], ends: ['open', 'closed', 'closed'] }
const w0: any = new World({ theory, space, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' }, sources: [] } as any)
let x0 = Infinity, y0 = Infinity; for (let n = 0; n < w0.space.P; n++) { x0 = Math.min(x0, Math.round(w0.space.at[n * 3])); y0 = Math.min(y0, Math.round(w0.space.at[n * 3 + 1])) }
const yc = y0 + Y / 2, xw = x0 + XW, cs = [yc - SD - .5, yc - .5, yc + SD - .5]
const closed = [0, 1, 2].filter(i => !SET.includes('ABC'[i])).map(i => `abs(y - ${cs[i]}) < ${SW / 2}`)
const where = `x > ${xw - .5} & x < ${xw + 1.5} & ` + [0, 1, 2].map(i => `abs(y - ${cs[i]}) >= ${SW / 2}`).join(' & ')
const evs = [{ tick: 0, edit: { do: 'remove', points: { where } } }, ...closed.map(c => ({ tick: 0, edit: { do: 'remove', points: { where: `x > ${xw - .5} & x < ${xw + 1.5} & ${c}` } } }))]
const mk = () => new World({ theory, space, events: evs, readings: AS_WRITTEN, seed: 1, start: { lit: '.2' }, sources: [] } as any)
const A: any = mk(), B: any = mk(), s = A.space, W = s.W
let D = -1; for (let d = 0; d < W; d++) if (s.offset[d * 3] > 0 && !s.offset[d * 3 + 1] && !s.offset[d * 3 + 2]) D = d
const xs = new Int32Array(s.P), ys = new Int32Array(s.P); for (let n = 0; n < s.P; n++) { xs[n] = Math.round(s.at[n * 3]) - x0; ys[n] = Math.round(s.at[n * 3 + 1]) - y0 }
const plane = [...Array(s.P).keys()].filter(n => xs[n] === 2 && !s.holes?.[n])
const FA: any = new Field(A), FB: any = new Field(B); FA.run(60); FB.run(60)
const acc = new Float64Array(X * Y); let nacc = 0
for (let t = 0; t < T; t++) {
  for (const n of plane) { const r = n * W + D; FB.of.f0[r] = FB.of.f0[r] + (1 - FB.of.f0[r]) }
  FA.run(1); FB.run(1)
  if (t >= T - 40) { nacc++; for (let n = 0; n < s.P; n++) { if (s.holes?.[n]) continue; for (let d = 0; d < W; d++) { const r = n * W + d, e = FB.of.f0[r] - FA.of.f0[r]; if (!e || !Number.isFinite(e)) continue; const ox = s.offset[d * 3]; acc[xs[n] * Y + ys[n]] += e * ox / (Math.hypot(ox, s.offset[d * 3 + 1], s.offset[d * 3 + 2]) || 1) } } }
}
writeFileSync(process.env.OUT!, JSON.stringify({ X, Y, SD, SW, SET, h: [...acc].map(v => +(v / nacc).toPrecision(7)) }))
