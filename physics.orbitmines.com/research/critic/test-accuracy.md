# Critic: are the verdicts accurate? (2026-12-28)

This extends `research/test-audit.md`, which covered vacuum, kept, pull@R, flux, coasting and aberration. It covers the
other measured tests (bending, clicks, Doppler, mass–energy, masses), the derive's "holds" that the report shows as sources
disagreeing, and the research verdicts the report carries as "fails". For each verdict I ask five things: is it calibrated
against a known answer, is it settled, does it avoid boundary effects, is it in the dim limit, and is it the proper
configuration (XOR+XOR's nucleus and closed space especially)?

Read from the stored runs in `.data/laws/runs/`, the code in `session/Laws.ts`, `physics/Kernel.ts`,
`physics/World.ts` and `physics/Derivation.ts`, and the research notes. Nothing was rerun, except a hash check
(`/tmp/claude-1000/s/682900924797/scratchpad/crit/bias.mjs`).

## Wrong or unsupported verdicts, ranked

### W1. relativity.dilation, relativity.mass-energy, relativity.momentum (and Doppler's "SR"): holds by definition

- **Where the law is put in.** `physics/Kernel.ts` `deciding` writes the body's speed and stand into the lowering:
  `size := root(m*m + px*px + py*py + pz*pz)`, `stand[s] = m*1024/size`, `ix = px*1024/size`.
  - So v = p/√(m² + p²) and stand = √(1 − v²) are definitions.
  - G.ray's own header says /S.v "is `x.move`, which no Ray here defines".
- **The tests read those definitions back.**
  - `massEnergyTest`'s calibration says so itself: "exact by the definition of v". It judges sent² + v² = 1 where sent is
    the stand.
  - `dopplerTest` and `Derivation.doppler` move a body whose sending is gated by `spare`, which is drawn against `stand`.
    So the √((1+v)/(1−v)) is the lowering's stand again.
  - The derive's dynamics.clock HOLDS rests on the same thing.
- **The emergent measurements disagree.**
  - A1: a packet's turns a tick are flat in κ, 1.01 against √(1−β²) = .35 (hyd §46). It was read through the
    nearest-heading tag rule, so it is weak.
  - T5a: the driven 600-cell's sending falls *linearly* in β, 460 → 195 at β .2 (§10.48). √(1−β²) would give 451.
  - These are measurements on bodies made of the rules. The stand is not.
- **Verdict:** withdraw the "holds" as measured results. Mark them "built into the transport (Kernel.ts `deciding`), not
  derived". This is the user's "derive, never state" (11-20, 12-01). Replace them with
  missing-tests.md A5 (relativity.internal-clock).
- The user's reading, that the clock is internal update traded against motion, is what A5 tests. Here it is written in as a
  Pythagorean formula, not let to emerge.

### W2. gravity.bending, gravity.shapiro, gravity.horizon, relativity.gravitational-dilation: the derive's "holds" rest on the held metric

- **The claim.** The derive's gravity.metric, "Schwarzschild's metric, as a dim clock reads it", gives bending twice
  Newton's and Shapiro, and it carries the old chain: A = 1 − r_s/r, B = 1/A, then light 2r_s/b.
- **The problem.** B = 1/A was already found invalid (memory gravity-critique-audit). The rules give B = A (memory
  metric-from-rules), which is PPN γ = −1.
- **Three independent measurements agree with γ < 0:**
  - light bends *away*, with α ∝ 1/b (field, heading; §10.3);
  - Shapiro is an *advance* (§42);
  - past an intact closed space under XOR+XOR, a beam bends *toward* it (§40). That is a different object: the closed
    space, not a held dim source.
- **Verdict.** For G, gravity.bending is **fails (bends away, α ∝ 1/b, field)**, not "unknown" and not "holds".
  gravity.shapiro is **fails (advance)**. The derive's holds should be marked "from the held metric, not the rules".
  The trains test being "unknown" is right for *its* observable (W8), but the registry should show §10.3's measured sign.
- **Clock-rate side.** Round a held dim source the update rate falls as b/r, with GR's sign, at ≈ 5% of GR's size (§10.43).
  That is "partial", and it depends on which m̄ is used. missing-tests.md A3 removes that dependence.

### W3. em.signs (XOR+XOR, field): the charge part has Coulomb's sign; "both attract" is the box term

- **The setup.** `r8/coul/one.ts`: B (+,+) at +R/2; P is B's x-momentum, so + means pushed away from A. The odd part is
  (like − unlike)/2.
- **The odd part is positive at R 10, 14 and 20:** plateaus 3.05e-6, 1.97e-6, 1.20e-6 (§10.45, §10.50). So a like A
  pushes B away more than an unlike A does. That is Coulomb's sign.
- **The even part** is −1.4e-4 to −3.5e-4. It is 100–300× the odd part, and it grows with R in a fixed box: "a box term"
  (§10.25). "Like and unlike both attract" is that term.
- **Not dim.** b .1 is above the dim range (≤ .02–.04, spec/dim-bodies.md). No linearity check was made.
- **Verdict.** For XOR+XOR, em.signs is **partial: Coulomb's sign on the field's odd part, its falloff R^−1.35 (1/R to
  1/R²), bright bodies, rays unresolved**. It is not "fails". The researcher agrees (2026-12-28).
  - The XOR entry (R4, polarity, R 3–8 in box 24) was read at R ≤ 8, in the near zone, where the force's sign depends on
    direction (test-audit kit finding 5). It is not settled, so treat it as unknown.
- **em.hierarchy** ("ratio .06–.1") divides the odd part by the even part, which is the box term, not gravity. Its number
  is unsupported. The fail (no source of a 10³⁶ ratio in the rules) may still stand, but it isn't measured.

### W4. quantum.bunching (G, XOR): the source is not thermal light

- **The setup.** The stored runs (`.data/laws/runs/quantum.bunching/*`) read the *vacuum's own churn*, through one +x mode
  at one point of a closed 16³ box. There is no source.
- **Why that can't test the law.** g²(0) = 2 is the law for chaotic light: many independent emitters, read by a detector
  inside one coherence time and area. Also, in physics the vacuum gives no clicks, so the vacuum isn't thermal light even
  there. And §10.29 says G's vacuum is driven, not thermal.
- **Capacity is not the reason.** At ⟨n⟩ .38 a two-slot mode could reach g²(0) up to 2P₂/⟨n⟩² ≤ 1/⟨n⟩ ≈ 2.6. "Capped by
  exclusion" doesn't explain the 0.78 either.
- **The calibrations pass, but they calibrate the statistic, not the source.**
- **Verdict.** It is **not posed** as a test of thermal bunching. Re-pose it with a thermal source: N independent dim
  emitters (b .01–.05, the engine's own coins). Use a detector that integrates over a volume of about one packet spacing,
  against a laser-like reference (one bright regular train).
  - The 0.78 and 0.57 are still facts about the vacuum (antibunched churn, §10.46). Keep them under quantum.antibunching's
    notes, not as bunching's fail.

### W5. em.charge (XOR+XOR) holds, but only without a body

- **Exact, and accurate for what it reads** (the audit agrees). But:
  - (a) **No source.** /S.1 makes charge with no debit. The researcher confirmed it 2026-12-28: Σ charge goes 0 → 239 in
    120 ticks with one held b .1 source. A charged body is a charge pump. "Charge is conserved" only holds in a world
    without charged bodies, which is not the law's world. See holes.md H5.
  - (b) It starts at net +.044 and Σ− falls to .0008. "Pairs came and went" is pairs **went**: charge is never made in
    pairs, since "what the vacuum makes has no charge" (XOR+XOR.ray).
  - (c) Global sums only. Add the local continuity residual (missing-tests.md A2).
- **Verdict:** **partial**: kept by the vacuum's rules, made without limit by any charged body.

### W6. conservation.angular (G) fails: it measured a vortex's circulation, not angular momentum

- **What was read.** §39 read a vortex ring's circulation on the *field*. It is gone in 6.6–7.8 ticks *at every size*.
- **Why that doesn't show L is lost.** Viscous spreading would take a time ∝ R²/ν. Decay independent of size is a local
  loss of *coherence*, and total L can be kept while circulation spreads.
- **The ledger.** A8 (§10.47) found L exact under /t, and under /1 in the open box. It did not report /c, /2 or folds.
  - Of these, /c keeps r × u, because a step is along u. /2 lights both ways symmetrically, adding no L about the point.
  - Folds change where a point is. Whether L is kept under folds is the one open question.
- **Verdict:** **unknown**, pending the per-pass L ledger on the rays, in an open box with ≥ 8 steps of margin and settled
  vacuum. If L is kept, the vortex result goes under matter.viscosity ("no rotational rigidity"), where it does matter for
  light (holes.md H1).

### W7. relativity.c: the number is stale, the failure stands on the rules as written

- "~3 steps a tick" is old. Today:
  - the field's twin difference runs at 3√2 a tick (kit finding 4, the lowering's several passes);
  - the rays' front runs at ~1.9 units a tick on ways 48 (§10.18).
- Own-ways creation gives exactly 1.0, but it is held ("Fix first", 12-26 6b). G.ray's /2 and XOR+XOR's /M.2 still read
  `x.lights_around`.
- **Verdict:** fails as written (1.9 c, measured), holds under own-ways (not adopted). Show both readings.
- The field's 3√2 front is a separate fault: the continuous form is not causal at the rays' speed. "All levels agree" is
  broken there.

### W8. gravity.bending's trains test: "unknown" is correct, but the observable is a single-ray pencil

- One way at one point per train per tick. In a vacuum at ρ .2, a ray meets an opposite one within a few steps (692 of 720
  die at /1).
- §10 established that the signal is the *heading*, which is exact, not the identity of a ray. A pencil one way wide
  spreads sideways by diffusion and can't be aimed.
- **Fix:** the beam as a wide plane packet, 6 or more rows. Read the y-heading excess over the twin (as §10.3 did on the
  field), and run it on the rays with ≥ 16 seeds.
- Its calibration (no body, bend 0, speed ≈ c) will still fail as written, because heading drifts at .18 c for a dense
  beam (§10.1). That failure belongs to em.light and em.nondispersion, not to bending. Bending should be judged on its
  sign and its 1/b law at whatever speed the packet has, with that speed reported.

### W9. gravity.no-short-push (G) fails: read in the anisotropic near zone

- The derive's force.short pushes at R 6 and 8. But the kit (test-audit finding 5) shows that at R ≤ 4–6 the pull's sign
  and size depend on direction: axis pushed, face diagonal pulled.
- Nothing in the derive's says names a direction.
- **Verdict:** unknown until it is read on ≥ 3 directions, and on ways 48 (isotropic news, §10.18).
- **Size.** If it is a near-zone lattice pattern a few steps wide, it is a discreteness-scale effect. It can't be compared
  with Eöt-Wash's 52 μm without an SI link (which the theory declines), so it is a prediction at the step scale. See
  holes.md H7: it may be useful as a nuclear hard core.

### W10. gravity.masses (G) fails at 0.277: inertia is defined in the lowering

- "What resists being pushed" is the World's mass, 24·b or set by hand (G.ray's header: "the mass a body weighs (World.ts)
  ... not words of this file").
- Comparing a defined inertial mass with a measured gravitational one tests the definition.
- The measured part, active = passive (`massesTest`), is a fair test: a ratio of two measured pulls, with a two-alike
  calibration. Judge only that part.
- **Verdict:** inertial ≠ gravitational is **not posed** until inertia is read from a kick on a body made of the rules.
  Active = passive is pending its run.

### W11. matter.vacuum holds: from one start only

- Every seed starts at lit .02. "Settles from any start" needs starts at .02, .5 and .9 to reach one ρ.
- Accurate otherwise: the derived ρ is within 3 SE, the ergodic ratio is .99, and it is calibrated.

### W12. quantum.antibunching (G) partial: right physics, wrong source

- Exclusion antibunches a vacuum mode (§10.46). The law is about *one emitter's* light, which was unresolvable at R 12
  (2–4% of the counts).
- **Fix:** detectors at R 3–4 with a twin subtraction of the vacuum's clicks, or tags.

### W13. The XOR+XOR configurations in use

- What the user said a hydrogen atom is (2026-12-25): the nucleus is a small region of non-trivial space with no source
  rules, and the electron is a − region added once.
- EM tests on point emitters with `charge` chosen are G-style configurations. They are useful, but they are not the
  theory's atom.
- The proper configurations, and the tests that need them:
  - em.coulomb, em.signs, atoms.bohr-radius, quantum.lines and chemistry.h2: the intact 600-cell (hyd §29's build, trades
    on, R0 and R1) against (i) an added − region at R 6–14, and (ii) a second intact nucleus, with no-join twins.
  - The 600-cell has no dim setting (§10.51: a bright source, net out 336 a tick at r 4). So "dim" for it means a smaller
    closed space or fewer joins. That axis should be added: the 24-cell, the 120-cell, and a 600-cell with a fraction of
    its joins.
- §45's E2 (attraction kept, 6.7–11.5× weaker with trades, wrapped L 32 box) is box-dominated, as the researcher said. Do
  not quote any R law from it.

### W14. The derive's "holds" that disagree with research

The report flags "sources disagree" on gravity.wep, shapiro, redshift, horizon, a0-cosmic, dilation, gravitational-dilation,
first-law and rays-field.
- **Rule:** a derive holds that rests on the held metric (W2) or on the transport's definitions (W1) must not outrank a
  measurement on bodies made of the rules.
- The report should show the measured or research state first and the derive's beside it, and label each derive holds by
  what it rests on.

## Accurate as they stand (checked)

- matter.vacuum (W11 aside).
- em.polarity (exact, calibrated).
- The masses test's design, for active = passive.
- The Doppler test's calibration, which proves the windows. Its "SR" result is W1.
- The bending test's honest "unknown" and `held` note.

## Kit points to add to test-audit.md's list

1. **Formula.ts `random()` and `noise()` are biased on EVEN24's integer grid.** Net sign +.234 ± .024 on 12³, +.139 on
   24³, +.054 on 40³, with x-planes up to +.60. It is unbiased on half-step grids.
   - The engine's coins (COUNTING `rnd`) are clean: +.002 ± .002.
   - No stored run uses `random()`. Any new start sign must not.
2. **"Pairs came and went"** (the `active` check of `kept`) should check that both Σ+ and Σ− *rise* at some point, not
   just change.
3. **Every judge that reads a force should report its even and odd parts separately**, and the box term's growth with R.
   That would have caught W3.
4. **Bright bodies:** a test whose bodies are above b .04 must say "bright: a prediction" in its verdict, as `massesTest`
   does. Today the Coulomb (b .1), Doppler (b .5) and coasting (b .1) runs don't.

## Second pass (2026-12-28, later): the areas covered thinnest

### W15. nuclear.range (partial, "~R⁻³") and E2's attraction are box-dominated

- §37 and §45(c) read the intact nucleus's pull in a **wrapped L 32** box.
- Without trades, R 10 pulls harder than R 7. With trades, R 7 → 10 falls only 1.26×.
- The researcher's own note says no R law can be read from either. So "~R⁻³" is not a measured range.
- **Verdict:** unknown. The open L ≥ 48 run is needed. It was 3.7 GB and 97 s a tick on the field, so it waits for the
  card, or for the perf agent's ways-48 Field memory fix.

### W16. chemistry.h2 and nuclear.deuteron "fail" from §10.33: that is an upper bound

- §10.33 gives |pull| < 2.7 a tick at R 8 (2σ), < 0.6% of a nucleus's sending, on 3–5 seeds.
- The note itself says it "can't show" whether closed spaces fall by 1/R² or per mass. No expected binding force in the
  theory's units is set against that bound.
- **Verdict:** unresolved, with an upper bound. Not "fails".
- **To make it a test:** compare the bound with the same kit's reading of a known force between the same two objects, for
  example the even (mass) pull scaled from a label body. Without that comparison, "nothing at 1%" has no meaning.

### W17. atoms.degeneracy and atoms.madelung "hold": they hold for the chosen space, not yet by the dynamics

- n² comes from the 3-sphere's harmonics (Fock 1935), and the n + l order from the shape (the Rumer–Fet / SO(4,2) result).
- Both are properties of the 600-cell geometry that was chosen as the nucleus. The report's own words are "holds (shape);
  partial (dynamics)", and spin's 2 is an input.
- **Verdict:** the registry should carry **partial**. A space that was picked holding a symmetry isn't the rules giving it.
  It becomes "holds" if a closed space formed by the dynamics settles into a 3-sphere-like graph, or if the levels'
  *energy order* comes out of the rays on it (elements round 7: "another reading" still open).
- Literature for the article: Fock 1935 (doi:10.1007/BF01336768); Barut & Kleinert 1967 (doi:10.1103/PhysRev.156.1541);
  Kibler 2004, "On the use of the group SO(4,2) in atomic and molecular physics", arXiv:quant-ph/0409108.

### W18. particles.baryon-number "holds": only in isolation

- "An intact nucleus holds jw 1440 in every seed" is over 120 ticks with no probe.
- But every perturbed mode falls onto *one broken attractor within 10–20 ticks* (§45a), and "each electron steps the nucleus
  down one rung and the rung holds" (quantum.lines).
- So the "proton" changes irreversibly whenever an electron reaches it. Hydrogen would wear its own proton down. Physical
  protons survive any electron below GeV energies.
- **Verdict:** partial. The test should bombard an intact nucleus with − regions ("added once") at the rate a hydrogen
  cloud supplies them, and count the fraction intact over ≥ 1000 ticks. Judge baryon number by whether the closed way
  count (jw) or the joins are kept, not by the lit pattern. If the rung change is a level change and is reversible, it is
  an excitation, not a decay. Say which.

### W19. gravity.no-shielding: a prediction, consistent only if ordinary b is tiny

- The catalogue already does this the right way: s ≈ .52–.55·b, with lunar ranging bounding the Earth at b ≲ 8×10⁻¹⁴.
- A second, dimensionless check: the theory's black-hole limit is b → 1. If b tracks compactness (b ≈ 2GM/Rc², 1 at a
  horizon), the Earth has b ≈ 1.4×10⁻⁹, and the shielding fraction would be ≈ 7×10⁻¹⁰. That is above the lunar-ranging
  bound of ~5×10⁻¹¹ (h < 10⁻²¹ m²/kg × the Earth's column of ~5×10¹⁰ kg/m²).
- Whether b tracks compactness is derivable inside the theory: the horizon theorem's b_c and r_s against b. **Test:** read
  r_s(b)/R_body across b ≤ .1. If it is linear in b with the horizon at b ≈ 1, shielding is excluded by about 10×.
- This needs no SI link, only the theory's own compactness.

### W20. Kit check on the new kept v5 (57f8c6c7)

- The neutral start, the known net and the mirrored start are good additions. The mirror checks for a preferred sign
  directly.
- Still open:
  - (a) the world still has no source, so W5 stands;
  - (b) `active` still passes on Σ+ moving in either direction. Require that both Σ+ and Σ− rise at some point, so that
    pairs are *made*. Under XOR+XOR "what the vacuum makes has no charge", so for charge this check should say "pairs are
    only taken";
  - (c) the neutral start puts every ray on a column at the same sign. `sign(mod(x, 2) − .5)` makes polarity domains one
    column wide. Fine for a ledger, but don't reuse it for screening or force tests.

### W21. gravity.inverse-square G, partial (run 2026-12-28T00-32, pull@R on the field, box 52): read the far points only, and the derive's Ḡ is off 1390×

- **Good:**
  - dim (b .05 source, b .01 test bodies);
  - linear (2.054, 2.040, 2.048 and 2.008 at b .05 over .025);
  - settled (windows within 1.1%);
  - twin subtracted;
  - noise 0.53%.
- **The near zone reaches R 8.5.** The isotropy check fails, at a diagonal-over-axis ratio of 1.175 at R 8.5. "Newton from R 8" therefore includes a point the kit itself says is anisotropic.
  - On the isotropic points, R 10 and 12, R²F is 3.43e-5 and 3.32e-5, which agree to 3%.
- **R 16 is the point that makes it "partial", and it is probably the edge.** It reads 2.90e-5, 13% low, and drives the slope to −2.21.
  - It sits at (0, 0, −16) in a box spanning ±26. The edges check reports the nearest read place at 9 steps from an open end, with a margin of 4 wanted.
  - The audit found flux reads still moving at about 8 steps from the ends (+6% from box 24 to 30). In pull@R v1, R 12 at 6 steps from the end read 12% low.
  - Box 64 (or 72) must agree at R 16 before it can be judged.
- **The magnitude is off by 1390×.** "R²F is 1390.085 of Ḡ m̄ m̄′" with the derive's Ḡ = .000446, m̄ = .0162 and m̄′ = .00323, read as Φ₀ far out.
  - The audit proposed this as a calibration ("R²F within 10% of Ḡ m_S m_T"). Here it is printed but not judged.
  - Either the derive's Ḡ uses another mass unit, or the derive's "HOLDS" for the inverse square is wrong in size.
  - There are now four different mass readings in use: hand mass, 24·b, 6.65·b in the bending judge, and Φ₀ far out. Until one is derived and used everywhere, every "fraction of GR", "a₀ in units of" or "Ḡ" number is unsupported.
- **Only the field level was measured.** "All levels agree" isn't tested. Running the rays at b .05 needs about 100 seeds (audit), so use the card.
- **Verdict:** Newton's shape holds at R 10–12 to 3%. R ≥ 14 is unresolved (edge). The 1390× magnitude is a fail of the derive's Ḡ, or of the mass units, and needs reconciling.

### W22. gravity.gauss XOR, unchecked (run 2026-12-28T00-20, flux v6): the straight-ray calibration is mis-designed, and every shell sits in the near zone

- **The calibration fails for a reason in the kit, not in the theory.** "Rays straight out" reads 0.102, 0.149, 0.0981 and 0.146 at R 4.26 to 8.50. That is an even/odd alternation of ±20%.
  - With only /c and /S.1, a point source makes 24 straight beams, not a smooth 1/R² current.
  - Dividing each shell by Σ 1/R² over its points is the right weight for a smooth field. For beams it is the wrong weight: they cross the round(R/√2) shells at a few points, axis families on some shells and diagonal families on others.
  - For straight rays, the exact quantity is the *count of rays crossing* each closed surface a tick, unweighted. Every ray crosses every enclosing surface exactly once.
  - Fix: calibrate the crossing count, or keep the density reading and calibrate it on the field with /c, /S.1 and /t (refraction smooths the beams). The second is the reading the user's /t was for ("to spread from a discrete setting at 1/R²").
- **Every shell read is inside the near zone.** It reads R 4.26 to 8.50. The inverse-square run's own isotropy check fails at R 8.5 (1.175).
  - The two shells that converge (R 4.26 and 5.65, box 30 against 36) already differ by 11.4%. That is the near zone, not screening.
  - Gauss needs shells at R ≥ 10 in a box ≥ 52, as pull@R has.
- **Not dim.** b .1 is bright.
- **Verdict:** unchecked is correct, but for the wrong reason. Rebuild the calibration, read R ≥ 10, and use b ≤ .05.

### W23. matter.vacuum G: the rays sit above the field in both runs

- **Run 2026-12-27:** rays .19907 ± .00043, against the field's .19787, which is +2.8 SE.
- **Run 2026-12-28:** rays .19879 ± .00037, against the same field value, which is +2.5 SE.
- Each run passes "within 3 SE" alone. Pooled, the rays are about 0.5% (≈ 3.7σ) above both the field and the derived .197869.
- This is small, and of the size of the known correlation residual (consistency.discrete-continuum). It should be stated
  as a measured rays–field offset, not hidden by a per-run 3 SE bar.
- The single start (.02) still stands (W11).

### W24. Checked after d60c78e8 (the test builder took W1, W3, W5, W20, W21 and W22)

- **kept v6:** em.charge and em.polarity now "fail where a body is". One held b .02 body sending + makes charge (+0.45 a tick) and polarity (+0.42 a tick), with nothing debited. "active" now tells pairs made from pairs taken. This is correct, and the user's decision on what a body's charge is stays open (H5, H12).
  - In the polarity case the body sends + on every way. A body whose polarity is the engine's coin per way would be the neutral-body control. Add it beside the + body, so that "fails" is shown to come from a net-signed body, not from any body.
- **pull@R v5:** judged from the first isotropic R and only to R 12. It reports Ḡ_eff as consistency with the derive, not as an independent check. Correct.
- **flux v7:** R ≥ 10, box 56 against 52, b .05, and a /c + /S.1 + /t calibration. Correct.
  - One caveat: /t on its own (with no /1 or /2) may not keep the count when trades act on beams. The calibration's own "2% off one value" will show whether it does.
- **news (relativity.c):** two copies on one seed. The coins are keyed by (seed, tick, rule, index), so a difference spreads only causally. Calibrated by /c alone. Correct.
  - On the field, any difference counts, so it will read the field's 3√2 front (kit finding 4). That is the levels' disagreement, and it should be reported as such, not as the speed of news.
- **matter.viscosity holds:** "a viscous fluid" holds (ν ≈ .15 for every shear). But the law's sharp claim is that a gas's viscosity doesn't depend on pressure (Maxwell 1860). It can't be tested, because the vacuum has one density, ρ .198, and no knob. Mark that clause "not posed".

### W25. Batch 4 (b215669a, 7f220b02, 788a447d): the angular and charge-continuity ledgers are sound; the XOR+XOR /c split is not

- **conservation.angular:** the ledger is sound.
  - /c keeps r × u along u.
  - /2 lights x ± e with ± e, which sums to 0.
  - /M.1 pairs across an edge sum to 0.
  - /t acts at one point.
  - A bounced pair's reversal sums to 0, and the open ends' terms are counted.
  - G's result overturns the vortex "fail" (§39 was coherence). Run it once more, in 24³ for 40 ticks, and report the end terms' share.
- **conservation.charge-continuity:** sound.
  - /M.1's j nets ±1 per point across a pair, so the residual is exactly 0.
  - The body calibration is right, and "made by /S.1 at the body" is the finding.
  - Open: /c's locality under darkc, where the residual sums to 0 but where it falls isn't resolved.
- **The XOR+XOR /c split into charged and uncharged rays:** not sound.
  - Bounces are carried out in /c (behind.steps). Mixed pairs that reverse, either charged with uncharged under R1 or alike pairs of unequal charge, move ±2u between the parts while keeping the total.
  - So "uncharged = the landing" and "charged = steering" both hold bounce transfers.
  - **The exact split:** per ray in /c, record the old, the intended (before the landing) and the final way. Then Δh = Σ(intended − old) + Σ(final − intended): bounce (exactly 0 over pairs, a check), steering and landing.
  - No twin is needed. A steering-off twin diverges from tick 1, so it can't attribute anything.
- **Steering must count in the verdict.** No field momentum exists in the rules, and stores are excluded by the user.
  - XOR+XOR heading and L are **partial**: steering rotates the charged heading, zero-mean (§10.44).
  - The landing's loss is a named lowering reading. The alike-pass fix removes the identical-alike class: identical alike rays bouncing are the same state as passing through.

## W26 quantum.tsirelson v1 (5c676634, 0815fabd), 2026-12-28: sound bound, underpowered for signalling, and a different setup from H6

- **It does not contradict H6.** H6 rests on §10.39. That run used the XOR+XOR 600-cell nucleus split into two mouths, with charge −1 probes, outcome = closed-way + polarity, and 96 seeds. Its signal was a *raw-count* shift (A|b 3.1σ at K 16, one-sided). The new test uses G with plain hand-joined vacuum mouths of 13 points. Its outcome is the lit-way count, binarised at the median, with 24 seeds. That's a different theory, mouth and observable.
- **Power.** With 24 seeds, a sign marginal's shift has se ≈ √(2/24) ≈ .29. Reaching 3σ needs about 43% of outcomes to flip with the far setting. §10.39's effect, scaled to 24 seeds and binarised (×√(2/π)), is ≈ 1.2σ. So "≤ 2.1σ" is what H6 predicts, not a refutation. The far-setting calibration (deterministic signalling, 400 a pair, 20σ) checks only the code, not the power at the effect's size.
- **The test throws away its best tool.** The coins are keyed by (seed, tick, kind, index), as in generated run.ts rnd. Every setting pair also reuses the same seeds. So A's points evolve identically under b = 0 and b = 1 until news from B arrives. A **paired** statistic is then exact: count the seeds where A's raw lit count differs between b settings at the same a and K. Any nonzero count is causal signalling, with no noise floor. The unjoined twin gives the lattice's arrival K (8 steps). Joined minus unjoined arrival is what the joins carry. "Exactly 0 at K 1–2" is this already, seen through a coarse lens.
- **Verdict: partial / unchecked on signalling.** The CHSH bound (|S| ≤ 1.50 < 2) is sound, and it's expected of a graph-local automaton read before news crosses (hyd §36.2). "No signalling" isn't shown.
- **Asks:**
  1. Add the paired difference count on raw counts per K, joined and unjoined.
  2. Raise to 96 seeds, or calibrate power with a fake that has a 15% flip rate at n = 24.
  3. Run the proper XOR+XOR configuration: two-mouth nucleus, charged probes, closed-way + outcome (W13). That's H6's own setup.

## Runs landed 2026-12-28 00:57–01:39 (checked)

- **gravity.inverse-square v5, G** (0d873c7c…): **partial is right.**
  - R²F is 3.43 and 3.32e-5 at R 10 and 12. Isotropy is 1.035/1.032, linearity 2.04/2.05, and it sits at 0.946 of Ḡ_eff·m·m′.
  - The judged window is two radii, a factor of 1.2 in R, so the stated slope −2.18 carries no information. The says should drop the slope or widen the window: box 64 for R 16, as it already notes.
  - The second "calibrated" check (half the source) has value 0 and ok true. Its number isn't reported. Show the ratio, or drop the check.
- **em.charge v7, XOR+XOR:** fails only where a body sends charge, which is H5 and the user's open decision. With no body, charge is kept. The neutral-start vacuum annihilates its charge away (Σ± .10 → .005), consistent with "what the vacuum makes has no charge". The neutral-body control (+/− on opposite halves) walks at 28–32% of the + body. That's the "sends only onto dark ways" effect, worth its own line in the article.
- **em.polarity v7, XOR:** the mirrored run differs by up to 3.1σ against a 4σ bar. With about 60 reads, a maximum near 3σ is expected, and the creation coin isn't mirrored, so it's not evidence of a sign bias. Fine.
- **conservation.charge-continuity, XOR+XOR:** as W25. The only charge made is /S.1's, at the body (15 over 30 ticks), and the calibration finds it at the body's point.

## Third pass: optics, thermodynamics, cosmology (2026-12-28)

### W27 gravity.hubble "partial, coasts at L ∝ t, q = 0, H₀t₀ = 1" rests on the edge reading (corrected 2026-12-28)
- **Citation fixed.** The article (orbitmines.com/src/routes/Physics.tsx) does *not* say the growth adds no distance between bodies. That quote came from critic-round1 §12, which quoted an older fixer-round-1 draft. The live article's l.484 and l.561 both say "L ∝ t, q = 0, a world that coasts". I withdraw the "no v = H d" point as a citation. It is still unmeasured: no test reads the distance between two bodies.
- **l.561 makes two claims, which need separating.**
  1. **"Counting points … a steady 1.17 steps a tick: L ∝ t."** This is §9.5: the radius of a cloud spreading from one point into an empty box, r = (3n/4π)^{1/3}, moving at EVEN24's mean step. That's the light front entering empty space. It is not a scale factor, and it can't give q.
  2. **"Once a box is full, room keeps being made everywhere inside it … each point makes room at a steady rate."** This is §10.26's bulk measurement, and it is real. But its conclusion, "so the world still coasts", doesn't follow. At fixed points, room ∝ t. §9.5 takes the size from a count as a volume, r ∝ n^{1/3}. On that same convention, room as a volume-like count gives a ∝ room^{1/3} ∝ t^{1/3}: H = 1/(3t), q = +2, which decelerates. That matches gravity.cosmology's "decelerates" and the older draft's "L ∝ t^{1/3}, q = +2".
  - It would coast only if a point's room were a *length*, which nothing in §10.26 states. One of the two readings has to be named. Under either, the edge-front's L ∝ t is not evidence.
- **Verdict: partial isn't supported.**
  - If room is volume-like, gravity.hubble and gravity.cosmology agree on q = +2. That's a fail against q ≈ −0.55 and H₀t₀ ≈ 0.95, by 1/3.
  - If room is length-like, it coasts, and H₀t₀ = 1 is partial.
  - Ask the user or the rules which. Then the test: two free dim bodies in a settled wrapped box, their hop distance against t, beside the room's growth.

### W28 em.light "fails: the vacuum's response is damped" reads the wrong observable for this theory
- Light here is aggregate packets (spec: light-is-aggregate). A damped linear density response doesn't exclude light. The test is a packet's group speed, spread and survival against distance in a settled vacuum.
- em.nondispersion's "dense beams 0.18c, sparse ~0.02c" already is that measurement. It's a real fail of one-speed-at-every-energy, if beam density stands for energy. In the theory, energy sets packet spacing, not beam fill, so the test must vary the spacing at a fixed fill.
- **Ask:** an em.nondispersion test on packet trains of spacing 2–16 at a fixed fill, reading the front's and the centroid's speeds. That separates c (the front, one step a tick by construction) from the energy's speed.

### W29 em.diffraction "partial" should be fails on G. The untested route is XOR polarity
- §10.17: on G's field two slits give exactly the sum of two singles, which is no interference and a fail. "Partial" overstates it.
- **The one mechanism in the rules that can cancel is XOR's /M.1:** opposite polarities annihilate, which is literally destructive interference. A packet train with alternating polarity, period λ, through two slits should give dark bands where the path difference is λ/2: opposite polarities meet and fold. Alike polarities bounce at λ, which gives a bright band of different kind.
- This needs the rays level, since the field can't carry the correlation (§10.17's own argument).
- **Test design:** XOR, rays, the §10.17 geometry, a train of alternating ± packets, period 4–12. Read the screen for minima at y_n = (n + ½)λL/d. The twin is the same train with all polarities alike. The calibration is a single slit.

### W30 em.reflection, unknown: predict a fail at one bounce
- In XOR+XOR a bounced ray reverses (/c's behind.steps), so a ray hitting a wall goes back along its way. That's retro-reflection, not angle-in = angle-out.
- Specular reflection would need the wall's normal, which no rule reads. An aggregate restoration via the wall's surface ways is possible but not expected.
- **Test:** a beam at 45° on a held slab of alike polarity. Read the angular histogram of the outgoing heading. Specular, retro or diffuse decides it.

### W31 thermodynamics: two verdicts are mis-posed, and one cheap law is posable
- **thermo.zeroth partial: "ρ∞ is unique" isn't the zeroth law.** The law needs a temperature-like quantity that two bodies, each in contact with the vacuum, agree on, transitively. Pose it as follows: two dim bodies with different starting heading spreads each sit in the vacuum. Read whether their heading variance converges to one value. Per §10.15 they heat without bound, so it fails, or is not measurable because no temperature exists. Also, the [T] flag in a scan of Laws.ts matches a neighbour's text. thermo.zeroth has no test.
- **thermo.fluctuation-dissipation "not posed" should be fails by implication.** §10.15 gives kicks with no bound, and §10.19 gives no drag. Noise without dissipation is the FDT's violation (an infinite effective temperature), not its absence. Einstein's D = μkT with μ = ∞ (no drag) and finite D can't hold.
- **conservation.second-law partial: "settles from any start" isn't entropy non-decrease.** Read a coarse-grained entropy, Shannon over local way-occupation patterns per point, tick by tick from far-from-settled starts. Check that it's monotone. Note that the near-injective tick map (§10.21) allows a fine-grained entropy that is nearly constant. Only the coarse one should rise.
- **thermo.fluctuation-theorem is posable now and cheap.** The vacuum is a driven steady state (§10.29), which is exactly the Gallavotti–Cohen setting.
  - σ is the time-integrated x-heading current through a plane in a wrapped box over a window τ. Use many seeds, which are cheap.
  - Test ln[P(σ)/P(−σ)] ∝ σ, linear with a slope independent of τ at large τ.
  - Refs: Evans, Cohen & Morriss 1993 (PRL 71, 2401, doi:10.1103/PhysRevLett.71.2401); Gallavotti & Cohen 1995 (PRL 74, 2694, doi:10.1103/PhysRevLett.74.2694); Collin et al. 2005 (Nature 437, 231, doi:10.1038/nature04061), the RNA check the catalogue cites.
  - In an isotropic vacuum the mean current is 0, so the test is trivially symmetric. Run it under a held gradient: a source at one end and an open end at the other, so there is a net current.

## W32 gravity.hubble v1 (c323aab9), 2026-12-28: the hub distance isn't the distance the rays travel; "fails" should be "not posed"

1. **The hub distance doesn't follow the lowering.** In Kernel.ts a fold (`swallow` → `_fold`) only writes `into[v] = n` and moves v's density onto n. Transport is still `opposite[across[r]]` on the fixed lattice. No /c, /1 or /2 kernel reroutes v's ways through its hub, and v's ways keep carrying rays as before. So the BFS that gives a hub its members' links measures a graph the dynamics don't move on.
   - The rule text (`a.vertex.fold(b.vertex)`) does say two points become one. "Gravity lives in the folds too" supports reading folds as geometry.
   - So the rule and its lowering disagree about what a fold does to links. That's the finding, and it's a lowering question for main and the user: should a fold reroute transport?
   - The operational distance the theory has is **radar distance**: the ticks for a ray, or a lit front, sent from A to first arrive at B, and back. On the lowering as it stands that's fixed by `across`, so nothing recedes or contracts.
2. **"Settled" applies to two different things.** `start: { lit: '.197869' }` puts the *lit* density at ρ∞ but starts the fold structure at zero: every point standing, no densities. matter.vacuum's plateau is the lit count, and it can settle while the fold or density sector is still transient. So there's no contradiction and no measurement error, but **every test that starts from `lit: .197869` and reads anything fold-dependent within a few hundred ticks is reading a transient.** That covers standing points, density and room, `alive`/`there`-gated rules, fold offers between standing points, and anything mass-like built from density.
   - Twin subtraction cancels the transient only when both arms share it, so the bright-body arms are at risk.
   - The fix: settle the fold sector before reading. Run to a plateau of the standing count, or start from a stored settled state, and report how long it takes. Fewer standing points means fewer fold offers ('standing points' reading), which may yet move ρ∞. Recheck matter.vacuum's plateau at t ≫ 160, alongside the standing count.
3. **The verdict.** "Fails" isn't supported. The contraction comes from the hub reading, which the dynamics don't use, and the radar distance on the lowering can't change. Before the fold reading is decided, this is **not posed**: what does a fold do to distance? I'd keep the hubble entry at not measurable, as 5a6902c7 had it. Note that if the user does adopt folds as geometry, the hub result says the world contracts uniformly, the same with and without creation. That's a fail against expansion, and a strong one.
   - Check the "same with and without creation" result: marks 8 → 3 in both. That suggests the hub distance saturates early, when the folds' first sweep merges neighbours. Report the time series, not just the endpoints.
4. **Density as distance.** Room is Σ density over hubs, and density grows by one at each `grow`, at every annihilation. So "room" is a cumulative count of annihilation events (plus what folds moved in). That's why it rises linearly. Whether it's space is the user's reading ("tick length is undefined"; more-vacuum-near-mass). Three readings would give a distance, and all are cheap to compute on the same runs:
   - (a) **Room as a length of the links:** Dijkstra with hop weight (density[u] + density[v])/2. Coasting if uniform.
   - (b) **Room as a volume:** weight density^(1/3). That gives a ∝ t^(1/3).
   - (c) **Room as parallel ways (more paths):** this *shortens* resistance distance. Read the effective resistance between A and B with conductance ∝ density.
   - Only (a) and (b) can give recession. If the density grows uniformly they give the same v ∝ d with H = (1/d)(dd/dt), so the test also needs the spatial profile of density: is it uniform, or does it grow more near bodies?
- **Ask (the test-builder):** add radar distance, weights (a)–(c), the time series, and the standing count to t 600. Keep the state not measurable until the fold-geometry reading is decided.
- **W32 amended, 2026-12-28.** The fold reading is already decided (spec/answers.md §7, 12-08): "A is good", meaning the hub takes over the folded point's edges and edges never cut. That's not a question for the user.
  - Under it, a ray on v's ways is on the hub's ways, so the lowering's fixed-lattice transport is consistent. A ray crossing a hub keeps its line.
  - The hub BFS is the topological count of the same reading. It isn't how far a ray goes. The verdict must rest on **radar distance**: the ticks for a ray from A to reach B along its line.
  - On the lowering that can't change, so expect no recession. That gives hubble **fails** (no v = H d) on the measured radar distance, provided the radar test confirms it. It doesn't come from the hub contraction.
  - Points 2 and 4 stand: the fold sector's transient, a start from a settled state, and the three density weights as comparison readings.

## W33 The standing share agrees across levels, and the fold transient is short (2026-12-28; crit/stand.ts on the tests worktree f1bd55d4, G, cube 12 closed, start lit .197869, seed 1)
- **Where the field keeps it:** the field's standing share is **1 − away[n]** (Field.ts `_away` and `_back`, under folds 'standing points'). It isn't `into`/`there`, which the field never writes, and that is why "the field's standing never changes" was read. Its `space` list is the density-like store, so it's no standing count either.
- **Measured** (fraction of points standing):

  | t | 0 | 10 | 20 | 30 | 40–120 |
  |---|---|---|---|---|---|
  | field, 1 − ⟨away⟩ | 1 | .4397 | .4213 | .4204 | .4204 (flat) |
  | rays, into < 0 & there | 1 | .4392 | .4190 | .4120 | .404–.431, mean .416 ± .008 (t 30–120) |

- **The levels agree to about 1%:** .4204 against .416 ± .008. Answers l.163's .594 and .577 (editor de238075) predate later engine changes to the fold (made local, settled at the pass's end). They agreed with each other then and agree now, at a lower share. That l.163 line should get a dated note: its numbers are superseded, and the agreement stands.
- **W32 point 2, revised:** the fold sector's transient is about 20–30 ticks, not hundreds. Tests that settle 40 or more ticks before reading are past it. The 16-box's "still falling at t 160" (4096 → 1657 = .405) sits in the rays' ±.01 scatter at the plateau, so it's noise, not a drift. The "every fold-dependent test is on a transient" warning applies only to reads before t ~30.

## W34 Overnight batch, 88 stored runs from 01:39 to 04:03 (2026-12-28): ranked

1. **gravity.first-law XOR "holds" is wrong. Read alone, its field result makes it look fine.**
   - **Field:** it keeps 104.4% of the kick.
   - **Rays:** the kicked body goes 0.47 ± 1.25 beyond its resting twin in 40 ticks, against 15.35 by transport, so the rays lose the kick entirely. The two levels disagree by more than 10 SE.
   - **The verdict should be fails** (the first law fails on the rays, and the levels disagree).
   - **G "fails" is right, but:**
     - its rest floor fails (it drifts 5.30 ± 1.39 at rest, 0 wanted);
     - the field's 143.6% is the anti-drag (H2);
     - the judge must also read the rays' result.
2. **relativity.c XOR and XOR+XOR: "partial, slower than a ray" is a measurement error.**
   - **The seed reading 0.00:** of the two seeds, one reads 1.82 and the other exactly 0.00. A seed whose lit ray makes no difference at all is a no-op edit. With lit .197869, about 20% of the chosen ways are already lit, so lighting them changes nothing. The 0.91 average comes from one real seed and one null.
   - **The real reading:** 1.82 hops a tick, so news outruns light, as on G (1.44/1.61). The verdict is fails.
   - **Fix:**
     - choose a dark way, and assert the edit changed the state;
     - use 8 or more seeds;
     - drop the seeds where nothing differs, and count them.
   - **The identical XOR and XOR+XOR says:** these are not the same world run twice (see 6).
3. **gravity.gauss G v7 on the card: "unchecked" is right, but the says misreads the fall.**
   - **The card is not the cause:** the CPU cross-check gives max |Δ| 3.8e-6 over 20 ticks. That covers only the first 20 of 240 ticks, so extend it into the read window.
   - **The open-box twin isn't stationary:**
     - with no body, the outward flux through the shells grows as about R^3.2 (0.066 at R 4.3 → 8.8 at R 19.8);
     - it rises 11–25% between the two windows, while the lit density is flat;
     - the open box's vacuum acts as a uniform net ray source drained through the ends, and that source is still growing at t 240.
   - **The body's excess, which is what Gauss judges:**
     - in the open box it fits Q − sR³ with Q ≈ .0159 and s ≈ 5.5e-7: .0150 at R 11.3, .0124 at R 18.4;
     - Q matches the wrapped box's .0161, where "images off" took out a uniform sink;
     - **so both boxes show the same thing:** a volume-distributed sink of the body's excess. That's the vacuum's regulation of extra rays, not the card and not a weight error.
     - For Gauss this is a real, physical violation (a screening-like volume term), not "unsettled noise".
   - **Asks:**
     - fit Q − sR³ and Q·e^(−R/λ) in both boxes;
     - read s against b (it should be linear) and against box size;
     - the clean, stationary check is the wrapped box (window ratio 1.000).
4. **em.signs.**
   - **XOR "partial" is right:**
     - the odd part is 4.08e-8 with Coulomb's sign, settled to 0.6%, linear at 2.04;
     - the even part, toward A at 4.7 times the odd, sets the direction;
     - in XOR the polarity-blind part is the bodies' gravity-like pull, so it also says the electric part is not ≫ the gravity part (em.hierarchy).
   - **XOR+XOR "unchecked" is right, and the failed check is the plateau:** the odd part moved 4.84e-8 → 6.51e-8, 29.6% between windows, against a 10% bar. Run to 240 or more ticks.
   - **Notable: the XOR+XOR even part is AWAY, +7.9e-7, 14 times the odd. In XOR it is toward A.**
     - A charged ray doesn't annihilate with the vacuum's opposite-polarity charge-0 rays (1 + 0 ≠ 0). It bounces, so a charged body's sends act as a pressure that pushes every other body away.
     - **Test:** a charged A against a neutral B. If the even push stays, it's a charge-blind pressure of charged emission.
   - **One radius only:** D 10 is at the near zone's edge (W9). Add D 14.
5. **tsirelson v2: the paired count is in the says, and it's decisive.**
   - **The joins do carry the far setting at K 1:**

     | | joined, Alice / Bob | not joined |
     |---|---|---|
     | G | 4/10 of 192 | 0/0 |
     | XOR | 4/2 | 0/0 |
     | XOR+XOR | 4/28 | 0/0 |

     That's influence through the joins. The binarised marginals stay under their 0.43 floor, so partial (|S| ≤ 2, no signalling detected) stands as stated.
   - **Full power, ask:** use the paired mean of the raw counts, Alice(a, b=1, seed) − Alice(a, b=0, seed), with its paired SE. That's the signalling test at full power. The floor of the sign means is far weaker than it needs to be.
   - **Lattice arrival:** without joins the far setting arrives by K 2–3 across 6 hops (14/192 at K 2, 140/192 at K 3), at 2–3 hops a tick. That's relativity.c's news faster than light, seen again.
6. **XOR+XOR without charge or a nucleus duplicates XOR, digit for digit.** These runs give identical values on both:
   - matter.vacuum .214779;
   - masses .336838;
   - bunching .571877;
   - antibunching .593198;
   - ballistic 1.125285;
   - relativity.c .912059;
   - tsirelson's unjoined counts.

   With charge 0 everywhere, /M.1's gate 0 + 0 = 0 annihilates as XOR does, /M.2 has no joined ways (k = 0), and /c has nothing to steer. So **none of these tests XOR+XOR** (W13). Mark XOR+XOR's results "as XOR, no charge or closed space in the setup" until a proper configuration runs: a nucleus, charged sends, joined ways.
7. **gravity.hubble v1 "fails" on all three theories:** per W32 and its amendment it must be judged on radar distance. The hub contraction (−5) isn't the verdict. Hold it at not measurable until the radar version runs.
8. **Minor:**
   - masses XOR's dim pairs are off by 34% while the bright pairs are off by 0.6%, the reverse of G. That's suspicious, so check the plateau and seeds: polarity's odd part could load the dim pairs.
   - mass-energy's "holds" is still the lowering's own size relation (W1/W10). Label it as circular in the says.
   - heading and angular on XOR "fail" through /c's landing, which is a lowering reading. The says already says so, so it's fine.

## W35 d6ec71ed: second law, fluctuation theorem, nondispersion, reflection (2026-12-28; from the stored out-*.json)

- **conservation.second-law G "fails" is an artefact of the entropy chosen.**
  - Σ h(ρ) is the Boltzmann entropy relative to the *uniform* measure, so it peaks at ρ = ½. That's the right H-function only for dynamics that preserve the uniform measure (reversible, a permutation). G's dynamics is driven and merges states (§10.21), and its stationary state is ρ∞ ≈ .2. The all-lit-½ start must fall in S by construction.
  - For a Markov dynamics the H-theorem is that **the relative entropy to the stationary state, D(p_t ‖ π), doesn't increase.** The coarse form per slot is D = Σ [ρ ln(ρ/ρ∞) + (1 − ρ) ln((1 − ρ)/(1 − ρ∞))], which is h(ρ) minus a chemical-potential term μρ with μ = ln(ρ∞/(1 − ρ∞)). In other words the vacuum is in contact with a reservoir (creation), and the right potential is the grand one.
  - **Caveat:** monotonicity is guaranteed only for the full state's distribution. A coarse marginal D can ring, as overshoot or spin-echo does. So judge the seed-averaged coarse D against the full-state bound. A rise in it is evidence, not proof.
  - **Ask:** replace S with −D relative to ρ∞, averaged over 16 or more seeds. Judge monotone within noise.
  - **Expected:** the half-box and all-½ starts become monotone. The +x-headings start overshoots ρ∞ (10% → 21.7%), and it's the one to watch.
  - **The verdict stays "not posed"** until rerun.
- **thermo.fluctuation-theorem:** the seed-to-seed currents (−0.75, 20.4, 53.5, 45.2 a tick over 5000 ticks) look like **broken ergodicity**, not a short run. That's what 5000 ticks with each seed staying put suggests, but test it.
  - **Likely mechanism:** in a 4×4 cross-section, self-sustaining lanes form. A lit line relights straight on through /2 creation, and /c-alone streams 96 a tick from the held end. How many lanes survive the vacuum is then fixed early, per seed.
  - **Tests:**
    1. each seed's current in the first and second halves, to show it's steady within a seed;
    2. cross-sections 8×8 and 16×16. If the multiplicity goes as the width grows, it's a narrow-bar artefact;
    3. a seed-to-seed spread against time, falling or not.
  - **For every transport law** (Fick, Ohm, Fourier, Onsager): check that seeds agree, or the "one law" is ill-posed. Only seed 0 (−0.75) is near the diffusive expectation for a held gradient, and it's the one with backward windows.
- **em.nondispersion G "partial":** the centroids are fine, but **the front is a threshold artefact**.
  - The front is the farthest x whose excess is at least 5% of the current top. For a spread train (s 16), the early pulses far ahead have decayed below 5% of the newest one near the source, so the front sits on the newest pulse and reads 0.000 c. The 100% front spread is that, not dispersion.
  - Drop the front, or define it per pulse (tag each pulse, or subtract the train without its last pulse).
  - **The centroids** (.209, .210, .209, .196 c, and the same at half fill) are one speed to under 1% for s 2–8. The s 16 value is under suspicion from the same window effect: the 30-tick window after the last pulse has the earlier pulses already near their saturation.
  - **The real finding is the speed: energy moves at .21 c, not at c.** That's em.light's failure, not dispersion. Say that in the verdict.
- **em.reflection G "not measurable": I suspect the tag tracking.**
  - In 28 ticks not one of 160 tags got beyond its starting x 3, even by diffusion. Yet on G news moves at 1.5 hops a tick (relativity.c), and heading packets do travel and bend (gravity.bending).
  - "688 times passed on to the nearest newly lit heading" points to the hand-off choosing ways at the same point, or behind it, every time a tag's ray is folded.
  - **Asks:**
    - a no-wall run with the tags' mean x against t;
    - a histogram of hops per pass;
    - the share of hand-offs that point backward.
  - If the tags truly don't advance, then light on G's rays doesn't propagate at all, which is a much bigger claim than "diffusive". It would have to agree with relativity.c and bending.

## W36 Landed on main (2026-12-28): the ledger fix 1e4b7cc1, hubble v2, the researcher's notes §9–11

- **1e4b7cc1, the ledger: accepted.**
  - **Field.ts.** `_hset` now reads the sets after the lights. `_hand` lands in the room the lights left, so a draw never competes with a light. That's the reorder W-review asked for. The field's net polarity is 0.000 every pass, and the light-event nucleus reads jl 1440 on both levels.
  - **Kernel.ts.** The bare-if case is fixed and covered by test/hand.test.ts.
  - **Space.ts `part`.** A parted link is gone on both sides, and the point's remaining ways are re-paired "most opposite first".
    - Pairs that survive intact (dot −1) re-pair with each other first, so straight lines are kept.
    - Only orphaned ways get new partners, and those may not be geometrically straight. A ray passing through then turns at the nucleus's boundary.
    - A way left over becomes "a line alone" (opposite = itself), so a ray straight on through it goes back the way it came, a reflection.
    - Both are readings that DEG-is-dynamic forces, but they should be recorded in spec/answers or AGENTS as the lowering's reading of `part`, with the date.
  - **Measure.ts.** It now has `settle` and a universal folds-plateau check at 2%. That's what W33 asked for.
- **gravity.hubble v2 (stored 05:56): "partial, the marks recede" isn't supported.**
  - Radar reads 4.5 at t 40, then 5.5, 5.5, 6.0 at t 200, 400 and 580.
  - t 40 is inside the fold transient: standing settles only from t 60, per the run's own check. After that there's a single half-tick step at one read, on one seed, at a resolution of 0.5 tick.
  - Radar measures distance divided by news speed. The no-creation arm (26.5 → 41) shows news speed depends on the vacuum's state, so a 9% change can't be told from recession without a speed control. Light a third mark at a known hop distance as a ruler, or report news speed on the /c-alone baseline.
  - **Verdict: fails or partial isn't resolved.** Radar is flat within ±0.5 tick over t 60–580, which is "no recession resolved" (fails, if it holds over 8 or more seeds). Ask: 8 seeds, mean radar with its SE per read, and the ruler.
  - **Noticed in passing:** density near A is 2284 at r < 2, against 1808 and 1955 further out. More room near a body ("more vacuum near mass")? It's one body and one seed, so it's a lead for a dedicated test, not a result.
- **Notes §9 (levels gap 11–15%): fine.** The Jensen term (E min ≤ min E: 520.9 against 552.2, about 6%) is a clean, measured correlation the field could carry. The rays are still rising at about 0.15 a tick at t 400 (503.5). Some of the open 5–9% is likely the rays not having settled, so read to t 800 before calling it open.
- **Notes §10: fine.** R2 equals R1 bit for bit only because no two charged, opposite rays ever meet in that setup. So it is *uninformative* about R1 against R2, not evidence that they agree. The notes say so.
- **Notes §11, no cloud: the measurement is sound, but frame it.**
  - Under hpm the − charge leaves on lattice rays at the hand-back. In a wrapped box, any unbound charge ends uniform: the −.012 a point × 10129 ≈ −121 checks out. So "the extent of the cloud is the box" is just "unbound" on a torus.
  - The informative number is the near profile: −.014 a point at r 4 against −.012 far. The test is whether anything gathers there. To say "not held" cleanly in place of "spreads over the box", it needs an open box (where unbound charge is lost) and the profile's time constant.
  - Agree with the conclusion: a pull between opposite charges is needed first (the Coulomb plan, P1/P2).

## W37 The test-builder's W35/W36 changes (worktree, 2026-12-28)
- **The second law, on D to ρ∞: accepted.** Partial is right. D falls 95%+ from every start, but the +x start rises by 131 at tick 58, about 13× the late spread, which is real ringing in the coarse D. A coarse marginal may do that without breaking the full-state H-theorem, so the verdict can't go to holds or fails on this observable. It should say so.
- **FT: broken ergodicity is real.** It's stationary within each seed and persists at 8×8 (25–40 per 16 points), only narrower. Make a check that the seeds agree mandatory for every transport law. The ratio test is not measurable until seeds agree, or until it's done per seed with far more backward windows (longer τ-series).
- **relativity.c XOR v2, fails: right.**
  - The 1.31 mean includes a 0.04 seed, which is null in effect: report the median of the 4 non-erased seeds (1.58) and treat 0.04 as near-erased.
  - 4 of 8 erased means the lit way was annihilated at once. Lighting a known dark way, with no opposite ray across it this tick, would stop the losses. That is still worth doing.
- **Reflection: the tags do advance with no wall, at 0.09 a tick.** But with the wall they stay at x 3. Add a far-wall control, the same setup with the wall at x 30. If the tags still stall, it's the wall arm's setup (settle, start) and not the wall's news.
- **hubble v3 design: fine.** One flaw: a ruler 2 apart reads radar in 1–2 integer ticks, so marks/ruler will be noisy. Use a ruler 4–6 apart, on an orthogonal axis.

## W38 matter.more-vacuum-near-mass and matter.diffusion (96616032), 2026-12-28

- **What "vacuum" means in the user's words.**
  - "Rotation curves come from the dark vacuum ... the vacuum without rays expanding into a body's boundary" (AGENTS.md).
  - "More vacuum there, so the closer to mass the more this effect" (answers l.106, 12-20).
  - "Creation at the edges of the fields of mass ... potential expansion resulting into annihilation: creating space" (11-25).
  - a0 is "the vacuum's potential growth had no mass been there (gross, not net)".

  So their vacuum is the **rayless (dark) vacuum and its growth: creation, gross**. That's a rate at the boundary. Room (Σ density over hubs) is an accumulated count of grows, which is the net store, so it isn't their observable. "Fails" on room alone doesn't judge their picture.
- **Rerun on four candidates** (crit/near.ts on the live tree's code, read-only; G, rays, box 16 wrapped, a held body b .04 against its twin, 4 seeds, ticks 120–240). Excess as % of the twin, by shell:

  | | r0 | r1 | r2 | r3 | r4 | r5–7 |
  |---|---|---|---|---|---|---|
  | lit share | +5 ± 7 | +1.0 ± 1.0 | +.3 ± .8 | −.3 ± .4 | +.2 ± .6 | ±.3 |
  | rayless points | 0 | −29 ± 20 | +18 ± 18 | −4 ± 8 | −4 ± 7 | noise |
  | standing | +129 ± 19 (its own point) | −4.5 ± 2.9 | **+4.2 ± 1.2** | −1.4 ± .7 | +1.5 ± .5 | ±.9 |
  | room | −19 ± 10 | −4.1 ± 1.8 | −4.2 ± 1.6 | +2.2 ± 1.7 | +1.0 ± 1.2 | ±.7 |

  - **No candidate shows a far-reaching excess.** Room is lower near the body, as the test-builder found.
  - Standing rings: + at r 2 and r 4, − at r 1 and r 3. That's the fold contest's shell structure round a held point, which never folds away. It isn't √M/R², and it's over by r 5.
  - Rayless points are too rare, at ρ .2 with 24 ways, to resolve at 4 seeds.
- **Still missing is the user's own observable:** creation events (gross growth) per point a tick, by shell, against the twin, with made_at == tick + 1 counted per tick. It's cheap. Add it, with 8 seeds and b .01/.02/.04. If even gross creation is lower near the body (its rays fill the dark ways it would create into), then "more vacuum near mass" fails on every reading, and the verdict can say so. Until then: **fails on room, not yet judged on the user's vacuum.**
- **matter.diffusion: "Fick fails" isn't fair.**
  - The held end imposes a beam. The current is exactly 6.0000 ± 0 at L 16 and 32, the same in every seed: a laminar stream, every +x way lit, every −x way dark, no head-on meetings, so no /1. That's an absorbing state forced by the boundary, and it's also what split the FT bar's seeds.
  - A further problem: G's lit density isn't conserved, since /1 and /2 relax it locally, so a gradient decays by reaction too, with a healing length.
  - **Fairer, sent:**
    - (a) tracer self-diffusion: MSD(t) of about 200 tagged rays in a settled wrapped box. ballistic-spread's σ² = .27 t already reads diffusion;
    - (b) two reservoir slabs held *isotropic* at ρ∞ ± δ, re-lit each tick with uniform headings. Fit J against Δn as 1/L and as e^(−L/ℓ).
  - Ohm and Onsager on the held bar inherit the same flaw.

## W39 hubble v3 (G) and relativity.c v3 (XOR), 2026-12-28: both sound
- **gravity.hubble v3, G fails: accepted.**
  - Over 8 seeds, the radar between the marks reads 6.06/6.00/5.75/6.06 ± .2 at t 60–580, and the 5-apart ruler reads 5.1–5.4. Growth is 0.00 ± .25 tick.
  - As a bound, the distance grows by less than about 12% (3 SE) over 520 ticks, so H < 2.4e-4 a tick at 3σ.
  - **Note:** radar isn't linear in hops. Marks over ruler is 1.11–1.20 against 8/5 = 1.6, because news accelerates with distance (relativity.c). The ratio is steady, so the verdict holds. The says should note that radar isn't hop-proportional.
  - **The radar also excludes two room readings outright.** If links lengthened with room, radar would have grown ×918 (length) or ×9.5 (volume). It grew ×1.00. So "room as distance" is falsified on G, not just unsupported. Put that in the says: it closes W27's question about the user's "is room a length or a volume" without needing to ask.
- **relativity.c v3, XOR fails: accepted.**
  - A dark way no ray faces, and 8 live seeds: 1.53–2.18, median 1.76, mean 1.81. The field gives 2.76 to tick 4.
  - The read windows are short (6–8 ticks before the edge), but they're consistent across seeds.
  - XOR's news (1.76) runs faster than G's (1.52). That's worth a line: the polarity bounce adds hops.

## W40 batch 2, the landing commit, pe2's checks, 2026-12-28

**Landing (7242e6ff): accepted, with one note.** `landOf` is darkc for every theory and the XOR+XOR field worlds are in the fingerprint.
- On G it is vacuous: G rays, 10³, 60 ticks, are identical with LAND=merge and the default (lit 4774 … 4718 both, dropped 0). A way takes in only from across its own edge, so two rays never land on one way on G. The field's reals sum is identical too.
- So the G field hash moves (8 worlds) come from the tables, not from behaviour. The perf agent should confirm with a reals diff, not only a sum.
- Probe trap: `LAND=` (empty) is not unset (`??` only catches undefined), and it silently gives the old merge.

**matter.diffusion G (reservoirs): mis-posed, not a Fick failure.**
- J(L 32) = −.638, J(L 16) = −.375: the shorter bar carries less, ratio .59 against Fick's 2, and the sign is against the gradient. The seeds disagree (χ² 5.9).
- The profile is .157 .198 .206 .206 .202 .177 .188: the interior is pinned at ρ∞ within about 2 planes of either reservoir.
- G's ray count is not conserved. Creation and annihilation relax density locally, so this is a reaction-diffusion profile, J ∝ e^(−L/ℓ), and Fick's 1/L does not apply. The current at mid-bar measures heading bias, not a density flux.
- Redesign: fit ℓ from the profile and report it, as the vacuum's screening length for density. Run Fick on a conserved quantity instead. XOR+XOR charge already passes Ohm: matter.conductors 1.99 ± .04. Run the same thing for XOR polarity.

**thermo.onsager XOR:** honest as written ("symmetric only as + ↔ − makes them"). Seeds χ² 3.7 against 3: one seed off. Accept as unchecked.

**conservation.time-reversal G fails (19.9% back = chance): expected.** Annihilation is many-to-one, and creation and /t draw coins. This is not a test bug. It is the reversibility question sent to the user (via main).

**conservation.momentum: G keeps 99.8%, XOR+XOR loses the stream (69 of 3355 left).**
- An alike bounce on an edge is head-on, so it keeps Σp pairwise. The loss has to come from charge steering in /c, or from the R1 gate's bounce of an opposite-polarity pair.
- Missing control: XOR on the same setup. If XOR keeps it, the steering is the cause.

**em.charge XOR+XOR fails on `active`.** Charged rays annihilate to 5% of the start in 120 ticks and the vacuum never makes charge. XOR+XOR then decays into XOR.
- This is the missing pair creation (user 12-28: "Write pair creation in"). XOR+XOR.ray has not changed since f8ef4153.
- Rerun once it is written in. Until then this failure says nothing about charge.

**consistency.joins-local G: void.** Its calibration fails (/c alone), so 11.73 hops a tick is a measurement error (memory: few-step death is measurement). The distance must be graph distance including the join. Fix the calibration before any reading.

**relativity.isotropy G (field, partial 5.4%):** the field's news runs 2.8–3.1 a tick. Isotropy of a front that is 3× too fast says little. Judge isotropy on the rays once own-ways creation is in (≤ 1 a tick).

**homogeneity and chirality hold (2.3 and 3.1 SE against 3.5); unitarity XOR holds** (0 of 16 merge: necessary only, small n).

**pe2 checks (researcher, scratch).**
- The blink patch heals with the block on, on G and on XOR, inside one tick (patch .36 → .14).
- XOR, from .02, .2 and .8: one vacuum, ρ .100, held .78.
- XOR+XOR with charge 0: ρ .098, held .63, sumq 0.
- Σpolarity wanders −92…+121 over 1000 ticks on 8³ (about √rays). In the real XOR is Σpolarity exact? If yes, pe2's creation must make ± pairs, and the wander is a prototype bug. Asked.
- Not yet seen: the measured front (front.mjs), and the order hash for XOR and XOR+XOR.

**W40 addendum: same-way meetings on XOR are counted.** Perf agent, scratchpad bench/anntag.ts; settled XOR, wrapped 16³, 100 ticks, per point a tick:
- Every two-ray landing is one bounced ray plus one straight-stepped ray.
- Opposite pairs, annihilated: .0439. Alike pairs, landed by darkc: .0437.
- Step + step, bounce + bounce, and three or more arrivals: 0.
- Both kinds are /1 meetings held back by the order inside /c. Under the two-phase tick they become edge meetings: the opposite pairs annihilate under /1, and the alike pairs bounce again rather than being placed on a dark way. Compare regressions knowing that about 16% of XOR's annihilations, and the darkc placements, move there.

**W40 addendum 2: today's XOR+XOR steering, counted** (scratchpad crit/steertag.ts, from the perf agent's anntag.ts; wrapped 12³, ρ .2, 100 ticks settled + 100 tagged, per point a tick; a straight step lands on `opposite[across[s]]`).

| start charge | bounce + step | involving a steer | of which steer + step | two or more steers |
|---|---|---|---|---|
| none (= XOR) | .088 | 0 | 0 | 0 |
| ±1 by x parity | .093 | .029 | .025 | .0005 |
| + and 0 by x parity | .135 | .316 | .176 | .051 |

- Steering puts two rays on one way at up to .32 a point a tick when charged and neutral rays mix, against .088 for the bounce.
- Under "steer only if free" (spec 236ad402) these become straight steps, and in the two-phase tick they become ordinary meetings on edges. Expect XOR+XOR's charged regressions to move the most: em.signs, the nucleus cloud, conductors.

## W41 the new test-builder's harnesses (981cb59e), 2026-12-28

**waves, slits and orbits: accepted as harnesses.** Each one checks itself against /c alone (ω/k = 1 within 1e-6; I2 = I3 = 0; an exact Kepler track), which is the right standard.
- Label the G results "today's random /t". em.light, dispersion, interference and diffraction all read diffusion (ω ≈ 0, γ ∝ k^2.05; σ² the same for widths 1, 3 and 7). That is the known effect of the random trade, and the user has already chosen the state-chosen reversible /t to replace it. Rerun the same harnesses on that /t and on the two-phase tick; they are the before/after pair.
- XOR's polarity mode is overdamped (ω .01 < γ). Worth keeping as a baseline.
- quantum.born "not measurable" (I3 ≈ 0 is trivial without a second-order term) is correct.

**Orbits: run them on dim bodies.** S at b 1 is a bright body. Ordinary bodies are dim (spec/dim-bodies.md), and bright-body effects are black-hole predictions. Use b ≤ .05 for S and smaller for A. Read the pull only after it has settled (about 40/60/140 ticks at R 8/12/20), so start A after S's field settles. A pushed outward to momentum 29 is a bright-body, unsettled reading until shown otherwise at small b.

**consistency.joins-local: two real engine findings.**
- (1) **Coins are keyed by way index r = n·W + d** (Kernel.ts rnd(salt, r)). A join widens W from 24 to 25 everywhere, so every coin in the box moves. That is why the rays differ everywhere from tick 0, and very likely the old 11.73. It is an engine artefact, not physics: key coins by (point, local way) so they don't depend on W. Sent to the perf agent.
- (2) **On the field the join way pairs with itself**, so it is a closed pipe that never touches the lattice. With line identity kept, a join way has no lattice partner. What happens to a ray arriving by a join (straight on = back through it, or onto the lattice by /t or creation) is a reading the user should give. Until then, Bell/tsirelson "across joins" read an inert join, as the test-builder says.
- The aggregate reading by hop shell (8 seeds) is right. "Partial (inert join)" is the honest verdict.

**em.charge v10: accepted.** The box total is a fine first read of boundedness. Add the per-cell signed read (the region's own imbalance) in the same batch that moves the fingerprint for the two-phase lowering, so the fingerprint moves once.

## W42 the engine's two-phase lowering, gate 1 (perf-wt twophase 3cec9e39, physics/Tick.ts), 2026-12-28

Read in full. The structure matches the spec:
- E0 is read-only (the block OR, and grow increments).
- E1 holds the edge rule or the crossing.
- At E's end, folds are a mutual-best matching with no-carry, taken into the smaller root.
- P covers quiet creation, routing, trade and steering at single points, line routing at hubs, then unfolds and /S.v at the end.
- Coins are keyed by KEY = n·256 + local way, so W41's join reshuffle is fixed.

**To fix in the steering block (XOR+XOR):**
1. **A ray can be steered twice in one tick.** The loop over d moves a ray from x_ to s_. If s_ comes later in the same loop, the moved ray is visited again and may steer again. Fix: read every steer target from the arrivals as P began (mark moved rays, or decide every move first and apply after).
2. **Two rays steered onto one free way: the lower d wins.** That is a hidden priority inside the point. The user's "steer only if free" reads cleanly as free at the start of P. Where two arrivals want the same free way, the bijective reading is that neither steers and both go straight.
3. **"Free" checks only active[s_].** The user approved `!(s.active) & !(s.behind.active)`: the steered way and its partner end both dark. Add the s.behind check.

The visit-order shuffle can't catch 1 and 2, because they happen inside one owner's loop. Add a test that permutes the d loop order inside a point and requires the same hash.

**For the GPU and field gates:** several end-of-phase writes are many-to-one: `best[u] = max`, `pick[u] = max`, `density[h] -= density[n]`, `newest[k] = max`, `hubk[h] +=`. They commute, so they are order-free, but on the GPU they need atomic max and add. Keep them as such rather than turning them into a loop over members.

**Still the random /t** (rnd % 2 per trade). That is expected until the researcher's state-chosen /t lands. Keep the harness "before" runs on this commit.

## W43 gate 1 fixes (54b5623a) and the global blink, 2026-12-28

- **Accepted.** Steering now decides every target first, and only a target wanted by exactly one ray is taken; free = the line dark at both ends of the point. PHYSICS_VISIT shuffles loops inside an owner. The twin join test is the same outside the light cone on all three theories (W41 closed).
- **Open: the global blink.** All-lit G on BCC8 12³ goes 1 → 0 → .938 → 0 → .93…, period 2.
  - The block only stops creation where a neighbour's ray was lit, so a box that is dark everywhere at E's start creates everywhere and annihilates everywhere. An all-dark start does the same after one tick.
  - "One vacuum from every start" (pe2 §19–21) covered only random starts from .02 to .8.
  - Asked for 1000 ticks from all-dark and all-lit on all three theories and two lattices, with blink amplitude. If it decays, the law is "settles from every start", with its time. If it persists, it's a second attractor: a rule question, to be confirmed in pe2.

## W44 kepler v3, tides, blink flips, the two-phase rewording, 2026-12-28

- **kepler v3 (613963c8), four changes asked:**
  - Judge the fall-time slope on real arrivals only. A fall time derived from the measured pull is circular whenever a ∝ R⁻², so run long enough for at least two arrivals, or mark that slope "not measured".
  - R 8 is 4 from an open end, so use a 40-box, or show a(8) the same in boxes 24 and 32.
  - Read R as A's mean R over the 60–200 window.
  - Four seeds.
- **tides:** with finite Δ, the exact −r̂/R² ratio is about −2.2. Judge against the calibration's own value.
- **The blink is measure zero, confirmed.** In all 12 flips (one ray, one point, 0.1% of ways; EVEN24 and BCC8), the box escapes to ρ .106–.123 / .198–.229 within 10–20 ticks. The orbit is unstable. The table: G .12 / .21, XOR .11 / .215 (EVEN24 / BCC8).
- **Rewording 2483bd6d matches the answers.**
  - Postfix `unless` isn't in implementation/README.md, so write it as `a.vertex.fold(b.vertex) if !a.vertex.carries(b.vertex)`.
  - `carries` needs a row in README.
  - The charge gate with `| a.charge == 0 | b.charge == 0` means Σq is bounded, not exact. em.charge, charge-continuity and the ledger's Σq row need their judges changed and their versions raised.

## W45 fold direction from the rule (09add4a9), 2026-12-28

- **Accepted.** 2f03f990 found that folds went "into the smaller root", so bodies were pushed only toward lower-numbered points: z −70 and −50, 7–9σ.
  - 09add4a9 makes the survivor a's root, with a picked by E1's own flip coin. One coin decides one thing, and the direction comes from `a.vertex.fold(b.vertex)`.
  - Residual over 4 seeds (8 dark bodies, 600 ticks) is a mean of (−1.0, 1.0, 0.8), mean/SE (−1.41, 0.34, 0.17), against √pushes of 6–8 per axis. That is unbiased.
  - G ρ .1171, held .67. Visit order: one hash per theory.
- **Field level held.** G is .0973 against the rays' .1175 (17%). It stays off the landing, and field runs are marked "closure pending" until the quiet-cluster closure reaches the 5–8% correlation tolerance.

## W46 the pull on the two-phase rays, and the hole profile (002e50e6, c1793183), 2026-12-28

- **Paired pull at b .1** (G EVEN24 12³, 32 seeds): R 2/4/6 at −0.8σ, 0.0σ, −1.3σ, so |pull| < .05 a tick at 2σ. Pairing can't cancel the churn: the two-phase vacuum is chaotic, and B's news spreads through the box within a few hub hops. The expected pull (≈ 1e-4 a tick) is about 500× below the bound, so the pull is to be judged on the field once its closure lands.
- **Hole profile around a fixed dark body** (16 seeds, ticks 100–400): d0 −9.7 ± 4.1%; d1–d7 within 1–2% of 0, with d4 +1.07 ± .61 and d5 +.98 ± .40. On the new tick a dark body makes no extended hole. The old settled vacuum's 5-step deficit came from creation correlations that the two-phase tick doesn't keep.
- **Next, the hole around a dim *sending* body** (b .05 and .1), with the same design. Mass = emission is the best-supported reading (memory: straight rays, many ways). If a sending body makes an extended profile, the field closure has to reproduce it shell by shell.
- **Bright 1 (black-hole reading):** paired pull R2 +185 ± 96 (1.9σ toward B), R4 +53 ± 115. It leans toward attraction but isn't resolved.

## W47 held space by shell, the unfold block (twophase 84a27718, 037ec678), 2026-12-28

- **Unfold block (point 0): fixed and accepted.**
  - Before 84a27718, a quiet root handed back its newest member even with a ray on it (G: 165 of 558 hand-backs).
  - After: 0 on G, XOR and XOR+XOR. Order test and GPU parity pass.
- **The old tick broke the settled rule.** 98% of its hand-backs are of points that had a ray on them as the tick began (Kernel.ts:340, `last[root]`). Every held-space or gravity result on the old tick was made with rays not stopping the unfold (spec §3). Treat them as not testing the user's mechanism.
- **Held profile (point 1), G b .1, 16 seeds:**
  - d1: +12.3 ± 1.4 %pt (twin 72%).
  - d2–d7: null within 0.3–0.9 %pt (d2 −1.22 ± .89).
  - A 1/R² continuation of d1 would give about +3 %pt at d2, and that is excluded at about 4.7σ. So as a static profile, the held excess is confined to the body's neighbours.
  - That leaves the spread in time (point 3) as the test of "the discrepancy spreads at c". Read it as a moving front, and as the held excess integrated over time per shell, not only the settled average.
- **Dim limit (point 2):** rerun b .05 after the fix.

## W48 held space: dim limit, spread design, mean free path (84a27718), 2026-12-28

- **Dim limit at d1, accepted.** The dark-body-subtracted held excess is +6.3 at b .05 and +9.8 at b .1, ratio 1.56, which is linear within errors (0.7σ).
- **Spread, not yet resolved.** Held points live about 180 ticks (held .73, new folds .004 a point a tick), so a 40-tick on/off window can't show a front. The rerun uses period 400 and 24 seeds, with the lagged cross-correlation of held(d, t) against the send signal; the lag of the peak per shell gives the speed.
- **Mean free path ℓ ≈ 5.3 hops on the two-phase tick** (alive .84/.68/.56/.48 at hops 1–4). This corrects W46/W47's "opaque within about 1 hop". The lit and heading null beyond hop 1 is a small signal: about 1.3 rays a tick reach d3 across about 2400 ways, an imbalance near 5e-4, at the measurement's 1σ.
- **A possible held ring.** A dark body on 16³ gives d2 −2.64 ± .82 and d3 +1.91 ± .59. The sending body's time sums show the same sign pattern. 12³ shows nothing, perhaps because images cancel. To confirm on 20³.

## W49 the held-space step response (twophase, held-step.ts), and hubs never trading, 2026-12-28

- **Step response** (G 12³, dark body settled 300 ticks, then copied into a twin that sends at b .1, 16 seeds, 2000 ticks):
  - d1 has two parts: about +7 by 50–100 ticks, then a slow creep to +12.8.
  - d2 dips to −3.3 at 50–100, then relaxes to about −.6.
  - d3 peaks at +1.7 ± .9 at 200–400.
  - d4 is +1.3 ± .5 at 1400–2000; d5 is +1.1 ± .5 at 800–1400.
  - The order is by distance. It is far slower than 1 hop a tick, and front against diffusion is not resolved (χ² .97 against .93).
- **One control is missing: the box's own drift.** In a joined 12³ box, d5–6 is half the box. If the sending body raises the held share everywhere (a global shift), the late d4–d5 rise is the box filling, not spreading. Subtract the box-mean held difference outside d5 per window, or show the mean of the far half against time.
- **A lowering gap (from researcher §24):** Tick.ts p1 trades only at single points. Hubs route and never trade, but /t's text (`Vertex{busy & vacuum}`) covers a hub, which is one vertex. Sent to the engine agent. ρ, roles, the age table and this step response all need rerunning after the fix.
- **§24 review:**
  - (a) Gnf's ρ agreement is a coincidence of mismatched parts: accepted.
  - (c) Count the arrivals at k = 0 directly. Lines toward held neighbours stay dark and could carry arrivals.
  - (d) Root is −20% and single +16%, not "within 2–4%".

## Wind-down 2026-12-28: open items for the restart

- **User: "Both, GPU first".** The GPU runs the two-phase rays bit-exact at 12–60× the CPU, so it becomes the fast level now. The field closure (pair correlations along lines) continues after it. Laws on the GPU rays need the parity check per theory and per reading.
- **Engine agent, in order:**
  1. The 20³ dark-body ring (d2 < 0 < d3).
  2. /t at hubs, lowered from the text (`Vertex{busy & vacuum}` covers a hub).
  3. Rerun ρ, the roles, the age table (vs7) and the held step response in 16³, with the box-drift control.
- **Researcher:** the §24 pair-correlation field layer waits on /t at hubs. §24's (a), (c) and (d) are reworded (02296b5b).
- **Test-builder:** Brownian v3, judged by regime (2 → 1 with drag, or about 3 without, plus FDT). The joins-local field arm comes back with the field. Kepler v4, tides v2, em.charge v11 and charge-continuity v3 (body arm matching sent charge) to land after the checks.
- **Gravity (settled: held space in the vacuum).** So far: the held profile is +12 %pt at d1 and confined; the ring is d2 < 0 < d3; the spread is ordered by d but far slower than 1 hop a tick. If it stays this slow after the fixes, show the user: "spreads at c" holds for the rays carrying the news, not for the held excess.
- **Landing:** rays and field land together (user). With "GPU first", ask main whether the GPU rays count as the second level for landing.

## W50 the landing's "field pending" commits (twophase 2df3d897, 4f07dfe7), 2026-12-28

- **34 of 37 theorems vanish without being named.** On main, derivations/G.md has 37 theorems. On twophase it has 60 lines: vacuum.equation, with every rule line reading "pending: the field's equation", and heading.kept. The pending list names only vacuum.occupancy.
  - Why: with PENDING set, `one()` sets `results[i] = []` for every run, so the theorems that rest on runs are never built, not built with NaN.
  - The NaN filter `JSON.stringify(x).includes('NaN')` can't catch numeric NaN anyway, because JSON writes NaN as null.
  - Fix: name every theorem id that main's derivation had and the pending one lacks, e.g. by listing the theorem ids from the rules and runs and not from what was built.
- **heading.kept says per rule what was measured per phase.** On the two-phase tick, headings() measures a phase and copies the phase maximum to every rule. G.md still prints "max|ΔΣd̂| = 0 in 540 passes, counted on the rays" under each of /1, /c, /t, /2, /S.1 and /S.v.
  - A phase's zero only shows that the rules in it sum to zero. Two rules in one phase could cancel each other.
  - Fix: write "per phase (E, P)" in place of a per-rule count, or measure each rule by switching off the others.
- **The landing's shape against the user's answers.** "Wait, land together" (1124) refused exactly the state where the field laws read stale and the runner re-measures twice. "Both, GPU first" (1127) makes the GPU rays the fast level.
  - With 2df3d897, the 39 field-level calls in Laws.ts read "unchecked: field pending" from the landing until the test-builder moves them onto GPU rays. That is the stale state the user refused, under another name.
  - Reading of 1124 and 1127 together: the second level that lands with the rays is the GPU rays. So the field laws must judge on the GPU rays in the same merge, and the fingerprint should move once. If they can't, hold the merge.
- **Accepted:** NoField gives unchecked and a calibration gives `ok: null` ("pending", not "failed"). That is the right verdict state. PHYSICS_FIELD=1 keeps the researcher's own runs possible.

## W51 brownian v3, fluctuation-dissipation, equipartition, source-independence, time-reversal v2 (test-builder, tb3m uncommitted), 2026-12-28

- **br.out is stale.** It reads ⟨r²⟩ 198.6, late slope .13 and "random walk". That build didn't unwrap the joined box, so the MSD saturated at the box's own variance.
  - I reran the current judges on the stored tracks (brown-tracks.json). G at b .02, 8 seeds, 240 ticks:
    - ⟨r²⟩ reaches 34359 at tick 240, as t^3.01 to tick 10, then t^1.96 ± .08;
    - rms speed .77 c, steps 1.1 hops a tick late;
    - brownian "partial: jostled, never dragged, heated toward c".
  - Rerun brownian before any verdict is stored.
- **"Fluctuation without dissipation" is not shown. Its own numbers give a weak drag.**
  - Undragged kicks grow ⟨p²⟩ at exactly σ² a tick. Measured: .130 ± .059 against σ² .310, a ratio of .42 ± .19, which is 3σ below 1.
  - Langevin's d⟨p²⟩/dt = σ² − 2γ⟨p²⟩ with ⟨p²⟩ 29.6 gives γ ≈ .003 a tick.
  - The fluctuations' own tick-to-tick correlation gives 1 − a = .003 ± .001. For an undragged walk it is 0, and for drag γ it is γ.
  - Two independent reads agree on γ ≈ .003, so τ ≈ 330 ticks. The run is 240 ticks, and the one-kick push gives τ 319 ± 352, so it can't resolve that.
  - So the right verdict is "weak drag (τ ~ 300), FDT not tested", not FDT fails. The W31 "infinite temperature" reading is premature.
- **Fixes:**
  1. Test FDT in its transient form, which needs no stationarity. With p(0) = 0 and the same kicks, ⟨p²(t)⟩ = σ² Σ_{s<t} R(s)². Or fit ⟨p²(t)⟩ = σ²(1 − (1 − γ)^{2t})/(γ(2 − γ)) and compare that γ with 1 − a and with the response's γ.
  2. "Not steady" (heat > 0) is the transient of every γ < ~1/T. Never use it alone to say there is no drag.
  3. Resolve the response: the push SE scales as 1/P, so a push of 1 kick against SE 352 is hopeless. Use P of 4 and 8 and check linearity, because the speed cap at c makes large pushes nonlinear. Run 1000+ ticks (≥ 3τ) on the GPU rays.
- **Equipartition inherits both problems.** "Not steady" turns into fails, and that is the same transient. Its calibration plants kicks ∝ √m at a fixed γ. The likelier case here is whole ray kicks that don't depend on m, with drag ∝ 1/m (Langevin's γ = ζ/m), so plant that case as well. Both give equal shares, but only one is what the rules make.
- **source-independence "not measurable": accepted as honest** (k's 3 SE reach 1). Two points:
  - Behind the moving source, the front runs 1.22 ± .06 against 1.44 ± .06 at rest (−2.7σ), while ahead the difference is null. A c − v lag behind with no c + v ahead isn't Ritz either. Explain it before the law goes up.
  - The arms keep 5 and 6 live seeds of 8, a selection that differs between arms. Report the result with all seeds, a dead seed counted as reach 0, and show it doesn't move.
- **time-reversal v2:**
  - The replay arm checks determinism, which every seeded engine passes, not reversibility. It is fine as a gate on "fails", but don't call it a way back.
  - The code says "(the user 2026-12-28: the tick is irreversible, the past is had by replay)". In answers.md 1118, the replay is the coordinator's decision ("Decision (mine)") and the user said only "irreversibility is fine". Fix the attribution.

## W52 the field's 7% on Gnf: the literature's name for the missing layer, and what it predicts (notes §26), 2026-12-28

- **§26's "product closure itself" is the Boltzmann (molecular-chaos) level of lattice-gas kinetic theory.** The systematic next order is the ring kinetic equation for pair correlations: Bussemaker, Ernst and Dufty, "Generalized Boltzmann equation for lattice gas automata", J. Stat. Phys. 1995, arXiv comp-gas/9404002.
  - It is derived from the BBGKY hierarchy for automata without semi-detailed balance, which is G's case: /1 and /2 are irreversible (answers 1118).
  - It is a closed linear equation for the equal-time pair function, solved for its stationary state, and it agrees with simulations on a line model and a triangular fluid. This is the "pair layer along lines" of §26 step 2, with a known derivation. Build it from there rather than by hand.
- **A prediction to check on the rays before building:** automata that break semi-detailed balance have equal-time pair correlations of the conserved densities that decay algebraically, not exponentially. Bussemaker and Ernst, PRE 1996, arXiv cond-mat/9603030, find 1/r² in 2D models.
  - G conserves heading (heading.kept) and nothing else exactly, so the ring theory predicts a power-law tail in the heading or momentum pair function, probably ~1/r^D in 3D.
  - Measure C(r) of the heading density in the settled vacuum, seed-averaged, on 16³ to 20³ GPU rays. An algebraic tail would be the vacuum's own long-range structure. That bears on gravity (held space, W47–49) and on how far a field of nearest-pair layers can reach.
- **For brownian (W51):** the ring theory also gives the tagged particle's velocity autocorrelation beyond Boltzmann (Ernst and Brito, PRA 1992), with long-time tails ~ t^{−D/2}, not exponentials. A Langevin γ fitted to R(t) or to 1 − a assumes exponential decay. Check R(t) and the momentum autocorrelation for a power-law tail before the transient FDT form is fitted.
- References for the article (Physics.tsx), per the user's rule that every reference given goes there.

**W51 addendum (the same stored tracks, a light check):**
- The kicks k = p(t+1) − p(t) are white. Their autocorrelation at lags 1–40 is within ±.015 of 0 at 1σ, with σ² .310.
- So the heat deficit has to be kicks set against p. The mean kick along p̂, binned by |p|:
  - 0–3: −.001 ± .032;
  - 3–6: −.005 ± .010;
  - 6–9: −.026 ± .014;
  - 9+: −.023 ± .046.
- At |p| ~ 7.5 that is γ ≈ .0035, which agrees with 1 − a. It is weak (about 2σ in the one bin) and grows with |p|, which is where the speed nears its cap at c. That is a Doppler-like head-on drag, not a Stokes drag.
- The longer, pushed GPU runs should bin the drag by speed. If the drag is nonlinear in p, a single Langevin γ can't hold, and the FDT has to be judged at each speed.

## W53 GPU parity covers less than the GPU laws will read (twophase test/gpu.ts, World.hash), 2026-12-28

- **What "bit-exact" compares.** test/gpu.ts compares `World.hash()`, and HASHED = active, folds, into, source. It adds momentum, and hold_p and owed_p in one case.
- **What it leaves out.** Tick.ts also writes density (hub sizes), follow (the line pairings kept through folds), quiet, made_at and last (ages), newest, returning, hubk and block. The carried fields polarity and charge aren't compared either.
  - Folds and hand-backs, the held step response, the age table and the roles all read those arrays.
  - A card bug in polarity, charge or the pairings shows only once it feeds back into `active`. Over the parity runs' 40 ticks it can stay hidden.
- **Not covered:** joins (JOIN=line and coupled, both kept per answers), and runs as long as the laws use. Brownian, the held step and the ring need 1000–2000 ticks; the parity runs are 40 ticks, with one 300-tick case on G.
- **Fix (cheap):**
  - Compare every list in `w.of` after the run, as time-reversal v2's stateHash already does.
  - Add one join case per reading and one 2000-tick EVEN24 case per theory.
  - Until then, the parity claim stands for active, folds, into, source and momentum only. Laws on GPU rays that read ages, hub sizes, charge or polarity aren't yet shown to be the CPU's.

## W54 gravity laws on held space as the potential (test-builder, per main), 2026-12-28

- **The reading is fair:** h is the potential, its slope is the force, and Newton is h ∝ 1/R, from "the pull is the record's slope" in the Physics page.
- **The current data already exclude it as a static profile.** W47 (G b .1, 16 seeds, the fixed unfold) has d1 at +12.3 ± 1.4 %pt and d2–d7 null within .3–.9 %pt, with d2 at −1.22 ± .89.
  - h ∝ 1/R continued from d1 predicts d2 +6.2, d3 +4.1 and d4 +3.1. d2 alone excludes that at about 8σ, stronger than the 4.7σ against 1/R² there.
  - So, unless the hub /t fix or the 16³/20³ reruns change the profile, the 1/R verdict is fails, and a "partial" read off d1 to d2 would be the box. Reading only the far shells (W21's rule) leaves nothing above noise.
- **Fix the verdict before the runs.**
  - Name h ∝ 1/R as the law and 1/R² on h as the alternative before any numbers come in. Reporting both is fine, but don't choose which one counts afterwards.
  - Judge on a fit over d ≥ 2 only (d1 is the body's own neighbours), with SE from the seeds, and with the box-drift control of W49.
- **The force must also be read off bodies, not only inferred from the slope.** A dim test body's mean step toward S (W46's paired pull) is the observable that closes "slope = force".
  - On the CPU it was bounded at |pull| < .05 a tick, about 500× above the expected signal. On card rays at 12–60×, size the seeds so the bound reaches 1e-4, or say the pull is not measured.

**W54 correction (pre-registered test, not a result).** The ~8σ exclusion of h ∝ 1/R doesn't stand, for two reasons:
- W47's profile was read at t 100–400. By W49's step response, d1 keeps creeping until 1400–2000 and d3–d5 arrive only after 300–800+ ticks, so beyond d1 that window isn't settled.
- W47 was measured before the hub-/t fix (6ebdc272), which moved the vacuum: ρ .12 → .10, held .73 → .66.

Pre-registered, before any run:
- **Law:** h(d) ∝ 1/d. **Alternative:** h ∝ 1/d².
- **Read:** fit over d ≥ 2, profile read from t ≥ 2000 (after the store has settled), with the box drift subtracted (W49: the far-half mean, and a moved-body twin). 16³ or larger, current head, seeds' SE.
- **Verdict:** holds if 1/d fits (χ² at p .01) and 1/d² is excluded at 3σ. Fails if 1/d is excluded at 3σ. Otherwise unknown.
- **The force** is also read off a dim test body (paired pull), with seeds sized for a bound near 1e-4 a tick. Otherwise "pull not measured".

## W55 the laws-rays batch (test-builder, laws-rays 580f4a0d, Laws.ts and Harnesses.ts), 2026-12-28, reviewed from its description

1. **Held rule (W54).**
   - **The far-half drift subtraction removes part of the law.** In a closed 16³, a real 1/d profile at the far half (d 6–12) is a/⟨d⟩ ≈ a/8, which is not 0. Subtracting it turns a/d into a/d − a/8. That falls faster and pulls the fit toward 1/d², and d 6 is in both the fit and the far half.
     - Fix: take the drift from the moved-source twin, the control that holds no body near.
     - Or fit a/d + C against a/d² + C with C free, and report the far-half mean only as a check.
   - **The asymmetric calibration is fine as power, but the seeds have to make both verdicts reachable.** At the base error a 1/d² truth reads "unknown", so the law can hold but can't fail.
     - Size the seeds from the GPU pilot so that a planted 1/d², at the measured d1–d2 amplitude rather than .05, fails.
     - Add a planted null (h ≡ 0 after drift): it must read unknown, never holds.
   - Pre-registered as W54 says. Accepted otherwise.
2. **One cached run for 11 laws:** fine for cost. But their verdicts aren't independent, so a fluke in one of the 3 worlds moves all of them. Say so in the report, and don't count them as 11 confirmations.
   - Tides at R 3 sit inside the near-body shells (d ≤ 3). Judge them against the finite-difference value of the calibration (W44: about −2.2), not −2.
   - wep and strong rest on the paired pull, which W46 found unresolved. Expect "pull not measured" until the seeds are sized.
3. **Charge on net polarity per point:** accepted.
4. **Clocks: the clock observable isn't the user's.** A point's "clock" here is the share of reads in which all its ways are dark, i.e. the vacuum's creation share at that point. The user's clock is a source's internal update, an aggregate of its own internal motion against translation (answers 1057, 1077, memory clock-is-internal-update).
   - Near mass, more points are held, so they create less. This clock is then held space again under another name, and "it runs slow" is close to automatic once held > 0.
   - Fix: read the clock on a body. Use a dim body's sending or update rate, or a bound pair's period, at R against far away. Keep the vacuum share at most as a labelled second reading.
   - redshift-fall's ratio (clock amplitude over GM from the pull) is the non-trivial check, but only with a body clock.
5. **anderson, with the joins drawn the same in every seed:** that averages the vacuum, not the disorder. Anderson localization is a statement about the disorder average. Either draw the joins anew per seed, or say that it is one realization.
   - Accepted: the per-seed averaging before ratios, the jackknife SEs, and "not measurable" where the error can't be read.
6. **consistency.rays-field, now card-vs-CPU parity: no.** That law is "the discrete agrees with the continuum" (user, memory discrete-move-order-dependence). Turned into GPU parity, it holds by construction, so it is a test rewritten to pass.
   - Keep rays-field reading "unknown: field pending", and add the parity as its own law, consistency.card.
   - Make the parity compare every list in w.of (W53), not active, folds, into, source and momentum.
7. relativity.c without its field arm and matter.vacuum without the field-level calibration: accepted for now. List them where the pending field is named (W50), so the arms come back when it does.

## W56 W55's fixes (laws-rays dfb0279f, 00de9676), 2026-12-28, from the test-builder's report

- **Accepted:**
  - fits A·f(d) + C with C free (dof n − 2), the moved-source twin still reported, and masses and constants on fitted amplitudes;
  - heldPower with a planted 1/d, a planted 1/d² and a null, the null never holding;
  - rays-field restored and reading "field pending";
  - consistency.card on every list, with joins, XOR charge and a 2000-tick arm;
  - tides against the stencil on 1/d, Anderson redrawn per seed, pending arms named, and wep and strong saying "pull not measured".
- **The power has a cost.** 1/d against 1/d² is separable only at a per-point error of .0025, from .02 at 16 seeds, which needs (.02/.0025)² = 64× the seeds: about 1000 seeds on 16³.
  - Unless the GPU pilot's real error is far below .02, every held verdict will read unknown at affordable seeds. Size this from the pilot first, before building more held laws on it.
  - A larger box widens the fit range (d 2–6 now), which separates the shapes for less than more seeds.
- **The body clock is a reading, and it should be labelled.** It is the ways at the body's points that light from dark, a tick. Sending only happens onto dark ways, so this rate also falls where more rays arrive. Near S it partly measures the local ray density, not only the body's internal update.
  - Put the same clock's reading in a vacuum with ρ raised by hand (no S) beside it. The part of Δrate/rate that this explains is the occupancy, not gravity.
  - redshift is read at one R (4), so it is the sign and size, not the 1/R shape, as the says states.

## W57 the engine's W50 and W53 fixes (twophase 0c9beffb, 346d49e7), 2026-12-28

- **W53: accepted.** gpu.ts compares every list in w.of by name. It runs joins under both readings (ring, cross joins, a part, 200 ticks, three theories) and a 2000-tick EVEN24 case per theory. All 29 ray cases are bit-exact.
- **W50.1 naming: accepted.** G.md writes 9 theorems and lists 28 as pending, each with its reason, for 37. The NaN check now runs on the numbers.
- **The 3-SE mask is a selection rule. Change it.** A mean within 3 SE of zero becomes NaN, and the theorem goes pending. So only significant results get written, and a resolved null reads as "pending", the same as "not run".
  - A null can be a result: no shielding, no short push, a pull bounded below a size.
  - Write it as "|x| < 3·SE = …", a measured bound. Keep pending for what wasn't run or can't be read.
- **W50.2: accepted, with one label.** headingsAlone with /c beside each rule, counted tick to tick, gives 0 throughout.
  - /S.1 and /S.v have no sources in that world, so their 0 is vacuous. Label them "not run: no body", or add a sending body and a moving body.
- **DerivationRays' mapping onto the field's words needs a check.**
  - blocked = 1 − made/P/T reads creations a point a tick as a probability. That holds only if a point creates at most once a tick; on the two-phase tick it may create on several lines. Show max made per point per tick ≤ 1, or define blocked as the share of points that created.
  - The comment says `made` is counted at each unfold (Kernel.ts). If so, it counts hand-backs as creations. Say which events increment `made`.
  - lost = Δfolds a point a tick: fine, if no theorem reads it as an annihilation count.
- **Caveats:**
  - **gravity.clock "stands" at β .707 with .657 ± .053** against √(1 − β²) = .707: 0.9σ, an 8% error. With the max(5%, 3σ) rule, a 3σ tolerance of 16% would also pass 1 − β/2 (.65) and 1 (Galilean, no dilation at all, 6.5σ: excluded). Report which alternatives the error excludes, not just that it stands.
  - **vacuum.occupancy does not stand: .101 against .2015.** Accepted as honest. The .2015 is the closed form of the one-phase tick, so label it that way, or derive the two-phase closed form before calling this a failure of the theory rather than of an old formula.

## W58 the first GPU held pilot, and the clock control (laws-rays f8ea869a, 359faad0), 2026-12-28

- **Clock per dark way: accepted.** Lit-from-dark over the ways dark the tick before removes the occupancy channel exactly, and it is a better control than a hand-raised ρ, which relaxes long before t 2000.
  - The pilot is null: +1.6e-2 ± 1.7e-2 at body +4, −1.5e-2 ± 1.7e-2 at −4. Occupancy is about a tenth of the noise.
- **The held excess at d1 has shrunk, and that needs reconciling before anything else is built on held space.**
  - Pilot: G b .04, 16 seeds, t 2000–2400, current head. d1 is 1.94 ± 1.18 %pt.
  - Before the hub /t fix: W48 had +6.3 at b .05 and +9.8 at b .1, linear in b, and W49's step response reached +12.8 at b .1 by 2000 ticks. Linear scaling predicts about +5 at b .04, so the pilot is about 2.6σ low, a factor of about 2.5.
  - Possible causes, to be told apart:
    - the hub /t fix (6ebdc272) moved the vacuum (ρ .12 → .10);
    - the drift handling (the free C, and no far-half subtraction);
    - the read window.
  - One cheap check: rerun W48's exact design (t 100–400, twin-subtracted d1) on the current head, b .1, 16 seeds on the card, about 3 min. If d1 is still about +10 there, the shrink is in the late window or the drift. If it has dropped, the fix removed most of the near-body held excess. Either way main should know.
- **Power: held and the pull can't be read on 16³ at affordable seeds.** The pull needs about 74k seeds for 1e-4, and the 1/d amplitude about 50k. Ways to reduce the variance, before going to a bigger box:
  1. **Brightness ladder.** The signal grows as b and the vacuum noise doesn't, so b .2 needs (.2/.04)² = 25× fewer seeds than b .04. W48 found held linear in b over .05–.1. Run b .1, .2 and .4, check linearity, and read the dim limit as the slope. Bright bodies are black-hole predictions only if the response is nonlinear.
  2. **Use every tick.** The lagged cross-correlation of held(d, t) with a modulated source (W48's period-400 design) beats the noise by √(ticks per correlation time) against a twin difference. It also gives the spread speed per shell, W49's open question, from the same runs.
  3. Then a bigger box, for the d range.
- **Tides −2.44 on the stencil's own points: accepted.**

## W59 the engine's W57 fixes (twophase a83d7606), 2026-12-28

- **Accepted:**
  - 36 measured nulls, each as mean ± SE and |x| < |mean| + 3 SE, and the 12 theorems resting on them say so;
  - pending kept for runs not made;
  - /S.1 and /S.v "not run: no body";
  - gravity.clock's exclusions: √(1 − β²) not ruled out (0.2–1.0σ), no slowing ruled out (3.1–7.1σ), 1 − β/2 ruled out at β .447 (5.5σ).
- **blocked as the share of points that created: checked, consistent.**
  - `made` increments once per quiet point that creates (Tick.ts:158, 258), and that point lights all its dark lines.
  - The share is 1 − .986925 = .0131, against §26's quiet share .0132. Rays created come to about .013 × ~12 lines × 2 ≈ .31, against §26's .280 a point a tick.
  - So blocked is the creation-event share, not a ray count. It is consistent with the researcher's rays.
- **vacuum.occupancy should be unjudged, not "does not stand", until the two-phase closed form exists.** The comparison tests an old formula against the new tick. The header reads as the theory failing, while the says reads as the formula being out of date. Make it "unjudged: no two-phase closed form" and keep the .101 against .2015 in the text.

## W60 held space on the current head: shell 1 only, linear in b (test-builder, laws-rays eac80c5a), 2026-12-29

- **Accepted:** the shrink is the head's. W48's own design (t 100–400) on the current head gives b .1 d1 3.4 ± 1.3, against W48's 9.8, and the late window agrees (2.8 ± 1.0). So the hub-/t fix removed about two thirds of the near-body held excess.
  - d1 is linear in b at 35–40 %pt per unit b in both windows, so the dim-limit slope is defined.
  - Using the shared twin's repeating d2–d6 pattern as noise and differencing across b is right.
- **The continuation from d1, computed on the differenced ladder (b .4 − b .1)/.3** (d1 42 ± 6, d2 −1.7 ± 3, d3 −.9 ± 2 %pt per unit b):
  - A 1/d tail fitted over d2–d3: A = −3.0 ± 4.2, and A < 9.7 at 3σ, which is 23% of d1. Continuing d1 (A = 42) is excluded at about 10σ.
  - A 1/d² tail: A = −7.2 ± 10. Continuing d1 is excluded at about 4.9σ.
- **The registered rule's blind spot (point 5 of the report) is real.** With a free amplitude and a free C, a flat null can only read unknown, never fail. Add the companion check as proposed, pre-registered now, with one change to how it is worded.
  - **Why d1 may not be the same field.** d1 is where the source's own rays land first. Held space there can be a contact term (the source's emission folding its neighbours) and not the near end of a potential. A real potential could sit underneath at a far smaller amplitude.
  - So the verdict should carry two statements:
    - (a) "held space does not continue d1": both ratios h(2)/h(1) and h(3)/h(1) excluded against 1/d and 1/d² at 3σ, at the brightest rung, with linearity across the ladder;
    - (b) a bound on any tail, A_{1/d} < X·b at 3σ (now 9.7 %pt per unit b), stated as a bound, not a value.
  - "Fails" goes on the held-space-as-potential reading if (a) holds. "Gravity fails" doesn't follow until the pull is read, and the pull still isn't measured.
- **For the user's picture ("the discrepancy spreads at c"):** a static profile in a closed box can be null while a front still travels. Use the modulated source's lagged cross-correlation (W58 point 2) on the brightest rung as the second test, before telling the user that held space carries nothing past the neighbours.

## W61 held space under the permuted readings, and the modulated source (laws-rays 502414d6, 5588a62c), 2026-12-29

- **Accepted as measured.** The setup: G, 16³, 16 seeds on the card, t 2000–2400, the (b .4 − b .1)/.3 ladder differenced per seed.
  - Default reading: d1 38.2 ± 3.5, h(2)/h(1) .014 ± .049, h(3)/h(1) −.052 ± .025.
  - unfolds 'members only': ratios −.046 ± .053 and .030 ± .034.
  - 1/d and 1/d² are excluded at > 4σ in both.
  - The modulated source (b .4, period 400) has d1 at 6.0 ± .4 with a lag of 20 ticks, and d2–d6 null after the look-elsewhere allowance. So no front passes shell 1.
- **The permutation covers 2 of the free readings, not all.** The user's answer was "Permute the free readings". Kernel.ts's Readings for G also has these switches, which may bear on held space:
  - folds ('standing points' | 'all it holds'): whose edges fold. This is the most direct lever on how far folding reaches.
  - lights ('its points' | 'all it holds'): a source lighting the ways of what is folded into it.
  - grows ('yes' | 'no'): room made at the edge by a lone creation, which is the expansion side of held space.
  - meets ('across an edge' | 'on a point too'): a second annihilation channel, so more held.
  - holds, trades (the /t trade count) and keeps.
  - Run each one that is valid on the two-phase tick, or say why it isn't (one-phase only, or no effect on a fixed source). Then the verdict "held space reaches only the neighbours under every reading" is earned. steer-if-free is XOR+XOR's rule and is a no-op on G, so it needs no run here.
- **hubTrades 'no' is correctly labelled a diagnostic.** It contradicts /t's text (W49), so it isn't a free reading.
- **Small items:**
  - h(3)/h(1) −.052 ± .025 under the default is −2.1σ: a possible deficit ring at d3. W48 saw a ring on 16³ too (d2 < 0 < d3). Look at it in the 20³ ring run, not here.
  - d1's lag of 20 ticks is a fold and unfold time (held points live ~180 ticks, W48), not travel. It isn't a speed.

**W61 addendum: the switch probe.** The test-builder's plan is accepted: each switch on G's held world on the card, compared list by list to the bit against the default; a bit-identical switch is "no effect", and any other goes through the ladder.
- **One limit.** Bit-identical over 300 ticks of one seed proves no effect only if the events the switch gates happened in that run. grows acts only on a lone creation with nothing to hand back. meets 'on a point too' and some trades readings act only on rare coincidences.
- So for each switch found identical, also count the events it gates in the default run (for grows, the lone creations). Call it "no effect" only if that count is > 0. A count of 0 means "not exercised here", and the switch needs a world that exercises it.
- Use 4 seeds and the full 2400 ticks for the identity check. On the card that costs little.

## W62 what the lowering misses for held space: §3 and G.ray against Tick.ts (twophase 283e79ae), 2026-12-29

A code-and-text review, with no runs. The question is where Tick.ts (lowerTwo) is narrower than §3's three facts and G.ray's /1, /2, /t and /c, or where the words leave a reading open. Each item is marked **reading** (a permutation of existing text) or **new rule** (needs the user).

**Who hands back, and when (Tick.ts:221, 258).**
- A whole hub that is quiet (hubk 0, block[root] 0, root quiet) hands back its newest member and creates.
- Otherwise, in a busy hub:
  - every quiet member returns itself (`if quiet[n] == 1 { if n != h { returning[n] = 1 }`);
  - in the default reading, a quiet root also hands back its newest member that has no ray.
- So a ray on one member keeps only that member, and the hub leaks its other members one by one while rays still cross it.

**M1 (reading, strongest candidate). /2 at a hub: Vertex = the whole hub.**
- /2's `x: Vertex{neutral}` is one vertex, which for a folded hub is the whole hub. W49 used the same argument for /t at hubs, and that fix changed the vacuum.
- `neutral` for a hub means no ray on any member and no source. Read that way, nothing in a hub unfolds while any member carries a ray, and a quiet member doesn't return itself.
- Switch: `unfolds: 'whole hub'`, with hand-back only when hq_ holds.
- Consequences to measure:
  - A hub holding the source is never neutral, so it never unfolds. It keeps every fold made at its edge and grows.
  - That gives a held region spreading out from the body, the "more vacuum near mass" shape. Measure its size against t; growth without bound would be the black-hole end.
- Also, hq_ reads block of the root only. Under M1 it reads block on every member.

**M2 (reading). A ray routed through a hub occupies every member on its line.**
- P sends an arrival out by its line's other end through the inner edges, in one tick. k_ counts the active ways at each member n, so the members a ray passes through inside the hub count as empty and can return themselves.
- "Rays occupying spatial points" read with line identity: the ray occupies the line's points in the hub.
- Switch: `occupies: 'its ways' | 'its line through the hub'`. It matters mostly together with M1's default off.

**M3 (reading, of a word whose definition is recorded). What makes rays refract.**
- Fact 2: "the space stays annihilated, which causes rays to refract". In the lowering, /t (`Vertex{busy & vacuum}`, where vacuum means no source stands on it, Kernel.ts:141) trades at every busy point, whether held or not. So held space never changes how rays move, except by the hubs' line routing.
- Reading: refraction where the space is annihilated, i.e. /t only at folded points (members or roots of a hub with ≥ 2 points).
- Expected mechanism: rays scatter in the held region, stay near it longer, and keep more of it held, which feeds back outward.
- Switch: `refracts: 'every busy point' | 'held points only'`.
- This changes what the recorded word `vacuum` lowers to, so run it as a permutation and take it to the user before adopting.

**M4 (reading). Which point a root hands back.**
- "hand back a point it holds" doesn't say which. The lowering takes the newest (LIFO, last/newest).
- Switch: `handsBack: 'newest' | 'oldest' | 'coin'`. Oldest returns the inner folds first, which keeps outer recent folds, the ones near the body's rays, held longer.

**M5 (new rule, ask the user). Fact 1's beat is not a stable state of the lowered vacuum.**
- §3 fact 1 has a vacuum creating everything, then annihilating everything, with source rays "falling in between". W44: the uniform beat escapes to ρ .11–.23 within 10–20 ticks of a single flipped ray, and the settled vacuum carries about 2.4 rays a point.
- In that vacuum, "rays on folded points" are mostly the vacuum's own rays. A source's extra ray changes held space only where a point would otherwise be quiet (about 1.3% a tick), so its reach is diluted to its neighbours. That is what W58–W61 measured.
- The words separate the source's rays (out of phase) from the vacuum's (in phase), but the lowered state has no phase to tell them apart.
- Anything that makes the beat an attractor, or keeps only out-of-phase rays holding points, needs a new bit or a new rule. That is the user's call.
- One cheap reading test first: start in the exact beat with a source at b .1 and track the disturbed radius R(t). If R grows at about 1 hop a tick and the beat never heals behind the front, the "discrepancy spreads at c" of fact 3 is the beat's breakdown, not a held profile. The user should see that picture.

**M6 (diagnostic, no switch). What shell 1's excess is made of.**
- It can be more folds (a rate: the source's rays meet vacuum rays) or longer holding (a lifetime: rays keep points from going quiet).
- A direct flux effect predicts h(2)/h(1) ≈ .25 (flux ∝ 1/d²). The measured .014 ± .049 excludes that too, so shell 1 is probably the block bit or the folds the source makes, not occupancy.
- Measure the fold rate and the mean held lifetime per shell, source against twin. That says which of M1–M4 can carry it further.

**Not gaps:** the block lasting one tick ("as the tick began" in /2's text); no-carry (`carries`); /1's fold of the two meeting hubs; grows (already in the W61 probe).

**Order:** M6 diagnostic, then M1, then M1 + M2, then M3, then M4, each on the (b .4 − b .1)/.3 ladder with the W60 companion judge. M5's beat test runs beside them. M1, M2 and M4 are readings of the existing text and can be adopted if a single one survives. M3 needs the user's OK on the word, and M5 is a new rule.

## W63 the beat as an aggregate: review of the researcher's design, fact 3's reading, and the M1/default estimates, 2026-12-29

The user's answer on M5: the beat is an aggregate effect, at least in G, on aggregate in G^XOR, at least away from mass; with mass it has to be measured. So there is no phase bit.

**The design (period-2 component and lag-1 autocorrelation of regional create and annihilate counts, at several region sizes, G and XOR, rays and field, then by shell round a body) is the right start. Four changes:**
1. **Lag-1 autocorrelation can't tell a beat from local refractoriness.** A point that just created is lit and can't create next tick. §26's re-creation profile (P(makes | made k ago): k=0 .07–.10, k=2 .04–.06, k=3 .02, rest .012) gives a negative lag-1 correlation of regional counts at every region size, with no coherence between points.
   - The discriminant is the scaling with region size N. Incoherent cells give period-2 power ∝ N (amplitude ∝ √N). A coherent, phase-locked beat gives power ∝ N² (amplitude ∝ N).
   - Better: the phase-demodulated cross-correlation between points at distance r, C₂(r) = ⟨(−1)^t δc_i(t) δc_j(t)⟩, and from it a coherence length ξ.
   - "The beat on aggregate" is real as a field-like thing only if ξ is several hops or more.
2. **Measure the whole spectrum (lags 1–8), not only period 2.** §23 found a 3-tick breathing in the field, and §26's age table has its peak at k = 2–3. The aggregate rhythm may be period 3, or a band.
3. **Use complex demodulation in windows, not one global (−1)^t.** In a box where the exact beat is unstable (W44), the phase can drift or form domains. A fixed reference averages a real but drifting beat to zero. Read the local phase per region and window, and correlate the phases.
4. **The field can show only the mean mode, not the coherence.** Its per-cell closure drops pair correlations (W52). So compare rays against field on the mean period-k response only, and read ξ and the phase correlation on the rays (GPU).

**Is "a body suppressing or shifting the regional beat, and that spreading" the right reading of fact 3? Yes, as a reading. It is also the first one with a mechanism for long range, but only if the beat is coherent.**
- A phase of a coherent oscillation is a soft (Goldstone-like) mode: a point source of phase slip gives a static 1/r profile in 3D (Laplace) and travels as a front.
- An amplitude, such as the held count or the lit share, is a stiff mode. It relaxes within the correlation length, which is what W58–W61 measured: shell 1 only.
- So the pre-registration:
  - (i) in the source-free vacuum, ξ ≫ 1 hop. If not, the beat has no stiffness, and a body's phase effect dies within ξ like held space.
  - (ii) round a body, the beat's local phase shift against the twin falls as 1/d over d ≥ 2, with a 1/d² alternative, and the amplitude suppression is read beside it.
  - (iii) switching the body on sends a phase front at about c (lagged correlation per shell, as W61's design).
- If (i) fails, fact 3 under the aggregate reading is stopped by the vacuum's own incoherence. That is a measured result to show the user, not a reason to add a phase bit, which the user has declined.

**The researcher's estimates:**
- **M1 (whole-hub unfold) freezes the whole vacuum.** With about 2.4 rays a point, nearly every hub of 2 or more always holds a ray. So hubs never return, folds (.009 a point a tick) collect everything into hubs, and nothing grows round the body in particular. Accept that as the expected outcome. Confirm it with one short card run (ρ, the folded share and the mean hub size against t, about 300 ticks). If it freezes, reject M1 as a reading; don't run the ladder on it.
- **The default as 1/d² × attenuation is already strained by the data.** With ℓ 5.3, a pure flux term predicts h(2)/h(1) ≈ .25 × e^(−1/5.3) ≈ .21. The measured .014 ± .049 excludes that at about 4σ if d1 were all flux.
  - So d1 needs a contact term (the block bit or the source's own folds, W62 M6) of at least ~8 of its 38 %pt per unit b at 3σ, and the flux term at most ~30.
  - The estimate has to carry both terms, and M6's diagnostic (fold rate against lifetime per shell) splits them.
- **One consistency point for the judges.** If held space follows the ray flux (∝ 1/d²), then held space is a force-like density, not the potential. W54 registered h ∝ 1/d because held was read as the potential.
  - Under the flux mechanism, the matching law is h ∝ 1/d² with the force read directly, not as h's gradient, which would be 1/d³.
  - Which one held space is, is a reading. The judge must name it before the runs, as W54 did, and not switch after.

## W64 the landing triage (joint 5588a62c..8ad6641c, the merge onto main 45 files), 2026-12-29

- **Class (b), both engine bugs, accepted:**
  - (1) steer re-read `bounced` after `loose` had cleared it. The order is now route, trade, steer, loose; the XOR+XOR sub-cycle holds 12/12, and G is bit-identical.
  - (2) `follow` was stale at quiet points and hubs; it is now cleared at every point at P's start.
- **Class (a), the todos by reason:** field pending (presets 66 run on rays, field 9, reduce 2, trades 1, engine 1), the reader can't read /1 (drawing 3, field 2), no two-phase closed form (1), measured null (1), the beat is aggregate (1). Each states its reason, and none turns a judge into a pass.
  - derivation.test lets a theorem stand false where it rests on an unread number on the rays. That is a loosening, but a bounded one, since the nulls are listed in G.md (W59).
  - world.test's settled-ρ check now reads the kept ρ in place of .198. With no two-phase closed form, no independent number pins ρ, and what is left is "one vacuum from another start and box, within .012". That's acceptable, but it is now a self-consistency test, not an anchor.
- **The hand-back is inert because of own-ways creation, not by its wording (engine's question).**
  - On the one-phase tick, `lights_around` lit "the rays a step on along every line dark here", at the neighbours, so the point's own ways stayed dark for XOR+XOR /2's hand-back (`closed`/`lattice`: own ways `!r.active`).
  - "/2 acts on the point's own ways only" (user 2026-12-28) moved creation onto the same own ways, so by the time the hand-back runs it finds none dark.
  - Two user-approved texts (12-25 hand-back, 12-28 own ways) now overlap. Readings to permute:
    - (i) hand-back reads its ways as they stood when the tick began (`was`, as `lights_around` does), so it re-signs the lines /2 lights: joined ways +, as many lattice ways −;
    - (ii) hand-back first, then `lights_around` on what stays dark.
  - Judge both on what the hand-back was for: the nucleus's electrons, as in hyd why.md §19 on the one-phase tick. If both or neither work, ask the user.
  - **For the merge:** state in the landing commit and on the atoms and hydrogen laws that hand-back is inert on the two-phase tick. Every result that rests on it (hydrogen electrons, the nucleus cloud) is not carried over until a reading lands.
- **world.test's todo text is wrong.** It says lit-whole G "is dark after one meeting". W43 measured 1 → 0 → .938 → 0 → .93… on the two-phase tick: once all is dark nothing is blocked, so everything is made again.
  - Write the todo as "period-2 blink, measure zero (user 2026-12-28)", or assert the blink itself.
  - The new test "every edge meets at once" asserts only one tick, which is fine.
- **Class (c), server.test 10/21 failing the same as on main:** accepted as pre-existing. Rerun the one 60 s timeout unloaded once before calling it load.
- **Verdict: the merge may go,** once the hand-back regression is stated (commit message plus the atoms and hydrogen laws' says) and the world todo text is fixed. Nothing else found blocks it.

## W65 the gravity gate (user: "Requirement for landing is gravity working"), 2026-12-29

The merge waits on gravity. These are the checks every gravity claim must pass before it counts toward the gate, fixed now, before any result:
1. **Settled.** Read from t ≥ 2000 (W49's d1 creep and d3–d5 arrivals), against a no-body or moved-body twin, with the box drift taken by the twin or a free C (W55). 16³ or larger, the current head, and the seeds' SE from a jackknife.
2. **The law named before the judge.** The judge names held, the beat's phase or any other carrier as either the potential (law 1/d, alternative 1/d²) or the force density (law 1/d², force read directly). It names the other as the alternative, and doesn't switch after the numbers (W54, W63).
3. **Past shell 1 means d ≥ 2.** d1 is the body's neighbours, where a contact term sits (W60, W63). Brightness ladder differenced per seed, linear across rungs, and the dim limit as the slope.
4. **A force on a body.** The paired pull on a dim test body, with the seeds sized for a 3σ bound near 1e-4 a tick; else "pull not measured". A profile alone, potential or density, passes the gate only as "carrier found", not "gravity works".
5. **The beat (vs17, W63 pre-registration):**
   - (i) ξ ≫ 1 hop in the source-free vacuum, from C₂(r) by hop within half the box's largest hop, demodulated at the spectral peak (period 2 and 3);
   - (ii) the body's phase shift ∝ 1/d over d ≥ 2, against 1/d²;
   - (iii) a phase front at about c on switch-on.
   - Each is judged on rays at 16³ or larger. 10³ CPU pilots count only as pilots.
6. **The researcher's derivation (the fold rate and lifetime a 1/d profile needs)** is judged on three things:
   - it starts from the measured settled numbers (quiet .013, folds .009, held lifetime ~180, ℓ 5.3);
   - it says which term of the rules supplies each factor;
   - it predicts a number the current head can be checked against before any reading is changed.

## W66 the researcher's held-space derivation (a fold rate and lifetime for 1/d), 2026-12-29

- **Accepted as the right shape:** held space is a screened (massive) field. It is made where the source's rays suppress quiet points, it relaxes locally with τ ≈ 180, and its own spread is λ = √(Dτ) ≈ 1.3 hops. That explains the shell-1-only result and agrees with W63 (an amplitude, not a soft mode). A 1/d profile out to d 6 needs Dτ ≥ 36, about 22× what the head gives.
- **Prediction registered for the current head:** quiet's shell-2 to shell-1 ratio is ≈ .06, and held's is ≈ −.02. Held's agrees with the measured .014 ± .049. Quiet's ratio is the new check: it must come from the same runs (t ≥ 2000, twin, ladder).
- **Three points:**
  1. **The block counts twice.** A lit ray stops creation at its own point (k_ > 0) and, through E0's block bit, at the point a step on along its line. So one source ray suppresses quiet at about 2 points, not 1. Say whether Φ carries that factor, because it changes the predicted shell 1 and the d2/d1 ratio of quiet.
  2. **Hop shells are not spheres.** On EVEN24 a hop shell d mixes Euclidean radii, and N(d) at d 1–3 is not 4πd². W54's registered 1/d and 1/d² (and heldPower's plants) are in hops.
     - Compute the predicted shell means of 1/R and 1/R² from each point's own R, as the tides fix did, and judge h(2)/h(1) against those, not .5 and .25.
     - Otherwise a true 1/R reads as off-law at small d.
  3. **D as fold-driven transport.** Held space isn't conserved: it is made and lost locally. Its long reach can only come from what makes it, the ray flux Φ ∝ e^{−d/ℓ}/N(d) with ℓ 5.3, not from D. So the profile is Φ's shape convolved with a 1.3-hop kernel.
     - Before folds 'all it holds' is run, predict its D (or λ) and the d2/d1 of held under it, and register them. A reading that moves the held region has to reach Dτ ≥ 36 to pass, and the run checks the predicted number first.

## W67 folds 'all it holds', the W61 identity probe, and M1 (test-builder), 2026-12-29

- **folds 'all it holds' and trades 'one a point': both fail, accepted.** The setup: 16 seeds, ladder b .1/.4 against the dark twin, t 2000–2400, card.
  - folds: d1 37.5 ± 3.1, h(2)/h(1) −.100 ± .041, h(3)/h(1) .028 ± .030.
  - trades: −.034 ± .041 and .035 ± .029.
  - 1/d and 1/d² are both excluded at > 3σ. The hop-shell targets (.5, .25) aren't W66's Euclidean shell means, but no correction of that size moves a ratio near 0 up to the law, so the verdict stands.
  - **Process note:** W66 asked for folds' D and d2/d1 to be predicted and registered before this run. They weren't. A fail needs less protection than a pass, but register the prediction for every reading still to run.
- **A held deficit ring at d2.** Under folds 'all it holds' d2 is −3.8 ± 1.5 %pt per unit b (−2.5σ). The default had d3 −.052 ± .025 of d1, and W48 saw a ring on 16³. The researcher's arrival-veto screening predicts a small negative d2 (held ≈ −.02 of d1); this is about 5× that.
  - Pool all the ladders already run (default, members only, folds, trades) for d2 and d3 with their SEs. A consistent negative ring is a structural part of held space round a body (a screened profile with overshoot) and belongs in the derivation.
- **The W61 identity probe: accepted.**
  - lights 'all it holds' and grows 'no' have no effect, with their gates exercised (126k point-ticks, 92k unfolds). holds, meets and carried 'is pushed' are not read.
  - keeps 'nothing' and carried 'stays' change about 125 numbers over 4 × 2400 ticks with a fixed source. By W61's rule they go through the ladder, unless the differences are shown to sit at the source's own points (where its hub folds) and to be below the ladder's resolution. Say which lists and points differ.
- **M1 'whole hub': rejected,** as predicted (W63). Single share falls from .138 to .0027 and hub size grows from 4.3 to 9.4 by t 300, globally, not round the body. There is no settled vacuum.
- **Still to permute, from W62:** M2 (a ray occupies its line through a hub), M3 (/t only at held points: a recorded word, the user before adopting), M4 (hand back oldest or coin), and the three other trades variants, each with its predicted d2/d1 registered first. Then M6, the quiet-by-shell check of the .06 prediction.

## W68 the W67 answers (laws-rays 6160697b), 2026-12-29

- **Euclidean shell references: accepted.**
  - h(d)/h(1) for d 2–6 is .544, .362, .270, .215, .179 under 1/R, and .293, .128, .071, .045, .031 under 1/R².
  - Re-judged on these: the default, members only, folds and trades 'one a point' exclude 1/R at 11–16σ and 1/R² at 5.7–9.6σ. hubTrades 'no' excludes neither (SE .31).
  - The shapes stay separable from a per-point error of .0025, at 1.4% amplitude error.
- **The pooled ring: accepted as "a d2 dip at about 2σ, not a consistent ring".** Pooled d2 is −1.86 ± .82, d3 +.27 ± .52, with the shared-seed caveat noted. Drop hubTrades 'no' from the pool: it contradicts /t's text and is a diagnostic, not a reading. Its weight is small, so the verdict doesn't change.
- **Predictions registered before the runs: accepted.** The prediction for trades 'a ray once', 'head-on' and 'one try a point', keeps 'nothing' and carried 'stays' is d2/d1 = 0 ± .05. 'head-on' and 'one try a point' have a lower d1 and no D.
  - keeps 'nothing' and carried 'stays' go through the ladder, since their 125 differing numbers aren't located.
- **Order: accepted.** M6 (quiet by shell, against the researcher's .06 and −.02) after 'a ray once'. M2–M4 as the engine lowers them.

## W69 predictions registered before the runs (test-builder), 2026-12-29

The critic and researcher have stopped; the test-builder judges each gravity run on W65's gate. Every judge names held as the potential (law 1/R, alternative 1/R², by hop shell: W68's .544, .362 and .293, .128). All ladders are ladder2: b .1/.4 against the dark twin, t 2000–2400, per seed differenced, 16 seeds unless said.

- **hubTrades 'no' (a diagnostic, W68), 48 seeds:** d1 ≈ 11 %pt per unit b (the field's ff10 registers 26: a match flags a rays/field gap in the hub layer); h(2)/h(1) = 0 ± .17, h(3)/h(1) = 0.
- **refracts 'held points only' (M3, a probe; adopting it is the user's):** h(2)/h(1) = 0 ± .05, so 1/R and 1/R² are both excluded; d1 per unit b within ±30% of the default's 38; λ stays ≲ 1.5 hops (W66's Dτ ≥ 36 is not reached).
- **handsBack 'oldest' and 'coin' (M4):** h(2)/h(1) = 0 ± .05; d1 within ±20% of 38. Both fail.
- **M6 (b .4 and .1, 16 seeds):** the researcher's W66 numbers, δq/q(2) / δq/q(1) ≈ .06 and δheld(2) / δheld(1) ≈ −.02.
- **vs17, the beat (W63; W65 item 5), rays on the card at 16³ and 20³, G and XOR:**
  - (i) the source-free beat is incoherent: C₂(1)/C₂(0) within ±.1 at periods 2 and 3, of both make and lit, so ξ < 1 hop; P2 grows as N (not N²) over hop balls of radius 0–4; P2/var under 1 by hop 4 (no peak).
  - (ii) no 1/R phase profile round a body (b .1, .4): the shell coherence ⟨z z_body⟩/⟨z²⟩ is 0 within its error at d ≥ 2; ⟨z²⟩ by shell rises over the vacuum only at d ≤ 1.
  - (iii) a switch-on run (the body lit at a settled t, the phase change by shell over time) only if (i) passes: moot if the beat is incoherent.
  - Basis: the L 8 smoke run, make C₂(1) −.045, lit −.09. If (i) fails as predicted, the beat is no carrier and W65 item 5 closes negative.

## W70 predictions registered: the one-phase Newton checks on the two-phase tick (test-builder), 2026-12-29

The checks that gave Newton on the one-phase trade model (spec/answers.md 2026-12-22 night), rays on the card, the current head (laws-rays 5934d99f), box 28³ EVEN24 joined, body b 1 at 0, test point b .25 (start amended in W71). Every pull is body less the same seed with the body dark, × R² over the box's Ewald factor (3D, from round4/ewald.py: .954, .874, .729, .476 at x 6, 8, 10, 12; .975, .946, .900, .838, .765 on the diagonal (k,k,k), k 3–7). The judge names the pull × R²/Ewald as the force (law: flat in R; alternative: falling faster); W65 item 4.

- **(a) outflow** (the body's outward heading a point by Euclidean shell, body less twin, × R², 1 seed, every 4 ticks): not flat; under 10% of its R 2 value by R 4 (the held ladders: nothing past shell 1).
- **(b) pull × R²/Ewald** at x 6–12 and the diagonal, 2 seeds: not flat; at R ≥ 8 consistent with 0 at 3σ, or falling more than 2× from R 6 to 12. If it is flat, the force passes W65 item 4 on this setup, whatever held space does.

## W71 predictions registered: annihilation by shell (the user: gravity is both held folded space and the rays annihilating), 2026-12-29

Before the runs. The W70 setup is amended: the box is warmed 600 ticks dark (the two-phase vacuum, ρ ≈ .101, not the one-phase .197869), then the body and test point are lit, and the pull is read from 200 ticks after (early and late halves to t 3000 apart). Readout by Euclidean shell, body less twin from the same warmed state and seed: /1's annihilations a point a tick (rays lost across each edge in /1's pass, half to each end, every 4th tick by passes on the processor from the card's state), held share, and the deficit Δheld + Δann.

- **The split source × vacuum against vacuum × vacuum is not observable in the rules:** a ray carries no mark of where it was made (W63's note: a source's ray can't be told from a vacuum ray). What is read is the twin's own rate (vacuum × vacuum, the twin) and body less twin (what the body's rays change), which is the source's part.
- **Prediction:** Δann is positive at R 1–2 and is consistent with 0 at R ≥ 3 at 3σ; it does not follow the bare flux's e^{−R/5.3}/R² (Δann × R² is not flat to R ≈ 5 and does not fall only as e^{−R/5.3}). The deficit Δheld + Δann likewise sits at R ≤ 2. If Δann × R² does follow e^{−R/5.3} out to R 6, the annihilation carries the source's reach where held space doesn't, and the pull is read against it.
- The same readout is then run on the default held ladder (b .1/.4, 16 seeds, t 2000–2400, and a fresh seed set offset by 1000), prediction: Δann(2)/Δann(1) = 0 ± .1.

## W72 predictions registered: the pull screen over the changeable two-phase additions (test-builder), 2026-12-29

The user: the 12-28 two-phase additions are changeable; fix them so gravity works. Screen, each switch alone from the default (joint 7ba9b290, card parity first: gpu.ts G XOR+XOR, the switches' cases included): box 20³ EVEN24 joined, warmed 600 ticks dark, body b 1 at 0 and test point b .25 at x 4, 6, 8 lit, the pull read from 200 ticks after (early and late halves to 1500 after), 2 seeds, body less twin from the same warmed state, × R²/Ewald; with the engine's fold tally (offered, vetoed, taken, blocked) on the test body's near and far sides beside it. Judged on the sign (toward the body) and on pull × R² across R (flat: Newton). The judge is the force (W65 item 4); held and annihilation by shell are read only on the survivors.

- **default:** no flat pull × R²; the sign at R 4 is away from the body (the 12³ smoke: −2 to −3 in the world's momentum units), so the source repels a dim test body on the two-phase tick.
- **veto 'off':** the engine's C-list: the veto makes the repulsion, so its sign flips (toward the body) at R 4–6; not flat.
- **veto 'toward the keeper' and 'away from the keeper':** opposite signs to each other at R 4; one of them toward the body.
- **block 'off':** the near-side deficit (blocks on the ring toward the source) grows, and the pull moves toward the body against the default; not flat.
- **lightsGate 'none', guards 'any', offers 'one per edge':** no sign registered; pull × R² not flat (no mechanism for reach proposed).
- **offers 'one per edge' with veto 'toward the keeper':** as veto 'toward the keeper'.
- A switch passes the screen if the pull is toward the body at all three R, at 2σ each, with pull × R²/Ewald flat to 30% over R 4–8; then the vacuum must still settle (ρ steady over the run) and the full W70 pull (28³, R 6–12, both directions) and the held + annihilation ladder are run on it.
- **Addendum, before the runs (the user: consider why each decision was made; research/2026-12-29/purposes.md):** every screen also runs the purpose checks of the rows it touches, rays on the card, 12³ joined, no source: one ρ from starts .02, .2, .8 (spread under .01); an emptied 3³ patch heals (within .03 of the bulk by t 40); a front from one flipped way keeps travelling (lattice hops; folds may shorten paths); the largest hub and held share; Σ polarity and Σ charge exact over 1000 ticks on XOR and XOR+XOR. The order hash is the engine's CPU shuffle check plus card parity (gpu.ts). On the default (8³ smoke): one ρ .1005/.1004/.1009, the patch heals, the front travels, Σ exact, largest hub 10–14.
  - **refracts 'held points only' (M3, the user's wording "refracts on a previously annihilated point"), screened second:** prediction, the pull's sign does not change from the default's and pull × R² is not flat; ρ from the three starts stays one vacuum. If it passes the screen, the slits/interference and CHSH laws are run on it before anything else (its /t row).
  - Prediction for the purpose checks: veto 'off' breaks Σ polarity (not exact on XOR) and grows the largest hub; block 'off' fails one ρ (two attractors, §18–19) and the patch does not heal; the others pass.
- **Addendum 2, before the runs (joint 8daa08c4, strands 'go on': a ray a fold leaves on a hub's inner way goes on along its line, the veto's overwrite routed instead):** screened right after M3, as candidates: {strands 'go on', veto 'off'} and {strands 'go on', offers 'one per edge', veto 'off'}. Prediction: rays on inner ways 0 and Σ polarity/charge exact (the overwrite is gone), but the largest hub grows past 30 points at 12³ (the veto's other purpose, no percolation), which fails row (a); the pull at R 4–6 turns toward the body (veto off, the C-list), not flat in R. The order of the screens is now: default, M3, the two strands candidates, lightsGate 'none', guards 'any', offers 'one per edge' (alone and with veto toward), then veto and block as tally diagnostics only (they fail their purposes on the engine's CPU checks). Rays on inner ways (the engine's count) is added to the purpose checks.

## W73 predictions registered: the vacuum's own fold push by shell (the engine's radial estimator), 2026-12-29

A single held test point's take asymmetry is ~1e-3 a tick at R 4 (the engine), which needs ~800 / 4,400 / 14,000 seeds at R 4 / 6 / 8: the 16-seed pull (default only, kept) can see only a coupling ~10× that. The shell estimator reads instead the vacuum's own fold pushes round a held body (b 1 at 0, not moving) against a twin with no body, with no test body: every take on a way at p pushes p along its edge, summed along r̂ (+ away from the body) per point per Euclidean shell, ticks 1000–3000, 28³ joined, start .12, 4 seeds, rays on the card; the default, M3, lightsGate 'none', offers 'one per edge', guards 'any'. Judge: push × R² flat and toward the body (negative) is Newton.

- **Prediction:** the sign is set by C1's vetoes against C2's blocks; on the default the push is toward the body at R ≤ 3 (the 10³ smoke: −1.5e-3 at R 1) with magnitude ~0.02/R² a tick per point, i.e. push × R² ≈ −0.02 if Newton. I predict it is not flat: |push × R²| falls by more than 2× from R 3 to R 8 (the held profile sits at shell 1, W66's λ ≈ 1.3), and at R ≥ 6 it is consistent with 0 at 3σ. Among the readings, guards 'any' differs at the body's points only, so it changes R ≤ 1; lightsGate 'none' and offers 'one per edge' change the magnitude, not the falloff; M3 removes /t at standing points and so shortens it.

## W74 predictions registered: M3 against the default, more seeds (test-builder), 2026-12-29

From W72–W73's first reads: the default's 16-seed pull at R 4 is toward the body (about 2.6 ± .9 in pull × R²/Ewald, both halves), and M3 (refracts 'held points only', the user's own wording of where /t acts) is the only reading whose radial fold push is inward at every shell R 2–8 (R 4–8 mean of push × R² −1.35 ± .56e-3, 4 seeds). Registered before the runs; SEs are over seeds (the jackknife of a mean is the seeds' SE).

- **(1) radial, 28³, 16 seeds, ticks 1000–3000, M3 then the default:** M3's push × R² is negative and flat at about −1.4e-3 over R 2–8 (within 2σ of one value at every shell); the default's is not (mixed signs past R 2, its R 4–8 mean consistent with 0).
- **(2) pull, 20³, R 4/6/8 on x, 64 seeds, M3 then the default:** M3's pull × R²/Ewald is toward the body and flat in R (one value within 2σ at the three R); the default's R 4 stays toward the body and its R 6–8 are consistent with 0.
- A Newton pass on W65 item 4 needs (2) flat and toward at 3σ at each R, and (1) agreeing in sign; then the 28³ pull at R 6–12 both directions, and the purpose checks plus slits/CHSH for M3 (its /t row).

## W75 predictions registered: M3's radial power, 64 seeds (test-builder), 2026-12-29

From W74's read (28³, 16 seeds, batched; jackknife over seeds): M3's push × R² over R 3–9 is −.934 ± .179e-3 against the default's −.09 ± .23e-3, and the body's outflow × R² is flat at .92 ± .03 in the same run (push/outflow −1.01 ± .18e-3). W74 (1) is read as a partial pass: flat from R 3, two thirds of the level, and R 2 (−5.35e-3) is an excess. Registered before the run.

- **(1) radial, 28³, M3, 64 seeds, ticks 1000–3000:** a weighted fit of push = A/R^n over R 3–10 (shells weighted by the pooled variance, n and A jackknifed over seeds) gives n = 2 within 1σ, with A ≈ −.9e-3 a point a tick. The outflow's own fit in the same worlds gives n ≈ 2 too. The push's n and the outflow's n agree within 1σ.
- **(2) then the 64-seed pulls, M3 first,** as W74 (2).
- No 64-seed default radial: its 16-seed zero (W74) stands as the control.

## W76 predictions registered: the default's far push, window against box (test-builder), 2026-12-29

The default's push × R² over R 3–7/9 (jackknife over 16 seeds) reads −.81 ± .22e-3 at 20³ over t 300–1200 but −.09 ± .23e-3 at 28³ over t 1000–3000; box and window are confounded. The 2×2's other half, 16 seeds each, registered before the runs:

- **(a) 28³, t 300–1200:** about −.8e-3 (the tail is there early).
- **(b) 20³, t 1000–3000:** about 0 (the tail is early-time only). If it stays near −.8e-3 instead, the tail depends on the box, not the window.

## W77 predictions registered: M3's far held floor against the box (test-builder), 2026-12-30

The engine reads a flat held floor in M3-64 at 28³ (t 1000–3000): Δheld ≈ 5.6e-4 a point, R 5–13. Registered before the 20³ run (M3, 16 seeds, t 1000–3000, the same window):

- If the floor is the box's (the vacuum level shifting box-wide), it scales as 1/volume: about (28/20)³ ≈ 2.7× higher at 20³, about 1.5e-3, R 5–9.
- If it reads about the same (about 5.6e-4), it is a real far held excess round the body.

## W78 predictions registered: the expected push on the test body (test-builder), 2026-12-30

The 64-seed pull on a test body (20³, b .25) does not resolve at R 6–8 (SE 1.3–3.6 in pull × R²/Ewald). The quieter estimator: the fold-push tally on the test body's own points (each take on a ray at one of them, along (p − q), toward the body), a tick, body less the run without the source, x R²/Ewald, in the same worlds as the pull. Registered before the runs (20³, 64 seeds, one world a batch):

- **(0) the check, M3 at R 4:** the expected push and the pull agree in mean up to one fixed factor (the momentum's units), the same factor early and late within 2σ, and correlate per seed (r > .5); the push's SE relative to its mean is at most half the pull's.
- **(1) M3 at R 4/6/8:** the expected push x R²/Ewald is toward the body at 3σ at R 4 and falls faster than flat by R 8 (as M3's radial push, n ≈ 4 ± 1, W75).
- **(2) the default at R 4/6/8:** toward at R 4, consistent with 0 at R 6–8.

## W79 predictions registered: what moves a test body, per shell (test-builder), 2026-12-30

W78 (0) failed: the fold-push tally on a test body's own points does not track its pull (per-seed r −.20, push .02 ± .02 against pull 1.03 ± .54 at M3 R 4); under `carried: stays` a take writes no momentum. The test body's momentum comes from its own sends' recoil (/S.1) and the hold (ν · held kicks). Estimator: those two parts at every point of a shell as virtual test bodies, body run less twin, x R², jackknife over 16 seeds, 28³, t 1000–3000, M3 and the default. Registered before the runs:

- **Recoil is outward** (away from the body), about + the kept-momentum flux in size and shape (≈ 1/R²).
- **The net sign is open.**
- Check: the per-shell sum at R 4 agrees with the noisy pull's mean there (the same factor), within 2σ.

## W80 predictions registered: many test bodies a world (test-builder), 2026-12-30

The R 4 check (M3, 20³, 64 seeds) showed the test body's pull is its own send recoil toward the space it holds: per seed r(pull, swallow + recoil) = .99, swallow ≈ 0, the hold (ν, lowering-only, not derived) small and reported apart. A vacuum point does not stand in for a body (radv: no far tail). So: many real test bodies a world (one point, b .25, held), each shell in its own worlds (R 4: 4, R 6: 8, R 8: 14 bodies, at least 6 hops apart), 28³, 16 seeds, against twins with the same test bodies and the source dark; M3 and the default. Registered before the runs:

- **(0) the decomposition holds per shell:** r(pull, swallow + recoil) > .9 over seeds, the hold within 2σ of 0.
- **(1) cross-talk:** with every other body (HALF), the per-body mean pull agrees with the full run within 2σ (M3, R 8).
- **(2) M3:** R 4 toward the body (as at 20³, about 1 in pull x R²/Ewald); R 6–8 consistent with 0 (radv found no far tail on vacuum points). A Newton pass would instead need R 4–8 flat and toward at 2σ each.
- **(3) the default:** R 4 toward, R 6–8 consistent with 0.

## W81 predictions registered: the default's pull, steady or transient (test-builder), 2026-12-30

The default's many-body pull (28³, 16 seeds; toward the body, x R²/Ewald, a body) is flat over R 4–8 at .67 ± .19 over the whole window, but 1.20 ± .27 early against .22 ± .21 late (source lit at t 600). Next: the default at R 6 (8 bodies, 16 seeds), the source lit from t 0, read t 1000–9000 in four blocks of 2000, with the box-wide take deficit and the test bodies' held space per block. Registered before the run:

- **Steady:** all four blocks agree, at about .2–.6.
- **Transient:** the pull falls to 0 by the last blocks. Matched against the take deficit and Δheld per block: a fading pull that tracks a still-settling vacuum is the switch-on, not gravity.

## W82 predictions registered: 'past the hub' at 28³, R4/R6/R8 pooled (test-builder), 2026-12-30

Setup: ownHub 'past the hub' (joint f0db3e43). 28³, 16 seeds, lit from t0, blocks 1000-2000 and 2000-4000. Pull per shell and pooled, ×R²/Ewald, with box-wide Δtakes drift.

- **Survivor:** the pooled pull is above 3σ in both blocks, and Δtakes is flat (no growth between blocks).
- **No far pull:** the pooled pull is under 3σ in the late block, or fades as at 20³ (R4 .75 to .38, R6 null). Then recoil alone gives no far pull under this reading.
- Expected: no far pull. The 20³ late block was .38±.26 at R4 and −.42±.47 at R6.
- **Result (judged by test-builder):** no far pull, as expected. Pooled pull t 1000-2000 .01±.62, t 2000-4000 .30±.38. Late block per shell: R4 .42±.27, R6 .54±.62, R8 .17±.66. Swallow ≈ 0, hold ≈ 0, Δtakes flat at −2.6e-5. No shell reaches 3σ.
