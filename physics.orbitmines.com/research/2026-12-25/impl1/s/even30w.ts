// G's vacuum on EVEN24 and EVEN30 (rays, wrapped box 12, start lit .197869): the share of ways lit after T ticks, 3 seeds; and a
// source in an empty box (lit 0, emission and movement only): how far its lit rays reach along an axis and a face diagonal after T
import { readFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World } = await import(W0 + '/physics/World.ts'), { AS_WRITTEN } = await import(W0 + '/physics/Kernel.ts')
const G = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8')), T = 40
for (const g of ['EVEN24', 'EVEN30']) {
  const lit = [1, 2, 3].map(seed => { const w: any = new World({ theory: G, space: { geometry: g, size: [12, 12, 12], ends: ['wrapped', 'wrapped', 'wrapped'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' }, sources: [] }); w.run(T); let a = 0; for (const x of w.of.active) a += x ? 1 : 0; return a / w.of.active.length })
  const only = { ...G, rules: G.rules.filter((r: any) => ['/S.1'].includes(r.id)) }
  const w: any = new World({ theory: only, space: { geometry: g, size: [41, 41, 41], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' }, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '1' }] })
  const t = 12; w.run(t); const s = w.space; let ax = 0, fd = 0
  for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { const n = Math.floor(r / s.W), [x, y, z] = [0, 1, 2].map(i => s.at[n * 3 + i]); if (y === 0 && z === 0) ax = Math.max(ax, Math.abs(x)); if (z === 0 && Math.abs(x) === Math.abs(y)) fd = Math.max(fd, Math.hypot(x, y)) }
  console.log(`${g}: vacuum lit after ${T} ticks ${lit.map(x => x.toFixed(4)).join(', ')}; a source's rays after ${t} ticks reach ${(ax / t).toFixed(3)} a tick along an axis, ${(fd / t).toFixed(3)} along a face diagonal`)
}
