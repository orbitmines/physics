// The graphics card's world is the CPU's, bit for bit: `npm run test:gpu` (Deno has WebGPU without a browser).
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, World, type Setup } from '../physics/World.ts'
import { Device, device } from '../physics/Device.ts'
const gpu = await device(); if (!gpu) { console.log('No graphics card here: nothing was checked'); Deno.exit(0) }
let bad = 0
for (const name of ['G', 'XOR', 'XOR+XOR']) for (const more of [{}, { holds: 'many' }, { holds: 'xor' }, { folds: 'all it holds', lights: 'all it holds' }, { carried: 'goes along and keeps going' }] as Partial<Setup['readings']>[]) {
  const setup: Setup = { theory: read.theory(await Deno.readTextFile(new URL(`../physics/theories/${name}.ray`, import.meta.url))), space: { geometry: 'BCC8', size: [32, 32, 32], ends: ['closed', 'open', 'twisted'] }, start: { lit: '.3' }, events: [], readings: { ...AS_WRITTEN, ...more }, seed: 7,
    sources: [{ points: { where: 'r < 3' }, bright: '.5', polarity: 'sign(z)', charge: '1' }, { points: { at: ['4,4,0'] }, bright: '.3', moves: true, momentum: [3, 0, 0], mass: 6 }] }
  const a = new World(setup), b = new World(setup), d = await Device.of(b, gpu); if (!d) throw new Error('Too large')
  const T = 100; let t = performance.now(); a.run(T); const cpu = performance.now() - t; t = performance.now(); d.run(T); await d.get(); const card = performance.now() - t
  const same = a.hash() === b.hash(); if (!same) bad++
  console.log(same ? '✔' : '✖', name, JSON.stringify(more), `${a.space.P} points, ${T} ticks: CPU ${cpu.toFixed(0)} ms, card ${card.toFixed(0)} ms`); d.end()
}
if (bad) Deno.exit(1)
