// The card's text of the hydrogen preset's field (ways 48, fine 3, XOR+XOR, goes along), made on the CPU: its size, per kernel
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts'), { WebGPU } = await import(W0 + '/languages/WebGPU.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/XOR+XOR.ray', 'utf8')), N = 9
const w: any = new World({ theory, space: { geometry: 'ways', ways: 48, fine: 3, dimension: 3, size: [N, N, N], ends: ['open', 'open', 'open'] }, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [{ name: 'nucleus', points: { where: 'r < .7' }, bright: '.3', polarity: '1', charge: '1' }] } as any)
const f: any = new Field(w), places: any = {}
for (const [n, l] of Object.entries(w.layout) as any) places[n] = { buffer: 'S', at: l.at }; for (const [n, l] of Object.entries(w.fixedLayout) as any) places[n] = { buffer: 'C', at: l.at }
for (const [n, l] of Object.entries(f.layout) as any) places[n] = { buffer: 'F', at: l.at }; for (const n of Object.keys(f.extra)) places[n] ??= { buffer: f.extra[n] instanceof Int32Array ? 'C' : 'F', at: 0 }
const ks = f.kernels.map((k: any) => k.kernel), text = new WebGPU().text(ks, { P: w.space.P, W: w.space.W, S: w.S, WAYS: w.space.WAYS, FINE: w.space.fine ?? 1 }, places)
writeFileSync(process.env.OUT!, text)
const per = ks.map((k: any) => [k.name, new WebGPU().text([k], { P: w.space.P, W: w.space.W, S: w.S, WAYS: w.space.WAYS, FINE: w.space.fine ?? 1 }, places).length]).sort((a: any, b: any) => b[1] - a[1]).slice(0, 6)
console.log(`${ks.length} kernels, ${text.length} chars; largest: ${per.map(([n, l]: any) => `${n} ${l}`).join(', ')}`)
