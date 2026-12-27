# Critic round 8: what the round-7 tests say, and the next five

Date: 2026-12-27. Inputs:
- research §10.28–10.33 (b81b2aaf);
- critic-round7.md;
- hyd §28–35;
- elements reports (critic-round6 EL-1–4);
- spec/answers.md.

No code was run. Literature marked "checked" was looked up online this round; "from memory" was not.

## 1. Reading the results against the literature

### 1.1 T6 and Le Sage–Fatio: the label body is excluded, and its force is not a friction
- The Fatio ratio is a_s/g ≈ 29·(R/6)², and the thrust is flat in β under A (§10.30).
- Le Sage's drag is ∝ v/c, so Fatio could always buy it down: a thinner, faster medium makes the ratio small for slow bodies (checked: Wikipedia "Le Sage's theory of gravitation"; Mathpages "Historical assessments").
- **Ours has no such escape.** A force that is flat in β and odd in β is a sign(v) force: *anti-dry friction*, a constant thrust along any motion. It doesn't vanish as v → 0. No thinning helps, and the carrier speed is fixed at one step a tick.
- A sign(v) law is the mark of a coupling that acts on each discrete step, as Coulomb dry friction acts on each asperity. That is the label's whole-point step with its edge kick.
- So the label body fails Le Sage's test **harder than Le Sage did**. The ~2·10¹¹ gap for 10⁹ orbits is not a tuning gap. The article should state it as the reason the label body is retired (done in "dynamics.selfpush").

### 1.2 T1 and T2: a driven vacuum with no gap, so negative friction is allowed
- **T1** closes the Landau route on data. Long waves slow and overdamp, so min Re ω/k → 0. That is a normal fluid, not a superfluid. Every body that couples to the vacuum's heading can trade heading at any speed.
- **T2** makes the vacuum a non-equilibrium steady state. /1 has no reverse, so the entropy produced per event is unbounded.
- **Literature (checked):** Pei & Maes, "The induced friction on a probe moving in a nonequilibrium medium", arXiv:2407.09989 (2024). For a heavy probe in a driven or active medium, the friction splits into:
  - an *entropic* part, tied to the noise by the Einstein relation;
  - a *frenetic* part of either sign.
- The frenetic part can give **absolute negative friction: the probe runs away, its speed saturates, and the momentum distribution becomes two-peaked and symmetric.** That is exactly the label body: from rest to a terminal speed β\* (.57–.8), in either direction (§10.19–10.20).
- Earlier: Maes, "Fluctuating motion in an active environment", arXiv:2005.13462. The frenetic terms also add an *effective mass* and break the Einstein relation, which matches the no-equipartition and non-universal 2mD_x of §10.24 and §10.27.
- So the thrust has a textbook name. It is the frenetic friction of a probe in a driven medium, and its sign depends on **how the probe couples**, not only on the medium.
- **T5a confirms this.** The same driven vacuum gives the closed space (coupled only through joins, which keep heading exactly) no thrust at all.
- **Consequence:** don't try to remove the vacuum's drive. The user's vacuum is driven by design (creation from room, "everything is motion"). Choose the coupling instead. The closed space's coupling, heading only through joins, is frenetically neutral within the noise, and the label's edge kick is frenetically negative.

### 1.3 T3: no slow ray patterns, so bodies must be topological
- Rays go straight, and trades are rare and each on its own coin. So nothing rebinds, and every set separates at c (§10.31).
- That is the lattice-gas situation: FHP and HPP gases are ideal, with no bound states. CA particles that go slower than c (Life's glider) need rules with memory or birth conditions that rebuild the pattern, and G's /t doesn't (from memory).
- **The literature answer to "a stable, slow, massive object made of a field with no binding force" is topological:**
  - Wheeler's geons and "charge without charge" (Misner & Wheeler 1957, already cited in the article's Bell section);
  - Finkelstein & Misner's topological conservation laws (1959, from memory);
  - kinks and dislocations, whose number is conserved because of how the medium is joined, not because anything holds them together.
- The closed space is G's one candidate of that kind. T3 makes it the only route, so round 7's ranking stands.

### 1.4 T5a: what the "uncovered points" are, and why the per-jump cost is lattice friction
**The three readings are three physical assumptions about the wake.**
- **ghost** (the uncovered point keeps what it had, evolved as its own cut-off region): the medium under the body is *part of the defect* and comes back out unchanged. That is a dislocation core passing a site: the site's atoms were displaced and come back to their lattice state. Nothing new is made.
  - It is the **only reading that changes connectivity and nothing else**. Points keep their own ray states, and only the joins (the space's connections) change.
  - It is also the one that fits the 12-27 locality answer ("nothing should overlap or be dependent") and "rules don't invent state".
  - **Recommendation:** treat ghost as the rules' reading, and dark and vac as the alternatives that need an added rule. Put that to the user, not as an adoption (see §3).
- **dark** (comes back empty): a cavity left behind, as in cavitation drag. The body pays to refill the hole, so it brakes. This invents an empty state, i.e. it adds a rule.
- **vac** (comes back as a fresh vacuum at ρ .2): the quasi-static assumption, a medium that relaxes faster than the body moves. At lowest order it gives no drag, and at higher order a weak Stokes-like one. This invents a random state, i.e. adds coins.

**The robust per-jump cost (~900 sends a 0.5 jump, the same in all three) is lattice friction of a rigid translation.**
- All 2830 joins are re-pointed on the same tick, so the whole interface slips one lattice step at once.
- That is Frenkel's rigid-slip picture of shear: the theoretical shear strength, orders of magnitude above what real crystals need.
- Real crystals slip by **dislocation glide**: the interface moves one bond at a time, a kink running across it, at a cost set by the Peierls–Nabarro barrier. The barrier is exponentially small in core width over lattice spacing (Peierls 1940, Nabarro 1947, from memory; the discrete-kink side, Peyrard & Kruskal 1984, checked last round).
- The analogue here is **staggered re-pointing**: each join re-points on its own tick, phased by its position along the motion, so the interface moves as a running kink. If the per-jump cost is PN-like, it should fall steeply with the stagger's width.
- That is the sharpest next test of the closed-space body, and it costs only a harness option.

**"Sending falls ∝ β" is then not yet a verdict against relativity.**
- A rigid jump resets the near zone on both faces every time. A kink-like glide resets it only along the running kink.
- The relativistic target is 1 − β²/2 at small β (the move-or-emit beat, answers ~934). That is a statement about the *smooth* limit, and T5a measured the most abrupt limit.

### 1.5 T5b: no pull at 1%, which says the test is blind, not that closed spaces don't fall
- The pull bound (< 2.7 a tick at R 8, against 460 sent) is about 10⁵ above the label-scale gravity per mass (8.75e-9) times any plausible nucleus mass. **The rays can't decide this.**
- The one physical reading is that B's outward heading isn't absorbed by A as a push either. A's in-part change is −0.6 ± 1.3.
- In Le Sage terms, a shadow pull needs the body to *absorb* the ambient flux (Fatio's inelastic collisions). A closed space that only exchanges heading through joins, and conserves it, may simply be transparent to the shadow. Then closed spaces coast **because** they don't absorb, and for the same reason they don't fall.
- Round 7's §3.3 warned of this inverse Le Sage. It is now the main risk, and only the field can settle it.

## 2. What the scoring should say
These are already applied to Physics.tsx "The dynamics, surveyed", and to the ledger and state:
- **dynamics.selfpush:** fails, with the Fatio ratio, the 10¹¹ figure and the Le Sage frame.
- **the vacuum's sound:** measured (T1 + T2).
- **ray patterns:** not useful (T3).
- **a moving closed space:** open (T5a).
- **closed spaces pull:** open (T5b).
- A [TODO] paragraph in "What moving is" ties them together.

## 3. For the user, when asked (not now)
- **The uncovered points.** "When a closed space moves by re-pointing its joins, the points it leaves keep what they had (ghost: only the connections change), come back empty, or come back as fresh vacuum. Ghost changes nothing but the joins; the other two add a rule."
- Recommend ghost, and don't adopt it until T5b is decided on the field.

## 4. Round-8 brief for the researcher (ranked; the five sharpest)

### B1. Staggered re-pointing: is the per-jump cost lattice friction? (T5a′)
- **Setup:** the same harness as §10.32, ghost and vac. Instead of moving all joins on one tick, join j re-points at tick t₀ + ⌊w·(x_j − x_min)/(x_max − x_min)⌋ within each period k, so the interface moves as a front that takes w ticks to cross. Use w = 0 (rigid, the §10.32 baseline), 1, 2, 4 and k − 1 (fully spread), at β .05, .1 and .2.
- **Read:**
  - the net sending against β for each w;
  - the sends lost a jump;
  - the velocity force F − F_rest as before.
- **Pass:** the lost sending falls steeply with w. That makes the cost PN-like, and the smooth limit approaches the 1 − β²/2 target or at least turns quadratic in β.
- **Fail:** the lost sending is independent of w. Then the cost is intrinsic to moving joins, and the closed-space body's mass falls ∝ β, which is not relativistic.
- **Literature:** Frenkel rigid slip against Peierls–Nabarro glide; Frank 1949 for the relativistic target in the smooth limit.

### B2. Do closed spaces fall? On the field, with G only
- **Why G only:** gravity is G's. XOR+XOR's Field on ways 48 runs out of memory (§10.32–10.33). The intact nucleus is a mass with no polar field (hyd §29.1), so polarity isn't needed for this test.
- **Setup:**
  - Build a G-only closed space (the 600-cell or the 24-cell, joined as in hyd §29) on EVEN24 Field. This needs the S³ join in Field checked, as hyd §35.3 says.
  - **(a)** A label test body (dim, b .01–.05) at R 6–16 from a held closed space: the pull against R, read at the plateau. This is E2 on the field.
  - **(b)** A closed space at R 6–16 from a label source: the heading through its joins toward the source. Does it fall, and at the same per-mass rate as a label body of equal mass (mass as sending at rest)?
  - **(c)** Two closed spaces, the 24-cell and the 600-cell, in the same field: the same acceleration (WEP)?
- **Pass:** (b) attractive and ∝ R⁻², with (c) equal to within 5%.
- **Fail:** (b) is ≈ 0 while (a) is attractive. Then closed spaces source gravity but don't feel it: the inverse Le Sage.
- **Literature:** Le Sage needs absorption, so the field form of A's join exchange should be checked for whether it can absorb the shadow at all. Geons fall in GR because their field *is* the geometry. The question is whether the joins' heading exchange plays that role.

### B3. QM: a cavity's spectrum, and how a packet spreads
- **(a) Cavity lines.** T1 found the only wave in the rules: own-ways' heading sound, ω/k ≈ .9 and Q ≤ 5 at short waves. A closed box of side L (EVEN24, own-ways, rays and field, L = 8, 12, 16, 24) should ring at standing modes k_n = nπ/L, if anything here gives discrete spectra.
  - **Read:** the spectrum of the x-heading current's lowest few k_n; line positions against n/L and widths against Q.
  - **Pass:** lines at ω_n ∝ n/L, resolved for n ≥ 2 at L ≥ 12. That would be the first discrete spectrum from the rules, a particle-in-a-box with c_s.
  - The dispersion is linear (sound), not ħk²/2m. That isn't Schrödinger yet, but it would be the "standing pattern" seed for hydrogen's levels that the hydrogen work has lacked.
- **(b) Spreading against width.** In QM a free packet spreads as σ(t)² = σ₀² + (ħt/2mσ₀)². The narrower start spreads *faster*, and that dependence on σ₀ is the signature. Diffusion gives σ₀² + 2Dt, independent of σ₀. Light trains here spread as √t (diffusive).
  - **Setup:** run ray trains (or the B1 closed space, if it coasts) at σ₀ = 1, 2, 4 and fit the late-time spreading rate against σ₀.
  - **Pass:** a rate ∝ 1/σ₀². **Fail (expected):** independent of σ₀, which makes it classical diffusion, and the article should say so plainly.
- **Literature:** Nelson's stochastic mechanics needs the osmotic term to get the σ₀ dependence, and plain diffusion doesn't have it. Gaveau–Jacobson–Kac–Schulman 1984 (checked last round): the telegraph form is ballistic before diffusive, so read early times too.

### B4. QM: Sorkin's third-order interference on the rays
- **Why:** the double slit is still open on the rays (only the field form is the sum of the singles).
- **Sorkin's hierarchy:**
  - I₂ = P_AB − P_A − P_B ≠ 0 is any interference;
  - I₃ = P_ABC − P_AB − P_BC − P_AC + P_A + P_B + P_C = 0 is quantum mechanics' Born rule (pairwise only).
  - Classical stochastic mixtures give I₂ = 0. (Checked: Sinha, Couteau, Jennewein, Laflamme & Weihs, Science 329, 418 (2010), arXiv:0811.2068, which bounds I₃ < 10⁻² of I₂ for photons. Caveat, also checked: arXiv:1103.0121 and 1112.2665 show realistic slits give small non-zero I₃ from near-field effects. So compare against the geometry's expected size, not against 0.)
- **Setup:** a source beam (a dense train, packets spaced as in "energy as frequency") on a wall with 3 slits, all 7 open/closed combinations, the same seeds, rays (and field as the control). Read the arrival counts on a far line.
- **Read:** I₂ and I₃ per position, with seed errors.
- **Possible outcomes:**
  - I₂ = 0: no interference on the rays either; mark it not useful.
  - I₂ ≠ 0 with I₃ ≈ 0: Born-like, the strongest QM result available.
  - I₂ and I₃ both ≠ 0: a non-quantum interference, itself publishable as a distinct prediction.

### B5. Elements: Moseley and Hund on the twin 600-cell
These are the sharp classical tests the counting result (88/108 in Madelung order) hasn't faced. Both are about **energies within the shape**, which is where EL-3 and EL-4 failed, rather than about order.
- **(a) Moseley's law.** The K-α frequency goes as √ν ∝ (Z − 1), and inner gaps scale as Z², nearly independent of the outer filling. It was the experimental proof that Z orders the table (Moseley 1913, from memory).
  - **Test:** on the twin 600-cell with a pole sign, weight the nucleus's + content by Z, recompute the lowest two levels' gap (the n = 1 → 2 analogue) for Z = 3 … 30, with the outer shells filled per Madelung.
  - **Pass:** gap ∝ (Z − σ)² with σ ≈ 1. **Fail:** gap set by the shape alone, not Z. The shape then only counts, and the article says so.
- **(b) Hund's first rule.** Within a partly filled p or d subshell, the ground state has maximum spin multiplicity: fill one twin (spin) as far as possible before the other. In the twin construction the twin is spin, so this is directly a statement about which twin fills first within a level.
  - **Test:** for p², p³, p⁴ and d⁵, compare the cost of single-twin against split-twin fillings on the shape's own couplings (the twin joins, the pole sign).
  - **Pass:** single-twin is cheaper for half-filling, and the d⁵ and d¹⁰ preferences (Cr, Cu) fall out. That is the exchange-energy explanation of the two best-known Madelung exceptions, and EL-3's reversed exception boundaries would then be the place to look.
- **Literature:** Fock's SO(4) for hydrogen; Barut's and Kibler's SO(4,2) periodic table (already cited); Klechkowski/Madelung n + l. Hund's rules come from exchange, which is antisymmetry: a twin that obeys one-ray-per-way exclusion is the right place to look for it.

### Also, cheap and worth one line each
- **T1's transverse current.** It wasn't recorded. A transverse sound branch, or its absence, is the difference between a fluid and a solid vacuum, which matters for B1 (dislocations need shear rigidity).
- **T5b's running seeds** (R 8/12 × 4/6 seeds, R 16/20) can't reach gravity's scale. Let them finish for the record, but don't spend more there. B2 is the real test.
- **Not worth running:** further edge-kick or crossing-drag variants of the label body (round 7 §3.1, now reinforced by T6's sign(v) law), and T4 (no subject).
