# Fixer, round 7 (2026-12-25), with round 8 #1 (the hold and the third law)

**Where the work is**
- Worktree: /tmp/claude-1000/s/682900924797/scratchpad/fixer8-wt, detached at editor main 3cf5d03c, nothing committed, node_modules symlinked. A clean HEAD copy for "before" runs: /tmp/claude-1000/s/682900924797/scratchpad/fixer8-head.
- Code diff: /tmp/claude-1000/s/682900924797/scratchpad/fixer8/fixes8.diff (against HEAD; Kernel.ts, Field.ts, World.ts, Derivation.ts, session/Pictures.ts, derivations/G.json and G.md). Pictures.ts is a 3-hunk diff against HEAD, so it does not touch the other agent's uncommitted hunks.
- Proposal, not applied: /tmp/claude-1000/s/682900924797/scratchpad/fixer8/prop/physics-tsx-films.diff (orbitmines.com Physics.tsx, against its current working file; `patch --dry-run` passes).
- Scripts and logs: /tmp/claude-1000/s/682900924797/scratchpad/fixer8/s/ (`WT=<app dir>` picks the tree; default is the fixer worktree). CPU only.

**Tests** (worktree): `npx tsc --noEmit` clean. test/world + field: 36 tests, 34 pass, 2 skipped (the contact tests, user's choice), 0 fail; derivation: 5/5. Total **39 pass, 2 skip**, as on main.

| hole | verdict |
|---|---|
| 1 ν multiplies every push | **partly fixed**. Two implementation bugs fixed: f32 round-off was boosted into a force, and a picture's hand mass went into ν. Drag/self-push being held is what the sources say S holds; separating it from the pull needs a rule (user's choice) |
| 1b (round 8 #1) third law | **not under the current rules**: every reading the sources allow reads ν per body. User's choice |
| 4 FINE outruns light | **fixed** (reading as the caller specified; see the caveat): along its way a body goes no farther a tick than a ray on that way. Lattices bit-identical |
| 5 no orbit | **none found**; rotation.curve now stands false ("not derived:"), gravity.newton carries "not run" notes |
| 3 preset hygiene | hand mass out of ν (in the code, for every picture); launch momenta rounded symmetrically |
| 6 a0.empty's 1/D | relabelled a reading; the hold uses the space's D on both levels |
| 7 generated/ stale | needs `npm run gen` (not run). It is now staler: the `weighs` list and the `pace` step are new |
| 2 films | list below; proposal diff marks them in the article |

---

## Hole 1: the ν hold multiplies every push. PARTLY FIXED

**Sources.**
- answers 12-23: "Through what does a body's being pushed come back as more push? — **The vacuum it meets**". Also: "The way S interacts is fully open to interpretation with what works", as long as "the vacuum's side stays G".
- answers 12-23 (dcc49c15): "Each tick the body keeps half of what it held and **takes in the push it met** ... nu = 1/2 + sqrt(1/4 + **a0 m / held**)".
- Mass: "simply how many of these rays we're able to emit from a source" (answers §2). The rules have one mass. A hand `mass:` is a preset's way of slowing a body (Pictures.ts: "a body of a quarter of a ray a tick could not carry one").
- gravity.newton step 12: "held, with |h| = m̄ g_N", where m̄ is what is sent.
- Levels audit: no ray owners (own rays may act).

**What the hold took in, split three ways.**
1. **Round-off (implementation bug, fixed).** A body at rest in the even vacuum is pushed by nought. The field computes 1.66e-9 in f32 and 2e-18 in f64 (s/rest.ts with reals in f64: |h| 1.97e-18). So the "noise" is f32 rounding. Measured against the folds' gross push on the body, the round-off is 3e-10 to 9e-9 of it (s/gross.ts). Real pulls are 4e-7 (b .05 at 6) and 8e-6 (b .3 at 6) of it.
   - Fix (Field.ts): `_sinks` also keeps each point's gross |k|·|offset| (`pushg`). `_pushed` hands no ν where the held mean is below one f32 unit of round-off (2^-24) of the gross. That is ~7× above the noise and below every pull measured. gravity.pull's own Newton pull (4e-8 at R 25) is 2.4× above it.
   - The rays are whole numbers, so their fold noise is the rules' own and is untouched.
2. **The hand mass in ν (bug against the sources, fixed).** The rays' `holding` and the field's `_pushed` read m from `mass`, which a preset may override (MOVING = 4000). New fixed list `weighs` = what the body sends, in 1/MASS. World.ts fills it for every body and uses it for `mass` when none is given by hand, so it is bit-identical without a hand mass. Both levels read ν from `weighs`.
   - Not a new rule: it is the rules' only mass, and the one gravity.newton's |h| = m̄ g_N uses. With a hand mass, ν(ν+1) = a0 m_i/h was a0/g_N × m_i/m_g, so the transition sat at the wrong pull (critic: the film's law was neither Newton nor √(g_N a0)).
3. **Drag and self-push from moving through the vacuum: what the sources say S holds.** It is the vacuum the body meets.

**Readings permuted for 3** (none survives as a fix):

| reading of what S holds | removes drag? | survives the sources? |
|---|---|---|
| (a) only pushes from rays other bodies sent | yes | no: needs ray owners (levels audit: none) |
| (b) only the part steady over HOLD | no: drag is steady (the store is already that mean) | yes, it is what runs |
| (c) cap ν, or floor \|h\| beyond round-off | partly | no: a number in no rule |
| (d) the fold pushes as now (current) | no | yes |
| (e) the 12-23 store's fill C = A·F (rays arriving where creation is blocked) instead of fold pushes | unknown, likely no (a moving body meets more arrivals ahead) | yes, but not measured; a different reading of "what it meets" |

- The drag is round 2's (first law fails: the vacuum pushes a moving body). The hold only amplifies it.
- **Minimal rule change (user's choice):** round 2's motion-weighted fold, where /S.v weights each boundary fold by (1 − wβ·d̂), w ≈ .57. It removes self-push and drag, so the hold has nothing to boost. The alternative, holding only what other bodies' rays push, needs owners.

**Before / after** (s/coast.ts; field, EVEN24 box 16 wrapped, 300 ticks; dp/dt along x a tick; HEAD 3cf5d03c → worktree):

| body | hold off | hold on, before | hold on, after | boost after |
|---|---|---|---|---|
| b .04 point, p 1 (β .72), no hand mass | +6.66e-4 | +2.34e-3 | +2.34e-3 | 3.5× (self-push held: case 3) |
| b .01024, hand mass 4000, p 80 (β .02) | −7.6e-5 | −5.62e-2 (740×) | **−4.66e-4** | **6.1×** (drag held at the sent mass .246) |
| the same at rest | 1.3e-9 / 1.6e-9 across | 3.1e-7 / 3.9e-7 across | **1.3e-9 / 1.6e-9** | **1× (acceptance < 1e-6 met)** |

(The critic's 840× and 1e5× were on 0e7395ee. 3cf5d03c had already cut the at-rest case to 3e-7.)
- Acceptance "within 2× at β .02 and .7": **not met**. What is left is case 3, the user's choice.

### Round 8 #1: the third law under the hold. NOT UNDER THE CURRENT RULES

- My changes leave it as it was (no hand mass in third.ts). s/third.ts on the worktree, R 6, box 20, b .25 (m 6) against b .02 (m .48):
  - hold off: −0.411;
  - hold on: **+0.615** (6.00e-4 on A, −2.31e-4 on B). Same as the critic.
- **Readings permuted:**
  - (i) ν off the body's own mass and push (current, and as 12-23 says it: "a0 m / held"): the third law breaks as √(m_A/m_B).
  - (ii) ν off the push alone, without m (a force scale): s/third.ts with m := 1 gives (F_A+F_B)/max = **−0.254**. The two bodies' held pushes still differ, because the unheld pulls differ (round 3 #2: −0.41). It also breaks equivalence, since a body's held fall then depends on its mass. Out.
  - (iii) ν off the pulling body's field at the pulled body (QUMOND-like): the vacuum would have to carry ν. The 12-23 answer allows reading S freely only "as long as the vacuum's side stays G". It is also not local per pair without owners. Out under the sources.
- No reading reaches the < 0.05 acceptance even in principle while the unheld pull is 41% unbalanced (round 3 #2's momentum rule choice comes first).
- **User's choice:**
  - (a) a vacuum-side ν (a rule change to G's vacuum, which 12-23 rules out unless lifted);
  - (b) state that momentum is not kept under the hold. Done in the text: gravity.newton now carries a note, "not pulled alike once held: ... the pair gains .6 of the larger push a tick ... Newton's alike holds only for the pull as sent".

## Hole 4: FINE lets bodies outrun light on the rays. FIXED (with a caveat)

**Source.** Kernel.ts `move` / Source.velocity: "at β = 1 it would go as far a tick as a ray does". G/c: a ray goes one way a tick.

**Fix (Kernel.ts move).** On spaces finer than a step (FINE > 1), the body's advance a tick at β is β × `pace`. `pace` is the length of the way nearest its heading, capped at a step (ties take the shorter way, so way order does not matter). On a lattice FINE = 1, so the branch is skipped and `pace` = 1024·FINE: bit-identical (world/field tests and the language-agreement test pass). Integer bounds: toward·512 < 6e8, o2·2^20 < 2.6e8.

**Before / after** (s/fast.ts; rays, 48 ways fine 2, box 25, 4 ticks at β → 1 heading along every one of the 48 ways; the worst ratio of body speed to light on that way):
- before: **1.250** (heading (0,1,1): body .884, light .707);
- after: **1.000** (no way exceeded).

**Caveat (s/hull.ts, hull.log).**
- A body steps one way a tick, so even before the fix its mean velocity lay inside the hull of the ways. That hull is the rays' own light front, since rays turn: along (0,1,1) the front goes 1.061 a tick, via the (0,1,2)/(0,2,1) ways the body zigzagged on (fast.log: 1.225 and 1.118 ways).
- So no body ever outran the rays' signal front. What it outran was the straight ray of its heading.
- The fix also slows bodies on the field, which shares the move kernel and whose light is 1.000 on every way: bodies there are now direction-dependent on fine spaces.
- If the user reads "as a ray does" as "the front", the `pace` hunk can be dropped.
- No test uses fine > 1 with moving bodies; no hydrogen nucleus moves.

## Hole 5: no orbit. NONE FOUND; theorems marked

Runs (s/orbit.ts; field, EVEN24 wrapped; A a ball r < 3, b 1, 123 points, mass 2952 now; B at R = 8 or 11 places = 5.7 or 7.8 steps; circular momenta from the measured pull, s/pull_*.log, pull36_*.log):

| B | hold | p launch | what happens |
|---|---|---|---|
| b 1 point (m 24), box 28 | off | 3 | falls in and sticks at R 2.24 by t ~300; then \|p_B\| grows without end (170 by t 1500) against a still A (contact) |
| b 1 point, box 28 | on | 5 | sticks by t 160; \|p_B\| 274 and A's ~1290 by t 1060-1500 (contact, held) |
| b .42 (sends 10), hand inertia 240, box 28 | off | 9 | about a third of a turn (angle 0 → ~120° by t 480), out through the wrapped box, wanders; \|p\| 9 → 18 |
| same | on | 11 | a third of a turn, then falls in and sticks at R 2.55 by t ~640; \|p_B\| grows to 116 |
| **b .05 (sends 1.2), hand inertia 120, box 36** | **off** | **2** | **goes half round at R 7.7–8.3 (angle 0 → ~170° by t 1300), but \|p\| grows 2 → 3.9 and Lz 15.6 → 25+; spirals out to R 12 and through the wrapped box** |
| same | on | 3 | spirals out faster (R 13.7 by t 1000), comes back through the box, falls in and sticks at t 1400; A then driven to p 110 |

- So no orbit closes.
- The best case shows the pull does bend a path round A. But energy is gained: speed doubles in 1300 ticks (round 2's self-push along v), and contact glues every infall. The rest is the momentum quantum (p 2 vs 2.34 needed) and the hold.
- **Marked (Derivation.ts):**
  - rotation.curve: `stands: false`, note "not derived: no orbit in the code ...". Its v²/R = g step is now kind 'reading' ("as Kepler has it (not run: no orbit in the code)").
  - gravity.newton keeps standing (Ḡ is measured on the static pull). It carries notes "not run: no orbit in the code ..." and THIRD_NOT_HELD, and its held step says "algebra on /S.v: not run on a body going round".
  - The derivation test's convention holds (5/5).

## Hole 3: preset hygiene (session/Pictures.ts, 3 hunks against HEAD)

- **Hand mass out of ν:** done in the code (hole 1, `weighs`), so no preset line changes. Not a new rule: the rules have one mass, and ν's m̄ is what is sent (gravity.newton).
  - Effect: gravity.pull's B (sends .246, inertia 4000) is now held as the sent mass says, not √(4000/.246) ≈ 127× too hard.
  - Mercury: as 4.1e-8, not 4000.
- **Symmetric launch rounding:** `whole(x) = sign(x)·round(|x|)` in `point` and `point2`. gravity.pull now starts at (2, 21) / (−2, −21) (was (2, 21) / (−2, −20), net (0, 1)). The other launches are unchanged (none sit at .5).
- Not changed (reported only):
  - gravity.rest's 8 ticks, too short for either body to hear the other;
  - every gravity panel in `cube(81, 'open')`;
  - solar.inner on SQUARE8. Its a0 now uses D = 2 (hole 6), so the film's hold changes by 3/2.

## Holes 6 and 7

- **a0.empty (Derivation.ts):**
  - The step "room is made in D directions at once" is now kind **'reading'**. It says no rule reads a distance off the room made, so 1/D is a reading: putting all of it on one length gives a0 D× and the flat speed D^¼×.
  - `says` now states that a₀ is the room per point at the body, "not c times the rate the world grows at", and .062 c H only at t = 0.
- **D instead of 3:** Field.ts `wdark·fresh / ${s.D}`; Kernel.ts `holding(dims)` with `4096 * ${dims}`, threaded through `lower(…, { dims })` → `rulePass` → `move`. World passes `dims: D`. The default is 3, so server/Tools.ts' check is unchanged. Bit-identical for every 3D space; only D < 3 presets (solar.inner and the 2D plane presets) change.
- **generated/:** not regenerated. It needs `npm run gen` (`node gen/languages.ts && node gen/packages.ts`). It was stale before (12-24) and is now further behind: `weighs`, `pace`, `pushg`, `dims`.

## G.json / G.md

Regenerated with `node gen/derive.ts G` in the worktree (1926 s). Then G.md was rewritten from the new G.json with the final Derivation.ts text (s/md.ts). s/cmp.mjs against HEAD's G.json: **one number moved**, survey 50, the rays' coast in the settled vacuum (b 1, q .5, all rules, hand mass 1000):
- self-push gain .146 ± .028 → **.0268 ± .011** a tick. The field gives .0348.
- So round 5 #9's "selfpush 4.2× apart between rays and field" was the hand mass in the rays' ν. It is now .77×, within 1σ. The theorem text follows the number ("in the settled vacuum the rays can't tell yet").
- Every other number is bit-identical, including all lattice, field and EM runs.
- Derivation test 5/5 on the new G.json. `git apply --check` of fixes8.diff passes on editor main's working tree.

## Hole 2: the films (not re-rendered)

Physics commits (Kernel/Field/World/theories/Derivation) since each film was written:

| films | written | physics commits since | on what |
|---|---|---|---|
| gravity.rain, .rest, .pass, .pull, .shadow, solar.inner | 0326f378 (12-23) | 26 | the old setup's films, copied in ("gravity.pull stays the old one") |
| galaxy.curves, .many, .point, .rar, .simulation; video.milkyway, .andromeda, .collision | 5dd02e00 (12-24) | 16 | the derived law with a0/cH .054, which 0e7395ee says is not derived |
| rule.annihilation, .creation, .emission, .movement, .transport; space.expansion | 03467294 (12-23) | 28 (G.ray: de2d18c4 changed /S.v and /S.1; rule.emission may differ) | single-rule strips |
| atom.* (36 films + atom.all) | 08e08182 / e3c30efe (12-25) | 6 (incl. a6adb8ae's and 91fe9ab7's steering ties, 3cf5d03c's mass) | XOR+XOR on 48 ways fine 2; `pace` changes nothing there (the nucleus does not move) |

- Proposal prop/physics-tsx-films.diff replaces the article's "All of these run on the rules themselves, the films in a cube where the rays and the field agree" with a statement that these are the old setup's (0326f378) and that no run of the current rules puts one body round another.
- It adds a muted line under the galaxy videos: they move on the 12-24 law with a₀ read as .054 c H₀, a reading and not the rules run.
- Not applied (Physics.tsx is never committed).

## Processes

All of mine are stopped or finished (orbit runs 516985/7/9/91 finished; 518708/10 stopped by PID; tests and derive finished). Worktrees to remove (from the editor repo):
- `git worktree remove --force /tmp/claude-1000/s/682900924797/scratchpad/fixer8-wt`
- `git worktree remove --force /tmp/claude-1000/s/682900924797/scratchpad/fixer8-head`
