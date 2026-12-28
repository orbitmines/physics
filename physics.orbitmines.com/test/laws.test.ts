import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { LAWS, AREAS, THEORY_NAMES, BUILT, HAS, asked, ofLaw, setups } from '../session/Laws.ts'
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
test('a law is asked of every theory that has what it needs, and of no other: its theories follow from its needs, not a list', () => {
  for (const l of LAWS) {
    assert.ok(!('of' in l), `${l.id}: its theories are not listed by hand: say what it needs (needs: polarity, charge)`)
    for (const t of THEORY_NAMES) assert.equal(asked(l, t), (l.needs ?? []).every(n => HAS[t].includes(n)), `${l.id} under ${t}`)
    // atoms are of the charge's cloud round a nucleus (XOR+XOR's)
    if (l.area === 'atoms') assert.ok(l.needs?.includes('charge'), `${l.id}: an atom needs charge`)
    // what research found is of a theory it applies to
    for (const t of Object.keys(l.known ?? {})) assert.ok(ofLaw(l).includes(t), `${l.id}: research's ${t} verdict, but ${t} has not what it needs`)
    assert.ok(ofLaw(l).length > 0, `${l.id}: no theory has what it needs`)
  }
  // the general theories are asked at least what G is
  for (const l of LAWS) if (asked(l, 'G')) assert.ok(asked(l, 'XOR') && asked(l, 'XOR+XOR'), `${l.id}`)
})

test('every measured law\'s world can be built and asked of each theory it is asked of (on the rays: the field is the derive\'s to build)', () => {
  for (const l of LAWS) if (l.test) for (const n of THEORY_NAMES) if (asked(l, n)) {
    const [a] = setups(l, text(n)); const m = measure({ ...a, space: { ...a.space, size: [6, 6, 6] } }, { ...l.test.ask, ticks: 2, seeds: 1, level: 'rays', ...(l.test.ask.around ? { around: '0,0,0', from: 0 } : {}), ...(l.test.ask.clicks ? { clicks: ['0,0,0'] } : {}) })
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
  'matter.more-vacuum-near-mass', // new 2026-12-28, the user's picture
  'gravity.redshift-fall', // new 2026-12-28
  'gravity.ppn-gamma', // new 2026-12-28, not measurable yet
  'relativity.mansouri-sexl', // new 2026-12-28, not measurable yet
  'gravity.btfr', // new 2026-12-28, not measurable yet
  'gravity.efe', // new 2026-12-28, not measurable yet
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
  'em.light',
  'quantum.rydberg',
  'quantum.orbitals',
  'quantum.interference',
  'quantum.uncertainty',
  'quantum.dispersion',
  'quantum.bell',
  'quantum.tsirelson', // new 2026-12-28, the same dial as quantum.bell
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
  'gravity.masses',
  'gravity.strong-equivalence',
  'gravity.kepler',
  'gravity.aberration',
  'gravity.tides',
  'gravity.lensing',
  'gravity.frame-dragging',
  'gravity.geodetic',
  'gravity.wave-emission',
  'gravity.birkhoff',
  'gravity.hubble',
  'gravity.cmb',
  'gravity.bbn',
  'gravity.structure',
  'gravity.rar',
  'gravity.a0-cosmic',
  'gravity.solar-a0',
  'gravity.bullet-cluster',
  'em.unscreened',
  'em.hierarchy',
  'em.superposition',
  'em.lorentz-force',
  'em.induction',
  'em.nondispersion',
  'em.radiation',
  'em.polarisation',
  'em.reflection',
  'em.diffraction',
  'em.aharonov-bohm',
  'em.monopoles',
  'quantum.superposition',
  'quantum.de-broglie',
  'quantum.discrete-spectrum',
  'quantum.zero-point',
  'quantum.casimir',
  'quantum.photoelectric',
  'quantum.compton',
  'quantum.hom',
  'quantum.bose-condensation',
  'quantum.fermi-dirac',
  'quantum.contextuality',
  'quantum.measurement',
  'quantum.decoherence',
  'quantum.zeno',
  'quantum.unitarity',
  'quantum.lamb-shift',
  'quantum.electron-g2',
  'quantum.muon-g2',
  'atoms.degeneracy',
  'atoms.madelung',
  'atoms.exceptions',
  'atoms.ionization',
  'atoms.radii',
  'atoms.bohr-radius',
  'atoms.spectral-lines',
  'atoms.fine-structure',
  'atoms.hyperfine',
  'atoms.selection-rules',
  'atoms.lifetimes',
  'atoms.zeeman',
  'atoms.stark',
  'atoms.moseley',
  'atoms.hund',
  'atoms.helium',
  'chemistry.h2',
  'chemistry.valence',
  'chemistry.bond-angles',
  'chemistry.ionic',
  'chemistry.van-der-waals',
  'chemistry.chirality',
  'chemistry.electronegativity',
  'chemistry.arrhenius',
  'matter.extensivity',
  'matter.sound',
  'matter.viscosity',
  'matter.turbulence',
  'matter.brownian',
  'matter.diffusion',
  'matter.phase-transitions',
  'matter.crystals',
  'matter.heat-capacity',
  'matter.conductors',
  'matter.superconductivity',
  'matter.superfluidity',
  'matter.quantum-hall',
  'matter.magnetic-materials',
  'nuclear.binding',
  'nuclear.magic-numbers',
  'nuclear.valley',
  'nuclear.range',
  'nuclear.decay-law',
  'nuclear.decay-types',
  'nuclear.geiger-nuttall',
  'nuclear.fission',
  'nuclear.fusion',
  'nuclear.deuteron',
  'nuclear.isospin',
  'particles.spectrum',
  'particles.mass-ratio',
  'particles.charges',
  'particles.antimatter',
  'particles.antimatter-gravity',
  'particles.cpt',
  'particles.parity-violation',
  'particles.cp-violation',
  'particles.weak',
  'particles.neutron-lifetime',
  'particles.neutrino-oscillation',
  'particles.baryon-number',
  'particles.lepton-number',
  'particles.alpha',
  'particles.confinement',
  'relativity.source-independence',
  'relativity.momentum',
  'relativity.velocity-addition',
  'relativity.sagnac',
  'thermo.zeroth',
  'thermo.third-law',
  'thermo.equipartition',
  'thermo.maxwell-boltzmann',
  'thermo.fluctuation-dissipation',
  'thermo.onsager',
  'thermo.fluctuation-theorem',
  'thermo.landauer',
  'conservation.time-reversal',
  'conservation.constants',
  'conservation.homogeneity',
])
test('every law\'s picture says what the law expects (a ghost) and, where measured, what overlays it; the unbuilt only shrink', () => {
  for (const l of LAWS) {
    assert.ok(l.picture.expect?.kind && l.picture.expect.line, `${l.id}: no ghost of what the law says`)
    if (l.test) assert.ok(l.picture.measure, `${l.id}: measured, but nothing of the measurement drawn over the ghost`)
    if (!BUILT.includes(l.picture.expect.kind)) assert.ok(UNBUILT.has(l.id), `${l.id}: its ghost (${l.picture.expect.kind}) is not built, and it is not a known one`)
  }
})
