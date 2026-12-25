// node ballflow.ts N b r...: field; a held solid ball of radius r sending b on every way; the net ray current out through the cube |x|max = R, less the empty twin
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/critic-wt/physics.orbitmines.com'
const { read } = await import(E + '/ray/Program.ts'); const { AS_WRITTEN, World } = await import(E + '/physics/World.ts'); const { Field } = await import(E + '/physics/Field.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/G.ray`, 'utf8'))
const [N, b] = [+process.argv[2], process.argv[3]], rs = process.argv.slice(4).map(Number)
const make = (r: number, bb: string) => { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, sources: bb === '0' ? [] : [{ name: 'A', points: { where: `x * x + y * y + z * z < ${r * r}` }, bright: bb }], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } }); const f: any = new Field(w); f.run(60); return { w, f } }
const O = make(0, '0')
for (const r of rs) { const A = make(r, b), s = A.w.space, W = s.W, d = A.f.of.f0, e = O.f.of.f0, far = (x: number[]) => Math.max(...x.map(Math.abs))
  let n0 = 0; for (const q of A.w.of.source) if (q === 0) n0++
  const flows: string[] = []
  for (let R = Math.ceil(r) + 2; R <= N / 2 - 2; R++) { let flow = 0
    for (let n = 0; n < s.P; n++) { const x = [0, 1, 2].map(i => s.at[n * 3 + i]), inside = far(x) <= R
      for (let k = 0; k < W; k++) { const y = x.map((v, i) => v + s.offset[k * 3 + i]), into = far(y) <= R; if (inside && !into) flow += d[n * W + k] - e[n * W + k]; if (!inside && into) flow -= d[n * W + k] - e[n * W + k] } }
    flows.push(`R${R}:${flow.toFixed(4)}`) }
  console.log(`r<${r} points ${n0} m_i ${A.w.of.mass[0]} | ${flows.join(' ')}`) }
