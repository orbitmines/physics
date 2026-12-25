# Fixer, round 6 (2026-12-25)

**Where the work is**
- Worktree: /tmp/claude-1000/s/682900924797/scratchpad/fixer7-wt2. It is detached at editor main 0e7395ee, which already has round 5's diff. Nothing is committed, and node_modules is symlinked.
- The code diff: /tmp/claude-1000/s/682900924797/scratchpad/fixer7/fixes7.diff. `git apply --check` passes on 0e7395ee. It touches:
  - Kernel.ts, Field.ts, World.ts;
  - the G.ray header comment;
  - test/field.test.ts (2 new tests);
  - test/gpu.ts (1 new case).
- Proposals, not applied:
  - /tmp/claude-1000/s/682900924797/scratchpad/fixer7/prop/xor-emission-i.diff
  - /tmp/claude-1000/s/682900924797/scratchpad/fixer7/prop/xor-emission-ii.diff
- Scripts and logs: /tmp/claude-1000/s/682900924797/scratchpad/fixer7/s/. Each `x.ts` writes `x.log` or `x_*.log`. Run them with `WT=<editor app dir>` (the default path was the first worktree, since removed). "before" means the critic's worktree (91fe9ab7). CPU only.

**Tests.**
- `npx tsc --noEmit` is clean.
- test/world, field and derivation: **41 tests, 39 pass, 0 fail, 2 skipped**. The 2 skipped are round 5's contact tests, which are the user's choice.
- My 2 new field tests take 55 s together.
- **G.json and G.md were not regenerated.** Every derivation run uses single-point bodies (`r² < .5`). For one point, every way leads off the body, so its mass is unchanged. The ν changes are only reached by `new Field(w)` runs whose body is held and whose push nothing reads. So no theorem number moves.
- Not run: presets.*, films, looks. I stopped my own run of them after 8 minutes (they are heavy).

| hole | verdict |
|---|---|
| 1 a body's mass and size | **partly fixed** (implementation bug): mass counts every way a body lights. Outflux per unit of mass is now size-free to 1.3%. The pull per unit of mass is within −21% to +30% of a point's (it was +68% to +306%). Passive mass fails for a separate reason (below) |
| 2(a) the hold takes in recoil | **fixed**: the rays leave /S.1's recoil out of the hold, as the field does |
| 2(b) the 10.56 cap | **fixed**: no rule has it. It was the 32-bit guard on `root`. Now both levels stop at the same far bound, ν ≤ 698 |
| 2(c) ν's mass rounded and floored | **fixed**: fractional mass with no floor on both levels. A b .02 body now falls as a b .05 one does (1.02, was 1.46) |
| GPU overflow (Kernel.ts:795) | **fixed**: every product is guarded below 2³¹, including ν·h |
| 3 XOR emission overwrites | **not under the current rules**: the text is an assignment, and the code does what it says. Two rule changes are written for the user's choice |
| minors | G.ray header updated. test/gpu.ts has an EVEN24 / 300-tick / ν-on / mass-9000 case (not run: CPU only). measure.mjs checked: it reproduces R_00.json |

---

## Hole 1: what a body of many points weighs. PARTLY FIXED

**Sources.**
- Mass: "is simply how many of these rays we're able to emit from a source ... how often per tick we would emit a ray" (answers §2, the Physics page).
- G/S.2: "a source is totally transparent, and its inner body works the exact same as the vacuum" (answers §2).
- The old G.ray /S.1: "a source is transparent: what arrives passes through it".
- The editor's G.ray /S.1 lights every `Boundary{emits & …}`, and `emits` is "a source here lights this way now", the same chance for every point of the body.
- The "only ways that lead off the body" rule is in no source. It came in with 18f14870 as an implementation choice.

**The three readings.**
- (a) Mass counts every way the body lights. This is what "rays emitted a tick" says once /S.1 lights the inward ways. **It survives.**
- (b) A body does not light the ways into itself. That is a rule change: /S.1's pattern has no such condition, and a body's brightness is set per way and is the same at every point.
- (c) A body absorbs its internal rays. This contradicts transparency (G/S.2). Source.ray's `absorbs: boolean = true` is never read.

**Fix (World.ts).** Mass is the sum over every way of every point. The comment quotes the sources.

**Before and after** (field, sent, EVEN24 wrapped):

| measure | 1 point | 19 points | 81 points |
|---|---|---|---|
| /S.1 rays lit a tick ÷ mass (s/internal.ts) | .98 (rounding) | 1.91 → **1.00** | 3.11 → **1.00** |
| outflux at R 8–10 per mass, b .02 a way (s/shellmass.ts, box 24) | .0611 | .1176 → **.0619** | .1903 → **.0611** |
| critic Run 3, pull per mass relative to a point at the same mass (old) or brightness (new) | 1 | 1.68 → .88 | 2.35 → .76 |
| pull per unit of mass, A of equal mass under (a), relative to a point (s/active.ts, box 20) | M 4.8: 1.206e-6 | .92 | 1.30 |
| | M 9.6: 1.404e-6 | .79 | .94 |

- So gravity.equivalence's own measure (Φ₀ per unit of what is sent) is now size-free to 1.3% at a fixed brightness a way. New test: "a body of many points weighs what it sends" (4% band).
- What is left in the pull is the known nonlinearity in brightness a way. A point's pull per unit of mass rises 16% from b .2 to .4. A ball of equal mass sends at a fraction of a point's brightness a way. The near field adds to that: the 81-ball's surface is 2.5 steps closer to B.
- The outflux at b .005 a way is .0512, against .061 at .02 and .064 at .08: the same dependence on brightness a way, not on size.

**Not fixed: passive mass** (s/active.ts passive). A point A at b .3 pulls a body B whose mass under (a) is .96 (force on B, A on minus A dark):
- a point: −9.1e-6;
- 19 points: −2.1e-6;
- 81 points: **+1.6e-5, pushed away.**

The part that does not depend on B's brightness is the push on a dark body (answers 12-19: "a dark point next to a bright ball is pushed away"). It is +2.4e-7 on a point, +3.8e-6 on 19 points and +2.1e-5 on 81: it grows with the body's surface facing A. A body's force comes from the folds on its boundary edges (/S.v "pushed toward what would swallow its points"), and the dark part does not scale with any mass. So no definition of mass makes passive equal inertial for extended dim bodies. Reading (a) makes the passive ratio worse (.23 against .45 under the old mass), and this was checked.
- **Rule choice, not applied:** a body's push comes only through what it sends, for example /S.v weighting each boundary edge's fold by the body's brightness on that way. Without such a rule, WEP holds only for dim single points (fixes 1).

**Effect elsewhere.** The mass of every extended body roughly doubles to quadruples: the presets' `r < 2.6` magnets, the cross bodies, and the nucleus if it is more than one point. Their films move more slowly. They have not been re-rendered.

## Hole 2: the S hold on the two levels. FIXED (a, b, c, overflow)

**Source.**
- answers 12-23: "Through what does a body's being pushed come back as more push? — The vacuum it meets". The body's own rays were ruled out as "(a) ... not universal: out".
- Field.ts `_pushed`: "takes in the push it met". So the hold is what the body meets, not its own recoil.

**(a) Recoil.** In the lowering of `s.momentum = s.momentum ± x.ray.along` (Kernel.ts), `was_p` now moves with `momentum`. The hold's kick then leaves the send out. It is a `+=`, so it stays order-free and atomic on the card. World.ts already did this for what a body is laid with.
- s/holdnoise.ts: lone held body, box 16, mean |h| over ticks 400–800. The field is unchanged (3e-11 to 8e-10).

| brightness | rays before | rays after |
|---|---|---|
| 0 (dark) | 1.33e-2 | 1.33e-2 (fold noise) |
| .05 | 5.18e-2 | **1.93e-2** |
| .5 | 2.02e-1 | **2.67e-2** |

- New test: "the S hold holds what a body meets, not what it is pushed back by for what it sends".

**(b) Cap.** `min(500000, …)` is in no rule. It kept `4096·(1024 + r)` under 2³¹ for `root`.
- Now ν = root(4096(1024 + r)) − 2048 for r < 523000, and 64·root(1024 + r) − 2048 above that.
- r stops at HELD_MOST = 2e9, which is a0·m/g ≤ 488281, or ν ≤ 698.
- The field is given the same bound, `min(HELD_MOST/4096, a0·m/g)`, so the two levels agree everywhere. Every pull in a box (≥ 1e-7 against a0 ≈ .016) is well under it.

**(c) Mass in ν.**
- Rays: `max(1, ⌊m⌉)` → r = 4096·a0·mass/(256·g), fractional, in guarded pieces.
- Field: `max(1, m)` → `m`.
- The source is Kernel.ts `move`, which reads a speed off the unfloored fractional mass, so g_N = h/m must use that m. A dark body (m 0) now gets ν = 0, the formula's own limit.
- Free fall with ν on (s/wep.ts; field, box 16; A a point b .3, B a point at dx 6, held; fall over ticks 600–900, A on minus A dark, divided by B's mass):

| b of B | before | after |
|---|---|---|
| .02 (m .48) | −8.82e-4 | **−6.14e-4** |
| .05 (m 1.2) | −6.02e-4 | −6.02e-4 |
| .5 (m 12) | −3.63e-4 | −3.63e-4 |

- So .02 against .05 goes from 1.46 to **1.02**.
- The .5 body still falls at .60 of the dim one. That is the brightness-dependent a0 the round-5 fixer handles (the vacuum read round a bright body, `wdark` there) together with the passive nonlinearity. It is not the mass in ν: m is already whole and above 1 there. My change removes only the m < 1 and rounding cause, which is separate from theirs.
- **Rays** (same script): the falls are fold noise. The gains are ±.03 to .09 a tick against the field's 3e-4 to 4e-3, before and after. So WEP can't be read on the rays at one seed and 300 ticks (memory holding-on-the-lattice).

**GPU overflow.**
- r is built so that every product stays under 2³¹.
- `quotient(nu·h, 4096)` would also wrap now that ν can pass 10.56. It is split into whole and fraction parts, which round the same way, since ν ≥ 0.

## Hole 3: XOR's emission overwrites a lit way's polarity. NOT UNDER THE CURRENT RULES

**Source.**
- XOR.ray /S.1: `out.activate` then `out.polarity = s.choose("polarity")(x.ray.exit)`. The text is an assignment, and the lowering, a put that is clamped, does exactly that.
- Adding signs is landing's (`settle`, after `hand`). Emission does not hand a ray on.
- So the sources pick (iii), which is what runs. There is no bug, and the field follows the same table (em.pass).

**The three readings** (s/xorvar.ts; 200 worlds, a b 1 point at +1, 12 of 24 ways pre-lit, one /S.1 pass; +1 sent on every way would add 4800):

| reading | pre-lit at −1: rays, Σ polarity | pre-lit at +1: rays, Σ polarity |
|---|---|---|
| (iii) overwrite (as written) | +2400, **+7200** (2400 made from nothing) | +2400, +2400 |
| (i) adds as landing (opposites go, alike stay one) | 0, **+4800** (conserved) | +2400, +2400 (alike: one lost, as holds-one landing loses one) |
| (ii) not onto a lit way | +2400, +2400 (no send, no recoil there) | +2400, +2400 |

**User's choice (rule change, not applied).** prop/xor-emission-i.diff and -ii.diff change XOR.ray and XOR+XOR.ray. In (i) charges add on an alike way, as landing has them.
- Both load and run on the rays and on the field (s/xorparse.ts).
- em.pass would have to be rerun.
- Only (i) keeps polarity when an opposite ray is met.
- (ii) keeps it by not sending.

## Minors

- **G.ray header** (editor code): it now says these are the rules, and that the physics repo's G.ray, where they began, is gone from its main.
- **test/gpu.ts**: a new case: G, EVEN24 16³, 300 ticks (past HOLD), a held r < 1.6 body, and a moving point of mass 9000 with ν on. It checks the world hash plus momentum, hold_p and owed_p bit for bit. Not run (CPU only). The field's f32/f64 split over long runs is still unchecked.
- **gen/orbitals/measure.mjs** (fixer2/prop/measure-mjs.diff):
  - It still applies to editor main.
  - Fixer 2's CPU cross-check finished: /tmp/claude-1000/s/682900924797/scratchpad/fixer2/measure/R_00_cpu.json, 6495 s.
  - Against the committed gen/orbitals/R_00.json, ticks 41–55: the same bins (NB 100, RM 10) and space (48 ways, fine 2, N 41). The largest difference is 1.2e-8 absolute, and 1.6e-5 relative at the weakest tick: f32 on the card against f64 on the CPU (s/cmpR.mjs).
  - So it is the script that made those files. The user decides whether to commit it. It ran on an editor older than 91fe9ab7, whose steering tie-split changes XOR+XOR, so the files are not the current rules'.

## Processes

Nothing of mine is running. The first worktree (fixer7-wt) is removed. The current worktree is fixer7-wt2; remove it with `git worktree remove --force /tmp/claude-1000/s/682900924797/scratchpad/fixer7-wt2`.
