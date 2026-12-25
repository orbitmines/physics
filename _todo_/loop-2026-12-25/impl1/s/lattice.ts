// Decision 3: per space, the speeds light has on the rays (length of each way's step a tick, in steps) and the fourth moment of the
// velocities a ray carries, as an isotropy ratio Σx⁴ / (3 Σx²y²) (1 = isotropic, needed for 1/R²: fixes 3). For the 1/ℓ hop (a
// ray on a way of length ℓ goes with chance 1/ℓ) the velocity is the unit heading; for the step as it is, the offset itself.
const W0 = process.env.W0!
const { space } = await import(W0 + '/physics/Space.ts')
const cases: [string, any][] = [['EVEN24', { geometry: 'EVEN24', size: [4, 4, 4] }], ['FCC12', { geometry: 'FCC12', size: [4, 4, 4] }], ['BCC8', { geometry: 'BCC8', size: [4, 4, 4] }], ['CUBIC6', { geometry: 'CUBIC6', size: [4, 4, 4] }], ['CUBIC18', { geometry: 'CUBIC18', size: [4, 4, 4] }], ['CUBIC26', { geometry: 'CUBIC26', size: [4, 4, 4] }],
  ...[[24, 1], [48, 1], [48, 3], [96, 3], [48, 6]].map(([w, f]) => [`ways ${w} fine ${f}`, { geometry: 'ways', ways: w, fine: f, size: [6, 6, 6] }] as [string, any])]
const iso = (vs: number[][]) => { let a = 0, b = 0; for (const [x, y] of vs) { a += x ** 4; b += x * x * y * y } return a / (3 * b) }
const fourth = (vs: number[][]) => { // the full check: Σ (v·n)^4 over many n, max/min (1 = isotropic)
  let lo = Infinity, hi = 0; for (let i = 0; i < 400; i++) { const z = 1 - 2 * (i + .5) / 400, a = i * 2.39996, r = Math.sqrt(1 - z * z), n = [r * Math.cos(a), r * Math.sin(a), z]; let s = 0; for (const v of vs) s += (v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) ** 4; lo = Math.min(lo, s); hi = Math.max(hi, s) } return hi / lo }
for (const [name, setup] of cases) {
  const s: any = space({ ...setup, ends: ['closed', 'closed', 'closed'] }, []), F = s.fine ?? 1
  const off = Array.from({ length: s.WAYS }, (_, d) => [0, 1, 2].map(i => s.offset[d * 3 + i] / F)), len = off.map(v => Math.hypot(...v))
  const speeds = [...new Set(len.map(l => l.toFixed(3)))].sort()
  const unit = off.map((v, i) => v.map(c => c / len[i]))
  console.log(`${name.padEnd(18)} W ${s.WAYS}: light's speeds on the rays ${speeds.join(', ')} (spread ${(Math.max(...len) / Math.min(...len)).toFixed(3)}); 4th moment max/min, step as is ${fourth(off).toFixed(3)}, with the 1/ℓ hop ${fourth(unit).toFixed(3)}`)
}
// EVEN24's ways with face diagonals twice and axes once (EVEN30), with the 1/ℓ hop
const ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].flatMap(v => [v, v.map(c => -c)]), dg: number[][] = []
for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) for (const a of [1, -1]) for (const b of [1, -1]) { const v = [0, 0, 0]; v[i] = a / Math.SQRT2; v[j] = b / Math.SQRT2; dg.push(v) }
console.log(`EVEN30 (axes once, face diagonals twice) with the 1/ℓ hop: ${fourth([...ax, ...dg, ...dg]).toFixed(3)}; EVEN24 with the hop: ${fourth([...ax, ...ax, ...dg]).toFixed(3)}`)
