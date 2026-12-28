// random() and noise() of a formula are even on a whole-number grid (EVEN24's points): no sign leans.
import test from 'node:test'
import assert from 'node:assert/strict'
import { formula } from '../physics/Formula.ts'

for (const [name, text] of [['random', 'sign(random(x, y, z) - .5)'], ['noise', 'sign(noise(x, y, z))']]) test(`${name}: the mean sign over a 24³ whole-number grid is within 3σ of nought`, () => {
  const f = formula(text); let sum = 0, n = 0
  for (let x = -12; x < 12; x++) for (let y = -12; y < 12; y++) for (let z = -12; z < 12; z++) { sum += f.of(x, y, z, Math.hypot(x, y, z), 0, 0, 0, 0); n++ }
  const mean = sum / n, sigma = 1 / Math.sqrt(n)
  assert.ok(Math.abs(mean) < 3 * sigma, `mean sign ${mean.toFixed(4)} against 3σ ${(3 * sigma).toFixed(4)}`)
})
