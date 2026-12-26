// C6(b): the force between two held bodies, alike against opposite sign, on the 64-bit field. F on B = both - B alone (A dark).
// MODE pol: polarity ±1 (charge as the theory's default); MODE charge: polarity +1 on both, charge ±1 (XOR+XOR).
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const th = process.env.TH ?? 'XOR', mode = process.env.MODE ?? 'pol', theory = read.theory(readFileSync(W0 + `/physics/theories/${th}.ray`, 'utf8')), hasq = theory.carried.includes('charge')
const readings = process.env.READ === 'A' ? { ...AS_WRITTEN, carried: 'is pushed by what it sends' } : AS_WRITTEN
const N = +(process.env.N ?? 28), T0 = 20, T = +(process.env.T ?? 100)
function run(R: number, sA: number, sB: number, bA: string, b: string) {
  const a = -Math.floor(R / 2), c = a + R
  const sig = (s: number) => mode === 'pol' ? { polarity: String(s), ...(hasq ? { charge: String(s) } : {}) } : { polarity: '1', charge: String(s) }
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings, seed: 1, start: { lit: '.197869' },
    sources: [{ name: 'A', points: { at: [`${a},0,0`] }, bright: bA, ...sig(sA) }, { name: 'B', points: { at: [`${c},0,0`] }, bright: b, ...sig(sB) }] } as any)
  const f: any = new Field(w, true); const P = () => w.of.momentum[3] + f.of.push[3] + (f.of.pushl ? f.of.pushl[3] : 0); f.run(T0); const p0 = P(); f.run(T); return (P() - p0) / T
}
for (const b of (process.env.BS ?? '.01,.03,.1').split(',')) for (const R of (process.env.RS ?? '4,6,8,12').split(',').map(Number)) {
  const like = run(R, 1, 1, b, b) - run(R, 1, 1, '0', b), unlike = run(R, 1, -1, b, b) - run(R, 1, -1, '0', b)
  console.log(JSON.stringify({ th, mode, read: process.env.READ ?? 'c0', land: process.env.LAND ?? 'merge', b: +b, R, like, unlike, even: (like + unlike) / 2, odd: (like - unlike) / 2, ratio: (like - unlike) / (like + unlike) }))
}
