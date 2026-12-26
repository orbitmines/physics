// R4(b): force between two held bodies, alike against opposite polarity (and charge). F on B = both - B alone (A dark). Along x.
// usage: level(field|rays) theory seeds
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const [level, th, ns] = process.argv.slice(2), seeds = +ns
const theory = read.theory(readFileSync(W0 + `/physics/theories/${th}.ray`, 'utf8')), hasq = theory.carried.includes('charge')
const N = 24, T0 = 20, T = +(process.env.T ?? 100), b = process.env.B ?? '.1'
function run(R: number, sA: number, sB: number, bA: string, seed: number) {
  const a = -Math.floor(R / 2), c = a + R
  const sig = (s: number) => ({ polarity: String(s), ...(hasq ? { charge: String(s) } : {}) })
  const sources = [{ name: 'A', points: { at: [`${a},0,0`] }, bright: bA, ...sig(sA), ...(level === 'rays' ? { moves: true, mass: 20000 } : {}) }, { name: 'B', points: { at: [`${c},0,0`] }, bright: b, ...sig(sB), ...(level === 'rays' ? { moves: true, mass: 20000 } : {}) }]
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' }, sources } as any)
  if (level === 'field') { const f: any = new Field(w); const P = () => w.of.momentum[3] + f.of.push[3] + (f.of.pushl ? f.of.pushl[3] : 0); f.run(T0); const p0 = P(); f.run(T); return (P() - p0) / T }
  w.run(T0); const p0 = w.of.momentum[3]; w.run(T); return (w.of.momentum[3] - p0) / T
}
for (const R of (process.env.RS ?? '3,4,6,8').split(',').map(Number)) {
  const r: Record<string, number[]> = { like: [], unlike: [] }
  for (let s = 1; s <= seeds; s++) { const alone = run(R, 1, 1, '0', s); r.like.push(run(R, 1, 1, b, s) - alone); r.unlike.push(run(R, 1, -1, b, s) - run(R, 1, -1, '0', s)) }
  const m = (x: number[]) => x.reduce((a, c) => a + c, 0) / x.length, se = (x: number[]) => x.length > 1 ? Math.sqrt(x.reduce((a, c) => a + (c - m(x)) ** 2, 0) / (x.length - 1) / x.length) : 0
  console.log(JSON.stringify({ level, th, R, like: m(r.like), like_se: se(r.like), unlike: m(r.unlike), unlike_se: se(r.unlike), ratio: m(r.like) / m(r.unlike) }))
}
