# Fixer, round 5 (2026-12-25)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/fixer6-wt. It is detached at editor main **91fe9ab7**, which is the other fixer's em.pass commit; main moved while I worked. It holds fixes6.diff applied. Nothing is committed, and node_modules is symlinked.

- Code diff: /tmp/claude-1000/s/682900924797/scratchpad/fixer6/fixes6.diff. `git apply --check` passes on 91fe9ab7. It has 18 files.
- Proposals (not applied): /tmp/claude-1000/s/682900924797/scratchpad/fixer6/prop/
  - spare-not-stepped.diff: hole 6's literal reading. It applies to main alone, but conflicts with fixes6.diff's comment at Kernel.ts:208.
  - article-todo.diff: Physics.tsx, [TODO] lines only. It applies to the user's working copy.
  - article-non-todo.diff: lines 528 and 540, which are not [TODO] lines. It goes on top of article-todo.diff.
  - session-a0-comments.diff: Galaxies.ts:23 and Discs.ts:22.
- Scripts and logs: /tmp/claude-1000/s/682900924797/scratchpad/fixer6/s/. Everything ran on the CPU, on the field `new Field(w, true)` unless stated. Boxes are wrapped.

| hole | verdict |
|---|---|
| 6 `spare` | **not under the current rules.** The sources contradict each other. Both readings were run, and the code keeps the coin. The literal reading is a proposal |
| 8 clock | **fixed** (theorem text). The body stands exactly √(1 − β²); what it sends falls short of that by its own rays ahead |
| 3 two c | **c is one speed in the continuous model, on the field.** I fixed a bug where bodies went at most c̄/fine there. On EVEN24 c is two speeds: that is the lattice, not the rules |
| 1, 2 a0/cH, t^(1/3) | **fixed** (derivation correction). a0.empty now gives a0 in steps a tick² and a0/c̄H(t) = (1 − χ)(1 + g₊t). The decelerating world is stated. a0.measured now **stands false** |
| 5 a0 by brightness | **verified; the rules imply it** under the adopted reading. Not fixed |
| 4, 9 honesty | **diffs written / fixed.** Article and session text are proposals. Theorem text that was stale (attractor, wind, selfpush, clock) is fixed |
| 7 contact | **the user's choice.** Two acceptance tests were added, skipped (CONTACT=1 runs them as todo) |

---

## Hole 6: `spare = !stepped`. NOT UNDER THE CURRENT RULES (the sources conflict)

**Source quotes.**
- Source.ray:21: `spare (): boolean => !this.stepped`, and `β | stepped`: "the one action a tick: has this body already spent it getting somewhere - beta".
- Source.ray, MOVE OR STAND: "(standing)^2 + beta^2 = A … stands m √A / √(m² + p²) of a tick". Also `standing (u) => mass·√A/√(m² + p²)`.
- Editor G.ray /S.1: "a body sends on what it stands of its step … what of that goes along with it is not left for standing".
- answers §5: "Whenever one moves, one cannot emit (at least in the direction of movement) … S.v should by the tradeoff of moving vs stopping give GR".
- Old Theory.ray:205 resets `stepped = false` at the start of every tick. /S.1 runs before /S.v.
- The old prover read it two ways. Inferences.ray:1258 and 1339 have "emits on 1 − β of its ticks". Prove.ray:1863 has "going and standing … at right angles … √((1 − β)(1 + β))".

**Readings, permuted and run.** Script: s/clock.ts. Logs: before-clock.log and after-exclusive-clock.log. β is .447, .707 and .894.

| reading | sends, field | sends, rays | other effects | fails |
|---|---|---|---|---|
| (a) literal sequential: `stepped` is reset each tick and read before /S.v | 1 always | 1 | no inertia, no clock | MOVE OR STAND, §5, GR |
| (b) send only if it did not step (stepped the tick before, as /S.1 comes first) | **.600 / .300 / .200** | .595 / .300 / .207 | after a step 0.00 rays, after standing 11.7–12.5. Along an axis it sends on 1 − β of its ticks. The share depends on direction: stepping is 0.36 a tick on a face diagonal against 0.45 on an axis at β .447 | MOVE OR STAND; gravity.clock (√(1 − β²) needs .894 / .707 / .447); isotropy |
| (c) a coin at Source.standing, as the code has it | .880 / .686 / .428 | .882 / .666 / .433 | sending after a step and after standing are alike (10.5 against 10.5) | spare as an event-by-event `!stepped` |

- In (b) the field's mean agrees with the rays. So the implementation is right, but the clock becomes 1 − (steps a tick), not √(1 − β²).
- No single reading meets every source. (b) is the literal Source.spare. (c) is Source.standing, the editor's /S.1 wording and GR.
  - Taking a step on a share of ticks equal to 1 − √(1 − β²) would satisfy both, but it would give a speed of 1 − √(1 − β²), which contradicts Source.velocity.
  - So the conflict is in Source.ray itself. Under the user's rule this is "more than one half-works": the user decides.
- **Held bodies are not a third semantics.** stand = 1024 for a blocked body is (c) at β = 0, since it goes nowhere. I reworded the Kernel.ts comments at lines 208 and 948 to say this. That is the only change in fixes6.diff for this hole.
- **Choice for the user (not applied):**
  - (i) keep (c) and reword Source.spare to a coin at `standing`;
  - (ii) adopt (b) with prop/spare-not-stepped.diff. dτ/dt is then 1 − β along an axis and depends on direction, so gravity.clock, metric and fall would all have to be redone.
- selfpush and dynamics.clock under (b) were not rerun, because (b) was not adopted.

## Hole 8: gravity.clock. FIXED (theorem text and a new measured line)

- `sends()` now also returns what the body stands (`stood`). It is **.8936 / .7070 / .4463** against √(1 − β²) = .8944 / .7071 / .4472. That is exact to a 1024th.
- What it sends is .880 / .686 / .428, which is −1.6 / −3.0 / −4.3%.
- s/clockgap.ts shows the shortfall depends on direction:
  - axis: −1.6 / −3.0 / −4.4%;
  - face diagonal: −0.7 / −0.6 / −0.7%;
  - body diagonal: −1.1 / −0.9 / −0.6%.
  - So it is the body walking into its own rays ahead (/S.1 lights only a dark way), not the clock.
- The theorem now says that the clock is √(1 − β²) of what it stands, and that what it sends falls short by that much (G.md gravity.clock, steps 4–5 and 7). It still stands, with the 5% tolerance.
- Not fixed: held clocks see no redshift (stand = 1024, and rays carry no phase), as round 3 found. gravity.metric's redshift step still has no counterpart in the code.

## Hole 3: two light speeds. c IS ONE SPEED IN THE CONTINUOUS MODEL (on the field); the code bug for bodies there is FIXED

**The rules' words.**
- G.ray /c: "straight on, onto the same way of the point across": one way a tick, whatever its length.
- Source.velocity: β in c̄. Derivation: "every ray goes a step a tick".
- In the space the editor has without a lattice (`geometry: 'ways'`: directions spread evenly, `fine` places to a step, a step that ends between places spread over them), every way is a unit direction.

**Measured** (s/cways.ts and s/cways.log; one ray a way, /c only, 24 ways):

| space | light, slowest–fastest way (steps a tick) |
|---|---|
| EVEN24, rays and field | .707 – 1.000 (axis against face diagonal, in units of √2 places) |
| ways 24, fine 1 / 2 / 4, rays (nearest place) | 1.00–1.41 / .87–1.22 / .83–1.12: spread 36 / 32 / 29%, shrinking with fine |
| **ways 24, fine 2 and 4, field** | **1.0000 – 1.0000 on all 24 ways** |

- So in the continuous model light has one speed, exactly, on the field.
- The rays' spread is the rounding to the nearest place, and it goes to 0 as fine grows.

**Bug found and fixed.** Bodies advanced β *places* a tick, but light goes `fine` places a tick (s/bodyspeed.ts). Along x, ways fine 2:

| β | before (bodyspeed.log) | after (bodyspeed2-after.log) |
|---|---|---|
| .707 | .367 | **.711** |
| .894 | .450 | **.918** |
| .992 | .500 | **1.002** |

Along xy it is .707 / .914 / 1.03, and along xyz .68 / .87 / .96. This is the rounding of 2-place ways.

- Fix: a `FINE` constant (places to a step) goes to every backend (World, Field, Device/WebGPU, and the C, JS, Java, Python and Rust headers). The move kernel adds `p·1024·FINE/size`.
- On every lattice FINE = 1, so nothing changes there. EVEN24 results are bit-identical, and every language still gives the same world.
- The GPU path was not run (CPU only).

**On EVEN24 there is no reading with one c.** The rule moves a ray one way a tick, and the ways have lengths 1 and √2. Bodies top out at 1 place a tick in every direction.
- That is the lattice disagreeing with the rule, not a rule question.
- Minimal changes, as a choice for the user: count c only in the continuous space (the user's rule already says so); or "a ray on a way of length ℓ goes on with chance 1/ℓ a tick", which is a rule change.

## Holes 1 and 2: a0/c̄H and the t^(1/3) world. FIXED (a derivation correction); a0.measured now stands false

**a0.empty** (G.md):
- Line: **a₀ = (1 − χ)·g₊/D·c̄ = 0.01558 steps a tick²**. This is what the S hold reads (critic: 1.5575e-2).
- Beneath it: a₀/c̄H(t) = (1 − χ)(1 + g₊t) = 0.062·(1 + 0.754 t).
- Steps:
  - V(t) = V₀(1 + g₊t) and H(t) = g₊/(D(1 + g₊t)).
  - Measured in the vacuum run: after 36 ticks a point holds 31.07, so the fractional H is .008085 a tick against .2512 per point.
  - a₀/c̄H at t = 0 / 2 / 10 / 400 is .062 / .155 / .529 / 18.8.
  - "L ∝ t^{1/D}, q → D − 1 = 2, t₀ = 1/(DH₀) … q₀ ≈ −0.55 is measured … a world that keeps one H would need a point to create once for each point it stands for, which G/2 does not do."
- "A tick has no length the rules give, so neither has a₀/c̄H₀." There is no SI line.
- It still stands: everything it says is what the rules give.
- The old text "before folds take any back" is gone.

**a0.measured** now **stands: false**, with the note "not derived: H/H_empty = 1/√Ω_Λ is read per point …".
- The ratio of fractional rates, r(1 + g₊t)/(1 + r g₊t) with r = 1.208, is 1.208 / 1.074 / 1.021 / 1.002 / 1.001 at t = 0 / 2 / 10 / 100 / 400.
- The per-point table (0.49 rays a point, a₀/a₀,empty = 1.058) is kept as data.
- The SI line (3.69e-11 m/s²) is removed.

**gravity.newton and rotation.curve** now give a₀ = 0.01558 steps a tick² from a0.empty, instead of ".0543 c̄H₀ from a0.measured". The step says the rules give no tick length to take it to m/s².

**test/derivation.test.ts**: a theorem may now stand false only if it carries a "not derived: …" note.

**Not changed, and for the user:** `law().a0cH` (.0543) is still what Sky.ts multiplies by c·H0 for the films and SPARC. That SI link is a pick, not the rules'. The session diff and the article diff say so.

## Hole 5: a0 depends on the body's brightness. VERIFIED; THE RULES IMPLY IT (under the adopted reading)

s/locala0.ts reproduces the critic's numbers to every digit:

| body brightness | a0 / a0 next to a dark body |
|---|---|
| .1 | .9923 |
| .25 | .9667 |
| .5 | .8891 |
| 1 | .6646 |
| a dim body with a bright neighbour 3 steps off | 1.003 |

- Field.ts `_pushed` reads wdark·fresh/3 at the points next to the body. The body's own rays block creation there. A local rule cannot tell whose rays they are, and the user's "no ray owners" (answers §1) forbids telling.
- So under the reading "a0 read off the vacuum it meets", which answers 12-23 adopted, the dependence is the rules'. In the root regime a b = 1 body falls √.665 = .815 as fast as a dim one.
- **Answers 12-23 rejected option (a) for exactly this reason** ("k follows the pulled body's brightness … not universal: out"). The adopted reading has the same flaw, only weaker.
- The films and SPARC use one constant a0, so they do not show it.
- Two ways out:
  - the user re-picks the reading;
  - a WEP test with ν on, two brightnesses at equal pull (not written: it needs the pick first).

## Holes 4 and 9: honesty

**Theorem text, fixed in fixes6.diff** (computed in the code, not typed in):
- **dynamics.attractor**: "the rays end between 0.1984 and 0.1996, up to 3σ apart from start to start by their own errors of 3 seeds, so whether they forget their start entirely is not resolved". The step now says the field falls into the fixed point from every start, and that the rays come within a few thousandths of it.
- **dynamics.wind**: "on the field it is lit more than one at rest …, which the rays cannot tell from their noise (.1997 ± .0004 against .1999 ± .0005, …)".
- **dynamics.selfpush**: "the same way, but 4.2 times as much on the rays (4σ apart)".
- **gravity.clock**: see hole 8.

**Article** (prop/article-todo.diff, [TODO] lines only):
- a0 "before folds take any of it back" becomes "nothing takes that room back … steps a tick²".
- The matter paragraph now says the fractional growth fades as 1/t, and that a₀/c̄H rises with the age in ticks.
- The Ω_Λ note becomes an open item: a₀ ≈ cH₀ is not derived; q = +2; a third of 1/H₀; ".054 is a pick".
- SPARC: "Nothing is fitted but a₀ … 0.11 at .054, every speed about 14% low (Tully–Fisher 0.56 dex off); 0.088–0.092 anywhere in .136–.2: this tests the form of the law, not where a₀ comes from". These numbers are the critic's s/sparc.ts and btfr.ts; I did not rerun them.

**prop/article-non-todo.diff:**
- line 528: "53σ … 4.4 times" becomes "66σ … 4.2 times …, 4σ apart" (from the regenerated G.json);
- line 540: Hubble tension, "the extra fades as 1/t".

**prop/session-a0-comments.diff:**
- Galaxies.ts:23: ".165 c H0" becomes "(1 − χ)g₊/3 steps a tick²; the SI link a0cH·cH0 (.0543) is not derived".
- Discs.ts:22: the "net growth" comment becomes "(1 − χ) times the room made, g₊".

**Not rerun:** the Milky Way and Andromeda films at .054.

## Hole 7: contact. THE USER'S CHOICE; acceptance tests are ready

Two tests are added to test/field.test.ts. They are skipped by default; `CONTACT=1` runs them as `todo`.
1. "a body resting on another does not charge up, and does not shoot off when the other is taken away":
   - |p| at t = 400 must be at most 1.05 × its value at t = 100, plus 2, with ν off and on;
   - after B is taken away, A may go at most 1 step in 20 ticks.
   - Now: it fails (ν off: 7 → 30).
2. "a dilute gas of bodies does not jam": fewer than 50% of body-ticks held up over ticks 200–300, on the rays and on the field. Now: it fails (rays 94%).

## Test status

On 91fe9ab7 with fixes6.diff:
- `npx tsc --noEmit` is clean.
- test/derivation: **5 of 5 pass**. em.pass stands on 91fe9ab7, after the other fixer's fix.
- test/world and test/field: **32 pass, 0 fail, 2 skipped** (the contact tests). Every language gives the same world: js, ts, py, c, cpp, rs.
- On 3556e817 (before the rebase), derivation failed only on em.pass, which was already failing on main.

**G.json.** I ran the full `npm run derive` on 3556e817 (1259 s). Every number came out identical except the three new fields (`vacuum.held`, `vacuum.age`, `sent[].stood`) and the timestamp.
- For 91fe9ab7 I added those three fields to main's own G.json, which carries the other fixer's EM numbers.
- G.md was rewritten from that file with `theorems()` (s/rewrite-md.ts).
- A full derive on main + diff was not rerun.
- The full suite (presets and films) was not run.

## Processes

- Mine: npm run derive (PID 491668), the test runs (PID 492101 and foreground ones), and the background scripts. All have exited.
- Nothing else was stopped.
- The worktree holds the applied diff. Remove it with `git worktree remove --force /tmp/claude-1000/s/682900924797/scratchpad/fixer6-wt`.
