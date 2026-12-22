// Every preset runs (test/presets.*.test.ts, a third each, so that they run side by side): made into a session, its world or
// field run a few ticks (one, for the largest) and read as a moment.
import '../server/ray.ts'
import test from 'node:test'
import { Graph } from '../ray/Graph.ts'
import { World } from '../physics/World.ts'
import { Field } from '../physics/Field.ts'
const { PRESETS } = await import('../session/Presets.ts'), { levelOf, setupOf, usePreset } = await import('../session/Session.ts'), { momentOf } = await import('../session/Runner.ts')
export function presets(part: number, of: number) {
  // by size, dealt round, so each third has as much to do
  const all = PRESETS.map(p => { const g = new Graph(); for (const c of usePreset(g, '@a', p)) g.apply(c); return { p, g, n: setupOf(g, '@a').space.size.reduce((a, b) => a * b, 1) } }).sort((a, b) => b.n - a.n)
  for (const { p, g } of all.filter((_, i) => i % of === part)) test(`${p.id} runs`, () => {
    const w = new World(setupOf(g, '@a')), what = levelOf(g, '@a') === 'field' ? new Field(w) : w; what.run(w.space.P > 100_000 ? 1 : 3); momentOf(what)
  })
}
