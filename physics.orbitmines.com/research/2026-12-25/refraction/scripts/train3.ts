// Light as a sparse packet train: a plane at x0+2 lights its +x ways (chance FILL) at ticks 0, S, 2S, ... (NP packets) into the settled
// vacuum; the excess of +x rays at each depth, every tick, against an emitter-less twin (same seed, counter-keyed coins).
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed', LV = process.env.LV ?? 'rays'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(`${W0}/physics/theories/G.ray`, 'utf8'))
const S = +(process.env.S ?? 4), NP = +(process.env.NP ?? 6), FILL = +(process.env.FILL ?? 1), X = +(process.env.X ?? 72), Y = +(process.env.Y ?? 8), T = +(process.env.T ?? 90), SEEDS = +(process.env.SEEDS ?? (LV === 'rays' ? 6 : 1))
const depths = [1, 2, 4, 8, 12, 16, 24, 32, 48]
const series = depths.map(() => new Float64Array(T)), planeS = new Float64Array(T * X), headS = new Float64Array(T * X), cntS = new Float64Array(T * X)
for (let seed = 1; seed <= SEEDS; seed++) {
  const mk = () => new World({ theory, space: { geometry: 'EVEN24', size: [X, Y, Y], ends: [(process.env.XEND ?? 'open'), 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.2' }, sources: [] } as any)
  const A: any = mk(), B: any = mk(), s = A.space, W = s.W
  let D = 0, bx = -9; for (let d = 0; d < W; d++) { const ox = s.offset[d * 3], oy = s.offset[d * 3 + 1], oz = s.offset[d * 3 + 2], c = ox / (Math.hypot(ox, oy, oz) || 1); if (c > bx + 1e-9) { bx = c; D = d } }
  const xs = new Int32Array(s.P); let x0 = Infinity; for (let n = 0; n < s.P; n++) { xs[n] = Math.round(s.at[n * 3]); x0 = Math.min(x0, xs[n]) }
  const plane = [...Array(s.P).keys()].filter(n => xs[n] === x0 + 2), per = Y * Y
  const FA: any = LV === 'field' ? new Field(A) : null, FB: any = LV === 'field' ? new Field(B) : null
  const step = () => { if (LV === 'field') { FA.run(1); FB.run(1) } else { A.run(1); B.run(1) } }
  for (let t = 0; t < 60; t++) step()
  const lit = (o: any, r: number) => LV === 'field' ? o.of.f0[r] : o.of.active[r]
  for (let t = 0; t < T; t++) {
    if (t % S === 0 && t / S < NP) for (const n of plane) { const r = n * W + D
      if (LV === 'field') FB.of.f0[r] = FB.of.f0[r] + FILL * (1 - FB.of.f0[r])
      else if (!B.of.active[r] && ((n * 2654435761 + t * 40503 + seed * 97) >>> 0) % 1000 < FILL * 1000) B.of.active[r] = 1 }
    const prof = new Float64Array(X); for (let n = 0; n < s.P; n++) { const r = n * W + D; prof[xs[n] - x0] += (lit(LV === 'field' ? FB : B, r) - lit(LV === 'field' ? FA : A, r)) / per / SEEDS }
    { const lt = (o: any, r: number) => LV === 'field' ? o.of.f0[r] : o.of.active[r], OB = LV === 'field' ? FB : B, OA = LV === 'field' ? FA : A
      for (let n = 0; n < s.P; n++) for (let d = 0; d < W; d++) { const r = n * W + d, e = (lt(OB, r) - lt(OA, r)) / SEEDS; if (e === 0) continue; const ox = s.offset[d * 3], m = Math.hypot(ox, s.offset[d * 3 + 1], s.offset[d * 3 + 2]) || 1
        headS[t * X + xs[n] - x0] += e * ox / m; cntS[t * X + xs[n] - x0] += e } }
    depths.forEach((k, i) => { if (2 + k < X) series[i][t] += prof[2 + k] }); for (let x = 0; x < X; x++) planeS[t * X + x] += prof[x]
    step()
  }
}
console.log(JSON.stringify({ LV, S, NP, FILL, depths, series: series.map(a => [...a].map(v => +v.toFixed(6))), plane: [...planeS].map(v => +v.toFixed(5)), head: [...headS].map(v => +v.toFixed(5)), cnt: [...cntS].map(v => +v.toFixed(5)), X, T }))
