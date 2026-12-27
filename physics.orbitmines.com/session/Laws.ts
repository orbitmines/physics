// WHAT PHYSICS NEEDS, AGAINST WHAT A THEORY GIVES. Every known law or observation a theory of physics has to meet, by area: what physics
// says (a line, with what is observed, and where), the measurement that tests it on a theory's own rules - a world and an ask of
// Measure.ts, judged with its checks - or none yet, and what is known of each theory from research (research/2026-12-25/), marked so
// until the background runner (server/Laws.ts) has measured it on this engine.
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, type Setup } from '../physics/World.ts'
import type { Readings } from '../physics/Kernel.ts'
import { measure, checked, type Ask, type Check, type CheckName, type Measured } from './Measure.ts'
import type { Preset } from './Session.ts'

export type Area = 'gravity' | 'electromagnetism' | 'quantum' | 'relativity' | 'conservation' | 'matter' | 'consistency'
export const AREAS: Area[] = ['gravity', 'electromagnetism', 'quantum', 'relativity', 'conservation', 'matter', 'consistency']
export const THEORY_NAMES = ['G', 'XOR', 'XOR+XOR']
/**
 * holds; fails (with what came out); partial (holds in a limit, or part of it); not measurable (the theory has nothing it could be
 * read off); unchecked (measured, but a check of the measurement failed, so no verdict); unknown (nothing known yet).
 */
export type State = 'holds' | 'fails' | 'partial' | 'not measurable' | 'unchecked' | 'unknown'
/** What is known from research: not yet measured on this engine. */
export type Known = { state: State, says: string, research: string }
/** What the runner measured: the verdict, the numbers it rests on (drawn on the world as any measurement is), and its checks. */
/** The ghosts a law can be drawn with. Built: drawn by interface/Ghosts.tsx; the rest are named, to be built. */
/** The ghosts a law can be drawn with, by name. Built: drawn by interface/Handles.tsx (LawPicture); the rest are named, to be built. */
export type Ghost = string
export const BUILT: Ghost[] = ['equal-flux']
/** What a law's picture draws over its world: what the law expects, and what was measured, in one visual language. */
export type Overlay = { kind: 'sum', /** the sum, tick by tick */ series: number[], expect: number } | { kind: 'level', /** how much is lit, tick by tick, and its spread over seeds */ series: number[], spread: number, expect: number } | { kind: 'flux', /** whole shells: radius, and what the body sends through each against its twin */ r: number[], flux: number[], /** what the law has every shell carry */ expect: number }
export type Verdict = { state: State, says: string, value?: number, checks: Check[], m?: Measured, overlay?: Overlay }
export type Test = {
  /** The world, as a preset is written (its theory is set to the one tested), and what is asked of it. */
  world: Omit<Preset, 'id' | 'group' | 'name' | 'about' | 'theory'>, ask: Ask
  /** The same world otherwise: what the law is read against (a body's twin without it). */
  twin?: Partial<Preset>
  judge: (m: Measured, twin: Measured | undefined, theory: string) => { state: State, says: string, value?: number, /** its own checks, in place of the world's of the same name */ checks?: Check[], overlay?: Overlay }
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
  picture: { shows: string, preset?: string, test?: true, /** more worlds it takes to show it, after the first: clicked again, the next */ then?: string[]
    /** (a) what the law says, drawn as a ghost over the world: its kind (a drawing in interface/Ghosts.tsx) and a hover line */
    expect: { kind: Ghost, line: string }
    /** (b) what the theory does, drawn over the ghost in the same language: the overlay its test gives (Verdict.overlay) */
    measure?: Overlay['kind'] }
  /** The theorem of the derive (derivations/G.md) that answers it too: a second source, beside the measurement and research. */
  theorem?: string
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
  // Read late and twice: what a body sends takes ~40/60/140 ticks to settle at R 8/12/20 (read-pulls-settled), so the shells are
  // averaged from tick 120 in two windows, and the reading stands only if the second agrees with the first (settled)
  version: 4, world: { space: cube(field ? 24 : 20, 'open'), start: { lit: '.197869' }, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.1' }], ...(field ? { level: 'field' } : {}) },
  // what is read is the body's part, against its twin (same seed and start, the body left out): the open box itself still grows
  // (space, folds), alike in both, so the world's plateau is not this one's - its own is the windows'
  twin: { sources: [] }, ask: { ticks: 240, around: '0,0,0', from: 120, windows: 2, ...(field ? { level: 'field' } : {}) }, needs: ['edges', 'matched', 'twin', 'plateau'],
  judge(m, t) {
    if (!m.windows || !t?.windows || !m.shells) return { state: 'unknown', says: 'no shells read' }
    // whole shells only, four steps clear of the open ends (the farthest shell is the box's corner, √3 its half width); and
    // not the two nearest the body, which are the body
    const far = Math.max(...m.shells.map(s => s.r)) / Math.sqrt(3), rs = m.shells.slice(2).map(s => s.r).filter(r => r <= far - 4)
    const net = (w: number) => rs.map(r => { const a = m.windows![w]?.find(s => Math.abs(s.r - r) < .01), b = t.windows![w]?.find(s => Math.abs(s.r - r) < .01); return a && b ? a.flux - b.flux : NaN })
    const early = net(0), f = net(1), mean = f.reduce((a, b) => a + b, 0) / f.length, dev = Math.max(...f.map(x => Math.abs(x / mean - 1)))
    if (f.length < 2 || !Number.isFinite(dev)) return { state: 'unknown', says: `${f.length} whole shells read: too few` }
    const moved = Math.max(...f.map((x, i) => Math.abs(x - early[i]) / Math.max(1e-12, Math.abs(x)))), settled: Check = { name: 'plateau', ok: moved < .03, says: moved < .03 ? `settled: each shell's flux within ${pct(moved)} between ticks 120-180 and 180-240` : `still moving: a shell's flux changed ${pct(moved)} between ticks 120-180 and 180-240`, value: moved }
    return { state: !(mean > 0) ? 'fails' : dev < .1 ? 'holds' : dev < .3 ? 'partial' : 'fails', says: `flux from the body through the whole shells at R ${rs.map(r => r.toFixed(2)).join(', ')}: ${f.map(x => x.toPrecision(3)).join(', ')} (${pct(dev)} off one value)`, value: dev,
      checks: [settled], overlay: { kind: 'flux', r: rs, flux: f, expect: f[0] } }
  },
})

// ---- The catalogue ----
const k = (state: State, says: string, research: string): Known => ({ state, says, research })
export const LAWS: Law[] = [
  // gravity
  { id: 'gravity.inverse-square', area: 'gravity', name: 'Inverse-square attraction (Newton)', physics: 'F = G m₁m₂/r², tested from 50 μm to the planets', ref: 'Kapner et al. 2007; Adelberger et al. 2003',
    known: { G: k('partial', 'Newton in the dim limit to 5% out to R 14 on the trade model; R8/R12 as 1/R²; bright bodies drag', 'memory flat-curves-need-no-draws; loop2/research.md R5') }, test: flux(true) ,
    picture: { shows: 'the shells round a dim body glowing alike, each ring as bright as the next', test: true, expect: { kind: 'equal-flux', line: 'what a body sends crosses every shell alike: each ring as thick as the first' }, measure: 'flux' }, configurable: true },
  { id: 'gravity.gauss', area: 'gravity', name: 'What a body sends obeys Gauss (on the rays)', physics: 'the flux of a point source through any closed shell is the same', ref: 'Gauss 1813', test: flux(false),
    known: { G: k('holds', 'Gauss’s law and superposition hold for what a body sends', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'the shells round a body on the rays glowing alike', test: true, expect: { kind: 'equal-flux', line: 'what a body sends crosses every shell alike: each ring as thick as the first' }, measure: 'flux' }, configurable: true },
  { id: 'gravity.wep', area: 'gravity', name: 'Equivalence: all bodies fall alike', physics: 'η < 10⁻¹⁵ between materials', ref: 'MICROSCOPE, Touboul et al. 2022',
    known: { G: k('partial', 'dim bodies fall alike under reading A (not adopted); as written WEP fails', 'REPORT-2026-12-26.md §1, §6; memory critic-findings') },
    picture: { shows: 'a heavy and a light body let go side by side, falling together', expect: { kind: 'falling-pair', line: 'a heavy and a light body fall together' } } },
  { id: 'gravity.bending', area: 'gravity', name: 'Light bends twice Newton’s (γ = 1)', physics: '1.75″ at the Sun’s limb; γ − 1 = (2.1 ± 2.3)×10⁻⁵', ref: 'Bertotti, Iess, Tortora 2003',
    known: { G: k('fails', 'the rules give B = A (γ = −1): light bends away', 'memory metric-from-rules; hyd/why.md §40'), 'XOR+XOR': k('partial', 'past an intact closed space a beam bends toward it', 'hyd/why.md §40') },
    picture: { shows: 'a beam\'s path past a body, beside its straight twin', expect: { kind: 'bent-path', line: 'the straight path, Newton\'s half bend, and GR\'s full bend' } } },
  { id: 'gravity.shapiro', area: 'gravity', name: 'Shapiro delay', physics: 'an echo past the Sun is delayed, up to ~200 μs', ref: 'Shapiro 1964; Cassini 2003',
    known: { G: k('fails', 'an advance on the field, not a delay; its range and b law not read', 'loop2/research.md R2; hyd/why.md §42') },
    picture: { shows: 'two pulses sent together, one past the body, arriving apart', expect: { kind: 'delayed-pulse', line: 'the pulse past the body arrives late by GR\'s delay' } } },
  { id: 'gravity.perihelion', area: 'gravity', name: 'Perihelion precession', physics: 'Mercury’s 43″ a century beyond Newton', ref: 'Le Verrier 1859; Einstein 1915',
    known: { G: k('not measurable', 'no orbit: a dim body is kicked off at its first step', 'loop2/research.md R3') },
    picture: { shows: 'an orbit\'s nearest point turning round, tick by tick', preset: 'solar.inner', expect: { kind: 'turning-ellipse', line: 'the ellipse turning by its precession each orbit' } } },
  { id: 'gravity.redshift', area: 'gravity', name: 'Gravitational redshift', physics: 'Δf/f = gh/c², to 10⁻⁴ (Gravity Probe A)', ref: 'Pound, Rebka 1960; Vessot 1980',
    known: { G: k('fails', 'no redshift on the rays; a clock as the internal share of motion is still to be read by identity', 'loop2/research.md R2; hyd/why.md §45') },
    picture: { shows: 'a clock low by a body and one high, beating apart', expect: { kind: 'beating-clocks', line: 'the clock low by the body beats slower by gh/c²' } } },
  { id: 'gravity.flat-curves', area: 'gravity', name: 'Flat rotation curves (a₀)', physics: 'v⁴ = G M a₀ below a₀ ≈ 1.2×10⁻¹⁰ m/s²', ref: 'McGaugh, Lelli, Schombert 2016 (SPARC)',
    known: { G: k('fails', 'drawing and settling rules give no root; flat only from a typed factor', 'memory flat-curves-need-no-draws, small-scale-g-as-is') },
    picture: { shows: 'bodies circling a galaxy at one speed however far out', preset: 'galaxy.curves', expect: { kind: 'flat-curve', line: 'Kepler\'s falling speeds against the flat speeds observed' } } },
  { id: 'gravity.waves', area: 'gravity', name: 'Gravitational waves at c', physics: 'the speed of gravity is c to 10⁻¹⁵', ref: 'LIGO/Virgo GW170817',
    known: { G: k('fails', 'a ripple spreads, it does not travel', 'loop2/research.md R1') },
    picture: { shows: 'a ripple sent by a moving body, travelling out at c', expect: { kind: 'ripple-front', line: 'a ripple travelling out at c' } } },
  { id: 'gravity.cosmology', area: 'gravity', name: 'Accelerating expansion', physics: 'q₀ ≈ −0.55, Ω_Λ ≈ 0.69', ref: 'Riess et al. 1998; Planck 2018',
    known: { G: k('fails', 'the expansion decelerates', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'space growing from a point, faster as it goes', preset: 'space.expansion', expect: { kind: 'growing-space', line: 'space growing faster and faster' } } },
  // electromagnetism
  { id: 'em.coulomb', area: 'electromagnetism', name: 'Coulomb: inverse square between charges', physics: 'F = k q₁q₂/r²; the photon’s mass < 10⁻⁵⁴ kg', ref: 'Williams, Faller, Hill 1971', of: ['XOR', 'XOR+XOR'],
    known: { XOR: k('partial', 'polarity is an unscreened 1/r on the field', 'memory em-on-new-g'), 'XOR+XOR': k('partial', 'Coulomb’s odd part read on the rays', 'hyd/why.md §31, §37') },
    picture: { shows: 'an unlike pair drifting together beside a like pair drifting apart, side by side', expect: { kind: 'drift-arrows', line: 'unlike drift together, like apart, as 1/R²' } } },
  { id: 'em.signs', area: 'electromagnetism', name: 'Like charges repel, unlike attract', physics: 'by sign alone, at every distance', ref: 'Coulomb 1785', of: ['XOR', 'XOR+XOR'],
    known: { XOR: k('fails', 'like and unlike both attract', 'loop2/research.md R4'), 'XOR+XOR': k('fails', 'signs wrong on the rays', 'memory critic-findings') },
    picture: { shows: 'two opposite pulling together, then two alike pushing apart', preset: 'xor.opposite', then: ['xor.alike'], expect: { kind: 'drift-arrows', line: 'unlike drift together, like apart' } } },
  { id: 'em.charge', area: 'electromagnetism', name: 'Charge is conserved', physics: 'no violation seen: τ(e → νγ) > 6.6×10²⁸ yr', ref: 'Borexino 2015', of: ['XOR+XOR'], test: kept('charge'),
    known: { 'XOR+XOR': k('holds', 'charge kept by every rule, on the rays exactly', 'test/field.test.ts') },
    picture: { shows: 'one ring for the sum of every charge, staying whole while rays meet and part (its world for now: the rays meeting and parting)', test: true, expect: { kind: 'sum-ring', line: 'the sum of every charge: a ring that stays whole' }, measure: 'sum' }, configurable: true },
  { id: 'em.polarity', area: 'electromagnetism', name: 'What is made in pairs adds to nothing', physics: 'pair creation and annihilation keep every charge', ref: 'Dirac 1931; Anderson 1933', of: ['XOR', 'XOR+XOR'], test: kept('polarity'),
    known: { XOR: k('holds', 'polarity conserved exactly on both levels under the coin-flip dark landing', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'pairs made and annihilated, + and − always even', test: true, expect: { kind: 'sum-ring', line: 'the sum of + and −: a ring that stays whole' }, measure: 'sum' }, configurable: true },
  { id: 'em.light', area: 'electromagnetism', name: 'Light: a transverse wave at c', physics: 'Maxwell’s equations in vacuum', ref: 'Maxwell 1865; Hertz 1887',
    known: { G: k('fails', 'no propagating mode: the vacuum’s response is damped', 'loop2/research.md R1') },
    picture: { shows: 'a pulse of light leaving a source as a front at c', expect: { kind: 'light-front', line: 'a front leaving at c, one step a tick' } } },
  // quantum
  { id: 'quantum.rydberg', area: 'quantum', name: 'Hydrogen’s spectrum (Rydberg, 1/n²)', physics: 'Eₙ = −13.6 eV/n²', ref: 'Balmer 1885; Bohr 1913', of: ['XOR+XOR'],
    known: { 'XOR+XOR': k('fails', 'the nucleus makes a sink, not a well; its rungs are evenly spaced', 'hyd/why.md §30; REPORT-2026-12-26.md §4') },
    picture: { shows: 'the levels of a nucleus, closer and closer as they rise', expect: { kind: 'level-ladder', line: 'levels at −1/n²: closer and closer as they rise' } } },
  { id: 'quantum.orbitals', area: 'quantum', name: 'Orbital shapes (l, m)', physics: '(l + 1)² states to a shell, shaped as Y_lm', ref: 'Schrödinger 1926', of: ['XOR+XOR'],
    known: { 'XOR+XOR': k('partial', 'isotropy gives l and m; radial nodes only near the nucleus', 'hyd/why.md; memory hydrogen-from-emission') },
    picture: { shows: 'the cloud round a nucleus taking its l, m shape', preset: 'hydrogen.electron', expect: { kind: 'orbital-shape', line: 'the Y_lm lobes of the state' } } },
  { id: 'quantum.interference', area: 'quantum', name: 'Interference: the double slit', physics: 'fringes at λ = h/p, one particle at a time', ref: 'Young 1802; Tonomura et al. 1989',
    known: { G: k('fails', 'no interference: nothing travels as a wave', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'one ray at a time through two slits, fringes building on a screen', expect: { kind: 'fringes', line: 'fringes at λ = h/p on the screen' } } },
  { id: 'quantum.uncertainty', area: 'quantum', name: 'The uncertainty relation', physics: 'σₓ σₚ ≥ ħ/2', ref: 'Heisenberg 1927; Kennard 1927' ,
    picture: { shows: 'a packet squeezed in place, spreading in heading', expect: { kind: 'spread-packet', line: 'the narrower in place, the wider in heading' } } },
  { id: 'quantum.dispersion', area: 'quantum', name: 'A free packet spreads as ω ∝ k²', physics: 'ω = ħk²/2m (Schrödinger)', ref: 'Schrödinger 1926',
    known: { G: k('fails', 'damped, not ω ∝ k²', 'loop2/research.md R1') },
    picture: { shows: 'a free packet spreading, its short waves outrunning its long', expect: { kind: 'spread-packet', line: 'the packet\'s width growing as ω ∝ k² has it' } } },
  { id: 'quantum.bell', area: 'quantum', name: 'Bell: CHSH beyond 2', physics: 'S up to 2√2; loophole-free violations', ref: 'Aspect 1982; Hensen et al. 2015',
    known: { G: k('fails', 'can’t exceed 2 on a lattice; across joins (two mouths) still open', 'loop2/research.md R7; hyd/why.md §36') },
    picture: { shows: 'two far detectors whose clicks agree more than any local plan allows', expect: { kind: 'chsh-dial', line: 'the dial at 2√2, past the classical 2' } } },
  { id: 'quantum.no-signalling', area: 'quantum', name: 'No signalling', physics: 'what is seen here does not depend on the setting there', ref: 'Ghirardi, Rimini, Weber 1980' ,
    picture: { shows: 'one detector\'s clicks unchanged whatever is set at the other', expect: { kind: 'steady-clicks', line: 'one side\'s click rate the same whatever the other is set to' } } },
  { id: 'quantum.bunching', area: 'quantum', name: 'Thermal light bunches (g² = 2)', physics: 'g²(0) = 2 for thermal light, 1 for a laser', ref: 'Hanbury Brown, Twiss 1956',
    known: { G: k('fails', 'exclusion antibunches a mode; the source’s own light not resolved at R 12', 'loop2/research.md §10.46') },
    picture: { shows: 'two detectors\' clicks, coming in pairs from thermal light', expect: { kind: 'bunched-clicks', line: 'thermal light: clicks in pairs, twice as often together' } } },
  { id: 'quantum.exclusion', area: 'quantum', name: 'Exclusion and the periodic table', physics: 'two to an orbital; noble gases at Z = 2, 10, 18, 36, 54, 86', ref: 'Pauli 1925; Madelung 1936', of: ['XOR+XOR'],
    known: { 'XOR+XOR': k('partial', 'a twin 3-sphere and one sign: 88 of 108 configurations, every noble gas (Rumer–Fet); spin’s 2 is put in', 'elements/elements-report.md') },
    picture: { shows: 'shells filling two at a time, the noble gases closing them', expect: { kind: 'shell-filling', line: 'two to a place, shells closing at the noble gases' } } },
  // relativity
  { id: 'relativity.c', area: 'relativity', name: 'Nothing outruns light', physics: 'one speed c for every observer, the limit of news', ref: 'Michelson, Morley 1887',
    known: { G: k('fails', 'news crosses about 3 steps a tick against a ray’s 1', 'loop2/research.md R6') },
    picture: { shows: 'the front of what a body can know, never ahead of a ray', expect: { kind: 'news-cone', line: 'nothing ahead of the light cone' } } },
  { id: 'relativity.lorentz', area: 'relativity', name: 'No rest frame (Lorentz invariance)', physics: 'no preferred frame, to 10⁻¹⁸', ref: 'Kostelecký, Russell, Data Tables',
    known: { G: k('fails', 'the vacuum has a rest frame', 'loop2/research.md R6') },
    picture: { shows: 'the same pulse in a resting and a drifting vacuum, alike', expect: { kind: 'drifting-pulse', line: 'the same pulse in a drifting vacuum, alike' } } },
  { id: 'relativity.dilation', area: 'relativity', name: 'Moving clocks run slow', physics: 'by √(1 − v²/c²)', ref: 'Ives, Stilwell 1938; Bailey et al. 1977',
    known: { G: k('fails', 'a packet’s turns a tick flat in speed (1.01 against .35); read on a nearest-heading tag, identity rerun pending', 'hyd/why.md §45') },
    picture: { shows: 'a moving clock\'s beats spreading apart beside a resting one', expect: { kind: 'beating-clocks', line: 'the moving clock beats slower by √(1 − v²/c²)' } } },
  { id: 'relativity.isotropy', area: 'relativity', name: 'Space is the same every way', physics: 'no preferred direction, to 10⁻¹⁷', ref: 'Herrmann et al. 2009',
    known: { G: k('partial', 'flux read in cones round axes and diagonals differs by /t reading', 'research/harness flux-field') },
    picture: { shows: 'a pulse from a point growing round, no way favoured', expect: { kind: 'round-pulse', line: 'a pulse growing round, no way favoured' } } },
  // conservation
  { id: 'conservation.momentum', area: 'conservation', name: 'Momentum: action equals reaction', physics: 'total momentum kept; Newton’s third law', ref: 'Newton 1687',
    known: { G: k('partial', 'the third law under reading A; as written a body drives itself', 'loop2/research.md R5, C1') },
    picture: { shows: 'two bodies passing, each turned as much as the other', preset: 'gravity.pass', expect: { kind: 'balanced-turns', line: 'each body turned as much as the other' } } },
  { id: 'conservation.heading', area: 'conservation', name: 'Heading kept exactly, numbers on the mean', physics: 'what moves keeps its momentum', ref: 'Noether 1918',
    known: { G: k('holds', 'Σ heading exact through every trade; the count on the mean only', 'loop2/research.md A8') },
    picture: { shows: 'the sum of every ray\'s heading, one arrow that never moves', expect: { kind: 'fixed-arrow', line: 'the sum of every heading: an arrow that never moves' } } },
  { id: 'conservation.energy', area: 'conservation', name: 'Energy is conserved', physics: 'no violation seen', ref: 'Noether 1918' ,
    picture: { shows: 'one bar for everything there is, never changing', expect: { kind: 'fixed-bar', line: 'everything there is: a bar that never changes' } } },
  { id: 'conservation.angular', area: 'conservation', name: 'Angular momentum is conserved', physics: 'no violation seen', ref: 'Noether 1918',
    known: { G: k('fails', 'a vortex ring of heading is gone in about 7 ticks at every size', 'hyd/why.md §39') },
    picture: { shows: 'a ring of rays turning, still turning', expect: { kind: 'turning-ring', line: 'a ring of rays turning, still turning' } } },
  { id: 'conservation.second-law', area: 'conservation', name: 'The second law', physics: 'a closed system’s entropy does not fall', ref: 'Clausius 1865',
    known: { G: k('partial', 'the vacuum settles from any start', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'a world started in order, coming to an even churn', preset: 'vacuum', expect: { kind: 'even-churn', line: 'from order to an even churn, never back' } } },
  // matter
  { id: 'matter.vacuum', area: 'matter', name: 'Empty space is steady', physics: 'the vacuum is the same everywhere and always', ref: '—', test: vacuum,
    known: { G: k('holds', 'settles from any start, rays and field agreeing', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'empty space churning evenly, never still and never different', test: true, expect: { kind: 'even-churn', line: 'the same churn everywhere, always' }, measure: 'level' }, configurable: true },
  { id: 'matter.stability', area: 'matter', name: 'Matter is stable', physics: 'atoms don’t collapse; bulk matter has a floor', ref: 'Dyson, Lenard 1967; Lieb 1976', of: ['XOR+XOR'],
    known: { 'XOR+XOR': k('partial', 'an intact nucleus of closed space holds its level in every seed', 'hyd/why.md §45; hyd/nucleus-report.md') },
    picture: { shows: 'a nucleus of closed space taking electrons and holding its level', expect: { kind: 'held-level', line: 'the nucleus holding its level' } } },
  // gravity, more
  { id: 'gravity.first-law', area: 'gravity', name: 'A free body coasts', physics: 'with no force on it a body keeps its speed and heading', ref: 'Newton 1687 (first law)', theorem: 'dynamics.selfpush',
    known: { G: k('fails', 'a dim body pushes itself, and slow bodies drag: coasting fails as written', 'memory moving-body-as-the-rules, heading-keeping-turn; loop2/research.md R5') },
    picture: { shows: 'a body let go at a speed, alone in the vacuum, beside its ghost going straight on', expect: { kind: 'coasting-body', line: 'the ghost goes on at the same speed, straight' } } },
  { id: 'gravity.superposition', area: 'gravity', name: 'Pulls add', physics: 'the pull of many bodies is the sum of each one’s', ref: 'Newton 1687', theorem: 'gravity.superposition',
    known: { G: k('holds', 'superposition holds for what a body sends', 'REPORT-2026-12-26.md §1; derivations/G.md gravity.superposition') },
    picture: { shows: 'two bodies’ arrows of pull at a point, and their sum', expect: { kind: 'adding-arrows', line: 'the pull at a point is the two pulls added' } } },
  { id: 'gravity.no-shielding', area: 'gravity', name: 'Nothing shields gravity', physics: 'a body between two others takes nothing from their pull (Majorana: h < 10⁻²¹ m²/kg)', ref: 'Majorana 1920; Unnikrishnan, Gillies 2000', theorem: 'gravity.shielding',
    known: { G: k('fails', 'a third body on the line takes s ≈ 0.52 b of the pull, 32% when bright', 'derivations/G.md gravity.shielding') },
    picture: { shows: 'two bodies pulling across a third set between them, the pull unchanged', expect: { kind: 'unshielded', line: 'the pull across the middle body is as without it' } } },
  { id: 'gravity.shell-theorem', area: 'gravity', name: 'Newton’s shell theorem', physics: 'outside a round shell it pulls as a point; inside it, not at all', ref: 'Newton 1687 (Principia I.70–71)', theorem: 'gravity.superposition',
    known: { G: k('holds', 'g inside a shell = 0, from superposition (derived, not measured)', 'derivations/G.md gravity.superposition') },
    picture: { shows: 'a hollow shell of bodies: test points inside drift nowhere, outside fall to its middle', expect: { kind: 'hollow-shell', line: 'still inside, falling to the middle outside' } } },
  { id: 'gravity.horizon', area: 'gravity', name: 'Black holes have horizons', physics: 'within r = 2GM/c² nothing gets out; seen by the EHT and in mergers', ref: 'Schwarzschild 1916; EHT 2019', theorem: 'gravity.horizon',
    known: { G: k('unknown', 'bright bodies are the theory’s black-hole limit; not measured', 'spec/dim-bodies.md; derivations/G.md gravity.horizon') },
    picture: { shows: 'rays sent round a bright body: inside a radius none come out', expect: { kind: 'horizon', line: 'inside the ring nothing gets out' } } },
  // electromagnetism, more
  { id: 'em.magnetism', area: 'electromagnetism', name: 'Moving charge makes magnetism', physics: 'currents attract or repel; F = q v × B (Ampère, Lorentz)', ref: 'Ampère 1820; Lorentz 1895', of: ['XOR+XOR'],
    known: { 'XOR+XOR': k('unknown', 'currents not measured (listed missing by critic round 11)', 'loop2/research.md, critic round 11') },
    picture: { shows: 'two parallel streams of charge, drawn together when alike, apart when opposite', expect: { kind: 'current-pull', line: 'parallel currents pull together, opposite push apart' } } },
  { id: 'em.quantized', area: 'electromagnetism', name: 'Charge comes in units', physics: 'every charge is a whole multiple of e', ref: 'Millikan 1913', of: ['XOR+XOR'],
    known: { 'XOR+XOR': k('unknown', 'a ray carries ±1, but what a body holds is not yet read as whole units', 'physics/theories/XOR+XOR.ray') },
    picture: { shows: 'a body’s charge read tick by tick, stepping in whole units', expect: { kind: 'charge-steps', line: 'it steps one unit at a time' } } },
  { id: 'em.radiation-pressure', area: 'electromagnetism', name: 'Light pushes', physics: 'light carries momentum E/c', ref: 'Lebedev 1901; Nichols, Hull 1903',
    picture: { shows: 'a beam on a free body, the body pushed along it', expect: { kind: 'pushed-body', line: 'the body is pushed along the beam' } } },
  { id: 'em.refraction', area: 'electromagnetism', name: 'Refraction (Snell’s law)', physics: 'n₁ sin θ₁ = n₂ sin θ₂ at a boundary', ref: 'Snell 1621; Descartes 1637',
    known: { G: k('unknown', '/t is refraction at a point; its field forms are approximate (the rays spread headings 1.4× more under one a point)', 'refraction/; research/harness/flux-field.ts') },
    picture: { shows: 'a beam crossing into a denser region, bending toward the normal', expect: { kind: 'snell', line: 'the beam bends as Snell’s law has it' } } },
  { id: 'em.energy-frequency', area: 'electromagnetism', name: 'Light’s energy goes with its frequency (E = hν)', physics: 'one quantum carries hν', ref: 'Planck 1900; Einstein 1905',
    known: { G: k('partial', 'the self-push per unit pull is ordered by the spectral slope (the dose test)', 'hyd/why.md §43') },
    picture: { shows: 'two trains of light, the denser one pushing harder', expect: { kind: 'frequency-dose', line: 'the push grows with the frequency' } } },
  // quantum, more
  { id: 'quantum.born', area: 'quantum', name: 'The Born rule: no third-order interference', physics: 'Sorkin’s κ = 0, to 10⁻²', ref: 'Sorkin 1994; Sinha et al. 2010',
    known: { G: k('unknown', 'on the rays not resolvable at feasible cost; on the field the mean is not additive, a weak nonlinearity, not interference', 'loop2/research.md §10.38, §10.42') },
    picture: { shows: 'three slits, each pair and all three open: all three is the pairs added, less the singles', expect: { kind: 'no-third-order', line: 'all three open is the pairs added, less the singles' } } },
  { id: 'quantum.lines', area: 'quantum', name: 'Atoms jump between levels', physics: 'discrete lines: an atom absorbs and emits only between its levels', ref: 'Kirchhoff, Bunsen 1859; Franck, Hertz 1914', of: ['XOR+XOR'],
    known: { 'XOR+XOR': k('partial', 'each electron steps the nucleus down one rung and the rung holds; hand-back refills; nothing from outside lifts it', 'REPORT-2026-12-26.md §4; films atom.form.*') },
    picture: { shows: 'a nucleus hit by rays, jumping a rung up and falling back', expect: { kind: 'level-jumps', line: 'it jumps whole rungs, never between' } } },
  { id: 'quantum.spin', area: 'quantum', name: 'Spin ½ and spin-statistics', physics: 'an electron returns only after 720°; half-integer spins exclude', ref: 'Stern, Gerlach 1922; Pauli 1940', of: ['XOR+XOR'],
    known: { 'XOR+XOR': k('fails', 'spin’s factor 2 is put in, not derived (the user’s call)', 'REPORT-2026-12-26.md §1') },
    picture: { shows: 'a body turned once, not yet as it was; turned twice, back', expect: { kind: 'spin-turn', line: 'back only after two whole turns' } } },
  { id: 'quantum.tunnelling', area: 'quantum', name: 'Tunnelling', physics: 'a packet crosses a barrier above its energy, falling off as e^(−2κa)', ref: 'Gamow 1928; Esaki 1958',
    picture: { shows: 'a packet at a wall, part of it found beyond', expect: { kind: 'tunnel', line: 'some gets through, less the thicker the wall' } } },
  { id: 'quantum.blackbody', area: 'quantum', name: 'Planck’s spectrum', physics: 'thermal light peaks at ν ∝ T and falls off as e^(−hν/kT)', ref: 'Planck 1900; COBE 1990',
    known: { G: k('fails', 'the vacuum as written is equipartition: the same power in every mode', 'loop2/research.md §10.37') },
    picture: { shows: 'the vacuum’s power per mode, against Planck’s curve', expect: { kind: 'planck-curve', line: 'power rises, peaks, and falls away' } } },
  { id: 'quantum.antibunching', area: 'quantum', name: 'One emitter antibunches (g² < 1)', physics: 'a single atom never gives two clicks at once', ref: 'Kimble, Dagenais, Mandel 1977',
    known: { G: k('partial', 'exclusion antibunches a mode on the rays; the source’s own light not resolved', 'loop2/research.md §10.46') },
    picture: { shows: 'two detectors on one emitter, never clicking together', expect: { kind: 'antibunched-clicks', line: 'never two clicks at once' } } },
  // relativity, more
  { id: 'relativity.aberration', area: 'relativity', name: 'Aberration', physics: 'a moving observer sees light come in tilted forward by v/c', ref: 'Bradley 1729',
    picture: { shows: 'rays falling on a body at rest and on one moving: tilted toward the motion', expect: { kind: 'tilted-rain', line: 'the moving one sees them tilted by v/c' } } },
  { id: 'relativity.doppler', area: 'relativity', name: 'Doppler shift', physics: 'f′ = f √((1 + β)/(1 − β)) for a source coming near', ref: 'Doppler 1842; Ives, Stilwell 1938',
    picture: { shows: 'a moving source’s light bunched ahead, spread behind', expect: { kind: 'shifted-pulses', line: 'closer ahead, wider behind' } } },
  { id: 'relativity.mass-energy', area: 'relativity', name: 'E = mc²: mass trades with motion', physics: 'what moves gains in mass; a body’s energy is mc²', ref: 'Einstein 1905',
    known: { G: k('unknown', 'a body’s clock is its internal motion, traded against its motion through space (the user’s idea); to be read by identity', 'memory clock-is-internal-update; research/harness/clock.mjs') },
    picture: { shows: 'a body’s turning inside slowing as it moves faster, the two adding to c', expect: { kind: 'mass-trade', line: 'inside and through space add to c' } } },
  { id: 'relativity.gravitational-dilation', area: 'relativity', name: 'Clocks run slow near mass', physics: 'dτ/dt = √(1 − 2GM/rc²); GPS corrects 45 μs a day', ref: 'Hafele, Keating 1972; Chou et al. 2010', theorem: 'gravity.clock',
    known: { G: k('partial', 'round a held dim source the update rate falls as b/r, the Newtonian shape, at ~5% of GR’s size', 'loop2/research.md §10.43; research/harness/nucprof.mjs') },
    picture: { shows: 'clocks at rings round a body, the nearer beating slower', expect: { kind: 'slowed-clocks', line: 'the nearer the body, the slower it beats' } } },
  // conservation, more
  { id: 'conservation.detailed-balance', area: 'conservation', name: 'Equilibrium is time-symmetric', physics: 'at equilibrium every process is balanced by its reverse', ref: 'Boltzmann 1872; Onsager 1931',
    known: { G: k('fails', 'the vacuum is not in detailed balance: its cross-correlation is not time-symmetric', 'loop2/research.md §10.29') },
    picture: { shows: 'the vacuum run forward beside it run back, alike', expect: { kind: 'balanced-flows', line: 'forward and back look the same' } } },
  // consistency: the theory's own checks
  { id: 'consistency.rays-field', area: 'consistency', name: 'The rays and the field are one dynamics', physics: 'the continuous form is the rays’ mean, pass by pass', ref: 'derivations/G.md dynamics.equivalent', theorem: 'dynamics.equivalent',
    known: { G: k('partial', 'equal on the mean; under /t one a point the rays spread headings 1.4× more than the field', 'refraction/; derivations/G.md dynamics.equivalent') },
    picture: { shows: 'the rays and the field side by side, the same', expect: { kind: 'side-by-side', line: 'the two halves look alike' } } },
  { id: 'consistency.discrete-continuum', area: 'consistency', name: 'The discrete world agrees with the continuum', physics: 'a reading on the rays agrees with its derivation', ref: 'memory discrete-move-order-dependence',
    known: { G: k('partial', 'residual 5–8%, a correlation', 'memory discrete-move-order-dependence') },
    picture: { shows: 'the rays’ density beside the derived value', expect: { kind: 'side-by-side', line: 'the two halves look alike' } } },
  { id: 'consistency.readings-act', area: 'consistency', name: 'Every reading acts', physics: 'what the rules leave open changes the world when chosen', ref: 'test/trades.test.ts',
    known: { G: k('holds', 'every /t reading changes the hash, all distinct', 'test/trades.test.ts') },
    picture: { shows: 'one world under each reading, side by side, each different', expect: { kind: 'side-by-side', line: 'each reading, a different world' } } },
  { id: 'consistency.joins-local', area: 'consistency', name: 'Far from joins, the lattice is plain', physics: 'a join changes only what is near it', ref: 'test/trades.test.ts',
    known: { G: k('holds', 'far from the joins the field matches a plain space to 4×10⁻⁵ of its spread', 'test/trades.test.ts') },
    picture: { shows: 'a joined space beside a plain one, alike away from the joins', expect: { kind: 'side-by-side', line: 'alike away from the joins' } } },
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
  const v = l.test.judge(m, twin, theoryName), own = v.checks ?? [], checks = (m.checks ?? []).filter(x => !own.some(y => y.name === x.name)).concat(own, twin ? [{ name: 'twin', ok: true, says: 'read against the same world without the body (same seed and start)' }] : [])
  const c = checked(v.value, checks.filter(x => !l.test!.needs || l.test!.needs.includes(x.name)))
  return { ...v, state: v.state === 'not measurable' || v.state === 'unknown' || c.ok ? v.state : 'unchecked', says: c.ok ? v.says : `${v.says}; unchecked: ${c.failed.map(n => checks.find(x => x.name === n)!.says).join('; ')}`, checks, m }
}
