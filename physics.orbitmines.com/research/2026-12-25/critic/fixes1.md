# Fixer, round 1 (2026-12-25)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/fixer-wt (editor HEAD 9f0f1403, detached, nothing committed).
Code diff (applied in the worktree only): /tmp/claude-1000/s/682900924797/scratchpad/fixer/fixes1.diff
Derivation honesty diff (proposed, not applied): /tmp/claude-1000/s/682900924797/scratchpad/fixer/prop/derivation-honesty.diff
Scripts and logs: /tmp/claude-1000/s/682900924797/scratchpad/fixer/s/ (the critic's scripts re-pointed at fixer-wt, plus tab.ts, polpass.ts, frontr.ts, frontr2.ts, vac.ts).
All runs were on the CPU.

| hole | verdict |
|---|---|
| 1 WEP | **partly**: the code's mass is now the spec's mass (unrounded, no floor). What is left is a genuine consequence of the rules. |
| 2 EM signs, self-drive | **self-drive fixed** (an implementation bug). The sign rule is **not reachable under the current rules**, for a symmetry reason. |
| 3 charge conservation | **not under the current rules**. Polarity is lost at landing under holds:'one' (the reading), and charge is deleted by /M.1 (the rule as written). |
| 4 H vs binding | new finding: the code's growth inside space is a density count, not added hops, so there is no Hubble flow between bodies on the lattice |
| 5 >c signals | **not under the current rules**. There is no in-pass chaining. The creation rule's own stencil gives 3 hops a tick. |
| 6 free body | **not under the current rules**. The rays do what /S.1 + /S.v say. The field is the ensemble mean (⟨p⟩ = 0 on both levels) and carries no variance. |
| 7-9 honesty | diff written: the claims are cut down to what is measured |
| 10 scale | nothing new |

---

## Hole 1: equivalence principle. PARTLY

**What the sources say mass is.**
- spec/answers.md §2: Mass "is simply how many of these rays we're able to emit from a source ... how often per tick we would emit a ray".
- World.ts's own comment says the same: "the chance of each way out of it, summed over its ways that lead off the body".

**The bug.** World.ts:190 did `Math.max(1, Math.min(20000, Math.round(sends)))`. Rounding to an integer with a floor of 1 is not "how often per tick". For b=.005 the true rate is 0.12/tick, but it was set to 1. Every body below b≈.04 got the same mass.

**Fix** (fixes1.diff: Kernel.ts, World.ts, Field.ts):
- Mass is now kept in whole numbers of 1/MASS of a ray a tick, with `export const MASS = 256` in Kernel.ts.
- World sets `round(sends·MASS)`, with no floor. A mass given by hand is ×MASS.
- Kernel `move` scales the momentum by MASS before forming p/√(m²+p²). It also scales down when values pass 20000, so the 32-bit products stay safe.
- The 'goes along and keeps going' carry and the ν holding read mass/MASS. The ν holding is rounded as before, so ν is unchanged for m≥1.
- Field `_pushed` reads mass/MASS.
- The velocity set at start is divided by MASS.
- The same mass now goes in at the same place on both levels, since the Kernel text runs on the rays and on the GPU.

**Before/after** (wep.ts 16 6 .1, field, A b=.1 held, B held at 6; a = F/m_i in 1e-6/tick):

| b_B | 0 | .005 | .01 | .02 | .04 | .08 | .16 | .32 | .64 |
|---|---|---|---|---|---|---|---|---|---|
| m_i before | 1 | 1 | 1 | 1 | 1 | 2 | 4 | 8 | 15 |
| a before | −0.62 | 0.17 | 0.96 | 2.46 | 5.30 | 5.14 | 4.49 | 3.31 | 1.86 |
| m_i after | 0 | .121 | .238 | .480 | .961 | 1.92 | 3.84 | 7.68 | 15.4 |
| a after | −∞ (massless, pushed) | 1.40 | 4.01 | 5.12 | 5.52 | 5.35 | 4.67 | 3.45 | 1.81 |

- The spread was 30× with a sign flip. It is now flat to ±4% over b = .02 to .08, and ±8% to .16.

**Why the rest is not fixable under the current rules.** The passive pull fits F = α·b + β(1−b) exactly in the dim limit:
- α = 157e-6, to 2.5% up to b = .02.
- β = F(0) = −0.62e-6.

The emitted rays are pulled through the /S.v fold contest. A body's points are pushed away by A's outflow passing through them. This works like radiation pressure: an outward radial flux folds more on B's far edges. That push goes with the points, not with what the body sends, and inertia (/S.1, the spec) counts only what it sends. So η ≈ β/(α b) ≈ 0.004/b. That is 10% at b=.04.

I permuted the one other reading the page offers. "The default (inaccurate) setting is that a source is totally transparent" suggests an opaque body, whose points don't create. I ran it with a temporary env switch, which was removed afterwards:
- F(0) = −0.47e-6, so the push stays.
- a(.01) = 7.0 and a(.04) = 7.9 (e-6).

The opaque reading is flatter at low b but does not remove the push, so the transparency reading is not the cause.

Separately, from b ≈ .16 up the known self-shadowing (B's own rays annihilating A's incoming) bends the pull down.

**Minimal rule change, for the user to choose (not applied).** Either:
- the pull on a body comes only from meetings with rays it sent, so /S.v folds count only the body's own emitted rays; or
- inertia also counts a body's points (m = sends + c·points). That needs c < 0, so it is unphysical.

**Test.** gravity.equivalence must measure the passive side (`n.passive`, proposed in the honesty diff), because Φ0/(b·DEG) is active only.

## Hole 2: EM sign rule and self-propulsion. SELF-DRIVE FIXED, SIGN RULE NOT UNDER THE CURRENT RULES

**The bug, field level** (Field.ts:52, steer_to).
- The steering over the noise integrates the angle of B round d̂ on 36 nodes at k·10°. These nodes include 0/90/180/270°, where c = q d̂×B lies exactly along an axis.
- There, two ways tie on both `along` and `over`, and the strict `>` hands every tie to the lower way index. Example: d=(1,1,0), c=±z, candidates (1,0,1) and (0,1,1).
- So the table is not its own mirror image. The sum of turn offsets over all ways was (5.656, 0, 0) for q=+1 and 0 for q=−1, and 12 entries differ between q=−1 and q=+1 rotated by 180°. That is the lone charge's push along −x (tab.ts).
- Fix: put the nodes at (k+½)·10°. The continuous integral is the same, and the nodes never sit on a tie.
- After the fix the sum of turn offsets is 0 for both charges, with 0 mismatches.

**The bug, rays level** (Kernel.ts `steered`).
- The same strict-`>` first-index tie-break applies, and on integer units ties have finite probability.
- Fix: among ways that tie on along and over, pick one uniformly. This is reservoir sampling with one extra draw (`rnd(tie, r·W+e2) % ties == 0`), so no order is the rule's, as Kernel's own trade comment demands ("one fixed order is not its own mirror image, and a body would push itself").

**Before/after** (selfq.ts 12, lone XOR+XOR body, b=.1, push a tick):

| q, pol | before | after |
|---|---|---|
| +1, +1 | (−8.72e-5, 0, 0) | (5.5e-10, 2.2e-10, 7.5e-10) |
| +1, −1 | (−8.71e-5, …) | (−7.5e-10, …) |
| −1, ±1 | ~1e-8 | ~1e-9 |
| 0 | 1e-9 | 1e-9 (unchanged) |

**The sign rule is genuine.** coul.ts 16 .1, XOR+XOR, polarity (+,+), after the fix:
- charges (+,+): K = −0.0340 at R=4 and −0.0446 at R=6;
- charges (+,−): K = −0.0337 at R=4 and −0.0445 at R=6;
- charges (−,−): K = −0.0339 at R=4, the same as (+,+) to four digits;
- before the fix it was −0.0286 at R=4 for both.

The sign of q still does nothing, and it cannot. In /c a charge only picks the *sense* of the turn round B (c = q d̂×B), and B is made of *polarities*. Round A the polarity field is radial, so B's rays are turned azimuthally round the A–B line. Flipping q mirrors that turn, and every radial (force) quantity is even under the mirror. So any force is even in q_A and in q_B.

The XOR polarity force is also attractive for both (+,+) and (+,−), per the critic (+0.051 and +0.111). That is not a bug either:
- alike rays bounce, which suppresses meetings, so they attract less;
- opposite rays annihilate, so they attract more;
- both are still a fold-contest attraction.

**Minimal rule change (not applied).** Steer by a field made of charge (E = Σ q_e u_e), so the turn is toward or away along E with sign q (like turns away from like), not q·d̂×B(polarity). Then the force is odd in q_A·q_B.

## Hole 3: conservation. NOT UNDER THE CURRENT RULES (one reading, one rule)

polpass.ts (rays, + nucleus b=.5 for 30 ticks then dark, box 12, 20 ticks, Σ change per rule pass):
- XOR, Σpol 402 → 276:
  - Movement −126;
  - every other rule 0: /M.1, /t, /M.2 and /S.1 conserve polarity exactly.
- XOR+XOR, Σpol 340 → 197 and Σcharge 59 → 1:
  - Movement: pol −143, charge −25;
  - Annihilation: **charge −33**.

**Cause 1: Movement's landing** (Kernel settle under holds:'one').
- `active = min(arriving, 1)`, and polarity = clamp(Σ arriving).
- In G, straight Movement is a permutation and never lands two rays on one way. XOR's bounce and the steering do.
- Two + rays become one + (−1), and two − rays become one − (+1). So the loss goes with the net excess, which is the decay.
- A + and a − landing together give a ray with **polarity 0**, which is not in {−1, 1}. That is an invalid state, though it conserves the sum.
- No reading in READINGS conserves this: 'xor' drops alike pairs entirely, and 'many' is not implemented for carried fields.
- The rules don't say what a landing collision is. Choice (not applied): a landing on a lit way is a meeting by /M.1. Opposite ones annihilate, which conserves. Alike ones are refused and stay on their way, which conserves but chains.

**Cause 2: /M.1 as written** deactivates both opposite-*polarity* rays whatever their charges, so charge is deleted. This is the rule, not the code. Choice: opposite rays annihilate only if their charges sum to 0, or the charge is handed to the fold.

## Hole 5: faster than c. NOT UNDER THE CURRENT RULES (but no chaining)

frontr2.ts 20 (rays, A b=.2 against a dark twin with the same seed, so a difference is causal) gives the farthest differing coordinate after each pass:

| tick | /1 | /c | /t | /2 | /S.1 | /S.v |
|---|---|---|---|---|---|---|
| 2 | 1 | 1 | 1 | **2** | 2 | 2 |
| 3 | 3 | 3 | 3 | **5** | 5 | 5 |
| 4 | 5 | 6 | 6 | **8** | 8 | 8 |

So the cone is exactly 3 a tick: /c gives 1 and /2 gives 2. It is bounded, so nothing chains inside a pass. The Kernel reads the pass as it began, as its comment says.

/2's stencil is radius 2. It lights the ray *a step on* (the neighbour's onward way), and "none where one is lit already" reads the neighbours' onward rays. So its output at n+d depends on n−d′.

I permuted the two weaker readings (vac.ts, box 16, ρ at tick 60):
- as is: ρ = .1985;
- light each dark target regardless (cone 2/tick): ρ = **.705**;
- light the point's own ways (cone 1/tick, the 11-20 "lit on the current loc" reading): ρ = **.940**.

The all-or-none neighbour check is what makes the ρ∞ ≈ .198 vacuum everything is derived from. So with G/2 as written, the vacuum's signal speed is 3 c̄. That contradicts GW170817 (|c_g/c − 1| < 1e-15) and the "heard after R−1" step in gravity.newton.

There is no fix without a rule change. A creation rule that reads and writes only one point keeps the cone at c, but it fills the vacuum. The user would have to pick a different creation rule.

## Hole 6: free body on rays vs field. NOT UNDER THE CURRENT RULES

The rays do what the rules say:
- /S.1 recoils one whole offset per ray (`s.momentum - x.ray.along`);
- /S.v steps at p/√(m²+p²), with m = rays a tick (spec).

So p random-walks as √(m·t) while m stays fixed, and v_rms → c for every body. With the hole 1 fix, dim bodies are even lighter (b=.005 gives m=.12), so they walk faster.

The field carries means only. The levels agree on ⟨p⟩: critic walk04, 12 seeds, ⟨p⟩ at t=160 = (0.4, −2.3, 0.6) ± 1.4, so 0 within noise, matching the field's 0. They cannot agree on ⟨p²⟩, which the field does not carry. "dynamics.equivalent" is a statement about means.

Minimal rule change (choice): /S.1 draws per *line*, lighting both ways of a line at once, as /2 already does. The recoil then cancels per draw, there is no walk, and the mean is unchanged. Or inertia integrates what a body sends over HOLD ticks.

## Holes 7–9: derivation honesty. DIFF WRITTEN, NOT APPLIED

/tmp/claude-1000/s/682900924797/scratchpad/fixer/prop/derivation-honesty.diff changes the following:
- **gravity.equivalence**:
  - add a note that it compares only the active side;
  - make m_i the code's (Σ b off the body, unrounded);
  - add a passive step F_B/m_i;
  - `stands` requires the passive run to be flat.

  This needs a new run `n.passive` and a flag `passiveFlat`; neither exists yet.
- **gravity.newton**:
  - "the pull falls as 1/R²" becomes "Ewald-corrected equal at 6 and 8 to X%; uncorrected γR² falls Y%; the correction assumes the law it checks; two distances, one box, no fitted exponent";
  - a note that it was measured with ν off, every g_N being ≪ a0;
  - "the solar system doesn't change" becomes "a residual a0 that does not fall off (Saturn 6.9″/cy)".
- **gravity.fall**:
  - step 1 becomes a `reading` of g_N, the sent part only, stating that with the (1 + a0/recur) branch ∫g dr diverges;
  - "checked" becomes "a quadrature of the assumed 1/R², not a measured fall".
- **gravity.metric**: B = 1/A becomes a `reading` ("assumed: no run measures B").
- **a0.measured**: the 1/√Ω_Λ step becomes a `reading` "taken from ΛCDM, not derived ... the rays a point is then fitted", and the closing line names two inputs: Friedmann's H ∝ √ρ, imported, and Ω_Λ, measured.

Not in the diff: the EVEN24 dependence, the clamps (HOLD, ±64, ±26000, 20000) and `mass:` by hand in the dynamics runs. These need runs, not wording. Rerunning lawRuns on FCC12 or CUBIC18 is the test; I did not run it.

## Holes 4 and 10: scale and binding

- **New for 4.** The code's growth inside space is not a Hubble flow. Kernel `room()`/`grown()` adds a point only where none exists, at an edge of space or a hole. Anywhere already filled it only increments `density` on the hub chain, so no hop is added between two bodies. All pair runs (wrapped boxes) therefore have H=0 between the bodies. a0.empty's H = g_net/D is a *reading* that turns density growth into length growth (L̇/L = V̇/(DV)). That supports the critic's option (a): the point growth is not a flow between bodies. Then a0's "c H" units lose their link to an expansion rate, and the a0 = .151 cH0 identification has to be dropped or rederived.
- **10.** Nothing new: s/Φ ∝ 1/r, independent of b, since shielding and mass both go as b.

## Test status

`node --test 'test/*.test.ts'` in fixer-wt, with the code diff applied: 189 tests, 178 pass, 11 fail (log at /tmp/claude-1000/s/682900924797/scratchpad/fixer/tests.log).

None of the 11 is a regression. They are:
- drawing.test.ts:11: XOR's first Vertex rule is now /t, not /M.2;
- 10 in server.test.ts: Internal Server Error, socket, 60 s timeouts.

The same 11 fail on a clean HEAD worktree, with the same names: 24 run, 13 pass, 11 fail.
