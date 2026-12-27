import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { LAWS, AREAS, THEORY_NAMES, BUILT, asked, setups } from '../session/Laws.ts'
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
// The laws whose picture's ghost is not drawn yet. It may only shrink: a law added must come with its picture built.
const UNBUILT = new Set([
  'gravity.wep',
  'gravity.bending',
  'gravity.shapiro',
  'gravity.perihelion',
  'gravity.redshift',
  'gravity.flat-curves',
  'gravity.waves',
  'gravity.cosmology',
  'em.coulomb',
  'em.signs',
  'em.charge',
  'em.polarity',
  'em.light',
  'quantum.rydberg',
  'quantum.orbitals',
  'quantum.interference',
  'quantum.uncertainty',
  'quantum.dispersion',
  'quantum.bell',
  'quantum.no-signalling',
  'quantum.bunching',
  'quantum.exclusion',
  'relativity.c',
  'relativity.lorentz',
  'relativity.dilation',
  'relativity.isotropy',
  'conservation.momentum',
  'conservation.heading',
  'conservation.energy',
  'conservation.angular',
  'conservation.second-law',
  'matter.vacuum',
  'matter.stability',
  'gravity.first-law',
  'gravity.superposition',
  'gravity.no-shielding',
  'gravity.shell-theorem',
  'gravity.horizon',
  'em.magnetism',
  'em.quantized',
  'em.radiation-pressure',
  'em.refraction',
  'em.energy-frequency',
  'quantum.born',
  'quantum.lines',
  'quantum.spin',
  'quantum.tunnelling',
  'quantum.blackbody',
  'quantum.antibunching',
  'relativity.aberration',
  'relativity.doppler',
  'relativity.mass-energy',
  'relativity.gravitational-dilation',
  'conservation.detailed-balance',
  'consistency.rays-field',
  'consistency.discrete-continuum',
  'consistency.readings-act',
  'consistency.joins-local',
])
test('every law\'s picture says what the law expects (a ghost) and, where measured, what overlays it; the unbuilt only shrink', () => {
  for (const l of LAWS) {
    assert.ok(l.picture.expect?.kind && l.picture.expect.line, `${l.id}: no ghost of what the law says`)
    if (l.test) assert.ok(l.picture.measure, `${l.id}: measured, but nothing of the measurement drawn over the ghost`)
    if (!BUILT.includes(l.picture.expect.kind)) assert.ok(UNBUILT.has(l.id), `${l.id}: its ghost (${l.picture.expect.kind}) is not built, and it is not a known one`)
  }
})
