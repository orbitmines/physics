// What is offered is made from what is there (session/Offers.ts): in every space, every offered formula reads, and none speaks of an axis that isn't there.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formula } from '../physics/Formula.ts'
import { examples, lighting, looking, placing, sending, shaping, signs, timing, where, type There } from '../session/Offers.ts'

const spaces: There[] = [1, 2, 3].flatMap(D => [[], ['polarity'], ['polarity', 'charge']].map(carried => ({ D, carried, bodies: 1, joined: false, data: 0 })))
test('every offered formula reads, in every space', () => {
  for (const t of spaces) for (const [f, says] of [...sending(t), ...signs(t), ...lighting(t), ...placing(t), ...looking(t), ...where(t), ...shaping(t, 6), ...timing]) if (f) assert.doesNotThrow(() => formula(f), `${says}: ${f} (D ${t.D})`)
})
test('nothing speaks of an axis the space has not', () => {
  for (const t of spaces) {
    const all = [...sending(t), ...signs(t), ...lighting(t), ...placing(t), ...looking(t), ...where(t), ...shaping(t, 6)].map(x => x[0]).join(' ')
    if (t.D < 3) assert.doesNotMatch(all, /\bz\b/, `D ${t.D}: ${all}`)
    if (t.D < 2) assert.doesNotMatch(all, /\by\b/, `D ${t.D}: ${all}`)
  }
})
test('words offered follow the space and the fields', () => {
  const line = examples('body', { D: 1, carried: [], bodies: 0, joined: false, data: 0 }).join(' '), plane = examples('start', { D: 2, carried: [], bodies: 0, joined: false, data: 0 }).join(' ')
  assert.doesNotMatch(line, /upward|\+/); assert.match(plane, /disc/); assert.doesNotMatch(plane, /ball/)
  assert.doesNotMatch(examples('rule', { D: 3, carried: [], bodies: 0, joined: false, data: 0 }).join(' '), /\+/)
})
