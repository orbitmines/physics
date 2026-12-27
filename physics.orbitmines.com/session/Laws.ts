// WHAT PHYSICS NEEDS, AGAINST WHAT A THEORY GIVES. Every known law or observation a theory of physics has to meet, by area: what physics
// says (a line, with what is observed, and where), the measurement that tests it on a theory's own rules - a world and an ask of
// Measure.ts, judged with its checks - or none yet, and what is known of each theory from research (research/2026-12-25/), marked so
// until the background runner (server/Laws.ts) has measured it on this engine.
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, type Setup } from '../physics/World.ts'
import type { Readings } from '../physics/Kernel.ts'
import { measure, checked, type Ask, type Check, type CheckName, type Measured } from './Measure.ts'
import type { Preset } from './Session.ts'

export type Area = 'gravity' | 'electromagnetism' | 'quantum' | 'relativity' | 'conservation' | 'matter'
export const AREAS: Area[] = ['gravity', 'electromagnetism', 'quantum', 'relativity', 'conservation', 'matter']
export const THEORY_NAMES = ['G', 'XOR', 'XOR+XOR']
/**
 * holds; fails (with what came out); partial (holds in a limit, or part of it); not measurable (the theory has nothing it could be
 * read off); unchecked (measured, but a check of the measurement failed, so no verdict); unknown (nothing known yet).
 */
export type State = 'holds' | 'fails' | 'partial' | 'not measurable' | 'unchecked' | 'unknown'
/** What is known from research: not yet measured on this engine. */
export type Known = { state: State, says: string, research: string }
/** What the runner measured: the verdict, the numbers it rests on (drawn on the world as any measurement is), and its checks. */
export type Verdict = { state: State, says: string, value?: number, checks: Check[], m?: Measured }
export type Test = {
  /** The world, as a preset is written (its theory is set to the one tested), and what is asked of it. */
  world: Omit<Preset, 'id' | 'group' | 'name' | 'about' | 'theory'>, ask: Ask
  /** The same world otherwise: what the law is read against (a body's twin without it). */
  twin?: Partial<Preset>
  judge: (m: Measured, twin: Measured | undefined, theory: string) => { state: State, says: string, value?: number }
  /** The checks a verdict needs to hold (all asked of it, where left out): what is kept need not have settled. */
  needs?: CheckName[]
  /** Raised whenever a test is changed in a way its cached results don't show. */
  version: number
}
export type Law = {
  id: string, area: Area, name: string, physics: string, ref: string
  /** The theories it is asked of; all where left out. */
  of?: string[]
  known?: Record<string, Known>
  test?: Test
  /**
   * What clicking it shows: the effect itself in the world, one effect, minimal, no text - not a graph. `preset`: a world already
   * written that shows it (session/Presets.ts); `test`: the law's own world with its measurement drawn on it, so the picture and the
   * verdict are the same run (every law with a test is pictured so); neither: not built yet,
   * and `shows` says what it is to be.
   */
  picture: { shows: string, preset?: string, test?: true, /** more worlds it takes to show it, after the first: clicked again, the next */ then?: string[] }
  /** The right panel opens with it: its test has settings worth changing there (size, distance, seeds, readings). Else it is hidden. */
  configurable?: true
}

// ---- The tests ----
const cube = (n: number, end: 'open' | 'closed' = 'closed') => ({ geometry: 'EVEN24', size: [n, n, n] as [number, number, number], ends: [end, end, end] as ['open', 'open', 'open'] })
const pct = (x: number) => `${(x * 100).toFixed(x < .01 ? 2 : 1)}%`
const series = (m: Measured, k: string) => m.rows.map(r => r[k]).filter(x => x !== undefined)

/** Empty space settles: from a fiftieth lit at random, how much is lit comes to one value, the same over seeds. */
const vacuum: Test = {
  version: 1, world: { space: cube(12), start: { lit: '.02' } }, ask: { ticks: 160, seeds: 3 },
  judge(m) {
    const lit = m.rows.at(-1)!.lit, spread = m.rows.at(-1)!['lit±'] ?? 0
    return { state: spread < .01 * lit ? 'holds' : 'fails', says: `settles at ${lit.toFixed(4)} lit, ± ${pct(spread / lit)} over ${m.runs} seeds`, value: lit }
  },
}
/** What the rays carry is kept: the sum of a sign over every lit way stays where it began, with nothing sending it. */
const kept = (sign: 'polarity' | 'charge'): Test => ({
  version: 1, world: { space: cube(10), start: { lit: '.2', [sign]: 'sign(sin(tau * x / 7) + .1)' }, readings: { carried: 'goes along' } as Partial<Readings> }, ask: { ticks: 60, every: 2 }, needs: ['matched', 'edges'],
  judge(m, _t, theory) {
    const xs = series(m, sign); if (!xs.length) return { state: 'not measurable', says: `${theory}'s rays carry no ${sign}` }
    const off = Math.max(...xs.map(x => Math.abs(x - xs[0]))), scale = Math.max(...xs.map(Math.abs), 1e-9)
    return { state: off <= 1e-6 * scale ? 'holds' : 'fails', says: off <= 1e-6 * scale ? `Σ ${sign} ${xs[0]} a way, kept every tick for ${m.ticks}` : `Σ ${sign} went from ${xs[0]} to ${xs.at(-1)} a way (most off ${off.toPrecision(3)})`, value: off }
  },
})
/** Inverse square: what a dim body sends, against its twin without it, crosses every whole shell alike. */
const flux = (field: boolean): Test => ({
  version: 3, world: { space: cube(field ? 24 : 20, 'open'), start: { lit: '.197869' }, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.1' }], ...(field ? { level: 'field' } : {}) },
  // what is read is the body's part, against its twin: the open box itself still grows (space, folds), alike in both, so its plateau is not this one's
  twin: { sources: [] }, ask: { ticks: 50, around: '0,0,0', from: 30, ...(field ? { level: 'field' } : {}) }, needs: ['edges', 'matched', 'twin'],
  judge(m, t) {
    if (!m.shells || !t?.shells) return { state: 'unknown', says: 'no shells read' }
    // whole shells only, four steps clear of the open ends (the farthest shell is the box's corner, √3 its half width); and
    // not the two nearest the body, which are the body
    const far = Math.max(...m.shells.map(s => s.r)) / Math.sqrt(3), whole = m.shells.slice(2).filter(s => s.r <= far - 4)
    const f = whole.map(a => { const b = t.shells!.find(s => s.r === a.r); return b ? a.out * a.points - b.out * b.points : NaN }), mean = f.reduce((a, b) => a + b, 0) / f.length, dev = Math.max(...f.map(x => Math.abs(x / mean - 1)))
    if (f.length < 2 || !Number.isFinite(dev)) return { state: 'unknown', says: `${f.length} whole shells read: too few` }
    return { state: !(mean > 0) ? 'fails' : dev < .1 ? 'holds' : dev < .3 ? 'partial' : 'fails', says: `flux from the body through the whole shells at R ${whole.map(s => s.r.toFixed(2)).join(', ')}: ${f.map(x => x.toPrecision(3)).join(', ')} (${pct(dev)} off one value)`, value: dev }
  },
})

// ---- The catalogue ----
const k = (state: State, says: string, research: string): Known => ({ state, says, research })
export const LAWS: Law[] = [
  // gravity
  { id: 'gravity.inverse-square', area: 'gravity', name: 'Inverse-square attraction (Newton)', physics: 'F = G m₁m₂/r², tested from 50 μm to the planets', ref: 'Kapner et al. 2007; Adelberger et al. 2003',
    known: { G: k('partial', 'Newton in the dim limit to 5% out to R 14 on the trade model; R8/R12 as 1/R²; bright bodies drag', 'memory flat-curves-need-no-draws; loop2/research.md R5') }, test: flux(true) ,
    picture: { shows: 'the shells round a dim body glowing alike, each ring as bright as the next', test: true }, configurable: true },
  { id: 'gravity.gauss', area: 'gravity', name: 'What a body sends obeys Gauss (on the rays)', physics: 'the flux of a point source through any closed shell is the same', ref: 'Gauss 1813', test: flux(false),
    known: { G: k('holds', 'Gauss’s law and superposition hold for what a body sends', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'the shells round a body on the rays glowing alike', test: true }, configurable: true },
  { id: 'gravity.wep', area: 'gravity', name: 'Equivalence: all bodies fall alike', physics: 'η < 10⁻¹⁵ between materials', ref: 'MICROSCOPE, Touboul et al. 2022',
    known: { G: k('partial', 'dim bodies fall alike under reading A (not adopted); as written WEP fails', 'REPORT-2026-12-26.md §1, §6; memory critic-findings') },
    picture: { shows: 'a heavy and a light body let go side by side, falling together' } },
  { id: 'gravity.bending', area: 'gravity', name: 'Light bends twice Newton’s (γ = 1)', physics: '1.75″ at the Sun’s limb; γ − 1 = (2.1 ± 2.3)×10⁻⁵', ref: 'Bertotti, Iess, Tortora 2003',
    known: { G: k('fails', 'the rules give B = A (γ = −1): light bends away', 'memory metric-from-rules; hyd/why.md §40'), 'XOR+XOR': k('partial', 'past an intact closed space a beam bends toward it', 'hyd/why.md §40') },
    picture: { shows: 'a beam\'s path past a body, beside its straight twin' } },
  { id: 'gravity.shapiro', area: 'gravity', name: 'Shapiro delay', physics: 'an echo past the Sun is delayed, up to ~200 μs', ref: 'Shapiro 1964; Cassini 2003',
    known: { G: k('fails', 'an advance on the field, not a delay; its range and b law not read', 'loop2/research.md R2; hyd/why.md §42') },
    picture: { shows: 'two pulses sent together, one past the body, arriving apart' } },
  { id: 'gravity.perihelion', area: 'gravity', name: 'Perihelion precession', physics: 'Mercury’s 43″ a century beyond Newton', ref: 'Le Verrier 1859; Einstein 1915',
    known: { G: k('not measurable', 'no orbit: a dim body is kicked off at its first step', 'loop2/research.md R3') },
    picture: { shows: 'an orbit\'s nearest point turning round, tick by tick', preset: 'solar.inner' } },
  { id: 'gravity.redshift', area: 'gravity', name: 'Gravitational redshift', physics: 'Δf/f = gh/c², to 10⁻⁴ (Gravity Probe A)', ref: 'Pound, Rebka 1960; Vessot 1980',
    known: { G: k('fails', 'no redshift on the rays; a clock as the internal share of motion is still to be read by identity', 'loop2/research.md R2; hyd/why.md §45') },
    picture: { shows: 'a clock low by a body and one high, beating apart' } },
  { id: 'gravity.flat-curves', area: 'gravity', name: 'Flat rotation curves (a₀)', physics: 'v⁴ = G M a₀ below a₀ ≈ 1.2×10⁻¹⁰ m/s²', ref: 'McGaugh, Lelli, Schombert 2016 (SPARC)',
    known: { G: k('fails', 'drawing and settling rules give no root; flat only from a typed factor', 'memory flat-curves-need-no-draws, small-scale-g-as-is') },
    picture: { shows: 'bodies circling a galaxy at one speed however far out', preset: 'galaxy.curves' } },
  { id: 'gravity.waves', area: 'gravity', name: 'Gravitational waves at c', physics: 'the speed of gravity is c to 10⁻¹⁵', ref: 'LIGO/Virgo GW170817',
    known: { G: k('fails', 'a ripple spreads, it does not travel', 'loop2/research.md R1') },
    picture: { shows: 'a ripple sent by a moving body, travelling out at c' } },
  { id: 'gravity.cosmology', area: 'gravity', name: 'Accelerating expansion', physics: 'q₀ ≈ −0.55, Ω_Λ ≈ 0.69', ref: 'Riess et al. 1998; Planck 2018',
    known: { G: k('fails', 'the expansion decelerates', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'space growing from a point, faster as it goes', preset: 'space.expansion' } },
  // electromagnetism
  { id: 'em.coulomb', area: 'electromagnetism', name: 'Coulomb: inverse square between charges', physics: 'F = k q₁q₂/r²; the photon’s mass < 10⁻⁵⁴ kg', ref: 'Williams, Faller, Hill 1971', of: ['XOR', 'XOR+XOR'],
    known: { XOR: k('partial', 'polarity is an unscreened 1/r on the field', 'memory em-on-new-g'), 'XOR+XOR': k('partial', 'Coulomb’s odd part read on the rays', 'hyd/why.md §31, §37') },
    picture: { shows: 'an unlike pair drifting together beside a like pair drifting apart, side by side' } },
  { id: 'em.signs', area: 'electromagnetism', name: 'Like charges repel, unlike attract', physics: 'by sign alone, at every distance', ref: 'Coulomb 1785', of: ['XOR', 'XOR+XOR'],
    known: { XOR: k('fails', 'like and unlike both attract', 'loop2/research.md R4'), 'XOR+XOR': k('fails', 'signs wrong on the rays', 'memory critic-findings') },
    picture: { shows: 'two opposite pulling together, then two alike pushing apart', preset: 'xor.opposite', then: ['xor.alike'] } },
  { id: 'em.charge', area: 'electromagnetism', name: 'Charge is conserved', physics: 'no violation seen: τ(e → νγ) > 6.6×10²⁸ yr', ref: 'Borexino 2015', of: ['XOR+XOR'], test: kept('charge'),
    known: { 'XOR+XOR': k('holds', 'charge kept by every rule, on the rays exactly', 'test/field.test.ts') },
    picture: { shows: 'one ring for the sum of every charge, staying whole while rays meet and part (its world for now: the rays meeting and parting)', test: true }, configurable: true },
  { id: 'em.polarity', area: 'electromagnetism', name: 'What is made in pairs adds to nothing', physics: 'pair creation and annihilation keep every charge', ref: 'Dirac 1931; Anderson 1933', of: ['XOR', 'XOR+XOR'], test: kept('polarity'),
    known: { XOR: k('holds', 'polarity conserved exactly on both levels under the coin-flip dark landing', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'pairs made and annihilated, + and − always even', test: true }, configurable: true },
  { id: 'em.light', area: 'electromagnetism', name: 'Light: a transverse wave at c', physics: 'Maxwell’s equations in vacuum', ref: 'Maxwell 1865; Hertz 1887',
    known: { G: k('fails', 'no propagating mode: the vacuum’s response is damped', 'loop2/research.md R1') },
    picture: { shows: 'a pulse of light leaving a source as a front at c' } },
  // quantum
  { id: 'quantum.rydberg', area: 'quantum', name: 'Hydrogen’s spectrum (Rydberg, 1/n²)', physics: 'Eₙ = −13.6 eV/n²', ref: 'Balmer 1885; Bohr 1913', of: ['XOR+XOR'],
    known: { 'XOR+XOR': k('fails', 'the nucleus makes a sink, not a well; its rungs are evenly spaced', 'hyd/why.md §30; REPORT-2026-12-26.md §4') },
    picture: { shows: 'the levels of a nucleus, closer and closer as they rise' } },
  { id: 'quantum.orbitals', area: 'quantum', name: 'Orbital shapes (l, m)', physics: '(l + 1)² states to a shell, shaped as Y_lm', ref: 'Schrödinger 1926', of: ['XOR+XOR'],
    known: { 'XOR+XOR': k('partial', 'isotropy gives l and m; radial nodes only near the nucleus', 'hyd/why.md; memory hydrogen-from-emission') },
    picture: { shows: 'the cloud round a nucleus taking its l, m shape', preset: 'hydrogen.electron' } },
  { id: 'quantum.interference', area: 'quantum', name: 'Interference: the double slit', physics: 'fringes at λ = h/p, one particle at a time', ref: 'Young 1802; Tonomura et al. 1989',
    known: { G: k('fails', 'no interference: nothing travels as a wave', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'one ray at a time through two slits, fringes building on a screen' } },
  { id: 'quantum.uncertainty', area: 'quantum', name: 'The uncertainty relation', physics: 'σₓ σₚ ≥ ħ/2', ref: 'Heisenberg 1927; Kennard 1927' ,
    picture: { shows: 'a packet squeezed in place, spreading in heading' } },
  { id: 'quantum.dispersion', area: 'quantum', name: 'A free packet spreads as ω ∝ k²', physics: 'ω = ħk²/2m (Schrödinger)', ref: 'Schrödinger 1926',
    known: { G: k('fails', 'damped, not ω ∝ k²', 'loop2/research.md R1') },
    picture: { shows: 'a free packet spreading, its short waves outrunning its long' } },
  { id: 'quantum.bell', area: 'quantum', name: 'Bell: CHSH beyond 2', physics: 'S up to 2√2; loophole-free violations', ref: 'Aspect 1982; Hensen et al. 2015',
    known: { G: k('fails', 'can’t exceed 2 on a lattice; across joins (two mouths) still open', 'loop2/research.md R7; hyd/why.md §36') },
    picture: { shows: 'two far detectors whose clicks agree more than any local plan allows' } },
  { id: 'quantum.no-signalling', area: 'quantum', name: 'No signalling', physics: 'what is seen here does not depend on the setting there', ref: 'Ghirardi, Rimini, Weber 1980' ,
    picture: { shows: 'one detector\'s clicks unchanged whatever is set at the other' } },
  { id: 'quantum.bunching', area: 'quantum', name: 'Thermal light bunches (g² = 2)', physics: 'g²(0) = 2 for thermal light, 1 for a laser', ref: 'Hanbury Brown, Twiss 1956',
    known: { G: k('fails', 'exclusion antibunches a mode; the source’s own light not resolved at R 12', 'loop2/research.md §10.46') },
    picture: { shows: 'two detectors\' clicks, coming in pairs from thermal light' } },
  { id: 'quantum.exclusion', area: 'quantum', name: 'Exclusion and the periodic table', physics: 'two to an orbital; noble gases at Z = 2, 10, 18, 36, 54, 86', ref: 'Pauli 1925; Madelung 1936', of: ['XOR+XOR'],
    known: { 'XOR+XOR': k('partial', 'a twin 3-sphere and one sign: 88 of 108 configurations, every noble gas (Rumer–Fet); spin’s 2 is put in', 'elements/elements-report.md') },
    picture: { shows: 'shells filling two at a time, the noble gases closing them' } },
  // relativity
  { id: 'relativity.c', area: 'relativity', name: 'Nothing outruns light', physics: 'one speed c for every observer, the limit of news', ref: 'Michelson, Morley 1887',
    known: { G: k('fails', 'news crosses about 3 steps a tick against a ray’s 1', 'loop2/research.md R6') },
    picture: { shows: 'the front of what a body can know, never ahead of a ray' } },
  { id: 'relativity.lorentz', area: 'relativity', name: 'No rest frame (Lorentz invariance)', physics: 'no preferred frame, to 10⁻¹⁸', ref: 'Kostelecký, Russell, Data Tables',
    known: { G: k('fails', 'the vacuum has a rest frame', 'loop2/research.md R6') },
    picture: { shows: 'the same pulse in a resting and a drifting vacuum, alike' } },
  { id: 'relativity.dilation', area: 'relativity', name: 'Moving clocks run slow', physics: 'by √(1 − v²/c²)', ref: 'Ives, Stilwell 1938; Bailey et al. 1977',
    known: { G: k('fails', 'a packet’s turns a tick flat in speed (1.01 against .35); read on a nearest-heading tag, identity rerun pending', 'hyd/why.md §45') },
    picture: { shows: 'a moving clock\'s beats spreading apart beside a resting one' } },
  { id: 'relativity.isotropy', area: 'relativity', name: 'Space is the same every way', physics: 'no preferred direction, to 10⁻¹⁷', ref: 'Herrmann et al. 2009',
    known: { G: k('partial', 'flux read in cones round axes and diagonals differs by /t reading', 'research/harness flux-field') },
    picture: { shows: 'a pulse from a point growing round, no way favoured' } },
  // conservation
  { id: 'conservation.momentum', area: 'conservation', name: 'Momentum: action equals reaction', physics: 'total momentum kept; Newton’s third law', ref: 'Newton 1687',
    known: { G: k('partial', 'the third law under reading A; as written a body drives itself', 'loop2/research.md R5, C1') },
    picture: { shows: 'two bodies passing, each turned as much as the other', preset: 'gravity.pass' } },
  { id: 'conservation.heading', area: 'conservation', name: 'Heading kept exactly, numbers on the mean', physics: 'what moves keeps its momentum', ref: 'Noether 1918',
    known: { G: k('holds', 'Σ heading exact through every trade; the count on the mean only', 'loop2/research.md A8') },
    picture: { shows: 'the sum of every ray\'s heading, one arrow that never moves' } },
  { id: 'conservation.energy', area: 'conservation', name: 'Energy is conserved', physics: 'no violation seen', ref: 'Noether 1918' ,
    picture: { shows: 'one bar for everything there is, never changing' } },
  { id: 'conservation.angular', area: 'conservation', name: 'Angular momentum is conserved', physics: 'no violation seen', ref: 'Noether 1918',
    known: { G: k('fails', 'a vortex ring of heading is gone in about 7 ticks at every size', 'hyd/why.md §39') },
    picture: { shows: 'a ring of rays turning, still turning' } },
  { id: 'conservation.second-law', area: 'conservation', name: 'The second law', physics: 'a closed system’s entropy does not fall', ref: 'Clausius 1865',
    known: { G: k('partial', 'the vacuum settles from any start', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'a world started in order, coming to an even churn', preset: 'vacuum' } },
  // matter
  { id: 'matter.vacuum', area: 'matter', name: 'Empty space is steady', physics: 'the vacuum is the same everywhere and always', ref: '—', test: vacuum,
    known: { G: k('holds', 'settles from any start, rays and field agreeing', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'empty space churning evenly, never still and never different', test: true }, configurable: true },
  { id: 'matter.stability', area: 'matter', name: 'Matter is stable', physics: 'atoms don’t collapse; bulk matter has a floor', ref: 'Dyson, Lenard 1967; Lieb 1976', of: ['XOR+XOR'],
    known: { 'XOR+XOR': k('partial', 'an intact nucleus of closed space holds its level in every seed', 'hyd/why.md §45; hyd/nucleus-report.md') },
    picture: { shows: 'a nucleus of closed space taking electrons and holding its level' } },
]
export const lawOf = (id: string) => LAWS.find(l => l.id === id)
export const asked = (l: Law, theory: string) => !l.of || l.of.includes(theory)

/** The world a law is tested on, under one theory's rules, and its twin. */
export function setups(l: Law, theoryText: string, readings: Partial<Readings> = {}): Setup[] {
  const t = l.test!, of = (p: Partial<Preset>): Setup => ({ theory: read.theory(theoryText), space: p.space!, sources: p.sources ?? [], events: p.events ?? [], start: p.start ?? {}, seed: p.seed ?? 1, readings: { ...AS_WRITTEN, ...readings, ...p.readings } })
  return [of(t.world), ...(t.twin ? [of({ ...t.world, ...t.twin })] : [])]
}
/** Measure a law on a theory: what the background runner does, one law at a time. */
export function testLaw(id: string, theoryText: string, theoryName: string, readings: Partial<Readings> = {}): Verdict {
  const l = lawOf(id); if (!l?.test) return { state: 'unknown', says: 'no measurement yet', checks: [] }
  const [a, b] = setups(l, theoryText, readings), m = measure(a, l.test.ask), twin = b && measure(b, { ...l.test.ask })
  const v = l.test.judge(m, twin, theoryName), checks = (m.checks ?? []).concat(twin ? [{ name: 'twin', ok: true, says: 'read against the same world without the body' }] : [])
  const c = checked(v.value, checks.filter(x => !l.test!.needs || l.test!.needs.includes(x.name)))
  return { ...v, state: v.state === 'not measurable' || v.state === 'unknown' || c.ok ? v.state : 'unchecked', says: c.ok ? v.says : `${v.says}; unchecked: ${c.failed.map(n => checks.find(x => x.name === n)!.says).join('; ')}`, checks, m }
}
