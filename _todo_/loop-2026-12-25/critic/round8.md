# Critic, round 8 (2026-12-25)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/critic8-wt (editor main 3cf5d03c, detached, node_modules symlinked, no edits).
- Scripts and logs: /tmp/claude-1000/s/682900924797/scratchpad/critic8/s/ (each `x.ts` writes `x*.log`).
- CPU only. "Field" means `new Field(w)` with the S hold on, or `new Field(w, true)` with it off, as marked.
- Skipped: everything in rounds 1–7, and what the round-7 fixer is working on (ν multiplying every push, FINE outrunning light, no orbit, preset hygiene, the 1/D in a0, the films).

---

## 1. FATAL: the S hold breaks Newton's third law between unequal bodies, so a pair at rest drives itself

**The mismatch.**
- gravity.newton says "each pulled toward the other alike".
- The hold gives each body ν·h on top of h, with ν = √(¼ + a0·m/|h|) − ½ read off that body's **own** mass and its own held push (Kernel.ts `holding`, Field.ts `_pushed`).
- Both bodies feel the same |h| (Newton's pull, F). So ν_A/ν_B → √(m_A/m_B) in the regime the hold exists for, and the extra pushes can't cancel.
- This is modified inertia, not a modified field. It is separate from round 3 #2 (the 41–93% imbalance with the hold off) and from round 7 #1 (the hold boosting drag and noise). Here both bodies are held, so there is no drag, and h is the pull itself.

**Run** (s/third.ts, third.log, third10.log). Field, EVEN24, closed box. Two held one-point bodies: A at b .25 (m 6) and B at b .02 (m .48). Push per tick on each over ticks 300–500, after HOLD has filled:

| R (box) | hold | on A (+x, toward B) | on B (−x, toward A) | net (F_A+F_B)/max |
|---|---|---|---|---|
| 6 (20) | off | +5.14e-6 | −8.72e-6 | −0.41 (round 3's) |
| 6 (20) | **on** | **+6.00e-4** (117×) | **−2.31e-4** (26×) | **+0.62** |
| 10 (24) | off | +1.17e-6 | −2.16e-6 | −0.46 |
| 10 (24) | **on** | **+2.83e-4** (243×) | **−1.13e-4** (52×) | **+0.60** |

- The boost ratio is 4.4–4.7, close to √(m_A/m_B) = 3.5 (neither body is fully in the deep regime).
- With the hold on, the pair gains 1.7–3.7e-4 of momentum per tick. That is 60% of the larger force, and the heavy body chases the light one.
- In a galaxy (unequal stars, the regime rotation.curve is about) every pair self-accelerates, so total momentum isn't conserved even in the mean.
  - A Sun–planet pair has √(m_☉/m_p) ~ 10³.
  - This is the textbook objection to modified-inertia MOND. AQUAL/QUMOND avoid it by applying ν to a field rather than to each body's own push.

**What a fixer needs.** This is a choice for the user, since it decides what the hold reads.
- (a) ν read off the pulling body's field at the pulled body (g_N as a field, QUMOND-like). Then F_AB = −F_BA holds pair by pair.
- (b) State in gravity.newton and rotation.curve that momentum is not conserved, and by how much.
- Acceptance test: third.ts with the hold on gives |F_A + F_B| / max < 0.05 for m_A/m_B = 12.5.

## 2. SERIOUS: with 3cf5d03c's mass, what a body pulls with per unit of inertia depends on its brightness (2×) and size (±20%); gravity.equivalence understates its own numbers

3cf5d03c's test (field.test.ts "a body of many points weighs what it sends") checks only b .02, at 4%. The same measurement at other brightnesses (s/shell.ts, shell.log): field, hold off, EVEN24 24³ closed, T 80. The numbers are the outflow crossing the R 8–10 shell over World's new mass, with the ratio to one point in brackets:

| b | 1 point | 19 points | 81 points |
|---|---|---|---|
| .02 | .0611 | .0619 (1.01) | .0611 (1.00) |
| .1 | .0650 | .0729 (**1.12**) | .0738 (**1.14**) |
| .25 | .0728 | .0876 (**1.20**) | .0833 (1.14) |
| .5 | .0875 | .0986 (1.13) | .0816 (0.93) |
| 1 | .1197 | .1185 (0.99) | .0939 (**0.78**) |

- **Across brightness**, on one point, active mass over inertia goes .0611 → .1197: **1.96×** from b .02 to 1.
- **At fixed brightness**, it moves ±20% with size, with the sign flipping between b .25 and 1.
- gravity.equivalence (Derivation.ts:388–395) stands on `holds.length >= 2`, that is, b .01 and .02 agree.
  - Its `says` is "the same for every body … from brightness 0.1 on a body pulls with 1.07× that".
  - Its own work lists .2773 / .2793 / .2967 / **.3721** at b .01 / .02 / .1 / .4, so 1.34× at b .4, not 1.07×. The sentence reports only the first brightness that breaks it.
- gravity.metric stands on gravity.equivalence, and gravity.deflection and gravity.horizon stand on the metric (item 7). The metric's universality holds only for b ≤ .02 points.
- Round 1 #1 (rounding) and round 5 #5 (a brightness-dependent a0) were other WEP failures. This one is the source side, and the new mass makes it depend on size as well.

**What a fixer needs.**
- Honest `says` text: the ratio at the brightest run, and "one number for every body up to b .02".
- Extend the field test to b .1–1 and mark it as a known failure.
- What would make the ratio universal is the user's rule choice (round 6 #1's options).

## 3. SERIOUS: the field keeps its pushes in f32, so a weak pull is partly or wholly lost, and how much depends on the accumulator's leftover

**The code.**
- Field.ts:94: `reals = new Float32Array`, and `push`, `store` and `pushp` are reals. The GPU buffer is f32 too.
- `push[s]` holds the fraction of a momentum step owed, in (−1, 1), and each tick's pull is added to it.
- Near |push| ≈ 0.5–1, one f32 ulp is 6e-8. A per-tick pull under half an ulp adds nothing, and one just above it is rounded to a whole ulp.

**Run** (s/f32.ts, f32b.ts; field, hold off, EVEN24 24³ closed). A held point B at R from a held point A. I sum B's `pushp` each tick in f64 and compare it with what B's momentum + push actually gained over 400 ticks. Only the accumulator's starting leftover differs between rows:

| pull a tick (f64 sum) | leftover at start | kept |
|---|---|---|
| 1.44e-7 (A .04, B .01, R 10) | 0 | 1.000 |
| 1.44e-7 | ±0.7 | **0.829** |
| 2.46e-7 (R 6) | 0.7 | 0.970 |
| 1.59e-8 (A .01, B .005, R 10) | 0 | 1.000 |
| 1.59e-8 | 0.9 | **0.000**: the leftover never moves, so the pull is never felt |

- So below ~3e-8 per tick, whether the field feels a pull at all depends on where an earlier whole step left the accumulator.
- Round 7 put Newton between the gravity.pull bodies at ~4e-8 a tick. The far rotation-curve regime is exactly where g_N is smallest.
- The hold's `store` (≈256 h) is better conditioned, but its output ν·h goes through the same `push`.
- Round 6 noted f32 against f64 near the `push ≥ 1` threshold; the loss of weak pulls wasn't measured.

**What a fixer needs.**
- Keep `push` (and `store`) as a whole-number part plus an f32 remainder rescaled every tick, or use a compensated (Kahan) sum. Both work on the card.
- Acceptance test: f32b.ts keeps ≥ 0.99 at every starting leftover.

## 4. SERIOUS (honesty): the article's "electron cloud" numbers don't reproduce, contradict each other, and have no script

**Physics.tsx** (orbitmines.com, uncommitted) makes two claims:
- Table row 'measured', 'electron cloud': "a free charge opposite to a held nucleus spends **5-7 times** longer **within 3 steps** … an alike one **0.7** times".
- The paragraph at line 645: "Over 8 runs of 1500 ticks, if it differs from the nucleus **in polarity or in charge**, it spends **3.5 to 4.3 times** as long **within two steps** … If it's alike in both, it spends less."
- These two disagree on both the factor and the radius. No script or log in either repo produces them (grep for the run and for "electron" in _todo_, spec and TODO.md finds nothing).

**Runs.**

(a) s/elec.ts. Rays, XOR+XOR, AS_WRITTEN, EVEN24 14³ closed, nucleus one point b .5 (+,+), electron one point b .05 at 3 places. 6 seeds × 1400 ticks; time within R of the centre over the uniform share:

| electron (pol, charge) | within 2 | within 3 |
|---|---|---|
| (−, −) both differ | 2.18× | 1.23× |
| (−, +) polarity differs | 1.00× | 1.00× |
| (+, −) charge differs | 1.24× | 1.03× |
| (+, +) alike | 1.10× | 0.97× |
| G, no signs (control) | 0.81× | 0.88× |

(b) s/elec2.ts, elec2_*.log. The hydrogen.electron preset itself: carried 'goes along', cube 21 closed, nucleus r < 1.5 at b .5 (+,+), electron one point at b .5 from 5,0,0. 4 seeds × 1500 ticks; R is from the centre, in places, and the uniform share is over the points off the nucleus:

| electron (pol, charge) | R ≤ 2 | R ≤ 2.5 | R ≤ 3 | R ≤ 4 |
|---|---|---|---|---|
| (−, −), the preset's | 4.83× | 2.90× | 2.14× | 1.50× |
| (−, +) polarity differs | 7.66× | 3.06× | 2.24× | 1.48× |
| (+, −) charge differs | 1.18× | **0.75×** | **0.70×** | 0.66× |
| **(+, +) alike in both** | **8.72×** | **4.10×** | **2.95×** | **1.89×** |

- On the preset, the **alike** electron sticks the most and the charge-only-opposite one avoids the nucleus. That is the reverse of "if it's alike in both, it spends less" and "an alike one 0.7 times".
- Four seeds is noisy (one alike run ended at R 3.7), but the order isn't what the article says.
- Nothing comes near "5–7× within 3 steps" (at most 2.95×, and that is the alike one).
- In (a), "differs in polarity **or** in charge" fails: a polarity-only difference gives exactly the uniform share.
- This agrees with round 1 #2 and round 3: a sign-blind short-range stickiness (round 7's gluing in G), with charge sign changing it by noise-level amounts and with no consistent sign.

**What a fixer needs.** Commit the run behind the claim (setup, seeds, radius in steps or places). Replace both sentences with what it gives, or mark the row 'open'.

## 5. SERIOUS (honesty): the article's first reason for gravity describes a vacuum the current rules don't have

- Physics.tsx:287 gives fact (1): "An empty vacuum is out of phase with the emitted rays by a source. On a tick, the vacuum is either creating (G/2) all its points. Or then the next tick annihilating (G/1) all of them". spec/answers.md §3 repeats it as the user's reason for gravity.
- **Run** (s/beat.ts; rays, G, EVEN24 16³ closed, settled). On every tick 45–60, /1 takes 3700–4100 rays **and** /2 makes 3440–4270 the same tick. ρ stays at .195–.202 with no period-2 swing.
  - The field agrees: G.json `vacuum.path` falls monotonically to .19787.
  - dynamics.attractor: only the all-lit start beats.
  - Round 7: there is no oscillating mode at all, only diffusion.
- So on the current rules (the trade model since 12-22) no vacuum is "out of phase", and whatever makes gravity here is not fact (1)'s beat. The article never says the rules changed under it.
- This is not a request for another mechanism (answers §3). It is that the page states a property the code's vacuum doesn't have.

**What a fixer needs.** For the user: either reword fact (1) for the settled, steady vacuum (what a source changes there is the count, screened at ℓ = 0.75 by count.screened, and the heading carried on by heading.kept), or say that the beat belongs to the old rules.

## 6. SERIOUS (honesty): editor G.ray's new header "these are the rules" isn't backed: /S.v is a built-in, and the repository's G.ray is a different theory

- **3cf5d03c's header:** "G … these are the rules (the physics repository's implementation/physics.ray/theories/G/G.ray, where they began, is gone from its main)".
- **What /S.v is.** The rule reads `rule /S.v "Transport" (x: Source{moves}) => x.move`, and `move` has no Ray definition (Kernel.ts:88, 206, 291; `ray.d.ts` only types it). Everything that makes gravity's dynamics lives in Kernel.ts `holding` and `move` and in Field.ts `_pushed`:
  - the S hold and ν (the flat-curve law);
  - a0 = wdark·fresh/3;
  - the mass that inertia reads (World.ts);
  - the push per fold, which is the reading `carried: 'is pushed'`;
  - FINE, stand and contact.
- Whether the hold runs at all is `readings.keeps`, a default in `AS_WRITTEN` (Kernel.ts:30).
- spec/answers.md (12-23) notes "Not yet: … G.ray's /S.v comment". The comment still says only "a body is pushed toward what would swallow its points, and goes a step once it has earned one".
- 3cf5d03c and earlier fixer commits changed what /S.v does (the mass, the recoil left out of the hold, HELD_MOST) without changing a word of the .ray. answers §7 says "G's rule changes are proposed with exact .ray wording first". Semantic changes in Kernel.ts bypass that check.
- **The physics repository** (branch one-kind-of-ray) still has implementation/physics.ray/theories/G/G.ray. AGENTS.md calls it "the rules everything downstream is derived from", but it is a different theory:
  - BCC8;
  - /4 Arrival, and no /t;
  - /2 lights every exit of a neutral point;
  - /S.1 lights the **neighbour's** ray ("a body cannot catch its own light");
  - /S.v pushes by `sinks · mass·(1 − 2u)/standing(u)`. That is mass-weighted, so WEP holds by construction there, whereas the editor's 'is pushed' is one unit per fold whatever the mass.
- On main, AGENTS.md points to the editor, so the header is right that main lost it. But the branch's AGENTS.md, CLAUDE.md and generated theorems/ (old G, round 4 #5) still claim the old file is the authority.

**What a fixer needs.**
- Write /S.v's hold and mass into G.ray's comment (or as Ray), so that "these are the rules" is true.
- Or reword the header to "the rules, with /S.v as Kernel.ts `move` reads it (readings AS_WRITTEN)".
- On the branch, a note in AGENTS.md that the editor's G.ray supersedes the old one.

## 7. SERIOUS: what still stands on theorems that are false or not run

Computed from `D.theorems(G, G.json)` (s/list.ts, list.log: every theorem with its `theorem` steps), plus the article and the session code:

| false or failing | still cited by, and still standing |
|---|---|
| **a0.measured** (stands false, "not derived") | Physics.tsx:478–486: "a₀ follows the world's growth, but not all the way" (then the Eq), and "The one thing taken from measurement there is … Ω_Λ … Everything else is the rules'" |
| | The 'open' row "Hubble tension": "H grows with the matter where it's measured (a0.measured)". a0.measured now says the matter's extra fades as 1/t, so no such local H exists. **New.** |
| | Sky.ts:101 `a0 = law().a0cH` (= a0.measured's .0543) feeds every SPARC and galaxy film and the "0.09 dex, nothing is fitted" line (known since fixes5 and round 5 #4; still in) |
| **gravity.equivalence**, beyond b .02 (#2) | gravity.metric → gravity.deflection, gravity.horizon (all stand true) |
| **gravity.newton** (no orbit, round 7 #5; hold boosts everything, round 7 #1; third law, #1 here) | gravity.fall, gravity.shadowing, rotation.curve, gravity.superposition, gravity.shielding, gravity.waves: all stand true |
| **dynamics.selfpush** ("no": bodies drive themselves) | heading.kept stands, but dynamics.selfpush's own answer contradicts Newton's first law, and dynamics.equivalent, built on the same runs, stands "yes" |

- No theorem's steps cite a0.measured, so nothing in the graph flips with it. Every consumer is the article and the films.
- The article table's 'proved' status is copied from `stands`. So 'proved' sits next to gravity.waves ("That's at odds with LIGO") and dynamics.selfpush (driven bodies): "proved" there means "the run was done", not "the claim holds".

**What a fixer needs.**
- A `cites` check in gen/site.ts: a theorem or article row that cites a theorem with `stands: false` is shown as such.
- Drop the Hubble-tension row, or rewrite it against a0.measured's current text.

## 8. MINOR: em.cloud's screening length is set by the box, and its R is in places, not steps

- ElectroDynamics.ts:118 runs the cloud in a closed box of **20** and fits shells R 2–9 against walls at 10.
  - `r = round(hypot(Δ)/s.step·√2)` with s.step = √2 on EVEN24, so R is in **places**. The `line` says "ℓ … steps".
- **Run** (s/cloud.ts, cloud.log; the theorem's own `cloud()`, XOR, 2 seeds):
  - box 20: ℓ = 8.61 (rays), 10.66 (field);
  - **box 28: ℓ = 7.08 (rays), 6.95 (field)**.
  - So the box-20 value is lifted by the wall by 20–50%. In box 20 the field's ℓ is 24% off the rays', against "the levels agree within 10%" (which compares p(R), not ℓ).
- The functional form isn't pinned either. Fitting the theorem's own rays numbers with ln p = a − k ln R − R/ℓ gives k = 0.70, ℓ = 5.6 (XOR) and k = 1.34, ℓ = 6.1 (XOR+XOR), against the stated ℓ 8.7 / 4.25 with k forced to 1.
- The article repeats "ℓ ≈ 8.7 steps (XOR) and 4.2 (XOR+XOR)" and "whether ℓ goes to infinity … is the next thing to measure".
- The em.* theorems themselves are worded descriptively (pass, steer, keep, cloud); none claims Coulomb, magnetism or charge conservation. The round-3 failures aren't contradicted by any em.* theorem; they appear only in the article (#4 and item 9).

**What a fixer needs.** Run the cloud in a box ≥ 3ℓ (28–36), say R in steps (÷√2) or in places, and report ℓ with k free, or k with ℓ.

## 9. MINOR

- **Physics.tsx header comment (lines 100–120).**
  - It claims "magnetism comes out of the same integral once the signs are kept" and "`tests/nopolarity` measures it". Neither repository has tests/nopolarity, and round 3 found no magnetism at all.
  - It isn't rendered, but it is the article's own statement of what it has earned.
- **Pictures.ts `sends(r, b)`** is still documented "as World counts it" (ways off the body only). After 3cf5d03c, World counts every way of every point: 168 against 120 for r 1.1, and 1944 against 624 for r 2.5.
  - `circling()`/`disc()` would now launch at 0.71–0.31 of the circular speed.
  - They are dead code (only M_SUN and the internal disc call them, and nothing calls those). No live preset is affected: every moving preset body is one point or has a hand mass.
- **The rays' hold clamps** each tick's kick to ±64 and h to ±6.35 a tick (Kernel.ts:795–800). The field has no clamp, so "the same on both levels" holds only for bodies whose fold kicks stay under those bounds.
- **The article table quotes em.steer as 98% on the rays**, against the theorem's 97%.

---

## Checked and not a hole

- **HELD_MOST on both levels and on the card (read).**
  - The rays cap r = 4096·a0·m/g at 2e9, and the field caps a0·m/g at HELD_MOST/4096 = 488281.25: the same bound, ν ≤ 698.
  - The rays' ν uses √(4096(1024 + r)) below 523000 and 64·√(1024 + r) above it (error ≤ 64/4096 = .016 in ν).
  - I checked every product against 2³¹ for mass up to 20000·MASS and hand mass 4000·MASS: `part·mass` < 2e9, `(t − part·MASS)·mass` ≤ 1.3e9, `4096·524024` = 2.146e9, `owed_p` terms ≤ 1.1e8. None overflows.
  - The card runs the same kernel text. test/gpu.ts's new case was not run (CPU only).
- **The hold leaving out /S.1's recoil fits round 3's bookkeeping.**
  - Field: `_recoil` adds the recoil straight to `push` (whole steps the same tick), and `store` gathers only `pushp`.
  - Rays: `was_p` takes the recoil with `momentum`, so the hold's `kick` is folds only.
  - Both levels hold the folds' push alone, and the recoil still reaches momentum on both. The momentum the hold itself adds (ν·h) comes from nowhere on both levels; that is #1, not this.
- **Mass every lit way: single-point bodies are unchanged** (24·b on EVEN24, as before). No live preset has an extended moving body without a hand mass; the hydrogen nucleus is held. The derivation reads mass off the shells (gravity.mass), not World's `mass`.
- **The dark body** (mass 0) gets ν = 0 on both levels (`g > 0 & mass > 0` on the rays, m = 0 on the field), as fixes6 says.

## Processes

My PIDs: 512758 (shell), 513598–513602 (elec), the third, f32, f32b and cloud runs (pids in s/pid_*), and 515452–515455 (elec2). All ran under `timeout` and have finished. The worktree has no edits. Remove it with `git worktree remove --force /tmp/claude-1000/s/682900924797/scratchpad/critic8-wt` (from the editor repo).
