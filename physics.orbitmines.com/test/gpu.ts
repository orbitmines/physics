// The graphics card's world is the CPU's, bit for bit: `npm run test:gpu` (Deno has WebGPU without a browser).
// One after the other: several at once take the card from each other, and then some are not checked at all.
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, World, type Setup } from '../physics/World.ts'
import { Field } from '../physics/Field.ts'
import { Device, device } from '../physics/Device.ts'
const gpu = await device(); if (!gpu) { console.log('No graphics card here: nothing was checked'); Deno.exit(2) }
let bad = 0; const NAMES = Deno.args.length ? Deno.args : ['G', 'XOR', 'XOR+XOR']
for (const name of NAMES) for (const more of [{}, { holds: 'many' }, { holds: 'xor' }, { folds: 'all it holds', lights: 'all it holds' }, { carried: 'goes along and keeps going' }, { carried: 'is pushed' }] as Partial<Setup['readings']>[]) {
  const setup: Setup = { theory: read.theory(await Deno.readTextFile(new URL(`../physics/theories/${name}.ray`, import.meta.url))), space: { geometry: 'BCC8', size: [32, 32, 32], ends: ['closed', 'open', 'twisted'] }, start: { lit: '.3' }, events: [], readings: { ...AS_WRITTEN, ...more }, seed: 7,
    sources: [{ points: { where: 'r < 3' }, bright: '.5', polarity: 'sign(z)', charge: '1' }, { points: { at: ['4,4,0'] }, bright: '.3', moves: true, momentum: [3, 0, 0], mass: 6 }] }
  const a = new World(setup), b = new World(setup), d = await Device.of(b, gpu); if (!d) throw new Error('Too large')
  const T = 40; let t = performance.now(); a.run(T); const cpu = performance.now() - t; t = performance.now(); d.run(T); await d.get(); const card = performance.now() - t
  // What the bodies carry is added to by many rays at once: on the card that must be one add, not the last one written.
  const same = a.hash() === b.hash() && a.of.momentum.every((v, i) => v === b.of.momentum[i]); if (!same) bad++
  console.log(same ? '✔' : '✖', name, JSON.stringify(more), `${a.space.P} points, ${T} ticks: CPU ${cpu.toFixed(0)} ms, card ${card.toFixed(0)} ms`); d.end()
}
// The space every physics run is on (EVEN24), for longer than the S hold takes to settle (HOLD 256), with a moving body heavy
// enough that a0 m / g passes what 32 bits hold unless it is stopped first (Kernel.ts holding, HELD_MOST).
{
  const setup: Setup = { theory: read.theory(await Deno.readTextFile(new URL('../physics/theories/G.ray', import.meta.url))), space: { geometry: 'EVEN24', size: [16, 16, 16], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.197869' }, events: [], readings: AS_WRITTEN, seed: 7,
    sources: [{ points: { where: 'r < 1.6' }, bright: '.3' }, { points: { at: ['4,0,0'] }, bright: '.05', moves: true, momentum: [0, 400, 0], mass: 9000 }] }
  const a = new World(setup), b = new World(setup), d = await Device.of(b, gpu); if (!d) throw new Error('Too large')
  const T = 300; let t = performance.now(); a.run(T); const cpu = performance.now() - t; t = performance.now(); d.run(T); await d.get(); const card = performance.now() - t
  const same = a.hash() === b.hash() && ['momentum', 'hold_p', 'owed_p'].every(k => a.of[k].every((v: number, i: number) => v === b.of[k][i])); if (!same) bad++
  console.log(same ? '✔' : '✖', 'G, EVEN24, held, a moving body of mass 9000', `${a.space.P} points, ${T} ticks: CPU ${cpu.toFixed(0)} ms, card ${card.toFixed(0)} ms`); d.end()
}
// A body pushed where its points sink (`is pushed`) is moved on the card by the field's own mean, as on the CPU.
for (const name of NAMES) for (const [geometry, carried] of [['BCC8', 'goes along'], ['ways', 'goes along'], ['BCC8', 'is pushed']] as const) {
  const setup: Setup = { theory: read.theory(await Deno.readTextFile(new URL(`../physics/theories/${name}.ray`, import.meta.url))), space: { geometry, ways: 12, fine: 2, size: [24, 24, 24], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.3 + .1 * sin(x / 2)' }, events: [], readings: { ...AS_WRITTEN, carried }, seed: 7, sources: [{ points: { where: 'r < 2' }, bright: '.5', polarity: 'sign(z)', charge: '1' }, ...(carried === 'is pushed' ? [{ points: { where: '(x - 5) * (x - 5) + y * y + z * z < 3' }, bright: '.5', moves: true, mass: 4 }] : [])] }
  const a = new Field(new World(setup)), b = new Field(new World(setup)), d = await Device.of(b, gpu); if (!d) throw new Error('Too large')
  const T = 10; let t = performance.now(); a.run(T); const cpu = performance.now() - t; t = performance.now(); d.run(T); await d.get(); const card = performance.now() - t
  let far = 0; for (const s of a.species) for (let i = 0; i < a.of.f0.length; i++) far = Math.max(far, Math.abs(a.of[s.name][i] - b.of[s.name][i]))
  // Evenly spread ways can be equally good to be steered onto, and the card, which rounds sooner, then picks the other one.
  const near = name === 'XOR+XOR' && geometry === 'ways' ? 2e-2 : 1e-3
  // A body of many points is pushed by all of them: on the card each point keeps its own share and the body gathers them, so none is lost.
  let pushed = 0; for (let i = 0; i < a.of.push.length; i++) pushed = Math.max(pushed, Math.abs(a.of.push[i] - b.of.push[i])); for (let i = 0; i < a.world.of.momentum.length; i++) pushed = Math.max(pushed, Math.abs(a.world.of.momentum[i] - b.world.of.momentum[i]))
  if (!(pushed < 1e-3)) bad++; console.log(pushed < 1e-3 ? '✔' : '✖', `the push on its bodies: at most ${pushed.toExponential(1)} apart`)
  if (!(far < near)) bad++; console.log(far < near ? '✔' : '✖', `the field of ${name}, ${geometry}, ${carried}: at most ${far.toExponential(1)} apart after ${T} ticks, ${(a.count() / a.of.f0.length).toFixed(3)} lit; CPU ${cpu.toFixed(0)} ms, card ${card.toFixed(0)} ms`); d.end()
}
if (bad) Deno.exit(1)
