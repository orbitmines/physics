import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const th = read.theory(readFileSync(join(here, 'physics/theories', 'G.ray'), 'utf8'))
for (const L of [12, 16, 20]) {
  const w: any = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' } } as any)
  const { P, W, across, at } = w.space, o = w.space.index('0,0,0')
  const span = [0, 1, 2].map(i => { let lo = Infinity, hi = -Infinity; for (let n = 0; n < P; n++) { lo = Math.min(lo, at[n * 3 + i]); hi = Math.max(hi, at[n * 3 + i]) } return hi - lo }), step = (() => { let s = Infinity; for (let n = 0; n < P; n++) { const d = Math.abs(at[n * 3] - at[o * 3]); if (d > 1e-9) s = Math.min(s, d) } return s })()
  const hop = new Int32Array(P).fill(-1); hop[o] = 0; let fr = [o]; while (fr.length) { const nx: number[] = []; for (const n of fr) for (let d = 0; d < W; d++) { const x = across[n * W + d]; if (x < 0) continue; const y = Math.floor(x / W); if (hop[y] < 0) { hop[y] = hop[n] + 1; nx.push(y) } } fr = nx }
  const S: number[][] = []; for (let n = 0; n < P; n++) { if (n === o) continue; let s = 0; for (let i = 0; i < 3; i++) { let d = Math.abs(at[n * 3 + i] - at[o * 3 + i]); d = Math.min(d, span[i] + step - d); s += (d / step) ** 2 } const R = Math.sqrt(s), h = hop[n]; (S[h] ??= [0, 0, 0, 0]); S[h][0]++; S[h][1] += 1 / R; S[h][2] += 1 / R ** 2; S[h][3] += R }
  const b = S[1]; console.log(`L ${L} (lattice step units): hop N <R> <1/R>/hop1 <1/R^2>/hop1`); S.forEach((v, h) => { if (v && h <= 8) console.log('  ', h, v[0], (v[3] / v[0]).toFixed(3), ((v[1] / v[0]) / (b[1] / b[0])).toFixed(4), ((v[2] / v[0]) / (b[2] / b[0])).toFixed(4)) })
}
