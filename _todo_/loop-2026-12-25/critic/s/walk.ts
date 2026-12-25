// node walk.ts bright mass(or -) ticks seeds: one free body on the rays in the settled vacuum; momentum and place over time
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/critic-wt/physics.orbitmines.com'
const { read } = await import(E + '/ray/Program.ts'); const { AS_WRITTEN, World } = await import(E + '/physics/World.ts'); const { Field } = await import(E + '/physics/Field.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/G.ray`, 'utf8'))
const [b, M, T, seeds, lvl] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5], process.argv[6] ?? 'rays']
for (let seed = 1; seed <= seeds; seed++) {
  const src: any = { name: 'A', points: { at: ['0,0,0'] }, bright: b, moves: true }; if (M !== '-') src.mass = +M
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [12, 12, 12], ends: ['closed', 'closed', 'closed'] }, sources: [src], events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' } })
  const f = lvl === 'field' ? new Field(w, true) : null
  const sp = w.space, out: string[] = [`seed ${seed} mass ${w.of.mass[0]}`]
  const where = () => { let x = 0, y = 0, z = 0, k = 0; for (let n = 0; n < sp.P; n++) if (w.of.source[n] === 0) { x += sp.at[n * 3]; y += sp.at[n * 3 + 1]; z += sp.at[n * 3 + 2]; k++ } return [x / k, y / k, z / k].map(v => +v.toFixed(2)) }
  for (let t = 0; t <= T; t += T / 8) { if (t) (f ? f.run(T / 8) : w.run(T / 8)); out.push(`t${t} p=${Array.from(w.of.momentum.slice(0, 3)).join(',')} at=${where()}`) }
  console.log(out.join(' | '))
}
