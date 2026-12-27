# Critic, round 6 (2026-12-25)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/critic6-wt (editor main 91fe9ab7, detached, node_modules symlinked, no edits).
- Scripts and logs: /tmp/claude-1000/s/682900924797/scratchpad/critic6/s/ (each `x.ts` has its output in `x.log`).
- CPU only. "Field" means `new Field(w, true)` (S hold off) unless marked otherwise. Boxes are EVEN24, ends closed (wrapped).
- Every number below was run, except where marked "read off".
- Skipped: everything in rounds 1–5, and what the round-5 fixer has (spare, the two light speeds, per-point H, brightness-dependent a0, SPARC, contact).
- Note: the physics repo's main has deleted `implementation/physics.ray/theories/G/G.ray` (a0cfc6da), so the editor's G.ray is the rules. Its header comment still says it follows that file (minor, stale).

---

## 1. FATAL: an extended body sends 2–3× what its mass says, and pulls 1.7–2.4× as hard as a point of the same inertial mass. Active gravitational mass depends on size

**The mismatch.**
- World.ts:184–190 defines a body's mass (its inertia in the move kernel) as the chance of each way, summed **only over the ways that lead off the body**.
- /S.1 lowers `emits` (Kernel.ts:143) on **every** way of every body point, internal ones included. The field does the same (Field.ts:257, and the recoil at Field.ts:264).
- The internal rays cross the body and leave from its far side, so they count towards what crosses a far shell ("mass is what crosses the shell", gravity.mass) but not towards inertia.

**Run 1** (s/internal.ts; /S.1 alone, one pass, 200 seeds, b = .1):

| body | points | mass (off-body ways × b) | rays lit a tick | lit / mass |
|---|---|---|---|---|
| one point | 1 | 2.40 | 2.35 | 0.98 |
| ball r² < 2.5 | 19 | 24.0 | 45.8 | **1.91** |
| ball r² < 6.5 | 81 | 62.4 | 194.2 | **3.11** |

**Run 2** (s/shellmass.ts; field, box 24, 80 ticks; excess lit at the shell 8 ≤ R < 10, per unit of mass):
- point .061–.064;
- 19-point ball .118 (**1.9×**);
- 81-point ball .190 (**3.0×**).

**Run 3, the pull itself** (s/activemass.ts; set up as Derivation.ts `pair`: field, sent, box 20, test point b .04 at dx 8, both − A alone − B alone + none, ticks 30–90):

| A | inertial mass | pull on B a tick | per unit of A's mass |
|---|---|---|---|
| point b .26 | 6.24 | −7.88e-6 | −1.26e-6 |
| 19-point ball b .026 | 6.24 | −1.32e-5 | −2.12e-6 (**1.68×**) |
| point b .52 | 12.48 | −1.91e-5 | −1.53e-6 |
| 81-point ball b .02 | 12.48 | −4.50e-5 | −3.61e-6 (**2.35×**) |

**Why this is fatal.**
- Emission scales with volume, inertia with surface, so for a dim body active mass / inertial mass grows roughly with its radius in steps.
- This is a Nordtvedt-type violation of the equivalence principle: the ratio depends on composition and size. Lunar ranging bounds it to about 1e-13; here it is 1.7–2.4 already at radius 1–2.5.
- It also breaks the third law between unequal bodies independently of round 3 #2: what A puts out no longer matches what resists A being pushed.
- Every theorem with a body is a single point (gravity.equivalence, newton, clock, fall). None tests a body of more than one point. The nucleus (`r < .7`), the presets' `r < 2.6` magnets and the cross bodies are extended.

**What a fixer needs.** This is a rule choice for the user:
- (a) mass counts every way the body lights, internal ones too (World.ts:189 drops the `across … !== k` test);
- (b) a body does not light ways that lead into itself (an `emits` condition);
- (c) internal rays are absorbed.

Then rerun gravity.equivalence with a 19- and an 81-point body as acceptance tests. (a) is the reading closest to "mass is how many rays we're able to emit". Run 3 shows the pull does not exactly track the sending (1.68 against 1.91), so check whichever is chosen.

## 2. SERIOUS (code ≠ code): the S hold is lowered differently on the rays and on the field, in three ways

The S hold is Kernel.ts `holding` (rays) against Field.ts:188 `_pushed` (field).

**(a) The rays' hold takes in the body's own emission recoil; the field's does not.**
- Kernel.ts:786: `kick := momentum − was_p`. That includes /S.1's `momentum −= along`, every ray sent.
- The field puts recoil into `push` (Field.ts:264), not into `store`. Only the fold push `pushp` reaches `store`.
- Run (s/holdnoise.ts; one lone held body, settled vacuum, box 16, so the true pull is 0; mean |h| over ticks 400–800):

| brightness | rays, mean \|h\| (momentum a tick) | field |
|---|---|---|
| 0 (dark) | 1.33e-2 (fold noise) | 3e-11 |
| .05 | 5.18e-2 | 8e-10 |
| .5 | **2.02e-1** | 4e-10 |

- For bright bodies the hold is mostly the body's own shot noise. It is 15× larger at b .5 than for a dark body.
- For comparison, the Newton pull of two b .5 points at R 6 is about 1.8e-3 (read off, G = 4.46e-4). So on the rays ν is set by the body's own sending, not by g_N.
- Read off at b .5, m 12: on the rays ν ≈ √(.25 + a0·12/.2) − .5 ≈ .6. On the field ν ≈ √(a0/g_N) ≈ 100 or more.
- This sharpens memory "holding-on-the-lattice" (it blamed fold noise). The recoil part is the larger one and is a lowering difference, not the rules'.

**(b) ν is capped on the rays only.**
- Kernel.ts:795: `r := min(500000, …)`, so ν ≤ 10.56 (a0/g ≤ ~122). The field (Field.ts:188) has no cap.
- On the lattice a0 ≫ every pull (answers 12-23), so the cap binds in every lattice run with ν on.

**(c) The mass in ν is rounded on the rays and floored on both.**
- Rays: `max(1, quotient(mass + 128, 256))`, a whole number with a floor of 1. Field: `max(1, mass/256)`, fractional with a floor of 1.
- Effective a0 = a0 · m_used / m (read off):
  - m = .48 (one point at b .02): ×2.08 on both levels;
  - m = 1.4: ×.71 on the rays, ×1 on the field;
  - m = 1.6: ×1.25 on the rays.
- In the root regime the fall goes as √a0. So a b .02 body falls 1.44× as fast as a b .05 one, and on the rays bodies of mass 1.4 and 1.6 fall 33% apart. This is round 1's rounding bug, back inside ν.

**What a fixer needs.**
- Hold the same thing on both levels: probably `was_p` taken after /S.1, so the recoil is left out.
- Drop the cap, or put it on the field too.
- Use fractional mass with no floor in ν (MASS is already fractional elsewhere).
- Then a WEP test with ν on at b .02, .05 and .5 on both levels. This overlaps the round-5 fixer's "brightness-dependent a0" (that one is about the vacuum read); these are separate causes.

## 3. SERIOUS (rules): G^XOR's emission makes polarity from nothing by overwriting a lit way's sign

- Landing adds signs: Kernel.ts:245, "two of opposite sign onto one way are neither: they are gone".
- /S.1 `out.polarity = s.choose(…)` (XOR.ray:44, XOR+XOR.ray the same) lowers as a put. Kernel.ts:559 then sets `polarity = clamp(put)`, which discards what the lit way held. `activate` on a lit way leaves it lit.
- Run (s/xoremit.ts; 200 worlds, a b 1 polarity +1 point with 12 of its 24 ways pre-lit at −1, one /S.1 pass):
  - rays added 2400; Σ polarity added **7200**;
  - pure emission of +1 rays would add 2400.
- So every −1 the source meets is turned into +1 (+2 each). Under landing's own rule, the pair would instead cancel and the ray would go.
- This is a third non-conservation of polarity, besides fixes 1's holds-one landing and /M.1. Its size is the source's brightness × the lit share at its points (≈ ρ∞ ≈ .2), so it is largest for the bright nucleus of the hydrogen states.
- em.pass compares rays with the field, not with conservation, so it cannot see this.

**What a fixer needs.** A rule choice: emission onto a lit way (i) adds as landing does, (ii) does not fire, or (iii) overwrites, said in the rule. Then count Σ polarity per pass at the source.

## 4. MINOR: no "points − rays" law survives on the current rules, and space collapses into hubs

- The memory's exact law (one-kind-of-ray-pipeline: points − rays conserved, create and fold reverses) came from the 1-D folding lines. It does not hold now.
- Run (s/ledger.ts; box 12, settled, a b .3 body; per tick):
  - /1: dN_standing −111, dRoom +1364, dRays −1653;
  - /2: +94.5, +16.5, +1656;
  - /S.1: 0, 0, +6.4;
  - /S.v: +.13, 0, 0;
  - /c, /t: 0.
- Rays per standing point are 14.9 in /1 and 17.5 in /2, so no linear combination is conserved. The room Ω only grows (+0.80 a point a tick).
- Run (s/standing.ts; empty vacuum, 800 ticks):
  - standing points fall from 1728 to ~715 within 10 ticks and stay there;
  - the biggest hub holds 7614 by t = 800 (Ω 1.1e6, 642 a point, growing linearly);
  - chains are up to 6 deep.
- Nothing the rays or bodies do reads `density`. So the growth has no effect on any distance (fixes 1 already noted that for bodies), and 59% of the points are folded but still carry, create and move rays (`there` stays 1).
- No current theorem claims a conservation law except heading.kept (known). This is for the record and for anyone reusing the memory.

## 5. MINOR: hydrogen. Nothing of the orbital shape is the rules' beyond the screened envelope (round 2 confirmed), and the input data can't be rebuilt

- **Angular shape: 100% input.** Orbitals.ts:22–23 sends `bright = .5·|Y_lm|·S(t)` and `polarity = sign(Y_lm)·sign(S(t))`.
  - With isotropic sending, the projection on Y_lm (l > 0) is 0 by symmetry, so nothing angular is left (not run: it is exact).
  - The rules only damp it: e^(−r/ℓ)/r with ℓ = RANGE 3.1.
- **Radial nodes: 100% fitted.**
  - gen/orbitals.ts fits 20 free values of S (or 5 tones) by least squares to R_nl. A constant sending gives E(r), which by construction has no node (`from` skips where E turns sign).
  - The innermost node is pinned at INNER = 1.8 steps for every state, and node-free states use scale PEAK/(2n). So the implied Bohr radius a = 2·scale/n runs from 3 (1s) to .19 (4f), a 16× spread with no n² law (round 2's point; still so).
  - Output of `node gen/orbitals.ts`: 4s wants nodes at 1.8, 6.36 and 14.92 and gets only 2 (the measured kernels reach only to RM 10). Fit errors run .013–.153.
- **Not reproducible.** `gen/orbitals/measure.mjs`, which made the response kernels in R_*.json (48 ways, fine 2, N 41), is still not in the repo (it has never been committed: `git log --all` is empty). Round 2 flagged this, and fixer 2's rebuild was not applied.
- **The presets run in an open box** (Presets.ts:47 `ends: ['open', …]`), against AGENTS.md's "never measure a vacuum in an open box".

**What a fixer needs.**
- Commit measure.mjs.
- Have the article say the angular form and the node placement are the sending's.
- Either run closed or justify open.

## 6. MINOR: the GPU. Same kernels by construction, but the parity check has never seen EVEN24 or the S hold settled, and one int overflow differs

All read only; nothing was run on the card.

- Device.ts compiles `what.kernels` (the same lowered text) to WGSL, a dispatch a kernel in the CPU's order. Recoil, `_claim`, `came` (atomicMax) and the steering split are all the same text.
- I checked by reading that every shared write in a point or ray kernel is a `+=`/`−=`/`max` (atomics) or a thread's own index. I found no CPU-order dependence.
- rnd, root and truncating division agree between JS and WGSL.
- **Coverage.**
  - test/gpu.ts runs BCC8 (rays, 40 ticks) and BCC8/`ways` (field, 10 ticks) only. Every physics run uses EVEN24.
  - 40 ticks is far short of HOLD = 256, so `holding` is never compared settled.
  - Round 5 notes it has not been run since 3556e817/91fe9ab7.
- **Overflow.**
  - Kernel.ts:795 `quotient(a0·4096, g) · max(1, ⌊m⌉)` is a float product in JS (then `min` 500000) but wraps as i32 in WGSL.
  - It overflows once a0·4096/g · m > 2^31, for example m ≥ ~8200 at g = 1 (read off: a0 ≈ 64 in ×4096 units). Hand masses go up to 20000 (World.ts:175).
  - Then the card gives r < 0, root(x < 2) returns x, and ν is negative and huge.
- **Floats.** f32 on the card against f64 in the JS kernels near the `push ≥ 1` thresholds can split body trajectories over long runs. test/gpu.ts allows 1e-3 after 10 ticks only.

**What a fixer needs.**
- Add EVEN24 and a 300-tick run with a moving body and ν on to test/gpu.ts.
- Clamp before multiplying at Kernel.ts:795.

## Checked and not a hole

- **Creation as lowered** (Kernel.ts `around`) does what WORDS `lights_around` says. It lights the neighbours' outward rays on every line dark at the point, none if any target is lit, and unfolds only where it lit.
- **Annihilation's grow** lands on the point behind each ray where the way behind is dark. The fold only joins standing points. The 'is pushed' push lands only when the body's point would be swallowed (a 50/50 flip picks the hub).
- **XOR /M.1's `bounced`** is cleared on landing (not carried). The way behind steps it back.
- **Steering** is q û × B as written. The ways with ties are split by draw.

## Processes

All runs finished. One background job (PID 491046, holdnoise) has ended. Nothing is left running. The worktree has no edits. Remove it with `git worktree remove --force /tmp/claude-1000/s/682900924797/scratchpad/critic6-wt` (from the editor repo).
