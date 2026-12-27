// node wep.ts N dx bA bB...: field level; the pull on held B from A (A on minus A dark), and B's inertial mass as the World sets it
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/critic-wt/physics.orbitmines.com'
const { read } = await import(E + '/ray/Program.ts'); const { AS_WRITTEN, World } = await import(E + '/physics/World.ts'); const { Field } = await import(E + '/physics/Field.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/${process.env.TH ?? 'G'}.ray`, 'utf8'))
const [N, dx, bA] = process.argv.slice(2, 5).map(Number), bBs = process.argv.slice(5)
const point = (x: number) => ({ where: `(x - ${x}) * (x - ${x}) + y * y + z * z < .5` })
const xa = -Math.floor(dx / 2), xb = xa + dx
const run = (A: string, B: string) => {
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, sources: [{ name: 'A', points: point(xa), bright: A }, { name: 'B', points: point(xb), bright: B }], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } })
  const f: any = new Field(w, true), p = () => w.of.momentum[3] + f.of.push[3]; f.run(30); const a = p(); f.run(60); return { F: -(p() - a) / 60, m: w.of.mass[1] }
}
for (const bB of bBs) { const on = run(String(bA), bB), off = run('0', bB), F = on.F - off.F; console.log(JSON.stringify({ bB, F, perB: F / +bB, mi: on.m, accel: F / on.m })) }
