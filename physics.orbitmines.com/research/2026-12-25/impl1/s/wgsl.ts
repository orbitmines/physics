// The card's text for the new kernels, made on the CPU (nothing run on a card): every kernel of G/XOR/XOR+XOR, rays and field, with bodies
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts'), { WebGPU } = await import(W0 + '/languages/WebGPU.ts')
for (const name of ['G', 'XOR', 'XOR+XOR']) for (const readings of [AS_WRITTEN, { ...AS_WRITTEN, sends: 'every way but its step' }]) {
  const theory = read.theory(readFileSync(W0 + `/physics/theories/${name}.ray`, 'utf8'))
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] }, events: [], readings, seed: 1, start: { lit: '.2' },
    sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.3', polarity: '1', charge: '1' }, { name: 'B', points: { at: ['3,0,0'] }, bright: '.1', moves: true, momentum: [3, 0, 0], mass: 6 }] } as any)
  const f: any = new Field(w)
  for (const [lvl, what] of [['rays', w], ['field', f]] as const) {
    const places: any = {}; for (const [n, l] of Object.entries(w.layout) as any) places[n] = { buffer: 'S', at: l.at }; for (const [n, l] of Object.entries(w.fixedLayout) as any) places[n] = { buffer: 'C', at: l.at }
    if (lvl === 'field') { for (const [n, l] of Object.entries(f.layout) as any) places[n] = { buffer: 'R', at: l.at }; for (const n of Object.keys(f.extra)) places[n] ??= { buffer: f.extra[n] instanceof Int32Array ? 'C' : 'R', at: 0 } }
    const ks = what.kernels.map((k: any) => k.kernel), text = new WebGPU().text(ks, { P: w.space.P, W: w.space.W, S: w.S, WAYS: w.space.WAYS, FINE: w.space.fine ?? 1 }, places)
    const mine = ks.filter((k: any) => /_own0|_own$|_aim|_side|_claim2|_ahead2|_turned|_pushed/.test(k.name)).map((k: any) => k.name)
    writeFileSync(`${process.env.OUT ?? '.'}/${name}.${lvl}.${readings.sends === 'every way but its step' ? 'spare' : 'coin'}.wgsl`, text)
    console.log(name, lvl, readings.sends, `${ks.length} kernels, ${text.length} chars; new: ${mine.join(' ')}`)
  }
}
