import '../server/ray.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Graph } from '../ray/Graph.ts'
import { World } from '../physics/World.ts'
import { Field } from '../physics/Field.ts'
const { usePreset, setupOf, levelOf } = await import('../session/Session.ts'), { PRESETS } = await import('../session/Presets.ts'), { Runner, momentOf } = await import('../session/Runner.ts')

test('every preset runs', () => {
  for (const p of PRESETS) {
    const g = new Graph(); for (const c of usePreset(g, '@a', p)) g.apply(c)
    try { const w = new World(setupOf(g, '@a')), what = levelOf(g, '@a') === 'field' ? new Field(w) : w; what.run(3); momentOf(what) } catch (e) { throw new Error(`${p.id}: ${(e as Error).message}`) }
  }
})
test('a runner goes to a tick, back, and through one rule at a time; each time the same world', async () => {
  const g = new Graph(); for (const c of usePreset(g, '@a', PRESETS.find(p => p.id === 'gravity.rest')!)) g.apply(c)
  const setup = setupOf(g, '@a'); let failed = ''; const r = new Runner(() => { }, e => { failed = e }, false)
  await r.load(setup, 'rays'); await r.to(20); const a = (r.worlds[0] as World).hash(); await r.to(12); const w = new World(setup); w.run(12); assert.equal((r.worlds[0] as World).hash(), w.hash()); await r.to(20); assert.equal((r.worlds[0] as World).hash(), a)
  for (let k = 0; k < setup.theory.rules.length; k++) await r.rule(); assert.equal(r.tick, 21); w.run(9); assert.equal((r.worlds[0] as World).hash(), w.hash())
  // Something done by hand at a tick is part of the setup: from then on the world is the one that has it.
  const more = { ...setup, events: [{ tick: 21, edit: { do: 'light' as const, points: { where: 'x > 8' } } }] }; await r.load(more, 'rays'); await r.to(25)
  const v = new World(more); v.run(25); assert.equal((r.worlds[0] as World).hash(), v.hash()); assert.equal(failed, ''); r.stop()
})
