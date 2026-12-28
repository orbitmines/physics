// per-pass change of the lit share on the settled rays and on the settled field (HERE, TH): which rule's lowering parts the levels
import { readFileSync } from 'node:fs'
const here = process.env.HERE, { read } = await import(here + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(here + '/physics/World.ts'), { Field } = await import(here + '/physics/Field.ts')
const th = read.theory(readFileSync(here + `/physics/theories/${process.env.TH}.ray`, 'utf8'))
const setup = () => ({ theory: th, space: { geometry: 'EVEN24', size: [12, 12, 12], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.2' }, sources: [] })
const wr = new World(setup()), fw = new World(setup()), fd = new Field(fw)
let ways = 0; for (let r = 0; r < wr.space.P * wr.space.W; r++) if (wr.space.across[r] >= 0 && wr.of.there[Math.floor(r / wr.space.W)]) ways++
const lv = [{ name: 'rays', x: wr, n: () => wr.count('active') }, { name: 'field', x: fd, n: () => fd.count() }]
for (const L of lv) { L.x.run ? L.x.run(100) : null; if (!L.x.run) for (let i = 0; i < 100 * th.rules.length; i++) L.x.step() }
const T = 60
for (const L of lv) { const d = th.rules.map(() => 0); let rho = 0
  for (let t = 0; t < T; t++) { rho += L.n() / ways; for (let i = 0; i < th.rules.length; i++) { const a = L.n(); L.x.step(); d[i] += (L.n() - a) / ways } }
  console.log(process.env.TH, L.name.padEnd(5), 'rho', (rho / T).toFixed(4), th.rules.map((r, i) => `${r.id} ${(d[i] / T).toFixed(5)}`).join('  ')) }
