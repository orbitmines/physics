# Critic round 9 (editor 8416275b)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/critic9-wt (detached at 8416275b), plus critic9-old (3cf5d03c, for before/after).
Scripts and logs: /tmp/claude-1000/s/682900924797/scratchpad/critic9/s/. Everything ran on the CPU.

Skipped as in hand with the fixer: the f32 push accumulator, the equivalence wording, G.ray's header, the electron numbers, the article text, and the em.cloud box.

## Summary

| # | rank | hole |
|---|---|---|
| 1 | **SERIOUS** | `weighs`: for every body with a hand mass, the hold now gives a law with a0 scaled by weighs/mass. That is 6e-5·a0 for the gravity.* film bodies and exactly 0 for every planet in solar.inner, which weigh 0. So 8416275b switched the hold off in every film with moving bodies |
| 2 | **SERIOUS** | The round-off floor is 8× the round-off it is meant to remove, is a hand-picked "one ulp of the gross", exists on the field only, and makes ν jump from 0 to about 550 where it applies |
| 3 | **SERIOUS** | `pace` is not a cap: it scales a body's speed at every β by the length of the nearest way. Inertia becomes anisotropic, stand² + β² ≠ 1, and on the field (where light goes 1.0 along every heading) bodies obey the rays' rounded light cone |
| 4 | **SERIOUS** | heading.kept is run with no bodies (`sources: []`), but it claims Σd̂ + Σp is kept. With bodies, /1 and /S.1 both break it. Also new: /S.1 recoils for a ray sent onto a way that is already lit, so the recoil has no ray to go with it (both levels) |
| 5 | **SERIOUS** (discrete ≠ continuous) | dynamics.selfpush under the body's own rules: rays .0596 ± .0009 against field .0847, 28σ apart (30%). The theorem stands anyway, and dynamics.equivalent says every field theorem holds on the rays |
| 6 | MINOR | dynamics.outflow prints six-seed rays numbers 1.5–2.6× the field. With 24 seeds they agree, so the printed table misleads, and the test can't tell 2× from 1× |
| 7 | MINOR | The generated language packages (`languages/`, 12-23/24) run rules from before rounds 1–8: G.wgsl still has a0 / (4096·3), ν·h with `mass`, no `weighs`, no `pace`, no `pushg` |
| 8 | checked, fine | `dims` in the hold: the rays and the field use the same space D; the derivation's Dn = 3 matches EVEN24 |
| — | audit | 33 of 35 theorems stand. 19 of them stand while a hole from rounds 1–9 contradicts their premise or their claim (table below) |

---

## 1. SERIOUS: `weighs` cuts the hold out of every film with moving bodies

**Code.** Field.ts `_pushed` now uses `m := real(weighs[s]) / MASS`, and Kernel.ts `holding` uses `weighs[s]`. World.ts:193 sets `weighs = round(sends·256)` for every body. The step (`move`) still uses `mass`, which is the hand mass where one is given.

**Run** (s/hand.ts, hand.log; field, EVEN24 24³ wrapped, settled, 400 ticks). A pair like gravity.rest: b .01024 each, 8 apart. B is given either no hand mass or MOVING = 4000.

| B | weighs | mass | held g | ν on | dp/tick |
|---|---|---|---|---|---|
| no hand mass | 0.246 | 0.246 | 5.429e-8 | all ticks | −1.059e-5 |
| hand mass 4000 | 0.246 | **4000** | 5.429e-8 | all ticks | **−1.059e-5 (identical)** |

- The momentum gain is the same, so the hand-mass body's acceleration is (1 + ν)·h / M, with ν taken from h / weighs. Write g_N = h/M (the body's real Newtonian acceleration). Then ν(ν + 1) = a0·w/h = (a0·w/M)/g_N.
- The film body therefore obeys g² = g_N g + g_N a0′ with **a0′ = a0·w/M**: for M_OLD/MOVING that is a0 × 6.1e-5. Before 8416275b (ν from `mass`) a0′ was a0.
- The deep-limit boost √(a0′/g_N) is about 128× smaller than gravity.newton's law says for that body. For this pair it is 2.6e-9 a tick² against √(g_N a0) = 4.6e-7.

**Planets.**
- point2 gives bright = mass/8 over 8 ways, so weighs = round(mass·256).
- Mercury (4.08e-8), Venus (6.0e-7), the Earth (7.4e-7) and Mars (7.9e-8) all **weigh 0**. The rays' hold needs `weighs[s] > 0`, and the field has m = 0 so ν = 0. No planet is held at all.
- More generally, any body sending under 1/512 of a ray a tick weighs 0 and gets no hold, while one just above gets the full boost. Whether a body is held now depends on its brightness crossing 1/512. That is an equivalence-principle break inside the hold, beyond round 8 #2.

**What a fixer needs (the user's call).**
- Either the films' hand mass must also be what the hold reads (back to `mass`, which brings back round 7/8's 117× drag boost),
- or the films drop the hand mass,
- or the article says the films run without the held pull.

Also: weighs needs a fractional floor, or the hold must not depend on m > 0.

## 2. SERIOUS: the round-off floor (`pushg`, UNIT = 2^-24) is a hand-set threshold, 8× the round-off it targets

**Code.** ν is applied only if `g > ma·UNIT`. Here `ma = Σ pushg` is the gross fold push over the body's points in one tick, and `g` is the held mean |store|/HOLD.

**Run** (s/floor.ts, cliff.ts, floor.log, cliff.log; field, box 24 wrapped, settled, 600 ticks):

| case | held g | floor ma·UNIT | ν |
|---|---|---|---|
| lone b .01 body (true sum is nought by symmetry) | **1.57e-9** | 1.22e-8 | off |
| A .04, B .01, 6 apart | 2.05e-7 | 1.22e-8 | on, dp 2.4e-5/tick (×116) |
| A .04, B .01, 10 apart | 1.17e-7 | 1.22e-8 | on (×146) |
| A .002 / .003, B .01, 6 apart | 2.05e-7 / 1.99e-7, **pushed away** | 1.22e-8 | on, dp +2.2e-5/tick |
| gravity.rest bodies, 8 apart | 5.43e-8 | 1.22e-8 | on (4.4× above the floor) |

- **The size isn't justified.** The round-off of a nought sum, measured, is 1.6e-9: an eighth of the floor. Real held pushes from 1.6e-9 to 1.2e-8 are thrown out with it. "One ulp of the gross" is a choice; 1/8 ulp or 10 ulp would be just as defensible. The floor also scales with the vacuum's churn (ma ∝ fold rate), not with how precisely h is known.
- **It is a cliff.** At g = floor (m .238, a0 .0156), a0·m/g = 3.0e5, so ν = 551. The push on top goes from 0 just below to 6.7e-6 just above: about 30% of the whole held push a b .01 body gets at 6 from b .04.
- In a box the floor is crossed only where the net push passes through zero. A b .01 body at 6 changes from pushed away (b_A .002 to .003) to pulled in (b_A .04), with the zero near b_A ≈ .02. There the held push jumps instead of passing smoothly through zero. In a large open box (the films, 81³ and 415²) it is crossed wherever g_N < 1.2e-8. The gravity.rest pair is only 4.4× above it at 8, so it falls below somewhere around R 16.
- **Discrete ≠ continuous.** The rays' integer hold has no such floor (it has its own 1/4096 resolution), so below the floor the two levels do different things by construction.

**What a fixer needs.** Derive the floor from the actual error of the f32 sum (it goes away once round 8 #3's accumulator is f64 or Kahan-summed, which the fixer is on), or make ν go continuously to 0, not step there. At the least, say in the comment that the threshold is a chosen number and that the measured round-off is about an eighth of it.

## 3. SERIOUS: `pace` changes motion at every speed, not just near c, and puts the rays' rounding into the field

**Code.**
- Kernel.ts `move` has `pace = reach` of the way most along p, with reach = min(1 step, |offset|).
- Then `advance += p·pace/size`. This is a multiplier on the speed, not a min(β, reach).
- `stand = m/size` is unchanged.

**Run** (s/pace.ts, pace_old.ts, pace.log, pace_old.log; 'ways' 48 ways, fine 3, 30³, only /S.v, coasting body of hand mass 1000, 80 ticks; the same script on 3cf5d03c). Distance gone over p/√(m² + p²):

| way (length in steps) | p/m | before (3cf5d03c) | **after (8416275b)** |
|---|---|---|---|
| 12 (0.816, 2 of 48 ways) | 0.1 | 0.919 | **0.715** |
| | 1 | 0.996 | **0.809** |
| | 5 | — | 0.812 |
| 4 (0.943, 6 of 48) | 0.1 | 0.944 | **0.826** |
| | 1 | 0.983 | **0.933** |
| 5 (1.000) | 0.1 / 1 | 0.876 / 0.990 | 0.876 / 0.990 (unchanged) |
| 0 (1.054), 1 (1.106) | all | unchanged | unchanged |

The 0.876–0.98 at p/m .1 on unit ways is a start-up lag (the first step waits a whole step; 80 ticks at β .1 is 8 steps). It is the same before and after, and also shows on EVEN24 (s/coast.ts), so it is not this hole. The before/after ratio is: about 0.78–0.81 on the 0.816 ways at every speed, and 0.87–0.95 on the 0.943 ways.

- **The inertia is anisotropic.** Along 8 of 48 headings a body is 1/0.816 = 1.23× (or 1.06×) harder to move at any speed. That breaks isotropy of Newton's second law, and with it any orbit on a fine space.
- **The clock relation breaks along those ways.** At p/m 1, stand is .707 and β is .572, so stand² + β² = .83, not 1. gravity.clock's "going and standing are the two parts of one step, at right angles" is false there.
- **Field against rays.** On a fine 'ways' space the field moves light along the exact headings with taps (Space.ts `between`, s.spread = 2^D), so light goes 1.0 step a tick along every heading. Only the rays hop along the rounded offsets. `pace` is computed from the rounded `offset` in the shared move kernel, which the field runs too (Field.ts:354–357 takes `world.lowered`'s carry pass). On the field a body is now held to .816 of a light that goes 1.0.
- The comment's "it never outruns light along its way" is true only of the rays. Reading the cap only where β > reach would fix the rays' case without touching slow motion.

**What a fixer needs.** Use `advance += p·1024·FINE/size`, capped per tick at `reach`, so only bodies faster than the way's light are held back. On the field, use the exact headings (length 1) or no pace at all. fixes7 already called pace a reading; the user should know it slows every body on those headings.

## 4. SERIOUS: heading.kept stands on a run with no bodies; with bodies, /1 and /S.1 break it

**Code.**
- Derivation.ts:75 `headings()` builds `new World({ …, sources: [], … })`.
- The theorem's line is d/dt(Σd̂ + Σp) = 0, and its /S.1 step reads "Δ(Σd̂ + p) = d̂ − d̂ = 0: a body is pushed back by what it sends". No body is ever in the run.

**Run** (s/heading.ts; rays, EVEN24 10³ wrapped, A b .3 and B b .05 both moving, 3 seeds × 40 ticks; the same count as headings(), plus Σ momentum):

| pass | max abs(Δ(Σd̂ + Σp)) | net over 120 passes |
|---|---|---|
| /1 | **1.41** | (4, 0, 2) |
| /c, /t, /2, /S.v | 0 | 0 |
| /S.1 | **2.83** | (8, 3, 11) |

The hold on or off (`keeps: 'nothing'`) makes no difference in 40 ticks.

- **/1** is the fold push (Kernel.ts:601, `momentum[body] -= offset`): no ray's heading is taken. That is round 3 #2 / fixes3, known.
- **/S.1 is new** (s/heading2.ts). The rule fires on `emits & spare` and does `out.activate` plus the recoil. If `out` is already lit, activate is a no-op (`gave` on an active ray) but the recoil still lands.
  - Tick 0: the rays gained (0, 1, 2), and the body took −(0, 0, 1).
  - About ρ ≈ 20% of all emissions recoil with no ray.
  - The field does the same: `_recoil` takes the whole `sent`, while emission adds only sent·(1 − f).
  - gravity.clock's text says "G/S.1 lights only a dark way". The rule doesn't, and the recoil isn't conditioned on it.
  - For a moving body the ways ahead are more lit (its own rays), so the unbalanced recoil is direction-dependent. It is a candidate part of dynamics.selfpush (#5) that nobody has separated out.
- heading.kept feeds dynamics.equivalent ("what neither level may change, neither does") and dynamics.selfpush ("what the body gains, the rays round it lose: nothing is made, it is traded"). Both cite a conservation that fails as soon as a body exists.

**What a fixer needs.**
- Put bodies in headings().
- Either condition the recoil on the way being dark (a rule choice: `emits & !active`; wording for the user), or drop the Σp term and the /S.1 step from heading.kept.
- Then measure how much of the self-push is lit-way recoil.

## 5. SERIOUS (discrete ≠ continuous): the self-push differs between the levels by 28σ

From derivations/G.json, unchanged in a full rerun on 8416275b (s/G.now.json has every G number identical to the committed one). Survey coast, N 16, b 1, q .5:

| rules | rays | field | apart |
|---|---|---|---|
| own (the body's own rays only) | **.0596 ± .0009** (−.0593 ± .0013 mirrored) | **.0847** | **28σ, rays 30% low** |
| all | .0268 ± .011 | .0348 | 0.7σ (the error is 12× larger) |

- dynamics.selfpush's `stands` asks only that both levels push the body forward, not that they agree. `allSays` checks the gap only for 'all', where the noise hides it.
- dynamics.equivalent says "every theorem the field derives is a theorem of the rays, off by what the correlations say: in the vacuum 0.x% of ρ∞". The one clean comparison of a body's dynamics is off by 30%.
- This is the user's standing rule (every discrete rule and its continuous form agree), and here it fails.

**What a fixer needs.** Count the self-push's parts on both levels (fold push, lit-way recoil from #4, the stand coin) and find which one the field's product closure gets wrong. Have dynamics.selfpush and dynamics.equivalent test the agreement.

## 6. MINOR: dynamics.outflow's printed rays table is a six-seed fluctuation

**Run** (s/outflow.ts, outflow.log; Dynamics.ts raysOutflow's own setup, 24 seeds; the field over the same ticks 40–160, the empty box taken off):

| R | 2 | 3 | 4 | 5 |
|---|---|---|---|---|
| field (ticks 40–160 = tick 80) | 3.206 | 3.277 | 2.948 | 2.406 |
| rays, seeds 1–6 (what G.md prints) | 4.91 ± 1.47 | 5.33 ± 1.68 | 6.45 ± 2.76 | 6.29 ± 3.90 |
| **rays, 24 seeds** | **3.51 ± .57** | **3.59 ± .89** | **3.47 ± 1.46** | **2.82 ± 1.93** |
| rays, empty box, 24 seeds | −0.28 ± .59 | −0.83 ± 1.05 | 0.47 ± 1.03 | 1.26 ± 1.41 |

- The levels agree. But the theorem prints rays at 1.5–2.6× the field at every shell, all high together (the shells share the runs), and calls it within scatter.
- Even at 24 seeds the empty box's own crossings are ±.6 to ±1.4 a tick, 20–60% of the signal. This test can't tell 1× from 1.5×.

**What a fixer needs.** Take off the empty run (as alone() does on the field), use ≥ 24 seeds, and quote the ratio with its error.

## 7. MINOR: the generated language packages are rules from before the critic loop

- `languages/` was last generated by ff453b83 (12-24 03:40); physics.ts/wgsl/G.wgsl and src/physics.ts by 03467294 (12-23).
- G.wgsl:545 still reads `a0 … / (4096 * 3)`, the hold multiplies `nu * h` off `mass`, and there is no `weighs`, `pushg` or `pace`.
- Grep: "weighs" appears only in English prose in theorems.ts / physics.ts.
- So every language's package (the article's package, per site-package-pipeline) runs a G that the editor no longer runs.
- AGENTS.md: "never hand-edit; run gen". `npm run gen` has not been run since rounds 1–8.

## 8. Checked, not a hole: `dims` in the hold

- World.ts:110 passes `dims: D` (the space's D) into `lower`. Field.ts `_pushed` divides by `s.D`, the same space's D.
- `lower` is called nowhere else that runs a hold (server/Tools.ts only checks that it compiles).
- On EVEN24 that is 3, the derivation's hard-coded Dn = 3.
- On the SQUARE8 plane (solar.inner) a0 is now (1 − χ₂)g₊₂/2, 1.5× what /3 gave. But by #1 no planet is held there anyway.
- No disagreement between the levels.

Also checked: the a0 the field's hold reads next to a body (s/a0read.ts) is .01557 at b ≤ .01 against .01558 far off; .01546 at b .1; .01385 at b .5. That is round 5 #5's brightness dependence, as known.

---

## Discrete against continuous: five theorems drawn at random

Drawn with `shuf` from the 15 that compare levels: em.cloud, dynamics.selfpush, em.pass, dynamics.pass, dynamics.outflow. A full rerun of G's derivation on 8416275b (s/G.now.json, 51 min) reproduces every committed G number bit for bit. The EM numbers were rerun separately (s/em.ts) and are identical to the committed G.json too.

| theorem | stated tolerance | rays | field | within it? |
|---|---|---|---|---|
| **dynamics.pass** | every count ≤ 3σ (the /t Q_xx shuffle aside) | /2 n_S .0252 ± .0056; /S.1 p_x .29 ± .27; /t Q_xx .0038 ± .0002 | .0317; 0; .0045 | yes: 1.2σ, 1.1σ; /t Q_xx 3.5σ "explained" by the shuffle |
| **dynamics.outflow** | each shell within 3σ | 4.9–6.5 (6 seeds); 3.5–2.8 (24) | 3.2–2.4 | yes, but see #6 |
| **dynamics.selfpush** | none on agreement | own .0596 ± .0009; all .0268 ± .011 | own .0847; all .0348 | **no: 28σ on own** (#5) |
| **em.pass** | every count ≤ 3σ | XOR /t J_x −.0247 ± .0004; EM /M.2 N .0159 ± .0004; EM /M.1 Σq −.0002 ± .0001 | −.0238; .0165; 0 | yes: 2.3σ, 1.5σ, 2σ (all just under 3) |
| **em.cloud** | worst shell R 2–8 within 20% (XOR) / 25% (EM) | XOR .177 → .0230 (R 2–8) | .174 → .0253 | yes: worst 10.4% (XOR, R 8), 7.9% (EM, R 5); 12% at R 9 (not tested). The box sets ℓ (round 8 #8) |

Four of five pass their own tolerance. The fifth has none, and fails by 28σ.

---

## What still stands: audit of derivations/G.json on 8416275b

`stands` read off D.theorems(G, G.json) (s/list.ts, list.log). The rerun gives the same for all of G.

| theorem | stands | criterion in code | contradicted by (hole, run) |
|---|---|---|---|
| vacuum.equation | yes | `true` | — |
| vacuum.occupancy | yes | field vs closed form < 1e-5 | — |
| **heading.kept** | yes | max abs(Δ) = 0 **with no bodies** | **#4 here** (heading.ts: /1 1.41, /S.1 2.83 with bodies); round 3 #2 |
| count.screened | yes | ℓ ≤ 4 | — |
| outflow.kept | yes | field spread < 3% | — |
| gravity.mass | yes | shells within 3% | — |
| gravity.saturation | yes | | — |
| **gravity.equivalence** | yes | ≥ 2 brightness rows agree | round 8 #2 (1.96× b .02 → 1, its own table); round 1 #1; **#1 here** (the hold reads weighs, so it is zero under 1/512 a tick) |
| force.short | yes | f8 < f6/20 | — (the hold amplifies it ×100: cliff.log, a dim body pushed away at 2.2e-5/tick) |
| **gravity.shadowing** | yes | `true` | rests on gravity.newton (below) |
| **gravity.clock** | yes | field sent within 5% of √(1 − β²) | round 5 #8 (1.6–4.3% low); **#3 here** (stand² + β² = .83 along short ways on fine spaces); **#4** (lit-way recoil) |
| **gravity.fall** | yes | numeric ∫ Gm/r² = Gm/R (identity) | round 1 #8 (the theory's own law has the a0 term, so β² = 2Φ diverges); round 8 #2 (falls by brightness); no fall is run |
| **gravity.metric** | yes | `true` | B = 1/A taken, not derived (gravity-critique-audit); round 2 #1 (light doesn't propagate as a front); round 5 #3 (two light speeds on EVEN24) |
| **gravity.deflection** | yes | numeric bend of the assumed metric | as gravity.metric; metric-from-rules (the rays bend light away) |
| **gravity.horizon** | yes | rc of 1 − 1/r = 1.5 (identity) | as gravity.metric |
| a0.empty | yes | `true` | round 7 #6 (1/D, now labelled a reading) |
| a0.measured | **no** | | |
| **gravity.newton** | yes | G at 6 vs 8 within 12% | round 8 #1 (third law); round 7 #5 (no orbit; notes added but still stands); round 3 #1 (EVEN24 only); round 1 #7 (2 distances, box correction); **#1** (films: a0·w/M); **#2** (a cliff in the held law) |
| rotation.curve | **no** | | |
| **gravity.superposition** | yes | shapes within 10% | rests on gravity.newton; run on the hold off (sent) only |
| **gravity.shielding** | yes | | rests on gravity.newton |
| **gravity.phase** | yes | in/out ratios | its `says` "this is fact (1) … the pull is in the beat" against round 8 #5 (no beat in the settled vacuum, s/beat.ts); round 2 #5 |
| **gravity.waves** | yes | "no wave" found | stands means "the run shows no waves": round 2 #1, round 8 #7 (the article marks it 'proved') |
| **dynamics.selfpush** | yes | both levels push forward | round 2 #2 (Newton's first law fails); **#5** (levels 28σ apart); **#4** (its "nothing is made, it is traded" step) |
| dynamics.mean | yes | `true` | — |
| dynamics.pass | yes | ≤ 3σ | — |
| **dynamics.correlation** | yes | < 10% | an identity (round 2 #6) |
| dynamics.clock | yes | ≤ max(3σ, 5%) | — |
| dynamics.outflow | yes | 3σ | **#6** (printed numbers misleading; test weak) |
| **dynamics.equivalent** | yes | the dynamics.* above stand and heading.kept | **#4** (heading.kept without bodies); **#5** ("every theorem of the field is one of the rays" against a 30% self-push gap); round 1 #6; round 8 #8 (em.cloud ℓ 24% apart in box 20) |
| dynamics.attractor | yes | | — |
| dynamics.wave | yes | | — (round 7: diffusion only, which it says) |
| dynamics.wind | yes | | — |
| em.pass | yes | ≤ 3σ | — (three counts at 1.5–2.3σ) |
| em.steer | yes | within 5% | — (descriptive) |
| em.keep | yes | within 12% | — |
| em.cloud | yes | within 20/25% | round 8 #8 (the box) |

**Count.** 33 stand and 2 do not. 19 of the 33 (bold) stand while a known or new hole contradicts their premise or their claim. Of the 19:
- 7 stand on `true` or a calculus identity (shadowing, fall, metric, deflection, horizon, correlation; plus vacuum.equation and dynamics.mean, which are harmless).
- 3 stand on "the run was done", where the finding is a failure (waves, selfpush, phase's says).
- No theorem's `stands` reads another's: the 'theorem' steps cite rotation.curve and a0.measured nowhere, so nothing in the graph flips when those fall.

## Processes

- My PIDs: the floor, cliff, pace, pace_old, outflow, hand and em runs (pids in s/pid_*); all have finished or timed out.
- Two wrappers were killed by me so their children could finish (528984 → 528985 derive, 530740 → 530742 outflow); both children have finished.
- Worktrees to remove (from the editor repo):
  - `git worktree remove --force /tmp/claude-1000/s/682900924797/scratchpad/critic9-wt`
  - `git worktree remove --force /tmp/claude-1000/s/682900924797/scratchpad/critic9-old`
- No edits, no commits.
