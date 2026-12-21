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
import { carry, missing } from '../session/Offers.ts'
test('a formula is carried to another dimension: up stays up, what is gone is 0', () => {
  assert.equal(carry('sign(z)', 3, 2), 'sign(y)'); assert.equal(carry('abs(z) < .3', 3, 2), 'abs(y) < .3'); assert.equal(carry('sign(x * y)', 3, 2), 'sign(x * 0)')
  assert.equal(carry('sign(y)', 2, 3), 'sign(z)'); assert.equal(carry('exp(0 - r / 5) * y', 2, 1), 'exp(0 - r / 5) * 0'); assert.equal(carry('x > .9', 3, 1), 'x > .9')
  assert.deepEqual(missing('sign(z) * y', 2), ['z']); assert.deepEqual(missing('sign(z) * y', 1), ['z', 'y']); assert.deepEqual(missing('exp(x)', 1), [])
  for (const D of [1, 2, 3]) for (const f of ['sign(z)', 'abs(z) < .3', 'sign(x * y)', 'noise(x / 5, y / 5, z / 5) > .2']) assert.doesNotThrow(() => formula(carry(f, 3, D)))
})
test('every kind of thing that can be described has words offered for it, in every space', async () => {
  // as in session/Session.ts ABOUTS, which brings the rules with it
  const ABOUTS = ['rule', 'newrule', 'space', 'body', 'newbody', 'start', 'look', 'points', 'setup', 'hand', 'run', 'measure', 'theorem', 'picture', 'data']
  for (const t of spaces) for (const kind of ABOUTS) { const said = examples(kind, t); assert.ok(said.length, `${kind} in ${t.D}D`); if (t.D < 3) for (const s of said) assert.doesNotMatch(s, /\bball\b|\bshell\b|\bmagnets\b/, `${kind} in ${t.D}D: ${s}`) }
})
