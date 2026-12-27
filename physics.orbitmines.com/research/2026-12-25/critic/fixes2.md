# Fixer, round 2 (2026-12-25)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/fixer2-wt (editor HEAD 9f0f1403, detached). fixer/fixes1.diff is applied first, and nothing is committed.
Scripts and logs: /tmp/claude-1000/s/682900924797/scratchpad/fixer2/s/
Diffs (proposed, not applied to any main checkout): /tmp/claude-1000/s/682900924797/scratchpad/fixer2/prop/
- `registry-and-theorems.diff`: the editor. Applies to HEAD (it touches none of the fixes1 files).
  - Found.fails
  - gen/site.ts and gen/written.ts
  - selfpush, waves, phase, outflow, correlation and equivalent
  - the attractor and settled error bars
  - the test
- `atom-tones-honesty.diff`: thm-wt's physics/Atom.ts and gen/orbitals.ts. Checked with `git apply --check` in thm-wt.
- `measure-mjs.diff`: a new gen/orbitals/measure.mjs. Checked with `git apply --check` in thm-wt.
- `experiments-on-fixes1.diff`: the env-switched readings I tried. A diagnostic only, not a proposal.

All runs were on the CPU.

| hole | verdict |
|---|---|
| 2 Newton I / self-push | **partly**. The own-rays half was the wrapped box (exactly 0 in open space). The vacuum half is genuine, and no reading removes it |
| 1 propagation | **not under the current rules**. New: the critic's measure can't see ballistic motion. A clean pulse confirms the result: heading goes about 1 step, then diffuses |
| 5 phase / parity | **fixed for bodies that send as the rules send** (a draw each tick): 0.256 ± 1.6% of F_on at every R. The "½" is 0.516, explained. A coherent clock is still phase-dependent |
| 6 + 3 honesty | **diffs written**: stands:false with `fails`; correlation recast as an identity; error bars from 8 seeds, 2 start RNGs and 2 starts; atom.tones null test and per-state a0; measure.mjs recovered |
| 4 hydrogen levels | **not under the current rules**. New: the rules close no loop from the cloud back to the nucleus, so there is no eigenproblem and nothing to quantise |

---

## Hole 2: Newton's first law. PARTLY

**(a) The own-rays self-push is a box artefact.**

The theorem's step 3 credits "its rays bunch up ahead … (Doppler)" with 0.0584 (rays) and 0.0847 (field). Both are in a wrapped box of 16, with only /c, /S.1, /S.v and /1 on. With no vacuum, the only thing that can meet the body's outgoing rays is its own rays coming back round the box.

Coast runs, b=1, β=.447, own rays only:

| space | field | rays |
|---|---|---|
| wrapped 16, 30 ticks | 0.0847 | 0.072 ± 0.008 (32 seeds) |
| wrapped 40, 30 ticks (nothing has come round yet) | 3.9e-10 | — |
| **open 40, 30 ticks** | **0** | **0.000** (both directions) |

So /S.1 with /S.v keeps the momentum exactly when nothing comes back. The Doppler explanation is false.

**(b) The vacuum self-push is real, and it is linear in β.**
- Field, b=.25, box 20, 200 ticks: dp/dt = 0.00216 at β=.05 and 0.00417 at β=.1. That is **dp/dt ≈ 0.043 β a tick**, an anti-drag.
- The critic's −0.0023 at β=.05 is a 30-tick artefact. In 30 ticks the body makes under two steps, so the run reads its steps, not the push. Over 200 ticks it is +0.0022.
- The β=.447 value reproduces 0.007697.

**Readings permuted** (field, coast 20 .25; log: s/perm_field.log):
- Under `carried: 'is pushed'` (the reading as written), I tried every combination of folds × meets × keeps. At β=.447 the push is 0.0053 to 0.0078; at β=.1 it is 0.0010 to 0.0018. Never 0.
- The other `carried` readings give exactly 0. That is only because they have no push at all, so no gravity either.

**"Emission in the body's own frame".** /S.1 says "what of [its step] goes along with it is not left for standing". The code reads that as one isotropic factor, m/E. I tried a per-way reading instead: send on way d with chance (1 − β·d̂) × m/E, or × 1. This removes the Doppler bunching (s/coast.ts, STAND=way|one; experiments diff).

| β | as written | (1 − β·d̂)·m/E |
|---|---|---|
| .05 | +0.00216 | +0.00076 |
| .1 | +0.00417 | +0.00131 |
| .243 | +0.0065 | −0.00032 |
| .447 | +0.0080 | −0.0016 |

The per-way reading turns the push into a drag above β ≈ .2, so the dp/dt = 0 point moves to β ≈ .2 instead of disappearing. Its own-ray runs get worse, because the uneven sending now recoils unevenly. So it is not a fix.

**"Folds counting only the body's own rays"** (fixes1's equivalence proposal): every fold the push counts is already the body's outgoing ray meeting an incoming one (Field `_sinks`: ways from a body point to a non-body point). So that reading is the code as it stands. The stronger reading, where both rays of the fold are the body's own, removes gravity. It also needs ray owners, which the levels audit excludes ("no ray owners").

**Rays level.** Neither the vacuum push nor any candidate can be resolved on the rays: 16 seeds × 200 ticks give ±0.08 against a signal of 0.008, because the recoil walk at M=2000 swamps it. The open-space own-ray zero holds on both levels.

**Why the rest is not fixable.**
- /S.v pushes a body *toward* the folds its rays take part in. A body moving through a vacuum that has a rest frame meets more of the vacuum's rays ahead than behind.
- So the push is forward at first order in β. It is the same sign as the attraction, because the attraction is the same mechanism.

**Minimal rule change (a choice, not applied).**
- Transport could count each fold on way d with weight (1 − w β·d̂). I tested it: w=1 gives −0.032 β (a drag) and w=2 gives −0.11 β. Cancelling needs w ≈ 0.57, a tuned constant the rules don't give.
- The alternative is a vacuum with no rest frame. G cannot have one, because ρ∞ is fixed per way.
- So the honest outcome is to state the failure. The diff now makes the theorem `stands: false` and gives the reason in `fails`.

## Hole 1: propagation. NOT UNDER THE CURRENT RULES (one new finding)

**New: the critic's pulse measure can't tell ballistic motion from diffusion.**
- The slab ρ∞(1 + a ûₓ) is an excess of +x rays *and* a deficit of −x rays. The deficit carries +x heading going −x.
- With only /c on (pure ballistic motion), the heading centroid therefore stays at 0.000 for all t, and the width grows as c·t (1.41 → 12.1 at t=12).
- So "centroid 0.04 c" is not evidence of diffusion.

**Clean test** (s/pulse2.ts, ONEWAY: only the +x ways are raised, box 32×8×8, field):

| t | 0 | 4 | 8 | 12 | 20 |
|---|---|---|---|---|---|
| only /c: centroid, rms | 0, 1.41 | 4.00, 1.41 | 8.00, 1.41 | 12.0, 1.41 | — |
| all rules: centroid | 0 | 0.86 | 0.94 | 1.00 | 1.09 |
| all rules: rms | 1.41 | 2.79 | 3.89 | 4.74 | 6.09 |

So the critic's conclusion holds on the right measure: the heading goes about one step, then spreads as √t.

**Readings** (same clean test):
- `folds` and `grows` give identical results.
- `meets: 'on a point too'` is worse (centroid 0.03).
- `holds: 'many'` and `'xor'` are refused by the field level.

**Rules dropped** (a diagnostic, not a fix), centroid at t=12:

| dropped | none | /t | /2 | /1 | /t and /2 | /t and /1 |
|---|---|---|---|---|---|---|
| centroid | 1.00 | 1.22 | 2.93 | 3.69 | 3.39 | 7.24 |

/1 and /2 each stop the heading; /t barely matters. What does it is the settled vacuum's meetings at ρ∞ ≈ .2, which /1 + /2 fix (the attractor, F(0) = 1). A dim vacuum cannot be reached.

**Rule change needed (choice).** A conserved ray count, or a /1 that hands the heading on rather than folding it. Either is a new rule, as round 1's heading-flux note already said.

## Hole 5: phase and parity. FIXED FOR RATE SENDING (the rules' own /S.1 draw)

`when: 't % 2 < 1'` is a clock the setup imposes. The rules send by a draw each tick: Kernel `spare` is rnd < stand, and spec §2 says mass is "how often per tick". With independent draws, ⟨b_A(s) b_B(s+R−1)⟩ = b̄_A b̄_B at every lag. That is the theorem's own step 3.

Run (s/phase.ts, field, box 20, as gravity.phase; the rate case has each body at .02 every tick):

| R | in | out | (in+out)/2 | **rate** |
|---|---|---|---|---|
| 4 | −0.172 | 0.688 | 0.258 | **0.256** |
| 5 | 0.549 | −0.032 | 0.259 | **0.255** |
| 6 | 0.029 | 0.487 | 0.258 | **0.255** |
| 7 | 0.435 | 0.079 | 0.257 | **0.259** |

- The rate case spreads by 1.6% across R, and has no phase and no parity dependence.
- **The "½" is 0.516.** At half the brightness the pull is 1.03 × ¼ (b^(2−ε) saturation). That is where the 3% comes from.
- The diff adds a `rate` run to the phase survey, prints 0.516 rather than ½, and states the result.

**Not fixed.** A body that *is* a coherent clock, such as the hydrogen nucleus's P=20 schedule, still couples according to lag mod P. That is genuine for coherent schedules.

## Holes 6 and 3: honesty. DIFFS WRITTEN (registry-and-theorems.diff, atom-tones-honesty.diff, measure-mjs.diff)

**Registry.**
- `Found.fails?: string`. A confirmed failure now has `stands: false` and a reason.
- gen/site.ts writes `standing: stands && !fails` and `missing: [fails]`, so the article registry needs no type change.
- gen/written.ts prints a `> fails:` line.
- These now stand false, each with its reason:
  - dynamics.selfpush;
  - gravity.waves;
  - dynamics.outflow: "the rays' scatter (up to 160% of the field) is as large as what is checked, and the rays lie above the field at every radius (1.5 to 2.6 times)";
  - dynamics.equivalent, which follows from outflow.
- The test becomes "stands or says why it fails" (test/derivation.test.ts).

**dynamics.correlation.**
- The line and the step are now marked as an identity.
- `says` explains that c± are read off the same rays, so the balance holds by construction. The 0.1% only tests that F is straight over 0.001, and nothing about why the ways are correlated is derived.

**Error bars** (s/rho.ts, box 12, ticks 40–80, 8 seeds each):

| start | RNG | ρ_rays | per-seed sd | τ_autocorr |
|---|---|---|---|---|
| .02 | hash | 0.19921 ± 0.00027 | 0.00076 | 1.95 |
| .02 | xorshift | 0.19878 ± 0.00028 | 0.00078 | 1.99 |
| .9 | hash | 0.19885 ± 0.00032 | 0.00091 | 1.89 |
| .9 | xorshift | 0.19910 ± 0.00020 | 0.00056 | 1.67 |

- Pooled over the 32 runs: **0.19899 ± 0.00013**.
- The RNG family and the start each differ by about 1σ, so neither is significant.
- The theorem's 0.1996 ± 0.0002 is exactly hash seeds 1–3 (0.1993, 0.1999, 0.1995). A 3-seed sample sd understates the error.
- The critic's 4σ comes from that understated error, not from a start effect.
- The drift ρ_rays − ρ∞ = 0.0011 ± 0.00013 is significant, at 8σ.
- The diff:
  - attractor: 8 seeds, half laid by a second RNG;
  - settled(): 4 seeds, with `err`;
  - correlation: prints ± and the seed count.

**atom.tones** (tested on the stored responses in thm-wt).
- **Null test.** `atom().nulls` runs the theorem's own fitter on 8 targets that are not hydrogen, on l=0 and l=1. 11 of 16 fit no worse than the worst hydrogen state (two-tone 0.153). The ones that fail are 1/r², a bump at 5, and cos(πr/2.4)e^(−r/6): each changes faster than the field resolves.
- **Per-state a0 = 2·scale/n**: 1s 3, 2s 0.9, 2p 0.75, 3s 0.946, 3p 0.3, 3d 0.333, 4s 0.962, 4p 0.326, 4d 0.15, 4f 0.188 steps.
- **One common a0** fits just as well: medians 0.0315, 0.029, 0.023 and 0.031 at a0 = 0.5, 0.7, 0.9 and 1.2.
- `says` now opens "the field's bandwidth, not hydrogen: …" and states the radii.
- "exact · what adds" becomes "computed, to about 7%" (1.86×, and /1 at the sign turns).
- The header text "nothing about hydrogen is put in" is corrected to "R_nl is the target, each state at its own radius".
- The relative `stands` is unchanged, because the claim about S still holds; the says no longer implies it is hydrogen.

**measure.mjs.**
- It is in neither worktree, nor anywhere on disk.
- It is recovered from scratchpad/bb/bench2.ts `measure()`, with the exact configurations from scratchpad/hy/measure48.sh:
  - XOR+XOR, ways 48, fine 2, N=41, open ends, start .2, carried 'goes along', nucleus r<.7, sending once at t=40;
  - Y and the projection for 00, 10, 11, 20, 21, 32 and 00big.
- The output format matches R_00.json exactly (bin {NB 100, RM 10}, rows from 41, space {48, 2, 41}).
- It runs the Field on the CPU, so it is also the CPU cross-check the critic's #7 asks for.
- A smoke run at N=9 works.
- A full R_00 CPU rerun (N=41, ticks to 55) is running in the background (PID in fixer2/measure/pid, about 70 s a tick). It was not finished when this was written, so there is no comparison yet.

## Hole 4: hydrogen levels. NOT UNDER THE CURRENT RULES (one new structural point)

- A nucleus's sending (brightness, schedule and P) is given. No rule sets it from what arrives back at the nucleus. So there is no self-consistency condition, no eigenproblem and nothing to quantise.
- The stored fits confirm that no period is preferred. The free fit is 0.148 worst at every P = 16, 20, 24 and 30, and the two-tone medians are 0.0965, 0.074, 0.0745 and 0.0755.
- The field's tones are damped diffusive waves, with half-wavelength growing as √P, so a continuum.
- **Rule change needed (choice):** a loop that sets the sending from what returns. For example, /S.1's chance depends on the polarity arriving at the body. Only then could there be discrete periodic solutions, and only then is a 1/n² ordering even a question.

## Test status

`node --test 'test/*.test.ts'` in fixer2-wt, with fixes1 and registry-and-theorems.diff applied:
- First run, before the test update: 189 tests, 177 pass, 12 fail. The new failure was "every theorem of G stands", which is expected, since failures now stand false. The test was updated to "stands or says why it fails"; test/derivation.test.ts now passes 5/5.
- Full rerun after the update: **189 tests, 178 pass, 11 fail**. The 11 are the same as on HEAD (drawing.test.ts:11 and server.test.ts at 64, 72, 82, 111, 125, 142, 152, 163, 169 and 176), so there are no regressions. Log: /tmp/claude-1000/s/682900924797/scratchpad/fixer2/tests2.log.
- The R_00 CPU cross-check (PID 432329, still running at handback) writes /tmp/claude-1000/s/682900924797/scratchpad/fixer2/measure/R_00_cpu.json. Compare its rows 41–55 with thm-wt gen/orbitals/R_00.json, or stop it by that PID.
