# Critic round 11: what physics is untested, and which tests are flawed

Date: 2026-12-27. Inputs:
- the coordinator's lists A (11 untested areas) and B (10 suspect tests);
- research §10.43–10.44;
- hyd §41–43;
- phase/why.md (P1–P5, /t at 5.6 trades a ray a tick);
- spec/answers.md (12-27: /t is there to spread a discrete source into 1/R², and it may be reworded locally if that recovers QM; "audit what else changes first"; "when a result dies quickly … test that accuracy further, it might be a measurement issue").

No code was run. "Checked" means looked up online this round; "from memory" means not.

## 1. List A: what isn't tested yet, checked and ranked

Ranking rule: how much a result would decide, divided by what it costs now. It also counts whether it is blocked: does it need a body that coasts, bound levels, or a settled /t?

| rank | item | literature | why it's decisive | blocked? |
|---|---|---|---|---|
| 1 | **A1 Lorentz invariance against the rest frame** (moving clock, light-speed isotropy, Doppler, E² = p² + m²) | Bell, "How to teach special relativity" (1976; reprinted in *Speakable and Unspeakable*), checked via Brown & Pooley gr-qc/9908048: with a preferred frame, relativity must come from what moving rods and clocks are made of, not from slower rules. Strauch 2025 (arXiv:2506.23450, checked) does Bell's electron-round-a-nucleus example numerically in one frame. | The model has a global tick and a rest frame by the user's choice. The user's reading (answers 12-27): every ray moves at c, and a body's internal update is the share of its rays' motion not spent on translation. For a ray set, |Σh|/N = β, so the internal share is √(1−β²) by construction: N² − |Σh|² is invariant (round 9). Time dilation is that aggregate trade-off, not slower rules. T5a's sending, falling as −4.3β, is **not** evidence either way: its motion was imposed by re-pointing joins, not carried by the body's own rays. | No: a driven broken nucleus is a ticking clock now |
| 2 | **A2 Speed of gravity and aberration** | Laplace (1805): a retarded Newtonian pull needs c_g ≥ 7·10⁶ c for orbits to stay put. In GR the aberration is almost exactly cancelled by velocity-dependent terms, so c_g = c is allowed (Carlip, Phys. Lett. A 267:81 (2000), arXiv:gr-qc/9909087, checked; the journal ref is from memory). | G's pull is a fold-field built up at one step a tick. If it points at the retarded position, orbits grow (memory gravity-critique-audit: "retarded orbits grow"). Whether G has GR's cancellation is a yes/no on whether orbits can exist at all. | No: label bodies on the field are enough |
| 3 | **A6 Statistics: exclusion and bunching** | Hanbury Brown & Twiss (Nature 177:27, 1956, from memory): light from a chaotic source bunches, g²(0) = 2. Fermions antibunch (Jeltes et al., Nature 445:402, 2007, ³He against ⁴He, from memory). | One ray per way is exclusion, and it is on the **rays, which are light**. Electrons here are clouds, with no exclusion. That is the reverse of nature (bosonic light, fermionic electrons). A g² test on a ray beam is cheap and would show it directly: antibunched light would be a clean falsification. It also bears on the elements (Pauli needs exclusion on the electron side). | No |
| 4 | **A8 Conservation laws (Noether)** | Discrete translations keep momentum only up to the lattice (crystal momentum, umklapp). Discrete rotations keep angular momentum only up to the cubic group (from memory, standard). | "Energy as frequency" and "momentum as motion" need an operational energy and angular momentum to mean anything. Known: points − rays is kept exactly; Σheading is kept by /c, /t and /1, and not by /S.1's recoil. Unknown: energy, and L = Σ r × h. Cheap, and it is foundational to the rest. | No |
| 5 | **A4 Shell theorem / Birkhoff** | Newton's shell theorem: no pull inside a hollow shell. Birkhoff: no monopole radiation outside a pulsating spherical mass. | Superposition is proved (gravity.superposition), and shielding is measured at ~0.55 b. With shielding, a shell's far side is screened by its near side, so the pull inside a shell is *not* zero, and a test can measure by how much. A Birkhoff test (a shell whose brightness oscillates) checks whether a changing mass radiates a monopole. Here mass = emission isn't conserved, so it likely does. | No |
| 6 | **A7 Magnetism** | Purcell's derivation of magnetism as the relativity of Coulomb's force on moving charges (Berkeley Physics Course vol. 2, 1965, from memory). | Keeping EM is a stated goal (user). §10.44 shows steering rotates a charged set's heading with |h| kept. That is the Lorentz force's signature (it does no work) but with a random direction. Parallel currents should attract and antiparallel repel. | Partly: Coulomb's slope is unsettled (§10.25). Run anyway as a sign test |
| 7 | A5 Photoelectric threshold, Planck, Doppler | Lamb & Scully (1969, chapter in the Kastler volume, checked; contested, unrefereed) claim the photoelectric threshold follows from quantised *atoms* with classical light. | A threshold test needs bound levels first: it tests the absorber, not the packets. Planck needs a mode structure with energy ∝ ω (V4: not yet). Doppler goes into A1. | Yes (levels) |
| 8 | A3 Transverse polarisation | Light is transverse (Fresnel), so the 19th-century aether had to resist shear or rotation (MacCullagh 1839, rotational elasticity; Kelvin's gyrostatic model; checked). | §10.34 and V1 show G's vacuum is a fluid with no shear wave, so heading sound can't be transverse. Light here would need a polarisation *label* on rays (a direction ⊥ the way). XOR's polarity is a scalar ±, so this needs a rule. | Yes (rule) |
| 9 | A11 Larmor, Unruh, Hawking | Larmor: an accelerated charge radiates ∝ a². Unruh: an accelerated detector sees a thermal bath. | Larmor is testable with a driven, accelerated charged label (excess polarity flux against a). Unruh needs a detector. Hawking needs a horizon (bright bodies, "black-hole side"). | Larmor: no; the others: yes |
| 10 | A9 GWs, tides, precession | — | Tides follow from 1/R² (cheap, low information). Precession and GWs need orbits. | Yes (orbits) |
| 11 | A10 Cosmology | — | Coasting is measured, and the root is the user's own route (rotation curves). Nothing new to add before a0. | — |

### Test specs for the top 6

**A1. Lorentz invariance as the aggregate trade-off (no new rule)**
- **(a) The internal share of a body that moves by its own rays.** The quantity is the internal share: the part of its rays' motion not spent on translation. It must be read on a body whose motion is carried by its own rays' heading (|Σh| ≠ 0), not imposed from outside.
  - The only candidates so far are ray sets and heading packets. Set the excess heading's net |Σh|/N to β = 0, .1, .2, .3 by launching sets with biased headings (B3(b)'s packet and B5's larger structured sets, in the settled vacuum by twin difference). Read:
    - the centroid speed v (it should equal |Σh|/N);
    - the internal share 1 − |Σh|/(N·c) per ray against the internal update count: trades and turns per ray per tick that don't move the centroid.
  - **The user's reading:** internal update rate ∝ √(1 − v²), because N² − |Σh|² is invariant. The test is whether the rules' internal events (trades, meetings) track that share, or whether the vacuum's own churn swamps it.
  - **Not valid:** T5a's join-driven closed space (imposed motion). Its −4.3β sending is a cost of moving joins and says nothing about dilation.
  - Once a body coasts by its own rays (B5, /t rewording), repeat on it.
- **(b) Doppler.** Drive a held dim emitter (label, b .05) at β = .1 and .2 along x, on the field and the rays. Read the arrival rate of its excess rays at shells ahead and behind, R 10–20.
  - **Relativistic:** ν_ahead/ν_behind = (1+β)/(1−β). The same ratio is expected in a lattice frame at first order, so read the transverse Doppler at 90°: 1/γ in the source frame, i.e. a 2% shift at β .2.
- **(c) Isotropy.** The heading-sound speed c_s by direction (axes, face and body diagonals) under both /t readings, from §10.34's harness with rings along each direction.
  - Michelson–Morley in a preferred-frame model needs moving rulers to contract by exactly the anisotropy a moving observer would see. First check that c_s is isotropic at rest (to ≤ 1%). If not, no moving apparatus can null it.
- **(d) E² = p² + m².** For any object with a measured energy and momentum: the heading packet of B3(b) (Σheading kept, centre moving at .23–.32 c) against its excess ray count. Read whether (excess rays)² − |Σh|² is the same for packets launched with different spreads of heading.

**A2. Speed of gravity and aberration (no new rule)**
- **Setup:** field, G, own-ways, box ≥ 52. A held source driven at constant β = .05, .1 (label, moved one step every 1/β ticks, from t 0, with the field settled round the moving source over ≥ 300 ticks). A held test body at R 8–16, abeam of the source's present position.
- **Read:** the direction of the pull on the test body: the angle between the pull and the line to the source's present position, against the retarded position (R/c behind) and the linearly extrapolated one.
- **Verdict:**
  - Pointing at the retarded position means Laplace's problem: orbits grow at a rate ∝ v/c.
  - Pointing at the present position (to O(β²)) means GR's cancellation.
- Also read the pull's magnitude against β (a velocity-dependent term).
- Laplace's bound only bites if it points at the retarded position.

**A3. HBT bunching of rays (no new rule)**
- **Setup:** rays, G and own-ways. A chaotic source, i.e. a bright held body (b .3–.5), its sends random on coins. A detector: one way at a far point (R 12) aligned with the source, recording arrivals per tick, over ≥ 10⁵ ticks pooled across seeds.
- **Read:**
  - g²(τ) = ⟨n(t)n(t+τ)⟩/⟨n⟩² at τ = 0, 1, 2 … 20;
  - also on two detector ways side by side (the spatial HBT).
- **Classical chaotic light:** g²(0) = 2. **Poisson (coherent):** 1. **Antibunched (exclusion, fermion-like):** < 1.
- **Prediction from the rules:** g²(0) < 1 on one way, since one ray per way. If confirmed, the rays behave as fermions, and the "light is rays" identification fails the most basic photon-counting test. Put that in the article with the reference.

**A4. A conservation audit (no new rule)**
- **Setup:** a closed periodic box (EVEN24 32³), G, rays and field, the settled vacuum plus (i) nothing, (ii) one held source, (iii) a heading packet, (iv) the intact nucleus (XOR+XOR).
- **Per pass, track:**
  - N_rays, room, points − rays;
  - Σheading (hop sum);
  - L = Σ r × hop (about the box centre and about the packet's centre);
  - three energy candidates: E₁ = N_rays; E₂ = Σ over rays of 1/(spacing to the next ray on its line), the user's packet density; E₃ = rays + room.
- **Read:**
  - which are exactly kept;
  - which are kept on average;
  - and for L, whether the drift is consistent with the cubic group's breaking (zero mean, with kicks only at lattice-symmetric amounts).
- This defines what "energy" means before any energy-as-frequency or Planck test is run.

**A5. Shell theorem and a pulsating shell (no new rule)**
- **(a) Inside a shell.** Field, G, box ≥ 64. A hollow shell of dim held points (b .01, radius 12, a full lattice sphere), with a dim label test body inside at r = 0, 3, 6, 9, and outside at 14, 18.
  - **Newton:** 0 inside; outside, M/r² as a point.
  - **With shielding 0.55 b:** a calculable non-zero inside pull toward the near wall. Compare with that prediction.
- **(b) A pulsating shell.** Modulate the shell's brightness as b(1 + ε sin ωt) with ω = 2π/40 and 2π/80. Read the outside field's oscillation at r 18–30 against ε.
  - **GR (Birkhoff):** none from the monopole.
  - **Here:** mass = emission, so expect an outgoing monopole wave at the vacuum's sound speed. That is a prediction to state, not a failure, if mass is not conserved.

**A6. Currents: magnetism as a sign test (no new rule; XOR+XOR, field)**
- **Setup:** two parallel lines of + charged sources, each line's emission biased along +x (a beam, i.e. moving charge) as two "wires" at separation d 6, 10, 14. Compare with parallel, antiparallel and unbiased (static) lines.
- **Read:** the transverse force on line B, beyond the static (Coulomb plus gravity) part.
- **Purcell:** parallel currents attract (for like charges, against Coulomb's repulsion), the force falls as 1/d, and its ratio to Coulomb's is ~β².
- **Here:** the sign first. §10.44's steering rotates heading without changing its size, which is magnetism-like but with a random sign. So a net transverse force between currents would be new.

## 2. List B: flawed tests, with a fix plan for each

Status in the article: the measurement flaws (B1, B2, B3, B5, B6, B9, B10) are now marked **"under review"** (a new status with its own colour). B4 and B8 are not measurement faults but scope: the label-body entries now start with "Scope: …" and keep their verdict. B7 is "not posed" (the twin 3-sphere entry already says the tests can't be put to the shape).

**Standing rule for all of them (the user, 12-27):** when a result dies quickly, audit the measurement before the verdict. The audit is:
1. the observable's noise floor and settling time;
2. the box size and ends (open, wrapped, closed), varied by ×1.5;
3. a check that the seed is what was meant (V3's aimed sets lit nothing, a harness bug found only on recheck);
4. a rerun under each /t reading.

**B1. Tests run only under /t as written** (vortex/ν, packet spreading, T3/V3, the sound branch, light, the closed-space results)
- **The flaw:** /t moves a ray ~5.6 times a tick at one point (phase §3). The user has said /t is there to spread a discrete source into 1/R², and may be reworded. The lead candidate, one trade a point a tick, keeps the vacuum and the dim 1/R² flux to 10–15% (phase §12).
- **Fix:** a two-column rerun (as written | one trade a point a tick), in this order, cheapest and most diagnostic first:
  1. the sound branch and ν (§10.34, V1's shear seed). If ν falls, the vortex's Re rises.
  2. V1 (vortex lifetime against R0; does it now grow with size?).
  3. B3(b) spreading against σ₀ (phase §11 already shows ×2.1 with "one").
  4. gravity.newton, em.pass and Coulomb's odd part. This is the user's "what else moves" audit, and it is required before any /t wording goes to the user.
  5. T3/V3 (with B5's larger search).
  6. L1 light trains.
  7. T5a/E2.

**B2. Field tests of narrow or coherent objects** (light bending, Shapiro, the phase prototypes)
- **The flaw:**
  - The field is an ensemble mean of independent ways. A beam 1.5 wide becomes a pulse ~8.5 wide by the source (hyd §42 audit), so range and b law can't be read.
  - A linear mean-field propagator with independent ways cannot represent coherence *between* ways. So a phase prototype on the field tests the mean of the phase, which a 5.6-trade /t averages to ~0.025 (phase §3), not interference.
- **Fix:**
  - Light: on the rays (L1, tagged trains, prepared), with b ≫ the beam width, or on the field only at b ≥ 3× the pulse width (b ≥ 24, box ≥ 96, G-only to fit memory).
  - Phase: if the proposed rule is linear in amplitudes, simulate the amplitude equation directly (complex amplitude per way, exact superposition). If it is nonlinear (cancellation at meetings), sample it on the rays with many seeds. The field's independent-way mean is not a valid test of either.

**B3. The clock**
- **The flaw:** §10.43 compared the vacuum's event rate (slower near mass, ∝ b/r, ~5% of GR). A clock in the user's sense is a body's own internal update.
- **Fix:** A1(a)'s broken nucleus, held at R 8, 12, 16 from a dim source against far away, and moving. Read its own closed-way change rate.
  - The field form doesn't fit memory for XOR+XOR on ways 48, so use rays with ≥ 16 seeds, EVEN24 if the nucleus can be built there.
  - Also report what fraction of its internal changes are triggered by vacuum rays entering, against its own circulation. If it is mostly the vacuum's, the "clock" is the vacuum's rate again.

**B4. Mass units**
- **The flaw:** push against pull, the Fatio ratio and "5% of GR" all change with the mass definition: hand-set (2000), natural 24·b, or m̄ = 0.277·24·b. "5% of GR" becomes 1.5% with m̄.
- **Fix:** define mass operationally, three ways, for one standard body (b .05, 1 point and 19 points):
  - inertial: give a known impulse Δp and measure Δv over the next 20 ticks, before the push builds;
  - passive gravitational: the pull's acceleration at R 8 from a standard source;
  - active: the pull it exerts on a standard test body.

  Re-express the Fatio ratio, D2-pre's push per pull and the clock's fraction of GR in those. The equivalence-principle reading needs inertial = passive.

**B5. Bound-pattern search too small**
- **The flaw:** 2–8 rays, a dark box, no vacuum or creation. The vacuum (creation, the folds) may be what binds, and small sets can't hold a structure.
- **Fix:**
  - (i) Run in the settled vacuum by twin difference: the excess's localisation (rms of excess rays and of excess heading about their centroid), against a matched control with the same excess but random headings, which gives plain diffusion as the baseline.
  - (ii) Use structured seeds of 20–200 rays: rings, shells, standing patterns of the sound branch, counter-propagating pairs on every way of a sphere.
  - (iii) Under both /t readings, and with R1 + landing.
  - (iv) Read lifetime ratios against the control, not absolute "survives to t 100".

**B6. Bell**
- **The flaw:** beyond K ≈ 3 the two-mouth nucleus is a signalling channel (3.1σ by K 16). CHSH read then isn't a Bell test.
- **Fix:** a no-signalling design.
  - Separate the mouths by a graph distance D larger than the read delay: a closed space with a long interior path (a chain of cells, or a tube of length D ≥ 12).
  - Choose settings at t_s and read at t_s + K with K < D.
  - Gate first on no-signalling: the marginals must be independent of the far setting to within noise, with ≥ 96 seeds. Only then compute S.
  - If the probes need more than D ticks to act on the mouth, no window exists, and that is itself the result: a common cause only (Bell's theorem for these rules).

**B7. Elements: Moseley and Hund**
- **The fix is wording only.** "Not posed" (the shape has no Z, and no repulsion), not "fails". The article's twin 3-sphere entry already says so. In the ledger, B5's "negative" now reads "not posed".

**B8. Label-body tests**
- **The fix is scope.** dynamics.selfpush, a free body, drag and a dim body moving now begin: "Scope: this is the held body the engine uses … not yet a body as the user pictures it, and push against pull depends on which mass is used."
- Their verdicts on the label stand. The user's point that the drag may be negligible in the aggregate is covered by B4's operational masses and A1. D2-pre already put the push at an e-fold per ~10⁵ ticks at hand mass 2000.

**B9. Near-field and small boxes**
- **The flaws:**
  - E2's R⁻³ (R 5 one step from the ball; L 24 and 32);
  - the ring cavity in place of a reflecting box;
  - wrapped boxes with images (V2's first read).
- **Fixes:**
  - E2: R 8, 12, 16, 20 in open boxes L ≥ 48 with vacuum ends, read at the plateau (R 20 needs ≥ 700 ticks, §10.25). On XOR+XOR that needs the memory fix, or the closed space under G with hand-back added as a scratch switch.
  - Cavity: a reflecting wall is not in the rules. Either keep the ring and say so (done in the article), or add a harness mirror (a plane where every ray turns back), labelled as a harness, and compare the two.
  - Wrapped boxes: repeat any wrapped result at L and 1.5L. Treat a result that moves with L as an image artefact.

**B10. Nucleus parity and lifetime with /t off**
- **Fix:** rerun hyd §41 (8 seeds, the modes plus the random antipodal controls) with /t on, under both readings.
- If the parity ordering survives, it is a property of the nucleus. If it vanishes, it was a /t-off artefact.

## 3. Priority, all together
1. **B1 rows 1 and 4** (the sound branch and ν under "one trade"; gravity.newton, em.pass and Coulomb under "one trade"). This is the user's "what else moves" audit, and the precondition for proposing /t's rewording.
2. **A3 HBT** (cheap; it could falsify "light is rays" at once).
3. **A2 aberration** (decides whether orbits can exist).
4. **A1(a) the internal share** (on ray sets moving by their own heading) and **B3** (the broken nucleus held near a source).
5. **A4 conservation audit** (defines energy).
6. **B4 operational masses**.
7. **A5 shell**, **A6 currents**, **B5** larger searches, **B6** the no-signalling Bell design, **B9/B10** reruns.

## 4. For the user (when asked)
"Two kinds of thing were missing.
- **Tests of relativity itself.** With one global tick, a moving clock is slower because more of its rays' motion goes into moving and less into its internal update, every ray still at c. For a set of rays that is √(1 − v²) by construction. What has to be measured is whether the rules' internal events follow that share on a body that moves by its own rays. There is also whether gravity points at where a body is or where it was, which decides whether orbits can last.
- **Statistics.** 'One ray per way' makes the rays, which are light, behave like electrons should, and leaves the electrons (clouds) free to pile up. A photon-counting test on a beam would show that directly.

Separately, a number of results were measured under conditions that can't tell: one /t reading, field pictures of narrow beams, a vacuum clock instead of a body's own, small dark boxes. They are marked 'under review' in the article until rerun."
