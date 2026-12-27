import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { LAWS, AREAS, THEORY_NAMES, asked, setups } from '../session/Laws.ts'
import { measure } from '../session/Measure.ts'
import { PRESETS } from '../session/Presets.ts'

const text = (name: string) => readFileSync(new URL(`../physics/theories/${name}.ray`, import.meta.url), 'utf8')

test('the catalogue: one entry a law, each in an area, with what physics says and where; what is known is of a theory asked', () => {
  assert.equal(new Set(LAWS.map(l => l.id)).size, LAWS.length)
  for (const l of LAWS) {
    assert.ok(AREAS.includes(l.area), l.id); assert.ok(l.physics && l.ref && l.name, l.id)
    for (const [t, k] of Object.entries(l.known ?? {})) { assert.ok(THEORY_NAMES.includes(t) && asked(l, t), `${l.id}: ${t}`); assert.ok(k.research, `${l.id}: where it was found`) }
  }
  // a research pointer that names a file under research/2026-12-25 names one that is there
  for (const l of LAWS) for (const k of Object.values(l.known ?? {})) for (const f of k.research.match(/[\w-]+\/[\w.-]+\.md|REPORT-[\d-]+\.md/g) ?? [])
    assert.ok(existsSync(new URL(`../research/2026-12-25/${f}`, import.meta.url)) || existsSync(new URL(`../${f}`, import.meta.url)), `${l.id}: ${f}`)
})
test('every measured law\'s world can be built and asked of each theory it is asked of (on the rays: the field is the derive\'s to build)', () => {
  for (const l of LAWS) if (l.test) for (const n of THEORY_NAMES) if (asked(l, n)) {
    const [a] = setups(l, text(n)); const m = measure({ ...a, space: { ...a.space, size: [6, 6, 6] } }, { ...l.test.ask, ticks: 2, seeds: 1, level: 'rays', ...(l.test.ask.around ? { around: '0,0,0', from: 0 } : {}) })
    assert.ok(m.rows.length > 0, `${l.id} under ${n}`)
  }
})
test('every law has its picture: what it shows, and a world written to show it, its test\'s world, or none yet (said so)', () => {
  for (const l of LAWS) {
    assert.ok(l.picture?.shows, `${l.id} has no picture`)
    if (l.picture.preset) assert.ok(PRESETS.some(p => p.id === l.picture.preset), `${l.id}: no preset ${l.picture.preset}`)
    if (l.picture.test) assert.ok(l.test, `${l.id}: a test's world as its picture, but no test`)
    if (l.configurable) assert.ok(l.test, `${l.id}: settings in the right panel, but no test to set`)
  }
})
