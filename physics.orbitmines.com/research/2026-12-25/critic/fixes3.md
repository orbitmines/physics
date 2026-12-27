# Fixer, round 3 (2026-12-25)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/fixer3-wt (editor main a6adb8ae, detached, nothing committed).
Code diff (applied in that worktree only): /tmp/claude-1000/s/682900924797/scratchpad/fixer3/fixes3.diff
Proposed diffs (not applied anywhere):
- /tmp/claude-1000/s/682900924797/scratchpad/fixer3/prop/heading-kept-probe.diff: the editor's Derivation.ts. `git apply --check` passes on main.
- /tmp/claude-1000/s/682900924797/scratchpad/fixer3/prop/article-honesty.diff: orbitmines.com's Physics.tsx. `git apply --check` passes in /home/fadi/Desktop/orbitmines/orbitmines.com.

Scripts: /tmp/claude-1000/s/682900924797/scratchpad/fixer3/s/. Logs: fixer3/{geo,free,curl}/.
All runs were on the CPU, on the field with `sent` (ν off), unless marked otherwise.

| hole | verdict |
|---|---|
| 2 momentum | **partly**. The field now carries the emission recoil the rays apply (a bug for bodies that send unevenly). The critic's "rays have a force the field lacks" is wrong: both levels lose the same momentum. Conservation itself is **not reachable under the current rules**. The one conserving reading of /S.1 repels about 10× harder than the pull attracts. heading.kept's probe has no bodies, so its /S.1 and /S.v steps are vacuous (diff) |
| 1 lattice | **not under the current rules**, but sharpened. ρ∞ follows the number of ways. The exponent 2 from R≈4 needs a fourth moment alike every way (a spherical 4-design). Isotropy also needs even sending in solid angle. The lattice-free space reaches exponent 2 when fine enough (48 ways at fine 3: 2.00 at R 5–6), but its Ḡ changes 2.4× from fine 2 to 3 |
| 4 energy | **(a) fixed as a reading**: the curl is near-field. At R 6–10.8 the loop is closed to 1.7% (Newton's own scheme gives −0.6%), against −24.5% at R 3–7. **(b) not a contradiction**: mass is a rate, and emission costs the body motion, not mass. **(c)** unchanged |
| 5 bodies | **not under the current rules**. The momentum unit is one ray's step, written in /S.1. One fix in the code: the blocked sidestep (hole 8) |
| 6 honesty | **diff written**: article-honesty.diff (19 sentences) and heading-kept-probe.diff |
| 8 code | **fixed**: off-lattice sources are snapped with a warning; a blocked body no longer sidesteps by way order |
| 3 EM | one new exact statement (below) |

---

## Hole 2: momentum. PARTLY (one bug fixed; the conservation failure is the rules')

**What the rules write.**
- G.ray /S.1: `out := x.ray; if out != None { out.activate; s.momentum = s.momentum - x.ray.along }`.
- G.ray /S.v: "a body is pushed toward what would swallow its points".
- Kernel.ts lowers the momentum line inside `if out != None`, and a boundary's ray always exists (`r >= 0`). So **on the rays every send recoils, onto a dark way or a lit one**.
- Under holds:'one', activating a lit way changes nothing (`active = took ? 0 : 1`). So the merged ray's heading is lost while the body still recoils.
- /S.v is applied in /1's fold (Kernel `swallow`, 'is pushed': `momentum -= offset` when a body point folds with a non-body point).

**Ledger per rule** (s/mompass.ts). Field, A b=.04 at −3, B b=1 at +3, both free, mass 2000, box 16, 60 ticks. Units are x-momentum a tick.

| rule | rays | A | B | total |
|---|---|---|---|---|
| /1 (with S.v's push) | 9e-9 | +9.83e-5 | −6.57e-6 | +9.2e-5 |
| /c, /t, /2 | 0, −2e-8, −8e-8 | 0 | 0 | ~0 |
| /S.1 | **+7.65e-4** | 0 | 0 | +7.65e-4 |

- Rays, same setup, 8 seeds × 300 ticks (keeps:'nothing'): B's /S.1 column is **exactly 0 in every seed**.
  - B sends on all 24 ways every tick and recoils on every one, so the recoils cancel. It is not pushed by the lit ways it can't light.
  - So the rays' body force at /S.1 is the field's: zero for a body that sends alike every way.
  - Both levels lose the same momentum: −Σ_d sent·f_r·offset_d, the heading of the rays a send merged into.
- **The critic's cause is wrong.** "The rays have a body force the field lacks, ~100× the S.v pull" is not so. The +7.7e-4 is ray momentum the merge makes on both levels.

**The bug, and its fix** (fixes3.diff, Field.ts `_recoil`).
- The field had no recoil at all. That is right on the mean only where Σ_d sent_d·offset_d = 0. It is wrong for a body whose brightness depends on the way (`bright: 'x > .9'`, the charge.steer beam).
- Now each body gathers −Σ sent_d·offset_d over its points and ways, as the rays recoil:
  - along its own point list, as the push does;
  - added only when the theory's emission rule has the momentum line;
  - every whole step handed over the same tick.
- Test (s/beam.ts, beam2.ts, beamtot.ts): a free body, mass 2000 (200 for the path), sending only where x > .5.

| | field before | field after | rays (4 seeds) |
|---|---|---|---|
| dp/dt along x | +0.043 | **−2.956** | −2.92 ± 0.07 |
| momentum at t = 10, 20, 30 (mass 200) | 0, 0, 1 | −29, −58, −86 | −33/−26, −61/−54, −82/−89 |
| total momentum created a tick (held) | +2.21 | −0.79 | −0.85, −1.03, −0.80 |

- After the fix, the remaining −0.8 a tick is the merge loss, the same on both levels.

**Readings permuted for conservation** (s/recoil.ts, field):
- **R1, as the code has it** (every send recoils): conserves nothing at merges. It gives no body force for even senders.
- **R2, the source's comment** (physics G.ray: "each ray it lights recoils on it"; recoil only for a dark way it lights): /S.1 then conserves exactly. But the recoil becomes −Σ sent·(1−f_r)·offset:
  - next to another body that is a **repulsion**, because the other's outgoing rays fill the far-side ways, so it sends and recoils more toward the other body;
  - equal dim bodies (b=.04, box 20): R2 recoil −5.49e-5, −2.10e-5, −7.81e-6 at R = 4, 6, 8, against the whole S.v force −2.0e-5 (repels), +2.2e-6, +9.9e-7;
  - .04 & 1 at R=6: −8.06e-4 on A and +3.50e-4 on B, against S.v +9.9e-5 and −6.5e-6;
  - so the one conserving reading turns gravity into a ~1/R^2.4 repulsion about 10× stronger than the pull. Not adopted; it is a choice for the user.
- **holds:'many'** would conserve too, but the field refuses it (Field.ts:38).
- **/S.v cannot be paid under any reading.**
  - The fold that pushes a body is an annihilation of two rays heading opposite ways. heading.kept's own step 1 says their sum is 0.
  - Points carry no heading.
  - So whatever /S.v gives a body is made from nothing. To take it from the rays, the rays would have to hold it, and they hold 0.
  - Minimal rule change (a choice, not applied): a point that swallows a body's point takes the opposite heading and hands it on when it unfolds, so space carries momentum.

**Third law** (s/third3.ts, field, held, box 16, R=6). The imbalance is (F_A+F_B)/max:

| b_A, b_B | total | mixed part (both − each alone + none) | passive push on the dark A, B |
|---|---|---|---|
| .01, .04 | −67% | **7.3%** | −2.4e-7, +6.1e-8 |
| .02, .05 | −4.5% | 8.0% | −3.1e-7, +1.3e-7 |
| .04, .1 | 12% | 15.6% | |
| .04, .25 | 41% | 44% | |
| .04, 1 | 93% | 93% | |

- The mixed part's imbalance goes as ~2.4·(b_B − b_A): second order in brightness. It is 0 for equal bodies.
- What breaks the third law at first order for dim bodies is the passive push, ≈ −6.1e-6·b_other (fixer 1's η).
- Both are the rules' as written: /S.v counts every fold at a body's boundary, not only its own rays'.

**The theorem.** heading.kept probes `sources: []` (Derivation.ts `headings`), so /S.1 and /S.v never fire and steps 5–6 ("exact … 0 in 180 passes") say nothing. With two free bodies in the same probe (s/hk.ts):
- /1 changes the total by up to 2.24 a pass (the push lands in /1's fold);
- /S.1 changes it by up to 4.24;
- the others give 0.

prop/heading-kept-probe.diff puts the bodies in. heading.kept then stands false. That needs fixer 2's `fails` registry to land first, or the "every theorem stands" test fails.

## Hole 1: the ways. NOT UNDER THE CURRENT RULES (what the rules need, measured)

**Derivation.**
- Every rule keeps Σ offsets: /c moves rays, /t trades for the same sum, /1 and /2 take and make opposite pairs. So momentum is conserved on any set of ways.
- Its flux is Π_ij = Σ_d o_i o_j f_d.
- The odd part of f carries P. The even part that answers ∂P is set by T_ijkl = Σ_d o_i o_j o_k o_l, so the steady far field obeys T_ijkl ∂_j∂_k P_l = 0.
- With T isotropic (for cubic sets, Σx⁴ = 3Σx²y²), that is ∇²P + 2∇(∇·P) = 0, whose point solution is the radial 1/R² field.
- Where Σx²y² = 0 (face ways only), T is degenerate: each axis decouples and the pull runs along the axes as beams.
- So the rules need the ways to be a **spherical 4-design**: the second and fourth moments alike every way. That is automatic for ways spread evenly over directions as their number grows (the continuous model), and it is what EVEN24 was built to have. It is not a lattice pick.

**Measured** (s/moments.ts; dev4 = ‖T − T_iso‖/‖T_iso‖, from one point's own offsets):

| ways | W | dev2 | dev4 | ρ∞ | K along an axis, R 4 → 8 | K off-axis | read |
|---|---|---|---|---|---|---|---|
| EVEN24 | 24 | 0 | **0** | .1979 | .071, .074, .069 | .074, .067 | 1/R², isotropic ±5% (critic) |
| AX8C1 (axes ×8 + corners, test set) | 56 | 0 | **0** | .1015 | **.508, .609, .600** | **.087 (4,4,2), .090 (4,3,0), .074 (3,3,3)** | 1/R² in every direction, but axis/diagonal 7× |
| CUBIC18 | 18 | 0 | .091 | .243 | .055, .041, .035 | 2× | exponent 2.65 (critic) |
| FCC12 | 12 | 0 | .204 | .314 | .080 → .008 | | R^-5 (critic) |
| CUBIC26 | 26 | 0 | .350 | .186 | erratic, repels at 8 | | (critic) |
| AXES4 (faces ×4, test set) | 24 | 0 | .816 | **.197869** | **1.17, 2.48** (R 4, 8) | **.0138** (4,4,2) | 1/R on the axis, diagonal 100× weaker |
| 'ways' 24, fine 2 | 24 | .112 | .194 | .1979 | .0292, .0255, .0215, .0198 (R 3–6, L 16) | | local exponent 2.47, 2.78, 2.44 |
| 'ways' 48, fine 2 | 48 | .070 | .168 | .1150 | .1235, .1084, .1002, .0964 (R 3–6, L 16); .1229, .1070, .0981 (L 20) | | local exponent **2.45 → 2.35 → 2.21**; L 16 and L 20 agree to 0.03 |
| 'ways' 96, fine 2 | 96 | .046 | .123 | .0656 | .4257, .3835, .3618 (R 3–5, L 16) | | local exponent **2.36 → 2.26** |
| 'ways' 48, fine 3 | 48 | – | – | .1150 | .0509, .0430, .0420, .0420 (R 3–6, L 16) | | local exponent **2.58 → 2.11 → 2.00**; K is 0.41× fine 2's |

What this shows:
- ρ∞ follows W alone: AXES4 = EVEN24 = 'ways' 24 = .197869.
- **The exponent 2 is there from R ≈ 4 exactly where dev4 = 0** (2 of 2 sets). Lattices with large dev4 miss it at every R measured: CUBIC6 and AXES4 (degenerate, 1/R), FCC12 and CUBIC26.
- **The lattice-free space approaches it slowly, and faster with more ways.**
  - Its local exponent falls with R at 48 and 96 ways (to 2.21 at R 5–6 and 2.26 at R 4–5).
  - It falls faster when finer: for 48 ways at fine 3 it is 2.11 at R 4–5 and **2.00 at R 5–6**, against 2.35 and 2.21 at fine 2.
  - It does not fall at 24 ways.
  - The far field of a non-degenerate set seems to tend to 1/R² with a direction-dependent coefficient. dev4 sets how far out that starts.
- **Isotropy needs more than dev4 = 0.** AX8C1 has dev4 = 0 and still pulls 7× harder along its axes, about its eight-fold multiplicity there. The source sends 48 of its 56 rays along axes, and the vacuum's trades don't spread that out by the distances measured. So the rules also need the sending to be even in solid angle. That again holds for ways spread evenly over directions.
- The lattice-free 'ways' space is not a 4-design: dev2 is 4–11% and dev4 is 8–22% (golden-angle headings rounded, landed by 8 taps). dev4 falls slowly: .19 at 24 ways fine 2, .12 at 96 fine 2, .08 at 192 fine 4.
- Its K does not depend on the box (L 12, 16 and 20 agree to 1.5% at R=3), so the critic's falling K is not the box.
- **Ḡ does not converge with fine.** K at R=3 is .1235 at fine 2 and .0509 at fine 3 (48 ways), 0.41× (about (2/3)^2.2). A point is 1/fine of a step across, so a one-point body is a smaller source as fine grows.
- So a fixed Ḡ needs mass counted per volume, not per point, before fine → ∞ can be taken. The rules don't say which, and this is open.
- Verdict: the direction-dependence and the near-zone exponent are the ways' moments, not the rules. The rules need ways spread evenly over directions, which the continuous model has as DEG → ∞. On the lattice-free space, 1/R² does come out of the rules once the steps are fine enough (2.00 at R 5–6, 48 ways, fine 3). Isotropy there was not measured (axis only), and one Ḡ was not reached.

**What the article must say.** "1/R², isotropic, needs ways alike every way to fourth order and an even spread of sending; G's 24 ways have it." The diff does that.

## Hole 4: energy. (a) READING FIXED, (b) NOT A CONTRADICTION

**(a) Curl** (s/curl2.ts, circ.mjs). A b=.25 at the origin; held B b=.04; F = (A on) − (A dark), with a reference run at every point; box 28.
- First run, invalid: it reused one A-dark reference for all points, but a dark A's points push a bright B by up to 2e-3 at R=2, so it was redone.

| loop | Γ / Σ\|W\| | Newton's on the same scheme |
|---|---|---|
| x 3–7, y 0–4, box 20 (critic) | −0.245 | −0.024 |
| **x 6–10, y 0–4, box 28** | **+0.0172** | −0.0060 |

- Edge by edge, W/W_Newton is 0.74–0.86, so the far force's strength is direction-dependent by ±7% (that is the ±15% isotropy). That is what is left of the circulation.
- The near-field structure is not the box. F(x,0,0) at box 28 is +2.01e-3 (repels), −3.70e-4, −1.65e-5, −3.26e-5 at x = 2, 3, 4, 5, the same as the critic's box 20.
- So the force has a potential to about 2% beyond R ≈ 6 and none within ~5 steps.

**(b) "Mass written once".**
- spec/answers.md §2: mass "is simply how many of these rays we're able to emit … how often per tick we would emit a ray".
- Mass is a **rate**, not a stock, and the rays are not a conserved count (/1 and /2 take and make them). So nothing in the rules says emission debits mass.
- What emission does cost is **motion**: /S.1 "a body sends on what it stands of its step … what of that goes along with it is not left for standing". In Kernel `move`, stand = m/√(m²+p²). That is the move-or-emit trade the GR answer (12-23) builds on.
- A body that runs down as it sends would need a stock, which is a new rule.

**(c)** Unchanged from rounds 1–2.

**Momentum unit (5c).**
- On the rays one recoil and one fold are each `x.ray.along`, a whole way's offset. So the momentum quantum is one ray's step, and v = p/√(m²+p²) moves by ~1/m per ray. No reading of /S.1 makes it finer.
- What lowers v_min is mass. A body of rules-mass m can hold an orbit once 1/m ≪ v_circ. For the critic's b=.25, R=4 case (a = 2.3e-5, v_circ = 0.0096), that is m ≳ 100 rays a tick: ~17 points at b=.25.
- So `mass: 2000` stands for a body of ~330 such points; it is not a one-point star.
- The field's whole-unit hand-over of `push` is the rays' quantum, kept on the mean. Making the field's momentum finer would make it the mean of quantised rays. That is an option for the field only; I did not do it.

## Hole 8: code. FIXED (fixes3.diff)

**Off-lattice sources** (Space.ts `nearest`, used by `selected` and World's laying of `at` points).
- A key that is no point of the space is put on the nearest point, with a warning: "No point is at 1,0,0 (this space's ways do not reach it): put on 1,0,-1, the nearest there is".
- A key past the edge of the box is dropped with a warning.
- Before, both were dropped silently (FCC12 test, s/snap.ts).

**Blocked sidestep** (Kernel `move`).
- The step taken is the earned way nearest the advance: largest 2·along − |o|², ties broken by a draw, as fixes 1 did for steering.
- A blocked body keeps at most a step's worth of advance on each axis.
- Before: A at β=.5 went (0,0,0) → (1,1,0) → (4,0,0), round B, by way order.
- After: it waits behind B at (0,0,0) for 40 ticks with its momentum kept (s/bodies.ts contact field). There is no momentum exchange on contact: no rule gives one.

## Hole 3 (EM): new beyond fixes 1

- The mirror argument holds for **any coplanar configuration, at any speeds**:
  - reflect through the plane holding both bodies' places and velocities;
  - `c = q d̂ × B` is axial, so it flips, which is the same as q → −q;
  - so the in-plane force is even in each charge separately.
- Parallel and antiparallel currents are coplanar. So under the current rules **there is no q_A·q_B·v_A·v_B force at all**, not merely a small one. That is exact, and it explains the critic's 0.06%.
- Induction would need /S.1's sending to depend on what arrives; it depends on nothing (fixes 2's missing loop).

## Hole 6: honesty (article-honesty.diff, heading-kept-probe.diff)

Sentence by sentence, in Physics.tsx. Each is cut to what is measured; nothing new is claimed.
- "a fifth": now depends on the number of ways.
- 1/R²: needs the ways' fourth moment.
- Newton: "while both are dim", with the 2.4·Δb imbalance and the dark-body push.
- The Doppler parenthesis is removed (fixes 2: it was the box).
- Equivalence: "to a few percent", with the 0.004/b push.
- Schwarzschild, the bending, γ_PPN and the shadow: "would be … not yet derived" (metric-from-rules: B = A, light turns away).
- The a0 hold: named as MOND's simple μ written in.
- "solar system doesn't change": replaced by Saturn's 7″ a century.
- SPARC: "nothing fitted to SPARC", and a0 takes Ω_Λ.
- "equal and opposite": replaced, with masses by hand.
- Isotropy, shell theorem and ball isotropy: "on 24 ways …".
- Self-push: says Newton's first law fails.
- Electron: polarity only; charge changes the pull under 1%.

## Test status

Logs: /tmp/claude-1000/s/682900924797/scratchpad/fixer3/tests2.log, then the rerun below.
- Full run: **285 tests, 267 pass, 18 fail**.
  - 11 are HEAD's own: drawing.test.ts:11 and server.test.ts at 64, 72, 82, 111, 125, 142, 152, 163, 169 and 176.
  - 7 were mine: "every language gives the same world" and its subtests G, XOR and XOR+XOR in C and C++. The move kernel named a variable `long`, which is a C keyword.
- Renamed (`stepsq`, `fit`), then reran test/world.test.ts, field.test.ts and derivation.test.ts: **35 of 35 pass**, every language included.
- Everything else (presets, looks, session, films, offers) passed in the full run, and the rename touches only that kernel's names.
- So the expected full result is 274 pass and 11 fail, the same 11 as HEAD.
- The full run takes ~40 min now, not ~4. The 12 hydrogen presets at 57³ take ~2 min each, on HEAD too (hydrogen.n1l0m0: 123 s on HEAD, 129 s here).

## Processes

PIDs are in /tmp/claude-1000/s/682900924797/scratchpad/fixer3/pids_geo and pid_tests2.
- All have exited or were stopped by PID; nothing of mine is left running.
- A second worktree, /tmp/claude-1000/s/682900924797/scratchpad/fixer3-head (clean HEAD), was made only to time a preset. It can be removed with `git worktree remove`.
