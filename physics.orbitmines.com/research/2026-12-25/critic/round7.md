# Critic, round 7 (2026-12-25)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/critic7-wt (editor main 0e7395ee, detached, node_modules symlinked, no edits).
- Scripts and logs: /tmp/claude-1000/s/682900924797/scratchpad/critic7/s/ (each `x.ts` has its output in `x*.log`).
- CPU only. "Field" is `new Field(w)` with the S hold on (as the editor's Runner.ts:70 runs every preset), or `new Field(w, true)` with the hold off, as marked.
- Skipped: everything in rounds 1–6 and what the current fixer has (many-point mass, ν rays against field, XOR overwrite, GPU wrap).

---

## 1. FATAL: the S hold boosts every push, not only gravity. On the field, as the presets run, a free body is not free

**The mismatch.** gravity.newton step 12 assumes the hold holds the pull, |h| = m̄ g_N. Field.ts:188 `_pushed` holds `pushp`, which is every fold push on the body: the pull, but also the drag or self-push from moving through the vacuum, and float noise. Then it multiplies all of it by ν = √(¼ + a0·m/|h|) − ½. That factor blows up as |h| → 0.

**Run** (s/coast.ts, coast.log). One body, settled vacuum, EVEN24 box 16 wrapped, 300 ticks, momentum + push gained:

| body | hold off | hold on | boost |
|---|---|---|---|
| b .04 point, p 1 (β .72) | +6.66e-4 a tick along v | +2.37e-3 | 3.6× |
| b .01024, hand mass 4000, p 80 (β .02, as gravity.pass) | −7.6e-5 (drag) | **−6.37e-2** | **840×**: it loses 24% of its momentum in 300 ticks (80 → 60.9) |
| the same body at rest | 1.3e-9 (float noise) | **1.1e-4 along x, 1.5e-4 across** | **~1e5×**: pushed off from rest |

- The at-rest case fits √(a0·m·|h_noise|) = √(.0156·4000·1.6e-9) ≈ 3e-4 a tick. Round-off becomes a force.
- In the regime the hold exists for (|h| ≪ a0·m: flat curves), drag and noise get the same √ boost as the pull. A disc star moving at orbit speed would be braked in a few hundred ticks, not held.
- This is on the field, where round 6 said the hold was quiet (3e-11). The noise is small there, but ν turns it into a force of order √(noise).

**What a fixer needs.** This is the user's choice, since only the rule can say what is held:
- (a) hold only what comes from other bodies' rays (not local: rays carry no owner);
- (b) hold only the part of the push that is steady over HOLD (the store already averages, but ν still multiplies the noise floor);
- (c) cap ν, or set a floor on |h|.

Acceptance test: coast.ts with the hold on gives dp/dt within 2× of the hold-off value at β .02 and .7, and |dp/dt| < 1e-6 at rest.

## 2. SERIOUS (honesty): the article's gravity films are not the current rules, and the current rules don't make them

- films/{gravity.pull, gravity.pass, gravity.rest, gravity.rain, gravity.shadow, solar.inner, galaxy.*, video.milkyway} were last written by 0326f378 (12-23): "Films: the old setup's where none is made yet (gravity.pull stays the old one)". No later commit touches them.
- Physics.tsx (orbitmines.com/src/routes, lines 264–268 and 418–424) shows gravity.pull and solar.inner, and says: "All of these run on the rules themselves".
- The snapshots show closed ellipses (gravity.pull) and four near-circular planet orbits (solar.inner). The trails are what was run (Looks.ts:200–222), but on the old rules.

**The presets on the current rules** (s/preset.ts, field, S hold on as the editor runs them):
- **solar.inner** (solar_hold.log, solar_sent.log). The Sun and Mercury only, plane cut to 140 (Mercury at 44 places), 600 ticks:
  - Mercury's momentum goes from (−8, −57) to **(−4.1, −27.9)**. It halves along its motion (drag), and the radial part points **away from** the Sun (+3.9).
  - With the hold off: Δp = (+0.0009, +0.0062). So the hold boosts a tiny drag about 4700× (hole 1), and the Sun's pull isn't visible in it.
  - No orbit forms. The film's circles can't come from these rules.
- **gravity.pull** (pull_hold.log, pull_one.log, pull_sent.log; cube 81, open, 160 ticks):
  - Through t = 60, each body's push is **exactly what it gets alone** (2.2008 with its partner, 2.2008 alone; 2.1214 both at t 50).
  - What looks like attraction is the open box. Each body sits 22 places from its near wall and is pushed off it toward the middle, where the other body happens to be. The hold boosts that push: with the hold off the push is 3e-5 a tick (0.0024 by t 150).
  - Newton's pull between these bodies would be Ḡ m m′/R² = 4.46e-4·.246²/25.5² ≈ 4e-8 a tick, 700× below even the unboosted wall push.
  - pull_one160.log carries the lone body on, and it still matches the pair to 4 digits: 2.4130 / 2.6909 / 3.0280 at t 80 / 100 / 120, alone and in the pair. Over the first 120 ticks, three times the light time between them, the pair's motion is the box's, not each other's.
- AGENTS.md says never measure in an open box. Every gravity panel preset is `cube(81, 'open')`.

**What a fixer needs.**
- Re-render these films on the current rules, or label them "old rules" in the article and drop "All of these run on the rules themselves".
- Put the panels in a closed box, or subtract a lone-body twin run.

## 3. SERIOUS: the presets set inertia by hand, which contradicts gravity.equivalence shown beside them, and the hand mass enters ν

- Pictures.ts:54, 65–68: every moving body in the gravity films carries `mass: MOVING = 4000`, whatever it sends.
  - gravity.pull/pass/rest: the gravitational mass (what it sends) is 24 × .01024 = 0.246, so inertia/gravity = **16,000**.
  - solar.inner: Mercury sends 4.1e-8 and has inertia 4000, a ratio of **1e11**. The Sun (0.246) doesn't move.
  - Physics.tsx puts the gravity.pull and solar.inner films right after `<Eq theorem="gravity.equivalence"/>` (line 410).
- The hand mass also goes into the hold: Field.ts:188 `m := max(1, mass/MASS)` = 4000. So ν(ν+1) = a0·m_i/(m_g·g_N), and the boost is √(m_i/m_g) ≈ 126× (gravity.pull) or 3e5× (Mercury) more than gravity.newton says.
  - The pull a body feels in these films is √(a0·h/m_i), which is neither Newton nor rotation.curve's √(g_N a0).
  - Read off for gravity.pull, ignoring the box: Newton gives 8.5e-8, rotation.curve 3.6e-5, and the film's law 2.9e-7 steps a tick².
- **Smaller defects in the same presets:**
  - The launch momenta round unevenly: Math.round(±20.5) gives p = (2, 21) and (−2, −20) in gravity.pull, so the pair starts with net momentum (0, 1). That is 5% of each body's, and the centre drifts.
  - gravity.rest runs 8 ticks (`clock.until = (4 + 2·2)·K3`) with the bodies 12 apart, so nothing from either can reach the other within the film.
  - solar.inner runs on SQUARE8, a 2D lattice. Round 3 found 1/R² holds only on EVEN24, and in 2D the outflow falls as 1/R. Its hold also uses the 3D a0 (/3 hard-coded, hole 6).

**What a fixer needs.**
- Bodies whose mass is what they send. Pictures.ts's comment says a body of a quarter of a ray a tick couldn't carry a whole momentum, which is round 3 #5's quantum; that is the open problem, and the presets hide it.
- At least, leave the hand mass out of ν, and round launches symmetrically.

## 4. SERIOUS (new in 0e7395ee): on fine 'ways' spaces bodies now outrun light on the rays

- FINE makes a body go FINE places a tick at β = 1, for a speed of 1 step a tick in every direction (Kernel.ts:836–838).
- On the rays, light goes one way a tick (G/c), and once rounded to places the ways are shorter than a step in some directions (s/waylen.ts, waylen.log):

| space | light on the rays (steps a tick) | ways shorter than a step |
|---|---|---|
| 24 ways, fine 2 | .866 – 1.225 | 4/24 |
| 24 ways, fine 3 | .816 – 1.106 | 6/24 |
| **48 ways, fine 2** (the hydrogen states' space, 57³) | **.707** – 1.225 | **14/48** |
| 48 ways, fine 4 | .901 – 1.146 | 16/48 |

- **Run** (s/fast.ts, fast.log; rays, 48 ways fine 2, a dark body of mass 1 with p ≈ 20000 along (0,1,1), 20 ticks):
  - the body goes **0.972 steps a tick**;
  - light along that way goes 0.707, so the body is **37% faster than light** in that direction.
  - (The (1,0,0) line in the log reads .525 because the body wrapped round the 61-place box; it went 1.0, as light does there.)
- Before 0e7395ee a body was capped at 1 place a tick = 1/FINE step, so it could never do this. The field is fine: light is 1.000 on every way there (fixes5).
- So on fine spaces the rays level now breaks causality, and it differs from the field by up to 29% in light speed.

**What a fixer needs.** Either cap a body's step rate per way at that way's light speed on the rays (|offset|/FINE), or spread the rays over places as the field does. Then a test: rays, 48/fine 2, β → 1 along every way, body speed ≤ light speed along it.

## 5. SERIOUS: no two-body orbit exists in the code, yet rotation.curve and gravity.newton stand on algebra alone

**Run** (s/orbit.ts, orbit_p{0,2,3,5}.log). Field, hold off:
- A is a bright ball (b 1, 123 points, mass 864); B is a point at b 1 (mass 24), 8 places off.
- EVEN24 box 28 wrapped, 600 ticks. B is launched across with p = 0, 2, 3 and 5. One momentum unit is β .042 at m 24, the smallest speed the code allows at the largest brightness.

| p_B at launch | what happens |
|---|---|
| 0 | B falls in by t 90 and is glued at R 2.83. p_B grows −3.1 every 10 ticks without end (−166 at t 600), while A gains +41: the third law is off 4×, and neither moves |
| 2 | no bound orbit: \|p_B\| goes 2 → 18 (β .08 → .6), Lz 11 → 51, and R wanders 2.9–10.5 through the wrapped box |
| 3, 5 | glued to A by t 280 / 240, with \|p\| growing (p_B (22, 50) and (−55, 20) at t 600) |

- So energy and angular momentum aren't conserved, and no orbit closes. Kepler's third law and precession can't be measured: there is no orbit to measure them on.
- The causes are known (self-push, round 2; contact freeze, rounds 4 and 5; momentum quantum, round 3). What is new: Survey.ts/Derivation.ts never put one body round another.
  - rotation.curve stands on "v²/R = g" (G.md step 2).
  - gravity.newton stands on a static pull between held bodies.
  - The article's orbit films (hole 2) are the old rules.
- The box is small and wrapped, so read these as "nothing bound", not as orbit shapes.

**What a fixer needs.**
- Mark rotation.curve "not run" until a body goes round. Better: a theorem that runs one (closed box, dim B, many ticks) and states what it gets.
- That needs holes 1 and 3, and round 2's self-push, settled first.

## 6. MINOR: a0.empty's 1/D is a reading, the 3 is hard-coded, and a0.empty uses the per-point rate that a0.measured disowns

- **The factor 1/D.** "Room is made in D directions at once: L̇/L = V̇/(DV)" assumes distances grow isotropically.
  - But nothing in the code reads `density` or growth for any distance (round 6 #4).
  - Creation makes room along lines (one line per firing).
  - So nothing chooses 1/D over 1 (a0 = .0467) or over a per-line share. That is a 3× factor in a0 and 3^¼ = 1.32× in the flat speed.
  - It is listed as "computed"; it should be "reading".
- **Hard-coded 3.** Field.ts:188 (`wdark[q] * fresh[q] / 3`) and Kernel.ts:786 (`4096 * 3`) use 3 whatever `space.D` is. solar.inner runs on a D = 2 plane with the 3D a0.
- **Internal inconsistency.**
  - a0.empty sets a₀ = (1 − χ)·g₊/D·c̄ from the **per-point** rate g₊/D, "the same every tick".
  - a0.measured, two theorems on, stands false because "no recession reads a per-point rate".
  - If the per-point rate is no rate the rules make for H, then calling a₀ "c times the vacuum's growth" (the a0 = cH story) has no footing either. a0.empty is a constant built from per-point creation, and it is not related to any H after t = 0.
- **gravity.newton / rotation.curve's use of it** matches the code's formula. The value the code reads is local (wdark·fresh near the body), and it moves with matter and brightness (a0.measured table, round 5 #5). The theorems quote .01558 as a constant.

**What a fixer needs.**
- Relabel step 4 as a reading, and use `space.D` (or say why 3).
- Reword a0.empty's "says" so a₀ is not presented as c·H.

## 7. MINOR: the article package's generated/ code is from 12-24 and no longer the rules

- generated/<theory>/run.* were written by 5dd02e00 (12-24). That is before a6adb8ae (mass in 256ths, tie-breaks), b7831819, 3556e817, 91fe9ab7 and 0e7395ee.
- generated/G/run.ts:638 still has the old step choice (`along > most`, no `fit`, no FINE).
- The README's "each a whole run that gives the same world" is now about a different G.

**What a fixer needs.** Run `node gen/languages.ts --check`, then regenerate.

---

## Checked and not a hole

- **FINE at fine 1, on lattices and on the GPU** (read):
  - Space.ts:126 sets `fine` = 1 for every named lattice, and Space.ts:180 does the same for graphs. World.ts:123, Field.ts:353, Device.ts:50/63 (WGSL `const FINE: i32`) and every language header pass it.
  - No identifier clashes with the kernel's local `fine`.
  - `px·1024·FINE` ≤ 20000·1024·9 = 1.8e8 < 2³¹, so it can't overflow on the card.
- **The vacuum is linearly stable** (s/vacmode.ts, vacmode.log; field, EVEN24, box 16):
  - Scaling every ray by .5, .8, 1.2 or 1.5 returns to .19787 within ~8 ticks. From .5 it overshoots once, to .217.
  - Density waves at λ 16 / 8 / 4 lose 78–96% in one tick, then cross zero once and decay at Γ = .152 / ≈.70 a tick, a ratio of 4.6 ≈ k².
  - A pure momentum wave at λ 16 decays at the same .152 with no oscillation.
  - Only at λ = 4 is there a damped kinetic swing (period ~4–5 ticks, Q < 1).
  - So there is no sound mode, only diffusion (D ≈ 1 place² a tick here), as dynamics.wave says. Nothing grows.

## Processes

My runs were PIDs 501872–501875 (orbit), vacmode, 502818–502821 (solar, pull), coast, fast (killed by its own timeout) and 508175 (pull_one160, stopped by me at t 120). Nothing is left running. The worktree has no edits. Remove it with `git worktree remove --force /tmp/claude-1000/s/682900924797/scratchpad/critic7-wt` (from the editor repo).
