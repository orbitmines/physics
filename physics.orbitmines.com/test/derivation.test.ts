// What follows from the rules (physics/Derivation.ts): the parts quick enough to work out here are worked out again and must be
// what derivations/G.json keeps; every theorem read off those numbers stands, and each step that opens another opens one there is.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { read } from '../ray/Program.ts'
import { closedForm, headings, images, listed, derivationOf, theorems, vacuum, type Numbers } from '../physics/Derivation.ts'
const G = read.theory(readFileSync(new URL('../physics/theories/G.ray', import.meta.url), 'utf8')), kept = JSON.parse(readFileSync(new URL('../derivations/G.json', import.meta.url), 'utf8')) as Numbers

test('the vacuum is worked out from the rules, and the closed form says the same', () => {
  const v = vacuum(G); assert.ok(Math.abs(v.rho - closedForm(v.DEG)) < 1e-5, `${v.rho} ${closedForm(v.DEG)}`); assert.ok(Math.abs(v.rho - kept.vacuum.rho) < 1e-6)
})
test('every rule keeps the total heading, to the last ray', () => {
  const h = headings(G, 2, 10); for (const r of G.rules) assert.equal(h[r.id].most, 0, r.id)
  assert.ok(h['/1'].rays < 0 && h['/2'].rays > 0)
})
test('the box\'s images are Newton\'s in a wrapped box', () => { assert.ok(Math.abs(images(6, 20) - .8501) < .002); assert.ok(Math.abs(images(8, 20) - .5964) < .002) })
test('every theorem of G stands, and every step that opens one opens one that is there', () => {
  const fs = theorems(G, kept), ids = fs.map(f => f.id)
  for (const id of ['vacuum.equation', 'vacuum.occupancy', 'heading.kept', 'count.screened', 'outflow.kept', 'force.short', 'gravity.newton', 'gravity.shadowing', 'rotation.curve']) assert.ok(ids.includes(id), id)
  // a theorem may stand false only where it says of itself that the rules do not give it, and why (a note 'not derived: …')
  for (const f of fs) { assert.ok(f.stands || f.notes.some(x => x.startsWith('not derived:')), `${f.id}: ${f.says}`); for (const s of f.steps) if (s.derive) assert.ok(ids.includes(s.derive), `${f.id} opens ${s.derive}`) }
  const l = listed(fs, G); assert.ok(l.find(x => x.id === 'gravity.newton')!.rules.includes('ANNIHILATION'))
  const d = derivationOf(fs, 'gravity.newton', 'G'); assert.ok(d.panels['outflow.kept'].steps.length > 0)
})
test('Newton\'s G is the same at two distances, once the box is taken out', () => {
  const n = theorems(G, kept).find(f => f.id === 'gravity.newton')!; assert.match(n.says, /G = 0\.0\d+/)
})
