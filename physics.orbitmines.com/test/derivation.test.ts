// What follows from the rules, as the editor reads it off the repository's own theorems: every one has its derivation, and what is
// put on the page as HTML is never more than plain mathematics.
import '../server/ray.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { derivation, theorems } from '../server/Repository.ts'

const PLAIN = /^(?:[^<>]|<\/?(?:i|b|sup|sub|span)>|<(?:i|b|sup|sub|span) class="[\w -]*">)*$/
test('every theorem has its derivation, each step that opens one opens one that is there', () => {
  const all = theorems(); assert.ok(all.length > 10)
  for (const t of all) {
    const d = derivation(t.id), results = d.theories.flatMap(x => x.results)
    assert.equal(results.length, t.answers.length, t.id)
    for (const r of results) { assert.ok(r.root && d.panels[r.root], `${t.id} has no derivation`); for (const s of d.panels[r.root].steps) if (s.derive) assert.ok(d.panels[s.derive], `${t.id}: ${s.derive}`) }
    for (const p of Object.values(d.panels)) for (const h of [p.claim, ...p.steps.flatMap(s => [s.html, ...s.work])]) if (h !== undefined) assert.match(h, PLAIN, t.id)
  }
})
test('a theorem says which rules it rests on, and nothing outside the theorems is read', () => {
  assert.ok(theorems().some(t => t.rules.includes('ANNIHILATION')))
  for (const id of ['../server', 'a/b', '', 'x'.repeat(200)]) assert.throws(() => derivation(id))
})
