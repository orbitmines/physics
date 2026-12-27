# Test audit: is each law's test an accurate test? (2026-12-27)

This audit covers every law in `session/Laws.ts` that has a test, at the versions on main at 19:55: vacuum v5, kept v3, pull@R
(`pullAt`) v2, flux v5, coasting v3 and aberration v3. Results already executed are re-read where they exist (DATA/laws, the
`.data/laws` folder of the editor), and the earlier versions the task named are covered too.

The checks that settle questions were run niced, one at a time, under 10 minutes and 2 GB each. Their scripts are in
`research/audit/`, run from the repository with `nice -n 19 node --import ./server/ray.ts research/audit/<script>.ts`:

| script | what it does |
|---|---|
| `law.ts` | Runs one law's test as `testLaw` does. The world, twin, ask and rules can be changed by environment; `RULES='/S.v'` keeps only those rules (a known-answer world). |
| `shells.ts` | The kit's shells read on an exact 1/R² field (the analytic calibration of the flux). |
| `gross.ts` | The net sign beside the gross sign and the count of signed rays (the kept tests). |
| `front.ts` | How fast and how strongly a held source's net pull reaches test bodies at R 4 to 8, on axes and diagonals. |
| `cone.ts` | How far out a source and its twin differ after t ticks on the field (causality of the twin difference). |

Verdicts: **accurate**, **accurate with caveat**, **inaccurate** (the number does not mean what the verdict says) and **unknown**
(not settled by what could be run).

## Verdict table

| law (test) | theories | accuracy | the main reason | withdraw cached / reported verdict? |
|---|---|---|---|---|
| matter.vacuum (vacuum v5) | G, XOR, XOR+XOR | inaccurate (judge) | The seed bar (SE < 1% of lit over 3 seeds) is a coin flip on the finite box's own sampling noise. The binomial "even" check ignores pair correlations. | yes: XOR "fails" (1.1%) and any "holds" |
| em.charge (kept v3) | XOR+XOR | accurate | Exact count; pairs do come and go (the gross count goes 4780 to 1096 while the net stays 1056). | no |
| em.polarity (kept v3) | XOR, XOR+XOR | accurate with caveat | XOR's loss is real, but it comes from the lowering's `merge` landing, not from the rule text: say so. | no, but reword XOR's "fails" |
| gravity.inverse-square (pull@R v2) | G, XOR, XOR+XOR | accurate with caveat | It reads the law's quantity (a pull, net of a twin, settled). But the near zone is strongly anisotropic, so axis or diagonal decides R 4 to 6. The floor check is inverted. There is no known-answer calibration (Derivation's G exists). | yes: the v1 "fails" (box 36, R 4 to 12) |
| gravity.gauss (flux v5) | G, XOR, XOR+XOR | accurate with caveat (field), inaccurate (rays line) | See the flux entry below. | yes: every v4 "partial 15 to 19%" (it was not physics) |
| gravity.first-law (coasting v3) | G, XOR, XOR+XOR | field: accurate with caveat; rays: inaccurate | On the field, speed is fixed by transport (the known-answer run gives the identical track). Rays: one seed of whole kicks; the body at rest drifts 0.29 a tick. | yes: v1 hand-mass "holds" and the v3 rays "0% kept" |
| gravity.aberration (aberration v3) | G, XOR, XOR+XOR | inaccurate | See the aberration entry below. | yes: "182% of the way to the retarded place" |

The flux test (gravity.gauss) has three faults:
- the kit's own shells differ by ±4.5% on an exact 1/R² field;
- the first shell read is in the near zone;
- the open box is not converged at R 7 (+6% from box 24 to 30).

Of the 15% fall, about 10 points are these. The rays line is noise.

The aberration test (gravity.aberration) has three faults:
- c = √2 is used for the light-retarded place, but along an axis a ray goes 1 a tick;
- the test bodies sit at R 6 to 8, in the anisotropic near zone where the force is not central, so "aim" does not estimate a place;
- the held-source miss (0.85 to 1.87) is bigger than the lag it corrects (≈ 0.6).

## Findings for the kit itself (Measure.ts), affecting every test

1. **The generic plateau check false-alarms on zero-mean quantities.** `plateau` measures the move against the series' largest
   |value|. Under XOR the vacuum's polarity sits at 1.6e-5 ± 8e-4, and it reads "still falling −27%". Fix: take the scale of a
   signed quantity from its gross (Σ|sign|, or lit), or say settled when the move is within 3 standard errors of the window means.
2. **`edges` checks only the centre, never what is read.** The flux shells and every tracked test body go unchecked: "no place
   read" on pull@R, coasting and aberration. Fix: pass every read point to `edges`:
   - for shells, the shell's farthest point along each open axis;
   - for tracked bodies, each body's place at each look.

   Fail when one is fewer than `margin` steps from an open end. On flux the margin needs to be about 8 steps, not 4 (see the flux
   entry).
3. **Window labels are hard-coded.** The flux and pull@R `says` say "ticks 120-180 and 180-240" (pull@R "180-240 and 240-300")
   whatever `from` and `ticks` are. Derive them from the ask.
4. **The field's twin difference is not causal at ray speed.** `cone.ts`: a held source against its twin (field, box 24, sent)
   differs out to 4.24, 8.49 and 12.73 after 1, 2 and 3 ticks. That is 3√2 a tick, three times the longest ray step. The amplitude
   beyond the light cone falls from 5.6e-3 (t 1) to 2.6e-6 (t 8).

   In `front.ts` this gives a transient of ±1e-5 at R 8 by tick 3, 30 times the settled pull there. It dies out by about tick 10.
   It does not touch a pull read at tick 60 or later. It does mean:
   - no test may read a signal's arrival time as the speed of the rules;
   - "retarded" must be defined by a measured front, not by `step`.

   It is a property of the field's lowering (several rule passes a tick, each reading neighbours); the rays are bound by the same
   rule reads, one step a pass. Not fixed here: flagged for the integration agent and the derive.
5. **The near zone is anisotropic.** `front.ts`, field, box 24, source b .05, read at tick 36 to 40:

   | test body | R | net pull a tick (+ toward) | R²F |
   |---|---|---|---|
   | (4,0,0), axis | 4 | −2.4e-5 (pushed) | −3.8e-4 (the v1 cache had −3.86e-4) |
   | (3,3,0), face diagonal | 4.24 | +1.1e-5 (pulled) | +2.0e-4 |
   | (−4,−4,0), face diagonal | 5.66 | +1.05e-6 | 3.4e-5 |
   | (0,6,0), axis | 6 | +3.5e-7 | 1.25e-5 |
   | (0,0,−8), axis | 8 | +3.5e-7, still rising | ≥ 2.3e-5 |

   At the same R the sign depends on direction up to R about 4, and the size by about 3 times up to R about 6. Any test with
   bodies at R ≤ 6 reads the lattice's near-zone pattern, not a central law. This affects the pull@R crossover and aberration's
   test bodies.
6. **Off-centre box.** EVEN24 cube N spans −N/2 … N/2 − 1 (box 24 spans x −12…11), so the origin is half a unit off-centre. That
   is harmless for twin differences, but a held body's own pull has a constant part from it (the twin takes it off). Note it in
   `edges`.

## Per test

### matter.vacuum — vacuum v5 (G, XOR, XOR+XOR)

Runs (`law.ts`, v2 world: box 12 closed, 1728 points × 24 ways, 160 ticks, 3 seeds; v5 changes only the judge):

| theory | lit at tick 160 | SE over 3 seeds | as % of lit |
|---|---|---|---|
| G | .1981 | .00143 | 0.72% |
| XOR | .2124 | .00243 | 1.1% |
| XOR+XOR | .2157 | .00163 | 0.75% |

- **Does it measure the law's quantity?** In part. "The same always" is read as one snapshot of the global lit share at tick 160
  compared across seeds. The binomial snapshot noise of 41,472 ways at p .2 is σ = .00196, so the SE of 3 seeds is .00113 for a
  perfect vacuum. The bar (SE < 1% of lit = .00198) passes only if the seeds' sd is under 1.75σ. With 2 degrees of freedom an
  ideal vacuum fails it about 5% of the time. Pair creation (rays made both ways along a line) correlates ways and raises the
  variance honestly, so XOR (2.1σ) "fails" on its correlations, not on a vacuum that is unsteady.

  The v5 "even" check (3-step cells against the binomial, < 1.5×) has the same flaw: it treats correlated pairs as independent.
- **Run long enough?** Lit settles by about tick 80 (the v5 lit-only plateau is right). The closed box's `space` grows
  steadily: +24% over the last quarter, about 0.8 a tick. That is the vacuum's own growth, a rate, not a level. v5 dropping it from
  the plateau is right; better, check that its *rate* is steady (the plateau of d space/dt).
- **Known-answer calibration:** none yet. Proposed:
  1. *Exact:* under G the derived vacuum is ρ = .197869 (Derivation.ts, the field's closed form). The rays' lit, averaged over the
     plateau window and the seeds, must agree with it to 3 SE. G measures .1981 ± .0014, which agrees. For XOR and XOR+XOR use
     their field level (the rays must agree with the field to 3 SE: the levels agree).
  2. *Kit:* the same world with no rules (`rules: []`, lit .2 at random). Nothing moves, so the cells' spread must read 1.00 ± .1
     of the binomial. This proves the "even" statistic.
  3. *Ergodic bar for "the same everywhere":* the cells' spatial spread of a snapshot against one cell's spread over the plateau
     window (time). A homogeneous stationary vacuum gives a ratio of 1 whatever its correlations. Judge "even" if the ratio is in
     [0.8, 1.25] with ≥ 30 cells.
- **Judge against the noise:** replace "SE < 1% of lit" with: each seed's lit averaged over the plateau window (≥ 40 reads), the
  seeds' means consistent with one value (χ² against their own time-SE, p > .01), and the derived value inside 3 SE (G).
- **Switches doing nothing:** none.
- **Withdraw:** yes. XOR's "fails" (would be, 1.1%) is noise, and so is G's and XOR+XOR's "holds" by the same bar. Re-judge with
  the bar above.

### em.charge — kept v3 (XOR+XOR)

`law.ts` reads Σ charge .044 a way, kept every tick for 60. `gross.ts` reads:

| tick | lit | net | gross | signed rays |
|---|---|---|---|---|
| 0 | 4780 | 1056 | 4780 | 4780 |
| 10 | 5910 | 1056 | 2460 | 2460 |
| 30 | 5862 | 1056 | 1316 | 1316 |
| 60 | 5516 | 1056 | 1096 | 1096 |

- **Measures the law's quantity:** yes. It is the total over every lit way, exact integers, the right observable.
- **Long enough:** an exact count needs no plateau (`exact: true` is right). Sixty ticks is enough: 77% of the charged rays are
  annihilated in pairs.
- **Active:** yes (v3's Σ+ check, and the gross above). The test is not vacuous.
- **Calibration proposed (known violation):** the same world with open ends (`cube(10, 'open')`). Charged rays leave through the
  ends, so the kit *must* read "fails". This proves a loss is seen. The XOR polarity run (below) is a natural known failure for
  the same kit.
- **Judge:** a 1e-6 relative tolerance on an exact sum is right.
- **Caveat:** the test sets `readings.carried: 'goes along'`, not AS_WRITTEN's `'is pushed'`. With no bodies it changes nothing,
  so drop it and run as written.
- **Withdraw:** no.

### em.polarity — kept v3 (XOR, XOR+XOR)

- XOR+XOR: kept (1056 → 1056, the gross changing 4780 → 5312 → …). The test is accurate.
- XOR: the net falls 1056 → 818 → 650 → 526 → 427 → 322 → 273 over 60 ticks, while the gross stays equal to lit (every lit ray
  is signed). The loss is real, not a measurement error. Under XOR the lowering's landing is `merge` (`Kernel.ts landOf`:
  `merge` unless both polarity and charge are carried). Two alike rays landing on one way become one, so an excess polarity is
  lost in proportion to itself (about 2.3% a tick). XOR.ray's text keeps polarity in every rule: the loss is the reading `holds:
  'one'` with `merge`, not the rule.
- **Fix:** the says should name it ("lost by the merge landing, a reading of the lowering: LAND=darkc keeps it, as on XOR+XOR").
  Add a reading permutation, the same test with the darkc landing, so the verdict shows which reading fails.
- **Calibration:** as for charge.
- **Withdraw:** no (but reword).

### gravity.inverse-square — pull@R v2 (G, XOR, XOR+XOR)

The reading:
- a held source b .05 and seven held test bodies at R 4, 6, 8, 10, 12, 16 and 20, field, open box 52, sent;
- each pull net of the twin with the test bodies alone, in windows 180-240 and 240-300;
- judged on the far points beyond the last pushed one.

Not run here: 140k points × 300 ticks × 2 worlds is far over 10 minutes. It is judged on its design and on the cached v1 result
(box 36, R 4 to 12, 1442 s):

| R | 4 | 6 | 8 | 10 | 12 |
|---|---|---|---|---|---|
| R²F | −3.86e-4 | 1.53e-5 | 3.12e-5 | 3.12e-5 | 2.76e-5 |

v1 was settled to 0.88%.

- **Measures the law's quantity:** yes. It is a force on a test body, net of a twin, along the line to the source: Newton's
  quantity itself, which the flux was only a proxy for. Caveats:
  - The raw pull on each held test body is about 100 to 200 times the source's part (for example 5e-5 against 3e-7 a tick at R
    10), because the test body's own push in the box is large. The twin subtraction is exact on the deterministic field only if the
    test body's response is linear in the source. Check it (calibration a).
  - Test bodies are on axes except R 20 at (12,16,0). In the near zone, axis and diagonal differ by 3 times at R 6 and in sign at R
    4 (kit finding 5). The "crossover" and whether R 6 counts as far therefore depend on which direction each R was put on, not
    only on R.
- **Long enough and far enough:** reading at 180 to 300 is enough for R ≤ 20 (pulls settle at about 140 ticks by R 20). Box 52
  keeps R 16 (z −16) and R 20 about 10 from the ends. But `edges` never checks it, so add the bodies as read points. In v1, R 12 at
  6 from the end read 12% low, the same edge pull-down as the flux's outer shells.
- **Plateau tolerance:** `moved < 10%` is as loose as the 10% "holds" bar. Use 3%, or set the noise from the windows, as the floor
  does.
- **The floor check is inverted:** `ok: dev > noise` fails exactly when the points agree with Newton within the noise. It is not
  in `needs`, so it does not change the state, but it is shown as a failed check on a good result. Fix:

  ```
  floor = { ok: noise < .3 * max(dev, .1),
            says: 'the windows' noise X against the bar 10%' }
  ```

  That is, the reading must be able to tell 10% (the measurement resolves the bar), whatever dev is.
- **Calibration:** none. Proposed:
  1. *Linearity:* the same world at source b .025. F(.05)/F(.025) must be 2.00 ± 5% at every far R. This proves the twin
     subtraction reads the source's part, and that the source is dim (the dim limit the law is for).
  2. *Isotropy:* one extra test body at the same R as a far one, on a diagonal (for example R 12 at (0,12,0) and (6√2,6√2,0) →
     (8,8,0) at R 11.3, compared through R²). The ratio must be 1 ± 5% where the law is judged. Where it fails, those R are near
     zone, whatever the sign.
  3. *Known value:* the derive's G (derivations/G.md, `gravity` theorem: Ḡ from the Ewald-corrected wrapped box, "the same at 6
     and 8"). R²F/(m_S m_T) on the far points must match Ḡ within 10%. That makes the verdict "Newton with the derived G", not
     only "some 1/R²".
- **Withdraw:** the v1 "fails" (587% off, slope −3.95) in DATA/laws `6ca5b634…`. Its spread was the R 4 push and the R 12 edge,
  not the far law. v2's design already fixes both.

### gravity.gauss — flux v5 (G, XOR, XOR+XOR)

Runs: the v4 cache (box 16 and 24, open) and `law.ts` at box 30 (open, 160 ticks, from 80; 274 s). A box 36 run was stopped at 15
minutes. `shells.ts` gives the calibration.

**Calibration (exact).** An exact 1/R² radial flux at every point, summed over the kit's shells (round(R/√2)), gives Σ 1/R² per
shell. It is the same for boxes 24, 30 and 36:

| R | 2.87 | 4.26 | 5.65 | 7.06 | 8.50 | 9.90 |
|---|---|---|---|---|---|---|
| Σ 1/R² | 18.88 | 17.31 | 17.83 | 18.05 | 18.18 | 17.48 |

So the kit alone puts ±4.5% between shells (R 2.87 is 9% above R 4.26) on a field that obeys Gauss exactly. That is half of the
10% "holds" bar.

Raw flux net of the twin, field, G, b .1, and the same divided by the shell's Σ 1/R² (×1000):

| box | 2.87 | 4.26 | 5.65 | 7.06 | 8.50 | 9.90 |
|---|---|---|---|---|---|---|
| 16 (v4, t 50) | .0369 | .0302 | .0261 | .0206 | – | – |
| 24 (v4, t 240) | .0377 / 2.00 | .0321 / 1.85 | .0311 / 1.74 | .0296 / 1.64 | – | – |
| 30 (audit) | .0378 / 2.00 | .0325 / 1.88 | .0321 / 1.80 | .0315 / 1.75 | .0302 / 1.66 | .0270 / 1.54 |

- **Measures the law's quantity:** it measures the net *ray-number* current out of whole shells. It is the right observable for
  "what a body sends obeys Gauss", but rays are made and annihilated, so it is conserved only if the body's excess is not absorbed
  between shells. The wrapped box's correction q(1 − V(<r)/V) is exact for a uniform sink (Poisson with the mean off), which is
  what the derive assumed. If the sink follows the local excess (screening), the correction is the wrong model, and the wrapped
  verdict leans on that assumption. Only open boxes converging in size can tell the two apart.
- **Long enough:** yes. The two windows agree to 0.03% at box 24 (0.7% at box 30, ticks 80-120 and 120-160).
- **Far enough:** no. The outer read shell moves with the box: R 7.06 reads .0206 (box 16), .0296 (box 24) and .0315 (box 30),
  with box 30 still +6% over box 24. Box 30's R 9.90, 5 from the faces, falls again (.0270). The open-ends margin of 4 steps is not
  enough; about 8 is (box 30's R ≤ 7.06 has 8+). Box 36 decides whether box 30 has converged, so run it on the runner (about 15 to
  20 minutes).
- **Near zone:** the first shell read (R 2.87, two steps) is inside the 3 steps where a body changes the count. It is 7% above
  R 4.26 even after calibration, in both boxes, so it is the near zone, not the law.
- **What the 15% fall was:**
  - box 24, raw: 15.4% off one value;
  - divided by the shell weights: 10.4%;
  - without the near shell: about 6%;
  - box 30, R 4.26 to 7.06, calibrated: .0338, .0324, .0314 (×18), 3.6% off one value.

  So about 10 of the 15 points were the kit (shells), the near zone and the box. A residual fall of about 4 to 7% over R 4 to 7
  remains, undetermined until box 36: it either converges to flat or is a real screening length of about 20 units.
- **The rays line (wrapped, 3 seeds) is noise.** The shell flux's random part per look is about √(n·p/3W): for n = 306, p = .2,
  W = 24, that is about 0.9. Over 120 looks with a correlation time of a few ticks, and 3 seeds, the SE is about 0.08 against a
  signal of about 0.03. The same-seed twin does not cancel it, because the twin has decorrelated long before tick 120 (its
  difference adds √2). A run cannot tell the rays' Gauss law with fewer than about 100 seeds at b .1. Mark it "within the noise"
  through `floor` (seeds' spread per shell, 3 wanted): today runs > 1, but the judge never asks `floor` and `needs` leaves it out.
- **Fix:**
  1. Divide each shell's flux by its weight w_k/mean(w) from the analytic calibration (computed once per lattice, box and centre,
     no engine).
  2. Read from three steps out (R ≥ 4.26).
  3. Open margin 8 steps, or require two box sizes to agree within 2% at each R read (else drop that R).
  4. Put `floor` in `needs` for the rays line, and say "within the noise" when it fails.
  5. Judge holds or partial only on the converged open box. Use the wrapped box as the second reading (it must agree with the
     converged open box after its correction, which tests the uniform-sink model).
- **Calibration proposed:**
  1. The analytic shells (above, exact, runs in milliseconds).
  2. Box convergence (24 against 30, or 30 against 36).
  3. *Engine known answer:* a source in a world with only `/c` and `/S.1`. Rays go straight out and nothing is made or lost, so
     the flux through every whole shell must be one value after the shell weights for straight rays (the same `around` reading).
     This proves the twin, the windows and the open ends together. Not run here: `law.ts` supports `RULES='/c,/S.1'`.
- **Withdraw:** yes, every v4 "partial, 15.4% / 17.2% / 19.1% / 19.3% / 27.6% / 29.9% off one value" in DATA/laws. They read the
  kit's shells, the near shell and the box, not the theory. The v5 wrapped reading must be re-judged with the shell weights.

### gravity.first-law — coasting v3 (G, XOR, XOR+XOR)

Runs (`law.ts`): a body b .1 at its natural mass 2.4, given one whole kick p = 1, from x −10, box 24 open, 40 ticks, every 2.

| run | speed, first half | speed, second half | kept | p | at rest |
|---|---|---|---|---|---|
| known answer: rules `/S.v` only, lit 0 | .369 | .367 | 99% | 1 → 1 | 0 |
| G, field | .369 | .367 | 99% | 1 → .93 (tick 8) → 1.02 | 0 |
| G, rays (1 seed) | .095 | .000 | 0% | 1 → −3 | drifted .286 a tick (11 units in 40 ticks) |

- **Measures the law's quantity:** on the field it measures the earned-step transport, not the vacuum's effect on the body. The
  field track is *identical*, tick for tick, to pure transport with no vacuum at all. Speed is p/√(m² + p²) quantised to whole
  steps, and the vacuum moves p only by −7% to +2% in 40 ticks, too little to cost a step. The law's quantity is the momentum kept:
  judge p (momentum + push) kept, with the speed second. The judge prints p but judges v.
- **Kit bias (from the known answer):** the staircase fit reads .369 against the formula's .385 (−4.4%), because the first hop
  waits and a track every 2 ticks aliases hops about every 2.6 ticks. A 5% bar on speed is at the kit's own resolution: read speed
  against the calibration's speed, not the formula, or track every tick and fit hop times.
- **Long enough:** no. Forty ticks is all switch-on transient: the body is laid into a vacuum without its own field, and a pull
  takes 40 to 60 ticks to settle near it. Hold the body for about 80 ticks, then let it go with its kick (an event), and read
  ≥ 100 ticks after.
- **Rays:** one seed of whole kicks is noise. At rest the body random-walks to |p| about 3, which at m 2.4 is .78 of a step a tick
  (0.29 a tick measured). This is exactly the user's "aggregate" (spec/answers.md 2026-12-27: a slow dim body moves now and then,
  its speed is the average). Judge the mean displacement over ≥ 30 seeds against the at-rest twin's mean, with its SE (`floor` in
  `needs`).
- **Dimness:** b .1 is above the dim range (WEP breaks above about .02, memory ordinary-bodies-are-dim). With whole kicks, a dimmer
  body at natural mass is faster (b .01: m .24, p 1 → .97 c), so "slow and dim" cannot be set by one kick. State this in the says;
  it is a finding about whole kicks, not a test fault.
- **Calibration:** the `/S.v`-only world (run above, 6 s). It must read kept 100% ± 1% and speed equal to the formula within the
  kit's 5%. Use its speed as the reference for the theory's run.
- **Withdraw:**
  - the v1 "holds" with hand mass 2000 (a label moved by transport: drag ∝ 1/m was made about 8000 times smaller than at its natural .24);
  - the "integer momentum rounds to 0 at natural mass" claim as a coasting *failure*: it was the momentum laid by `velocity`
    rounding (round(m·v) = round(.024) = 0 for b .01), not the body.
  - v3's rays "0% kept" (one seed).

### gravity.aberration — aberration v3 (G, XOR, XOR+XOR)

The reading:
- source b .05 at x −10, driven at .1 (hand mass 20000), field, open box 30, sent;
- test bodies at (0,6,0) and (0,0,8), each pull net of the twin, every 10 ticks, from tick 60;
- calibrated by held sources at x −4 and +4.

The full v3 (4 worlds × box 30 × 140 ticks) did not finish in 10 minutes and was stopped. Audited from a box-24 variant's track,
`front.ts` and `cone.ts`.

- **The source's motion:** tracked, it hops 1 unit along x every 6 to 12 ticks, .1 a tick, so .1 c along an axis.
- **What "retarded" is computed with:** c = `m.step` = √2, the face diagonal. A ray along an axis goes 1 a tick on EVEN24
  (ElectroDynamics.ts: "a step along an axis is one, along a diagonal √2"). When the source passes x 0, the line to (0,6,0) is the
  y axis, so the light-retarded lag is β·D/1, not β·D/√2. The reported share is inflated by up to √2: 182% is about 130% at the
  axis speed. The rules' own causal speed is neither: the field's difference front runs at 3√2 a tick (`cone.ts`). "Retarded" must
  come from a measured front of *the pull* (`front.ts`: t50 at each R), not from `step`.
- **Near zone:** the test bodies at R 6 and 8 sit where the force is not central (kit finding 5): along an axis at R 6 the pull is
  a third of the diagonal's at 5.66, and at R 4 the sign flips with direction. "Aim" (the pull's line crossing the source's line)
  estimates a place only for a central force. Here it reads the lattice's angular pattern as the source sweeps the angle, which is
  why a *held* source "misses its place by 0.85 to 1.87". That miss is larger than the whole retarded lag (≈ 0.6 at the axis
  speed), and v3 corrects it by a straight line between two held places (−4, +4) over an angular pattern.
- **Long enough:** reading from tick 60 at R 6 to 8 is enough for a held source. A moving source's field near the bodies includes
  the switch-on at x −10, but that biases toward the present place, not away from it.
- **Fix:**
  1. Test bodies in the far zone, R ≥ 12, where pull@R's R²F is flat and isotropic, in a box with ≥ 10 steps to every end
     (box ≥ 44: run on the runner, not here).
  2. The light-retarded place with c measured per direction: the pull front t50(R), from a held source laid at tick 0 (the
     `front.ts` reading at the test body's R).
  3. The held-source calibration at the same place as each look: held runs at ≥ 5 places along the path, interpolated, not 2.
  4. Report the lag as a time, τ = (present − aimed)/v, beside D/c_front. That is the speed of gravity the rules give, which is the
     physics number (Laplace: c_g > 7×10⁶ c for a retarded pull).
- **Calibration proposed:**
  1. A held source at a known x reads aimed = x within 0.1 (v3 has a two-point form; extend it).
  2. A front-speed calibration (above).
  3. *Known answer at β → 0:* the same moving test at β .05 and .1. The share must be independent of β to 10% (a lag is linear in
     v); if not, the kit, not the field, is reading.
- **Withdraw:** yes. "The pull lands 182% of the way to the retarded place" is c taken as √2, a near-zone aim and a calibration
  larger than the effect. The old field's "2 to 3.6× the light-retarded lag" (memory gravity-critique-audit) should be re-read
  the same way.

## How the runner should show a test's accuracy: the `calibrated` check

Build it so that no law's verdict counts until the same kit has read a known answer right.

1. **Type (session/Laws.ts):**

   ```ts
   type Calibration = {
     /** what it is, for the says: "an exact 1/R² field", "transport alone", "a held source at x -4" */
     name: string
     /** the known-answer world, merged over the test's world as `also` entries are; `rules` keeps only those rule ids of the theory
      * (`[]`: none; `['/S.v']`: transport alone); `theory: 'G'` fixes the theory (theory-independent: measured once per engine),
      * else the theory under test */
     world: Partial<Preset> & { ask?: Partial<Ask>, rules?: string[], theory?: 'G' | 'tested' }
     twin?: Partial<Preset> & { ask?: Partial<Ask> }
     /** in place of measure(): an analytic reading on the same space (the flux's shell weights) */
     analytic?: (space: Space, ask: Ask) => Measured
     /** the known answer: did the kit read it, and what it hands the judge (a bias to take off, a floor, weights) */
     expect: (m: Measured, twin: Measured | undefined) => { ok: boolean, says: string, value: number, hand?: Record<string, number | number[]> }
   }
   Test.calibrate?: Calibration[]
   ```

2. **The judge gets the results:**

   ```ts
   judge(m, twin, theory, more, cal: Record<string, ReturnType<Calibration['expect']>>)
   ```

   It uses `cal[name].hand` (for example the shell weights, the static aim per x, the front speed per R, the transport speed).

3. **Runner (server/Laws.ts):** each calibration has its own key, sha256 of [law id, test.version, the calibration's JSON, engine,
   and the theory text only if `theory !== 'G'`], kept as `DATA/laws/cal-<key>.json`. A calibration is queued before every law
   job that needs it (`first = true`) and run in the same worker (`LAWS_JOB` with `{ calibration: name }`). Theory-independent
   calibrations run once per engine.

4. **The check (session/Measure.ts):** add `'calibrated'` to `CheckName`, with `SAYS_CHECK.calibrated = 'the kit reads a known
   answer right'`. `testLaw` appends one check per calibration: `{ name: 'calibrated', ok, says: '<name>: <says>', value }`.

5. **Verdict rule (testLaw):** `calibrated` is always needed: it cannot be left out by `needs`, for `exact` tests too, where the
   calibration is the known violation.
   - No calibration declared: state `unchecked`, says "uncalibrated: no known-answer case". This replaces today's
     settled-and-twin stopgap.
   - Pending: `unchecked`, "calibration pending".
   - Failed: `unchecked`, "calibration failed: …".
   - Passed: the judge's state stands, and the says ends "(calibrated: <names>)".

6. **Page:** each result cell shows a small mark: calibrated (filled), pending (hollow) or failed (crossed), with the calibration's
   says on hover. The law's graph draws the calibration's reading as a ghost beside the theory's: the shell weights' flat line,
   the transport track, the held source's aim. Then the eye sees the kit's own error bar.

7. **REPORT.md:** list each verdict with its calibrations and their values, so a session reading the report sees what the
   number's resolution is.

### The calibrations to declare, per test

| test | calibration | known answer | passes when | hands the judge |
|---|---|---|---|---|
| vacuum | no rules, lit .2 at random (`rules: []`, theory G) | cells spread = binomial | ratio 1.00 ± .1 | – |
| vacuum | the derived ρ (G only) | .197869 | rays' plateau mean within 3 SE | – |
| vacuum | field level, same theory | the field's settled lit | rays within 3 SE | – |
| kept (charge, polarity) | the same world, open ends | Σ changes (rays leave) | the kit reads `fails` | – |
| pull@R | source at b .025 | F ratio 2 | 2.00 ± 5% at every far R | – |
| pull@R | a diagonal test body at a far R | R²F equal to the axis one | ratio 1 ± 5% | which R are isotropic |
| pull@R | the derive's Ḡ (derivations/G.md) | Ḡ m_S m_T | R²F within 10% | Ḡ |
| flux | analytic 1/R² on the same shells (`analytic`, no engine) | one value | by construction | the weights w_k |
| flux | `/c` + `/S.1` only, same box (theory G) | one value after the weights | ≤ 2% off | – |
| flux | the open box at +6 size | the same flux at each R read | ≤ 2% | the R that converged |
| coasting | `/S.v` only, lit 0 (theory G) | kept 100%, v = p/√(m²+p²) | kept 1 ± .01, v within 5% | the transport speed .369 |
| coasting (rays) | at-rest twin over ≥ 30 seeds | mean drift 0 | mean within 3 SE of 0 | the floor |
| aberration | held source at ≥ 5 places on the path | aimed = place | after the bias, within 0.1 | the bias per x and tick |
| aberration | held source laid at tick 0 | the pull front t50(R) | – (it measures c) | c_front per R |
| aberration | the moving test at β .05 | share independent of β | within 10% of β .1's | – |

## What was run (scratch outputs in the session scratchpad, audit/)

- `law.ts`:
  - matter.vacuum on G, XOR and XOR+XOR (116, 153 and 129 s);
  - em.charge on XOR+XOR, em.polarity on XOR and XOR+XOR;
  - gravity.inverse-square (flux v4) at box 30 (274 s); box 36 stopped at 15 minutes;
  - aberration v3 at box 30 stopped at 10 minutes (timeout); a box-24 variant (200 s; its calibration worlds did not match the
    moved test bodies, so only its track is used);
  - coasting v3 on G (37 s), and its `/S.v` known answer (6 s).
- `gross.ts`: the three kept worlds.
- `shells.ts`: boxes 20, 24, 30 and 36.
- `front.ts`: box 24, 40 ticks (73 s).
- `cone.ts`: box 24, 8 ticks.
