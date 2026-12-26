import { readFileSync } from 'node:fs'
const app = '/tmp/claude-1000/s/682900924797/scratchpad/hyd-main/physics.orbitmines.com/'
const { electroTheorems } = await import(app + 'physics/ElectroDynamics.ts')
const a = JSON.parse(readFileSync(app + 'derivations/G.json', 'utf8')).electro, b = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const A = JSON.stringify(electroTheorems(a), null, 1).split('\n'), B = JSON.stringify(electroTheorems(b), null, 1).split('\n')
let n = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) { n++; if (n <= 30) console.log('-', A[i]?.slice(0, 220), '\n+', B[i]?.slice(0, 220)) }
console.log(n, 'lines differ of', A.length)
