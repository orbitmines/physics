# Visualizations: every law as a physics graph, its simulation, and the law drawn on it (2026-12-27)

The design for what clicking a law in the Laws list opens (`session/Laws.ts`, 187 laws). It answers the user's 2026-12-27 asks:

> "I want graphs, visuals things you would see in normal physics for these visualizations alongside the simulation that was used
> to test the things. I dont feel like youve properly explored yet what kind of visualizations would be useful for demonstrating
> each effect. Also make sure that each test is actually an accurate test or not as they are being executed."

> "The visualization actually needs to make sense with what the measurement is for. [...] part of it must also be explaining
> what each law/measurement actually is/does visually showing its effect. It needs to be useful!"

For the laws, physics graphs are wanted beside the run (spec/answers.md, 2026-12-27). That overrides the old "pictures, not graphs"
rule there. The world panel keeps the house style: navy, blue/green glow, white rings, minimal, one effect, no text on the world.
Nothing here was run. It is a design for the integration agent to build from. The law-by-law entries follow the order of
`Laws.ts` within each area.

Contents:
1. The frame every law shares (layout, marks, colours, linking)
2. The reusable graph types (12 components)
3. What the tests must record (the recordings the graphs need)
4. The five tests that run today, read against their graphs (accuracy)
5. Laws by area (gravity 32, electromagnetism 22, quantum 33, relativity 12, conservation 9, thermodynamics 9, matter 16, atoms 16,
   chemistry 8, nuclear 11, particles 15, consistency 4)
6. Build order, and the ten laws to build first

---

## 1. The frame every law shares

**Three panels, one law.**
- **Left (or top on narrow screens): the physics view.** The graph a physicist would draw, with standard axes, units in the rules' own
  units (steps, ticks, ray speed c = 1 step a tick) and, where it helps, a second axis in SI for the observed value. Physics' curve
  is a soft white ghost line (2 px, 40% white, blurred halo). Its observed band (the experimental bound) is a pale fill. Reference
  lines (a slope, a bound) are thin dashed white.
- **Middle: the simulation.** The law's own test world, the same run the verdict rests on, in the world stage as it is now
  (`interface/View.ts`, the session's Looks). What is measured is drawn on the world: shells, planes, probe dots, tracks, detector
  slots. It is never decoration: each mark is one point in the graph.
- **Over the simulation: the explanation layer.** The ghost of what the law says, in the same marks the measurement uses (as
  `equal-flux` already does: ghost rings of one width, live rings as wide as what crossed). Ghost = blurred white at ~15%. Live =
  green (outward, positive, toward) or blue (inward, negative, away) with a thin white line. Where a check failed, the live mark is
  dashed blue `#6d8cff`, as the shells are today.

**The marks in every graph.**
- The selected theory's points: white filled dots with 1σ error bars (over seeds, or over windows where the run is deterministic:
  see memory g-theory-deterministic-across-seeds - under G seeds give no spread, so the bar is the window-to-window spread, never a
  zero bar read as "exact").
- The other theories, where the law applies to them: faint hollow marks of the same shape family (G circle, XOR square, XOR+XOR
  diamond), so a click flips between them without a reload.
- A point whose checks failed: a hollow dashed blue ring, no error bar, with the failed check's word (`settled`, `far from the
  ends`, `against its twin`...) on hover. It is never joined to the line of good points.
- A fit to the theory's points (slope, exponent, ratio) as a thin green line, its value and interval in a small corner tag:
  "slope −1.93 ± .05", against "−2" for the law.
- "Holds" is read where the points sit in the band; "fails" where they leave it. The verdict word is in the panel's header, not on
  the graph.

**Linking, both ways.**
- Hovering a graph point lights its mark in the world (the shell, the probe, the tick of the track, the detector slot) and dims the
  rest. Hovering a mark in the world lights its point.
- Where the x-axis is time, a vertical cursor in the graph is the world's tick. Scrubbing either moves both. The world replays from
  the run's recorded looks (never re-runs on hover).
- Where the x-axis is a swept setting (R, b, β, gap, angle), each point is its own small run. Clicking a point loads that run's
  world in the middle panel (the cached `measured/` entry); the others stay as thumbnails under the graph (a filmstrip).

**Which theories.** XOR is G with polarity, and XOR+XOR is XOR with charge, so every law asked of G is a question of all three. A
law's graph shows every theory that has what it needs (spec/answers.md: "laws apply to every theory that has what they need"). The
`of: ['G']` laws in `Laws.ts` (most of the new gravity, relativity and thermodynamics entries) should be widened to all three, and
the graph carries the three point sets.

**Laws with no reading yet** (no analogue, or not measurable): the physics view is still drawn in full with the observed data,
so the user sees what has to be met. The simulation panel shows the nearest world that exists, greyed, with the missing piece
named in the panel header (for example "needs: a phase on the rays"). The graph has no theory points, only a hatched band "not
posed", so it is plain at a glance which laws have no answer at all.

---

## 2. The reusable graph types

Twelve components. Every law below is one of them plus its specifics.

| # | Type | What it draws | Used for |
|---|---|---|---|
| **A** | **Log–log with slope line** | y against x on log axes; a dashed reference of the law's slope through the first good point; a fitted slope tag; optional second panel below of y·x^−k (the "compensated" plot: flat where the law holds) | inverse square, Coulomb, unscreened, tides, van der Waals, Casimir, radiation 1/R, Geiger–Nuttall |
| **B** | **Curve with a band** | y against a swept setting on linear axes; physics' curve as a ghost, its observed band; the theory's points with bars | rotation curves, deflection against 1/b, Doppler, dilation γ(β), momentum γmv, Malus, Snell, binding per nucleon |
| **C** | **Time trace with a band** | a quantity against ticks; the law's value as a band (± tolerance); the theory's trace, its spread over seeds as a shaded ribbon; event ticks as small ticks under the axis | conservation laws, vacuum steady, coasting x(t), decay law, Zeno |
| **D** | **Ladder** | energy levels as horizontal rungs (law's ghost rungs at −1/n² etc.) beside the theory's rungs; arrows between rungs for transitions; degeneracy as dots on a rung | hydrogen, lines, degeneracy, Lamb, fine and hyperfine, Zeeman, Stark |
| **E** | **Spectrum** | power or counts against frequency or wavelength; the law's curve (Planck, a line set, a Lorentzian); the theory's spectrum as a filled step histogram | blackbody, CMB, spectral lines, zero-point ω³, turbulence k^−5/3, sound branch |
| **F** | **Table heat-map** | the periodic table, the chart of nuclides (N against Z), or a matrix; each cell coloured by agreement (green match, blue miss, grey not posed); a small ladder or sawtooth beside it | exclusion, Madelung, exceptions, ionization, radii, magic numbers, valley, particle spectrum, selection rules |
| **G** | **Sawtooth against an index** | a property against Z (or A, or generation) with the law's points joined; peaks marked | ionization energies, radii, binding per nucleon, Moseley √ν |
| **H** | **Phase portrait / track plot** | trajectories in the plane (orbits, beam paths), ghost of the law's path, the theory's path, with markers each N ticks; precession arrows | Kepler, perihelion, bending, lensing, refraction, Lorentz force, coasting (x–y) |
| **I** | **Histogram against a distribution** | counts in bins with Poisson error bars; the law's distribution as a ghost curve; a χ² or KS tag | Maxwell–Boltzmann, Born, Brownian displacements, fluctuation theorem, Fermi–Dirac occupancy, decay times |
| **J** | **2D field map** | a slice of the world as a colour map (diverging green/blue round 0), contour lines of the law's ghost field over it, a residual map toggle (theory − law) | Gauss on a plane, field of a dipole, orbitals, frame dragging, magnetism round a wire, isotropy, shell theorem |
| **K** | **Dial / bar against bounds** | one number on a scale with the classical and quantum bounds (or 0 and the bound), the theory's value with its bar | Bell S, η of WEP, charge drift, no-signalling Δ, CPT, Sorkin κ, a₀ ratio |
| **L** | **Spacetime diagram (x–t)** | position against tick: the light cone (45°), ripple fronts, worldlines, the news front; the theory's fronts read off the run | nothing outruns light, waves at c, Shapiro (arrival ticks), source independence, Sagnac, velocity addition |

Shared pieces every type uses: the point mark with bars, the failed-check mark, the fit tag, the hover link to the world (section
1), the theory switch, and a "why this point" hover (the run's `says` and checks).

A thirteenth piece is not a graph: the **filmstrip** of swept runs under the graph (one thumbnail a point), used by every type
whose x is a swept setting.

---

## 3. What the tests must record

Today `measure()` gives: `rows` (lit, polarity, charge, folds, folded, space, every `every` ticks); `shells` (r, out, points,
averaged from `from`); `windows` (the shells' flux per window); `track` (each body's place and pull, every `every` ticks); `bodies`
(end state). The graphs need more. Each new recording is named once here and referred to by its tag below.

| Tag | Recording | Shape | Exists? |
|---|---|---|---|
| **rows** | per-tick sums (lit, Σpolarity, Σcharge, folds, space) | series | yes |
| **shells** | flux through whole shells round a point, per window | r → value | yes |
| **track** | each body's place and pull, each look | per look, per body | yes |
| **sweep** | the same test at several values of one setting (R, b, β, gap, angle, Z), one verdict point each, cached per point | setting → (value, bar, checks) | **no**: the runner runs one world a law |
| **pull@R** | the settled pull on a held test body at a list of separations (each its own run against its twin), with the window spread | R → F ± σ | **no** (needs `sweep`; the track gives one R) |
| **probe** | a local series at chosen points: lit, Σpolarity, event count (creations, folds, turns) per tick | point → series | **no** |
| **clicks** | arrival events at detector slots (a plane or a set of ways): tick, slot, heading, tag | event list | **no** |
| **train** | a tagged ray set's centroid, spread and heading each tick (the l1.mjs train) | per tick | **no** (in research scripts only) |
| **slice** | a 2D plane through the world: a quantity per point, at a tick or averaged over a window | grid | **no** |
| **headings** | a histogram of headings (or speeds) of rays or bodies in a region | bins | **no** |
| **modes** | the vacuum's power per wave number, S(k) and S(k, ω), from a box's rows over a window | k (× ω) → power | **no** |
| **events** | counts of each rule's firing per tick (folds, creations, annihilations, pair makes, trades, turns) | series per rule | **no** |
| **rungs** | a closed-space nucleus's rung readings (the hydrogen/elements harness) | level → value | **no** (research harness) |

`sweep` is the one most graphs need. Nearly every physics graph is "a quantity against a setting", and one world gives one point.
The runner should take a test's `sweep: { key, values }`, run each value as its own cached world, and give the graph the list.
`clicks` is second: interference, HBT, Bell, Shapiro, Doppler and light speed all read arrivals.

---

## 4. The five tests that run today, read against their graphs

The user asked that each test be checked for whether it actually tests its law. Drawing each as its physics graph shows where it
does not.

1. **`flux(true)` for `gravity.inverse-square`.** It reads the flux of what a body sends through whole shells, against a twin.
   That is Gauss's law on the field, the same quantity as `gravity.gauss` on another level. It is not the force on a second body
   against R, which is what "F = G m₁m₂/r²" and the catalogue's "Rules" line ask for ("the pull (momentum + push) on a held dim test
   body"). A constant flux gives 1/R² only if the field is radial and the force is proportional to it; both are what is in question.
   **Fix:** give inverse-square its own test, `pull@R` at R = 4, 6, 8, 11, 14, 18 (a decade-ish) against twins, graph A. Keep
   `flux(true)` as `gravity.gauss` on the field (a second level beside the rays).
   Also: `overlay.expect` is `f[0]`, the nearest kept shell. The ghost then makes the first shell "right" by construction, and the
   others are read against it. Use the mean of the shells (or a fitted constant) for the ghost, with the deviation against it.
   And the verdict is "max deviation < 10%" with no error bar: on the field (deterministic) the bar must be the two windows' spread,
   which the test already has (`plateau`). Draw it.
2. **`flux(false)` for `gravity.gauss`.** On the rays with one seed (`ask.seeds` unset). Rays are noisy: one seed gives no bar, and
   "within 10%" may be noise. **Fix:** seeds ≥ 3, the bar from them; graph A's compensated panel (flux · 1, flat).
3. **`kept('charge')` / `kept('polarity')`.** Σ over lit ways is checked every 2 ticks for 60 ticks, to 10⁻⁶. The test passes
   trivially if nothing is made or taken (no pair events), and the graph would show a flat line either way. **Fix:** record
   `events` (pairs made and annihilated per tick) and Σ+ and Σ− separately. The graph C then shows Σ+ and Σ− each moving and Σ flat
   between them: the conservation is seen to be non-trivial. Add a check `active`: at least N pair events in the run.
4. **`vacuum` for `matter.vacuum`.** It checks that the lit fraction at the last tick agrees over three seeds to 1%. The law says
   "the same everywhere and always". That is stationarity in time (a plateau, which `needs` asks of the world's checks) and
   homogeneity in space, which is not read. **Fix:** record `slice` (or per-octant lit) over the last window; add graph I: the
   distribution of local lit over cells against the binomial spread of a homogeneous field. Draw lit(t) per seed (graph C) with the
   plateau band.
5. **`aberration` for `gravity.aberration`** and **`coasting` for `gravity.first-law`.** Both are sound tests of their law, with
   two cautions for the graph. Aberration reads a lag of ~0.6–0.8 steps (v = .1, R 6–8) on a lattice with points .5 apart: the
   per-look scatter is the bar and must be drawn, or a "holds" may be lattice noise. Coasting fits speeds to a staircase track (a
   body hops a place at a time); draw the staircase, not a smoothed line, so the fit is seen for what it is, and state the hand mass
   (2000) on the graph.

Laws whose `known` states come from research only (most of the list) have no test. Their graphs show the research value as a single
grey point marked "research, not run here", so it is not mistaken for a measurement on this engine.

---

## 5. Laws by area

Each entry: **Graph** (type and specifics), **World** (what runs and what is drawn on it), **Ghost** (the law drawn on the world, and
the link between panels), **Needs** (what the test must record; whether it does), **Fails as** (what failure looks like in the
graph), **First** (the minimal version to build first). The header gives the id, priority and the theories asked.

### 5.1 Gravity (32)

#### gravity.inverse-square · p1 · G, XOR, XOR+XOR · test `flux(true)` (see §4: tests Gauss, not the force)
- **Graph (A):** log F against log R, R = 4 to 18 steps, the dashed slope −2 through the mean; below it, F·R² against R (flat where
  Newton holds) with a ±5% band. Kapner/Lee torsion-balance Yukawa bound as a shaded exclusion corner (α against λ) is a second tab
  for the curious, not the default.
- **World:** a held dim source and a held dim test body on one axis; the filmstrip holds the six separations. On the world: the
  pull's arrow on the test body (green, toward), and the twin's arrow subtracted.
- **Ghost:** a faint 1/R² arrow at each separation (the length the law gives, scaled to the first); the live arrow is drawn over it.
  Equal tips = Newton. Hover a point → its separation's world; hover the arrow → its point.
- **Needs:** `pull@R` at ≥ 5 separations over ~a factor of 4 in R, each settled (read-pulls-settled: from tick 140 at R 20), window
  spread as the bar. **Recorded:** no (shells' flux only).
- **Fails as:** points bending below the slope past R ~6 (the EVEN24 2.3–2.5 slope); the compensated panel tilting down; dashed
  points where the box's edge is near.
- **First:** graph A from the existing flux shells (flux against R, slope 0 reference) relabelled honestly as "Gauss on the field",
  then the `pull@R` sweep.

#### gravity.gauss · p1 · all · test `flux(false)`
- **Graph (A, compensated):** flux through each whole shell against R, linear y, log x; the law is a flat line at the mean; a ±10%
  band. A second small plot: the same flux through a cube and a sphere of the same R (any closed surface).
- **World:** the body at the centre, whole shells as white rings (exists), each ring's glow its flux.
- **Ghost:** rings of one width (exists, `equal-flux`). Hover a ring ↔ its point.
- **Needs:** `shells` + `windows` (yes); seeds ≥ 3 for a bar on the rays (no: one seed); flux through a non-spherical surface (no).
- **Fails as:** points falling with R (leaks: what is sent is lost on the way) or rising (the vacuum adds); the ring widths taper.
- **First:** the existing rings, plus graph A beside them with the shells' flux and the windows as bars.

#### gravity.wep · p1 · all
- **Graph (K + C):** a dial of η = 2|a₁ − a₂|/(a₁ + a₂) on a log scale from 1 to 10⁻¹⁵ with MICROSCOPE's bound marked; under it
  a time trace of the two bodies' fall x(t) (two curves, one ghost parabola).
- **World:** a held source; two free test bodies side by side at the same R, one dim (b .01, 1 point), one bright or larger or
  charged (b .05, 19 points, XOR+XOR charge); both tracked.
- **Ghost:** one shared ghost body falling on the parabola ½gt²; both live bodies drawn over it; a white bar between them that grows
  if they part. Scrub the tick in the trace ↔ the world.
- **Needs:** `track` of both bodies, every 5 ticks; their twin (no source) to remove self-push; a sweep over the second body's
  brightness (b .01–.3) for a η(b) plot. **Recorded:** track yes, the test no.
- **Fails as:** the two traces splitting; the dial far above the bound (η ~ 1 as written); η growing with b (bright bodies are black
  hole-like: ordinary bodies are dim, so read the dim end).
- **First:** the two-trace plot (graph C) and the bar between the bodies on the world.

#### gravity.bending · p1 · all (G fails, XOR+XOR partial)
- **Graph (B):** deflection angle α against 1/b (impact parameter b = 4–16): Newton's line α = 2GM/(bc²), GR's 4GM/(bc²) (twice),
  and 0; the theory's points with bars; a negative α (away) drawn below 0 in blue. A small inset: the photon's path y(x), bent and
  straight.
- **World:** a held source; a tagged light train (packets) sent along x at height b; its twin without the source. On the world: the
  train's centroid path (a white trail), the twin's straight path (dashed), the angle between their exits as a small arc.
- **Ghost:** the GR path (faint white curve) and Newton's half (fainter); the live trail over them. Hover a point ↔ its b's run.
- **Needs:** `train` (centroid, heading each tick) at ≥ 4 impact parameters, against twins; `sweep` over b. **Recorded:** no
  (l1.mjs in research).
- **Fails as:** points on the wrong side of 0 (G: bends away, α ∝ 1/b with the wrong sign: on a straight line through 0 but
  blue); points on Newton's line (γ = 0) not GR's.
- **First:** one b: the trail and the ghost paths on the world, and the single (1/b, α) point on the graph with its three lines.

#### gravity.shapiro · p1 · all (G fails)
- **Graph (B):** extra delay Δt against closest approach b, on a log b axis: the law Δt = (1 + γ) GM/c³ · ln(4 r₁r₂/b²) is a
  falling straight line in ln b; zero line; the theory's Δt with bars (an advance plots below zero, blue).
- **World:** an emitter and a receiver on opposite sides of a held source; two pulses sent together, one past the source at b, one
  far from it (the A−B against C−D of l2b.mjs). On the world: each pulse front as a moving ring segment, the receiver's two arrival
  ticks as flashes.
- **Ghost:** a ghost front delayed by GR's amount; the live front over it. A small x–t inset (graph L) of both pulses' fronts, the
  gap between them at the receiver being the point.
- **Needs:** `clicks` at the receiver (arrival tick of each pulse's front, as packets), `sweep` over b (≥ 4 values over a factor 4).
  **Recorded:** no.
- **Fails as:** points below zero (advance); no slope in ln b.
- **First:** the x–t inset with two fronts and the gap, one b.

#### gravity.perihelion · p3 · all (not measurable: no orbit)
- **Graph (H):** the orbit traced over several turns in the plane, each perihelion a dot, the line from the centre to it rotating;
  beside it the perihelion angle against orbit number (a straight line of slope Δφ = 6πGM/(c²a(1 − e²))). Mercury's 43″/century as
  a labelled data point on a second scale.
- **World:** a held source and a free body launched tangentially (preset `solar.inner`); its trail, the perihelion dots in white,
  the ellipse's major axis drawn each turn.
- **Ghost:** a ghost ellipse turning by GR's Δφ each orbit; the live orbit over it.
- **Needs:** `track` every tick over ≥ 5 orbits. **Recorded:** no orbit exists (a dim body is kicked off).
- **Fails as:** no closed orbit at all (the graph shows the escaping or plunging track and "no orbit"); a precession of the wrong
  sign or size.
- **First:** graph H of whatever the track does, with the Kepler ghost ellipse, so "no orbit" is seen.

#### gravity.redshift · p1 · all (G fails)
- **Graph (B):** Δf/f against Φ/c² (the potential difference between two clocks): the law is the line of slope 1 through 0; Pound–
  Rebka and Gravity Probe A as labelled points; the theory's clocks at R 8, 12, 16 against far.
- **World:** a held source, and identical clocks (a broken nucleus, or a body's internal update rate) at R 8, 12, 16 and far. Each
  clock pulses (a white ring flash a beat) at its measured rate.
- **Ghost:** ghost flashes at GR's rate beside each clock; the near clock's ghost falls behind the far one's. Scrub ticks: flashes
  replay, so the beat difference is seen, not only read.
- **Needs:** `probe` at each clock: the internal update count per tick (internal-moves count per the user's clock reading: memory
  clock-is-internal-update), over a long window; `sweep` over R. **Recorded:** no.
- **Fails as:** points on 0 (no shift), or scattered with no trend (1–7% with no order: the bombarded nucleus).
- **First:** two clocks (near, far), their flash rates and a single point on the graph.

#### gravity.flat-curves · p1 · all (G fails)
- **Graph (B):** v(r) against r, as in SPARC: Kepler's falling √(GM/r) ghost, the flat v_f = (GMa₀)^¼ ghost line, the theory's
  points from the pull at each radius (v = √(r·g)); a SPARC galaxy's measured curve (e.g. NGC 3198) in a second tab.
- **World:** a disc or ball of held dim points (preset `galaxy.curves`) and dim held test bodies at r = 4–24; each test body as a
  dot circling at its speed v (the dots go round: inner fast, outer slow under Kepler, all alike under flat curves).
- **Ghost:** ghost dots going round at the flat speed beside the live dots; the falling-behind of the outer live dots is the effect.
- **Needs:** `pull@R` round an extended source at ≥ 6 radii out to ~3× the source, settled. **Recorded:** no.
- **Fails as:** the points on the Kepler line (Newton only, as G gives); a root only with the typed factor (mark such runs "typed").
- **First:** the graph with the two ghost lines and pull@R points from the inverse-square sweep reused (a point source is the
  simplest galaxy).

#### gravity.waves · p2 · all (G fails)
- **Graph (L):** the x–t diagram from a swung source: the light cone, and the theory's ripple front (where the pull at each shell
  first changes); its slope is the speed of gravity. A side tag: c_g/c with GW170817's 10⁻¹⁵ bound.
- **World:** a bright source swung back and forth; shells round it; each shell flashes when its pull changes sign.
- **Ghost:** a white ring expanding one step a tick (the c front); the live flashes should ride it.
- **Needs:** `probe` of the pull on held test points at shells, every tick; the swing's phase. **Recorded:** no.
- **Fails as:** flashes arriving all at once (diffuse spreading, no front), or a front whose slope is not 1.
- **First:** graph L with the c line and the probe arrival ticks at 4 radii.

#### gravity.cosmology · p1 · all (G fails)
- **Graph (B):** the scale factor a(t) against t with ghost curves for decelerating (matter, a ∝ t^⅔), coasting (∝ t) and
  accelerating (ΛCDM); a second panel of the deceleration q(t), with q₀ ≈ −0.55 observed.
- **World:** preset `space.expansion`: space growing from one point; the world's extent as a white ring each N ticks.
- **Ghost:** rings at the ΛCDM radii; the live rings spaced over them (accelerating: gaps growing).
- **Needs:** `rows.space` (points of space) per tick (yes, `space`) and the world's radius (no).
- **Fails as:** a(t) bending below the coasting line (decelerating).
- **First:** a(t) from `rows.space` (a ∝ space^⅓) with the three ghosts.

#### gravity.superposition · p1 · all (G holds)
- **Graph (B):** the pull of a configuration against the sum of single-source pulls, a scatter with the 1:1 diagonal; points for a
  line, a sheet and a shell at several test places.
- **World:** a line (or sheet) of held dim points and a test probe; the measured pull arrow, and the summed single-source arrows
  laid head to tail beside it.
- **Ghost:** the head-to-tail sum in white; the measured arrow over it.
- **Needs:** pull at test places for the full configuration and for each single source (one run a source), against twins.
  **Recorded:** no.
- **Fails as:** scatter off the diagonal, systematically low for many sources (screening).
- **First:** two sources, one probe: three arrows.

#### gravity.no-shielding · p1 · all (G fails)
- **Graph (K + B):** the pull on a test body with a screen body on the line, as a fraction of without; the law is 1 (Majorana's
  bound as a band); against the screen's brightness.
- **World:** source, screen body between, test body; the pull arrow with and without (two overlapping arrows, the "without" ghost).
- **Ghost:** the unshielded arrow length; a dark wedge behind the screen shows where pull is lost if it is.
- **Needs:** pull on the test body with and without the screen (and twins); sweep over screen brightness. **Recorded:** no.
- **Fails as:** the fraction below 1 and falling with screen brightness.
- **First:** the two arrows and one bar.

#### gravity.shell-theorem · p2 · all (G holds)
- **Graph (B):** the pull against r through a shell of radius 12: zero inside, GM/r² outside, a step at 12; points at r = 0, 3, 6,
  9, 14, 18.
- **World:** the shell of held dim points as a white ring; test probes along a radius, each with its arrow (none inside).
- **Ghost:** the step curve; inside, ghost arrows of length 0 (small white dots).
- **Needs:** `pull@R` inside and outside a shell source. **Recorded:** no.
- **Fails as:** arrows inside (non-zero interior pull), or outside arrows off 1/r².
- **First:** the probes and arrows on the world, graph B with the step.

#### gravity.horizon · p3 · all (unknown)
- **Graph (B):** escape fraction of rays sent outward from radius r against r/r_s, the law a step at r = r_s (0 inside, 1 far);
  the theory's fraction against r for bright bodies b → 1.
- **World:** a bright body; rays released at shells round it, each coloured by whether it gets out (green) or not (blue).
- **Ghost:** a dashed ring at r_s.
- **Needs:** `train` from released ray sets at several r; escape counts. **Recorded:** no.
- **Fails as:** no step (everything escapes), or a step not tied to the body's brightness.
- **First:** escape fraction at 4 radii round one bright body.

#### gravity.masses · p1 · all (asked of G)
- **Graph (B):** three masses of one standard body against its brightness: inertial (from momentum against velocity), passive (its
  fall in a pull), active (the pull it makes on a probe). The law: three lines on one.
- **World:** three small worlds in the filmstrip, one per mass: pushed, falling, pulling. The body drawn alike in each.
- **Ghost:** one line (equal masses) through the first point.
- **Needs:** the three readings per brightness (b .05, 1 point; 19 points; per critic-round11 B4). **Recorded:** no.
- **Fails as:** three diverging lines.
- **First:** the three numbers at one brightness as three bars.

#### gravity.strong-equivalence · p2 · all (asked of G)
- **Graph (K):** Nordtvedt η_N, the fall of a bright (compact) body against a dim one of the same passive mass; lunar ranging and
  the triple pulsar bounds as bands.
- **World:** as WEP, with a compact bright body and a dim one.
- **Ghost:** one parabola.
- **Needs:** two tracks, the masses matched. **Recorded:** no.
- **Fails as:** the bright one falling differently in proportion to its self-pull.
- **First:** reuse the WEP graph with the bright/dim pair.

#### gravity.kepler · p3 · all (not measurable)
- **Graph (H + A):** the orbit in the plane with equal-area wedges shaded every N ticks (all the same area); log T against log a
  for several orbits, slope 3/2.
- **World:** a free body round a held source, its trail; the swept wedges in green.
- **Ghost:** the ellipse and its equal-area wedges.
- **Needs:** `track` every tick, several orbits and launch radii. **Recorded:** no orbit exists.
- **Fails as:** no closed orbit; wedges unequal (the pull is not central).
- **First:** the trail with wedges for whatever the track does.

#### gravity.aberration · p1 · all (asked of G) · test `aberration`
- **Graph (C):** along the source's line, against tick: the source's present place (white line), its retarded place (dashed),
  and where each test body's pull points (dots with the look-to-look scatter as the bar). A band round the present place of ±¼ of
  the lag is "holds". A second tag: the share (0 present, 1 retarded).
- **World:** the moving source S along x, the held bodies A (along y) and B (along z); from each test body a thin line along its
  pull, followed to the source's line; a white dot at S's present place, a hollow ring at its retarded place.
- **Ghost:** the pull lines aimed at the present place (Laplace/GR); the live pull lines over them. Hover a look ↔ its tick.
- **Needs:** `track` with pulls (yes, `aim` overlay exists).
- **Fails as:** the dots on the retarded line (share ~1): orbits grow.
- **First:** graph C from the `aim` overlay as it is; the lines on the world.

#### gravity.tides · p2 · all (asked of G)
- **Graph (A):** the tidal stretch (pull at the near point − at the far point) against R, slope −3, against the 2GMr/R³ ghost.
- **World:** a held source and a held extended dim body (a line of points along the radius); each point's pull arrow, the spread
  of the arrows (near longer) drawn as a stretched ghost ellipse.
- **Ghost:** the stretched ellipse the law gives.
- **Needs:** the pull per point of the extended body (per-point pull, not the body's total) at ≥ 4 R. **Recorded:** no.
- **Fails as:** slope −2 (no tide beyond the pull's own gradient error) or noise.
- **First:** one R: the arrows along the body.

#### gravity.lensing · p3 · all (G fails)
- **Graph (H):** the paths of a field of parallel trains past a body, and where they cross behind it; a second plot: image
  positions against source offset (two images, the Einstein ring at zero offset).
- **World:** a body and a curtain of trains; each trail drawn; behind the body, where trails meet (a caustic) in green.
- **Ghost:** GR's paths and the ring radius θ_E.
- **Needs:** `train` × many impact parameters (the bending sweep reused). **Recorded:** no.
- **Fails as:** paths diverging behind the body (bending away: an anti-lens, as on G).
- **First:** build from the bending sweep: draw all trails at once.

#### gravity.frame-dragging · p3 · all (unknown)
- **Graph (J + B):** the induced heading round a rotating body as a 2D slice (arrows round it), and the drag rate against r, the
  law ∝ J/r³; GP-B's 37.2 ± 7.2 against 39.2 mas/yr as a tagged point.
- **World:** a rotating body (a ring of heading), heading arrows in the vacuum round it.
- **Ghost:** the 1/r³ swirl.
- **Needs:** `slice` of mean heading; a probe gyroscope (a carried ray set) precessing. **Recorded:** no.
- **Fails as:** no swirl, or one falling as 1/r (a viscous drag, not frame dragging).
- **First:** the swirl slice.

#### gravity.geodetic · p3 · all (not measurable)
- **Graph (B):** a gyroscope's heading angle against orbit number, the law's slope (de Sitter 6606 mas/yr for GP-B).
- **World:** an orbit and a carried ray set's heading drawn as a short arrow at each N ticks.
- **Ghost:** the arrows turning by the geodetic angle per orbit.
- **Needs:** an orbit; `train` heading of the carried set. **Recorded:** no orbit.
- **Fails as:** no orbit; arrows not turning.
- **First:** the physics graph alone ("needs an orbit").

#### gravity.wave-emission · p3 · all (not measurable)
- **Graph (C):** the cumulative periastron-time shift against year (the Hulse–Taylor parabola, data points against GR's curve);
  for the theory, an orbit's period against orbit number.
- **World:** a bound pair; its ripples at shells.
- **Ghost:** the parabola.
- **Needs:** bound pairs. **Recorded:** no.
- **Fails as:** no decay, or no orbit.
- **First:** the Hulse–Taylor plot with data, "needs an orbit".

#### gravity.birkhoff · p2 · all (unknown)
- **Graph (E + C):** the pull outside a pulsating shell against time, and its spectrum: the law is no power at the pulsation's ω
  outside the shell (only the static part).
- **World:** a shell whose brightness is b(1 + ε sin ωt); probes at r 18–30; each probe glows by its oscillating pull.
- **Ghost:** the probes steady.
- **Needs:** `probe` of the pull outside, every tick; ω. **Recorded:** no.
- **Fails as:** a peak at ω outside (monopole radiation).
- **First:** one probe's trace with its FFT.

#### gravity.hubble · p1 · all (asked of G)
- **Graph (B):** Hubble's diagram: recession speed of marked points against their distance, the line v = H₀d; H₀t₀ ≈ 0.95 tag.
- **World:** a growing world with marked points (white dots) and lines from a chosen one to others, each line's growth rate as its
  glow.
- **Ghost:** the dots spread as a uniform stretch (all lines grow by one factor).
- **Needs:** the positions of marked points over time in a growing world (a `track` of marked points of space). **Recorded:** no.
- **Fails as:** a curve, not a line (non-uniform growth: growth at the edge only).
- **First:** 10 marked points and the diagram.

#### gravity.cmb · p3 · all (G fails)
- **Graph (E):** the vacuum's spectrum per mode against a Planck curve at its fitted T; COBE FIRAS points as a reference tab.
- **World:** the settled vacuum.
- **Ghost:** none on the world (a spectrum has no place); the world shows the vacuum churn, with a k-mode overlay when hovering a bin
  (a faint plane wave of that k).
- **Needs:** `modes`. **Recorded:** no.
- **Fails as:** the spectrum flat or not Planck-shaped.
- **First:** with `quantum.blackbody` (same graph).

#### gravity.bbn · p3 · all (no analogue)
- **Graph (B):** primordial abundances (⁴He, D, ³He, ⁷Li) against the baryon-to-photon ratio η, with the observed boxes (the
  Schramm plot).
- **World:** none yet (greyed `space.expansion`).
- **Ghost:** none. **Needs:** nuclei and an early hot phase. **Recorded:** no.
- **Fails as:** "not posed".
- **First:** the Schramm plot with data.

#### gravity.structure · p3 · all (unknown)
- **Graph (E):** the two-point correlation ξ(r) or power P(k), with the BAO bump at ~150 Mpc.
- **World:** a large growing world with bodies; a density slice.
- **Ghost:** none on the world. **Needs:** a big world, `slice` of density. **Recorded:** no.
- **Fails as:** no bump; P(k) a power law only.
- **First:** P(k) of a density slice.

#### gravity.rar · p2 · all (asked of G, fails)
- **Graph (A):** g_obs against g_bar on log–log axes: the 1:1 line (Newton), the RAR curve g_bar/(1 − e^−√(g_bar/a₀)) bending
  off it below a₀, the SPARC scatter (2693 points as a faint cloud); the theory's points from all its sources and radii.
- **World:** the flat-curves world; a hovered point lights the test body (source, radius) it came from.
- **Ghost:** none beyond the flat-curves ghost.
- **Needs:** `pull@R` for ≥ 3 source masses (the same sweep, crossed with mass). **Recorded:** no.
- **Fails as:** all points on 1:1 (Newton only).
- **First:** reuse the flat-curves sweep: plot it as g_obs vs g_bar.

#### gravity.a0-cosmic · p3 · all (unknown)
- **Graph (K):** a₀/(cH₀) on a scale, with 1/2π marked.
- **World:** none of its own (the flat-curves and cosmology worlds side by side).
- **Ghost:** none. **Needs:** a₀ from the rules and the expansion rate. **Recorded:** no.
- **Fails as:** no a₀ to divide.
- **First:** the dial with the 1/2π mark and "no a₀".

#### gravity.solar-a0 · p2 · all (fails)
- **Graph (A):** the fractional pull residual beyond Newton against g/a₀ (log), with the Saturn bound as an excluded band at
  g/a₀ ~ 10⁴–10⁶.
- **World:** a source with test bodies at high g (close).
- **Ghost:** the Newton level (zero residual).
- **Needs:** `pull@R` at high g, in any reading that gives flat curves. **Recorded:** no.
- **Fails as:** a residual above the band (the hand-coded ν gives Saturn 6.9″/cy).
- **First:** residual against g from the same sweep.

#### gravity.bullet-cluster · p3 · all (not measurable)
- **Graph (J):** a lensing-mass contour map over a gas map of two colliding crowds, the two peaks offset.
- **World:** two crowds of bodies passing through each other; their pull centres (white crosses) and body centres (green dots).
- **Ghost:** the offset Clowe et al. observed. **Needs:** crowds, a pull map (`slice` of pull). **Recorded:** no.
- **Fails as:** pull centre on the gas, or "not posed".
- **First:** the observed map as the physics view.

### 5.2 Electromagnetism (22)

#### em.coulomb · p1 · XOR, XOR+XOR (partial)
- **Graph (A):** log |F_odd| against log R for the odd part of the push, (like − unlike)/2, slope −2 dashed; the compensated
  F·R² below; a photon-mass Yukawa ghost e^(−R/λ)/R² for a few λ (the curve a screened force would follow).
- **World:** two charged held bodies at a separation; two small worlds in the filmstrip, like and unlike, each with its push arrow.
  The odd part as a third arrow (white), the difference of the two.
- **Ghost:** the 1/R² arrow length at each separation.
- **Needs:** `pull@R` for like and unlike pairs (two runs a separation) and twins; ≥ 5 R. **Recorded:** no.
- **Fails as:** a fall steeper than −2 at large R (screening), or the polarity's 1/r (slope −1, as XOR's field gives): that is the
  potential's slope, so the graph must say which is plotted.
- **First:** the like/unlike arrows at three separations, and graph A.

#### em.signs · p1 · XOR, XOR+XOR (fails)
- **Graph (B):** the sign-resolved force against R: like pairs above 0 (repel, green), unlike below 0 (attract, blue), the ghost
  ±k/R²; the theory's two series.
- **World:** presets `xor.opposite` then `xor.alike` side by side, not one after the other; each pair's drift arrows.
- **Ghost:** arrows together for unlike, apart for like.
- **Needs:** the push on each body of a like and an unlike pair (track with pulls) at ≥ 3 R. **Recorded:** no.
- **Fails as:** both series on the same side of 0 (like and unlike both attract).
- **First:** the two worlds side by side with their arrows and one bar each.

#### em.charge · p1 · XOR+XOR · test `kept('charge')`
- **Graph (C):** Σcharge against tick in a band of ±10⁻⁶ of its start; under it Σ+ and Σ− separately (each moving), and the pair
  events per tick as ticks on the axis (see §4: conservation is only seen to be non-trivial when the parts move).
- **World:** the charged rays meeting and parting; each pair made flashes green, each annihilation blue.
- **Ghost:** the `sum-ring` (exists): a whole ring; the live ring over it.
- **Needs:** `rows.charge` (yes); Σ+ and Σ− apart, `events` (no).
- **Fails as:** the Σ trace leaving its band at a tick, with the event that did it marked; hover that tick → the world at that
  tick with the offending meeting ringed.
- **First:** graph C from `rows` (exists), with the steady ring.

#### em.polarity · p1 · XOR, XOR+XOR · test `kept('polarity')`
- As `em.charge` with polarity. **Graph (C)**, **World** pairs made and annihilated, **Ghost** `sum-ring`. **Needs:** Σ+ and Σ−
  apart, pair `events` (no). **Fails as:** drift at a dark landing. **First:** the trace from `rows.polarity`.

#### em.light · p1 · all (G fails)
- **Graph (L + E):** an x–t diagram of a pulse from a source: the light line, and the theory's front; beside it the vacuum's
  response ω(k): Maxwell's ω = ck (a line), against the theory's (a damped mode as Im ω < 0, drawn as a shaded width).
- **World:** a source sending one pulse (a packet train); the front as a white ring segment; behind it, what is left (a smear if
  damped).
- **Ghost:** a crisp ring expanding one step a tick.
- **Needs:** `train` of the pulse's front each tick; `modes` for ω(k). **Recorded:** no.
- **Fails as:** the front's peak falling and smearing with distance (diffusion): the x–t front a curve x ∝ √t instead of the line.
- **First:** the x–t front.

#### em.magnetism · p2 · XOR+XOR (unknown)
- **Graph (B):** the force per length between two wires against their separation d: parallel currents attract, antiparallel repel,
  both ∝ 1/d; static (no current) as a third series at ~0.
- **World:** preset `xor.wires`: two lines of charged sources with emission biased along +x; arrows of the force on each wire;
  the field circles round each wire (ghost).
- **Ghost:** circles of B round each wire, falling as 1/d.
- **Needs:** push on each wire for parallel, antiparallel and static, at ≥ 3 d. **Recorded:** no.
- **Fails as:** parallel and antiparallel alike (no magnetism, only the static part).
- **First:** three worlds and three bars at one d.

#### em.quantized · p1 · XOR+XOR (unknown)
- **Graph (I):** a histogram of total charge of bodies (or closed regions) found in a run, against integers: spikes at whole
  numbers only.
- **World:** a charged world; each body labelled by a ring with as many ticks as its charge.
- **Ghost:** integer ticks.
- **Needs:** the charge of each body (sum over its ways). **Recorded:** no.
- **Fails as:** mass between integers (charge spread over the vacuum).
- **First:** the histogram.

#### em.radiation-pressure · p2 · all
- **Graph (B):** the momentum a free body gains against the heading delivered by the beam it absorbs (or reflects); the law is
  the line of slope 1 (absorb), 2 (reflect).
- **World:** a beam (trains) landing on a free dim body; the body's track; the beam's heading count in a counter bar.
- **Ghost:** the body's expected track (p = E/c).
- **Needs:** `train` (beam heading delivered) and `track` of the body. **Recorded:** no.
- **Fails as:** slope 0 (nothing pushes) or the body moving toward the beam.
- **First:** one beam, one body: the track against the ghost track.

#### em.refraction · p2 · all (unknown)
- **Graph (B):** sin θ₂ against sin θ₁ for a train entering a slab at several angles; Snell's law is a line of slope n₁/n₂; also
  the measured speed inside as n.
- **World:** a slab of held dim bodies (pale band), a train entering at an angle: its trail bending at the face; the normal drawn
  dashed.
- **Ghost:** the Snell path for the slab's n (from its measured speed); the live trail over it.
- **Needs:** `train` heading before and after; speed inside; sweep over θ₁. **Recorded:** no.
- **Fails as:** no bend; or a bend not on a line (heading scatter); a speed and a bend that give different n.
- **First:** one angle: trail and ghost.

#### em.energy-frequency · p2 · all (G partial)
- **Graph (B):** a packet train's energy (what it delivers to a body) against its frequency (the inverse of packet spacing), the
  law a line through 0.
- **World:** trains of three spacings delivering to a body.
- **Ghost:** the bars of E ∝ ν.
- **Needs:** `train` spacing, delivered momentum or energy. **Recorded:** no.
- **Fails as:** E independent of ν (only the count matters).
- **First:** three trains, three bars.

#### em.unscreened · p1 · XOR, XOR+XOR (XOR holds)
- **Graph (A, compensated):** the polarity flux of a held sender through whole shells against R; flat is massless; Yukawa ghosts
  e^(−R/λ) for λ = 4, 8, 16 fanning down.
- **World:** the shell rings, as for Gauss, but polarity (green +, blue −).
- **Ghost:** `equal-flux` rings.
- **Needs:** `shells` of polarity (the shells give lit flux; a polarity shell flux is needed). **Recorded:** partly.
- **Fails as:** points following a Yukawa ghost (the ℓ ≈ 4–9 artefact of an open end: mark points near ends dashed).
- **First:** the Gauss component with polarity.

#### em.hierarchy · p1 · XOR, XOR+XOR (XOR fails)
- **Graph (K):** the ratio of the odd (electric) to the even (gravity) force between the same two bodies on a log scale up to
  10³⁶, the proton–proton value marked.
- **World:** a charged pair with two arrows: electric and gravity, drawn on one log-scaled length (a small arrow and a huge one).
- **Ghost:** the 10³⁶ ratio. **Needs:** both forces at the same R (from the Coulomb and inverse-square sweeps). **Recorded:** no.
- **Fails as:** a ratio near 1.
- **First:** the dial.

#### em.superposition · p1 · all (G partial)
- **Graph (B):** field of two sources against the sum of each alone, a scatter on the 1:1 diagonal over points of a slice;
  residual map (J) beside.
- **World:** two sources; a slice of their field; toggle "A + B" against "A then B summed".
- **Ghost:** the summed field's contours.
- **Needs:** `slice` for A, B and A+B. **Recorded:** no.
- **Fails as:** scatter off the diagonal where the fields overlap (nonlinearity, exclusion).
- **First:** the residual map.

#### em.lorentz-force · p2 · XOR+XOR (partial)
- **Graph (H):** a charged body's path in a steady field: a circle (gyration) of radius mv/qB; |v| along the path as a flat
  trace (no work).
- **World:** a moving charged set in a steady polarity field; its trail; the field shown as a pale wash.
- **Ghost:** the circle for its speed; opposite charge turning the other way (second ghost).
- **Needs:** `track` every tick and |Σh|. **Recorded:** no.
- **Fails as:** the speed changing (work done), or no turn, or both charges turning alike.
- **First:** the trail and ghost circle.

#### em.induction · p3 · XOR+XOR (not measurable)
- **Graph (C):** flux through a loop against time and the induced EMF against time (EMF = −dΦ/dt, an opposed trace).
- **World:** none (greyed `xor.magnet`). **Needs:** magnetism first. **Recorded:** no.
- **Fails as:** "not posed". **First:** the two-trace physics plot.

#### em.nondispersion · p1 · all (asked of G, fails)
- **Graph (B):** centroid speed of trains against their density (energy as packet spacing), the law a flat line at c; Fermi's
  bound on E_QG as a tag.
- **World:** three trains of different density launched together from one line; after N ticks they should be side by side.
- **Ghost:** one front line where all three should be.
- **Needs:** `train` for each density. **Recorded:** no.
- **Fails as:** dense trains ahead or behind; the fronts parting.
- **First:** the three fronts on the world, the three points.

#### em.radiation · p2 · XOR+XOR (unknown)
- **Graph (A):** the excess polarity flux at R from a driven charge against its acceleration a (slope 2: P ∝ a²), and the far
  field against R (slope −1).
- **World:** a driven, accelerated charged label; the shells, glowing more on the sides (sin²θ lobes).
- **Ghost:** the sin²θ doughnut over the rings.
- **Needs:** `shells` resolved by angle, sweep over a. **Recorded:** no.
- **Fails as:** no a² slope, or no angular pattern.
- **First:** the excess flux at one a against its twin at rest.

#### em.polarisation · p3 · XOR (not measurable)
- **Graph (B):** transmitted intensity against polariser angle, cos²θ (Malus).
- **World:** none (polarity is a scalar; no shear wave). **Needs:** a transverse mode. **Recorded:** no.
- **Fails as:** flat (no angle dependence). **First:** the physics plot, "not posed".

#### em.reflection · p2 · all (asked of G, unknown)
- **Graph (B):** reflected angle against incident angle (the diagonal) and the reflectance against angle with Fresnel's curves.
- **World:** a train meeting a dense slab or a closed-space wall; incoming and outgoing trails, the normal.
- **Ghost:** the mirror path.
- **Needs:** `train` before and after; sweep over angle. **Recorded:** no (the engine has no reflecting wall).
- **Fails as:** no reflected train, or diffuse scatter.
- **First:** one angle.

#### em.diffraction · p2 · all (asked of G, partial)
- **Graph (I):** intensity on a screen against angle: sinc² for one slit (ghost), the theory's histogram of arrivals.
- **World:** a beam through one slit; the screen as a line of detector slots glowing by counts.
- **Ghost:** the sinc² pattern painted faintly on the screen.
- **Needs:** `clicks` on a screen plane; slit width sweep. **Recorded:** no.
- **Fails as:** a single blurred lump, no side lobes (diffusion, not diffraction).
- **First:** the screen histogram against sinc².

#### em.aharonov-bohm · p3 · XOR+XOR (not measurable)
- **Graph (B):** fringe shift against enclosed flux, a sawtooth of period h/e.
- **World:** none (needs a phase). **Recorded:** no. **Fails as:** "not posed". **First:** physics plot only.

#### em.monopoles · p3 · XOR+XOR (not measurable)
- **Graph (K):** the monopole flux bound (MoEDAL, Parker bound) against mass.
- **World:** none. **Recorded:** no. **Fails as:** "not posed". **First:** physics plot only.

### 5.3 Quantum (33)

#### quantum.rydberg · p1 · XOR+XOR (fails: evenly spaced rungs)
- **Graph (D):** the energy-level ladder: law's rungs at −13.6/n² (in units of the ground rung, −1/n²), converging to 0; the
  theory's rungs beside them, with each rung's spread as its thickness. Under it, the line spectrum (E) of the Lyman and Balmer
  series as sticks; the theory's lines below the axis. A third small plot: E_n·n² against n (flat for Rydberg; the theory's evenly
  spaced rungs show as a rising line).
- **World:** the closed-space nucleus; as an electron's worth of − is taken, the nucleus's state shown as a ring whose radius is
  its rung; each step a flash.
- **Ghost:** ghost rings at the 1/n² rung radii, crowding outward; the live rings over them (evenly spaced = the failure, plain).
- **Needs:** `rungs` per state, n ≥ 4. **Recorded:** no (hyd harness).
- **Fails as:** live rungs evenly spaced (a sink, not a well): the E_n·n² plot rising.
- **First:** the ladder with ghost and research rungs (hyd/why.md §30).

#### quantum.orbitals · p1 · XOR+XOR (partial)
- **Graph (J):** for each (n, l, m), the angular density on a sphere (a Mollweide map) and the radial density r²R²(r) against r
  with the ghost's nodes; a small table of states with its fit (overlap with Y_lm) as a heat cell.
- **World:** preset `hydrogen.electron`: the cloud round the nucleus in the orbital look, strobed.
- **Ghost:** the Y_lm lobes as faint white contours over the cloud; radial-node spheres as dashed rings.
- **Needs:** `slice` (or a spherical map) of the cloud density averaged over a window, per state. **Recorded:** no.
- **Fails as:** low overlap cells; radial nodes missing far from the nucleus.
- **First:** one state: cloud + lobe contours + radial plot.

#### quantum.interference · p2 · all (G fails)
- **Graph (I):** arrivals on the screen against position: the two-slit pattern ghost cos²·sinc² with fringe spacing λL/d; the
  sum of the single-slit patterns (no interference) as a second ghost; the theory's histogram building one arrival at a time.
- **World:** a source, a wall with two slits, a screen of detector slots. Each arrival a dot that stays (as Tonomura's film).
- **Ghost:** the fringes painted faintly on the screen.
- **Needs:** `clicks` on the screen plane, one-slit, other-slit and two-slit runs. **Recorded:** no.
- **Fails as:** the histogram matching the single-slit sum, not the fringes.
- **First:** the screen histogram with both ghosts.

#### quantum.uncertainty · p1 · all
- **Graph (A or B):** σ_p against σ_x for packets of several initial widths: the law's hyperbola σ_xσ_p = ħ/2 bounding a region;
  points must lie above. Second: the spread rate dσ/dt against 1/σ₀ (a line).
- **World:** packets of three widths released; each widens; the width as two white bars at its edge; a heading fan (arrows) at its
  centre.
- **Ghost:** the hyperbola; on the world, the fan widths the law gives for each width.
- **Needs:** `train` width and `headings` spread of the packet. **Recorded:** no.
- **Fails as:** narrow packets not spreading faster (σ_p independent of σ_x).
- **First:** the σ_x–σ_p plot for three packets.

#### quantum.dispersion · p1 · all (G fails)
- **Graph (B):** ω(k) for the vacuum's response at small k: ghosts ω = ħk²/2m (Schrödinger, parabola) and ω = ck (line); the
  theory's ω points, with Im ω as error-bar-like shaded widths (damping). Log–log inset with slopes 2 and 1.
- **World:** a free packet spreading; its short components ahead (a coloured edge).
- **Ghost:** the packet width the law gives over time.
- **Needs:** `modes` S(k, ω). **Recorded:** no.
- **Fails as:** points with no real part (purely damped: diffusion ω = −iDk²), shown as a vertical wash rather than dots.
- **First:** S(k, ω) map with the two ghost curves over it.

#### quantum.bell · p2 · all (G fails on a lattice; across joins open)
- **Graph (B + K):** the CHSH correlation E(θ) against the setting difference θ: the quantum −cos θ ghost, the classical
  sawtooth (linear) ghost; the theory's points. Beside it a dial of S: 2 (classical bound), 2√2 (Tsirelson), 4 (algebraic).
- **World:** two mouths of one closed space (pair-made joins) far apart in the embedding; the two detectors with their settings as
  small dials; each click pair lights both detectors in one colour (agree green, disagree blue).
- **Ghost:** a faint line joining the mouths (the join), so "local means graph-local" is seen.
- **Needs:** `clicks` at both mouths with settings; ≥ 4 setting pairs. **Recorded:** no.
- **Fails as:** S ≤ 2 (the dial's needle inside the classical zone).
- **First:** the dial and E(θ) graph with research values.

#### quantum.no-signalling · p2 · all
- **Graph (K + C):** one mouth's click rate against the far setting (bars for each setting, all equal), and the difference Δ on
  a dial with 0 and its noise band.
- **World:** the Bell world; the far setting dial turning; the near detector's rate as a pulse.
- **Ghost:** the near rate steady.
- **Needs:** `clicks` marginals per far setting. **Recorded:** no.
- **Fails as:** the near bars differing beyond noise.
- **First:** bars per setting.

#### quantum.bunching · p1 · all (G fails: exclusion antibunches)
- **Graph (B):** g²(τ) against the delay τ in ticks: ghosts at 2 (thermal, falling to 1 over the coherence time), 1 (coherent),
  and the antibunched dip to 0; the theory's g² points with bars.
- **World:** a bright chaotic source and two detectors (two slots of one mode at a far point); each click a flash, coincidences
  (within τ) joined by a white arc.
- **Ghost:** arcs at the thermal rate.
- **Needs:** `clicks` at both slots with ticks; long runs (counts). **Recorded:** no.
- **Fails as:** g²(0) at or below 1.
- **First:** g²(τ) from a click list, with the three ghosts.

#### quantum.exclusion · p1 · XOR+XOR (partial: 88 of 108)
- **Graph (F):** the periodic table coloured by whether the theory's ground configuration matches (green), differs (blue), or is
  not reached (grey); the noble gases outlined. Beside it a shell-filling bar: electrons per shell 2, 8, 18, 32.
- **World:** the twin 600-cell filled in order; each level as a ring of seats filling two at a time.
- **Ghost:** empty seats in pairs.
- **Needs:** `rungs` and their filling order per Z. **Recorded:** no (elements harness).
- **Fails as:** blue cells; noble gases not closing a shell.
- **First:** the heat-mapped table from elements-report.md.

#### quantum.born · p2 · all (unknown)
- **Graph (K):** Sorkin's κ = I₃/I_max on a dial with 0 and the experimental 10⁻² band; a bar chart of the seven open-set
  intensities.
- **World:** three slits and a screen; the seven runs in the filmstrip.
- **Ghost:** κ = 0. **Needs:** `clicks` for the seven slit sets. **Recorded:** no.
- **Fails as:** κ far from 0. **First:** the bar chart and dial.

#### quantum.lines · p1 · XOR+XOR (partial)
- **Graph (D):** the ladder with arrows for each step down; each step's held time as the arrow's thickness.
- **World:** the nucleus stepping down one rung an electron; each step's flash; the rung holding (steady ring) between steps.
- **Ghost:** the ladder's rungs.
- **Needs:** `rungs` over time (the rung as a time trace). **Recorded:** no.
- **Fails as:** a continuous slide, not steps.
- **First:** the rung's time trace (C), steps visible.

#### quantum.spin · p3 · XOR+XOR (fails)
- **Graph (B):** a state's overlap with itself against rotation angle 0–720°: spin ½ returns only at 720° (cos(θ/2)), spin 1 at
  360°.
- **World:** none (two kinds a state from the space or the labels). **Needs:** a rotatable state. **Recorded:** no.
- **Fails as:** "not posed". **First:** the physics plot.

#### quantum.tunnelling · p2 · all
- **Graph (A, semi-log):** log T against barrier width a: the law a straight line of slope −2κ; T against barrier height as a
  second plot.
- **World:** a beam through a slab of held bodies; counts before and after as two bars; the transmitted trains in green.
- **Ghost:** the exponential decay inside the slab as a fading wash.
- **Needs:** `clicks` behind the barrier; sweep over width and brightness. **Recorded:** no.
- **Fails as:** T falling as a power, or T independent of the beam's energy.
- **First:** T at three widths.

#### quantum.blackbody · p2 · all (G fails)
- **Graph (E):** power per mode against ν: the Planck curve at the fitted T, the Rayleigh–Jeans ν² ghost (the classical
  catastrophe), Wien's peak line ν_max ∝ T; the theory's spectrum as a step histogram; several T on one plot if the theory has a
  temperature knob.
- **World:** the vacuum in a closed box; hovering a bin shows that mode as a faint plane wave on the world.
- **Ghost:** none on the world.
- **Needs:** `modes` equal-time power along the sound branch. **Recorded:** no.
- **Fails as:** a flat or ν² spectrum with no peak.
- **First:** the spectrum of `rows.lit` per box mode.

#### quantum.antibunching · p1 · all (G partial)
- **Graph (B):** g²(τ) with the dip to 0 at τ = 0; ghosts at 1 and 0.
- **World:** one emitter (a closed space or a tagged source) and two detectors; coincidences as arcs (none at τ = 0).
- **Ghost:** no arcs at zero delay.
- **Needs:** `clicks` at both detectors. **Recorded:** no.
- **Fails as:** g²(0) near 1.
- **First:** shares the HBT component.

#### quantum.superposition · p2 · all
- **Graph (B):** intensity of A + B against the phase between them: 1 + cos φ ghost, against the incoherent sum (flat).
- **World:** two paths meeting on a detector; the phase as a slider (the label on rays).
- **Ghost:** the cos φ swing. **Needs:** a phase (label) on the rays. **Recorded:** no.
- **Fails as:** flat. **First:** the physics plot, with "needs a phase".

#### quantum.de-broglie · p3 · all (no analogue)
- **Graph (A):** λ against p on log axes, slope −1, Davisson–Germer points.
- **World:** none. **Recorded:** no. **Fails as:** "not posed". **First:** the physics plot.

#### quantum.discrete-spectrum · p2 · G, XOR+XOR (G partial)
- **Graph (E):** the spectrum of a cavity or a closed-space loop: sharp peaks; overlaid, the same spectrum for two box sizes (the
  law: peaks set by the binding, unmoved by the box).
- **World:** a ring cavity or closed space; the mode that peaks as a standing pattern.
- **Ghost:** the binding's lines as sticks.
- **Needs:** `probe` series in the cavity, its FFT; two box sizes. **Recorded:** no.
- **Fails as:** peaks moving with the box size.
- **First:** two spectra overlaid.

#### quantum.zero-point · p2 · all (asked of G, fails)
- **Graph (E, log–log):** the vacuum's fluctuation spectrum S(ω) against ω: slope 3 ghost (ω³); the theory's.
- **World:** the settled vacuum's churn. **Ghost:** none.
- **Needs:** `modes`. **Recorded:** no.
- **Fails as:** a white (flat) or 1/ω² spectrum.
- **First:** with blackbody.

#### quantum.casimir · p2 · all (asked of G, fails)
- **Graph (A):** pressure between two plates against the gap d, slope −4 (−π²ħc/240d⁴), Lamoreaux and Bressi points as
  references; the sign (attract below 0).
- **World:** two sheets of held dim bodies at gap g; the push on each sheet as arrows; the vacuum between in a lighter or darker
  wash.
- **Ghost:** inward arrows by the law.
- **Needs:** push on each sheet at ≥ 4 gaps against twins. **Recorded:** no.
- **Fails as:** repulsion, or a −2 slope (a plain shadow force).
- **First:** one gap: two arrows.

#### quantum.photoelectric · p2 · XOR+XOR (not measurable)
- **Graph (B):** ejected energy against frequency: zero below the threshold φ/h, then a line of slope h; intensity changes only the
  count (a second plot of count against intensity).
- **World:** trains of different spacing on a closed-space nucleus; a step happening (or not).
- **Ghost:** the threshold line. **Needs:** `rungs` responses to trains. **Recorded:** no.
- **Fails as:** steps at all spacings with more intensity. **First:** the physics plot.

#### quantum.compton · p2 · all (no analogue)
- **Graph (B):** Δλ against scattering angle, (h/mc)(1 − cos θ). **World:** none. **Recorded:** no. **First:** physics plot.

#### quantum.hom · p2 · all (no analogue)
- **Graph (B):** coincidence rate against delay: the HOM dip to 0 at zero delay. **World:** none. **Recorded:** no.
  **First:** physics plot.

#### quantum.bose-condensation · p2 · all (no analogue)
- **Graph (I + B):** ground-state occupation against T/T_c (rising below 1); the velocity distribution's peak (the JILA image).
- **World:** none (rays exclude per way). **Recorded:** no. **First:** physics plot.

#### quantum.fermi-dirac · p2 · all (asked of G, fails)
- **Graph (I):** occupancy of ways against their energy (length): the Fermi step 1/(e^((E−μ)/kT)+1) ghost at a fitted μ, T; the
  theory's occupancy per bin.
- **World:** the vacuum, ways coloured by occupancy.
- **Ghost:** none on the world. **Needs:** occupancy by way length/energy. **Recorded:** no.
- **Fails as:** a flat or Boltzmann (exponential, no step) occupancy.
- **First:** the occupancy histogram.

#### quantum.contextuality · p2 · all (no analogue)
- **Graph (K):** the KCBS or Peres–Mermin inequality value against its classical bound. **World:** none. **First:** physics plot.

#### quantum.measurement · p2 · all (no analogue)
- **Graph (F):** a 2 × 2 table of first reading against second (all on the diagonal). **World:** a closed-space level read twice.
  **Needs:** `rungs` read twice. **Recorded:** no. **First:** the table.

#### quantum.decoherence · p2 · all (no analogue)
- **Graph (A, semi-log):** fringe visibility against time, for several separations: decay rate rising with separation.
  **World:** none. **First:** physics plot.

#### quantum.zeno · p2 · all (no analogue)
- **Graph (C):** survival against time for several measurement intervals: the more frequent, the flatter. **World:** none.
  **First:** physics plot.

#### quantum.unitarity · p2 · all (asked of G, partial)
- **Graph (C + I):** after one ray is flipped, the Hamming distance between the two end states against tick (reversible maps never
  reach 0 from non-zero; merging maps do), and the count of distinct end states against distinct starts (injectivity).
- **World:** two copies of a small world side by side, the differing rays lit white.
- **Ghost:** the distance never collapsing to 0.
- **Needs:** two runs with one bit different; the state per tick. **Recorded:** no.
- **Fails as:** the distance falling to 0 (two starts merge: information lost).
- **First:** the distance trace for a 6³ world.

#### quantum.lamb-shift · p3 · XOR+XOR (not measurable)
- **Graph (D):** the n = 2 rungs, 2S₁/₂ above 2P₁/₂ by 1057.8 MHz. **World:** none. **First:** physics ladder.

#### quantum.electron-g2 · p3 · all (no analogue)
- **Graph (K):** a_e with the theory's and QED's values on a ppt scale. **World:** none. **First:** physics plot.

#### quantum.muon-g2 · p3 · all (no analogue)
- **Graph (K):** a_μ with the experiment's band and the theory predictions. **World:** none. **First:** physics plot.

### 5.4 Relativity (12)

#### relativity.c · p1 · all (G fails: news at ~3 steps a tick)
- **Graph (L):** the x–t diagram: the light cone at 45° (one step a tick); the theory's news front (the first tick at which a
  change at the origin changes anything at distance x) as points. Anything outside the cone is drawn red-free: as hollow blue
  points beyond the line, the region shaded "outside the cone".
- **World:** a twin pair of worlds, one with a single ray flipped at the origin at tick 0; the difference between them lit white,
  growing tick by tick. The light cone as a ghost ring growing one step a tick.
- **Ghost:** the ring; anything lit outside it is the failure, seen at once.
- **Needs:** two runs differing in one bit, the difference's extent each tick. **Recorded:** no.
- **Fails as:** a front slope of ~3 (difference ahead of the ring).
- **First:** the difference map on the world with the ghost ring.

#### relativity.lorentz · p1 · all (G fails: the vacuum has a rest frame)
- **Graph (B):** a pulse's measured speed (and spread) against the vacuum's drift velocity; the law a flat line; a second series
  for the pulse's shape (width) against drift.
- **World:** two worlds side by side, a resting and a drifting vacuum, each with the same pulse; fronts drawn.
- **Ghost:** the resting world's front copied into the drifting one (moving with the drift).
- **Needs:** a drifting vacuum setup; `train` of the pulse. **Recorded:** no.
- **Fails as:** the speed changing with drift (the rest frame shows).
- **First:** the two worlds with fronts.

#### relativity.dilation · p1 · all (G fails)
- **Graph (B):** γ (or the clock's rate ratio 1/γ) against β: the law 1/√(1 − β²); the linear-in-β fall (the T5a sending) as a
  second ghost; Ives–Stilwell and the muon storage ring as labelled points.
- **World:** one body's internal clock (internal update count) at rest and one moving at β; each flashes at its rate.
- **Ghost:** the moving clock's flashes at 1/γ.
- **Needs:** `probe` internal update rate of a moving body; sweep over β = .1–.6. **Recorded:** no.
- **Fails as:** points on the linear fall, not the 1/γ curve (flat at small β is the law: the quadratic start is the signature).
- **First:** rate ratio at three β.

#### relativity.isotropy · p1 · all (G partial)
- **Graph (J, polar):** a polar plot of a pulse's speed (or a body's pull) against direction; the law a circle; the lattice's
  ways as faint spokes.
- **World:** a pulse from a point; its front after N ticks; a ghost sphere.
- **Ghost:** the sphere; where the front bulges along the lattice's ways is the anisotropy.
- **Needs:** front radius by direction (`train` or a front read in many directions). **Recorded:** no.
- **Fails as:** a polar plot with lobes along the lattice's ways.
- **First:** front radius in the 24 ways' directions and between them.

#### relativity.aberration · p2 · all
- **Graph (B):** the apparent angle of incoming light against β for a moving observer: tan θ′ = sin θ/(γ(cos θ + β)) ghost; the
  theory's points.
- **World:** a moving detector in a field of parallel trains; the trains' apparent direction as arrows in the detector's frame.
- **Ghost:** the tilted arrows the law gives.
- **Needs:** `clicks` with headings at a moving detector. **Recorded:** no.
- **Fails as:** no tilt, or a Galilean tilt (tan θ′ = sin θ/(cos θ + β)) without the γ.
- **First:** one β.

#### relativity.doppler · p1 · all
- **Graph (B):** f′/f against β from −.6 to .6: the relativistic √((1 + β)/(1 − β)) ghost and the classical 1 + β ghost; the
  theory's points; a log-scaled y so approach and recession are symmetric.
- **World:** a moving emitter sending packets (spaced trains); detectors ahead and behind; packet spacing visibly shorter ahead.
- **Ghost:** the packet positions the law gives (dots on the line ahead and behind).
- **Needs:** `clicks` at the detectors (arrival ticks), sweep over β. **Recorded:** no.
- **Fails as:** points on the classical line, or no shift.
- **First:** arrivals ahead and behind at one β.

#### relativity.mass-energy · p1 · all (G unknown)
- **Graph (B):** a body's inertial mass against its speed (γm), and a mass released as motion: the energy carried off by a body
  coming apart against its mass lost (a line of slope c²).
- **World:** a body pushed to speeds; its mass readout as ring size.
- **Ghost:** the γ curve.
- **Needs:** inertial mass at several speeds (momentum against velocity). **Recorded:** no.
- **Fails as:** mass flat with speed.
- **First:** shares the `relativity.momentum` sweep.

#### relativity.gravitational-dilation · p1 · all (G partial)
- **Graph (B):** dτ/dt against 2GM/(rc²) (or against r): the law √(1 − 2GM/rc²); the theory's clock rates at R 8, 12, 16; the
  vacuum's event rate (b/r) as a second faint series since it is GR's sign at ~5% of GR's size.
- **World:** as `gravity.redshift`: clocks at three radii, flashing.
- **Ghost:** flashes at the law's rates.
- **Needs:** `probe` internal rates. **Recorded:** no.
- **Fails as:** the body clock flat (only the vacuum rate shifts).
- **First:** one component shared with `gravity.redshift` (same world, two framings).

#### relativity.source-independence · p2 · all (asked of G, partial)
- **Graph (L):** x–t fronts of light from a moving and a resting source emitted at the same place and tick; the law: one line.
  k (c′ = c + kv) as a dial with the binary-star bound.
- **World:** two sources, one moving, each sending a pulse at the same tick; the fronts as two rings that should coincide.
- **Ghost:** one ring.
- **Needs:** `train` fronts from both. **Recorded:** no.
- **Fails as:** the moving source's front ahead.
- **First:** two rings on the world.

#### relativity.momentum · p2 · all (asked of G, unknown)
- **Graph (B):** p against v as a body is pushed: p = γmv ghost rising to infinity at c, the Newtonian line mv; Bertozzi's
  points (kinetic energy against v²).
- **World:** a body pushed by a steady beam; its speed readout; a dashed wall at c.
- **Ghost:** the body's track if it followed γmv.
- **Needs:** `track` and delivered momentum. **Recorded:** no.
- **Fails as:** speed passing c, or p linear in v.
- **First:** the track against the ghost.

#### relativity.velocity-addition · p2 · all (asked of G, not measurable)
- **Graph (B):** the speed of light in a moving medium against the medium's speed: Fresnel drag 1 − 1/n² ghost, the Galilean
  line (slope 1) and no drag (slope 0).
- **World:** a moving slab; a train through it. **Needs:** a moving medium. **Recorded:** no.
- **Fails as:** "not posed". **First:** the physics plot.

#### relativity.sagnac · p2 · all (asked of G, unknown)
- **Graph (B):** the arrival-time difference of counter-rotating beams round a loop against AΩ, the line 4AΩ/c².
- **World:** a turning ring of closed space or a ring of held bodies; two trains going round opposite ways; their arrival flashes.
- **Ghost:** the time gap. **Needs:** a turning loop; `clicks`. **Recorded:** no.
- **Fails as:** no gap. **First:** the physics plot and the two-beam world.

### 5.5 Conservation (9)

#### conservation.momentum · p1 · all (G partial)
- **Graph (C):** total momentum (vector components and |Σp|) against tick, the law a flat band; under it, the two bodies'
  momenta (they trade, the sum stays flat).
- **World:** two free bodies interacting; their momentum arrows; the sum arrow at their centre of mass.
- **Ghost:** the sum arrow fixed.
- **Needs:** `track` momenta of all bodies and the vacuum's heading sum. **Recorded:** body pulls yes, the vacuum's no.
- **Fails as:** the sum drifting (action ≠ reaction: slow bodies drag).
- **First:** two-body trace from `track`.

#### conservation.heading · p1 · all (G holds)
- **Graph (C):** Σ heading over all rays against tick, flat band; the "numbers on the mean" (field) version beside it.
- **World:** any world; a heading-sum arrow at the centre.
- **Ghost:** the `sum-ring`.
- **Needs:** Σ heading per tick in `rows` (no: add it). **Recorded:** no.
- **Fails as:** drift.
- **First:** add a heading column to `rows`; reuse the steady ring.

#### conservation.energy · p1 · all
- **Graph (C):** total energy (whatever the theory counts: lit ways, plus space, plus motion) against tick, flat band; the
  components stacked under it as an area chart.
- **World:** a closed world; the parts as coloured fills of a ring (stacked).
- **Ghost:** the ring's total.
- **Needs:** the theory's energy terms per tick (to be named: what is energy here). **Recorded:** no.
- **Fails as:** the total drifting.
- **First:** stacked area of lit + space from `rows`, marked "a candidate energy".

#### conservation.angular · p1 · all (G fails)
- **Graph (C):** total angular momentum about the centre against tick, flat band.
- **World:** a spinning configuration; the L arrow.
- **Ghost:** the arrow fixed.
- **Needs:** angular momentum of rays and bodies per tick. **Recorded:** no.
- **Fails as:** decay (spin-down to the lattice).
- **First:** L from `track` for a two-body world.

#### conservation.second-law · p1 · all (G partial)
- **Graph (C):** an entropy estimate (the Shannon entropy of a coarse-grained occupancy) against tick: the law a non-decreasing
  curve; downward steps marked blue.
- **World:** a world started ordered (all rays in one half); the coarse cells' shading spreading.
- **Ghost:** the uniform state as a ghost wash.
- **Needs:** `slice` coarse occupancy per tick. **Recorded:** no.
- **Fails as:** the entropy falling, or saturating below the maximum.
- **First:** entropy of per-octant lit from a new probe.

#### gravity.first-law (area conservation) · p1 · all (G fails) · test `coasting`
- **Graph (C):** x(t) of the body let go at .1c, a staircase (it hops a place at a time), with the ghost line x₀ + .1t; the twin's
  (at rest) drift as a second trace; the two fitted speeds (first half, second half) as tags.
- **World:** the body and its trail; the ghost body moving at its first speed ahead or behind it.
- **Ghost:** a ghost dot on the straight line; the distance between ghost and live dot is the failure.
- **Needs:** `track` (yes, `track` overlay exists).
- **Fails as:** the staircase flattening (speed lost); side drift off the line.
- **First:** graph C from the `track` overlay as it is.

#### conservation.time-reversal · p2 · all (asked of G, fails)
- **Graph (C):** run forward N ticks, reverse every heading, run N ticks: the distance from the start state against tick (a V that
  returns to 0 for reversible rules).
- **World:** the world's state forward then back; the difference from the start lit.
- **Ghost:** the V. **Needs:** a reverse operation; the state per tick. **Recorded:** no.
- **Fails as:** the distance not returning (creation and folds are not reversed).
- **First:** a 6³ world.

#### conservation.constants · p2 · all (G holds)
- **Graph (C):** the theory's measured constants (the pull's strength, the vacuum level, the polarity coupling) against time in a
  long run, flat bands.
- **World:** the long run. **Ghost:** none.
- **Needs:** repeated measurements of the same law over a long run. **Recorded:** no.
- **Fails as:** drift. **First:** the vacuum level's trace (exists).

#### conservation.homogeneity · p2 · all (asked of G, unknown)
- **Graph (B):** the same measurement (a pull, a speed) at several places of the lattice (shifted by fractions of a step), flat
  against the shift; umklapp as a periodic ripple.
- **World:** the same setup shifted. **Needs:** a sweep over offsets. **Recorded:** no.
- **Fails as:** a ripple with the lattice period. **First:** pull at 4 offsets.

### 5.6 Thermodynamics (9)

#### conservation.detailed-balance (area thermodynamics) · p2 · all (G fails)
- **Graph (F):** a matrix of transition counts between coarse states, i → j against j → i; the law: symmetric; the asymmetry
  heat-map beside it.
- **World:** the settled vacuum; the most unbalanced pair of states' events flashing.
- **Ghost:** none. **Needs:** `events` by rule and their reverses. **Recorded:** no.
- **Fails as:** a strong asymmetry (creation vs annihilation unbalanced at equilibrium).
- **First:** counts of creation vs annihilation events at the plateau, as two bars.

#### thermo.zeroth · p2 · all (asked of G, partial)
- **Graph (C):** the "temperature" estimates (vacuum level or churn rate) of three regions joined pairwise against time,
  converging to one value.
- **World:** three boxes joined by necks; each glows by its level.
- **Ghost:** one shared level. **Needs:** `probe` per region. **Recorded:** no.
- **Fails as:** A = C and B = C without A = B. **First:** two joined boxes.

#### thermo.third-law · p3 · all
- **Graph (B):** entropy against T, going to a constant at T → 0. **World:** none (no temperature knob). **First:** physics plot.

#### thermo.equipartition · p2 · all (asked of G, fails)
- **Graph (B):** mean energy per degree of freedom (per mode, per heading component) against mode; the law a flat line at ½kT.
- **World:** the vacuum; modes. **Needs:** `modes` energy per mode. **Recorded:** no.
- **Fails as:** a slope (energy concentrating in some modes). **First:** with blackbody's `modes`.

#### thermo.maxwell-boltzmann · p2 · all (asked of G, unknown)
- **Graph (I):** a histogram of body speeds (or ray-cluster speeds) against the Maxwell–Boltzmann f(v) ∝ v² e^(−mv²/2kT) ghost at
  the fitted T.
- **World:** a gas of free dim bodies; speeds as trail lengths.
- **Ghost:** none on the world.
- **Needs:** `headings` speeds of many free bodies. **Recorded:** no.
- **Fails as:** a non-MB shape (a delta at one speed: everything moves at c).
- **First:** the histogram for 50 bodies.

#### thermo.fluctuation-dissipation · p2 · all (asked of G, not measurable)
- **Graph (B):** the response to a small push against the equilibrium fluctuation (both against frequency); the law: the ratio kT.
- **World:** a probe body. **Needs:** a temperature and a response. **Recorded:** no. **First:** physics plot.

#### thermo.onsager · p2 · all (asked of G, unknown)
- **Graph (F):** the 2 × 2 transport matrix L_ij from two gradients (density and heading), its off-diagonal pair compared.
- **World:** a box with two imposed gradients. **Needs:** currents under each gradient. **Recorded:** no.
- **Fails as:** L₁₂ ≠ L₂₁. **First:** the matrix with the four numbers.

#### thermo.fluctuation-theorem · p2 · all (asked of G, unknown)
- **Graph (I):** the distribution of entropy production σ over windows, and ln(P(σ)/P(−σ)) against σt (the line of slope 1).
- **World:** a driven small system. **Needs:** entropy production per window. **Recorded:** no.
- **Fails as:** a slope ≠ 1. **First:** the histogram.

#### thermo.landauer · p3 · all
- **Graph (B):** heat dissipated per erased bit against erasure time, approaching kT ln 2. **World:** none. **First:** physics plot.

### 5.7 Matter (16)

#### matter.vacuum · p1 · all (G holds) · test `vacuum`
- **Graph (C + I):** lit fraction against tick per seed, the plateau band (± spread over seeds) from the second half; beside it a
  histogram of local lit over cells (8³ cells of the box) at the plateau, against the binomial spread a homogeneous vacuum would
  give (see §4: the law is "everywhere" too).
- **World:** the box, its churn; cells shaded by their deviation from the mean (green above, blue below, faint).
- **Ghost:** the `even-churn` (exists) / steady ring.
- **Needs:** `rows.lit` per seed (yes); `slice` of local lit at the plateau (no).
- **Fails as:** a trace still rising at the end (no plateau); a cell histogram wider than binomial (domains).
- **First:** graph C from `rows` (exists), with seeds as separate faint traces.

#### matter.stability · p1 · XOR+XOR (partial)
- **Graph (C):** a nucleus's (or body's) size and rung against tick over a long run, flat bands; for bulk matter, energy per body
  against N (a floor).
- **World:** the nucleus held; its extent as a ring.
- **Ghost:** the ring steady. **Needs:** `rungs`/extent over time. **Recorded:** no.
- **Fails as:** the ring shrinking to a point (collapse) or dissolving.
- **First:** extent trace.

#### matter.extensivity · p2 · XOR+XOR (not measurable)
- **Graph (A):** energy against N on log–log axes, slope 1 (extensive) against slope > 1 (collapse: Lieb–Thirring).
- **World:** none yet. **Needs:** bulk matter. **First:** physics plot.

#### matter.sound · p2 · all (asked of G, partial)
- **Graph (B):** ω(k) for the vacuum's density waves: a line of slope c_s at small k; c_s as a tag against √(K/ρ) from the
  theory's own compressibility (measured separately).
- **World:** a density pulse in the vacuum spreading as a ring.
- **Ghost:** a ring growing at c_s. **Needs:** `modes`. **Recorded:** no.
- **Fails as:** no linear branch (diffusive).
- **First:** a density pulse's front x–t (L).

#### matter.viscosity · p2 · all (asked of G, holds)
- **Graph (B):** shear stress against shear rate (a line through 0, slope η); η against density (flat for a gas).
- **World:** a box with a sheared vacuum (moving walls); the velocity profile as arrows across the gap.
- **Ghost:** the linear (Couette) profile.
- **Needs:** mean heading per layer (`slice`). **Recorded:** no.
- **Fails as:** a non-linear profile.
- **First:** the profile.

#### matter.turbulence · p3 · all (asked of G, not measurable)
- **Graph (E, log–log):** energy spectrum E(k), slope −5/3.
- **World:** none yet. **First:** physics plot.

#### matter.brownian · p2 · all (asked of G, fails)
- **Graph (A + I):** ⟨x²⟩ against t on log–log axes, slope 1 (diffusive), against slope 2 (ballistic); the displacement
  histogram against a Gaussian.
- **World:** a free dim body in the vacuum; its trail (a random walk).
- **Ghost:** a ring of radius √(2Dt) growing.
- **Needs:** `track` every tick, many runs (seeds). **Recorded:** track yes, seeds not for bodies.
- **Fails as:** slope 0 (frozen) or 2 (ballistic drift).
- **First:** ⟨x²⟩(t) from 10 seeds.

#### matter.diffusion · p2 · all (asked of G, holds)
- **Graph (B):** a concentration profile n(x) at several ticks, against the Gaussian spreads of Fick's law; the width² against t
  (a line, slope 2D).
- **World:** a slab of lit started in the middle, spreading; profile lines over the world.
- **Ghost:** the Gaussian outlines.
- **Needs:** `slice` per tick. **Recorded:** no.
- **Fails as:** a width not growing as √t.
- **First:** the profiles.

#### matter.phase-transitions · p2 · all (asked of G, unknown)
- **Graph (B):** an order parameter (vacuum level, ordered fraction) against a control parameter (density started, brightness):
  a sharp change, its log–log near the critical point with slope β (3D Ising .3265).
- **World:** the box at a few control values in the filmstrip.
- **Ghost:** none. **Needs:** `sweep` over the control. **Recorded:** no.
- **Fails as:** a smooth crossover.
- **First:** the vacuum's settled level against the starting density.

#### matter.crystals · p2 · XOR+XOR (not measurable)
- **Graph (J):** a diffraction pattern (Bragg spots) of the theory's bodies, against the lattice's expected spots.
- **World:** none yet. **First:** physics plot.

#### matter.heat-capacity · p2 · all
- **Graph (B):** C/3R against T/Θ_D: the Debye curve, T³ at low T, Dulong–Petit at high T.
- **World:** none (no temperature knob). **First:** physics plot.

#### matter.conductors · p2 · XOR+XOR (not measurable)
- **Graph (B):** current against field (Ohm's line); a band diagram for metal, semiconductor, insulator.
- **World:** none. **First:** physics plot.

#### matter.superconductivity · p3 · all
- **Graph (B):** resistance against T dropping to 0 at T_c. **World:** none. **First:** physics plot.

#### matter.superfluidity · p3 · all (asked of G, fails)
- **Graph (B):** the dispersion of He-II (phonon, roton minimum), Landau's critical velocity line.
- **World:** none. **First:** physics plot.

#### matter.quantum-hall · p3 · all
- **Graph (B):** Hall resistance against field, the plateaus at h/νe². **World:** none. **First:** physics plot.

#### matter.magnetic-materials · p3 · all
- **Graph (B):** magnetisation against T (Curie point) and 1/χ against T (the Curie line). **World:** none. **First:** physics plot.

### 5.8 Atoms (16)

#### atoms.degeneracy · p1 · XOR+XOR (holds)
- **Graph (D):** the ladder with n² dots on each rung (1, 4, 9, 16); the theory's degeneracy count beside each rung.
- **World:** the closed 3-sphere nucleus; its modes as patterns on the sphere, n² per rung shown as a grid of small spheres.
- **Ghost:** n² seats. **Needs:** `rungs` mode counts. **Recorded:** no (research harness).
- **Fails as:** counts off n². **First:** the ladder with counts.

#### atoms.madelung · p1 · XOR+XOR (holds)
- **Graph (F):** the n + l diagonal-arrow diagram (1s, 2s, 2p, 3s, ...), the theory's filling order drawn as a path over it.
- **World:** the twin filling in order. **Needs:** filling order. **Recorded:** no.
- **Fails as:** the path leaving the diagonals. **First:** the path diagram.

#### atoms.exceptions · p1 · XOR+XOR (partial)
- **Graph (F):** the periodic table with the 20 exceptions outlined; cells green where the theory predicts the exception, blue
  where it misses.
- **World:** the twin's smallest gaps highlighted. **Needs:** per-Z configurations. **Recorded:** no.
- **Fails as:** blue outlines. **First:** the table.

#### atoms.ionization · p1 · XOR+XOR (not measurable)
- **Graph (G):** first ionization energy against Z (1–86), NIST's sawtooth with peaks at He, Ne, Ar, Kr, Xe, Rn and troughs at the
  alkalis; the theory's cost of removing one electron's worth against Z.
- **World:** a nucleus of Z losing one electron's worth; the cost as a bar.
- **Ghost:** the NIST value as a ghost bar. **Needs:** `rungs` per Z. **Recorded:** no.
- **Fails as:** no peaks at the noble gases. **First:** the NIST sawtooth with an empty theory series.

#### atoms.radii · p2 · XOR+XOR (not measurable)
- **Graph (G):** atomic radius against Z, shrinking across periods and jumping at alkalis.
- **World:** clouds of several Z side by side at one scale. **Needs:** cloud ⟨r⟩ per Z. **Recorded:** no.
- **Fails as:** no periodicity. **First:** physics sawtooth.

#### atoms.bohr-radius · p1 · XOR+XOR (fails)
- **Graph (B):** the radial density r²|R₁ₛ|² against r/a₀, peaked at 1 with ⟨r⟩ = 1.5; the theory's cloud density, with the
  nucleus's size marked (the cloud must be far larger).
- **World:** the nucleus and its − cloud; a ring at the cloud's ⟨r⟩ and one at the nucleus's edge.
- **Ghost:** the 1s profile ring. **Needs:** cloud radial profile. **Recorded:** no.
- **Fails as:** the cloud as small as the nucleus (ℓ ≈ 3).
- **First:** the two rings.

#### atoms.spectral-lines · p1 · XOR+XOR (fails)
- **Graph (E):** the emission spectrum: Balmer's lines (Hα 656, Hβ 486, Hγ 434, Hδ 410 nm) as sticks, in colour as on a
  spectroscope strip; the theory's lines (the flux spectrum out of a nucleus changing rung) under them.
- **World:** the nucleus stepping down; each step sends a train whose spacing is the line.
- **Ghost:** the Balmer strip. **Needs:** the flux spectrum out of the nucleus (`probe` + FFT). **Recorded:** no.
- **Fails as:** evenly spaced lines (from evenly spaced rungs), or a continuum.
- **First:** the spectroscope strip with theory lines from the rungs.

#### atoms.fine-structure · p3 · all (no analogue)
- **Graph (D):** the n = 2 ladder split by α² (2p₃/₂ − 2p₁/₂ = 10.97 GHz). **World:** none. **First:** physics ladder.

#### atoms.hyperfine · p3 · all (no analogue)
- **Graph (D + E):** the 1s split (21 cm, 1420.4 MHz) and its line. **World:** none. **First:** physics ladder.

#### atoms.selection-rules · p2 · XOR+XOR (not measurable)
- **Graph (F):** a matrix of l → l′ transitions a train can drive; the law: only |Δl| = 1 cells lit.
- **World:** a train passing a nucleus. **Needs:** driven rung changes. **Recorded:** no.
- **Fails as:** Δl = 0 or 2 cells lit. **First:** the matrix with the law's cells.

#### atoms.lifetimes · p2 · XOR+XOR (partial)
- **Graph (I + A):** the histogram of times to step down, against an exponential; log survival against t, a line.
- **World:** a raised nucleus; the tick it steps down flashes.
- **Ghost:** the exponential. **Needs:** many runs, step-down ticks. **Recorded:** no.
- **Fails as:** a peaked (not memoryless) distribution.
- **First:** the survival plot.

#### atoms.zeeman · p2 · all
- **Graph (D):** levels split into 2l + 1 lines linear in B; the triplet pattern of a line.
- **World:** none until magnetism. **First:** physics plot.

#### atoms.stark · p2 · XOR+XOR (not measurable)
- **Graph (D):** n = 2 splitting linearly in E (±3ea₀E). **World:** a nucleus in a polarity field. **Needs:** rungs in a field.
  **First:** physics plot.

#### atoms.moseley · p2 · XOR+XOR (not measurable)
- **Graph (G):** √ν(Kα) against Z, a straight line through Z = 1. **World:** none. **First:** Moseley's plot.

#### atoms.hund · p2 · XOR+XOR (not measurable)
- **Graph (F):** box diagrams of p and d subshells filling, spins parallel first. **World:** none. **First:** physics diagram.

#### atoms.helium · p2 · XOR+XOR (not measurable)
- **Graph (D):** helium's ladder (79.0 eV total, 24.6 eV first ionization) beside hydrogen's. **World:** a Z = 2 nucleus with two
  electrons' worth. **First:** physics ladder.

### 5.9 Chemistry (8)

#### chemistry.h2 · p1 · XOR+XOR (fails)
- **Graph (B):** the potential-energy curve E(R) of two hydrogen atoms: the Morse-like well, minimum at r_e = 0.741 Å, depth
  D₀ = 4.48 eV; the theory's energy (or the force integrated) at several separations.
- **World:** two nuclei with their clouds at a separation; the clouds' overlap shaded.
- **Ghost:** the bonding cloud's shape between them.
- **Needs:** energy or force against separation for two nuclei. **Recorded:** no.
- **Fails as:** no well (purely repulsive or flat).
- **First:** the force on each nucleus at four separations.

#### chemistry.valence · p2 · XOR+XOR (not measurable)
- **Graph (F):** the table coloured by valence (H 1, O 2, N 3, C 4). **World:** none. **First:** physics table.

#### chemistry.bond-angles · p2 · XOR+XOR (not measurable)
- **Graph (B):** bond angle for CH₄, NH₃, H₂O (109.5, 106.7, 104.5) as bars. **World:** none. **First:** physics bars.

#### chemistry.ionic · p2 · XOR+XOR (not measurable)
- **Graph (B):** lattice energy against 1/(r₊ + r₋) for alkali halides (Born–Landé). **World:** none. **First:** physics plot.

#### chemistry.van-der-waals · p2 · XOR, XOR+XOR (unknown)
- **Graph (A):** the attraction between two neutral bodies against R, slope −6; the compensated F·R⁷.
- **World:** two neutral (overall) polarity bodies; the push arrows.
- **Ghost:** the R⁻⁷ arrows. **Needs:** `pull@R` for neutral pairs. **Recorded:** no.
- **Fails as:** zero force or a 1/R² (unscreened charge).
- **First:** three separations.

#### chemistry.chirality · p2 · G, XOR+XOR (unknown)
- **Graph (K):** the energy (or a measured rate) of a configuration against its mirror image, the difference on a dial at 0.
- **World:** a chiral configuration and its mirror side by side.
- **Ghost:** the same glow on both. **Needs:** a measurement on both. **Recorded:** no.
- **Fails as:** a difference (the lattice's handedness).
- **First:** a mirrored pair of the same test (any measured law).

#### chemistry.electronegativity · p2 · XOR+XOR (not measurable)
- **Graph (G):** Pauling electronegativity against Z. **World:** none. **First:** physics plot.

#### chemistry.arrhenius · p2 · all
- **Graph (A, semi-log):** ln k against 1/T, a line of slope −E_a/k. **World:** none (no temperature). **First:** physics plot.

### 5.10 Nuclear (11)

#### nuclear.binding · p2 · XOR+XOR (not measurable)
- **Graph (G):** binding energy per nucleon against A (AME2020 points), the semi-empirical formula as the ghost curve, the peak at
  ⁶²Ni/⁵⁶Fe marked; the theory's points as they come.
- **World:** none yet. **Needs:** nuclei. **First:** the AME curve.

#### nuclear.magic-numbers · p2 · XOR+XOR (unknown)
- **Graph (G):** the two-neutron separation energy against N, with jumps at 2, 8, 20, 28, 50, 82, 126; the shell-model ladder
  beside it.
- **World:** none yet. **First:** physics plot.

#### nuclear.valley · p2 · all
- **Graph (F):** the chart of nuclides (N against Z), stable nuclei black, the N = Z line, the valley bending to N/Z ≈ 1.5.
- **World:** none. **First:** the chart.

#### nuclear.range · p2 · XOR+XOR (partial)
- **Graph (A, semi-log):** the force between two nucleons against R, e^(−R/r₀)/R (Yukawa) with r₀ ≈ 1.4 fm; nuclear radius
  against A^⅓ (a line).
- **World:** two closed spaces at a separation; the push arrows.
- **Ghost:** the Yukawa arrows. **Needs:** `pull@R` short range. **Recorded:** no.
- **Fails as:** a long-range tail. **First:** the force against R.

#### nuclear.decay-law · p2 · XOR+XOR (unknown)
- **Graph (A, semi-log):** surviving count against time, a straight line; the half-life tag.
- **World:** a population of unstable bodies; each decay a flash.
- **Ghost:** the exponential. **Needs:** decay ticks over many. **Recorded:** no.
- **Fails as:** curvature (memory). **First:** the survival plot.

#### nuclear.decay-types · p2 · all
- **Graph (F):** the chart of nuclides coloured by decay mode. **World:** none. **First:** the chart.

#### nuclear.geiger-nuttall · p2 · all
- **Graph (A):** log τ against Z/√Q, a line. **World:** none. **First:** physics plot.

#### nuclear.fission · p3 · XOR+XOR (not measurable)
- **Graph (I):** fission fragment mass distribution (double hump), ~200 MeV released. **World:** none. **First:** physics plot.

#### nuclear.fusion · p3 · XOR+XOR (not measurable)
- **Graph (B):** the Gamow peak (Maxwell tail × tunnelling); the pp and CNO rates against T. **World:** none. **First:** physics plot.

#### nuclear.deuteron · p2 · XOR+XOR (fails)
- **Graph (D):** the two-nucleon ladder: one bound state at −2.22 MeV, nothing else bound.
- **World:** two closed spaces bound or not. **Needs:** a two-nucleon binding reading. **Recorded:** no.
- **Fails as:** no bound state or several. **First:** physics ladder.

#### nuclear.isospin · p2 · all
- **Graph (D):** mirror nuclei's levels side by side (they match). **World:** none. **First:** physics ladder.

### 5.11 Particles (15)

#### particles.spectrum · p3 · all
- **Graph (F):** the Standard Model table (three generations, bosons, Higgs) with masses on a log bar beside it. **World:** none.
  **First:** the table.

#### particles.mass-ratio · p2 · XOR+XOR (not measurable)
- **Graph (K):** m_p/m_e on a log scale with 1836.15 marked; the theory's ratio of a nucleus's mass to an electron's worth.
- **World:** a nucleus and an electron's worth side by side, sized by mass. **Needs:** both masses. **First:** the dial.

#### particles.charges · p2 · all
- **Graph (I):** a histogram of charges found (only integers, or 2/3 and −1/3 in bound triples). **World:** none. **First:** physics.

#### particles.antimatter · p2 · XOR, XOR+XOR
- **Graph (B):** a pair of measurements (mass, a rung spacing, a fall) for a body and its sign-flipped twin, on a 1:1 diagonal.
- **World:** a body and its polarity/charge-flipped twin side by side, each measured alike.
- **Ghost:** the same rings on both. **Needs:** the same test run on a flipped twin. **Recorded:** no.
- **Fails as:** off the diagonal. **First:** the vacuum and kept tests on flipped starts.

#### particles.antimatter-gravity · p2 · XOR, XOR+XOR (XOR partial)
- **Graph (K):** the fall of an anti-body in units of g, ALPHA-g's 0.75 ± 0.2 band, and 1 marked.
- **World:** as WEP with a sign-flipped body. **Needs:** two tracks. **First:** the WEP component.

#### particles.cpt · p2 · all (G unknown)
- **Graph (K):** the difference of a measurement under the combined flip (sign, mirror, reversal) on a dial at 0.
- **World:** the run and its CPT image. **Needs:** the image setup. **Recorded:** no. **First:** the dial.

#### particles.parity-violation · p2 · all
- **Graph (I):** the angular distribution of emission against a spin axis (Wu's asymmetry). **World:** none. **First:** physics.

#### particles.cp-violation · p3 · all
- **Graph (K):** ε_K and the baryon asymmetry η ≈ 6×10⁻¹⁰. **World:** none. **First:** physics.

#### particles.weak · p3 · all
- **Graph (B):** the cross-section against energy showing the W/Z resonance. **World:** none. **First:** physics.

#### particles.neutron-lifetime · p3 · all
- **Graph (A):** survival against time, τ = 878 s; beam against bottle values. **World:** none. **First:** physics.

#### particles.neutrino-oscillation · p3 · all
- **Graph (B):** survival probability against L/E (KamLAND's oscillation). **World:** none. **First:** physics.

#### particles.baryon-number · p2 · XOR+XOR (holds)
- **Graph (C):** baryon number (the count of closed-space nuclei, or whatever the theory counts) against tick, flat.
- **World:** nuclei held. **Needs:** a nucleus count per tick. **First:** the trace.

#### particles.lepton-number · p3 · all
- **Graph (C):** lepton number against tick, flat. **World:** none. **First:** physics.

#### particles.alpha · p2 · XOR, XOR+XOR (unknown)
- **Graph (K):** α⁻¹ on a scale with 137.036 marked; the theory's coupling ratio (polarity force against the ray rate).
- **World:** none of its own (the Coulomb world). **Needs:** a dimensionless coupling from the rules. **First:** the dial.

#### particles.confinement · p3 · all
- **Graph (A):** α_s against energy (running to 0.118 at M_Z) and the linear potential between quarks. **World:** none.
  **First:** physics.

### 5.12 Consistency (4)

These are not physics, so their "physics view" is the agreement itself.

#### consistency.rays-field · p1 · all (G partial)
- **Graph (B, scatter):** a measurement on the rays (y) against the same on the field (x), one point per law that has both; the
  1:1 diagonal and a ±5% band. This is the master plot: each point is a law.
- **World:** a split world: the rays on one half, the field on the other, same setup.
- **Ghost:** the field's contours drawn on the rays' half.
- **Needs:** every test on both levels. **Recorded:** partly (Gauss on both).
- **Fails as:** points off the band (name them on hover).
- **First:** Gauss on both levels as two points.

#### consistency.discrete-continuum · p1 · all (G partial)
- **Graph (B, scatter):** each reading on the rays against its derivation (the closed form), on the diagonal.
- **World:** the run with the derivation's value as a ghost ring. **Needs:** derived values per test. **First:** the vacuum
  level (derived ρ∞ against measured).

#### consistency.readings-act · p1 · all (G holds)
- **Graph (F):** a matrix of readings (what the rules leave open) against a measurement's change when each is flipped; empty cells
  are readings that do nothing.
- **World:** two runs, one reading flipped, the difference lit. **Needs:** the `active` check per reading. **First:** the matrix
  from the `active` checks.

#### consistency.joins-local · p1 · all (G holds)
- **Graph (B):** a measurement's deviation from the plain lattice against distance from a join (falls to 0 within a few steps).
- **World:** preset `space.wormhole`: the join, rings of distance round it, glowing by deviation.
- **Ghost:** rings dark beyond a few steps. **Needs:** `slice` difference against the plain twin. **First:** the rings.

---

## 6. Build order, and the ten laws to build first

**Components, in order.** Each unlocks the laws listed (count of laws whose graph is that type, as the main or the first graph).
1. **C, time trace with a band**: built from `rows` and `track` that exist today. Unlocks the conservation laws, `matter.vacuum`,
   `em.charge`, `em.polarity`, coasting, aberration's aim plot. Zero new recordings for the first five.
2. **A, log–log with slope line** (+ compensated panel): inverse square, Gauss, Coulomb, unscreened, tides, Casimir, van der Waals,
   RAR, Brownian, tunnelling. Needs `sweep` and `pull@R`.
3. **B, curve with a band**: the largest family (deflection, Shapiro, rotation curves, Doppler, dilation, redshift, refraction...).
   Needs `sweep`.
4. **L, spacetime diagram**: nothing outruns light, light, waves, source independence. Needs `clicks` or `train`, or the
   one-bit-flipped twin (for `relativity.c`, the cheapest: two runs and a difference).
5. **D, ladder** and **E, spectrum**: hydrogen, lines, degeneracy, blackbody, spectral lines. Need `rungs`, `modes`.
6. **K, dial**: Bell, WEP's η, hierarchy, α, CPT. Cheap once a number exists.
7. **F, table heat-map** and **G, sawtooth**: periodic table, ionization, binding per nucleon. The physics side can be drawn now
   from data (NIST, AME2020) with the theory's cells filled as they come.
8. **H, track plot**, **I, histogram**, **J, field map**: orbits, bending paths, HBT click lists, MB speeds, orbitals, slices.

**Recordings, in order:** `sweep` (most graphs), `pull@R` (on `sweep`), `clicks`, `train`, `probe`, `slice`, `events`, `modes`,
`headings`, `rungs`.

**Laws by graph type (main graph):** A 22, B 66, C 20, D 11, E 8, F 13, G 6, H 4, I 11, J 5, K 17, L 4 (187; many laws
use a second type too, counted here by the first; physics-only plots for laws with no analogue are counted by their type).

**Physics-only first.** Of the 187 laws, 56 have no world to run yet (no analogue, or not measurable). Their physics
graph (with the observed data) can be built before any test, and should be: the list then shows what physics needs even where the
theory is silent.

### The ten that would most help the user judge the theory now

1. **gravity.inverse-square: log F against log R, slope −2, and F·R² flat.** A held dim source, a held dim test body at R 4–18
   (the filmstrip), the pull arrow on each with the 1/R² ghost arrow. Needs `pull@R` (a new test: the current one reads Gauss's
   flux, not the force, §4). It shows at once whether G is Newton out to R 14 and where it bends (the EVEN24 2.3–2.5 slope).
2. **gravity.flat-curves: v(r) with Kepler's falling ghost and the flat ghost (SPARC style).** Test bodies circling at their
   measured speed on the world, beside ghost dots at the flat speed. Reuses the pull@R sweep; a point source is the first galaxy.
   It is the theory's main open aim, and the graph says in one glance whether any reading leaves Kepler's line.
3. **gravity.bending: deflection α against 1/b, with 0, Newton and GR lines.** A tagged train past a held body, its trail and the
   twin's straight path, the exit-angle arc. G's bend-away plots as a blue line below 0: γ = −1 is read off the slope.
4. **em.signs (with em.coulomb): the sign-resolved force against R, like above 0 and unlike below.** The like and unlike worlds
   side by side with drift arrows. "Both attract" is a plain picture: both series on one side.
5. **relativity.c: the x–t diagram with the light cone.** Two runs differing in one ray at the origin; their difference lit on the
   world, the cone as a ghost ring growing a step a tick. News at ~3 steps a tick is seen leaving the ring. Cheap: two runs.
6. **gravity.first-law: x(t) staircase against the straight ghost line** (exists as the `track` overlay). The body and a ghost body
   at its first speed on the world; the gap between them is the speed lost. Build first: no new recording.
7. **gravity.aberration: the pull's aim against the source's present and retarded places, tick by tick** (exists as `aim`). Lines
   from each test body along its pull to the source's line; present dot, retarded ring. With the per-look scatter drawn as the bar,
   since the lag is near the lattice spacing.
8. **quantum.rydberg: the level ladder, −1/n² ghost rungs against the theory's, and E_n·n² against n.** The nucleus's rungs as
   rings over ghost rings that crowd outward. "Evenly spaced, a sink not a well" is seen as rings that do not crowd.
9. **quantum.bunching (with antibunching): g²(τ) with thermal 2, coherent 1, antibunched 0.** Two detectors on the world, each
   coincidence an arc. It settles visually the §10.46 finding (exclusion antibunches a mode), and the same component serves the
   single-emitter law.
10. **relativity.dilation (with gravitational-dilation and redshift): the clock-rate ratio against β, the 1/γ curve and the
    linear-in-β fall.** Two clocks flashing at their internal-update rates, a ghost flash at 1/γ. It is the user's reading of the
    clock as an aggregate (internal update traded for translation), and the graph tells the quadratic start of 1/γ from the
    linear fall the T5a sending gives.

Beside these, three cost nothing and should come with them: `matter.vacuum`, `em.charge` and `em.polarity` as time traces with
bands from `rows`, with the §4 fixes (Σ+ and Σ− apart, pair events, a homogeneity histogram), so the "holds" verdicts are seen to
be non-trivial.
