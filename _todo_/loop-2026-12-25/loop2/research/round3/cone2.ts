// C3 control: where does the flip's news physically sit at tick t? The twin difference of the lit density summed over each point,
// for points at distance d along +x, and the body's push. The body at r (b), field 64-bit.
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const t0: any = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8')), drop = (process.env.DROP ?? '').split(',').filter(Boolean), theory = drop.length ? { ...t0, rules: t0.rules.filter((q: any) => !drop.includes(q.id)) } : t0
const r = +(process.argv[2] ?? 8), N = 32, b = process.argv[3] ?? '.1', T0 = 30, T = r + 3
const mk = () => new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: [{ name: 'B', points: { at: [`${r},0,0`] }, bright: b }] } as any)
const find = (sp: any, x: number) => { for (let n = 0; n < sp.P; n++) if (sp.at[n * 3] === x && sp.at[n * 3 + 1] === 0 && sp.at[n * 3 + 2] === 0) return n; throw 0 }
const run = (flip: boolean) => { const w: any = mk(), f: any = new Field(w, true), sp = w.space, W = sp.W, o = find(sp, 0); f.run(T0)
  if (flip) for (let d = 0; d < W; d++) f.of.f0[o * W + d] = 1 - f.of.f0[o * W + d]
  const rows: number[][] = []; for (let t = 1; t <= T; t++) { f.run(1); const row = [w.of.momentum[0] + f.of.push[0] + f.of.pushl[0]]
    for (let x = 0; x <= r; x++) { const n = find(sp, x); let s = 0; for (let d = 0; d < W; d++) s += f.of.f0[n * W + d]; row.push(s) } rows.push(row) } return rows }
const a = run(false), c = run(true)
for (let t = 0; t < T; t++) { const d = c[t].map((v, i) => v - a[t][i]); const front = d.slice(1).reduce((m, v, x) => Math.abs(v) > 1e-15 ? x : m, -1)
  console.log('t', t + 1, 'push diff %s', d[0].toExponential(2), 'furthest point with lit change', front, 'lit change at body point', d[r + 1].toExponential(2)) }
