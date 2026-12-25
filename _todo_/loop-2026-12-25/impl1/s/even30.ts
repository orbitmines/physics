// Light's speed on EVEN24 and EVEN30, on the space itself: each way's step a tick (a ray goes one way a tick), and how alike its
// headings are carried every way (4th moment of the ray velocities, max/min over 400 directions; 1 = alike). Then a pulse on the
// rays: a source at the middle lights its ways once, emission only, and after T ticks the lit rays' distance is read along axes,
// face and body diagonals (light's speed that way, front and mean).
const W0 = process.env.W0!
const { space } = await import(W0 + '/physics/Space.ts')
const fourth = (vs: number[][]) => { let lo = Infinity, hi = 0; for (let i = 0; i < 400; i++) { const z = 1 - 2 * (i + .5) / 400, a = i * 2.39996, r = Math.sqrt(1 - z * z), n = [r * Math.cos(a), r * Math.sin(a), z]; let s = 0; for (const v of vs) s += (v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) ** 4; lo = Math.min(lo, s); hi = Math.max(hi, s) } return hi / lo }
const second = (vs: number[][]) => { let lo = Infinity, hi = 0; for (let i = 0; i < 400; i++) { const z = 1 - 2 * (i + .5) / 400, a = i * 2.39996, r = Math.sqrt(1 - z * z), n = [r * Math.cos(a), r * Math.sin(a), z]; let s = 0; for (const v of vs) s += (v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) ** 2; lo = Math.min(lo, s); hi = Math.max(hi, s) } return hi / lo }
for (const g of ['EVEN24', 'EVEN30']) {
  const s: any = space({ geometry: g, size: [4, 4, 4], ends: ['closed', 'closed', 'closed'] }, [])
  const off = Array.from({ length: s.WAYS }, (_, d) => [0, 1, 2].map(i => s.offset[d * 3 + i])), len = off.map(v => Math.hypot(...v)), unit = off.map((v, i) => v.map(c => c / len[i]))
  // mean speed of a pulse along n, rays sent alike every way: front = max over ways of v·n; spread ⟨(v·n)²⟩
  const dirs: [string, number[]][] = [['axis', [1, 0, 0]], ['face diagonal', [1 / Math.SQRT2, 1 / Math.SQRT2, 0]], ['body diagonal', [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)]]]
  const front = (vs: number[][]) => dirs.map(([k, n]) => `${k} ${Math.max(...vs.map(v => v[0] * n[0] + v[1] * n[1] + v[2] * n[2])).toFixed(3)}`).join(', ')
  console.log(`${g} W ${s.WAYS}: speeds ${[...new Set(len.map(l => l.toFixed(3)))].join(', ')}; front a tick (step as is): ${front(off)}`)
  console.log(`   2nd moment max/min: step as is ${second(off).toFixed(3)}, 1/ℓ hop ${second(unit).toFixed(3)}; 4th moment max/min: step as is ${fourth(off).toFixed(3)}, 1/ℓ hop ${fourth(unit).toFixed(3)}`)
}
