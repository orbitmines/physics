// conservation.momentum's moving start (Laws.ts momentum(), main eac90711), as a probe: HERE = inner folder, TH, ARM (text edits), RULES (comma ids)
import { readFileSync } from 'node:fs'
const here = process.env.HERE, { read } = await import(here + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(here + '/physics/World.ts')
let text = readFileSync(here + `/physics/theories/${process.env.TH}.ray`, 'utf8')
const ARMS = {
  // alike meeting annihilates as an opposite one does (no bounce)
  nobounce: t => t.replace(/if a\.polarity == b\.polarity \{[\s\S]*?\} else \{/, 'if 0 == 1 {\n a.bounced = 1\n } else {'),
  // alike bounce grows only a (main before the sync batch)
  onegrow: t => t.replace(/a\.leaving\.grow\n(\s*)b\.leaving\.grow/g, 'a.leaving.grow'),
  // alike bounce without growth
  nogrow: t => t.replace(/a\.leaving\.grow\n(\s*)b\.leaving\.grow/g, '').replace(/(a\.bounced = 1\n\s*b\.bounced = 1\n)\s*a\.leaving\.grow/g, '$1'),
}
for (const a of (process.env.ARM ?? '').split(',').filter(Boolean)) { const t2 = ARMS[a](text); if (t2 === text) throw new Error('arm ' + a + ' changed nothing'); text = t2 }
const th = read.theory(text), only = process.env.RULES?.split(',')
if (only) th.rules = th.rules.filter(r => only.includes(r.id))
const out = []
for (let k = 0; k < +(process.env.SEEDS ?? 2); k++) {
  const w = new World({ theory: th, space: { geometry: 'EVEN24', size: [12, 12, 12], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: (1 + k * 7919) | 0, start: { lit: '.197869' }, sources: [] }), sp = w.space, W = sp.W
  const un = Array.from({ length: W }, (_, d) => { const o = [0, 1, 2].map(j => sp.offset[d * 3 + j]), l = Math.hypot(...o) || 1; return o.map(c => c / l) })
  let h = (k * 977 + 13) >>> 0; const coin = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296 }
  for (let r = 0; r < w.of.active.length; r++) { w.of.active[r] = sp.offset[(r % W) * 3] > 0 && coin() < .4 ? 1 : 0; for (const f of th.fields) if (w.of[f.name]) w.of[f.name][r] = w.of.active[r] ? (f.name === 'polarity' ? (coin() < .5 ? 1 : -1) : 0) : 0 }
  const px = () => { let p = 0, n = 0, b = 0; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { p += un[r % W][0]; n++ } return [p, n] }
  const row = [px()], dp = {}
  if (process.env.PERPASS) { for (let t = 1; t <= 60; t++) { const np = w.lowered.passes.length; for (let i = 0; i < np; i++) { const a0 = px(); w.step(); const a1 = px(), id = th.rules[i]?.id ?? i; dp[id] ??= [0, 0]; dp[id][0] += a1[0] - a0[0]; dp[id][1] += a1[1] - a0[1] } } console.log('per pass over 60 ticks (dpx, dn):', JSON.stringify(Object.fromEntries(Object.entries(dp).map(([k, v]) => [k, v.map(x => +x.toFixed(1))])))) }
  else for (let t = 1; t <= 200; t++) { w.run(1); if (t % 20 === 0) row.push(px()) }
  out.push(row)
}
console.log(process.env.TH, process.env.ARM ?? '-', process.env.RULES ?? 'all', out.map(r => r.map(([p, n]) => `${p.toFixed(0)}/${n}`).join(' ')).join(' | '))
