import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/critic-wt/physics.orbitmines.com'
const { read } = await import(E + '/ray/Program.ts'); const { off } = await import(E + '/physics/Derivation.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/G.ray`, 'utf8'))
const [N, dx] = process.argv.slice(2).map(Number)
const o = off(theory, N, dx, 40, 40 + 2 * dx + 4)
console.log(JSON.stringify({ N, dx, steady: o.steady, after: o.after.map((v: number) => +(1 - v).toExponential(2)) }))
