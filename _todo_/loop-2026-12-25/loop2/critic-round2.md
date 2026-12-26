# Loop 2, critic round 2 (2026-12-26): holes in the research, the 25 gaps re-ranked, round 3

**What I read.**
- `loop2/research.md`: the researcher's round 1 (R1–R8 and the cheap items) and round 2 (2.1–2.4);
- `loop2/research/`;
- `hyd/why.md` §20–23 and `hyd/nucleus-report.md`;
- my own round 1 (`loop2/critic-round1.md`).

**The same standards as round 1.**
- Rays are the rule, and the field must follow.
- Judge in the dim limit.
- Don't re-open the user's settled answers (spec/answers.md).

Part 1 checks the verdicts. Part 2 re-ranks. Part 3 sets round 3, with the items that need a new rule kept apart as questions for the user.

---

## Part 1. Holes in the research

Most verdicts stand. Below, by item: what is wrong, unfair, a reading called "by construction", field-only, or fitted. **H** marks a hole that changes a verdict or its wording. **N** marks a note that leaves the verdict but changes how it should be reported.

### R1 (no propagating mode)
- **H1. Only longitudinal channels were tried.**
  - Channel (b) seeds heading along the wave vector (a lit way swapped with its opposite along x, at a phase in x). That is the sound channel.
  - Channel (c′), the polarity current sign(cos kx·uₓ), is also longitudinal.
  - Light is a **transverse** mode, and so is a gravitational wave. Neither of these was seeded:
    - heading along y varying in x (shear: a lit way swapped toward +y with chance ε·cos kx);
    - the polarity current transverse to k (sign(cos kx·u_y)).
  - In a lattice gas shear diffuses too (viscosity), so the verdict will very likely stand. But "no channel at all propagates" is claimed for channels that weren't run. Either run them, or narrow the sentence to "no longitudinal channel".
- **H2. R1's proposed field fix contradicts round 2.**
  - R1 says the field's `_turn`/`_mean` "loses heading the rays keep", and proposes a "Field fix (no decision needed)".
  - Round 2 §2.1 then finds "No field step loses heading by itself". The /t-off gap is a missing pair correlation (partners lit 0.8% on the rays against ρ ≈ 19.8% assumed), which the field doesn't carry.
  - The R1 fix should be withdrawn explicitly, so no fixer applies it.
- **N1.** The /1-off and /t-off rows are probes (a rule removed). They locate the cause correctly: /1 + /2 kill sound, and /t kills streaming. They aren't readings. Q-R1a and the prototype wording are the right way to handle it.
- **N2.** The polarity Γ(k) = κ + D_p k² was fitted at λ = 64 and λ = 32 only: two points for two parameters. That is not a test of the form (see H6).

### R5 (momentum, Newton I)
- **H3. "The reason is in the rules, not the lowering" is half right.**
  - The whole-ray increment is in G.ray: `s.momentum = s.momentum - x.ray.along`.
  - The map from momentum to speed, β = p/√(m² + p²) with m = sends a tick, is the lowering of `x.move`. G.ray doesn't define it: "/S.v is `x.move`, which no Ray here defines" (G.ray header).
  - So "a dim body either stands or goes at nearly c" is a property of the lowering's inertia, not of a rule. It is a question about /S.v's wording (fixer9's G-ray-Sv-wording proposal, still not applied), not about a new rule. Q-R5 and Q-R3 should be re-filed as that wording question.
- **H4. Newton I on the rays was tested on a one-point body, which is the wrong object.**
  - A body of one point at b = .001 has an inertia of .024 rays a tick. It is a molecule in a gas, and it *should* be Brownian (Einstein 1905).
  - Newton I is a law for aggregates. The fair test is how the kicks average with the number of points N at fixed b:
    - the mean velocity of a set body must persist;
    - the diffusion constant must fall with N (as 1/N for independent kicks).
  - As run, "random-walks at 0.89c" doesn't show that Newton I fails. It shows that single points are hot.
  - On the field, the b-independent drag/drive (round 1 table: dp/dt ≈ 10⁻³ at β .1 at every b) is the real failure. It is the dark push (it scales with the surface, not the mass), and it does fail in the dim limit.
- **H5. The verdict was not run under reading A, although A is known to remove items 1 and 3.**
  - The researcher quotes explore1 and impl1 for this: coasting 4.2e-4 → 3.9e-8, the third law ≤ 5%.
  - The user approved A conditionally: "only once it fixes everything".
  - So the decisive dim-limit runs (the third law in 64 bits at b .001; the moving dim body at β .02–.3) should be repeated with A on. Then the only open cost is A's 14–17% deficit for extended bodies. As reported, the round's verdict ("fails at O(b⁰)") is the c0 reading's, not the theory's best reading.
- **N3.** The third law was read on the bodies only. With an outflow that carries heading, part of an unequal pair's imbalance can sit in the vacuum (as radiation pressure does in nature).
  - The ledger (c) settles that it doesn't balance overall: /1 and /S.1 make momentum from nothing.
  - So the verdict stands. But the table should be described as "the bodies' forces", with the ledger as the conservation test.
- **N4.** The 64-bit field is a worktree probe. So every committed dim-limit number in the theorems (gravity.equivalence at b ≤ .02, its "0.004/b" term, force.short) was computed at 32-bit precision. The researcher showed 32 bits gives 7% imbalances where symmetry demands 0 (b .004, R 6), and noise at b .001. Those theorems need rerunning before they are quoted. That is a fixer item.

### R3 (orbit)
- **H6.** The second blocker is not physics, and the third may be the c0 reading.
  - "The step's resolution (1/1024 a tick)" and the Int32 momentum are lowering constants. Raising 1024 to 2²⁰ in a worktree probe, as F64 was done, needs no rule. It was called a block and left.
  - The third blocker, a kick of 0.065 rays at the first step, independent of b, is the vacuum's answer to the hole moving: the dark push again. It is very likely what reading A removes (coasting improved 10⁴× under A).
  - So "no dim orbit can exist" is shown only for c0 at 1/1024 resolution. The orbit under A, with real momentum and fine resolution, is the run still owed. It is round 3's first item.
- **N5.** The bright probe used the hold on, where ν multiplies every push, drag and drive included (critic r7 #1). It is no test of a Newtonian orbit. It is fine as a probe, but should be marked that way. It already says "a probe only".

### R7 (Bell)
- **H7. The superdeterminism option is mis-stated.**
  - Q-R7(c) offers "`rnd` would read the state" as superdeterminism. A coin that reads the local state keeps the rules local and deterministic, so the theorem still holds and CHSH ≤ 2.
  - Superdeterminism needs the settings to be correlated with λ through the shared past or a global constraint ('t Hooft 2016, ch. 3.8; Hossenfelder & Palmer, Front. Phys. 8, 139, 2020). In this automaton it would have to be a property of the seed's hash (the whole history is a function of one seed), not a rule.
  - Premise (ii), "draws for different (k, i) are pseudo-independent", **is** the measurement-independence assumption. The verdict should read "CHSH ≤ 2, given the hash behaves as independent randomness".
- **H8. The join test's null result looks like a lowering artefact.**
  - "No first difference crossed it in 7 ticks", for a join whose ways are lit 47% of ticks and one point from the flash.
  - /c hands a ray "onto the same way of the point across". If the far end of a join has no straight continuation, a ray on it may be dropped, or never handed to the far end. Then the join isn't a channel as lowered, which isn't what a join means.
  - The logical conclusion still holds (anything that carries rays signals), so the Bell verdict is unaffected. But the measurement shouldn't be cited as "joins give neither". Hand-back's `r.joined` and the nucleus spaces depend on joins carrying rays (the two-mouth test T1 shows they do), so this setup differs from T1's. Find out why.
- **N6.** In a graph theory, a join that carries rays across in one tick is a shorter path in the graph, not a violation of the graph's causality. "Forbidden signalling" applies only if space's metric is the embedding's, not the graph's. That framing matters for how the article states it.

### R4 (photon mass, sign, charge)
- **H9. The Yukawa form and "κ is the landing merge" rest on a two-point fit, and Debye against Proca is not separated.**
  - Γ(k) = κ + D_p k² from λ 64 and λ 32 alone has no degrees of freedom left.
  - Both a Proca field (non-conserved: Γ(0) = κ, and the total decays) and Debye/Maxwell relaxation in a conducting medium give a static response ∝ 1/(k² + ℓ⁻²). For a conserved charge in a conductor, only the k = 0 total can't relax.
  - The ledger shows polarity is lost in /c under merge, which supports Proca for merge. Under bounce the residual κ = .005 (ℓ = 12) is not attributed: it may be landing losses that remain (opposite-on-one-way, bounce blocked when the opposite way is lit), or genuine Debye screening by the ± vacuum.
  - The researcher's own sentences clash: "κ is 100% the landing merge" against "bounce removes 80% of it".
  - **Needed:** λ = 128, 256; a k = 0 run (a uniform polarity bias in a closed box, does the total decay at κ?); and the ledger split of the bounce residual.
- **H10. The landing readings compared are not the hydrogen agent's.**
  - R4 tested hyd §13.1's uncoined "dark" (first dark way), found a directional drift of 0.3 a tick (an artefact), and discarded it. It then calls a coin version "untested".
  - But hyd §14.1 already built that coin version (`darkc`). It found it the only landing whose cloud agrees rays ↔ field at r ≥ 2 (ratio 1.0, against merge 0.65 and bounce 1.3–1.6). The hydrogen gate runs in §23 use `LAND=dark`.
  - Meanwhile the researcher's bounce-field fix (2.2: the field bounced 1/P(dark) too often) very likely **explains hyd §14.1's bounce mismatch**.
  - So the two agents now favour different landings, for screening (bounce) and for the ladder (darkc), each judged on an outdated version of the other.
  - The user's answers for the landing are "Permute further" and "Permute". This needs one permutation: {merge, bounce (fixed field), darkc} × {polarity κ and ℓ, the nucleus ladder, the cloud's rays–field agreement}.
- **H11. The sign test is at one brightness, the exponent comes from two radii, and the charge was not tested.**
  - F_like/F_unlike was measured at b .1 only. The odd-part exponent "R^−2.9" comes from R 6 and R 8.
  - In the dim limit the even part contains the dark push (∝ b_A alone). So the ratio of odd to even part, which is what decides whether "EM" exists at all, has to be measured against b (.01, .03, .1) and over R = 4…12.
  - The test was on **polarity** (XOR). In XOR+XOR it is *charge* that the article ties to turning ("qv × B"), and the XOR+XOR row doesn't say which sign was varied. Which of polarity and charge is the theory's electric charge is not settled in the article. The test should do both.
- **N7.** The finding that the even part (gravity's fold push) is 2–10× the odd part is the most important number of this round for #13. In the rules, the polarity force is *weaker* than gravity between the same two bodies, where nature has e²/Gm_p² ≈ 10³⁶. That inverts the hierarchy, not just leaves it unexplained. It should be stated as such once H11's dim-limit scaling is in.

### R2 (Shapiro, redshift)
- **N8.** The first-difference front is the damage-spreading front (H12), not light. The researcher says so, and it should not be in the table as a Shapiro test.
  - "γ = −1 by construction" holds for a single ray (/c reads nothing of the place).
  - The theory's own refraction story (G/c: "refracts on a previously annihilated point", the user's "light bending is that refraction") makes the **ensemble pulse's** mean transit time a candidate: a lower D near folds would delay a diffusing pulse's mean arrival. That is an untested reading. With R1's diffusive vacuum it is a weak candidate, but it is the one the user's words name.
- **N9.** The redshift "zero by construction" is right for a held body with p = 0. A body held by contact (322ac933) carries a bounded p set by how hard it is pressed. Then stand = m/√(m² + p²) < 1 depends on the local g, not on Φ. That is the wrong dependence (Pound–Rebka measures ΔΦ), so the verdict stands. It's worth one line, so nobody re-proposes it as the redshift.

### R6 (Lorentz)
- **H12. "What pushes a body arrives faster than light" is damage spreading, not a signal.**
  - The twin method with shared coins measures the first tick at which *one realisation* differs. That is a butterfly or Lieb–Robinson front, bounded by the rules' reach (3).
  - Operational causality in a stochastic theory is about the **distribution**: a change in expectation values outside the ray cone. That shows on the field, which is the mean, or on independent-seed ensembles.
  - Heat diffusion has formally infinite-speed tails and is still not a signalling problem, if the tail beyond r = ct is negligible.
  - Needed:
    - the field's response amplitude at r > t (e.g. the momentum a body gains at r = 14 for t < 14, against what it gains at t = 14 + 5);
    - its decay with r − t;
    - the same from seed ensembles with independent coins.
  - If the mean outside the ray cone is exponentially small, "faster than light" should be dropped from the verdict and replaced by "the realisation front moves at ~2; the mean at ≤ 1 (+ tails)". If it isn't, the verdict stands, and stronger.
- **N10.** The drift test uses ρ(1 + a·uₓ) per way as "a moving vacuum". Whether that is the boosted vacuum of these rules is itself a question: a uniformly drifting settled state is not obviously this one (ρ rises 9%). The verdict (a frame exists) survives either way, since a held body is pushed 2000× its pull. The quantitative numbers are not a boost test.

### R8 (elements, hydrogen)
- **H13. The Rumer–Fet prior art is second-hand.** "As the critic cites it; I did not re-read the papers." I cited from my own knowledge plus one search. Before the elements article changes its framing, someone has to read the source and check:
  - Fet 2016 ch. 2–4, or Kibler quant-ph/0503039 §3;
  - that the extra SU(2) ("Rumer spin") doublet is exactly what doubles each SO(4) block into consecutive periods;
  - that Madelung's within-block order is put in there as a term in a mass formula.
- **H14. The exception table uses a chosen w = 1.** The gaps 2w and 2k + 3 − 2w depend on the join weight, which is "only a sign so far". At w = 1 the ranks come out as shown; another w reorders them. So the Spearman ρ = −0.74 (n = 4, p = .26) is both not significant and conditional on a chosen number. Report it as a prediction for w < k + 1, which the researcher does at the end, not as evidence.
- **N11.** hyd §23.2 measured that on the rays the order within groups is **reversed** against Madelung on the radial gluing (τ −0.55 / −0.81), and unordered on the stereographic one. So the rays now point to the *opposite* pole sign. The elements report's "the rules give either sign depending on the reading" should be updated: the one rays reading that gets the group ends gets the order inside the groups backwards.

### Cheap items
- **H15. The shielding bound is about 7× too tight, and the mass leaves out the shell factor.**
  - The fractional Earth shielding from h < 10⁻²¹ m²/kg is h·ρ_E·2R_E = 10⁻²¹ × 5500 × 1.27×10⁷ ≈ 7×10⁻¹¹, not 10⁻¹¹ (my round-1 figure was loose).
  - m̄ should include (1 − ρ)κ (gravity.mass: what crosses the shells, 0.277 of sends at b ≤ .02).
  - Redone: 0.52·b_E·2R_E ≲ 7×10⁻¹¹ gives b_E R_E ≲ 6.7×10⁻¹¹. Ḡ·0.277·24·b_E·(4/3)πR_E³/R_E = 7×10⁻¹⁰ gives b_E R_E² ≈ 5.6×10⁻⁸. So R_E ≳ 840 steps, a step ≲ 8 km, and b_E ≲ 8×10⁻¹⁴.
  - The conclusion (Earth is very dim) holds. The step bound, ≲ 8 km, is within 2× of the researcher's 4 km, because the two errors (the 10⁻¹¹ figure and the missing 0.277) partly cancel. The numbers rest on Ḡ at that scale (#9) and on shielding adding linearly along a line (not checked).

### hyd §20–23 and the nucleus report
- **H16. Hand-back is "in the rules (set A)" in the nucleus report's §1.7 table, but it is not in `XOR+XOR.ray` on main.** /M.2 there is still `x.unfold if x.lights_around`.
  - The user approved trying it and confirmed the three Ray words.
  - The table should say: proposed rule, approved to try, not adopted.
  - The same goes for "the cut (one fold cuts)", which the table already marks "not in the .ray".
- **H17. The ladder is rays-only, and the field gate fails before the second electron.**
  - §23.1: on the 24-cell the field collapses from t31 (151 → 35), with exact steering or not, with the cut or not.
  - The standing rule says a result the field can't follow isn't finished. The report does say so.
  - §23.1(b) found the missing correlation: alike + pairs on whole circles 20–25% above independence, and opposite pairs across a link 2–4× below. That is a measured correlation for the field to carry, Dynamics.ts-style, with no rule needed. It is round 3's item 5.
- **N12.** T2 (size) is unmatched: the electron's strength grows with the ball, as the report says. The "links per point matter more than size" remark should stay a remark until a matched run (the same electron rays per surface way) exists.
- **N13.** The nucleus is the space plus one lighting, both put in, and it is neutrally stable. That is reported honestly. The literature list's "priority A" items still untested are Anderson localisation on the cut graph and Demkov–Ostrovsky (done in §23.2, negative). Localisation needs the field, which fails the gate, so it is blocked behind H17.

### Field defects this round found or left (for the record; none needs a rule)
1. **Bounce on the field** bounced every lost ray. Fixed in the worktree (`round2/bounce-fix.diff`; κ field .0058 against rays .0051). **Not committed.** The same `min` sits in the `wait` and `dark` readings and wasn't changed. It should be checked for `dark` before H10's permutation.
2. **The /t-off pair correlation** (2.1). Probe-only, with no effect when every rule is on.
3. **The fine-way tap smear** (hyd §21.2): a sum of 2100–2200 against the rays on plain 48-way fine spaces, on both kernels, with no steering at all. "A field bug of its own on ordinary runs … not fixed."
   - **This matters for gravity.** The only isotropic space with a 1/R² exponent of 2.00 is 'ways' 48 at fine 3 (fixes3), measured on the field.
   - The 1/R² claim off EVEN24 rests on a field with a known defect on that very space.
4. **32-bit push precision** (R5): dim-limit forces below ~10⁻⁹ a tick are noise on the committed field.
5. **The noisy-kernel fixes** (hyd §21, `noisyfix21.diff`). Not committed. They move no theorem.
6. **The alike-circle correlation in /c** on part-emptied nuclei (H17).

---

## Part 2. The 25 gaps, re-ranked

The order is: fatal before important, then by how much rests on it. "Now" says what is known after this round. Numbers are critic-round1's.

| new | was | gap | severity | now |
|---|---|---|---|---|
| 1 | #1 | No propagating mode | fatal | **Confirmed** on both levels for longitudinal channels: D ≈ 1, ω = 0. Located: /1 + /2 kill sound (c/√2 without /1), /t kills streaming. Transverse channels untested (H1). Needs a rule (Q-A) |
| 2 | #5, #6, #8, #10 | **Dim-body dynamics, as one cluster:** the dark push (b-independent, ∝ surface) drives, drags and breaks the third law; a dim body can't be posed slowly; no orbit | fatal | **Located:** the c0 fold push (the dark push), plus the lowering's whole-ray momentum and 1/1024 speed. A (approved conditionally) removes the dark push. Untested: A on the dim third law, the orbit, Newton I for aggregates (H4–H6). The momentum unit is a /S.v wording question (H3) |
| 3 | #7 | Lorentz: a frame, two light speeds, the cone | fatal | Frame **confirmed** (a held body pushed 2000× its pull by a drift). The cone's "faster than light" is damage spreading until the mean response is measured (H12). Light-speed isotropy is open (the user wants it fixed) |
| 4 | #15 | Coulomb | fatal | **Photon mass located: the landing merge** (ℓ 4.9 → 12 under bounce, both levels after the field fix). But the force isn't odd in the charges (like and unlike both attract), and the even part (gravity) is 2–10× the odd part. Yukawa form fitted on 2 points (H9). Landing permutation pending (H10) |
| 5 | #16 | Charge conservation | fatal | **Confirmed by construction:** /M.1 deletes charge whatever the charges, and landing merges delete it. Together −2.04 a pass against +1.92 sent. Bounce fixes polarity, not charge. Needs a rule (Q-B) |
| 6 | #13 | Hierarchy | fatal (was important) | **Inverted, not just missing:** the polarity force is ≲ gravity between the same bodies (N7), where nature has 10³⁶. Every rate is O(1). Only a0's age term grows, and that is Dirac's escape, which LLR excludes |
| 7 | #4 | GR: redshift 0, γ = −1, bending away | fatal | **Confirmed** (single rays by construction; no b-trend in the fronts). Honesty action pending (Q-R2: mark the three theorems not standing). Ensemble-pulse reading untested (N8) |
| 8 | #12 | Cosmology decelerates | fatal | Unchanged (not in this round) |
| 9 | #2 | Bell | fatal (for QM) | **Confirmed by structure**, given hash independence (H7). Q-R7's option (c) needs rewording |
| 10 | #3 | No phase or interference | fatal (for QM) | Confirmed: the walk's continuation to Dirac needs a factor i, which no rule has (R1 literature). The beat or parity route is untested |
| 11 | #11 | a0 and the Solar System residual | important (residual fatal) | Unchanged. Blocked behind 2 (no orbit) |
| 12 | #9 | 1/R² | important (raised within) | **Weakened:** the only isotropic space giving 2.00 is measured on a field with a known tap-smear defect there (defect 3) |
| 13 | #17 | Magnetism, radiation | fatal (for EM) | Blocked behind 1 and 4 |
| 14 | #14 | Gravitational waves | fatal | Blocked behind 1 and 2 |
| 15 | #18 | Hydrogen | important | The ladder is rays-only, and the field gate fails at the first step (H17). No well (sink, unchanged). The Yukawa sign test is recorded |
| 16 | #20 | Periodic table | important (novelty lowered) | **Rumer–Fet prior art:** the counting is theirs, and the geometric doublet is the contribution (to verify, H13). The rays reverse the order within groups (N11). The exception test is weak and w-conditional (H14) |
| 17 | #21 | Energy, Noether | important | Unchanged. heading.kept fails with bodies (ledger confirmed: /1 2.45, /S.1 3.16 a pass) |
| 18 | #22 | Statistics, Casimir | important | Unchanged |
| 19 | #23 | Article honesty | important | New items: hand-back called "in the rules" (H16); the R1 field fix withdrawn (H2); "faster than light" pending H12; the 32-bit dim theorems (N4) |
| 20 | #19 | Spin, exclusion | nice to have | Unchanged (input by decision) |
| 21 | #24 | Shielding bound | nice to have | Computed: step ≲ 8 km once corrected (H15). It rests on #9 |
| 22 | #25 | Claimed fixes | — | Bounce field fix and noisyfix21 now added, both uncommitted |

#5, #6, #8 and #10 are merged into row 2, because one mechanism (the fold push on a body's boundary, reading c0) and one lowering limit explain all four in the dim limit.

---

## Part 3. For the researcher, round 3: the next 6 items (no new rule)

Each brief runs with readings, field fixes or derivations only. The standing constraints are those of round 1:
- dim limit;
- rays first, then the field;
- 8+ seeds on the rays;
- 64-bit field for forces;
- worktree only, nothing committed.

### C1. The dim-body cluster under reading A, with the lowering's limits lifted (row 2; H3–H6)
- **Worktree probes** (lowering constants, not rules): F64; momentum as a real; speed resolution 2²⁰ in place of 1024.
- **Runs (field first):**
  - (a) The third law at b_B = .001 and .004, b_A/b_B = 1, 3, 10, R 6, 8, 12, **A on** against c0.
  - (b) A moving dim body, b .001–.016, β .02/.1/.3, A on: dp/dt / b.
  - (c) An orbit, b_A .04 held and b_B .004 free at R 8, v_c tangential, A on, hold off. Run 3+ orbits (~15000 ticks a period): per-orbit drift of a, L_z, ε and the precession.
  - (d) On the rays: Newton I for aggregates. Bodies of N = 1, 7, 19, 81 points at b .004, set moving at β .1. The mean velocity's persistence, and the diffusion constant against N.
- **Pass:**
  - (a) balanced within 5% at R ≥ 8;
  - (b) dp/dt/b → 0;
  - (c) bound, with the drift below 1% an orbit;
  - (d) D ∝ 1/N with the mean kept.
- Report A's extended-body deficit alongside every result. It is the one cost standing between A and "fixes everything".

### C2. One landing for both screening and the nucleus (rows 4, 15; H9, H10)
- **Readings:** merge, bounce (with the round 2 field fix) and darkc (hyd §14.1's coin). First check that the `dark` field reading doesn't carry the same `min` defect bounce had (defect 1).
- **Measure for each, rays and field:**
  - (i) polarity Γ(k) at λ = 32, 64, 128, 256;
  - (ii) the k = 0 test, a uniform polarity bias in a closed box: does the total decay, and at what rate? This separates a non-conserved (Proca) loss from Debye screening;
  - (iii) the per-pass polarity ledger, attributing the residual κ;
  - (iv) the cloud's rays ↔ field ratio at r 2–3 (hyd §14.1's table);
  - (v) the 600-cell ladder (rays, CUT=one, hand-back own ways, EK 3 at t24/60/100).
- **Deliverable:** a 3 × 5 table, and the single survivor per "permute when unsure", or the conflict, stated for the user.

### C3. The mean signal cone against the realisation cone (row 3; H12)
- **Field (the mean):**
  - a one-tick flip of a point's ways, and a held dim body at r = 8, 14, 20;
  - the body's push against time, the twin difference on the deterministic field;
  - the amplitude at t < r (outside the ray cone) against t = r + 5, and its fall with r − t.
- **Rays:** the same from 200 independent-seed pairs (independent coins, not shared). The mean momentum difference with its error, at t < r.
- **Also,** cheaply: front speed by direction on 'ways' 48/fine 3 (critic r1 #7(c), never run).
- **Deliverable:** whether anything a body can read, *on the mean*, arrives faster than 1. That decides whether R6(b)'s "faster than light" stands.

### C4. The fine-way tap smear, then 1/R² on the isotropic space (row 12; defect 3)
- **Find and fix** the field's smear of a fine way's step over the lattice taps (hyd §21.2: three rays, no steering, the same smear on both kernels; it drops 5–7× on EVEN24, which has no taps). This is a field defect: the field must step a fine way as a ray does.
- **Then** γ(R) between two dim held bodies on 'ways' 48 at fine 2, 3 and 4:
  - R = 4, 6, 8, 12, 16, 24, in two box sizes;
  - the local log-slope, and Ḡ's convergence in fine;
  - the rays at R ≤ 8.
- **Target:** 2.00 ± 0.02 over a decade, and Ḡ converging in fine.

### C5. The field gate: carry the circle correlation (row 15; H17)
- From hyd §23.1(b)'s measured pair statistics (alike + pairs on whole circles 20–25% above independence; opposite pairs across a link 2–4× below), add a measured correlation to the field's /c on edited spaces, as Dynamics.ts carries dynamics.correlation for ρ.
- Measure it on the rays, don't fit it.
- **Gate:** the 24-cell (t24/t40 electrons, to t60) within the rays' 6-seed band at every tick, then the 600-cell ladder (1440 → 1380 → 1271 → 1054 → ~630).
- If the correlation can't be measured as a function of local state only, report that: then the field can't follow the ladder without a non-local term.

### C6. Transverse modes, and the dim-limit odd/even force (rows 1, 4, 6; H1, H11, N7)
- **R1's twin method on transverse seeds:**
  - (a) shear heading (a lit way swapped toward +y with chance ε·cos kx);
  - (b) the transverse polarity current sign(cos kx·u_y), in XOR;
  - λ = 16…128, rays 8 seeds and field. Fit ω(k) and Γ(k).
- **The odd/even force on the 64-bit field:**
  - b = .01, .03, .1, R = 4, 6, 8, 12;
  - polarity-alike against polarity-opposite in XOR;
  - charge-alike against charge-opposite in XOR+XOR, with the polarity fixed;
  - with A on and off;
  - report F_odd/F_even against b and R.
- **Deliverables:**
  - completes "no channel propagates";
  - gives the hierarchy number (row 6) in the dim limit;
  - says which sign (polarity or charge) carries an odd force at all.

**Cheap extras, if time allows:**
- (i) Read Fet 2016 or Kibler quant-ph/0503039 and confirm the Rumer–Fet map (H13).
- (ii) Find why R7's lone join carried no difference while T1's two mouths do (H8).
- (iii) The ensemble-pulse Shapiro reading (N8): the mean arrival of a seeded heading pulse past a dim body against b.
- (iv) Rerun gravity.equivalence and force.short in 64 bits (N4).

---

## Questions for the user (items that need a new rule), with the proposed wording

None of these is applied. The Ray constructs are those already in G.ray and XOR+XOR.ray. Anything else is marked "to confirm" against implementation/README.md.

- **Q-A. A propagating mode (row 1).** The rules have no wave. Sound comes back only if the ray count is conserved. Light needs a transverse mode at c. Should the theory:
  - (a) keep light as the first-arrival front only, and say so in the article (dropping fact 3 as a wave claim); or
  - (b) look for a pressure on the one conserved quantity, space? The researcher's candidate wording, prototype only on request:
    `/* /2 … a point that holds more space lights more of its dark lines */`
    (not B, which makes room rather than rays).
- **Q-B. Charge at an annihilation (row 5).** /M.1 deletes both charges whenever polarities are opposite. Proposed, in XOR+XOR's /M.1 else branch:
  ```
  } else {
    if a.charge + b.charge == 0 {
      …as now (deactivate both, grow, fold)…
    } else {
      a.bounced = 1
      b.bounced = 1
      a.leaving.grow
    }
  }
  ```
  - Opposite polarities whose charges don't cancel turn back as alike ones do, so Σ charge is kept at meetings.
  - `+` on carried fields is to confirm. Landings still merge charge unless C2's landing keeps it.
- **Q-C. Recoil only where it sends (row 2, the heading.kept ledger).** The researcher's R5-i: move `s.momentum = s.momentum - x.ray.along` inside `if !(out.active)`. Comment: "it is pushed back only by what it sends". The known cost (a body pushed from a bright one, +7.6e-5) should be re-measured in the dim limit first.
- **Q-D. /S.v's wording: what a body's momentum is (row 2).** This is not a new rule but G.ray's undefined `x.move`. Is a body's speed p/√(m² + p²), with p counted in whole rays and m in sends a tick (so a dim body has no slow speeds)? Or is p counted against what the body stands for, as a share? This decides whether dim orbits exist. fixer9's G-ray-Sv-wording proposal is the starting text.
- **Q-E. /2's reach (row 3).** Only if C3 shows the *mean* outruns light. The researcher's R6-ii: "/2 … lights a dark way only if the way across is dark as the pass began" (reach 2 with /c). Only "/2 reads nothing beyond its own point" gives reach 1, and fixes1 found that the vacuum then goes to ρ .94.
- **Q-F. Bell (row 9), reworded options.**
  - (a) State that the rules are a local hidden-variable theory, which can't reproduce entanglement.
  - (b) Joins as wormholes: they shorten the graph, so their correlations come with signals in the graph's own terms.
  - (c) Superdeterminism: a property of the seed's hash correlating settings with the shared past. That is a global constraint, not a local coin that reads the state, which stays Bell-bounded.
- **Q-G. GR honesty (row 7).** Apply metric-from-rules' Derivation.ts diff, marking gravity.metric, gravity.deflection and gravity.horizon as "does not stand", and take the 1919 and EHT comparisons off the theorem lines. This is not a rule change, but it changes the article.
- **Q-H. Reading A as the default (row 2).** The user's condition is "only once it fixes everything". After C1, the remaining question is whether the 14–17% extended-body deficit is acceptable, or must itself be fixed first.
