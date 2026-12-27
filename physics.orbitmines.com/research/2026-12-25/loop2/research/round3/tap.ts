// C4: one /c pass after another, three rays on a plain 48-way fine space, no other rule: the field against the rays, exactly.
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const t: any = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8')), theory = { ...t, rules: t.rules.filter((r: any) => r.id === '/c') }
const fine = +(process.env.FINE ?? 2)
const mk = () => new World({ theory, space: { geometry: 'ways', ways: 48, fine, dimension: 3, size: [12 * fine, 12 * fine, 12 * fine], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, sources: [] } as any)
const w: any = mk(), v: any = mk(), f: any = new Field(v), P = w.space.P, W = w.space.W
f.of.f0.fill(0); w.of.active.fill(0)
const picks = [[0, 0], [5, 7], [11, 30]].map(([n, d]) => (Math.floor(P / 2) + n * 37) * W + d)
for (const r of picks) { w.of.active[r] = 1; f.of.f0[r] = 1 }
for (let k = 1; k <= 6; k++) { w.run(1); f.run(1); let s = 0, lit = 0, fl = 0; for (let r = 0; r < P * W; r++) { s += Math.abs(f.of.f0[r] - w.of.active[r]); lit += w.of.active[r]; fl += f.of.f0[r] }
  console.log(`fine ${fine} tick ${k}: rays ${lit}, field total ${fl.toFixed(3)}, sum |field - rays| ${s.toFixed(3)}`) }
