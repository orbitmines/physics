import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { read, type Theory } from '../ray/Program.ts'
import { draw, drawing, type Drawing } from '../session/Drawing.ts'
import { AS_WRITTEN, World } from '../physics/World.ts'
const theory = (name: string) => read.theory(readFileSync(new URL(`../physics/theories/${name}.ray`, import.meta.url), 'utf8'))
const of = (t: Theory, over: string) => { const i = t.rules.findIndex(r => r.over === over); return [i, drawing(t, i)] as const }
const runs = (t: Theory, many = false) => { const w = new World({ theory: t, space: { geometry: 'FCC12', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] }, sources: [{ points: { at: ['0,0,0'] }, bright: '.5' }], events: [], readings: { ...AS_WRITTEN, holds: many ? 'many' : 'one' }, seed: 3, start: { lit: '.3' } }); w.run(12); return w }

test('the drawings say what the rules do', () => {
  const [, g] = of(theory('G'), 'Edge'); assert.deepEqual(g, { of: 'meet', behind: true, cases: [{ a: 1, b: 1, goes: ['gone', 'gone'], flips: [false, false], space: 'fold', often: 10 }] })
  const [, x] = of(theory('XOR'), 'Edge') as readonly [number, Extract<Drawing, { of: 'meet' }>]; assert.deepEqual(x.cases.map(c => [c.goes[0], c.space]), [['back', 'grow'], ['back', 'grow'], ['gone', 'fold']])
  assert.deepEqual(of(theory('XOR'), 'Vertex')[1], { of: 'make', lit: true, sign: 'one', back: true })
  for (const n of ['G', 'XOR', 'XOR+XOR']) { const t = theory(n); assert.equal(t.rules.map((_, i) => drawing(t, i)).filter(Boolean).length, n === 'G' ? 5 : 4, n) }
})
test('a drawing changed and read again is the drawing', () => {
  const t = theory('XOR'), [i, d] = of(t, 'Edge') as readonly [number, Extract<Drawing, { of: 'meet' }>], options = ['gone', 'on', 'back'] as const
  for (const p of options) for (const q of options) for (const space of ['fold', 'grow', 'stay'] as const) for (const often of [10, 3]) {
    if (often < 10 && p === 'on' && q === 'on' && space === 'stay') continue
    const next = { ...d, behind: false, cases: [d.cases[0], d.cases[1], { ...d.cases[2], goes: [p, q] as [typeof p, typeof q], space, often }] }, drawn = draw(t, i, next); assert.deepEqual(drawing(drawn, i), next, `${p} ${q} ${space} ${often}`)
  }
})
test('turning back drawn into G marks the ray, and the mark is heeded', () => {
  const t = theory('G'), [i, d] = of(t, 'Edge') as readonly [number, Extract<Drawing, { of: 'meet' }>], next = draw(t, i, { of: 'meet', behind: false, cases: [{ ...d.cases[0], goes: ['back', 'back'], space: 'stay' }] })
  assert(next.fields.some(f => f.name === 'bounced')); const only = { ...next, rules: next.rules.filter(r => ['/1', '/c', '/4'].includes(r.id)) }, w = runs(only, true), was = new World(w.setup).count('active'); assert.equal(w.count('active'), was, 'rays that only turn back are never lost')
})
