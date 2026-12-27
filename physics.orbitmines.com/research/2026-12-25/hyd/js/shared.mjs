import { readFileSync } from 'node:fs'
const APP = process.env.APP, { sharedField, theoryOf } = await import(APP + 'physics/ElectroDynamics.ts')
const th = theoryOf(readFileSync(process.env.THEORY ?? APP + 'physics/theories/XOR+XOR.ray', 'utf8'))
const s = sharedField(th); console.log(JSON.stringify(s), 'ratio', (s.shared / s.own).toFixed(3))
