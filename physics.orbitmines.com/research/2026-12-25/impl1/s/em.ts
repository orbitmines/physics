import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0!
const { electro } = await import(W0 + '/physics/ElectroDynamics.ts')
const text = (n: string) => readFileSync(W0 + `/physics/theories/${n}.ray`, 'utf8')
const e = electro({ XOR: text('XOR'), EM: text('XOR+XOR') }); writeFileSync(process.env.OUT ?? 'em.now.json', JSON.stringify(e))
const a = JSON.parse(readFileSync(W0 + '/derivations/G.json', 'utf8')).electro
console.log('same as committed:', JSON.stringify(a) === JSON.stringify(e), Object.keys(e).map(k => `${k} ${JSON.stringify(a[k]) === JSON.stringify(e[k])}`).join(' '))
