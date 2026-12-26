import { readFileSync, writeFileSync } from 'node:fs'
const app = process.env.APP ?? '/tmp/claude-1000/s/682900924797/scratchpad/hyd-main/physics.orbitmines.com/'
const { electro } = await import(app + 'physics/ElectroDynamics.ts')
const text = (name: string) => readFileSync(app + `physics/theories/${name}.ray`, 'utf8')
const t = Date.now(), n = electro({ XOR: text('XOR'), EM: text('XOR+XOR') })
writeFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/s19/em21_' + (process.env.TAG ?? 'x') + '.json', JSON.stringify(n, null, 1))
console.log('done', ((Date.now() - t) / 1000).toFixed(0), 's')
