// Decision 4: the charge each pass changes on the rays (per way, summed over ticks 0..T), per reading.
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wt8/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const V = process.argv[2] ?? 'R0', theory = read.theory(readFileSync(`${V}.ray`, 'utf8')), N = +(process.env.N ?? 12), T = +(process.env.T ?? 20), SEEDS = +(process.env.SEEDS ?? 3)
const dq: Record<string, number> = {}, dp: Record<string, number> = {}, dl: Record<string, number> = {}
for (let s = 1; s <= SEEDS; s++) {
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: s, start: { lit: '.197869' }, sources: [] } as any)
  let h = s * 7919; const rnd = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff }
  for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { w.of.polarity[r] = rnd() < .5 ? 1 : -1; const u = rnd(); w.of.charge[r] = u < .5 ? 1 : u < .7 ? 0 : -1 }
  const tot = () => { let q = 0, p = 0, l = 0; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { q += w.of.charge[r]; p += w.of.polarity[r]; l++ } return [q, p, l] }
  const ids = w.rules.map((r: any) => r.id)
  while (w.tick < T) { const id = ids[w.pass], a = tot(); w.step(); const b = tot(); dq[id] = (dq[id] ?? 0) + (b[0] - a[0]) / SEEDS; dp[id] = (dp[id] ?? 0) + (b[1] - a[1]) / SEEDS; dl[id] = (dl[id] ?? 0) + (b[2] - a[2]) / SEEDS }
}
const f = (o: Record<string, number>) => Object.entries(o).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ')
console.log(V, `over ${T} ticks, ${N}³ box, rays: Δcharge {${f(dq)}}  Δpolarity {${f(dp)}}  Δlit {${f(dl)}}`)
