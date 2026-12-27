# Loop 2, critic round 3 (2026-12-26): holes in round 3, the gaps re-ranked, next items, and every open question in one list

I read research.md "# Round 3" (C1–C4 and C6, plus the corrections) and `research/round3/`. The corrections asked for in round 2 (H2, H3/H4, H7, H8, H9/H10, H12, H13/H14, H15, N7) are applied or carried as open. I checked them against the text.

---

## Part 1. Holes in round 3

### C1. Reading A with real momentum
- **H1. The orbit and the coasting were run on a one-point body, the same object round 2 flagged for Newton I (r2 H4).**
  - C1(c) finds the kick a step at Δv ≈ 1.2×10⁻², "independent of b", with the cause "B's settled cloud is centred on the old place". For one point, one step moves the body by its whole size, so the cloud is a whole body-width off centre.
  - For a body of radius R_b the same step is 1/R_b of its size. If the kick comes from the cloud being off centre, Δv should fall with R_b, plausibly as 1/R_b or faster, while the pull per unit of mass doesn't.
  - So "no dim orbit with v_c ≲ 10⁻² survives" is shown only for single points. Points are molecules; orbits are made by aggregates.
  - **Needed:** Δv a step, and the coasting dp/m, against N = 1, 7, 19, 81, under A. That is item N1.
- **H2. The self-force is a consequence of #1, not a separate failure.**
  - A body's cloud lags behind it because the vacuum has no propagating mode: it re-settles by diffusion (R1). In a wave-carrying vacuum a uniformly moving source's field moves with it (Liénard–Wiechert), and there is no self-force at constant v.
  - So C1(b)'s b-independent forward push at β ≥ .1, and C1(c)'s step kick, should be filed under #1 (propagation), with #2 (dynamics) naming it.
  - That changes what would fix it: a propagating mode (Q1), not a change to how bodies are pushed.
- **H3. C1(b) may be partly a box effect.** A wrapped box sends a moving body through its own wake every L/v ticks. dp/b at β .1–.3 is quoted without its box size and without a second box. Check at two L.
- **H4. C1(a)'s "1/R² falls faster in this box" has no image correction.**
  - gravity.newton gets its 1/R² only after Ewald (images 0.85 at 6 and 0.596 at 8). C1(a) quotes slopes 2.5 and 3.6 in a closed L 20 box with none, so they are not comparable with gravity.newton.
  - Round 3's third-law pass is unaffected, since it is a ratio at equal R.
- **H5. The third law passes under A, but the momentum ledger under A was not run.** Round 2's ledger showed /1's fold push and /S.1's recoil making momentum from nothing (c0). Under A the fold push reads a different set of folds. Whether Σ(way offsets) + Σp is kept at /1 under A is the conservation question. The pair balance alone is not it.
- **N1.** C1(d)'s D_v ∝ 1/N (N 1–19) is the Brownian scaling asked for. The jump at N 81 under A (D_p .22·m) is unexplained and should be checked before it is called a break. "Persistence open, not failed" is the right verdict.

### C2. Landings
- **H6. The darkc ladder gate was not run on the field, and hyd §23 shows it fails.** "darkc survives" rests on (i)–(iv). Test (v), the ladder on the rays, doesn't tell the landings apart, and the *field's* ladder under `LAND=dark` is exactly hyd §23.1's gate, which fails (151 → 35 from t31). So darkc is the survivor for screening and for the cloud's rays–field agreement. It does not close the nucleus gate.
- **H7. "Exact charge conservation" conflates polarity with charge.**
  - darkc keeps Σ polarity exactly.
  - Σ charge in XOR+XOR is still deleted at /M.1 whenever polarities are opposite, whatever the charges: −1.16 a pass in round 2's ledger, untouched by any landing.
  - Critic #16 covers both. Under darkc only the polarity half is fixed, and the charge half stays Q-B.
- **H8. Under darkc, a source that keeps sending + into a closed box has no steady state.** This affects C6(b)'s darkc rows and every em.cloud number under darkc.
  - With polarity exactly conserved, the + a held body sends accumulates without bound: + and − annihilating conserve the sum.
  - In the "like" pair both bodies pump +, so the background rises tick by tick. In the "unlike" pair they cancel on average.
  - So like against unlike at a fixed time window compares a growing background with a flat one. Under merge or bounce the loss κ gave a steady state. Under darkc nothing does.
  - **The physical point:** a Coulomb source is a static, conserved charge, not a charge pump. The theory already has one: the closed-space nucleus that holds + without sending (hyd §11.1).
  - The fair test of "is the polarity force screened under darkc" is the vacuum's static response to that nucleus, in a box with nothing emitting. Or else an emitting source with an absorbing far shell. That is item N2.
- **N2.** Under darkc the landing gives no screening. hyd's earlier finding that the cloud size is 100% the merge (memory hydrogen-scale-is-screening) is then at odds with hyd §13–14's "the cloud is unchanged under darkc". One of the two is wrong, and should be reconciled before Q3 is decided.

### C3. The mean signal cone
- **H9. The mean signal outruns a ray, but its size outside the cone isn't characterised.**
  - At t = r/2 the mean push is .18, .02 and .005 of its value at t = r, for r 8, 14 and 20. That is a precursor that shrinks with distance, but not cleanly exponentially from three points.
  - Whether it matters physically depends on how it scales:
    - if the fraction beyond the ray cone falls exponentially in r, the theory has a lattice-scale precursor and is causal in the continuum;
    - if it falls as a power, the cone is genuinely ~3.
  - **Needed:** r = 8…32 and a fit of log|Δp(t < r)| against r − t. That is item N4.
- **H10. Q-R6b is partly answered already.**
  - The user said (12-21, answers §3) that the right reading is "every rule reads the tick's state, the automaton", and (12-10, 12-21) "order shouldnt matter … As if an automaton". The cone C3 found comes from passes relaying news within a tick: /2 reads after /c, so the code departs from that answer.
  - The answer's reading has an editor word, `was`. It was tried on 12-22, and from an all-lit start the vacuum orders into a dead state (memory was-reading-orders-the-vacuum). From an ordinary start it was never tested for the cone.
  - So the question for the user is not open-ended. It is: the code doesn't do what you said (the automaton), and doing it has a known cost (the `was` vacuum's dead state from all-lit). That should be tested before asking (item N4).

### C4. The tap smear
- **N3.** Found and fixed (NOTAP), with field = rays exactly on fine 'ways'. Withdrawing round 1's 2.00 as evidence is correct.
- What remains of 1/R² is gravity.newton's Ḡ on EVEN24 from two distances with Ewald, and C1(a)'s uncorrected slopes. The inverse-square law now has no solid support on any space. It is ranked higher below.
- The memory cap blocks the isotropic space. EVEN24 at R 4–16 in a 48 box (24 ways, one box plus Ewald) should fit. That is item N3.

### C6. Transverse modes, odd and even forces
- **N4.** Transverse heading diffuses with viscosity ν ≈ .13–.15, rays and field within 15%. A clean result.
- **H11. The transverse polarity current is a field defect.** The field keeps about 50% more per tick than the rays (Γ 1.05 against 1.5). It is not listed as one. Add it to the field-defect list.
- **H12. C6(b)'s charge test can't, by construction, show a charge force on held bodies.**
  - Charge acts only by steering rays. A held body feels only fold pushes, so steering reaches it at second order.
  - "Charge makes almost no force" is then expected, and doesn't show that charge carries no Coulomb-like force between free charged rays or clouds.
  - The verdict should be worded "a held body feels no charge force". Whether charge does anything Coulomb-like is untested, and needs a probe that isn't a held body, such as the drift of a free charged cloud.
- **N5.** The rest of C6(b) is sound:
  - c0 gives EM's sign, falling faster than the even part;
  - A gives the wrong sign;
  - |odd| < |even| in all but one cell.
  - The darkc rows have the H8 caveat.
  - The hierarchy is inverted in the dim limit (the odd part is 1–2% of the even under A at b .01). That stands for the polarity force between emitting bodies.

---

## Part 2. The gaps, re-ranked after round 3

| rank | gap | severity | now |
|---|---|---|---|
| 1 | **No propagating mode** (#1, with #3, #14, #17) | fatal | Confirmed for longitudinal **and** transverse channels (shear diffuses, the polarity current dies in a tick). It also causes the moving body's self-force (H2) |
| 2 | **Dim-body dynamics** (#5, #6, #8, #10) | fatal | A fixes the dark push and the third law in the dim limit (imbalance ≈ 2.4·b_A, a bright-body prediction). The self-force (a cloud lag) stops dim single-point orbits. Aggregates are untested (H1). The ledger under A is untested (H5) |
| 3 | **Lorentz and the causal cone** (#7) | fatal | The mean signal moves at up to ~3 a tick from the pass order (/2 after /c), against the user's own automaton answer (H10). The frame (drift) is confirmed. The precursor's scaling is open (H9) |
| 4 | **Inverse-square law** (#9) | fatal-candidate (up from important) | The 48-way 2.00 is withdrawn (the smear). The only support is EVEN24, from two distances. Uncorrected slopes are 2.5–3.6 |
| 5 | **Hierarchy** (#13) | fatal | Inverted: the polarity force is ≲ gravity, and 1–2% of it under A in the dim limit |
| 6 | **Coulomb** (#15) | fatal | Merge and bounce are Proca-like (they lose total polarity at k = 0). darkc conserves polarity, but whether a *static* charge has a 1/r field is untested (H8). A held body feels no charge force (H12) |
| 7 | **Charge conservation** (#16) | fatal | Polarity is fixed under darkc. Charge is still deleted at /M.1 (Q-B) |
| 8 | **GR** (#4) | fatal | Unchanged (redshift 0, γ = −1). Honesty action pending |
| 9 | **Cosmology** (#12) | fatal | Unchanged |
| 10 | **Bell** (#2) | fatal for QM | Unchanged (conditional on the hash) |
| 11 | **Interference** (#3) | fatal for QM | Unchanged, and tied to 1 |
| 12 | **a0, the Solar System residual** (#11) | important (the residual fatal) | Blocked behind 2 |
| 13 | **Hydrogen and the nucleus** (#18) | important | The ladder is rays-only. The field gate fails under every landing (H6). The cloud scale's source conflicts between notes (N2) |
| 14 | **Periodic table** (#20) | important | Rumer–Fet with a geometric doublet (source check still open). The rays reverse the within-group order |
| 15 | **Energy and Noether** (#21) | important | Unchanged |
| 16 | **Statistics and Casimir** (#22) | important | Unchanged |
| 17 | **Article honesty** (#23) | important | New: "exact charge conservation" (H7); the charge-force wording (H12) |
| 18 | **Spin and exclusion** (#19) | nice to have | An input by decision |
| 19 | **Shielding** (#24) | nice to have | Step ≲ 8 km, b_E ≲ 8×10⁻¹⁴ (rests on 4) |

---

## Part 3. Next items for the researcher (no new rule)

### N1. Aggregates: the step kick and the coasting against body size (H1, H3)
- **Setup.**
  - Field, F64, K-trick, SPEED 2²⁰, reading A, hold off.
  - Bodies of N = 1, 7, 19, 81 points at b .004.
  - (a) Coasting at β .1 and .3, in boxes L 24 and 40.
  - (b) The kick a step, Δv, at the first whole step, from rest with a small set p.
  - (c) If Δv falls fast enough with N, an orbit at N 19–81 (b_A .04 held, R 10–12, v_c tangential).
- **Read.** dp/m and Δv against N, and the box dependence.
- **Pass.** Δv·N^(1/3) (or Δv·R_b) falling, and coasting dp/m → 0 with size. Report the scaling exponent.

### N2. A static conserved charge's field under darkc (H8, H12)
- **Setup.**
  - XOR (and XOR+XOR), darkc landing, nothing emitting.
  - The 600-cell nucleus holding + (hyd §11.1) at the centre, with hand-back off so it is static.
- **Read.**
  - (a) The vacuum's polarity against r = 2…16, after settling, rays (8 seeds) and field: 1/r, Yukawa, or zero (the closed ways may not touch the vacuum)?
  - (b) Two such nuclei, + against + and + against −, R 6–12: the force on each. A held nucleus feels fold pushes only, so read both the fold push and the polarity flux between them.
  - (c) Control: the emitting-body version of C6(b) with an absorbing shell (a rayless far region, as ends:'vacuum' does) instead of a closed box.
- **Deliverable.** Whether the theory has a Gauss-law charge at all under the landing that conserves polarity.

### N3. The inverse-square law, done properly on EVEN24 (H4)
- **Setup.**
  - Two dim held bodies (b .01), c0 and A, F64.
  - EVEN24 boxes 32 and 48 (one each, with Ewald images as gravity.newton does), R = 4, 6, 8, 12, 16, 20.
  - Rays at R ≤ 8, 8 seeds.
- **Read.** The local log-slope after the image correction, and Ḡ against R.
- **Target.** 2.00 ± 0.05 over R 4–20. If it fails on EVEN24 too, gravity.newton should stop standing.

### N4. The pass order: the precursor's scaling, and the automaton reading (H9, H10)
- **(a)** C3's field twin at r = 8, 12, 16, 24, 32, box 64. Fit the fraction of the answer that arrives before t = r against r.
- **(b)** The `was` creation (the 12-21 automaton reading, already an editor word) from an ordinary start (not all lit):
  - does the vacuum settle, at what ρ, rays against field?
  - what is the mean signal cone?
  - with every rule reading the tick's start, the expected cone is 2 (/c plus /2's step on); measure it.
- **Deliverable.** Whether the user's stated reading gives a sane vacuum and a cone of ≤ 2, before Q2 is asked.

### N5. Field defects, collected and tested together (H11, r2 N4)
- **(a)** The transverse polarity current: the field keeps it 50% longer than the rays.
- **(b)** Rerun the committed dim-limit theorems (gravity.equivalence, force.short, the 0.004/b term) in 64 bits.
- **(c)** Package bounce-fix, NOTAP and noisyfix21 as one field-fix set, with the tests already written:
  - `round2/test_bounce.sh`;
  - the NOTAP Σ = 0 check;
  - hyd tiny.mjs;
  - plus a full `npm test` and the theorem diff.
- Per the user's 12-25 answer ("the obvious fixes can go in"), these need a review, not a rule decision.

### N6. Conservation under A, and A's extended-body cost in 64 bits (H5)
- **(a)** round 2's ledger (Σ way offsets + Σp per pass, two moving bodies, box 10) under A.
- **(b)** impl1's 1/19/81-point fall at R 8 and 10, rerun in F64 with real momentum: is the 14–17% deficit real or a precision artefact?
- **(c)** C6(b)'s wrong polarity sign under A: which part of A's fold set flips it? Split the fold push into folds with own-sent rays and folds with the other body's rays.
- **Deliverable.** The full price of A for Q7.

---

## Part 4. Every open user question, consolidated

The list is deduplicated. Each entry has the old labels, one plain sentence, the proposed wording, what it fixes, and what it costs. Wording uses only constructs in G.ray and XOR+XOR.ray or confirmed in implementation/README.md (`r.joined`, `list.drawn(k)`, `a.min(b)`). Anything else is marked "to confirm".

1. **Propagation** (Q-A, Q-R1a). The vacuum carries nothing at c: every disturbance diffuses. Should light be only the first-arrival front, or must the vacuum carry amplitude?
   - **Wording:**
     - (a) No rule change: the article drops fact 3's wave reading.
     - (b) A prototype: `/* /2 … a point that holds more space lights more of its dark lines */`.
   - **Fixes:** (b) could give sound (a pressure on space).
   - **Costs:** (a) concedes light, gravitational waves and interference. (b) is a new rule, still longitudinal, and light needs a transverse mode.
2. **Order within a tick** (Q-R6b, Q-E). The passes relay news within a tick, so the mean signal goes ~3 steps a tick, against the user's own "every rule reads the tick's state" (12-21).
   - **Wording:** /2 reads `x.was` (the automaton word, already in the editor) in place of the current state. Or, alternatively: `/* /2 … lights a dark way only if the way across is dark as the pass began */`.
   - **Fixes:** the cone (expected ≤ 2), and order-freedom.
   - **Costs:** the `was` vacuum ordered into a dead state from an all-lit start (12-22). An ordinary start is untested (N4(b)).
3. **The landing** (Q-land, R4-i, R4-ii, hyd "Permute further"). Where an alike ray lands on a lit way, it goes onto one of the point's dark ways, drawn by a coin.
   - **Wording:** /c's comment: `/* … landing when the pass is over: where an alike ray is on that way already, it goes onto one of the point's dark ways, drawn as list.drawn(1) */`.
   - **Fixes:** the only landing where rays = field (Γ, k = 0, the ledger, the cloud). Polarity exactly conserved. One ray a way.
   - **Costs:** no landing screening, so em.cloud's ℓ theorems change. It doesn't fix the nucleus field gate (H6). Static Coulomb is untested (N2).
4. **Charge at an annihilation** (Q-B, Q-R4). Opposite polarities annihilate even when their charges don't cancel, which deletes charge.
   - **Wording:** in XOR+XOR /M.1's else branch, nest `if a.charge + b.charge == 0 { …as now… } else { a.bounced = 1; b.bounced = 1; a.leaving.grow }` (`+` on carried fields to confirm).
   - **Fixes:** Σ charge at meetings.
   - **Costs:** a new branch. Landings must also keep charge (3 does, for polarity: check charge under darkc).
5. **Recoil only where it sends** (Q-C, R5-i).
   - **Wording:** move `s.momentum = s.momentum - x.ray.along` inside `if !(out.active) { … }`, with the comment "it is pushed back only by what it sends".
   - **Fixes:** /S.1's share of the heading.kept break.
   - **Costs:** a body is pushed from a bright one (+7.6e-5 at b .001 near b .3). To be re-measured in the dim limit.
6. **What a body's momentum is** (Q-D, Q-R5, Q-R3). G.ray leaves `x.move` undefined. The lowering counts p in whole rays against m in sends a tick, so a dim point has no slow speeds.
   - **Wording:** write /S.v out from fixer9's G-ray-Sv-wording, with either "p in whole rays" (as now) or "p as a share of what the body stands for".
   - **Fixes:** dim bodies can be posed (the field already holds fractions).
   - **Costs:** it is the definition of inertia, and it changes every moving preset.
7. **Reading A as the default** (Q-H, Q-A round 3, R5-ii; the user's "only once it fixes everything").
   - **Wording:** impl1's A-on.diff (/S.v: "pushed toward the folds its own rays take part in").
   - **Fixes:** the dark push, the third law in the dim limit, coasting 10⁴× better.
   - **Costs:**
     - extended bodies fall 14–17% slow (to recheck in 64 bits, N6);
     - the polarity force's sign flips to wrong;
     - the self-force on a moving body remains (that is #1's, H2).
8. **Bell** (Q-F, Q-R7). The rules are a local hidden-variable theory, given the hash, so CHSH ≤ 2.
   - **Wording:** none for (a). For the others:
     - (b) joins as wormholes, which signal in the graph's terms;
     - (c) superdeterminism as a property of the seed's hash.
   - **Fixes:** honesty.
   - **Costs:** (a) concedes entanglement.
9. **Mark the GR theorems not standing** (Q-G, Q-R2).
   - **Wording:** metric-from-rules' Derivation.ts diff: gravity.metric, gravity.deflection and gravity.horizon "do not stand". The 1919 and EHT comparisons leave the theorem lines.
   - **Fixes:** honesty.
   - **Costs:** the article's GR section has nothing derived beyond the held clock.
10. **Hand-back into the rules** (hyd, set A). /M.2 at a point with joined ways puts + on its dark joined ways and as many − on its dark lattice ways.
    - **Wording:** hyd/ray-words.md's set A, with `r.joined`, `list.drawn(k)` and `a.min(b)`, and `if x.lights_around { x.unfold … }` (approved form).
    - **Fixes:** the nucleus refills to its level, and the ladder holds.
    - **Costs:** a rule specific to edited spaces. The field doesn't follow it yet.
11. **The cut** (hyd: "Run permutations but I think 1"). One fold on a nucleus link cuts it.
    - **Wording:** from hyd §13.2, to be written out in Ray.
    - **Fixes:** the rungs.
    - **Costs:** a rule that edits space. The field can't follow it yet (gate).
12. **The uniform state in the elements reading** (elements §5). Is the nucleus's total + one of its states, or its charge, read apart?
    - **Wording:** none (a reading).
    - **Fixes:** "apart" gives 8/0 shell ends on the rays.
    - **Costs:** "apart" is put in.
13. **Sending while stepping** (impl1 decision 2, "ask again"). As worded ("no send along its step on the ticks it steps"), a dim body pushes itself at 2·b·β, a rocket.
    - **Wording:** impl1's back-way variant: also leave out the send, and its recoil, on the way straight back.
    - **Fixes:** the thrust.
    - **Costs:** an added rule: the way straight back isn't "the direction of movement".
14. **Constant H** (B, approved on condition of verification). Not in, because rays ≠ field (1.4×).
    - **Wording:** impl1 B.diff.
    - **Fixes:** a constant H on the field.
    - **Costs:** the levels disagree. No decision is needed until a field closure for it is found.

**No question needed** (the 12-25 answer "the obvious fixes can go in"): the field fixes bounce-fix, NOTAP and noisyfix21, after the review in N5(c).
