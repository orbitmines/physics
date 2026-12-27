import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, World, type Setup } from '../physics/World.ts'
import { measure, checked, plateau, edges, active, matched, identity, twin, floor } from '../session/Measure.ts'

const theory = (name: string) => read.theory(readFileSync(new URL(`../physics/theories/${name}.ray`, import.meta.url), 'utf8'))
const setup = (x: Partial<Setup> = {}): Setup => ({ theory: theory('G'), space: { geometry: 'EVEN24', size: [10, 10, 10], ends: ['open', 'open', 'open'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, ...x })

test('a reading with a failed check says so, and only one with none passes', () => {
  const good = checked(.5, [plateau([1, 1, 1, 1, 1, 1, 1, 1])]), bad = checked(.5, [plateau([1, 2, 3, 4, 5, 6, 7, 8]), { name: 'edges', ok: null, says: 'no place read' }])
  assert.equal(good.ok, true); assert.equal(good.says, '0.5')
  assert.equal(bad.ok, false); assert.deepEqual(bad.failed, ['plateau']); assert.match(bad.says, /^0\.5 \(unchecked: still rising/)
})
test('plateau: settled, still rising, still falling, too short', () => {
  assert.equal(plateau([5, 3, 2, 1.5, 1.01, 1, 1, 1]).ok, true)
  assert.match(plateau([1, 2, 3, 4, 5, 6, 7, 8]).says, /still rising/)
  assert.match(plateau([8, 7, 6, 5, 4, 3, 2, 1]).says, /still falling/)
  assert.match(plateau([1, 1, 1]).says, /too few/)
})
test('edges: how near a read is to an open end, and where the box wraps, the source\'s image', () => {
  const open = new World(setup()).space, n = (s: typeof open, k: string) => s.index(k)
  assert.equal(edges(open, [n(open, '0,0,0')]).ok, true, edges(open, [n(open, '0,0,0')]).says)
  assert.equal(edges(open, [n(open, '3,0,0')]).ok, false)
  const wrapped = new World(setup({ space: { geometry: 'EVEN24', size: [10, 10, 10], ends: ['closed', 'closed', 'closed'] } })).space
  const near = edges(wrapped, [n(wrapped, '1,0,0')], { from: n(wrapped, '0,0,0') }), far = edges(wrapped, [n(wrapped, '4,0,0')], { from: n(wrapped, '0,0,0') })
  assert.equal(near.ok, true, near.says); assert.equal(far.ok, false, far.says); assert.match(far.says, /wraps on xyz/)
})
test('active: a reading of /t that changes the world passes, the same reading twice cannot', () => {
  const hash = (trades: Setup['readings']['trades']) => { const w = new World(setup({ readings: { ...AS_WRITTEN, trades }, start: { lit: '.1 + .1 * sin(tau * x / 10)' } })); w.run(4); return w.hash() }
  assert.equal(active(hash('one a point'), hash('every match')).ok, true)
  assert.equal(active(hash('every match'), hash('every match')).ok, false)
  assert.equal(active(1.0, 1.0000001, { tolerance: 1e-3 }).ok, false)
})
test('matched: a place that is no point of the space fails, as it would vanish from a source', () => {
  const s = new World(setup({ space: { geometry: 'ways', ways: 48, fine: 2, dimension: 3, size: [8, 8, 8], ends: ['open', 'open', 'open'] } })).space
  assert.equal(matched(s, [s.key(0), s.key(5)]).ok, true)
  assert.equal(matched(s, ['0.5,0,0']).ok, false)
})
test('identity, twin and floor', () => {
  const w = new World(setup()), f = new World(setup({ follow: true }))
  assert.equal(identity(w, false).ok, null); assert.equal(identity(w, true).ok, false); assert.equal(identity(f, true).ok, true)
  const a = setup({ sources: [{ points: { at: ['0,0,0'] }, bright: '.1' }] }), b = setup()
  assert.equal(twin(a, b).ok, true); assert.equal(twin(a, { ...b, seed: 2 }).ok, false); assert.equal(twin(a, { ...b, start: { lit: '.2' } }).ok, false)
  assert.equal(floor(.01, { seeds: [.0, .002, -.001, .001] }).ok, true)
  assert.equal(floor(.001, { seeds: [.0, .002, -.001, .001] }).ok, false)
  assert.equal(floor(.01, { mirror: [[1, 1.0001], [2, 2.0001]] }).ok, true)
  assert.equal(floor(.01, {}).ok, false)
})
test('a measurement comes with its checks', () => {
  const m = measure(setup({ sources: [{ points: { at: ['0,0,0', '9.5,0,0'] }, bright: '.1' }] }), { ticks: 8, around: '0,0,0' })
  const by = Object.fromEntries((m.checks ?? []).map(c => [c.name, c]))
  assert.equal(by.matched.ok, false, by.matched.says); assert.equal(by.edges.ok, true, by.edges.says); assert.ok(by.plateau, 'no plateau check'); assert.equal(by.floor.ok, null)
})
