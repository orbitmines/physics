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
test('a shape moved holds where it held, moved', async () => {
  const { moved } = await import('../session/Offers.ts'), { place } = await import('../physics/Formula.ts')
  for (const [f, D] of [['r < 3', 3], ['abs(z) < .3 & r < 6', 3], ['abs(r - 8) < .7', 2], ['x > .5 & sign(y) > 0', 2], ['cos(θ) > .5', 3], ['sin(φ) > 0 & r < 5', 3], ['abs(x) < 2', 1], ['hypot(x, y) < 4 & max(x, y) > 1', 2]] as const) {
    const d = [3, -2, 1.5].slice(0, D), was = formula(f), is = formula(moved(f, d, D))
    for (let k = 0; k < 300; k++) { const p = [0, 1, 2].map(i => i < D ? Math.round((Math.sin(k * 7.3 + i * 2.1) * 9) * 2) / 2 : 0), q = p.map((v, i) => v + (d[i] ?? 0))
      assert.equal(is.of(...place(q[0], q[1], q[2], D < 3)), was.of(...place(p[0], p[1], p[2], D < 3)), `${f} moved by ${d} at ${p}`) }
  }
  assert.equal(moved('max(x, 1)', [2, 0, 0], 3), 'max((x - 2), 1)'); assert.equal(moved('r < 3', [0, 0, 0], 3), 'r < 3')
})

test('a body turned over holds where it held, mirrored', async () => {
  const { mirrored } = await import('../session/Offers.ts'), { formula } = await import('../physics/Formula.ts')
  const at = (f: string, x: number, y: number, z: number) => formula(f).of(x, y, z, Math.hypot(x, y, z), Math.acos(z / Math.max(Math.hypot(x, y, z), 1e-9)), Math.atan2(y, x), 0, 0)
  for (const [f, axis, D] of [['sign(z)', 2, 3], ['hypot(x - 3, y) < 2', 0, 2], ['cos(φ) > 0.5', 1, 3], ['x + 2*y', 0, 3], ['θ < 1', 2, 3]] as const)
    for (const p of [[1, 2, 3], [-2, .5, 1], [3, 0, -1]]) { const q = p.map((v, i) => i === axis ? -v : v); assert.ok(Math.abs(at(mirrored(f, axis, D), q[0], q[1], q[2]) - at(f, p[0], p[1], p[2])) < 1e-9, `${f} along ${axis} at ${p}`) }
})

test('a body moved or sized on the world is the same shape there, written as one would', async () => {
  const { moved, scaled, tidy } = await import('../session/Offers.ts')
  const { place } = await import('../physics/Formula.ts'), at = (f: string, x: number, y: number) => formula(f).of(...place(x, y, 0, true))
  const f = 'hypot(x + 12, y) < 2.2', m = moved(f, [5, 3, 0], 2), s = tidy(scaled(f, 2, [-12, 0, 0], 2))
  assert.equal(m, 'hypot(x + 7, (y - 3)) < 2.2')
  assert.equal(s, 'hypot((x + 12) / 2, (y / 2)) < 2.2')
  for (const [x, y] of [[-12, 0], [-10, 1], [-7, 3], [-8, 0], [-15, 0]]) { assert.equal(!!at(m, x + 5, y + 3), !!at(f, x, y)); assert.equal(!!at(s, -12 + (x + 12) * 2, y * 2), !!at(f, x, y)) }
})
