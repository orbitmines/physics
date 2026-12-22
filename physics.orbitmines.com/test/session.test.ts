import '../server/ray.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Graph } from '../ray/Graph.ts'
import { World } from '../physics/World.ts'
import { Field } from '../physics/Field.ts'
const { usePreset, setupOf, levelOf } = await import('../session/Session.ts'), { PRESETS } = await import('../session/Presets.ts'), { Runner, momentOf } = await import('../session/Runner.ts')

test('a tile is not made of a picture that shows nothing', async () => {
  const { blank } = await import('../session/Blank.ts'), n = 480 * 270, data = new Uint8ClampedArray(4 * n).fill(0); for (let i = 0; i < n; i++) data.set([8, 9, 13, 255], 4 * i)
  assert.ok(blank({ data })); for (let i = 0; i < 60; i++) data.set([255, 160, 40, 255], 4 * (1000 + i)); assert.ok(!blank({ data }))
})
