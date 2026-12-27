// Decision 4: opposite polarities meeting with charges that don't cancel. Per reading (R*.ray): the charge ledger and the lit share
// on rays and field from a charged start, no sources (box 16, wrapped).
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wt8/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const V = process.argv[2] ?? 'R0', theory = read.theory(readFileSync(`${V}.ray`, 'utf8')), N = +(process.env.N ?? 12), T = +(process.env.T ?? 60), SEEDS = +(process.env.SEEDS ?? 4)
const make = (seed: number) => { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' }, sources: [] } as any)
  let h = seed * 7919; const rnd = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff }
  for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { w.of.polarity[r] = rnd() < .5 ? 1 : -1; const u = rnd(); w.of.charge[r] = u < .5 ? 1 : u < .7 ? 0 : -1 } // net + start
  return w }
const rays = (w: any) => { let q = 0, l = 0, p = 0, aq = 0; for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { l++; q += w.of.charge[r]; p += w.of.polarity[r]; aq += Math.abs(w.of.charge[r]) } return [l, q, p, aq] }
const R: number[][] = []; for (let t = 0; t <= T; t++) R.push([0, 0, 0, 0])
for (let s = 1; s <= SEEDS; s++) { const w = make(s); for (let t = 0; t <= T; t++) { const x = rays(w); x.forEach((v, i) => R[t][i] += v / SEEDS); if (t < T) w.run(1) } }
let F: number[][] = []
try { const w1 = make(1), f: any = new Field(w1); for (const x of f.species) f.of[x.name].fill(0)
  for (let r = 0; r < w1.of.active.length; r++) if (w1.of.active[r]) { const i = f.species.findIndex((x: any) => (x.kind.polarity ?? 0) === w1.of.polarity[r] && (x.kind.charge ?? 0) === w1.of.charge[r] && (x.kind.bounced ?? 0) === (w1.of.bounced?.[r] ?? 0)); if (i < 0) throw new Error('no species for ray'); f.of[f.species[i].name][r] += 1 }
  const fl = () => { let l = 0, q = 0, p = 0, aq = 0; for (const x of f.species) for (const v of f.of[x.name]) { l += v; q += v * (x.kind.charge ?? 0); p += v * (x.kind.polarity ?? 0); aq += v * Math.abs(x.kind.charge ?? 0) } return [l, q, p, aq] }
  for (let t = 0; t <= T; t++) { F.push(fl()); if (t < T) f.run(1) } } catch (e) { console.log(V, 'field:', (e as Error).message.slice(0, 200)) }
const P = N ** 3 * 24, at = [0, 1, 5, 10, 20, 40, T].filter(t => t <= T)
console.log(V, 'rays  lit/q/pol/|q| per way:', at.map(t => `t${t} ` + R[t].map(v => (v / P).toFixed(4)).join('/')).join('  '))
if (F.length) console.log(V, 'field lit/q/pol/|q| per way:', at.map(t => `t${t} ` + F[t].map(v => (v / P).toFixed(4)).join('/')).join('  '))
