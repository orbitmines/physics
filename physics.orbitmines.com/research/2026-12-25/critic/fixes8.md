# Fixer 9: round 8's holes 2–9 (2026-12-25)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/fixer9-wt, rebased onto editor main **8416275b** (the round-7 fixer's commit). Nothing committed or pushed.
- Diff: /tmp/claude-1000/s/682900924797/scratchpad/fixer9/fixes9.diff (`git apply --check` passes on 8416275b).
- Proposals (not applied): /tmp/claude-1000/s/682900924797/scratchpad/fixer9/prop/
- Scripts and logs: /tmp/claude-1000/s/682900924797/scratchpad/fixer9/s/

## Hole 3: the field's f32 push accumulator. FIXED (implementation bug)

**Source.** Field.ts `_pushed` and `_recoil` did `push[s*3+i] = push[s*3+i] + inc` on a 32-bit real in (−1, 1), so an `inc` under half an ulp of `push` (3e-8 near 1) was dropped, and each larger one rounded the same way every tick.

**Fix.** An error-free sum (TwoSum) into a new list `pushl` (3 a source): `push + pushl` is the push, and what the add rounds off is handed on with the next one.
- On the CPU the sum is read back from the Float32Array, so it is exact with 64-bit locals as well. On the card it is six f32 operations, with no reassociation-sensitive constant.
- Only the two push accumulations changed, plus Swarm's reset/upload and the twin's per-point copy, which excludes `pushl` as it excludes `push`. The whole-step extraction is unchanged and exact.
- The WGSL was generated and read (s/wgsl.ts, after.wgsl). It is plain `var x: f32 = …;` code. It was not compiled on a card, since this run was CPU only. A driver that reassociates f32 (fast-math) would make `pushl` 0, which is the old behaviour, not worse. test/gpu.ts would show it.
- `pushg` (8416275b) is assigned fresh each tick in `_sinks` and summed per body in `_pushed` (`ma`). It is never carried from tick to tick, so it has no such loss and needs no change.
- The rays (Kernel.ts `holding`) are whole numbers in 1/4096 with truncation. That is a different resolution question, which I did not measure.

**Measured** (s/f32c.ts = critic8's f32b.ts with more rows; field, hold off, EVEN24 24³ closed, 400 ticks; kept = Δ(momentum + push + pushl) / Σ pushp):

| pull a tick | leftover | before (3cf5d03c) | after (on 8416275b) |
|---|---|---|---|
| 1.59e-8 (A .01, B .005, R 10) | 0 | 1.000 | 1.000 |
| | 0.9 | **0.000** | **1.000** |
| | 0.3 | **1.565** | **1.000** |
| | −0.6 | **0.000** | **1.000** |
| 1.44e-7 (A .04, B .01, R 10) | ±0.7 | 0.829 | 1.000 |
| 2.46e-7 (R 6) | 0.7 | 0.970 | 1.000 |

The acceptance test (≥ 0.99 at every leftover) passes. A new field test (8³, 60 ticks, leftovers 0, .9, −.7) asks for |kept/given − 1| < 1e-6. Before the fix that is 1.6e-4 off (s/f32d.ts); after, it is 0 to 8 digits.

**Merging with the round-7 fixer:** they and I both edited the `_pushed` line. I rebased by re-applying my edits as string edits (prop/field-push-edit.py) onto their Field.ts. The script gives exactly my worktree's Field.ts from 3cf5d03c and applies cleanly on 8416275b.

## Hole 2: the equivalence principle under the new mass. VERIFIED. The theorem now stands false, with a note.

**Verified.**
- gravity.equivalence's own table (G.json, one point, box 16): Φ0/(b·DEG) = .2773, .2793, .2967, .3721 at b .01, .02, .1, .4. That is 1.07× at b .1 and **1.34× at b .4**. The old `says` reported only the first break (1.07×).
- critic8's shell.ts, rerun at b .02 and 1 (s/shell_verify.log), reproduces exactly: .0611/.0619/.0611 at b .02 for 1/19/81 points, and .1197/.1185/.0939 at b 1, which is 1.96× across brightness and 0.78 by size.

**Readings.** The ratio is the vacuum's (1 − ρ)κ only while the body's own rays don't change the vacuum round it. No reading in READINGS changes how /S.1 lights a body's ways, or how mass counts them; round 6 #1's options are rule changes.
- So "one ratio for every body" doesn't follow from the rules as written. It follows for dim bodies only.

**Change (Derivation.ts).**
- `stands` is true only if every brightness run gives one ratio (within 2%). It is now **false**, with `not derived: one ratio for a dim body only (b ≤ 0.02); from b = 0.1 its own rays keep creation from lighting the lines round it, and at b = 0.4 it pulls with 1.34× what it resists with. For the two to count alike at every brightness, what pulls or what resists would have to count a body's own lit ways otherwise than the rules as written do: a rule choice`.
- `says`: "not for every body: 0.277 … for a dim body (up to b = 0.02), but a brighter one pulls with more, 1.07× at b = 0.1 and 1.34× at b = 0.4". `beneath` gives the 1.34×.
- The "so" step and the table step say the same, computed from the runs.
- **gravity.metric follows, with a computed caveat, and still stands.** Its equivalence step now reads "every dim body (b ≤ 0.02 …) falls alike … So this is the metric a dim clock reads; a brighter one is no test body of it. The source's own ratio does not enter: r_s is read off its m̄, what crosses the shells". Its says is "Schwarzschild's metric, as a dim clock reads it".
  - It still stands because a metric is read by test bodies. The source enters through m̄, which is shell-read active mass, so its own 1.34× is already in r_s.
- **gravity.deflection and gravity.horizon** need no change. They are about light (rays have no inertia) and read the metric through the source's m̄.
  - They (and the metric) now carry `restsOnFalse: ['gravity.equivalence']` in the article's registry (hole 7 below), so the article can mark them.
  - Separately, the metric's B = 1/A is critiqued elsewhere (memory metric-from-rules); not touched.
- **Test:** field.test.ts gains "a body pulls with what it weighs at every brightness and size …" (b .1–1 × 1/19/81 points, < 4%). It is the acceptance test for whatever rule choice the user makes: skipped by default, and `EQUIVALENCE=1` runs it as todo (the CONTACT pattern).
- **Minimal rule change (user's choice, not applied):** round 6 #1's options, i.e. what pulls or what resists counts a body's own lit ways differently (no internal lighting, or internal rays absorbed). No .ray wording is written for it: it is a choice among those, not a reading.

## Hole 6: G.ray's header. REWORDED. /S.v wording PROPOSED (not applied).

**Header (applied, editor physics/theories/G.ray line 1):** "G, the gravity theory, in the words the editor knows. This gives the rules' names and their wording; what a rule does is its lowering, readings AS_WRITTEN: Kernel.ts on the rays, Field.ts on the field. /S.v is `x.move`, which no Ray here defines: the push per fold (`carried: 'is pushed'`), the S hold and its ν (`keeps: 'what it meets'`), the mass a body weighs (World.ts), FINE, stand and contact are that lowering's, not words of this file. (The physics repository's implementation/physics.ray/theories/G/G.ray is an older theory, BCC8 with /4 and no /t: not these rules.)"
- The header comment is dropped by write.theory, so G.json's `text` is unchanged and nothing downstream moves.

**Proposal:** fixer9/prop/G-ray-Sv-wording.diff (applies on 8416275b). It replaces /S.v's comment with what Kernel/Field do as of 3cf5d03c:
- the fold push (half a fold along the way) and the /S.1 recoil;
- the hold: folds' push only, keeps all but a 256th, h the mean met, ν = √(1/4 + a0 m/|h|) − 1/2 capped at 698, a0 = wdark·fresh/3 at the points next to it;
- m = every way of every point as often as it lights it a tick;
- p/√(m²+p²) a step a tick; a draw for a contested point; a waiting body holds at most a step and stands.
- It quotes answers 12-23 ("Shouldnt need a new rule, should be apart of the S rules right?").
- It is a comment change only, so it invents no Ray syntax. 8416275b changed some of this (the hold reads `weighs`, and a0 in the space's D), so the wording must be updated to that before the user approves it.

**The loop's commits, behaviour beyond the .ray text:**
| commit | what changed in behaviour beyond the .ray text | kind |
|---|---|---|
| a6adb8ae | (1) Mass in 256ths of a ray with no floor of 1 (World.ts; recoil and ν read it). | **Bug fix to the text**: Source has mass as "how often per tick we would emit a ray" (answers §2); the floor and rounding were the lowering's. |
| | (2) Steering ties broken evenly at random (Kernel `steered`). | **Reading choice** where the text is silent (XOR /c "steer" names no order); the only order-free one. |
| b7831819 | (1) The field's emission recoil (`_recoil`). | **Bug fix to the text**: G/S.1 says `s.momentum = s.momentum - x.ray.along`; the rays had it, the field didn't. |
| | (2) A blocked body waits with no more than a step's worth of advance, instead of banking steps and side-stepping. | **Reading choice** of `x.move` (no Ray defines it; "goes a step once it has earned one" says nothing of being blocked). |
| | (3) A source named off the points is put on the nearest one, with a warning. | Setup handling, not a rule (changes no preset, round 4). |
| 3556e817 | (1) Space grows by the room made on both levels. | **Bug fix**: the rays followed G/1 `leaving.grow` and G/2; the field took room back that no rule takes. |
| | (2) A contested point goes to a fair draw (`_claim`), not the body listed last. | **Reading choice** of `x.move` (text silent); order-free. |
| | (3) The CPU field's `rnd` was always 0. | **Bug fix** (implementation). |
| | (4) A held (blocked) body stands 1024: it sends on all of the tick. | **Reading choice**: Source.standing at β = 0. |
| | (5) XOR+XOR `came` order-free. | **Bug fix** (thread order). |
| 91fe9ab7 | The field splits a charge's steering evenly over tied ways, as the rays do. | **Bug fix**: the levels must agree; follows a6adb8ae's reading (2). |
| 0e7395ee | (1) A body's speed is counted in steps, not places, on fine spaces (`advance` × FINE). | **Bug fix to the text** (G/c: a ray goes a step a tick; a body at β = 1 goes as far). |
| | (2) Sending reads Source.standing m/√(m²+p²) as a coin, not Source.spare's `!stepped`. | **Reading choice**, the user's pick (fixer 6, round 5 hole 6). Source.ray says both. |
| | (3) a0 in steps a tick², a0/c̄H₀ not derived; honesty notes. | Derivation text, not behaviour. |
| 3cf5d03c | (1) Mass counts every way of every point a body lights, not only those off it. | **Reading choice backed by the text** ("how often per tick we would emit a ray", G/S.2 transparency), but it changes what /S.v weighs and G.ray says nothing of mass. |
| | (2) The hold leaves out the body's own /S.1 recoil (`was_p`). | **Reading choice** of the hold, which is in no .ray: answers 12-23 "the push it met" / "The vacuum it meets". |
| | (3) Fractional mass in ν, and one bound HELD_MOST (ν ≤ 698) on both levels. | Implementation: precision and a bound in no rule (the comment says so). |
| | (4) No 32-bit wrap of ν·h on the card. | **Bug fix** (implementation). |
| | (5) G.ray header "these are the rules". | Text; reworded here (hole 6). |
| 8416275b (round-7 fixer, landed after my start) | The hold reads `weighs` (what a body sends), not hand mass; nothing held below round-off (UNIT·`pushg`); `pace` on FINE; a0 in the space's D. | Reading choices of the hold (the hold is in no .ray), plus a bug fix (FINE outrunning light). Not reviewed in depth. |

None of these changed a word of G.ray's rules. The ones marked reading choice are exactly what answers §7 ("G's rule changes are proposed with exact .ray wording first") would want worded. The /S.v proposal covers those up to 3cf5d03c.

**Physics repo branch:** not edited (main checkouts are off limits). Its AGENTS.md should note that the editor's G.ray supersedes implementation/physics.ray/theories/G/G.ray. That is a one-line change for the user.

## Hole 4: the electron numbers. SCRIPT WRITTEN. The article's claims don't reproduce.

The script is fixer9/s/electron.ts. A version with relative imports for the editor is fixer9/prop/gen-electron.ts, to commit as gen/electron.ts if the user wants it.
- Setup: the hydrogen.electron preset (XOR+XOR, carried 'goes along', cube 21 closed, nucleus r < 1.5 at b .5 (+,+) held, a free one-point body at b .5 from 5,0,0).
- 8 seeds × 1500 ticks (the article's "8 runs of 1500 ticks"), measured over ticks 101–1500.
- The measure is the share of ticks within R places of the centre, over the share of points off the nucleus within R. R is in places: an axis step is 1, a diagonal one √2. The ± is the standard error over seeds.

| electron (pol, charge) | R ≤ 2 | R ≤ 3 | R ≤ 4 | R ≤ 6 |
|---|---|---|---|---|
| (−, −) both differ, the preset's | 8.4 ± 3.9 | 2.36 ± 0.69 | 1.53 ± 0.34 | 1.09 ± 0.12 |
| (−, +) polarity differs | 6.1 ± 2.2 | 2.49 ± 0.86 | 1.66 ± 0.42 | 1.09 ± 0.15 |
| (+, −) charge differs | 5.8 ± 3.7 | 2.01 ± 0.80 | 1.29 ± 0.36 | 1.03 ± 0.12 |
| (+, +) alike | **10.6 ± 3.9** | **3.25 ± 0.71** | 2.01 ± 0.31 | 1.24 ± 0.05 |

- Single seeds range from 0× to 35× at R ≤ 2 (s/electron_*.log), so R ≤ 2 is noise.
- **Every case sticks, and the signs make no difference the runs resolve.** The alike case is the highest in every column, the reverse of the article.
- "5–7 times within 3 steps": no (2.0–3.3× within 3 places). "an alike one 0.7 times": no (3.25×). "differs in polarity or charge → 3.5–4.3× within two, alike less": no.
- This agrees with critic8 (4 seeds) and round 1 #2: a sign-blind stickiness.
- Proposed text is in prop/Physics-tsx.diff. Note that the user rejects the electron-as-body reading (memory electron-is-the-cloud), so the row may be better dropped. That is for the user.

## Hole 5: fact (1)'s beat. ARTICLE TEXT PROPOSED (the user's quoted fact kept as is)

Not re-run (critic8 s/beat.ts; dynamics.attractor in G.json says the same: only an all-lit start beats). prop/Physics-tsx.diff adds a muted [TODO] after fact (1):
- the beat is what an all-lit start does;
- from any other start the vacuum settles at ρ∞ = .198 with no swing, /1 and /2 each taking and making about a fifth a tick at once;
- what a source changes there is the count (screened within ℓ = 0.75, count.screened) and the heading (heading.kept).

It also changes "the pull is in the beat" after gravity.phase to say that the beat there is the two bodies' sending, not the vacuum's. answers §3 forbids asking for another mechanism; this asks for none.

## Hole 7: what stands on false theorems. THEOREM SIDE CLEAN. A cites check was added. Article text proposed.

- **No theorem uses a0.measured's number.** gravity.newton and rotation.curve read `law().a0cH` only as "is there an a0" (`a0 === undefined`). Every number they show is a0.empty's a0r (steps a tick²). So no theorem needs a caveat for it.
  - The consumers are Sky.ts (the films and SPARC, `l.a0cH` = .054) and the article. Sky.ts is session code and was not changed. The article now says .054 is a pick, after the round-7 fixer's text and in my proposal.
- **gen/site.ts:** every registry entry gets `restsOnFalse`, the theorems it stands on, however far down, that stand false. On the new G.json:
  - gravity.metric, gravity.deflection and gravity.horizon give ['gravity.equivalence'];
  - gravity.equivalence, a0.measured and rotation.curve stand false themselves.
  - The article's Eq/table can show it (that is the orbitmines.com side, not changed).
- **Article (proposal):**
  - The Hubble-tension row now says "Nothing yet: … the extra fades as 1/t (a0.measured), so the rules give no local H …".
  - The a0.measured paragraphs and the SPARC "0.11 at .054" were already rewritten in the live Physics.tsx by someone between my two reads, so my proposal no longer touches them.
  - The 'proved' strings are hand-written in the table. Rows like gravity.waves and dynamics.selfpush ('proved' though they report failures) are left for the user. My suggestion: derive the status from `standing`/`restsOnFalse`.

## Hole 8: em.cloud and the box. FIXED: measured in a box of 36, R in places, k fitted free, box dependence stated

**Source.** `shells` had R = round(|Δ|/step·√2) = |Δ| in places on EVEN24, while the line said "steps". It was fitted R 2–9 against walls at 10.

**Runs** (s/cloud2.ts, the theorem's own cloud(), 4 seeds; ℓ in places):

| | box 20 (theorem before) | box 28 | box 36 (R 2–9) | box 36 (R 2–12) |
|---|---|---|---|---|
| XOR rays, k = 1 | 8.61 (critic8) | 7.12 | 6.60 | 5.80 |
| XOR field, k = 1 | 10.66 (critic8) | 6.95 | 6.71 | 5.96 |
| XOR rays, k free | | k .46, ℓ 3.99 | k .28, ℓ 3.35 | k .38, ℓ 3.63 |
| XOR+XOR rays, k = 1 | 4.25 | 3.83 | 3.61 | 3.89 |
| XOR+XOR rays, k free | | k .95, ℓ 3.69 | k .82, ℓ 3.18 | k 1.25, ℓ 4.63 |

- The box lifts XOR's ℓ by 50–80% at 20.
- XOR+XOR's k = 1 range is stable to ~8% from 28 on.
- With k free the shape isn't pinned: k runs .3–.5 (XOR) and .8–1.35 (XOR+XOR) with the range and the level.

**Change (ElectroDynamics.ts).**
- The cloud is run in a box of 36 (walls at 18) and fitted from R 2 to a third of the box (12). A box of 20 is run beside it (`small`).
- R is in places, and the code says so. The line gives k and ℓ both fitted; beneath it, ℓ with k held at 1 and at 0, and each fit's residual.
- `says` states that the range is not one number, and gives the box-20 values. The field's k-free fit is in the work.
- New G.md: k_XOR .38, ℓ 3.63; k_XOR+XOR 1.2, ℓ 4.63 (places, rays, box 36). k = 1 gives 5.8 and 3.89; box 20 gives 10.5 and 3.76. The levels agree within 6.8% and 8% (R 2–8). It stands as before.
- Article proposal: the em.cloud row and the ℓ paragraph now carry these numbers and the dependence on form and box.

## Hole 9: minors

- **Physics.tsx header comment:** proposal. Magnetism doesn't come out (the force is even in each charge). `tests/nopolarity` doesn't exist, so the sentence is replaced with what is true: G has no polarity, and XOR and XOR+XOR are G's rules with signs on every ray.
- **em.steer 98 → 97%** on the rays (the theorem says 97 on both): proposal.
- **Pictures.ts `sends` doc:** not touched (it is the round-7 fixer's file); it is dead code.
- **The rays' ±64 / ±26000 clamps in `holding`:** not changed, since that is the other fixer's region of Kernel.ts. The field has none, so "the same on both levels" holds only under them.

## Tests and regeneration

- On 8416275b + fixes9.diff: `npx tsc --noEmit` is clean. test/world + field + derivation give **43 tests, 40 pass, 0 fail, 3 skipped**: main's 39 + 2, plus my push test (pass) and the equivalence acceptance test (skipped).
- derivations/G.json and G.md were regenerated with `node gen/derive.ts G` on 8416275b + my changes (3959 s, under load).
  - G.json: the field's numbers move by ~1e-6 relative (the push accumulator), em.cloud's runs are new (`box`, `small`), and nothing else changed.
  - G.md: gravity.equivalence (does not stand), gravity.metric's caveat, em.cloud.
  - The final em.cloud sentence was re-rendered from that G.json with written() (s/md.ts).
- `git apply --check fixes9.diff` passes on editor main 321fd51a (HEAD at the end; it only adds gen/orbitals/measure.mjs).
- test/gpu.ts was not run (CPU only).

## Files

- fixer9/fixes9.diff: Field.ts (push accumulator), Swarm.ts (pushl reset/upload), Derivation.ts (equivalence, metric), ElectroDynamics.ts (em.cloud), gen/site.ts (restsOnFalse), G.ray (header), field.test.ts (2 tests), derivations/G.json and G.md.
- fixer9/prop/G-ray-Sv-wording.diff: /S.v's comment, for the user.
- fixer9/prop/Physics-tsx.diff: the article (holes 2, 4, 5, 7, 8, 9). It applies to the live Physics.tsx as it was at the end of my run.
- fixer9/prop/gen-electron.ts: the electron script, for the editor's gen/.
- fixer9/prop/field-push-edit.py and field-push-on-fixer8.diff: the accumulator as string edits, for re-merging.

## Processes

All of mine have finished (derive, cloud, electron, f32, tests). The other derive runs on the machine (critic9's) and the Chrome renderers are not mine. Remove the worktree with `git -C /home/fadi/Desktop/orbitmines/physics.orbitmines.com worktree remove --force /tmp/claude-1000/s/682900924797/scratchpad/fixer9-wt`.
