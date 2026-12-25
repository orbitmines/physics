// The field's buffers for a hydrogen preset's space (ways 48, fine 3, XOR+XOR, goes along), per point, and scaled to 57³
import { readFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/XOR+XOR.ray', 'utf8')), N = +(process.env.N ?? 9), BIG = 57 ** 3
const w: any = new World({ theory, space: { geometry: 'ways', ways: 48, fine: +(process.env.FINE ?? 3), dimension: 3, size: [N, N, N], ends: ['open', 'open', 'open'] }, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [{ name: 'nucleus', points: { where: 'r < .7' }, bright: '.3', polarity: '1', charge: '1' }] } as any)
const f: any = new Field(w), P = w.space.P, k = BIG / P
const ext = Object.entries(f.extra).reduce((a: number, [, x]: any) => a + (x instanceof Int32Array ? 0 : x.length), 0)
const top = Object.entries(f.layout).map(([n, l]: any) => [n, l.length / P] as [string, number]).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, x]) => `${n} ${x.toFixed(1)}`).join(', ')
console.log(`P ${P}, W ${w.space.W}: field reals ${(f.reals.length * 4 * k / 2 ** 30).toFixed(4)} GiB (${Math.round(f.reals.length * 4 * k)} B) at 57³ (+extra ${(ext * 4 * k / 2 ** 30).toFixed(3)}), world state ${(w.state.byteLength * k / 2 ** 30).toFixed(3)} GB, fixed ${(w.fixed.byteLength * k / 2 ** 30).toFixed(3)} GB; push lists ${['push', 'pushl', 'pushp', 'pushg', 'store'].map(n => f.layout[n] ? `${n} ${f.layout[n].length}` : '').join(' ')}; biggest per point: ${top}`)
