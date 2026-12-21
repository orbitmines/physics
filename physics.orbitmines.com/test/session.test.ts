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

test('a picture\'s bodies are the session\'s: as laid they are the picture as it is; moved, made heavier or let go, the run is of them', async () => {
  const { seeded, placed } = await import('../session/Picture.ts')
  const laid = [{ x: 0, y: 0, mx: 3e-4, ways: 4096, px: 0, py: 0, moves: false, tag: 1, launch: 'given', ecc: 0 }, { x: 10.4, y: -2.2, mx: 6e-5, ways: 4096, px: 0, py: 1e-5, moves: true, tag: 2, launch: 'orbit', ecc: .1 }]
  const own = seeded(laid); assert.equal(own[1].points.at[0], '10,-2,0'); assert.equal(placed(own, 2), undefined)
  const moved = own.map((s, i) => i ? { ...s, points: { at: ['12,-2,0'] } } : s), run = placed(moved, 2)!
  assert.deepEqual([run[1].x, run[1].y, run[1].launch, run[1].mx], [12, -2, 'orbit', 6e-5]); assert.deepEqual(run[0], laid[0])
  const heavier = placed(own.map((s, i) => i ? { ...s, mass: s.mass! * 2 } : s), 2)!; assert.ok(Math.abs(heavier[1].mx - 2 * own[1].mass! * 3e-4 / 20) < 1e-12)
  const more = placed([...own, { name: 'new', points: { at: ['-5,5,0'] }, bright: '.1', order: 2, mass: 10 }], 2)!; assert.equal(more.length, 3); assert.deepEqual([more[2].x, more[2].y, more[2].mx], [-5, 5, 10 * 3e-4 / 20])
})

test('a tile is not made of a picture that shows nothing', async () => {
  const { blank } = await import('../session/Blank.ts'), n = 480 * 270, data = new Uint8ClampedArray(4 * n).fill(0); for (let i = 0; i < n; i++) data.set([8, 9, 13, 255], 4 * i)
  assert.ok(blank({ data })); for (let i = 0; i < 60; i++) data.set([255, 160, 40, 255], 4 * (1000 + i)); assert.ok(!blank({ data }))
})
