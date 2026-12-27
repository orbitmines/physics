# Catalogue: established physics as testable laws, against G, XOR and XOR+XOR (2026-12-27)

What physics has to meet, area by area, written so `session/Laws.ts` can import it. Each entry is one law: what is observed, how it
would show on rays, ways, folds, polarity, charge and closed spaces, what research has found, its picture, and its priority.
This is a reading of the research. Nothing here was run for it.

## How to read an entry

- **id** is `area.name`. **exists** means the id is already in `session/Laws.ts`. It has 60 today: 56 are catalogued here, and the four
  `consistency.*` checks are not physics (see the end). **new** means it is not.
  Existing ids are kept as they are, even where an entry sits in another section here (for example `quantum.rydberg` is under
  atoms).
- **Law:** one line, with the observed value or precision and a primary reference (author, year).
- **Of:** the theories it is asked of. G is gravity's rules (rays, folds, creation, trades). XOR adds polarity, and XOR+XOR adds
  charge. "needs more" means none of the three rules has anything it could be read off.
- **Rules:** the analogue in the rules' own terms, and the measurement that would test it. "No analogue yet" where none can be
  named.
- **Status:** from research, with the file and § where it is. Paths are relative to `research/2026-12-25/` unless they start with
  `memory:` (a note in the auto-memory) or `session/`. The status words map onto `Laws.ts`'s `State`:
  - holds, partial and fails map to themselves;
  - "not measured" maps to `unknown`;
  - "not posed" (the rules have nothing to read it off) maps to `not measurable`;
  - "prediction" (a bright-body or numeric claim to confront with data) maps to `partial`, with the prediction in `says`.
- **Picture:** two layers, in the house style (minimal, no text, one effect): the ghost of what the law says, then the live
  theory's quantity drawn over it.
- **Priority:**
  - 1: central, and testable now with an existing harness. That means `session/Measure.ts` asks (lit, polarity, charge, folds,
    space, shells round a point, body momenta, twins) or a script in `research/harness/INDEX.md`.
  - 2: testable with a new harness, or with a research script still to be ported to `research/harness/`.
  - 3: not yet testable. It waits on an orbit, bound levels, a cloud that holds, a phase, or rules beyond these.

### Areas
`Laws.ts` has six areas: gravity, electromagnetism, quantum, relativity, conservation, matter. This catalogue adds five:
**atoms, chemistry, nuclear, particles, thermodynamics**. If the integration agent prefers to keep six, map them as follows:
- atoms and chemistry go to `quantum`;
- nuclear and particles go to `matter`;
- thermodynamics goes to `conservation`.

Id prefixes: `gravity.`, `em.`, `quantum.`, `atoms.`, `chemistry.`, `matter.`, `nuclear.`, `particles.`, `relativity.`,
`thermo.`, `conservation.`.

### What every status rests on (shared context)
- **Rules:** editor main. G's own-ways creation (`was`) is adopted. The charge package is R1 + LANDQ, with hand-back in
  XOR+XOR. /t is as written (R0), and its rewording ("one trade a point a tick") is under audit (`refraction/why.md`,
  `loop2/critic-round11.md` B1).
- **Dim bodies:** laws are judged at small b. Bright-body effects are predictions (spec/dim-bodies.md, memory:ordinary-bodies-are-dim).
- **The measurement audit** (`loop2/research.md` §10 intro, `loop2/state.md` "Audit"): judge by what the rules conserve
  (heading, polarity flux) through whole shells, at the plateau, in boxes well past the source. Never by a per-way share. Any
  "dies in a few steps" verdict is suspect until audited (memory:few-step-death-is-measurement).
- **Light is an aggregate** (packet trains with vacuum between them), so it isn't judged by a perfect continuous mode
  (`loop2/state.md` "Correction").
- **Local means graph-local.** Bell violations and FTL through joins are not inconsistencies in themselves
  (memory:local-means-graph-local).
- **A clock is a body's internal update,** and a moving body's internal share is √(1−β²) as an aggregate. Never test a clock on
  imposed motion (memory:clock-is-internal-update).

---

## 1. Gravity

### gravity.inverse-square · exists
- **Law:** F = G m₁m₂/r². Yukawa deviations of gravitational strength are excluded below 38.6 μm, tested from 52 μm to 3 mm
  (Lee, Adelberger et al. 2020). Kepler's third law holds across the planets to ~10⁻⁹.
- **Of:** G, XOR, XOR+XOR.
- **Rules:** the pull (momentum + push) on a held dim test body from a held dim source, against R at the plateau, in an open box
  well past R. Also its strength per brightness, against a sourceless twin.
- **Status:** **partial.**
  - On the trade-model field, Newton holds to 5% out to R 14 (Ewald-corrected) (memory:flat-curves-need-no-draws).
  - The EVEN24 slope is 2.00 only between R 4 and 6, then 2.3–2.5, with the strength 37% down by R 20 (`loop2/research.md`
    round 4 N3; REPORT §7).
  - Under own-ways, R²γ is flat over R 6–16 at the plateau (`loop2/research.md` §8.3, quoted in §10.43).
  - The audit found a 1/r² heading flux to the box edge on both levels (§10.2).
- **Picture:** ghost: two dim bodies with a faint 1/r² line between them at several separations. Live: the measured pull's arrow
  on the test body at each separation, its length scaled so 1/r² arrows would all touch the ghost line.
- **Priority:** 1 (`e2f.mjs` src mode; `flux-field.ts`).

### gravity.gauss · exists
- **Law:** the flux of a point source through any closed surface is the same (Gauss 1813).
- **Of:** G, XOR, XOR+XOR.
- **Rules:** the outward heading flux of a held dim body through whole shells, against a twin (the `flux` test in Laws.ts).
- **Status:** **holds.** r²·flux is constant to 1% on both levels (`loop2/state.md` "What stands"; REPORT §1).
- **Picture:** ghost: concentric shells drawn equally bright. Live: each shell lit by its measured flux, so any shell that
  differs shows as brighter or dimmer.
- **Priority:** 1 (Laws.ts `flux(false)`; `flux-rays.ts`).

### gravity.superposition · exists
- **Law:** the pulls of masses add linearly. An extended body pulls as the sum of its points (Newton 1687; tested implicitly in
  every ephemeris).
- **Of:** G, XOR, XOR+XOR.
- **Rules:** the pull of a line, a sheet or a shell of dim held points, against the sum of single-point pulls at the same place.
- **Status:** **holds.** Lines, sheets and shells pull as their points do (`loop2/state.md` "What stands"; REPORT §1).
- **Picture:** ghost: the separate arrows of each point's pull, laid tip to tail. Live: the measured total arrow, landing on the
  ghost sum.
- **Priority:** 1 (`flux-field.ts`, e2f pattern).

### gravity.shell-theorem · exists
- **Law:** there is no net pull inside a hollow spherical shell, and outside it the shell pulls as a point (Newton 1687).
- **Of:** G.
- **Rules:** a dim test body at r = 0, 3, 6, 9 inside a shell of held dim points (radius 12), and at 14 and 18 outside
  (`loop2/critic-round11.md` A5a). With shielding of ~0.52·b, the inside pull need not vanish.
- **Status:** **partial.** Inside a shell the pull is under 0.07% of the same mass at its middle (`loop2/state.md` "What
  stands"). That predates the shielding correction, and A5a has not been run.
- **Picture:** ghost: a hollow ring of bodies with a calm, empty middle. Live: the test body's pull arrows at each radius, which
  should vanish inside and grow outside.
- **Priority:** 2 (new "shell" harness on `flux-field.ts`).

### gravity.wep · exists
- **Law:** all bodies fall alike: η = [−1.5 ± 2.3 ± 1.5]×10⁻¹⁵ between Ti and Pt (MICROSCOPE, Touboul et al. 2022).
- **Of:** G, XOR, XOR+XOR.
- **Rules:** two free test bodies of different brightness, size and composition (charge) released side by side near a source.
  Compare their accelerations.
- **Status:** **partial.**
  - Dim bodies fall alike to 2% under reading A, which is not adopted (`loop2/state.md`).
  - As written, extended bodies fall 16–21% slow under A (REPORT §7).
  - It fails above b ≈ .02, at 1.34× at b .4 (prediction, `loop2/state.md`).
  - Free bodies self-push (see gravity.first-law), which blocks a clean fall.
- **Picture:** ghost: two bodies falling side by side on one parabola. Live: the two measured tracks, drawn so any split between
  them shows.
- **Priority:** 1 (Measure.ts bodies with `moves: true`; e2f).

### gravity.masses · new
- **Law:** inertial, passive and active gravitational mass are one quantity. Active = passive to 4×10⁻¹² (Kreuzer 1968; lunar
  ranging, Bartlett & van Buren 1986).
- **Of:** G.
- **Rules:** three operational masses of one standard body (b .05, 1 and 19 points) (`loop2/critic-round11.md` B4):
  - inertial: Δv after a known impulse, over the 20 ticks before the push builds;
  - passive: its fall at R 8 from a standard source;
  - active: its pull on a standard test body.
- **Status:** **not measured.** The mass definitions in use disagree: hand-set 2000, natural 24·b, and m̄ = 0.277·24·b
  (`loop2/critic-round11.md` B4). "5% of GR" becomes 1.5% with m̄ (§10.43).
- **Picture:** ghost: one body with three equal bars (kicked, falling, pulling). Live: the three measured bars.
- **Priority:** 1 (e2f.mjs + Measure.ts bodies).

### gravity.strong-equivalence · new
- **Law:** self-gravitating bodies fall alike too (Nordtvedt effect). Lunar ranging gives η_N ≈ 10⁻⁴, and the triple pulsar gives
  Δ < 2.6×10⁻⁶ (Archibald et al. 2018; Voisin et al. 2020).
- **Of:** G.
- **Rules:** the fall of bright (compact) against dim bodies of the same passive mass.
- **Status:** **prediction (violated).**
  - The fall ratio depends on composition and size, at 1.7–2.4 for radius 1–2.5 (`critic/round6.md` l.43).
  - WEP breaks above b ≈ .02 (`loop2/state.md` predictions).
  - Confronting it needs brightness mapped to compactness.
- **Picture:** ghost: a bright and a dim body falling together. Live: the bright one's measured track peeling off.
- **Priority:** 2.

### gravity.kepler · new
- **Law:** bound orbits are ellipses, sweep equal areas and have T² ∝ a³ (Kepler 1609, 1619).
- **Of:** G.
- **Rules:** a dim free body launched tangentially round a held source, followed for many orbits.
- **Status:** **not posed.** No orbit exists: a dim body is kicked off at its first step, including under reading A with
  fractional momentum (`loop2/research.md` R3; REPORT §7; round 2 §2.3).
- **Picture:** ghost: a closed ellipse with equal-area wedges. Live: the body's measured track.
- **Priority:** 3 (needs a body that coasts).

### gravity.perihelion · exists
- **Law:** Mercury's perihelion advances 42.98 ± 0.04″/cy beyond Newton (Le Verrier 1859; Einstein 1915; Will 2014).
- **Of:** G.
- **Rules:** the rotation of a bound orbit's nearest point a turn.
- **Status:** **not posed.** No orbit exists (`loop2/research.md` R3).
- **Picture:** ghost: a rosette orbit. Live: the measured nearest points, tick by tick.
- **Priority:** 3.

### gravity.aberration · new
- **Law:** the pull points at the source's present position, not its retarded one. Laplace's bound is c_g > 7×10⁶ c for a
  retarded Newtonian pull. GR cancels the aberration to O(v²) (Laplace 1805; Carlip 2000).
- **Of:** G.
- **Rules:** a held source driven at β = .05 and .1, with a dim test body abeam. Read the angle of the pull against the present,
  retarded and extrapolated positions (`loop2/critic-round11.md` A2).
- **Status:** **not measured.**
  - The old field's pull lagged even behind the light-retarded place, at 2–3.6×, and retarded orbits grow
    (memory:gravity-critique-audit).
  - `research/harness/aberration.ts` is being written.
- **Picture:** ghost: the source moving, with a faint mark at its present place and one at its retarded place. Live: the test
  body's pull arrow, pointing at one of them.
- **Priority:** 1 (`aberration.ts`).

### gravity.tides · new
- **Law:** tidal acceleration is 2GMr/R³, which stretches a body along the line to the source (Newton 1687).
- **Of:** G.
- **Rules:** the pull difference across a held extended dim body (its near points against its far points).
- **Status:** **not measured.** It follows from 1/R² where that holds (critic-round11 A9: cheap, low information).
- **Picture:** ghost: a round body stretched into an ellipse toward the source. Live: the measured pull arrows on its near and far
  points.
- **Priority:** 2.

### gravity.no-shielding · exists
- **Law:** gravity is not shielded by matter between the bodies. Majorana-type shielding is h < 10⁻²¹ m²/kg (Eckhardt 1990, lunar
  ranging).
- **Of:** G.
- **Rules:** the pull on a test body with and without a dim screen body on the line.
- **Status:** **prediction (measured).** s ≈ 0.52–0.55·b. With lunar ranging this gives the Earth b ≲ 8×10⁻¹⁴ a way and a step
  ≲ 8 km, the first anchor to real matter (`loop2/research.md` "#24"; `loop2/state.md` predictions; REPORT §5 gives .52 → .55
  on the 64-bit rerun).
- **Picture:** ghost: two bodies with an unbroken pull line through a third body between them. Live: the pull measured behind the
  screen, dimmed by the shielding.
- **Priority:** 1 (the `gravity.shielding` theorem; e2f).

### gravity.redshift · exists
- **Law:** clocks deeper in a potential run slow: Δf/f = gh/c².
  - Pound & Rebka 1960 (10%);
  - Gravity Probe A, Vessot et al. 1980 (1.4×10⁻⁴);
  - the Galileo 5/6 satellites, 2.5×10⁻⁵ (Delva et al. 2018).
- **Of:** G (XOR+XOR for a nucleus clock).
- **Rules:** a body's internal update rate (a broken nucleus's closed-way change rate) held at R 8, 12 and 16 from a dim source,
  against far away (`loop2/critic-round11.md` B3).
- **Status:** **partial / under review.**
  - The vacuum's event rate falls as b/r near a source: GR's sign, with the Newtonian potential's shape, at ~5% of GR's size
    (~1.5% with m̄) (`loop2/research.md` §10.43). That is the vacuum's rate, not a body's clock.
  - The bombarded nucleus changes by 1–7% with no trend (`loop2/state.md` "Units error").
  - The bright-source clock shows no shift ordered in b or r at 0.35% (§10.13).
- **Picture:** ghost: two identical clocks, one near a body and one far, the near one beating slower. Live: each clock's measured
  internal-update rate as its beat.
- **Priority:** 1 (`clock.mjs`, `rsnap2.mjs`).

### gravity.bending · exists
- **Law:** light bends by twice Newton's amount, 1.75″ at the Sun's limb: γ − 1 = (2.1 ± 2.3)×10⁻⁵ (Dyson, Eddington, Davidson
  1920; Bertotti, Iess, Tortora 2003).
- **Of:** G, XOR+XOR.
- **Rules:** a tagged light train's exit heading past a held dim source, against a sourceless twin, on the rays (`l1.mjs`).
- **Status:** **fails on G; partial on XOR+XOR.**
  - The rules give B = A (γ = −1) (memory:metric-from-rules).
  - On G a beam bends away, with α ∝ 1/b on heading (`loop2/state.md` Audit; hyd/why.md §40).
  - Past an intact XOR+XOR closed space it bends toward it, with the twin pending (hyd §40).
- **Picture:** ghost: a straight beam and the GR-bent beam past a body. Live: the measured train's path.
- **Priority:** 1 (`l1.mjs`).

### gravity.shapiro · exists
- **Law:** an echo passing the Sun is delayed by up to ~200 μs, with γ as above (Shapiro 1964; Bertotti et al. 2003).
- **Of:** G.
- **Rules:** the transit time of a pulse past a held source against a twin, A−B against C−D (`l2b.mjs`).
- **Status:** **fails.** It is an advance on the field, not a delay; its range and b law can't be read on the field (hyd §42;
  `loop2/research.md` R2; `loop2/state.md` round 11).
- **Picture:** ghost: two pulses sent together, the one past the body arriving late. Live: the measured arrival marks.
- **Priority:** 1 (`l2b.mjs`; on the rays with `l1.mjs`).

### gravity.lensing · new
- **Law:** mass lenses the light behind it: Einstein rings, multiple images, and weak-lensing mass maps (Walsh, Carswell, Weymann
  1979; Clowe et al. 2006).
- **Of:** G.
- **Rules:** a field of parallel trains past a held body, and where they cross behind it.
- **Status:** **fails by implication.** It follows gravity.bending, which bends away on G.
- **Picture:** ghost: parallel rays converging to a focus behind a body. Live: the measured trains, diverging.
- **Priority:** 3 (needs bending first).

### gravity.frame-dragging · new
- **Law:** a rotating mass drags inertial frames: 37.2 ± 7.2 mas/yr against GR's 39.2 (Gravity Probe B, Everitt et al. 2011;
  LAGEOS, Ciufolini & Pavlis 2004).
- **Of:** G.
- **Rules:** a rotating body (a ring of heading) and the heading it induces in the vacuum or on a test body near it.
- **Status:** **not measured.** A vortex ring of heading is gone in ~7 ticks (hyd §39), so a rotating source can't yet be held.
- **Picture:** ghost: a spinning body with the space around it swirling the same way. Live: the measured vacuum heading round it.
- **Priority:** 3.

### gravity.geodetic · new
- **Law:** a gyroscope in orbit precesses geodetically: 6601.8 ± 18.3 mas/yr against GR's 6606.1 (Everitt et al. 2011).
- **Of:** G.
- **Rules:** the heading of a carried ray set (a gyroscope) round an orbit.
- **Status:** **not posed.** There is no orbit.
- **Picture:** ghost: an arrow carried round an orbit, slowly turning. Live: the carried set's heading.
- **Priority:** 3.

### gravity.waves · exists
- **Law:** gravitational waves travel at c: −3×10⁻¹⁵ < Δv/c < 7×10⁻¹⁶ (LIGO/Virgo GW170817; Abbott et al. 2017).
- **Of:** G.
- **Rules:** a swung bright (black-hole-like) source, and the arrival of its ripple at distant shells, as packets.
- **Status:** **fails as tested; open as packets.**
  - A dim source's ripple spreads rather than travels (`loop2/research.md` R1).
  - A rerun at high b, as packets, is open (`loop2/state.md` Correction table).
- **Picture:** ghost: rings leaving a swinging pair at c. Live: the measured ripple front.
- **Priority:** 2.

### gravity.wave-emission · new
- **Law:** binaries lose energy to quadrupole radiation. Hulse–Taylor's orbital decay agrees with GR to 0.9983 ± 0.0016
  (Weisberg & Huang 2016). The double pulsar agrees to 1.3×10⁻⁴ (Kramer et al. 2021). Mergers chirp (GW150914, Abbott et al.
  2016).
- **Of:** G.
- **Rules:** an orbit's period falling as its sends carry off motion.
- **Status:** **not posed.** There is no orbit.
- **Picture:** ghost: a binary spiralling in with rings leaving it. Live: the measured separation.
- **Priority:** 3.

### gravity.birkhoff · new
- **Law:** a spherically pulsating mass sends no monopole radiation outside it (Birkhoff 1923).
- **Of:** G.
- **Rules:** a shell whose brightness is modulated as b(1 + ε sin ωt); read the field outside it at r 18–30 (`loop2/critic-round11.md`
  A5b).
- **Status:** **not measured.** Since mass is emission here, an outgoing monopole wave at the vacuum's sound speed is expected: a
  prediction, not a failure (`loop2/critic-round11.md` A5b).
- **Picture:** ghost: a breathing shell with still space outside it. Live: the measured outside field, rippling or still.
- **Priority:** 2 (new harness on `flux-field.ts`).

### gravity.horizon · exists
- **Law:** horizons and photon rings. M87*'s ring is 42 ± 3 μas, as GR predicts (Event Horizon Telescope 2019).
- **Of:** G.
- **Rules:** a bright body (b → 1) and whether rays sent inward ever come out. This is the black-hole side of dim-bodies.md.
- **Status:** **fails / not standing.** The `gravity.horizon` theorem was proposed as "does not stand" (memory:metric-from-rules;
  REPORT §8 decision 9).
- **Picture:** ghost: a dark disc ringed by light. Live: the measured escape of rays round a bright body.
- **Priority:** 3.

### gravity.hubble · new
- **Law:** recession speed is proportional to distance, v = H₀d. H₀ = 67.4 ± 0.5 (Planck 2018) against 73.0 ± 1.0 km/s/Mpc
  (Riess et al. 2022). H₀t₀ ≈ 0.95 (Hubble 1929; Lemaître 1927).
- **Of:** G.
- **Rules:** space grows in the bulk at a constant rate a point, so two marked points separate at a rate ∝ their distance.
- **Status:** **partial.** The growth is in the bulk at a constant rate a point (`loop2/research.md` §10.26), and it coasts at
  L ∝ t, q = 0 (§9.5; `loop2/state.md` round 8). So a Hubble-like linear law with H = 1/t: H₀t₀ = 1 against 0.95.
- **Picture:** ghost: dots on a grid spreading, the far ones faster. Live: the measured separation of marked points.
- **Priority:** 1 (Measure.ts `space`).

### gravity.cosmology · exists
- **Law:** the expansion accelerates: q₀ ≈ −0.55, Ω_Λ ≈ 0.685 (Riess et al. 1998; Perlmutter et al. 1999; Planck 2018).
- **Of:** G.
- **Rules:** the growth of an open world from one point, L(t).
- **Status:** **fails.** It coasts, q = 0. The old t^{1/3} is withdrawn (`loop2/state.md` round 8, update 27c; `loop2/research.md`
  §9.5, §10.26).
- **Picture:** ghost: space growing from a point, faster as it goes. Live: the measured radius against tick.
- **Priority:** 1 (preset `space.expansion`).

### gravity.cmb · new
- **Law:** the cosmic background is a blackbody at 2.72548 ± 0.00057 K, with deviations under 50 ppm and anisotropies with
  acoustic peaks (Mather et al. 1994; Fixsen 2009; Planck 2018).
- **Of:** G (needs a thermal radiation spectrum).
- **Rules:** the vacuum's spectrum per mode as a Planck curve.
- **Status:** **fails via quantum.blackbody.** The power per mode is flat as written and ω^0.8 under own-ways (§10.37).
- **Picture:** ghost: a Planck curve. Live: the measured power per mode.
- **Priority:** 3.

### gravity.bbn · new
- **Law:** light elements formed in the first minutes: Y_p ≈ 0.245, D/H = (2.527 ± 0.030)×10⁻⁵ (Alpher, Bethe, Gamow 1948;
  Cooke, Pettini, Steidel 2018).
- **Of:** needs more (nuclear physics).
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a falling temperature line, with abundance bars freezing in. Live: none yet.
- **Priority:** 3.

### gravity.structure · new
- **Law:** large-scale structure has the baryon acoustic scale of ~150 Mpc (Eisenstein et al. 2005; Cole et al. 2005).
- **Of:** G.
- **Rules:** clustering of bodies or density in a large growing world.
- **Status:** **not measured.**
- **Picture:** ghost: a web of filaments. Live: the measured density field.
- **Priority:** 3.

### gravity.flat-curves · exists
- **Law:** rotation curves stay flat far out: v⁴ = G M a₀, with a₀ ≈ 1.2×10⁻¹⁰ m/s² (McGaugh, Lelli, Schombert 2016; Lelli et
  al. 2016 SPARC).
- **Of:** G.
- **Rules:** the pull on dim held bodies far out from a disc or ball source, at the plateau, against √(g_N a₀). The root is to come
  from the dark vacuum expanding into the boundary (memory:rotation-curves-from-dark-vacuum).
- **Status:** **fails.**
  - G as written answers a weak pull linearly at the boundary on both levels: slopes 1.00–1.07 in b at R 6–12 (`rotation/why.md`
    §2a).
  - Flat curves came only from the hand-coded ν (MOND μ₁) (memory:gravity-critique-audit).
  - "Never-settling room" is being tested (`loop2/state.md` round 8).
- **Picture:** ghost: a flat line of orbital speed against radius beside a falling Kepler line. Live: the measured speeds.
- **Priority:** 1 (`rotation/js/dark.ts`; preset `galaxy.curves`).

### gravity.rar · new
- **Law:** one radial acceleration relation for all galaxies, g_obs = g_bar/(1 − e^{−√(g_bar/a₀)}), with a₀ = 1.20 ± 0.02 ±
  0.24×10⁻¹⁰ m/s² and scatter ~0.1 dex (McGaugh, Lelli, Schombert 2016).
- **Of:** G.
- **Rules:** g_obs against g_N over many sources and radii.
- **Status:** **fails** (as gravity.flat-curves). The hand hold fit SPARC at 0.089 dex, but it is hand-coded and withdrawn
  (memory:gravity-critique-audit).
- **Picture:** ghost: the one RAR curve. Live: the measured (g_N, g) points.
- **Priority:** 2.

### gravity.a0-cosmic · new
- **Law:** a₀ ≈ cH₀/2π (Milgrom 1983).
- **Of:** G.
- **Rules:** the ratio of the rules' a₀ to their expansion rate.
- **Status:** **withdrawn.**
  - a₀ = .151 cH₀ on the continuous chain rested on the hand-coded hold (memory:holding-on-the-lattice,
    memory:gravity-critique-audit).
  - Every rate the rules make is O(1) a tick, so a₀ fixes a tick at ≈ 1.3 Gyr (`loop2/research.md` "#13").
- **Picture:** ghost: two bars, a₀ and cH₀/2π, of equal length. Live: the measured bars.
- **Priority:** 3.

### gravity.solar-a0 · new
- **Law:** there is no a₀-sized anomaly inside the Solar System. The bound is ~10⁻³″/cy on Saturn's perihelion (Pitjeva & Pitjev
  2013).
- **Of:** G.
- **Rules:** the pull residual beyond Newton at high g, in any reading that gives flat curves.
- **Status:** **fails for the hand hold:** Saturn ~6.9″/cy (memory:gravity-critique-audit; `loop2/state.md`). Not posed without a
  root mechanism.
- **Picture:** ghost: Newton's pull line at high g, untouched. Live: the measured residual.
- **Priority:** 2.

### gravity.bullet-cluster · new
- **Law:** in colliding clusters the lensing mass is offset from the gas (Clowe et al. 2006). It is a challenge to dark-matter-free
  laws.
- **Of:** G.
- **Rules:** two colliding crowds of bodies, with their pull centre against their body centre.
- **Status:** **not posed** (needs lensing and flat curves).
- **Picture:** ghost: two passing crowds with the pull lumps ahead of them. Live: the measured pull centres.
- **Priority:** 3.

---

## 2. Electromagnetism

### em.coulomb · exists
- **Law:** F = k q₁q₂/r². The deviation from inverse square is ε = (2.7 ± 3.1)×10⁻¹⁶ (Williams, Faller, Hill 1971).
- **Of:** XOR, XOR+XOR.
- **Rules:** the odd part of the push on B, (like − unlike)/2, from a charged A against R, at the plateau.
- **Status:** **partial / open.**
  - Polarity is an unscreened 1/r potential (§10.4).
  - The odd part's slope was 1.93 from R 8 to 12 (box 32, early). In box 52 it was 2.37 and falling at t 300 (§10.25). Long runs
    give R^−1.0 to R^−1.3 (§10.45).
  - Charge sources no field: B is sent polarity only (`loop2/state.md` 27).
- **Picture:** ghost: a like pair and an unlike pair, with the 1/r² arrows between each. Live: the measured odd-part arrows at
  each R.
- **Priority:** 1 (`r8/coul/one.ts` → port; e2f pattern).

### em.signs · exists
- **Law:** like charges repel and unlike attract, by sign alone (Coulomb 1785).
- **Of:** XOR, XOR+XOR.
- **Rules:** the sign of the odd part of the push.
- **Status:** **fails.**
  - Like and unlike both attract (`loop2/research.md` R4).
  - Reading A flips the polarity force's sign (REPORT §7).
  - The `pulled` prototype gives the right sign for both charges (`loop2/state.md` 27), but it is not adopted.
- **Picture:** ghost: an unlike pair pulled together beside a like pair pushed apart. Live: the measured motion of each pair.
- **Priority:** 1 (presets `xor.opposite`, `xor.alike`).

### em.charge · exists
- **Law:** charge is conserved: τ(e → νγ) > 6.6×10²⁸ yr (Borexino 2015).
- **Of:** XOR+XOR.
- **Rules:** Σ charge over lit ways, every tick.
- **Status:** **holds.** It is kept by every rule, exactly on the rays (test/field.test.ts; the charge package, `loop2/research.md`
  round 7 §8.2, §8.4).
- **Picture:** ghost: one ring for the total charge. Live: the ring's measured fill, tick by tick.
- **Priority:** 1 (Laws.ts `kept('charge')`).

### em.polarity · exists
- **Law:** what is made in pairs adds to nothing (Dirac 1931; Anderson 1933).
- **Of:** XOR, XOR+XOR.
- **Rules:** Σ polarity over lit ways.
- **Status:** **holds** under the coin-flip dark landing, exactly on both levels (REPORT §1; `loop2/state.md`).
- **Picture:** ghost: + and − marks always paired. Live: the measured Σ polarity.
- **Priority:** 1 (Laws.ts `kept('polarity')`).

### em.quantized · exists
- **Law:** charge comes in units, and matter is neutral: |q_p + q_e| < 10⁻²¹ e (Millikan 1913; Bressi et al. 2011).
- **Of:** XOR+XOR.
- **Rules:** charge is ±1 a ray by construction, and a neutral body's total charge is 0.
- **Status:** **holds by construction** (XOR+XOR.ray's charge label).
- **Picture:** ghost: charges as whole beads. Live: the measured charge per body, always a whole number.
- **Priority:** 1 (Measure.ts `charge`).

### em.unscreened · new
- **Law:** the field of a charge reaches without limit (a massless photon): m_γ < 10⁻¹⁸ eV (PDG; Ryutov 2007).
- **Of:** XOR, XOR+XOR.
- **Rules:** the polarity flux of a held sender through whole shells, against a twin, at the plateau.
- **Status:** **holds (polarity).** The flux is constant through every shell to r 13, with p ∝ 1/r grounded at the open ends.
  Screening is withdrawn everywhere (§10.4; `loop2/state.md` Audit). Under merge or bounce landings it is massive (`loop2/state.md`).
- **Picture:** ghost: shells round a charge, each as bright as the next. Live: the measured polarity flux per shell.
- **Priority:** 1 (Measure.ts shells' `polarity` column; `flux-field.ts`).

### em.hierarchy · new
- **Law:** electric repulsion between two protons is 1.24×10³⁶ times their gravity (CODATA).
- **Of:** XOR, XOR+XOR.
- **Rules:** the polarity-odd force against the even (gravity) force between the same two bodies.
- **Status:** **fails.** The ratio is ~0.06–0.1, an inverted hierarchy, and it has no source in the rules (`loop2/research.md`
  "#13"; REPORT §7).
- **Picture:** ghost: a huge electric bar beside a tiny gravity bar. Live: the two measured bars.
- **Priority:** 1 (e2f; coul harness).

### em.superposition · new
- **Law:** electromagnetic fields superpose linearly in vacuum. Light-by-light scattering appears only at QED order (ATLAS 2017).
- **Of:** XOR, XOR+XOR (G for heading).
- **Rules:** the field of two sources against the sum of each alone; also the double-slit sums.
- **Status:** **partial.** On the field the mean is not additive: it is a weak nonlinearity, I₃ ≈ I₂²/P (§10.42).
- **Picture:** ghost: two sources' fields adding. Live: the measured joint field minus the sum.
- **Priority:** 1 (Measure.ts twins).

### em.magnetism · exists
- **Law:** currents attract when parallel and repel when antiparallel. The force falls as 1/d, at ~β² of Coulomb's (Ampère 1820;
  Biot & Savart 1820; Purcell 1965).
- **Of:** XOR+XOR.
- **Rules:** two lines of charged sources whose emission is biased along +x (wires), parallel, antiparallel and static. Read the
  transverse force beyond the static part (`loop2/critic-round11.md` A6).
- **Status:** **not measured.** "There is no magnetism" (`loop2/state.md`). Steering rotates a charged set's heading at kept |h|,
  which is a Lorentz-force signature but with a zero-mean direction (§10.44).
- **Picture:** ghost: two parallel wires bending toward each other, and two antiparallel ones bending apart. Live: the measured
  transverse pull.
- **Priority:** 2 (new "currents" harness on the e2f pattern).

### em.lorentz-force · new
- **Law:** F = qv × B, which turns a moving charge and does no work (Lorentz 1895).
- **Of:** XOR+XOR.
- **Rules:** a moving charged set in a steady polarity field, its heading turned at kept |Σh|, with the turning sense set by charge
  and field.
- **Status:** **partial.** |h| is kept and the rotation averages to zero, with no bias along the charges or the motion (§10.44).
  Steering breaks Σheading per event (§10.40).
- **Picture:** ghost: a charge curling on a circle. Live: the measured heading's turn.
- **Priority:** 2.

### em.induction · new
- **Law:** a changing flux induces an opposing EMF (Faraday 1831; Lenz 1834).
- **Of:** XOR+XOR.
- **Rules:** no analogue yet (it needs magnetism first).
- **Status:** **not posed.**
- **Picture:** ghost: a moving magnet with a current answering in a loop. Live: none yet.
- **Priority:** 3.

### em.light · exists
- **Law:** light is a transverse wave at c (Maxwell 1865; Hertz 1887).
- **Of:** G, XOR.
- **Rules:** sparse packet trains that keep their spacing and speed over distances much larger than the spacing (`l1.mjs`).
- **Status:** **open, with partial findings.**
  - The own-ways front moves at exactly 1 a tick (`loop2/research.md` round 5 §7).
  - Heading is kept over 200 ticks. Trains spread as √t and their spacing smears out (§10.1).
  - The vacuum has damped sound at .93 c and no shear (§10.28, §10.34).
  - The "no light" verdict was withdrawn (`loop2/state.md` Correction).
- **Picture:** ghost: a front leaving a source at one step a tick. Live: the measured train's packets.
- **Priority:** 1 (`l1.mjs`).

### em.nondispersion · new
- **Law:** light in vacuum has one speed at every energy: E_QG,1 > 1.2 E_Planck (Fermi GRB 090510, Abdo et al. 2009).
- **Of:** G.
- **Rules:** the centroid speed of trains of different density (energy as packet spacing, the user's reading).
- **Status:** **fails as measured.** Dense beams drift at 0.18 c (0.26 under own-ways) and sparse ones at ~0.02 c, so the mean
  speed depends on energy (`loop2/state.md` Audit, §10.1).
- **Picture:** ghost: a dense and a sparse train racing side by side. Live: the two measured fronts.
- **Priority:** 1 (`l1.mjs`).

### em.radiation · new
- **Law:** an accelerated charge radiates P = q²a²/(6πε₀c³), with a 1/R far field (Larmor 1897; Hertz 1888).
- **Of:** XOR+XOR.
- **Rules:** a driven, accelerated charged label. Read its excess polarity flux against a (`loop2/critic-round11.md` A11).
- **Status:** **not measured.**
- **Picture:** ghost: a shaken charge shedding rings. Live: the measured excess flux.
- **Priority:** 2.

### em.radiation-pressure · exists
- **Law:** light carries momentum E/c and pushes what absorbs it (Maxwell 1873; Lebedev 1901; Nichols & Hull 1903).
- **Of:** G.
- **Rules:** a beam (trains) landing on a free dim body. Read the body's momentum gain against the heading the beam delivers.
- **Status:** **not measured.** Σheading is kept by /1, /c, /t and /2 (§10.47), so a beam's heading has to go somewhere. Free
  bodies self-push and run away (gravity.first-law), which would swamp the signal until that is fixed.
- **Picture:** ghost: a beam on a body, and the body sliding along it. Live: the measured push against the beam's heading.
- **Priority:** 2.

### em.polarisation · new
- **Law:** light is transverse. A polariser passes cos²θ (Malus 1809; Fresnel & Arago 1819).
- **Of:** XOR (needs a direction label).
- **Rules:** no analogue yet. Polarity is a scalar ±, and the vacuum carries no shear wave (§10.34).
- **Status:** **not posed** (needs a rule: a polarisation label ⊥ the way; `loop2/critic-round11.md` A3).
- **Picture:** ghost: a beam through two turned filters, dimming as cos². Live: none yet.
- **Priority:** 3.

### em.refraction · exists
- **Law:** at a boundary n₁ sin θ₁ = n₂ sin θ₂ (Snell 1621; Fermat 1662).
- **Of:** G.
- **Rules:** a train entering a slab of held dim bodies at an angle. Read its heading inside and after. The slab's denser vacuum
  is the medium.
- **Status:** **not measured.** A slab of held bodies absorbs exponentially (§10.16), so read the heading of what passes.
- **Picture:** ghost: a beam kinking at a slab's face. Live: the measured train heading.
- **Priority:** 2 (port `r8/tun/tun.ts` with an angled beam).

### em.reflection · new
- **Law:** the angle of incidence equals the angle of reflection, with Fresnel's coefficients (Fresnel 1823).
- **Of:** G.
- **Rules:** a train meeting a wall of closed space or a dense slab. Note that the engine has no reflecting wall (§10.34).
- **Status:** **not measured.**
- **Picture:** ghost: a beam bouncing at equal angles. Live: the measured trains.
- **Priority:** 2.

### em.diffraction · new
- **Law:** waves bend round edges. A single slit gives sinc² fringes, and a disc's shadow has a bright centre (Fresnel 1818;
  Arago 1818).
- **Of:** G.
- **Rules:** a beam through one slit. Read the forward heading flux on a screen.
- **Status:** **partial / fails.** Two slits give the sum of two singles: intensities only (§10.17). Single-slit fringes have not
  been read.
- **Picture:** ghost: a fringe pattern behind a slit. Live: the measured flux per row.
- **Priority:** 2 (port `r8/slit/slit.ts`).

### em.aharonov-bohm · new
- **Law:** an enclosed flux shifts interference with no local field (Aharonov & Bohm 1959; Tonomura et al. 1986).
- **Of:** XOR+XOR (needs a phase).
- **Rules:** no analogue yet. The nearest is trains round a closed-space loop, which would need a phase.
- **Status:** **not posed.**
- **Picture:** ghost: fringes shifting round a hidden core. Live: none yet.
- **Priority:** 3.

### em.monopoles · new
- **Law:** no magnetic monopoles have been found (Cabrera 1982 candidate unconfirmed; MoEDAL 2016 onward).
- **Of:** XOR+XOR.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: field lines that always close. Live: none yet.
- **Priority:** 3.

---

## 3. Quantum

### quantum.interference · exists
- **Law:** one particle at a time builds fringes at λ = h/p (Young 1802; Tonomura et al. 1989; C₆₀, Arndt et al. 1999; 25 kDa,
  Fein et al. 2019).
- **Of:** G.
- **Rules:** packet trains through two slits. Read arrivals per row, on the rays, against the sum of the single slits.
- **Status:** **fails on the field; open on the rays.** The field gives the sum of the singles (§10.17). On the rays it is
  unresolved (§10.38).
- **Picture:** ghost: fringes building on a screen. Live: the measured arrivals per row.
- **Priority:** 2 (port `r8/slit`).

### quantum.born · exists
- **Law:** probabilities are squared amplitudes: there is no third-order interference, Sorkin's κ < 10⁻² (Born 1926; Sorkin 1994;
  Sinha et al. 2010).
- **Of:** G.
- **Rules:** three slits, with I₃ = I_ABC − I_AB − I_AC − I_BC + I_A + I_B + I_C read on all seven open sets.
- **Status:** **fails on the field; not resolvable on the rays.** The field's I₃ ≈ I₂²/P is a nonlinear classical medium (§10.42).
  The rays can't be resolved at a feasible cost (§10.38).
- **Picture:** ghost: three slit patterns adding to zero residual. Live: the measured residual.
- **Priority:** 2 (port `r8/sorkin`).

### quantum.superposition · new
- **Law:** states add linearly with complex amplitudes, and phases make the interference (Dirac 1930).
- **Of:** XOR³ / needs more (a phase label).
- **Rules:** a label on each ray that changes when it turns, with opposite labels cancelling. Read the mean label's spectrum
  λ(k): QM needs |λ₀| → 1 and dispersion much larger than diffusion.
- **Status:** **fails (prototypes).** No reading has |λ₀| near 1 together with dominant dispersion (`phase/why.md` §5). The lead
  is that /t must turn a ray rarely ("one trade a point a tick") (`loop2/state.md` round 11).
- **Picture:** ghost: two waves adding to one. Live: the measured mean label.
- **Priority:** 2 (`phase-flux.ts`, `phase-vac.ts`).

### quantum.dispersion · exists
- **Law:** a free packet obeys ω = ħk²/2m: Schrödinger with a real phase (Schrödinger 1926).
- **Of:** G.
- **Rules:** the vacuum's linear response at small k. Heading diffuses.
- **Status:** **fails.**
  - It is damped, not ω ∝ k², with D ≈ 1 (`loop2/research.md` R1).
  - The rules give imaginary-time Schrödinger, with no phase (`loop2/state.md`).
  - Nelson diffusion fails: there is no stationary diffusion (§10.15).
- **Picture:** ghost: a packet spreading with fast short waves. Live: the measured packet.
- **Priority:** 1 (Measure.ts; `phase-vac.ts`).

### quantum.uncertainty · exists
- **Law:** σ_x σ_p ≥ ħ/2 (Heisenberg 1927; Kennard 1927).
- **Of:** G.
- **Rules:** a packet's width against its heading spread. A narrower packet should spread faster, at a rate ∝ 1/σ₀.
- **Status:** **fails (indirect).** Packets spread diffusively at a rate independent of their width (§10.36). It is ×2.1 under
  "one trade" (`phase/why.md` §11).
- **Picture:** ghost: a narrow packet fanning out fast beside a wide one fanning out slowly. Live: the two measured packets.
- **Priority:** 1 (Measure.ts; `r8/pk/pkf.ts`).

### quantum.de-broglie · new
- **Law:** matter has a wavelength λ = h/p (de Broglie 1924; Davisson & Germer 1927).
- **Of:** needs more (a phase).
- **Rules:** no analogue yet: a packet has no wavelength tied to its heading.
- **Status:** **not posed.**
- **Picture:** ghost: a moving body with a wave whose wavelength shortens as it speeds up. Live: none yet.
- **Priority:** 3.

### quantum.tunnelling · exists
- **Law:** a particle crosses a barrier with T ∝ e^{−2κw}, where κ depends on the energy deficit; the traversal time saturates
  (Gamow 1928; Binnig & Rohrer 1982; Hartman 1962).
- **Of:** G.
- **Rules:** a beam through a slab of held bodies. Read T against w, b and the beam's energy (density).
- **Status:** **partial.** T is exponential in width, with α ∝ b^1.4–1.5. It is blind to energy and shows no Hartman effect: an
  absorber, not a barrier (§10.16).
- **Picture:** ghost: a wave thinning through a wall and a faint copy emerging. Live: the measured flux per plane.
- **Priority:** 2 (port `r8/tun`).

### quantum.discrete-spectrum · new
- **Law:** bound systems have discrete lines set by the binding, not by the box (Bohr 1913; Schrödinger 1926).
- **Of:** G, XOR+XOR.
- **Rules:** lines in a ring cavity or round a closed space.
- **Status:** **partial.** A ring cavity rings at its allowed k, ω_n = c_s k_n with c_s ≈ .93 and Q 3–6: a box of sound, linear
  in n/L, not 1/n² (§10.34). A broken nucleus emits no line (hyd §36.1).
- **Picture:** ghost: a ladder of sharp lines. Live: the measured spectrum.
- **Priority:** 2 (port `r8/cav`).

### quantum.zero-point · new
- **Law:** the ground state keeps ħω/2 a mode, and the vacuum's fluctuation spectrum is ∝ ω³ (Planck 1912; Casimir 1948).
- **Of:** G.
- **Rules:** the vacuum's S(k, ω) against ω³.
- **Status:** **fails.** There is no ω³ zero-point branch (§10.23).
- **Picture:** ghost: an ω³ rise. Live: the measured spectrum.
- **Priority:** 2.

### quantum.casimir · new
- **Law:** two plates attract with pressure −π²ħc/(240 d⁴), measured to 5% (Lamoreaux 1997) and to 15% for parallel plates
  (Bressi et al. 2002).
- **Of:** G.
- **Rules:** two sheets of held dim bodies with gap g. Read the push on each.
- **Status:** **fails.** From g 5 on the attraction is constant (Gauss for planes). At g ≤ 4 it alternates in sign. It is not
  1/g⁴ (§10.9).
- **Picture:** ghost: two plates drawn in with force ∝ 1/g⁴. Live: the measured force at each g.
- **Priority:** 2 (port `r8/plates`).

### quantum.blackbody · exists
- **Law:** cavity radiation follows Planck's law; the CMB matches it to 50 ppm (Planck 1900; Fixsen et al. 1996).
- **Of:** G.
- **Rules:** the equal-time power per mode along the sound branch, against a Planck curve.
- **Status:** **fails.** It is flat per mode as written and ω^0.8 under own-ways (§10.37). There is no temperature (conservation.detailed-balance).
- **Picture:** ghost: Planck's hump. Live: the measured power per mode.
- **Priority:** 2.

### em.energy-frequency · exists
- **Law:** E = hν for light quanta (Planck 1900; Einstein 1905).
- **Of:** G.
- **Rules:** energy as frequency: a packet's energy against its internal spacing.
- **Status:** **fails / partial.** The self-push per unit pull is ordered by the vacuum's spectral slope, the dose test (hyd §43).
  But energy is the ray count, not Planck (`loop2/state.md` round 8). "Planck" would need a packet's energy to
  rise with its own frequency (`loop2/ideas-ledger.md` B).
- **Picture:** ghost: packets whose energy bar grows with their frequency. Live: the measured bars.
- **Priority:** 2.

### quantum.photoelectric · new
- **Law:** emission has a threshold in frequency, with E = hν − φ independent of intensity (Einstein 1905; Millikan 1916).
- **Of:** XOR+XOR.
- **Rules:** trains of different spacing on a closed-space nucleus. Does a level step happen only above a spacing threshold?
- **Status:** **not posed.** It needs bound levels (`loop2/critic-round11.md` A5).
- **Picture:** ghost: dim fast light knocking a charge out while bright slow light doesn't. Live: none yet.
- **Priority:** 3.

### quantum.compton · new
- **Law:** scattering shifts the wavelength by Δλ = (h/mc)(1 − cos θ) (Compton 1923).
- **Of:** needs more (packet energy and momentum).
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a packet glancing off a body, redder after. Live: none yet.
- **Priority:** 3.

### quantum.spin · exists
- **Law:** spin ½: Stern–Gerlach splits a beam in two, and a 2π turn flips the sign while 4π restores it. Half-integer spins
  exclude and integer spins bunch (Stern & Gerlach 1922; Rauch et al. 1975; Werner et al. 1975; Pauli 1940).
- **Of:** XOR+XOR.
- **Rules:** two kinds a state from the space or the labels.
- **Status:** **fails / input.** Spin-statistics is reversed too: "one ray a way" makes the rays, which are light, count like
  fermions per way, below 1 a mode, while electron clouds have no exclusion (§10.46; `loop2/critic-round11.md` A6).
  - Every candidate is out: way directions, double cover, polarity, charge, copies, twisted gluings, Hopf fibres
    (`elements/elements-report.md` §4.3).
  - The twisted (4π) sector mixes away in 3 ticks (ibid.).
  - The factor 2 is an input (the user's call).
- **Picture:** ghost: a beam splitting into two spots. Live: none yet.
- **Priority:** 3.

### quantum.bunching · exists
- **Law:** thermal light bunches, with g²(0) = 2 (1 for a laser); fermions antibunch (Hanbury Brown & Twiss 1956; Jeltes et al.
  2007).
- **Of:** G.
- **Rules:** coincidences of arrivals on two slots of one mode at a far point, from a bright chaotic source.
- **Status:** **fails.** Exclusion antibunches a mode: g²_m(0) ≈ 0.65–0.82. The source's own light is unresolvable at R 12, and
  tagged rays are needed (§10.46).
- **Picture:** ghost: clicks arriving in pairs. Live: the measured click train.
- **Priority:** 1 (`r8/r11/hbt.ts`; tags via `l1.mjs`).

### quantum.antibunching · exists
- **Law:** a single emitter never gives two clicks at once: g²(0) < 1 (Kimble, Dagenais, Mandel 1977).
- **Of:** G.
- **Rules:** the arrivals from one emitter (one closed space, or one tagged source) on two detectors.
- **Status:** **partial.** Exclusion antibunches a mode on the rays (g²_m(0) ≈ 0.65–0.82), but that is the vacuum's statistics,
  not one emitter's. The source's own light is unresolved at R 12 (§10.46).
- **Picture:** ghost: two detectors on one emitter, never clicking together. Live: the measured click pairs.
- **Priority:** 1 (`r8/r11/hbt.ts`; `l1.mjs` tags).

### quantum.hom · new
- **Law:** two identical photons on a beam splitter leave together, a coincidence dip (Hong, Ou, Mandel 1987).
- **Of:** needs more (a beam splitter and a phase).
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: two packets meeting and leaving side by side. Live: none yet.
- **Priority:** 3.

### quantum.bose-condensation · new
- **Law:** bosons below a critical temperature crowd into one state (Anderson et al. 1995; Davis et al. 1995).
- **Of:** needs more.
- **Rules:** no analogue yet: rays exclude per way.
- **Status:** **not posed.**
- **Picture:** ghost: a cloud collapsing into one sharp peak. Live: none yet.
- **Priority:** 3.

### quantum.fermi-dirac · new
- **Law:** fermion occupancy is 1/(e^{(E−μ)/kT} + 1), a degenerate gas (Fermi 1926; DeMarco & Jin 1999).
- **Of:** G.
- **Rules:** the vacuum's occupancy of ways by their length or energy.
- **Status:** **fails.** The occupancy is flat, with no energy ordering (§10.22).
- **Picture:** ghost: a step-like occupancy edge. Live: the measured occupancy.
- **Priority:** 2 (port `r8/fd`).

### quantum.bell · exists
- **Law:** CHSH reaches 2√2 > 2 in loophole-free tests (Aspect, Dalibard, Roger 1982; Hensen et al. 2015; Giustina et al. 2015;
  Shalm et al. 2015; Tsirelson 1980).
- **Of:** G, XOR+XOR.
- **Rules:** settings and outcomes at two mouths of one closed space (pair-made joins), with no-signalling gated first
  (`loop2/critic-round11.md` B6).
- **Status:** **fails so far; open on joins.**
  - On a lattice it can't exceed 2 (`loop2/research.md` R7).
  - Across a throat |S| ≤ 0.30 (round 8 §9.4).
  - On the two-mouth nucleus CHSH ≤ 2 (hyd §36.2).
- **Picture:** ghost: two far detectors whose clicks agree beyond any local plan. Live: the measured S.
- **Priority:** 2 (port hyd `bell.mjs`).

### quantum.no-signalling · exists
- **Law:** what is seen here doesn't depend on the setting there (Ghirardi, Rimini, Weber 1980).
- **Of:** G, XOR+XOR.
- **Rules:** a mouth's marginals against the far setting.
- **Status:** **fails (as built).** The far marginal moves, at 2.7σ across a throat (§9.4) and 3.1σ on the two-mouth nucleus,
  growing with K (§10.39).
- **Picture:** ghost: one detector's click rate flat whatever the far knob does. Live: its measured rate per far setting.
- **Priority:** 2.

### quantum.contextuality · new
- **Law:** outcomes can't be assigned independently of the measurement context (Kochen & Specker 1967; Kirchmair et al. 2009).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a grid of ±1 marks that can't all fit. Live: none yet.
- **Priority:** 3.

### quantum.measurement · new
- **Law:** a repeated measurement gives the same result, and outcomes are single events with Born frequencies (von Neumann 1932).
- **Of:** needs more.
- **Rules:** no analogue yet. A closed-space level is read twice: does the second reading agree?
- **Status:** **not posed.**
- **Picture:** ghost: two filters in a row, the second passing all. Live: none yet.
- **Priority:** 3.

### quantum.decoherence · new
- **Law:** coupling to the environment destroys interference, at a rate rising with the separation (Zurek 1981; Brune et al.
  1996).
- **Of:** needs more (needs superposition first).
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: fringes fading as a gas is let in. Live: none yet.
- **Priority:** 3.

### quantum.zeno · new
- **Law:** frequent measurement freezes a transition (Misra & Sudarshan 1977; Itano et al. 1990).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a state held by repeated flashes. Live: none yet.
- **Priority:** 3.

### quantum.unitarity · new
- **Law:** evolution is reversible and information is kept (von Neumann 1932; 't Hooft's deterministic reading).
- **Of:** G.
- **Rules:** whether G's tick map is injective once space is part of the state: flip one ray and compare end states.
- **Status:** **partial.** It is nearly injective with room counted (§10.21). /1 has no reverse (§10.29).
- **Picture:** ghost: two different starts that never merge. Live: the measured distance between twin runs.
- **Priority:** 2 (port `r8/inj`).

### quantum.lamb-shift · new
- **Law:** hydrogen's 2S₁/₂ lies 1057.8446(29) MHz above 2P₁/₂ (Lamb & Retherford 1947; Bezginov et al. 2019).
- **Of:** XOR+XOR.
- **Rules:** the 2s against 2p rung of a nucleus once levels exist.
- **Status:** **not posed (prediction).** If a screened pull ever binds, it puts 2s below 2p, far beyond the Lamb shift (Rogers et
  al. 1970; `loop2/state.md` predictions).
- **Picture:** ghost: two levels a hair apart. Live: none yet.
- **Priority:** 3.

### quantum.electron-g2 · new
- **Law:** the electron's magnetic moment is g/2 = 1.00115965218059(13), to 0.13 ppt (Fan et al. 2023).
- **Of:** needs more (magnetism, spin).
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a spinning charge precessing a hair faster than it turns. Live: none yet.
- **Priority:** 3.

### quantum.muon-g2 · new
- **Law:** a_μ = 116 592 070.5(14.8)×10⁻¹¹, to 127 ppb (Fermilab Muon g−2, 2025).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: as for the electron. Live: none yet.
- **Priority:** 3.

---

## 4. Atoms and the elements

### quantum.rydberg · exists
- **Law:** Eₙ = −13.6 eV/n². R∞ is known to 1.9×10⁻¹², and the 1S–2S line to 4×10⁻¹⁵ (Balmer 1885; Bohr 1913; Parthey et al.
  2011; CODATA 2018).
- **Of:** XOR+XOR.
- **Rules:** the closed-space nucleus's rungs as an electron is taken.
- **Status:** **fails.**
  - The nucleus makes a sink, not a well (hyd §30; REPORT §4).
  - The rungs are an even count of loops, with no 1/n² (`loop2/state.md` round 8; hyd §28).
  - QM-4 gives A ≈ 0 (no well) (`loop2/state.md` 27).
- **Picture:** ghost: levels crowding toward the top. Live: the measured rungs.
- **Priority:** 1 (`rsnap2.mjs`).

### quantum.orbitals · exists
- **Law:** (l + 1)² states to a shell, shaped as Y_lm (Schrödinger 1926).
- **Of:** XOR+XOR.
- **Rules:** the cloud round a nucleus, with its angular shape per state.
- **Status:** **partial.** Isotropy gives l and m. Radial nodes appear only near the nucleus. No cloud per level holds (hyd §2–3,
  §28; memory:hydrogen-from-emission).
- **Picture:** ghost: the lobes of Y_lm. Live: the measured cloud.
- **Priority:** 1 (preset `hydrogen.electron`).

### atoms.degeneracy · new
- **Law:** hydrogen's n-th level holds n² states, from its hidden SO(4) symmetry (Fock 1935; Bargmann 1936).
- **Of:** XOR+XOR.
- **Rules:** the modes of a closed 3-sphere nucleus.
- **Status:** **holds (shape).**
  - The 3-sphere gives Fock's n² counting (REPORT §4).
  - The 600-cell's modes are 1, 4, 9, 16, 25, 36, 9, 16, 4 (`loop2/state.md` 27).
  - The field follows the rays' ladder with the loop closure (REPORT §4).
- **Picture:** ghost: n² dots a level. Live: the measured mode counts.
- **Priority:** 1 (`rsnap2.mjs`; elements counting).

### quantum.exclusion · exists
- **Law:** two to an orbital, with noble gases at Z = 2, 10, 18, 36, 54, 86 (Pauli 1925; Madelung 1936).
- **Of:** XOR+XOR.
- **Rules:** the levels of a twin 600-cell with one pole sign, filled in order.
- **Status:** **partial.** 88 of 108 configurations and every noble gas (Rumer–Fet). Spin's 2 is put in
  (`elements/elements-report.md` §3).
- **Picture:** ghost: shells filling two at a time. Live: the filled levels.
- **Priority:** 1.

### atoms.madelung · new
- **Law:** subshells fill in n + l order, then n (Madelung 1936; Klechkowski 1962).
- **Of:** XOR+XOR.
- **Rules:** the shape's order, and the order read from the motion (the steady-state flicker).
- **Status:** **holds (shape); partial (dynamics).**
  - The shape gives the Madelung order to 7p with zero fitted numbers (`elements/elements-report.md` §3).
  - The motion gives 8/8 shell ends with the uniform state read apart, which the user adopted; 6/8 counted as a state (§5).
  - The order inside an n + l group still needs the pole sign.
- **Picture:** ghost: the diagonal arrows of the Madelung chart. Live: the measured order.
- **Priority:** 1 (`elements/js`, `elements/py`).

### atoms.exceptions · new
- **Law:** 20 ground configurations break Madelung (Cr, Cu, Nb, Mo, Ru, Rh, Pd, Ag, La, Ce, Gd, Pt, Au, Ac, Th, Pa, U, Np, Cm,
  Lr; NIST ASD, Kramida et al.).
- **Of:** XOR+XOR.
- **Rules:** where the twin's gaps are smallest.
- **Status:** **partial.**
  - The 20 misses are exactly the known exceptions (`elements/elements-report.md` §3).
  - But the largest gaps fall after the alkaline earths, and the exception boundaries are reversed (`loop2/state.md` 27b).
  - Prediction: 4d/5s and 5f/6d are the fragile boundaries.
- **Picture:** ghost: the table with the exceptions marked. Live: the twin's gap per element.
- **Priority:** 2.

### atoms.ionization · new
- **Law:** first ionization energies form a sawtooth that peaks at the noble gases (He 24.587 eV, Li 5.392 eV; NIST).
- **Of:** XOR+XOR.
- **Rules:** the cost of taking one electron's worth of − from a nucleus of Z, against Z.
- **Status:** **not posed.** No cloud holds on the rules (`elements/elements-report.md` §7.1). Thomas–Fermi from Z alone, not the
  rules, is 41% low.
- **Picture:** ghost: the sawtooth. Live: none yet.
- **Priority:** 2.

### atoms.radii · new
- **Law:** atoms shrink across a period and jump at each alkali (Slater 1964; Clementi, Raimondi, Reinhardt 1967).
- **Of:** XOR+XOR.
- **Rules:** the cloud's ⟨r⟩ against Z.
- **Status:** **not posed.** There is no cloud (§7.1). Thomas–Fermi, not the rules, gives inner orbitals within 2% and outer ones
  27% large.
- **Picture:** ghost: atoms drawn to scale along a period. Live: none yet.
- **Priority:** 2.

### atoms.bohr-radius · new
- **Law:** hydrogen's size is set by a₀ = 0.529 Å, with ⟨r⟩₁ₛ = 1.5 a₀ (Bohr 1913).
- **Of:** XOR+XOR.
- **Rules:** the − cloud's extent round a nucleus, against the nucleus's size ("far larger than it", memory:electron-is-the-cloud).
- **Status:** **fails.** The − halo round a broken nucleus is made by hand-back, not captured, and spreads through the box (hyd
  §29; `loop2/state.md`). The `pulled` prototype gives a classical Boltzmann atmosphere in 1/r (`loop2/state.md` 27).
- **Picture:** ghost: a small nucleus inside a much larger cloud. Live: the measured cloud.
- **Priority:** 1 (`rsnap2.mjs`).

### atoms.spectral-lines · new
- **Law:** atoms emit sharp lines (Hα 656.28 nm), with Balmer's ratios (Balmer 1885; NIST ASD).
- **Of:** XOR+XOR.
- **Rules:** the spectrum of the flux out of a nucleus that changes rung.
- **Status:** **fails.** A broken nucleus emits no rung-dependent period (hyd §36.1, B3). There are no lines, only a red trickle
  (`loop2/state.md` round 8). A dim emitter's gaps are random (§10.1).
- **Picture:** ghost: a few sharp lines. Live: the measured spectrum.
- **Priority:** 1 (`rsnap2.mjs` FLUXLOG).

### quantum.lines · exists
- **Law:** atoms take energy only in discrete steps, such as 4.9 eV in Hg (Franck & Hertz 1914).
- **Of:** XOR+XOR.
- **Rules:** the nucleus steps down one rung an electron, and the rung holds.
- **Status:** **partial.** Hand-back gives a stable ladder on the rays, 1440 → 1370 → 1260 → 1050 → 800 → 630 (REPORT §4). The
  loss is discrete, but it isn't tied to an energy of what arrives.
- **Picture:** ghost: a staircase of absorptions. Live: the measured rung per arriving electron.
- **Priority:** 1 (`rsnap2.mjs`).

### atoms.fine-structure · new
- **Law:** levels split by α² (2p₃/₂ − 2p₁/₂ = 10.97 GHz in H) (Sommerfeld 1916; Dirac 1928).
- **Of:** needs more (spin).
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: one line splitting in two. Live: none yet.
- **Priority:** 3.

### atoms.hyperfine · new
- **Law:** the 21 cm line is 1420.405751768 MHz (Hellwig et al. 1970).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a level split by a hair. Live: none yet.
- **Priority:** 3.

### atoms.selection-rules · new
- **Law:** dipole transitions have Δl = ±1, with parity changing (Laporte 1924).
- **Of:** XOR+XOR.
- **Rules:** which rung changes a passing train can drive.
- **Status:** **not posed** (needs levels and lines).
- **Picture:** ghost: allowed arrows between levels. Live: none yet.
- **Priority:** 3.

### atoms.lifetimes · new
- **Law:** excited states decay spontaneously; H 2p → 1s has τ = 1.596 ns (Einstein 1917).
- **Of:** XOR+XOR.
- **Rules:** a raised nucleus's time to step down.
- **Status:** **partial.** A raised nucleus stays raised (REPORT §4, "+ on its own ways lifts it higher, and it stays"), so it has
  no spontaneous decay. Broken modes fall onto an attractor in 10–20 ticks (hyd §45a).
- **Picture:** ghost: an excited level emptying exponentially. Live: the measured rung against tick.
- **Priority:** 1 (`rsnap2.mjs`).

### atoms.zeeman · new
- **Law:** a magnetic field splits lines into triplets, ΔE = μ_B B m (Zeeman 1897).
- **Of:** needs more (magnetism).
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: one line becoming three. Live: none yet.
- **Priority:** 3.

### atoms.stark · new
- **Law:** an electric field splits and shifts levels; hydrogen n = 2 splits linearly by 3ea₀E (Stark 1913).
- **Of:** XOR+XOR.
- **Rules:** a polarity gradient across a closed-space nucleus, and its rung pattern.
- **Status:** **not posed** (needs levels).
- **Picture:** ghost: levels fanning out with field. Live: none yet.
- **Priority:** 3.

### atoms.moseley · new
- **Law:** √ν(Kα) ∝ Z − 1 (Moseley 1913).
- **Of:** XOR+XOR.
- **Rules:** inner gaps against Z on the twin.
- **Status:** **not posed.** The shape has no Z and no repulsion (`loop2/ideas-ledger.md` B5; `loop2/critic-round11.md` B7).
- **Picture:** ghost: a straight line of √ν against Z. Live: none yet.
- **Priority:** 3.

### atoms.hund · new
- **Law:** a partly filled subshell takes maximum multiplicity (Hund 1925).
- **Of:** XOR+XOR.
- **Rules:** which twin sheet fills first.
- **Status:** **not posed.** Sheets are shells, not spin, and it is anti-Hund if forced (`loop2/ideas-ledger.md` B5).
- **Picture:** ghost: arrows spread one to a box before pairing. Live: none yet.
- **Priority:** 3.

### atoms.helium · new
- **Law:** helium's ground state binds 79.005 eV in all, and its first ionization is 24.587 eV (Hylleraas 1929; NIST).
- **Of:** XOR+XOR.
- **Rules:** two electrons' worth of − on a Z = 2 nucleus.
- **Status:** **not posed** (no cloud holds).
- **Picture:** ghost: two electrons sharing a shell. Live: none yet.
- **Priority:** 3.

---

## 5. Chemistry

### chemistry.h2 · new
- **Law:** two hydrogen atoms bond: r_e = 0.741 Å, D₀ = 36118.0696 cm⁻¹ (4.478 eV) (Heitler & London 1927; Hölsch et al. 2019).
- **Of:** XOR+XOR.
- **Rules:** two closed-space nuclei with a shared − cloud. Read their mutual force against separation.
- **Status:** **fails so far.** Two held closed spaces feel nothing of each other at 1% (§10.33).
- **Picture:** ghost: two nuclei settling at one distance inside one cloud. Live: the measured force against separation.
- **Priority:** 2.

### chemistry.valence · new
- **Law:** atoms bond in fixed numbers (H 1, O 2, N 3, C 4) (Frankland 1852; Lewis 1916).
- **Of:** XOR+XOR.
- **Rules:** no analogue yet (needs clouds).
- **Status:** **not posed.**
- **Picture:** ghost: atoms with their bond stubs. Live: none yet.
- **Priority:** 3.

### chemistry.bond-angles · new
- **Law:** H₂O is bent at 104.5°, NH₃ at 106.7°, CH₄ at 109.47° (Gillespie & Nyholm 1957).
- **Of:** XOR+XOR.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a water molecule's angle. Live: none yet.
- **Priority:** 3.

### chemistry.ionic · new
- **Law:** ions bind in lattices; NaCl's lattice energy is 787 kJ/mol (Born & Landé 1918).
- **Of:** XOR+XOR.
- **Rules:** opposite-charged bodies arranging into a lattice.
- **Status:** **not posed.** em.signs fails, since like and unlike both attract.
- **Picture:** ghost: a checkerboard of ± bodies. Live: none yet.
- **Priority:** 3.

### chemistry.van-der-waals · new
- **Law:** neutral atoms attract as −C₆/r⁶ (London 1930).
- **Of:** XOR, XOR+XOR.
- **Rules:** two neutral (polarity-balanced) bodies, and their fluctuation-induced force at the plateau.
- **Status:** **not measured.** The short-range alternation between plates at g ≤ 4 is the nearest result (§10.9).
- **Picture:** ghost: two neutral bodies drifting together at short range. Live: the measured force.
- **Priority:** 2.

### chemistry.chirality · new
- **Law:** mirror molecules have identical energies (up to tiny weak-force effects), and life uses one hand (Pasteur 1848; van
  't Hoff 1874; Le Bel 1874).
- **Of:** G, XOR+XOR.
- **Rules:** a ray pattern and its mirror image run under the same coins mirrored, giving mirror-identical statistics. The only
  handedness in the rules is the charge (`elements/elements-report.md` §4.3).
- **Status:** **not measured.**
- **Picture:** ghost: a pattern and its mirror side by side. Live: their measured evolutions.
- **Priority:** 2.

### chemistry.electronegativity · new
- **Law:** atoms pull bonding electrons by a periodic scale (F highest) (Pauling 1932).
- **Of:** XOR+XOR.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a shared cloud leaning toward one atom. Live: none yet.
- **Priority:** 3.

### chemistry.arrhenius · new
- **Law:** reaction rates follow k = A e^{−E_a/kT} (Arrhenius 1889).
- **Of:** needs more (a temperature).
- **Rules:** rung-change rates of a nucleus against vacuum density. The vacuum is not in detailed balance (§10.29).
- **Status:** **not posed.**
- **Picture:** ghost: a rate climbing with heat. Live: none yet.
- **Priority:** 3.

---

## 6. Matter in bulk

### matter.vacuum · exists
- **Law:** empty space is the same everywhere and always.
- **Of:** G, XOR, XOR+XOR.
- **Rules:** the lit share settles to one value from any start.
- **Status:** **holds.** ρ∞ ≈ .198 on both levels; a swing dies within a tick (`loop2/state.md`; REPORT §1).
- **Picture:** ghost: an even grey. Live: the measured churn.
- **Priority:** 1 (Laws.ts `vacuum`).

### matter.stability · exists
- **Law:** atoms don't collapse, and bulk matter has an energy floor (Dyson & Lenard 1967; Lieb 1976).
- **Of:** XOR+XOR.
- **Rules:** an intact closed-space nucleus holding its level under bombardment.
- **Status:** **partial.** An intact nucleus holds jw 1440 in every seed, including with real trades (hyd §45a). Its stability is
  neutral, not restoring (REPORT §4).
- **Picture:** ghost: a nucleus taking electrons and holding its level. Live: the measured jw.
- **Priority:** 1 (`rsnap2.mjs`).

### matter.extensivity · new
- **Law:** energy and volume grow in proportion to N: stability of the second kind (Lieb & Thirring 1975).
- **Of:** XOR+XOR.
- **Rules:** k nuclei with clouds, and the total against k.
- **Status:** **not posed** (no binding between closed spaces, §10.33).
- **Picture:** ghost: matter growing in proportion as it's added. Live: none yet.
- **Priority:** 3.

### matter.sound · new
- **Law:** media carry sound at c_s = √(K/ρ): 343 m/s in air (Laplace 1816).
- **Of:** G.
- **Rules:** the vacuum's longitudinal heading current: ω against k, and Q.
- **Status:** **partial.** There is a damped sound branch at c_s ≈ .93 c under own-ways, with Q ≤ 5.5. As written it is
  overdamped except near the zone edge (§10.28, §10.34). There is no Landau gap.
- **Picture:** ghost: a compression wave crossing a box. Live: the measured heading current.
- **Priority:** 2 (port `r8/cav`, `r8/sk`).

### matter.viscosity · new
- **Law:** fluids resist shear with a viscosity; a gas's viscosity is independent of pressure (Navier 1822; Stokes 1845; Maxwell
  1860).
- **Of:** G.
- **Rules:** the decay rate of a shear wave of heading, ν = Γ_T/k².
- **Status:** **holds (as a fluid).**
  - ν ≈ .14–.15 and D ≈ 1, with rays and field within 15% (`loop2/state.md`; `refraction/why.md` §3).
  - ν moves under /t readings (R1 .26; R3 frozen at .707).
  - There is no transverse branch, so it is a fluid, not a solid (§10.34).
- **Picture:** ghost: a sheared flow smoothing out. Live: the measured shear profile.
- **Priority:** 1 (`v1.mjs`).

### matter.turbulence · new
- **Law:** at high Reynolds number energy cascades as k^−5/3 (Kolmogorov 1941).
- **Of:** G.
- **Rules:** a vortex ring or stirred vacuum at large Re.
- **Status:** **not posed.** Re ≈ 7, and the ring is dead in ~7 ticks (hyd §39).
- **Picture:** ghost: eddies breaking into smaller eddies. Live: none yet.
- **Priority:** 3.

### matter.brownian · new
- **Law:** a body in a medium random-walks, ⟨x²⟩ = 2Dt, with D = kT/(6πηa) (Einstein 1905; Perrin 1909).
- **Of:** G.
- **Rules:** a free body released at rest in the settled vacuum. Read its displacement against t, and its speed distribution.
- **Status:** **fails.** It heats without bound, reaching 0.8–1 c in 300 ticks with no relaxation (§10.15, §10.19; `loop2/state.md`
  27).
- **Picture:** ghost: a jittering body whose spread grows as √t. Live: the measured track.
- **Priority:** 1 (Measure.ts bodies, `moves: true`).

### matter.diffusion · new
- **Law:** concentrations relax by Fick's law, J = −D∇n (Fick 1855; Fourier 1822).
- **Of:** G.
- **Rules:** a raised patch of lit share or heading, and its decay rate against k².
- **Status:** **holds.** Heading diffuses with D ≈ 1 on both levels (`loop2/state.md`; `loop2/research.md` R1).
- **Picture:** ghost: a blob spreading smooth. Live: the measured blob.
- **Priority:** 1 (Measure.ts twins).

### matter.phase-transitions · new
- **Law:** matter changes phase sharply, with critical points of universal exponents; 3D Ising β = 0.3265(3) (Landau 1937;
  Pelissetto & Vicari 2002).
- **Of:** G.
- **Rules:** the settled vacuum's order parameter (ρ∞, or the dark share) against a rule parameter or a crowd's density. Look for
  a sharp change.
- **Status:** **not measured.** The vacuum settles to one value from any start (`loop2/state.md`).
- **Picture:** ghost: a curve with a kink at a critical point. Live: the measured ρ∞.
- **Priority:** 2.

### matter.crystals · new
- **Law:** solids are periodic lattices that diffract X-rays by Bragg's law (von Laue 1912; Bragg 1913).
- **Of:** XOR+XOR.
- **Rules:** many closed spaces settling into a periodic arrangement.
- **Status:** **not posed** (no binding between closed spaces, §10.33).
- **Picture:** ghost: a lattice of nuclei. Live: none yet.
- **Priority:** 3.

### matter.heat-capacity · new
- **Law:** solids have C = 3R at high T and C ∝ T³ at low T (Dulong & Petit 1819; Debye 1912).
- **Of:** needs more (a solid and a temperature).
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a rising curve flattening at 3R. Live: none yet.
- **Priority:** 3.

### matter.conductors · new
- **Law:** J = σE (Ohm 1827). Metals, insulators and semiconductors differ by band gap, Si 1.12 eV (Drude 1900; Bloch 1928;
  Wilson 1931).
- **Of:** XOR+XOR.
- **Rules:** a steady charge current through a slab of bodies under a polarity gradient.
- **Status:** **not posed.** Charge sources no field (`loop2/state.md` 27), and no mobile charge carriers are defined.
- **Picture:** ghost: charges drifting through a slab. Live: none yet.
- **Priority:** 3.

### matter.superconductivity · new
- **Law:** zero resistance below T_c, field expulsion, and a flux quantum h/2e (Onnes 1911; Meissner & Ochsenfeld 1933; BCS
  1957; Deaver & Fairbank 1961).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a magnet floating over a cold disc. Live: none yet.
- **Priority:** 3.

### matter.superfluidity · new
- **Law:** He-II flows without viscosity below a critical velocity set by its roton gap (Kapitsa 1938; Allen & Misener 1938;
  Landau 1941).
- **Of:** G.
- **Rules:** a gap in the vacuum's excitation spectrum.
- **Status:** **fails (vacuum).** There is no Landau gap (§10.28).
- **Picture:** ghost: a flow passing an obstacle undisturbed. Live: none yet.
- **Priority:** 3.

### matter.quantum-hall · new
- **Law:** Hall resistance is quantised at h/(νe²) (von Klitzing 1980; Tsui, Störmer, Gossard 1982).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a staircase of plateaus. Live: none yet.
- **Priority:** 3.

### matter.magnetic-materials · new
- **Law:** materials are dia-, para- or ferromagnetic, with the Curie law and Curie points (Fe at 1043 K). Classical physics
  gives none (Curie 1895; Weiss 1907; Heisenberg 1928; Bohr–van Leeuwen 1911/1919).
- **Of:** needs more (magnetism, spin).
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: domains aligning in a field. Live: none yet.
- **Priority:** 3.

---

## 7. Nuclear

### nuclear.binding · new
- **Law:** binding per nucleon peaks at ~8.79 MeV near ⁶²Ni/⁵⁶Fe, following the semi-empirical formula (Weizsäcker 1935; Wang et
  al. 2021, AME2020).
- **Of:** XOR+XOR.
- **Rules:** joining k closed spaces into one, with the loops lost (or held) per unit against k.
- **Status:** **not posed** (no binding between closed spaces, §10.33).
- **Picture:** ghost: the binding curve rising to iron and falling. Live: none yet.
- **Priority:** 3.

### nuclear.magic-numbers · new
- **Law:** nuclei are extra stable at 2, 8, 20, 28, 50, 82, 126 (Goeppert Mayer 1949; Haxel, Jensen, Suess 1949).
- **Of:** XOR+XOR (counting).
- **Rules:** the counting level, as for the elements: does any space's level counting, with a spin-orbit-like split, give these
  closures?
- **Status:** **not measured.** The twin gives atomic closures (2, 10, 18, 36…), not nuclear ones.
- **Picture:** ghost: shells closing at the magic numbers. Live: a candidate space's closures.
- **Priority:** 2 (`elements/py` counting scripts).

### nuclear.valley · new
- **Law:** stable nuclei have N ≈ Z when light and N/Z → ~1.5 when heavy (Weizsäcker 1935).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a valley of stability on an N–Z chart. Live: none yet.
- **Priority:** 3.

### nuclear.range · new
- **Law:** the strong force is short-range, ~1.4 fm. Nuclei have R = r₀A^{1/3}, with r₀ ≈ 1.2 fm and saturated density .16 fm⁻³
  (Yukawa 1935; Hofstadter 1956).
- **Of:** XOR+XOR.
- **Rules:** the pull of an intact closed space on a test body, against R.
- **Status:** **partial / under review.** The pull falls as ~R⁻³ and is polarity-blind on the field (hyd §37). With real trades it
  is ~12× weaker (hyd §45c). B9 needs R 8–20 in open boxes.
- **Picture:** ghost: a pull that switches off sharply past a range. Live: the measured pull against R.
- **Priority:** 1 (`e2f.mjs`).

### nuclear.decay-law · new
- **Law:** decay is exponential and memoryless, with half-lives from 10⁻²² s to 2×10²⁴ yr (¹²⁸Te) (Rutherford & Soddy 1902;
  XENON 2019 for ¹²⁴Xe at 1.8×10²² yr).
- **Of:** XOR+XOR.
- **Rules:** the survival of broken or excited nucleus modes against time, over many seeds. Is the decay exponential?
- **Status:** **not measured as a law.** Modes fall onto one broken attractor within 10–20 ticks, ordered by parity: 11.6σ, and it
  survives trades (hyd §41, §45).
- **Picture:** ghost: a population halving each period. Live: the measured survivors.
- **Priority:** 1 (`rsnap2.mjs`).

### nuclear.decay-types · new
- **Law:** nuclei decay by α, β and γ (Rutherford 1899; Villard 1900; Fermi 1934).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: three kinds of tracks leaving a nucleus. Live: none yet.
- **Priority:** 3.

### nuclear.geiger-nuttall · new
- **Law:** α half-life falls steeply with decay energy, log τ ∝ Z/√Q (Geiger & Nuttall 1911; Gamow 1928).
- **Of:** needs more.
- **Rules:** no analogue yet (quantum.tunnelling is energy-blind).
- **Status:** **not posed.**
- **Picture:** ghost: a straight line on a log plot. Live: none yet.
- **Priority:** 3.

### nuclear.fission · new
- **Law:** heavy nuclei split, releasing ~200 MeV (Hahn & Strassmann 1939; Meitner & Frisch 1939).
- **Of:** XOR+XOR.
- **Rules:** a large closed space splitting into two.
- **Status:** **not posed.**
- **Picture:** ghost: a drop pinching in two. Live: none yet.
- **Priority:** 3.

### nuclear.fusion · new
- **Law:** light nuclei fuse, powering stars by the pp chain and CNO cycle (Bethe 1939).
- **Of:** XOR+XOR.
- **Rules:** two closed spaces joining.
- **Status:** **not posed.** No rule moves or joins a closed space (`loop2/state.md` 27e).
- **Picture:** ghost: two drops merging with a flash. Live: none yet.
- **Priority:** 3.

### nuclear.deuteron · new
- **Law:** the deuteron is the only bound two-nucleon state, with B = 2.2246 MeV (Urey 1932; Chadwick & Goldhaber 1934).
- **Of:** XOR+XOR.
- **Rules:** two closed spaces bound to each other.
- **Status:** **fails.** They feel nothing of each other at 1% (§10.33).
- **Picture:** ghost: two nuclei held together. Live: their measured separation.
- **Priority:** 2.

### nuclear.isospin · new
- **Law:** the proton and neutron are nearly one particle: m_n − m_p = 1.293 MeV, and mirror nuclei match (Heisenberg 1932).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: two near-identical twins. Live: none yet.
- **Priority:** 3.

---

## 8. Particles

### particles.spectrum · new
- **Law:** three generations of quarks and leptons, gauge bosons and a Higgs at 125.20 ± 0.11 GeV; N_ν = 2.9963 ± 0.0074 (PDG
  2024; ATLAS and CMS 2012; Janot & Jadach 2020).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: the particle table. Live: none yet.
- **Priority:** 3.

### particles.mass-ratio · new
- **Law:** m_p/m_e = 1836.15267343(11) (CODATA 2018).
- **Of:** XOR+XOR.
- **Rules:** a closed-space nucleus's mass (its outward flux, ~2500 a shell, hyd §29) against an electron's.
- **Status:** **not posed** (no electron body; memory:electron-is-the-cloud).
- **Picture:** ghost: two bars in that ratio. Live: none yet.
- **Priority:** 3.

### particles.charges · new
- **Law:** quarks carry 2/3 and −1/3, and leptons −1; no free fractional charge is seen (Gell-Mann 1964; Perl, Lee, Loomba 2009).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: thirds summing to whole charges. Live: none yet.
- **Priority:** 3.

### particles.antimatter · new
- **Law:** every particle has an antiparticle of equal mass and opposite charge. Antihydrogen's 1S–2S matches hydrogen to 2×10⁻¹²,
  and p/p̄ charge-to-mass to 16 ppt (Anderson 1933; Ahmadi et al. 2018; Borchert et al. 2022).
- **Of:** XOR, XOR+XOR.
- **Rules:** a world and its sign-flipped twin (every polarity and charge flipped). Every reading should be equal; flipped
  structures should behave alike.
- **Status:** **not measured as a test.** Creation pairs are opposite and em.polarity holds (REPORT §1).
- **Picture:** ghost: a world and its photographic negative, moving alike. Live: the two measured runs.
- **Priority:** 1 (Measure.ts twins with flipped `start`).

### particles.antimatter-gravity · new
- **Law:** antimatter falls down: antihydrogen's acceleration is (0.75 ± 0.13 ± 0.16) g (ALPHA-g, Anderson et al. 2023).
- **Of:** XOR, XOR+XOR.
- **Rules:** the pull on a polarity-flipped test body from a held source.
- **Status:** **partial.** The intact closed space's pull is polarity-blind (hyd §37). Ordinary bodies are not tested.
- **Picture:** ghost: matter and antimatter falling together. Live: the two measured falls.
- **Priority:** 1 (`e2f.mjs`).

### particles.cpt · new
- **Law:** CPT is exact: |m(K⁰) − m(K̄⁰)|/m < 6×10⁻¹⁹ (PDG; Lüders 1954; Pauli 1955).
- **Of:** G, XOR, XOR+XOR.
- **Rules:** C (flip labels), P (mirror the space and coins) and T (run backward). Compare the statistics of the CPT image with
  the original.
- **Status:** **not measured.** T alone is broken: /1 has no reverse (§10.29).
- **Picture:** ghost: a run beside its CPT mirror. Live: the two measured runs.
- **Priority:** 2.

### particles.parity-violation · new
- **Law:** the weak force violates mirror symmetry maximally (Lee & Yang 1956; Wu et al. 1957).
- **Of:** needs more.
- **Rules:** the rules' mirror image. The only handedness is charge (`elements/elements-report.md` §4.3).
- **Status:** **not posed.** No P violation is expected from these rules.
- **Picture:** ghost: a spinning nucleus emitting preferentially one way. Live: none yet.
- **Priority:** 2 (as a mirror test).

### particles.cp-violation · new
- **Law:** CP is violated in kaons and B mesons; baryon asymmetry η ≈ 6.1×10⁻¹⁰ (Christenson, Cronin, Fitch, Turlay 1964;
  Planck 2018).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a tiny surplus of matter left after annihilation. Live: none yet.
- **Priority:** 3.

### particles.weak · new
- **Law:** a weak force with G_F = 1.1663787(6)×10⁻⁵ GeV⁻², carried by W and Z (Fermi 1934; UA1, Arnison et al. 1983; MuLan
  2013).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a neutron turning into a proton. Live: none yet.
- **Priority:** 3.

### particles.neutron-lifetime · new
- **Law:** a free neutron decays with τ = 878.4 ± 0.5 s (PDG 2024).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a population of neutrons halving. Live: none yet.
- **Priority:** 3.

### particles.neutrino-oscillation · new
- **Law:** neutrinos change flavour: Δm²₂₁ ≈ 7.4×10⁻⁵ eV², |Δm²₃₁| ≈ 2.5×10⁻³ eV², and m_ν < 0.45 eV (Super-Kamiokande, Fukuda et al.
  1998; SNO, Ahmad et al. 2002; KATRIN 2025).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: one flavour beating into another along a path. Live: none yet.
- **Priority:** 3.

### particles.baryon-number · new
- **Law:** protons don't decay: τ(p → e⁺π⁰) > 2.4×10³⁴ yr (Super-Kamiokande 2020).
- **Of:** XOR+XOR.
- **Rules:** the intact closed space as a topological object: no rule makes or unmakes joins.
- **Status:** **holds (intact).** An intact nucleus holds jw 1440 in every seed, with and without trades (hyd §45a).
- **Picture:** ghost: a nucleus that never fades. Live: its measured jw.
- **Priority:** 1 (`rsnap2.mjs`).

### particles.lepton-number · new
- **Law:** lepton number is conserved: 0νββ in ¹³⁶Xe has T½ > 2.3×10²⁶ yr, and μ → eγ < 1.5×10⁻¹³ (KamLAND-Zen 2023; MEG II
  2025).
- **Of:** needs more.
- **Rules:** no analogue yet (the electron is a cloud of − charge; em.charge holds).
- **Status:** **not posed.**
- **Picture:** ghost: a tally that never changes. Live: none yet.
- **Priority:** 3.

### particles.alpha · new
- **Law:** α⁻¹ = 137.035999084(21) (CODATA 2018); 137.035999166(15) from g−2 (Fan et al. 2023).
- **Of:** XOR, XOR+XOR.
- **Rules:** a dimensionless coupling from the rules, such as polarity-force/(heading flux) per unit pair, or the share of meetings
  that annihilate.
- **Status:** **not measured.** Every ratio the rules make is O(1) a tick (`loop2/research.md` "#13").
- **Picture:** ghost: a 1/137 bar. Live: the measured ratio.
- **Priority:** 2.

### particles.confinement · new
- **Law:** quarks are never free, and α_s(M_Z) = 0.1180(9) with asymptotic freedom (Gross & Wilczek 1973; Politzer 1973; PDG).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a string snapping into new pairs. Live: none yet.
- **Priority:** 3.

---

## 9. Relativity

### relativity.c · exists
- **Law:** one speed c is the limit of news (Michelson & Morley 1887).
- **Of:** G, XOR, XOR+XOR.
- **Rules:** the front of the difference a one-ray flip makes, against a ray's 1 a tick.
- **Status:** **holds under own-ways on EVEN24, exactly 1 a tick** (round 5 §7; `loop2/state.md` item 8). As written news
  crosses ~3 a tick (R6), and ~1.9 on ways 48 (§10.18).
- **Picture:** ghost: a ray's light cone. Live: the measured front.
- **Priority:** 1 (Measure.ts twin, front).

### relativity.source-independence · new
- **Law:** light's speed doesn't depend on its source's motion. k < 2×10⁻⁹ from binaries, and π⁰ photons at 0.99975 c run at c
  (de Sitter 1913; Alväger et al. 1964; Brecher 1977).
- **Of:** G.
- **Rules:** trains sent by a moving emitter, against a resting one.
- **Status:** **partial.** /c steps every ray 1 a tick regardless of source, by construction, but a train's mean speed depends on
  its density (§10.1).
- **Picture:** ghost: two pulses from a moving and a resting lamp, side by side. Live: the measured fronts.
- **Priority:** 1 (`l1.mjs`).

### relativity.lorentz · exists
- **Law:** there is no preferred frame, to 10⁻¹⁸ (Kostelecký & Russell, Data Tables; Nagel et al. 2015).
- **Of:** G.
- **Rules:** a held body in a drifting vacuum; the same pulse in a resting and a drifting vacuum.
- **Status:** **fails.** The vacuum has a rest frame: a drift pushes a held body at 2000× its pull (`loop2/research.md` R6). With
  a global tick, relativity must come from the aggregate trade-off (`loop2/critic-round11.md` A1).
- **Picture:** ghost: a pulse in a resting and a drifting vacuum, alike. Live: the two measured pulses.
- **Priority:** 1.

### relativity.isotropy · exists
- **Law:** space is the same every way, to 10⁻¹⁷ (Herrmann et al. 2009).
- **Of:** G.
- **Rules:** flux, front speed and sound speed by direction (axes, face and body diagonals).
- **Status:** **partial.**
  - Light has two speeds on EVEN24 (`loop2/state.md`).
  - Excess × R² by direction is .055/.056/.051 at R 8 (R0) and much worse under R3/R4 (`refraction/why.md` §3).
  - The pull is isotropic to 0.3% (memory:critic-findings).
- **Picture:** ghost: a round pulse. Live: the measured pulse shape.
- **Priority:** 1 (`flux-field.ts` cones).

### relativity.dilation · exists
- **Law:** moving clocks run slow by √(1 − v²/c²). Muons at γ = 29.3 agree to 0.1%, and Li⁺ at 0.34 c to 2×10⁻⁹ (Ives & Stilwell
  1938; Bailey et al. 1977; Botermann et al. 2014).
- **Of:** G.
- **Rules:** a body moving by its own rays. Its internal update (internal partners per tick) against β; the user's √(1−β²)
  aggregate share.
- **Status:** **fails so far / under review.** Turns a ray a tick are flat in κ (1.01 against .35) on a nearest-heading tag, which
  is not ray identity. The identity rerun waits on `clock.mjs` (hyd §45).
- **Picture:** ghost: a moving clock beating slower beside a resting one. Live: each one's measured internal-update beat.
- **Priority:** 1 (`clock.mjs`).

### relativity.gravitational-dilation · exists
- **Law:** clocks run slow near mass, dτ/dt = √(1 − 2GM/rc²). Clocks 33 cm apart differ as predicted, and GPS corrects 45 μs a
  day (Hafele & Keating 1972; Chou et al. 2010).
- **Of:** G (XOR+XOR for a nucleus clock).
- **Rules:** as gravity.redshift: a body's internal update rate against its depth in a potential. The Laws.ts theorem is
  `gravity.clock`.
- **Status:** **partial.** Round a held dim source the vacuum's update rate falls as b/r: the Newtonian shape, GR's sign, at ~5%
  of GR's size (§10.43). A body's own clock shows no shift ordered in b or r at 0.35% (§10.13).
- **Picture:** ghost: clocks on rings round a body, the nearer beating slower. Live: each ring's measured update rate.
- **Priority:** 1 (`nucprof.mjs`, `clock.mjs`).

### relativity.mass-energy · exists
- **Law:** E² = p²c² + m²c⁴, and E = mc² is checked to 4×10⁻⁷ (Einstein 1905; Rainville et al. 2005).
- **Of:** G.
- **Rules:** for ray sets, (excess rays)² − |Σheading|² should be the same for packets of different heading spread
  (`loop2/critic-round11.md` A1d). N² − |Σh|² is the invariant mass by construction (memory:clock-is-internal-update).
- **Status:** **not measured.**
- **Picture:** ghost: a hyperbola E against p. Live: the measured (E, p) of each packet.
- **Priority:** 1 (`clock.mjs`; Measure.ts).

### relativity.momentum · new
- **Law:** p = γmv, so pushed bodies approach c without reaching it (Bucherer 1908; Bertozzi 1964).
- **Of:** G.
- **Rules:** a body under a constant push: its speed against impulse.
- **Status:** **not measured as such.** There is a terminal speed ≈ .8 under the vacuum's own push, and .57 under A (`loop2/state.md`
  27b; §10.19).
- **Picture:** ghost: speed curving toward a c line. Live: the measured speed.
- **Priority:** 2.

### relativity.doppler · exists
- **Law:** received frequency is (1+β)/(1−β) ahead and behind, and 1/γ transverse (Doppler 1842; Ives & Stilwell 1938).
- **Of:** G.
- **Rules:** a held dim emitter driven at β = .1 and .2. Read the arrival rate of its excess rays at shells ahead, behind and at
  90° (`loop2/critic-round11.md` A1b).
- **Status:** **not measured.** In the drag runs there is no Doppler asymmetry in the vacuum's push (`loop2/state.md` 27b).
- **Picture:** ghost: rings bunched ahead of a moving lamp and stretched behind. Live: the measured arrival rates.
- **Priority:** 1 (`aberration.ts` with a moving source; Measure.ts shells).

### relativity.aberration · exists
- **Law:** the apparent direction of starlight tilts by β (20.5″ yearly) (Bradley 1729).
- **Of:** G.
- **Rules:** a moving detector body. Read the heading of arriving trains against its speed.
- **Status:** **not measured.**
- **Picture:** ghost: rain slanting for a runner. Live: the measured arrival heading.
- **Priority:** 2.

### relativity.velocity-addition · new
- **Law:** velocities compose relativistically: Fresnel drag 1 − 1/n² in moving water (Fizeau 1851).
- **Of:** G.
- **Rules:** a train through a moving slab.
- **Status:** **not posed** (no medium that moves).
- **Picture:** ghost: light through flowing water, nudged only partly. Live: none yet.
- **Priority:** 3.

### relativity.sagnac · new
- **Law:** counter-rotating beams round a turning loop differ by 4AΩ/c² (Sagnac 1913).
- **Of:** G.
- **Rules:** counter-propagating trains round a ring of ways that turns. In a preferred-frame model this is a natural test.
- **Status:** **not measured.**
- **Picture:** ghost: two beams round a turning ring, one arriving first. Live: the measured arrivals.
- **Priority:** 2.

---

## 10. Thermodynamics and statistical physics

### thermo.zeroth · new
- **Law:** systems in equilibrium with a third are in equilibrium with each other, which defines temperature (Fowler 1939).
- **Of:** G.
- **Rules:** two regions started at different densities, then joined. Do they meet at one ρ, and what is "temperature"?
- **Status:** **partial.** ρ∞ is unique (matter.vacuum), but the vacuum is driven rather than thermal (§10.29).
- **Picture:** ghost: two boxes coming to one shade. Live: the measured shades.
- **Priority:** 1 (Measure.ts).

### conservation.second-law · exists
- **Law:** a closed system's entropy does not fall (Clausius 1865).
- **Of:** G.
- **Rules:** an ordered start relaxing.
- **Status:** **partial.** The vacuum settles from any start (REPORT §1).
- **Picture:** ghost: order melting to an even churn. Live: the measured run.
- **Priority:** 1 (preset `vacuum`).

### thermo.third-law · new
- **Law:** entropy goes to a constant as T → 0 (Nernst 1906).
- **Of:** needs more.
- **Rules:** no analogue yet (no temperature).
- **Status:** **not posed.**
- **Picture:** ghost: entropy flattening at zero. Live: none yet.
- **Priority:** 3.

### thermo.equipartition · new
- **Law:** each quadratic degree of freedom holds ½kT (Maxwell 1860; Boltzmann 1876).
- **Of:** G.
- **Rules:** free bodies of different mass in the vacuum. Is their mean ½mv² equal?
- **Status:** **fails as written.** There is no relaxation: bodies heat without bound (§10.15). The "meets what it crosses"
  prototype gives drag ∝ β and equipartition, but it kills orbits and is not in the rules (`loop2/state.md` 27b, §10.24).
- **Picture:** ghost: light and heavy bodies with equal energy bars. Live: the measured bars.
- **Priority:** 1 (Measure.ts bodies).

### thermo.maxwell-boltzmann · new
- **Law:** gas speeds follow the Maxwell–Boltzmann distribution (Maxwell 1860; Miller & Kusch 1955).
- **Of:** G.
- **Rules:** the distribution of free bodies' speeds in a box.
- **Status:** **not measured.** Bodies run away (§10.15), so it is not expected.
- **Picture:** ghost: the M–B curve. Live: the measured histogram.
- **Priority:** 2.

### conservation.detailed-balance · exists
- **Law:** in equilibrium every process is balanced by its reverse (Boltzmann 1872; Onsager 1931).
- **Of:** G.
- **Rules:** the cross-correlation of an even observable (lit count) and an odd one (heading current); the symmetric part must
  vanish.
- **Status:** **fails.** The vacuum is not in detailed balance; it is driven, and /1 has no reverse (§10.29).
- **Picture:** ghost: forward and backward arrows of equal weight. Live: the measured asymmetry.
- **Priority:** 2 (port `r8/sk`).

### thermo.fluctuation-dissipation · new
- **Law:** response equals equilibrium fluctuation: Johnson noise and the Einstein relation D = μkT (Johnson 1928; Nyquist 1928;
  Callen & Welton 1951).
- **Of:** G.
- **Rules:** a body's drag coefficient against its velocity fluctuations in the vacuum.
- **Status:** **not posed.** There is no drag as written (§10.19).
- **Picture:** ghost: a jitter and a drag bar in balance. Live: the measured pair.
- **Priority:** 2.

### thermo.onsager · new
- **Law:** cross-transport coefficients are symmetric (Onsager 1931).
- **Of:** G.
- **Rules:** heading flow driven by a density gradient against density flow driven by a heading gradient.
- **Status:** **not measured.**
- **Picture:** ghost: two crossed arrows of equal size. Live: the measured coefficients.
- **Priority:** 3.

### thermo.fluctuation-theorem · new
- **Law:** entropy production obeys P(σ)/P(−σ) = e^{σt}, checked on RNA pulling (Evans, Cohen, Morriss 1993; Gallavotti & Cohen
  1995; Jarzynski 1997; Crooks 1999; Liphardt et al. 2002; Collin et al. 2005).
- **Of:** G.
- **Rules:** the vacuum is a driven steady state (§10.29). Test the Gallavotti–Cohen symmetry on the large deviations of the
  heading current (or of the /1 against /2 event imbalance) in windows.
- **Status:** **not measured.**
- **Picture:** ghost: a two-sided histogram whose sides keep a fixed ratio. Live: the measured histogram.
- **Priority:** 2.

### thermo.landauer · new
- **Law:** erasing a bit costs at least kT ln 2 (Landauer 1961; Bérut et al. 2012).
- **Of:** needs more.
- **Rules:** no analogue yet.
- **Status:** **not posed.**
- **Picture:** ghost: a bit reset with a puff of heat. Live: none yet.
- **Priority:** 3.

---

## 11. Conservation and symmetry

### conservation.momentum · exists
- **Law:** total momentum is kept: action equals reaction (Newton 1687).
- **Of:** G.
- **Rules:** body momenta plus ray heading through every pass.
- **Status:** **partial.** The third law holds under reading A, with an imbalance of ~2.4·b_A. As written a body drives itself
  (`loop2/research.md` R5, C1; REPORT §7).
- **Picture:** ghost: two passing bodies turned equally. Live: their measured turns.
- **Priority:** 1 (preset `gravity.pass`).

### conservation.heading · exists
- **Law:** what moves keeps its momentum (Noether 1918).
- **Of:** G.
- **Rules:** Σheading per pass.
- **Status:** **holds.** /1, /c, /t and /2 keep Σheading exactly in a wrapped box; /S.1 doesn't (+0.16 a tick, to the body) (§10.47).
- **Picture:** ghost: one arrow for the total heading. Live: the measured arrow, staying put.
- **Priority:** 1.

### conservation.energy · exists
- **Law:** energy is conserved (Noether 1918; Joule 1850).
- **Of:** G.
- **Rules:** energy candidates per pass (§10.47):
  - E₁ = N rays;
  - E₂ = Σ 1/spacing;
  - E₃ = rays + room.
- **Status:** **partial.**
  - N is kept on the mean (net +20 a tick against a per-pass sd of ~650).
  - E₂ is kept on the mean to ~10⁻⁴.
  - Points − rays is not kept in G: it was a law of the 1D line model (§10.47).
- **Picture:** ghost: one bar that never moves. Live: the measured candidate bars.
- **Priority:** 1 (`r8/r11/cons.ts` → port).

### conservation.angular · exists
- **Law:** angular momentum is conserved (Noether 1918).
- **Of:** G.
- **Rules:** L = Σ r × hop per pass, and a ring of heading.
- **Status:** **partial.**
  - /t keeps L, and /1 keeps it in the open box. Wrapped-box changes are seam terms (§10.47).
  - A vortex ring of heading is gone in ~7 ticks (hyd §39), which is viscosity, not a loss of L.
- **Picture:** ghost: a ring turning forever. Live: the measured ring.
- **Priority:** 1 (`v1.mjs`).

### gravity.first-law · exists
- **Law:** a free body coasts in a straight line at constant speed (Galileo 1638; Newton 1687).
- **Of:** G.
- **Rules:** a free body released at rest, or moving, in the settled vacuum, on both levels.
- **Status:** **fails on both levels.**
  - On the field there is a self-push of 8×10⁻⁴ to 2×10⁻³ a tick per point, which doesn't vanish as b → 0 (round 8 §9.3).
  - On the rays a body reaches 0.8–1 c within 300 ticks (§10.15).
  - Reading A doesn't remove it: 29× a neighbour's pull (§10.14).
  - Judge its size on the aggregate (answers 12-27).
- **Picture:** ghost: a body gliding on a straight line. Live: the measured track.
- **Priority:** 1 (Measure.ts bodies, `moves: true`).

### conservation.time-reversal · new
- **Law:** microscopic laws are reversible, up to a tiny T violation (BaBar, Lees et al. 2012).
- **Of:** G.
- **Rules:** run a world forward, reverse every heading, and run it again: does it return? Also /1 against its reverse.
- **Status:** **fails (driven).** /1 has no reverse and detailed balance fails (§10.29). The tick map is nearly injective (§10.21).
- **Picture:** ghost: a film played backward, landing on its start. Live: the measured return.
- **Priority:** 2.

### conservation.constants · new
- **Law:** the constants don't drift: α̇/α = (1.0 ± 1.1)×10⁻¹⁸/yr and Ġ/G = (7.1 ± 7.6)×10⁻¹⁴/yr (Lange et al. 2021; Hofmann
  & Müller 2018).
- **Of:** G, XOR, XOR+XOR.
- **Rules:** one rule text and one tick, so homogeneity in time holds by construction. But a₀.empty grows with age, Dirac's escape,
  which LLR excludes (`loop2/research.md` "#13").
- **Status:** **holds by construction** for the rules; any age-dependent reading is excluded by data.
- **Picture:** ghost: a flat line in time. Live: a measured coupling (pull per b) at early and late ticks.
- **Priority:** 1 (Measure.ts).

### conservation.homogeneity · new
- **Law:** physics is the same everywhere, which keeps momentum; a lattice keeps it only up to umklapp (Noether 1918).
- **Of:** G.
- **Rules:** the same experiment (a source and a test body) shifted by half a step, or put on the lattice's other parity.
- **Status:** **not measured** across sublattices. The pull is isotropic to 0.3% (memory:critic-findings).
- **Picture:** ghost: one experiment repeated across space, alike. Live: the measured results.
- **Priority:** 1 (Measure.ts).

---

## Laws.ts entries outside this catalogue

`consistency.rays-field`, `consistency.discrete-continuum`, `consistency.readings-act` and `consistency.joins-local` exist in
Laws.ts. They are internal checks of the engine, not established physics, so they are not catalogued here. Keep them.

---

## Counts

| area | entries | exists | new | priority 1 | priority 2 | priority 3 |
|---|---|---|---|---|---|---|
| Gravity | 32 | 14 | 18 | 13 | 7 | 12 |
| Electromagnetism | 21 | 9 | 12 | 10 | 7 | 4 |
| Quantum | 30 | 12 | 18 | 4 | 13 | 13 |
| Atoms and the elements | 20 | 4 | 16 | 9 | 3 | 8 |
| Chemistry | 8 | 0 | 8 | 0 | 3 | 5 |
| Matter in bulk | 16 | 2 | 14 | 5 | 2 | 9 |
| Nuclear | 11 | 0 | 11 | 2 | 2 | 7 |
| Particles | 15 | 0 | 15 | 3 | 3 | 9 |
| Relativity | 12 | 8 | 4 | 8 | 3 | 1 |
| Thermodynamics and statistical physics | 10 | 2 | 8 | 3 | 4 | 3 |
| Conservation and symmetry | 8 | 5 | 3 | 7 | 1 | 0 |
| **all** | **183** | **56** | **127** | **64** | **48** | **71** |

---

## The 20 most important new measurements to build

These are measurements, not law entries. Only 5 laws in Laws.ts have a test (`inverse-square`, `gauss`, `charge`, `polarity`,
`vacuum`). So a measurement to build can belong to a law that is new here or to an existing law that has no test yet; each item
says which.

They are ranked by what a result would decide, against what it costs now. Each names its harness:
- existing ones are the `research/harness/` scripts (INDEX.md) and `session/Measure.ts` asks;
- "port" means a research script to move into `research/harness/`.

1. **gravity.aberration** (new law). Does the pull point at the present position? This decides whether orbits can exist at all.
   Harness: `research/harness/aberration.ts` (being written).
2. **gravity.first-law** (existing, no test). Does a free body coast? It blocks every orbit, fall and moving-clock test.
   Harness: Measure.ts bodies (`moves: true`) on both levels, then `clock.mjs` for a body moving by its own rays.
3. **relativity.mass-energy** (existing, no test). Is (excess rays)² − |Σh|² invariant over packets of different heading
   spread, i.e. the user's aggregate trade-off? Harness: `clock.mjs` (identity tracking).
4. **gravity.masses** (new law). Inertial = passive = active, defined operationally. Every WEP, Fatio and "% of GR" number
   depends on it. Harness: `e2f.mjs` + Measure.ts bodies (a small "masses" script).
5. **relativity.doppler** (existing, no test). Arrival rates ahead, behind and at 90° from a driven emitter. Harness:
   `aberration.ts`'s moving source + Measure.ts shells (a "doppler" variant).
6. **em.nondispersion** (new law). Train speed against packet density: one speed at every energy? Harness: `l1.mjs`.
7. **em.magnetism** (existing, no test). The sign of the force between parallel and antiparallel currents. Harness: a new
   "currents" script on the `e2f.mjs` pattern.
8. **gravity.shell-theorem** (existing, no test). The pull inside a hollow shell, with shielding. Harness: a new "shell"
   script on `flux-field.ts`.
9. **em.unscreened** (new law), on charge as well as polarity: does charge source a field at all? Harness: Measure.ts shells'
   `charge` and `polarity` columns; `flux-field.ts`.
10. **quantum.born** (existing, no test). Sorkin's I₃ on the rays with tagged trains. Harness: port `r8/sorkin`, with
    `l1.mjs` tags.
11. **atoms.spectral-lines** (new law). Line spectra from nuclei changing rung, per rung. Harness: `rsnap2.mjs` (FLUXLOG).
12. **nuclear.decay-law** (new law). Are mode lifetimes exponential and memoryless, over many seeds? Harness: `rsnap2.mjs`.
13. **particles.antimatter** (new law). A world against its sign-flipped twin, reading by reading. Harness: Measure.ts twins.
14. **particles.antimatter-gravity** (new law). A polarity-flipped test body's fall. Harness: `e2f.mjs`.
15. **gravity.birkhoff** (new law). Does a breathing shell radiate a monopole? This is the sharpest consequence of mass =
    emission. Harness: a new script on `flux-field.ts`.
16. **quantum.lines** (existing, no test). Rung loss against what arrives: discrete absorption with a threshold
    (Franck–Hertz)? Harness: `rsnap2.mjs`.
17. **quantum.tunnelling** (existing, no test), with energy: a barrier, not an absorber? Harness: port `r8/tun`.
18. **em.hierarchy** (new law). The polarity/gravity force ratio between the same bodies, against the rules' parameters.
    Harness: `e2f.mjs`, plus the coul port.
19. **thermo.fluctuation-theorem** (new law). The Gallavotti–Cohen symmetry of the driven vacuum: the one thermodynamic law a
    driven steady state should obey. Harness: port `r8/sk` (window statistics).
20. **quantum.casimir** (new law), under one trade a point a tick: does the plate force become 1/g⁴? Harness: port
    `r8/plates`.

Close behind:
- `matter.brownian` and `thermo.equipartition` (Measure.ts bodies);
- `relativity.sagnac` (a new ring harness);
- `chemistry.h2` (two nuclei, `rsnap2.mjs` with two balls);
- `nuclear.magic-numbers` (the elements counting scripts);
- `relativity.source-independence` (`l1.mjs`).
