// Vacuum per /t reading (env TREAD): G, EVEN24 box N closed, from a low lit share (START), rho every tick; on the rays also the net
// turn rate through /t (ways newly lit by the /t pass over the lit ways before it), ticks 100-TT.
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed', { read } = await import(E + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(E + '/physics/World.ts'), { Field } = await import(E + '/physics/Field.ts')
const TH = process.env.TH ?? 'G', theory = read.theory(readFileSync(`${E}/physics/theories/${TH}.ray`, 'utf8'))
const N = +(process.env.N ?? 24), TT = +(process.env.TT ?? 200), LV = process.env.LV ?? 'rays', START = process.env.START ?? '.02', seed = +(process.env.SEED ?? 1)
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: START }, sources: [] } as any)
const rho: number[] = []; let turned = 0, lit = 0
if (LV === 'field') { const F: any = new Field(w, true), s = w.space, K = F.species.length
  for (let t = 0; t < TT; t++) { F.run(1); let a = 0, n = 0; for (let r = 0; r < s.P * s.W; r++) if (s.across[r] >= 0) { for (let i = 0; i < K; i++) a += F.of[`f${i}`][r]; n++ } rho.push(+(a / n).toFixed(6)) } }
else { const tp = w.rules.findIndex((r: any) => r.id === '/t'), act = w.of.active, valid: number[] = []; for (let r = 0; r < act.length; r++) if (w.space.across[r] >= 0) valid.push(r)
  for (let t = 0; t < TT; t++) { let before: Int32Array | null = null
    for (let p = 0; p < w.rules.length; p++) { if (p === tp && t >= 100) before = act.slice(); w.step(); if (p === tp && before) { for (let r = 0; r < act.length; r++) { if (before[r] > 0) lit++; if (act[r] > 0 && before[r] === 0) turned++ } } }
    let a = 0; for (const r of valid) a += act[r] > 0 ? 1 : 0; rho.push(+(a / valid.length).toFixed(5)) } }
const tail = rho.slice(-50), plat = tail.reduce((a, b) => a + b) / tail.length, settle = rho.findIndex((x, i) => rho.slice(i).every(y => Math.abs(y / plat - 1) < .01))
console.log(JSON.stringify({ TREAD: process.env.TREAD ?? 'R0', LV, TH, N, START, seed, plateau: +plat.toFixed(5), settle1pct: settle, turnsNet: lit ? +(turned / lit).toFixed(4) : null, rho }))
