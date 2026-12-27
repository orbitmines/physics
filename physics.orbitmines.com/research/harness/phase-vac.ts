// P5a on the rays: G, EVEN24 box 24 closed, from the settled share; lit share per tick window, as written or TRADE_ONE=1 (one trade a point a tick)
import { readFileSync } from 'node:fs'
import { here, DATA, READ } from './engine.mjs'
const W0 = here, { read } = await import(W0 + 'ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + 'physics/World.ts')
const theory = read.theory(readFileSync(here + 'physics/theories/G.ray', 'utf8'))
const seed = +(process.env.SEED ?? 1), N = 24
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: process.env.TRADE_ONE === '1' ? { ...READ, trades: 'one a point' } : READ, seed, start: { lit: '.197869' }, sources: [] } as any)
const rows: number[] = []
for (let t = 0; t < 8; t++) { w.run(25); let a = 0, n = 0; for (let r = 0; r < w.of.active.length; r++) if (w.space.across[r] >= 0) { a += w.of.active[r]; n++ } rows.push(+(a / n).toFixed(5)) }
console.log(JSON.stringify({ one: process.env.TRADE_ONE ?? '0', seed, rho_every25: rows }))
