const here = '/tmp/claude-1000/s/682900924797/scratchpad/hyd-L/physics.orbitmines.com/'
const { space } = await import(here + 'physics/Space.ts')
const s: any = space({ geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [5, 5, 5], ends: ['open', 'open', 'open'] } as any, [])
const u = (d: number) => { const v = [0, 1, 2].map(i => s.unit[d * 3 + i]); const n = Math.hypot(...v); return v.map(x => x / n) }
const sets: Record<string, number[]> = { dense: [...Array(16).keys()], sparse: [...Array(48).keys()].filter(i => i % 3 === 0) }
for (const [k, ids] of Object.entries(sets)) { let sum = 0; for (const a of ids) { let best = -2; for (const b of ids) if (a !== b) { const c = u(a).reduce((x, y, i) => x + y * u(b)[i], 0); best = Math.max(best, c) } sum += Math.acos(Math.min(1, best)) } 
  const m = ids.map(u).reduce((a, v) => a.map((x, i) => x + v[i]), [0, 0, 0]); console.log(k, 'mean angle to nearest chosen way', (sum / ids.length * 180 / Math.PI).toFixed(1), 'deg; |mean direction|', (Math.hypot(...m) / ids.length).toFixed(3)) }
