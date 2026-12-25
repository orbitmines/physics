import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/critic-wt/physics.orbitmines.com'
const { read } = await import(E + '/ray/Program.ts'); const { AS_WRITTEN, World } = await import(E + '/physics/World.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/G.ray`, 'utf8'))
for (const r of [0.5, 1.5, 2.5, 3.5, 4.5]) { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [14, 14, 14], ends: ['closed', 'closed', 'closed'] }, sources: [{ name: 'A', points: { where: `x * x + y * y + z * z < ${r * r}` }, bright: '.5' }], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' } })
  let n = 0; for (const s of w.of.source) if (s === 0) n++
  console.log(`r<${r}: points ${n}, inertial mass ${w.of.mass[0]}, mass/points ${(w.of.mass[0] / n).toFixed(3)}, mass/points^(2/3) ${(w.of.mass[0] / n ** (2 / 3)).toFixed(3)}`) }
