// What is kept beside the seed (server/Edits.ts): next to the Ray that declares the picture, read back, and gone when nothing is changed.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const root = mkdtempSync(join(tmpdir(), 'edits-')); mkdirSync(join(root, 'implementation/physics.ray/theories/T'), { recursive: true })
const ray = join(root, 'implementation/physics.ray/theories/T/T.ray'), seed = 'theory T\n  visual "p.one" () => P.one\n'; writeFileSync(ray, seed)
process.env.REPOSITORY = root
const edits = await import('../server/Edits.ts')

test('kept next to the Ray that declares it, the Ray untouched', () => {
  assert.equal(edits.pathOf('p.one'), 'implementation/physics.ray/theories/T/p.one.edits.json')
  edits.write({ id: 'p.one', look: { layers: { 'own|words': { dx: 3 } } }, split: ['P.a'], params: { setup: { A: 2 } } })
  const kept = edits.read('p.one')!; assert.deepEqual(kept.look, { layers: { 'own|words': { dx: 3 } } }); assert.deepEqual(kept.params, { setup: { A: 2 } }); assert.deepEqual(kept.split, ['P.a'])
  assert.equal(readFileSync(ray, 'utf8'), seed)
})
test('nothing changed: the seed alone again', () => {
  edits.write({ id: 'p.one', look: { layers: {} }, params: {} }); assert.equal(existsSync(join(root, 'implementation/physics.ray/theories/T/p.one.edits.json')), false); assert.equal(edits.read('p.one'), undefined)
})
test('a picture no Ray declares is refused, and so is a name that is not one', () => {
  assert.throws(() => edits.write({ id: 'nowhere', look: { order: ['a'] } }), /No Ray file/); assert.throws(() => edits.pathOf('../x'), /Not a picture/)
})
