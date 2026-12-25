# impl1: the 2026-12-25 decisions, round-9 regressions, A (push by own rays), B (constant H)

**Where the work is**
- Worktree: `/tmp/claude-1000/s/682900924797/scratchpad/impl1-wt`, rebuilt after the restart. It is editor 6e347377 (main) with the saved diff applied. Nothing under physics/, test/ or derivations/ changed since 8f2a94f9, so the diffs apply to main as they are.
- Nothing is committed or pushed. Everything ran on the CPU only.

**Diffs** (in scratchpad/impl1/ and physics/_todo_/loop-2026-12-25/impl1/)
- `all.diff`: what goes in as written, with derivations/G.json and G.md regenerated. A and decision 2 are switchable readings in it, not defaults.
- Views of all.diff, split by keyword (a hunk that touches two items sits in only one): `1-contact.diff`, `2-sending-while-stepping.diff`, `4-lit-way.diff`, `5-motion-weighted-fold.diff`, `r-regressions.diff`, and `A.diff` (the code of reading A).
- `A-on.diff`: on top of all.diff, makes A the default (AS_WRITTEN and the /S.v wording), with its G.json/G.md (`Aon/`).
- Not in all.diff:
  - `2b-clock-theorem-for-sends-reading.diff`: gravity.clock written for decision 2's reading.
  - `B.diff`: the constant-H prototype, behind an env flag `CREATE=all`.


**Update (second pass): what is committed.** Editor main 322ac933 has contact, the dark-way-only send with its recoil kept, the coin keys, r1 (the mass unit only), r2 and r3, with w removed from the code. 637f4656 adds no field trade on edited spaces. Not in: A, B, the `sends` reading, and r1's "the hold reads the hand mass". That last part caused the selfpush gap and a 290× hold drag. See "Verification for approval" below; it supersedes the Verdict table where they differ.

## Verification for approval (2026-12-25, second pass)

Committed to editor main as **322ac933** and pushed: contact, dark way only with the recoil kept, coin keys, r1 (the unit only), r2, r3, and w removed (`approved.diff`). A, B and the `sends` reading are not in it. Tests: 43 pass, 1 skipped. Theorems: 34/37 stand. Every number below compares the same setup before (base 8f2a94f9 = main's physics) and after.

| Change | The issue (finding or answer, file) | Symptom before → after, same setup | Holds | Verdict |
|---|---|---|---|---|
| 1 contact | round 5 hole 7 (critic-findings); user: "keep the two around but then just quickly rotate around eachother" (spec/answers.md 2026-12-25 #1) | dilute gas, body-ticks held up: 94% rays / 97% field → ~4% (test < 15%). Pressed against B: held up every tick, \|p\| 7→30 (ν off), 45→292 (ν on) → held ≤ 3 ticks running, \|p\| bounded, let-go ≤ +3. Thrown at each other: shared a point → never; momentum sum exact; turn ≥ 90° | world 26/26, field tests pass (approved tree 43/44, 1 skip as before); theorems 34/37 stand, as before; ρ .19786909, unchanged | fixes |
| 2 sends reading ("no send along its step on ticks it steps") | user #4 and its correction ("WHEN IT IS MOVING, every tick it doesnt it can send") | field, hold off, against the coin: extra dp/dt = 2·b·β exactly (b .001: +4.0e-5 at β .02, +2.0e-4 at .1, +9.0e-4 at .45; b .01, β .02: +4.0e-4). dβ/dt ∝ β: runaway, e-folds every 12 ticks when mass = what it sends, at every b | dim-body laws: fails (a dim body accelerates itself); variant "the back way's send (and recoil) is left out too": thrust gone (b .001 β .1: 5.634e-4 vs coin 5.639e-4; b .01 β .02: −6.15e-5 vs −6.21e-5) but it is an added rule (the way straight back is not "the direction of movement") | doesn't (as worded); the back-way variant would, not shipped |
| 4 dark way only, recoil kept | critic r9 / user #6 ("shouldnt be able to happen"); fixer7 xor-emission-i/ii | lit way relit (XOR: polarity overwritten by a send) → a lit way takes nothing. The no-recoil variant pushes a body away from a bright one (+7.6e-5); with recoil kept the pull is the base's: −8.2e-7 vs −8.37e-7 (b .001), −9.5e-6 vs −9.6e-6 (b .01) | G identical (lighting a lit way was a no-op); em.steer 97→98%, em.cloud ℓ 4.63→5.44 (XOR+XOR) | fixes |
| 5 w (motion-weighted fold) | user #8 ("for sources!") | b .001, hand mass 4000, p 80, field, hold off: any w > 0 adds drag (w .1: −1.7e-4, .57: −6.8e-4, 1: −1.15e-3, against −9.1e-5 base). Removed from the code entirely (user: no free knobs): the push is the base's whole step | same as base | doesn't fix (removed) |
| r1 mass unit 1/65536 | critic r9 hole 1 (dim body weighed 0 under 1/512 a tick) | b .001 point: weighs 0 at MASS 256 below 1/512 → 0.024 (to 1/65536). The second part, "ν reads the hand mass", is NOT in: it makes a hand-mass body (b .001, mass 4000, p 80, hold on) drag at −5.9e-2 against −2.0e-4 (290×); ν keeps reading what it sends | tests pass with ν on `weighs` | fixes (unit); the hand-mass ν part doesn't |
| r2 continuous floor | critic r9 (the cliff floor); fixer 9 | lone body at rest: g 1.0e-9 held against ε = UNIT·Σpushg 1.2e-8 → no hold (both); the floor goes to 0 smoothly (ν(g−ε)(g−ε)/g) instead of a step. ε is the f32 round-off (2^-24 a chance), no free constant | rest bodies (b .01024 at 8): hold on 300/300 ticks | fixes |
| r3 speed cap | critic r9 (cap bit everywhere on fine spaces) | caps the step increment at the nearest way's reach only when it exceeds it; a lattice (every way ≥ a step) is never touched: EVEN24 runs bit-identical | world 26/26 | fixes |
| order keys | world swap test failed when stand and tie coins were keyed by body index | swap test: different results with A,B listed B,A → identical on 4 seeds, wins.size ≥ 2 | world test | fixes |
| A as a reading | critic explore1 (the dark push) | dim limit, field, hold off: a dim point falls at the same a at every b to 2% (−1.09/−1.07/−1.00e-5 at b .001/.01/.04); dark push exactly 0 (c0: a b .001 point fell at 0.09 of a b .01 one; 19/81-point bodies were pushed away). Coasting β≈1: 4.2e-4 → 3.9e-8; hand mass drag 9.1e-5 → 3.7e-7. Rays ≈ field own folds .2557 vs .2587 | as default: 31 of 37 stand (force.short, gravity.superposition, gravity.phase stop); extended bodies fall 16% slower (see (b)) | partly (not applied) |
| A on as default | same | as above; G .000446 → .000454 | 3 theorems open (b); selfpush rays/field .232 vs .0225 | partly — not ready |
| B constant H | user: "creation in proportion to held space" | H on the rays .2510 → .28–.45 while the field stays .2512; free points' space-weighted growth 1.0–1.65 vs field .754; int32 overflow at t ≈ 30 | rays ≠ field | doesn't |
| field trade on edited spaces (637f4656) | user: "No trade there, fix the field" (spec/answers.md) | EVEN24 box 10, one join + one part: the field ran /t (field2_pack, field2) reading point 0's offsets, while the rays had no trades → no /t kernel on the field; lit after 60 ticks: field .1929 → .1899, rays .1934 (4 seeds) | field + world tests 39/39 (+1 skip); new test | fixes |
| EVEN30 (option, not default) | user #5 (light's speed differs by way) | on the space: EVEN24 speeds 1 and 1.414 a tick; 4th moment max/min 1.000 (step as is), 1.497 with a 1/ℓ hop. EVEN30 (axes once, face diagonals twice): 1.221 as is, 1.000 with the hop. Front a tick, both: axis 1.000, face diagonal 1.414, body diagonal 1.155. G's vacuum on EVEN30 (rays, box 12, 40 ticks): lit .160–.171 against EVEN24 .193–.198 | EVEN30 is isotropic only with the 1/ℓ hop, which is a rule change to light (not made); as is it is worse than EVEN24 | doesn't (alone) |

### (a) dynamics.selfpush, rays against field (settled vacuum, N 16, b 1, q .5, every rule, 1000 ticks, 8 seeds; field .0348)

Each change reverted on its own, rays level (8 seeds, ± is the seed error):

| reverted | rays |
|---|---|
| nothing (all.diff) | .223 ± .063 |
| r1's "the hold reads the hand mass" (back to what it sends) | **.0296 ± .011** |
| r3 (speed cap) | .223 ± .063 (bit-identical: EVEN24 has FINE 1, the cap never bites) |
| the coin key (body index again) | .100 ± .035 |

- The gap is r1's hand-mass part. The coast body has a hand mass of 2000. Once the hold read that mass, a0·m/g grew 10⁵× and ν multiplied what it met.
- That part is left out of the commit. On the committed tree the theorem reads .0296 ± .01 against .0348, as it did before (.0268 ± .01).
- The coin key moves the rays by a draw (.223 → .100 is 2σ). That is a reseed, not a law.

### (b) A on: the three theorems

- **force.short, proposed rewrite** (not applied). As written it fits a short-range push between two bodies at R 6 and 8 and reads ℓ_F off it. Under A a dark body is pushed by nothing, by design, so that fit has nothing to read (ℓ_F = NaN). Proposal: *force.short: "what is left of the force between two bodies once the pull is taken out"*, measured as F(R) − γ(R)·images(R) at R = 4, 6, 8 (both at .04, box 20, the box's copies taken out as gravity.newton does). It stands if the residue is within its error at every R (no short force), and gives ℓ_F if one is found. Under c0 it would show the dark push; under A it should be 0.
- **gravity.superposition and gravity.phase: the 16% extended-body deficit.** A dim B, field, hold off, A b .3 at R 8 (box 20) and R 10 (box 28): a = F/m is −1.09e-5 / −9.35e-6 / −9.04e-6 for 1 / 19 / 81 points (box 20), −8.08e-6 / −7.10e-6 / −6.79e-6 (box 28). So 19 points: 14% and 12% short; 81 points: 17% and 16% short. The gap does not shrink with the box, nor grow with the body (a radius 2.5 ball and a radius 6.5 ball at 8 away lose the same). A finite-size or a box-copy effect would scale with size or box. This one is a fixed share, so it is how A counts an extended body's own rays: its inner points' rays leave through its surface and count as its own only as 1 − (1 − sent)^depth. Rays and field agree on it (own folds .2557 vs .2587), so it is not a discretisation of one level against the other. Read as physics it means a body of many points falls slower than a point of the same mass: a weak-equivalence violation of the reading, not a result. gravity.phase moves because under A the push sits on B's own rays' folds and no longer waits R − 1 ticks for A's rays.
- So A cannot go in as default yet: superposition fails by the same 13–16% everywhere.

### (c) Presets, one at a time

- All 126 presets ran once on the CPU, two at a time, each in its own process (`s/preone.ts`, as test/presets.ts does it: built from the preset, run 3 ticks, or 1 tick above 100,000 points, then read as a moment; up to 40 min each).
- **No failures: 126/126 ok.** The slowest were hydrogen.n4l0m0 (725 s), n4l1m0 (709 s) and n3l2m0 (680 s). The list is in `s/pre/results.txt`.
- They ran on the all.diff tree (impl1-wt). The committed tree is that tree minus A, `sends`, w and the hand-mass ν, all of which are off by default or touch only the hold's m. So the same kernels run, except the hold reads `weighs`.

### (d) Older proposals (prop/)

- **fixer6 spare-not-stepped** (Source.spare = !stepped: sends nothing on a tick it steps): superseded. The user picked the coin (Kernel.ts comment, round 5 hole 6). Decision 2's correction is a third reading ("every tick it doesnt it can send"; on step ticks only the step's way is left out), and that reading runs away (above). Nothing in it is missing.
- **fixer7 xor-emission-i** (a send onto the other polarity annihilates; charges add on a like way): superseded by decision 4 (a lit way takes nothing, nor a polarity). **xor-emission-ii** (dark only, recoil only on a dark send): superseded by decision 4 as approved, which keeps the recoil on every send; ii's no-recoil version pushes bodies away (+7.6e-5). Nothing missing.
- **fixer9 G-ray-Sv-wording**: not superseded and not in. It writes out /S.v's lowering in words: the half-fold push, the recoil, the hold (keeps all but a 256th, ν = √(1/4 + a0 m/|h|) − 1/2, ν ≤ 698, a0 off the vacuum it meets), and the step. Two of its phrases are out of date: "the other waits" (now contact: it steps round) and "unless it is given a mass" (the hold reads what it sends, also for a hand mass). Its other fixer9 parts (pushl compensated sum) are in main already.

---

## Verdict: what is in by default

| item | as written in all.diff | why |
|---|---|---|
| 1 contact | in | tests pass; momentum exact; no shared point |
| 2 sending while stepping | a reading, `sends: 'every way but its step'` | as worded, a body accelerates itself to c (below) |
| 3 light speed | report only | no clean lattice fix found |
| 4 lit way | in: send only onto a dark way, recoil kept | "no recoil" makes every body fall away from what shines |
| 5 motion-weighted fold | in with w = 0 | any w > 0 adds drag at small b |
| r1, r2, r3 | in | see below |
| A pushed by own rays | a reading, `carried: 'is pushed by what it sends'` | passes the dim-limit tests on both levels, but as default 3 theorems stop standing (force.short, gravity.superposition, gravity.phase), and the settled-vacuum self-push on the rays is 10× the field's |
| B constant H | not in (B.diff) | the rays' H is 1.4× the field's, from space spread unevenly over points; no clean fix |

Verification of all.diff:
- `npx tsc --noEmit`: clean.
- test/world: 26/26, every language the same.
- test/field: 12/12 (+1 skipped, as before).
- test/derivation: 5/5. All 37 theorems built; 34 stand, as before.
- Presets: neither test/presets.0 (the 57³ hydrogen fields) nor presets.1 produced a result within 50 minutes on this CPU. presets.0 timed out with no failure reported. presets.1 was still running when I stopped. So the full preset suite is **not verified** here; only the two presets below were run by hand.
- solar.inner (field, 172225 points, 5 bodies) ran 60 ticks. xor.alike (rays) ran 60 ticks. Momenta stayed finite.

---

## 1. Contact

- **.ray wording** (G, XOR; XOR+XOR has it on its own), on /S.v: "where its step is onto another body it steps round it, still touching it, and the two are turned round each other by that step, what they carry together kept".
- **What it does** (Kernel.ts move; the field reuses the same carry kernels):
  - A body blocked by another (`_ahead` → `against`) steps sideways (`_side`). It picks way e ≠ d such that:
    - e − d is a way, so the two stay touching;
    - the tangent is not 0;
    - every point of the body lands on a free point (added after a test found a body sidestepping into a 5-point B);
    - and it is the one most along the body's advance.
  - Ties are broken by a coin keyed by the body's first point, not its index.
  - The side steps are claimed like steps (`_claim2`/`_ahead2`/`_land`).
  - The swing turns the pair's relative momentum, mass-weighted, onto the tangent (`turning`, `_turned`). Δ goes to one body and −Δ to the other (only if it moves). The swing is left out of the hold (was_p).
- **Tests** (test/field.test.ts; the skipped CONTACT=1 tests are now real):
  - *Pressed against another*:
    - A, b .25, mass 20, starts next to a held 5-point B, b 1.
    - It steps round B. It is held up at most 3 ticks running (it used to be held up every tick).
    - With ν off, |p| over ticks 300–400 is ≤ 1.5× that over 50–100 + 5. Before contact it grew 7 → 30 with ν off, and 45 → 292 with ν on.
    - Let go, |p| jumps by no more than 3.
    - The old setup (mass 2000) never stepped in 400 ticks, so it was free fall, not contact.
    - With ν on, A goes on through the wrapped box after B and the hold adds a little at each pass. That is the hold's doing, not contact's.
  - *Dilute gas* (40 bodies, 6% of points), rays and field:
    - < 15% of body-ticks held up, measured ~4%. Before: 94% on the rays, 97% on the field.
    - No point is lost or shared.
  - *Two thrown at each other* (head-on and with an offset): together they turn ≥ 90° round each other while touching. Momentum is exact; no shared point.
  - test/world "two bodies after one point" now asserts "never share a point" and "a draw has it, not the list".
    - It exposed that the /S.1 stand coin was keyed by body index, so the list order changed the world. It is now keyed by `body_head` (the body's first point), and so is /S.v's step-tie coin.
- **Limit:** a pair that meets slowly scatters with one glancing swing. It is not bound into a lasting orbit. Rigid co-rotation would bind them, but then a body resting under a steady pull would charge up again.

## 2. Sending while stepping

- **As worded it is a rocket.** A body that steps does not send along its step, but every other send still recoils. So it is pushed along its own step by n_∥·b·β a tick. With m = W·b (mass is what it sends) that is **dβ/dt = (n_∥/W)·β = β/12 a tick on EVEN24, the same at every b**.
- Field, β ≈ 1 (p = 1 at mass .024), hold off:

  | b | measured dp/dt | 2·b |
  |---|---|---|
  | .001 | 1.95e-3 | 2.0e-3 |
  | .01 | 1.95e-2 | 2.0e-2 |

  The base gave 4.2e-4 here, and that came from the c0 folds.
- By spec/dim-bodies.md this fails: it is no bright-body effect.
- So it is the reading `sends: 'every way but its step'` (Kernel.ts Readings, Rules.tsx). As written stays the coin. The kernels for it (`_aim`, `next_way`, `spare` per way, the field's `spareOf`) are in.
- **Clock** under the reading, field T 10 (2b diff):

  | β | sent/held | 1 − β/12 | √(1 − β²) | before (coin) |
  |---|---|---|---|---|
  | .447 | .9667 | .9627 | .8944 | .8802 |
  | .707 | .9417 | .9411 | .7071 | .6862 |
  | .894 | .9250 | .9255 | .4472 | .4278 |

  Under the reading, the theorem line would be dτ/dt = 1 − (n_∥/W)·(steps a tick). gravity.metric/deflection/horizon rest on √(1 − β²), so they would no longer follow. The `_aim` prediction matches /S.v's step to ~0.1%.

## 3. Light speed on lattices (report only, nothing changed)

4th-moment anisotropy is max/min over directions; 1 means isotropic.

| space | light speeds | anisotropy, as is | with a 1/ℓ hop |
|---|---|---|---|
| EVEN24 | 1, 1.414 | 1.000 | 1.497 |
| FCC12 | 1.414 | 1.332 | |
| BCC8 | 1.732 | 2.325 | |
| CUBIC6 | 1 | 2.981 | |
| CUBIC18 | 1, 1.414 | 1.133 | |
| CUBIC26 | | 1.663 | 1.106 |
| ways 48 fine 3 | .816–1.106 | 1.742 | 1.518 |
| ways 96 fine 3 | spread 1.53 | 1.266 | |
| ways 48 fine 6 | spread 1.22 | 1.325 | |
| **EVEN30** (axes once, face diagonals twice) | | | **1.000**, one speed on the mean |

- (b) No cubic lattice with equal-length ways is isotropic. The (3,0,0) and (2,2,1) shells together would need the weight ratio 52/27.
- (a) A 1/ℓ hop alone breaks EVEN24's isotropy.
- **Recommendation:** EVEN30 with the 1/ℓ hop, made a deterministic tick-phase hop rather than a coin (a coin adds anisotropic diffusion). It changes /c, so it is not implemented; the user decides.

## 4. Emission onto a lit way

- **.ray** (G/XOR/XOR+XOR /S.1): `if out != None { if !(out.active) { out.activate; out.polarity = …; out.charge = … }; s.momentum = s.momentum - x.ray.along }`. Wording: "and only onto a way that is dark (a lit way takes nothing more, nor a polarity); it is pushed back by every send, onto a lit way as well".
- Lowering: Reading.ts reads a per-state `kick` table off the rule, and the field's recoil is weighted by it, so the field follows whatever the .ray says. G sends this way too.
- **Why the recoil is kept.**
  - Without the recoil, a body sends less toward anything that shines, because the source's rays light those ways. So it is pushed away from it.
  - Field, B a point, A b .3 at R 8: a = F/m = **+7.6e-5 away, at every b**. Newton's pull is −9.6e-6.
  - With the recoil: −8.2e-7 (b .001) and −9.5e-6 (b .01), the same as before.
- **Cost:** heading.kept with bodies in the box. /S.1 nets (−5, 13, −11) over 120 passes. The base does the same; with no recoil it was 0.
- **em.pass:** see the theorem table (em.steer, em.cloud).

## 5. Motion-weighted fold (w = FOLD_W)

Field, EVEN24 box 16, 300 ticks, dp/dt along the way it goes:

| case | base | w 0 | w .1 | w .57 | w 1 |
|---|---|---|---|---|---|
| b .001, mass 4000, p 80, hold off | −9.1e-5 | −6.4e-5 | −1.7e-4 | −6.8e-4 | −1.15e-3 |
| b .01024, same | −7.6e-5 | +2.0e-4 | +8.6e-5 | −4.3e-4 | −9.1e-4 |

- w .57 was fitted to a bright body (b .25). At small b every w > 0 adds drag, because what drags a dim body is the dark push, and no weight by motion takes that out.
- Under A, w .57 also makes it worse: −1.2e-3 against −4.5e-4 at w 0, hold on.
- So FOLD_W = 0 (Kernel.ts, with these numbers in the comment) and the .ray says nothing of it. The mechanism stays (`folded`, `fold_p`, the field's k factor).

## r. Regressions

- **r1, `weighs`:**
  - MASS is now 65536 (was 256), so a dim body is no longer rounded to 0. The old unit floored everything under 1/512 a tick.
  - ν reads `mass` (the hand mass where a film gives one), with overflow-safe integer arithmetic.
  - A hand-mass body (4000) gets the held law: ν was 0 and is now on 300/300 ticks.
- **r2, `pushg` floor:**
  - Fixer 9's compensated sum is in, but the residue is in the field's f32 values themselves. Opposite ways of a body at rest differ by up to 2.8e-9, and the f64 sum of the f32 values equals the f32 push (9.3e-10 a tick). No summing removes it.
  - So the floor stays, made continuous instead of a cliff: ν(g − ε)·(g − ε)/g with ε = UNIT·Σpushg.
  - A lone body: held g 1.0e-9 against ε 1.2e-8. The rest bodies (b .01024 at 8): g 6.7e-8, hold on 300/300 ticks.
- **r3, `pace`:** a true cap. With FINE > 1, the increment is capped at the reach of the nearest way only when it exceeds it.

## A. Pushed by what it sends: a reading, not the default

**.ray wording** (written for /S.v; with A off it is in the reading's description): "a body is pushed toward where what it sends is swallowed - each fold its own ray takes part in, a step off its points, pushes it half a step that way; its own rays are those it lit, and those its points behind lit that came through it (it is transparent) - and goes a step once it has earned one: what pushes it is what it sends, which is its mass".

**Rays (local, no ray owners):**
- `own_ray[r]` is kept on the body's own points' ways. It holds the body + 1 where this /S.1:
  - lit the way (it was dark before the pass, `lit_before`);
  - or the ray there came straight on from the body's point behind along that way, and that one was the body's (`own_was`, last tick).
- In /1's swallow, a settled fold whose ray at a body point x (to a point not the body's) is the body's own pushes the body half a step along that ray (`fold_p` += offset·2048).
- Marks never leave the body's points.

**Field:**
- k = e·taken[r]/2, where e = the share of f[r] that is the body's.
- That share is (1 − (1 − sent)^depth)·(1 − f)/(1 − sent) over f. The depth is counted along the line through the body.

**Rays ≈ field (static B, b .3, A .6 at R 6, box 12, 48 seeds × 40 ticks):**
- Own folds a tick summed over the 24 ways: rays .2557, field .2587 (1.2%).
- x-moment: .0005 against 0, within the noise.
- I also tried explore1's version a step further out. Rays .040 against field .110: its field share leaves out that the body's ray must first survive its own edge. So it is not in.

**Dim limit (field, A b .3 at R 8, hold off, a = F/m):**

| B | b | box 20 | box 28, R 10 |
|---|---|---|---|
| 1 point | .001 | −1.09e-5 | |
| 1 point | .01 | −1.07e-5 | −8.08e-6 |
| 1 point | .04 | −1.00e-5 | |
| 19 points | 5e-5 … 2e-3 | −9.4e-6 … −9.3e-6 | −7.10e-6 |
| 81 points | 1.2e-5 | −9.0e-6 | −6.79e-6 |

- A dim point falls toward the mass, at the same a for every b to 2%.
- The dark push is exactly 0. Before (c0) a b .001 point fell at 0.09 of a b .01 one, and 19- and 81-point bodies were pushed away.
- Ḡ is kept (c0 at b .01: −9.6e-6). explore1's step-out version halves it.
- Extended bodies fall 16% slower than a point, and the gap does not shrink from box 20 to 28. It is a real surface deficit, and it is why gravity.superposition stops standing.

**Coasting (all.diff rules + A, field, hold off):**

| case | base | with A |
|---|---|---|
| β ≈ 1, b .001 | 4.2e-4 | 3.9e-8 |
| hand mass 4000, p 80 | −9.1e-5 | −3.7e-7 |

- With the hold on, the hold's drag stays: −2.6e-4 against −2.0e-4.

**As the default** (`A-on.diff`, its G.json/G.md in Aon/), the theorems change. Diff against the committed G.json:
- **force.short: no longer stands.** ℓ_F = NaN, because the push is 0 at 6 and 8. This is by design: a dark body is pushed by nothing, so the short repulsion it measured, the dark push, is gone. The theorem should be rewritten, not the rule.
- **gravity.superposition: no longer stands.** Shapes are off by 13% (was 8.5%). This is the 16% surface deficit above.
- **gravity.phase: no longer stands** ("not as the meeting says"). The pull no longer comes only when B sends R − 1 ticks after A, because the push now sits on B's own rays' folds, not on its edge's.
- **dynamics.selfpush: rays and field disagree.** In the settled vacuum the rays give 0.232 ± 0.05 against the field's 0.0225: 10×, 3.9σ (before: .0268 ± .01 against .0348). Off the settled vacuum it is .0617 against .0456.
  - Likely cause: a body that steps leaves its own rays' marks on the points it left. The rays then drop those folds; the field counts them at the new points.
  - A fix to try: count a fold by `own_ray` alone, wherever the ray is, and make the field match.
- **gravity.newton:** G .000446 → .000454.
- Small shifts: gravity.shielding (.52 → .54 b_C), gravity.waves, em.steer (97 → 98% on the field), em.cloud (ℓ_XOR+XOR 4.63 → 5.44).
- Settled ρ: .19786909 before and after, the same to every digit.

So A is ready to switch on, but by the user's own condition it is not put in as default. force.short needs rewriting, and the extended-body deficit and the moving-body rays/field gap are still open.

## B. Creation in proportion to held space: not in

Box 10, settled start, H = (dV/dt)/V/3:

| tick | 1 | 2 | 5 | 8 | 9 | 13 | 14 |
|---|---|---|---|---|---|---|---|
| field | .2512 | .2512 | .2512 | .2512 | .2512 | .2512 | .2512 |
| rays | .2510 | .3122 | .3871 | .4167 | .4476 | .2845 | .4138 |

- **Explanation:**
  - At the first tick the rays and the field agree to 0.1%. The gap then grows as space spreads unevenly over the points.
  - Room made goes with the space a point holds. On the rays, the points that keep making room (free, holding nothing to hand back) keep doubling, so space piles up on them, and they are the ones that make room again.
  - The space-weighted growth of free points is 1.0–1.65 a tick, against the field's mean rate .754 (H .2512 × 3).
  - The field holds one mean space per point, so the mean of rate × space is not rate × mean space.
  - Snapshotting the density per pass instead of per tick would make the rays higher still, not lower.
- **Fix needed:** the field would have to carry how space is spread over the point states (a closure on space × state), or the rule would have to make room in proportion to something the field tracks. I found neither clean.
- **Overflow:** int32 density overflows at t ≈ 30 in box 10 (e^(0.75 t)). A fix would keep log(space) or a per-tick scale.
- **a0.empty:** not updated, since B is not in. Under B, a0/cH = 1 − A = .062 at every age (explore1).
- B.diff is the flagged prototype (Kernel/Field/World). The G.ray /2 wording for it: "with none to hand back it makes room, as much as all the space it stands for, since every point of that space expands on its ways: space grows by a share of itself, a constant H".

## GPU

- Kernels were made as WGSL on the CPU for G/XOR/XOR+XOR, rays and field, both sends readings, without error. That includes `_own0`/`_own`, `_aim`, `_side`/`_claim2`/`_ahead2`/`_turned`, and the field's `_pushed`. (The card run, test/gpu.ts, passes per the coordinator.)
- **The 57³, 48-way hydrogen fallback is not pushl/pushg.**
  - pushl is 3 reals per source, not per point. pushp/pushg (4 per point, 2.9 MB at 57³) were there before 8f2a94f9.
  - Field reals at 57³, ways 48, fine 2 (scaled from 9³):
    - 321fd51a: 2,090,761,396 B
    - 8f2a94f9: 2,090,826,430 B, which is +65 KB from 64-alignment
    - all.diff: 2,090,826,430 B
  - World state: 0.708 GiB on both commits; 0.808 GiB with A's three ray lists (own_ray, own_was, lit_before; they exist whenever a rule emits).
  - The WGSL of that field differs only in the recoil kernel's compensated add (+670 chars of 103 K).
- The field sits 2.6% under a 2 GiB binding. The cause of the fallback is likely elsewhere: read `Device.why` in the browser console.
- If it is memory after all, the biggest lists are `pack` (768 reals per point, 0.53 GiB) and `tow` (384, 0.27 GiB), not the push lists.
- With A on, the three ray lists could be made only when A's reading is on (now: whenever a rule emits). That is 107 MB at 57³×48 of the world's int buffer.

## Theorems: all.diff against the committed G.json

Run with thdiff.ts: base code + committed G.json against this code + its regenerated G.json. Logs: `thdiff-all.log` and, for A on, `thdiff-A-on.log`.

37 theorems. 34 stand before, 34 after. 3 change:
- **dynamics.selfpush** (still stands):
  - On the rays, off the settled vacuum: .0596 ± .0009 → .0597 ± .001. Field .0847 → .0847.
  - **In the settled vacuum, b 1, on the rays: .0268 ± .01 → .223 ± .06, while the field stays .0348.**
  - This is a new rays/field gap for a bright moving body. The field is unchanged, and G's /S.1 behaves as before (lighting a lit way was already a no-op in G). So the cause is among r1 (MASS 65536 in the step's β), r3 (pace) and the stand coin's new key (body_head). I have not separated them. It is open, and it is not a dim-body law.
- **em.steer:** the charge is turned 97% → 98% of passes on the field.
- **em.cloud:**
  - k_XOR .38 → .36, ℓ_XOR 3.63 → 3.51, k_XOR+XOR 1.2 → 1.3, ℓ_XOR+XOR 4.63 → 5.44.
  - The levels agree within 6% (was 6.8%) for XOR and 10% (was 8%) for XOR+XOR.
  - This is decision 4 in XOR: a lit way's polarity is no longer overwritten.
- Settled ρ = .19786909, the same to every digit. vacuum.* theorems unchanged.
- em.pass: the electro numbers are the em.* theorems; only em.steer and em.cloud move, as above.

With A on (A-on.diff) there are 9 changes and 31 stand: see section A.

## Files and processes

- Scripts: scratchpad/impl1/s/ (`thdiff.ts`, `c3way.ts`, `c3way2.ts`, `passive3.ts`, `coast2.ts`, `hub.ts`, `gpumem.ts`, `gpuwgsl.ts`, `wgsl.ts`, `presets.ts`, `contact.ts`, `restdbg.ts`, `swap.ts`, `lattice.ts`, `clock.ts`). Logs are beside them.
- Worktrees: impl1-wt (the work), impl1-base (8f2a94f9), impl1-pre (321fd51a). Remove with `git worktree remove`.
