// prototype vs main: same seed, the same state when nothing is charged; and the box's total charge kept when something is
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const [M, A] = [process.env.MAIN, process.env.PROTO]
const run = async (APP, th, charged) => {
  const { read } = await import(APP + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(APP + 'physics/World.ts')
  const theory = read.theory(readFileSync(th, 'utf8'))
  const space = { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [17, 17, 17], ends: ['wrap', 'wrap', 'wrap'] }
  const events = charged ? [{ tick: 3, edit: { do: 'light', points: { where: 'x * x + y * y + z * z < 4' }, polarity: -1, charge: -1, ways: 'i - 3 * floor(i / 3) == 0' } }] : []
  const sources = [{ name: 'body', points: { where: '(x - 1) * (x - 1) + y * y + z * z < .3' }, bright: '.3', polarity: '1', charge: '0' }]
  const w = new World({ theory, space, events, readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 5, start: { lit: '.2' }, sources })
  const out = []
  for (let t = 1; t <= 40; t++) { w.run(1); if (t % 10 === 0) { let q = 0, p = 0, n = 0; for (let x = 0; x < w.of.active.length; x++) if (w.of.active[x]) { q += w.of.charge[x]; p += w.of.polarity[x]; n++ } out.push(`t${t} charge ${q} pol ${p} lit ${n}`) } }
  return { hash: createHash('sha1').update(new Uint8Array(w.state.buffer, w.state.byteOffset, w.state.byteLength)).digest('hex').slice(0, 12), out }
}
const th = process.env.MAIN + 'physics/theories/XOR+XOR.ray', tp = process.env.PULL
const a = await run(M, th, false), b = await run(A, tp, false)
console.log('uncharged: main', a.hash, 'prototype', b.hash, a.hash === b.hash ? 'IDENTICAL' : 'DIFFER')
const c = await run(M, th, true), d = await run(A, tp, true)
console.log('charged, main:', c.out.join(' | ')); console.log('charged, prototype:', d.out.join(' | '))
