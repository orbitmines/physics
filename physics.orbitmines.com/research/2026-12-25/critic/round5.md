# Critic, round 5 (2026-12-25)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/critic5-wt (editor main 3556e817, detached, node_modules symlinked, no edits).
- Scripts and logs are in /tmp/claude-1000/s/682900924797/scratchpad/critic5/s/ (each `x.ts` has its output in `x.log`).
- CPU only. "Field" means `new Field(w, true)` (ν off) unless marked ν on. Boxes are wrapped, EVEN24.
- Every number was run, except where marked "read off".
- Skipped: em.pass steering (another fixer has it), and everything already in rounds 1–4.

Ranked by severity.

---

## 1. FATAL: a0/c̄H0 = .054 divides a per-point rate by the observed H0, which is a fractional rate. Done consistently, the ratio is the world's age in ticks, and a0.measured's premise can never be met

**Claim** (derivations/G.md a0.empty, steps 6–7; a0.measured).
- H = g₊/D "read per point", so a0/c̄H = 1 − χ = .062 "per point, at any time".
- The same step admits that space grows as 1 + g₊t, so the fractional rate falls as 1/(Dt).
- The films then use a0 = .0543 · c · H0, with H0 = 70 km/s/Mpc measured (session/Sky.ts:101).

**The hole.**
- H0 is measured as ȧ/a: recession speed over distance, a fractional rate. The rules' fractional rate is H(t) = g₊/(D(s₀ + g₊t)).
- a0 is constant: the S hold reads it locally as wdark·fresh/3 (Field.ts:183), and it is .01557 step/tick² at every tick.
- So the dimensionless ratio the article quotes is really a0/(c̄H(t)) = (1 − χ)(s₀ + g₊t) = .062·(1 + .754t).
  - It equals .062 only at t = 0. It is 18.8 at t = 400 ticks, which is the settle time vacuum() itself uses.
  - It can never be .054, nor the observed ~.18 (that would need t ≈ 2.5 ticks).
  - No tick length enters: the ratio depends only on the age counted in ticks.

**Run** (s/hfrac.ts, the Derivation.ts setups: empty vacuum against an eighth of the points at b = .2, box 4):

| t (ticks) | per-point growth, matter / empty | fractional H, matter / empty | 3tH (empty) |
|---|---|---|---|
| 2 | 1.106 | **1.156** | .60 |
| 5 | 1.255 | 1.152 | .79 |
| 20 | 1.2595 | 1.042 | .94 |
| 100 | 1.2595 | 1.0085 | .99 |
| 400 | 1.2595 | **1.0021** | 1.00 |

- The per-point ratio is the one a0.measured interpolates to 1.208 = 1/√Ω_Λ (Derivation.ts:217, `H: m.grows / v.grows`). It is a constant.
- The ratio of the rates we actually observe goes to 1 as 1/t. It never reaches 1.208 at any t; its peak is 1.156 at t = 2.
- So "our world grows 1/√Ω_Λ faster than its vacuum alone would" is impossible under the rules after the first couple of ticks. The 0.49 rays a point and the .0543 have no counterpart in the world as the rules make it.
- The article's open item "Hubble tension" (Physics.tsx:540: H grows with the matter where it is measured) rests on the same per-point ratio. As a fractional rate, matter's effect on H fades as 1/t.

**What a fix needs.**
- Either compare a0 with the fractional H and report a0/c̄H as a function of age (and say that it is not a constant of the rules),
- or derive why the observed H0 should be the per-point rate (which no recession measurement reads).
- Fixes 1 found that growth adds no distance between bodies, so no run has ever measured a recession. That is the observable to build.
- The rule change that fixes 4 offers ("a point creates once for every point it stands for") would make H constant. Until the user picks it, a0.measured should not stand.

## 2. FATAL: the rules' cosmology is a ∝ t^(1/3). It decelerates (q = 2), and its age is 4.7 Gyr

- The derivation's own steps say: V ∝ 1 + g₊t (step 7) and L̇/L = (1/D)V̇/V (step 4). So a ∝ t^(1/3) and H = 1/(3t).
  - Then q = −äa/ȧ² = **+2**, a stiff-matter-like, strongly decelerating universe. Type Ia supernovae give q0 ≈ −0.55.
  - The age is t0 = 1/(3H0) = 13.97/3 = **4.66 Gyr** at H0 = 70. That is younger than the oldest stars (~12–13 Gyr) and barely older than the Earth (4.54 Gyr).
  - The run above confirms 3tH → 1.00 (s/hfrac.log).
- The article uses Ω_Λ = .685, a ΛCDM number, as "the one measured input" (Derivation.ts:61, Physics.tsx a0 section). It also cites Genzel's discs "from ten billion years ago". Both belong to an accelerating universe 13.8 Gyr old, which the rules do not make.
- This is a referee's first-page rejection: "a0 ≈ cH0" is the theory's headline, and the H of the same theory is off in sign of acceleration and by 3× in age.

**What a fix needs.** Either a rule for which V̇ ∝ V (fixes 4's offered G/2 change: that gives de Sitter and q = −1, with no matter era), or an honest statement in the article that the rules make a t^(1/3) world and so cannot be held to H0 or Ω_Λ.

## 3. FATAL: light has two speeds. On EVEN24 a ray on a face-diagonal way goes √2 steps a tick, and one on an axis way goes 1

- Geometry.ts:24–25: EVEN24's ways are the 12 face diagonals (1,1,0) and the 6 axes twice. /c is ρ(x, d) ← ρ(x − d, d): one way a tick, whatever the way's length.
- Run (s/lightspeed.ts; /c only, one ray, 10 ticks):
  - way (1,0,0) reaches (10,0,0), so **1.000 a tick**;
  - way (1,1,0) reaches (10,10,0), so **1.414 a tick**.
- Bodies do not have that freedom. The move kernel (Kernel.ts:830–850) advances by p/√(m² + p²) in Euclidean steps, with `stepsq` the way's length². So a body's top speed is 1 in every direction, while light along a face diagonal is √2. The invariant speed differs by 41% between directions.
- Everything that uses "a ray goes a step a tick for everyone (G/c)" assumes one isotropic c̄. That covers gravity.metric step 6, the Doppler of step 4 (measured along x only), gravity.deflection, gravity.clock's √(1 − β²), and the "heard after R − 1 ticks" of gravity.newton (along x only).
- Michelson–Morley-type bounds on Δc/c are ~1e-17. Here it is 0.41.
- With all rules on, the field's early front (s/cone2.ts) is muddled by the known creation chains (round 1 #5). But the settled excess at R ≈ 8.5 is still direction-dependent: R²·excess = .092 along an axis, .128 on a face diagonal, .076 on a body diagonal.

**What a fix needs.**
- A ray's step must cover the same length on every way. For example, rays on a way of length ℓ move with chance 1/ℓ a tick, or the way set is all one length.
- This is a rule or space question, not a lattice pick. The user has ruled out offering lattices, so it needs wording in the rules.

## 4. SERIOUS: SPARC on a0 = .0543 c̄H0 is 0.113 dex off, 14% low throughout, and Tully–Fisher is off by 0.56 dex. The article's 0.089 was never a test of the a0 derivation

Run (s/sparc.ts, the same sample, Υ, fit grid and ν as session/Galaxies.ts `sampleOff`; 3166 radii):

| a0/c̄H0 | a0 (m/s²) | rms, nothing fitted | rms, Υ D i fitted | mean log(v/v_obs) | outer 3 radii |
|---|---|---|---|---|---|
| 0 (Newton) | 0 | .262 | .157 | −.214 | −.307 |
| **.0543 (now)** | 3.69e-11 | **.113** | .062 | **−.066** | **−.079** |
| .062 (empty) | 4.22e-11 | .108 | .060 | −.058 | −.068 |
| .136 | 9.25e-11 | .088 | .056 | −.004 | .001 |
| .151 (old) | 1.03e-10 | .088 | .056 | +.004 | .011 |
| .165 | 1.12e-10 | .089 | .057 | +.011 | .019 |
| .2 | 1.36e-10 | .092 | .058 | +.025 | .037 |

- With the current a0, every speed is ~14% low (17% in the outskirts), a systematic bias, not scatter.
- **Baryonic Tully–Fisher** (s/btfr.ts, Lelli+2019, v⁴ = G M a0): median log(M_obs/M_pred) = **−0.56 dex** at .0543, against −0.12 at .151.
- Read off v ∝ a0^(1/4): the Milky Way's flat ~220 km/s becomes about 170 km/s (observed ~230). The films were not rerun. The Andromeda "bound" claim, with a weaker pull, is unchecked.
- **The 0.089 never tested the derivation.**
  - The rms is .088–.092 for every a0 from .136 to .2. It is a property of the simple ν function with an a0 anywhere in the observed band.
  - And .165 was picked from 9 permuted readings because it fell in that band (spec/answers.md 12-23, "a0's factor, permuted": "Kept if in the measured band .13–.22"). That is a fit to the data, presented as "Nothing is fitted" (Physics.tsx, "Against what's measured").
  - Now that the rays' bookkeeping removed the factor that put it in the band, nothing of the rules' a0 agrees with galaxies.
- Stale text:
  - Physics.tsx ("this is off by 0.09");
  - session/Galaxies.ts:23 ("a0 = .165 c H0");
  - session/Discs.ts:22 (comment "H the net growth").

**What a fix needs.**
- Restate the SPARC, Tully–Fisher and Milky Way numbers at .0543, or drop them.
- Report the a0 sensitivity table above, so that "0.09" is not read as evidence for the derivation.

## 5. SERIOUS: the a0 the S hold reads depends on the pulled body's own brightness, so free fall in the root regime depends on what a body is made of

- Field.ts:183 (`_pushed`): a0 = the mean of wdark·fresh/3 over the points next to the body. The body's own rays light those points' ways, so they block creation there.
- Run (s/locala0.ts; box 16, settled vacuum, field):

| | a0 read | / dark body |
|---|---|---|
| dark body | 1.5575e-2 (= (1 − χ)g₊/3 exactly) | 1 |
| own brightness .1 | 1.5455e-2 | .992 |
| .25 | 1.5057e-2 | **.967** |
| .5 | 1.3848e-2 | .889 |
| 1 | 1.0351e-2 | **.665** |
| a dim body with a b = 1 neighbour 3 steps off | 1.5624e-2 | 1.003 |

- Every lattice pull is in the root regime (answers 12-23: a0 ≫ every pull), where g = √(g_N a0). So a b = 1 body falls √.665 = **.815** as fast as a dim one: an 18% violation of the equivalence principle. It is 1.7% at b = .25.
- That is the very reason answers 12-23 rejected option (a) ("k follows the pulled body's brightness … not universal: out"). The reading that was adopted ("the vacuum it meets") has the same flaw, only smaller.
- The films and SPARC don't see it, because they use one constant a0 (Sky.ts:101). So the galaxy pictures do not run what the rules' S hold does.

**What a fix needs.** Read a0 from the vacuum excluding the body's own rays (but no ray owners is the user's rule), or show the dependence vanishes for real bodies, or add a WEP test with ν on, at two brightnesses and equal pull.

## 6. SERIOUS (code ≠ rules): a body sends on the ticks it steps. `spare` is lowered as a coin, not as "not stepped"

- Source.ray:21 (physics repo): `spare (): boolean => !this.stepped`. answers §5: "Whenever one moves, one cannot emit". gravity.mass step 3: "on those ticks it sends nothing".
- Kernel.ts:208 lowers `spare` as `rnd < stand[s]`, a fresh coin with chance m/√(m² + p²), independent of whether the body stepped.
- Run (s/spare.ts; only /c, /S.1, /S.v, dark start, so the lit count rises by exactly what is sent; 8 seeds × 40 ticks):

| β | rays sent a tick on ticks it stepped | on ticks it stood |
|---|---|---|
| .447 | **10.67** (144 ticks) | 10.34 (176) |
| .707 | **8.33** (224) | 7.41 (96) |
| .894 | **5.30** (288) | 3.56 (32) |

- The rule says the first column is 0. The mean rate comes out right, so gravity.clock's numbers survive. But the mechanism the article gives for GR ("only standing does it send") is not what runs.
- 3556e817's `stand = 1024` for a held body is justified in its comment by "Source.spare: not stepped". That is a third semantics: moving bodies get a coin, held bodies get "not stepped".

**What a fix needs.** Lower `spare` as `moved[s] == 0` from the same tick (or say why a coin is the rule's reading), then rerun gravity.clock, dynamics.clock and selfpush (the bunching ahead changes if sending and stepping are exclusive).

## 7. SERIOUS: contact after 3556e817. No two bodies share a point, but resting bodies store momentum without bound, and a dilute gas jams

- **No overlap.** s/crowd.ts: 40 bodies (single points and 2-point bars) at |p| ≈ 3000, 300 ticks, on the rays and on the field. Points held 60/60 every tick, no body off its size.
  - The claim kernel gives each point one landing, and `_ahead` refuses a point another body holds (Kernel.ts:865–905). So it is safe by construction.
- **A body resting on another stores momentum** (s/rest.ts). A at (−1,0,0), m 2000, b .25; B a fixed 5-point cross at the origin, b 1:

| t | p_A, ν off | p_A, ν on (as the films run it) |
|---|---|---|
| 100 | 7 | 45 |
| 200 | 15 | 117 |
| 400 | **30** | **292** (β it "has" .144) |

  - A never moves, and stand stays 1024. With ν on it grows faster than linearly: the store holds the pull and hands it on again.
  - When B is taken away, A goes 1 step (ν off) or **4 steps in 20 ticks** (ν on). It falls with everything it rested through, so a book lifted off a table shoots off.
  - Fixes 4 saw p grow in a head-on collision. This is the general case: any supported body (a planet's crust, a star's interior) charges up without limit.
- **A dilute gas freezes.** In crowd.ts (6% of the points filled), the share of body-ticks blocked over ticks 200–300 is **94% on the rays** (3758 of 4000) and 97% on the field, while the mean |p| stays at 2977 (β ≈ .83). Momentum is never exchanged, so there is no pressure, no equation of state and no thermal equilibrium. Every pair that ever meets head-on sticks for good.

**What a fix needs.** This is the contact-rule choice fixes 4 put to the user: (a) hand on the momentum, (b) lose it, or (c) trade places. Add these two runs as its acceptance tests: a resting body must not charge up, and a dilute gas must not jam.

## 8. MINOR: gravity.clock says "= √(1 − β²)", but the deterministic field is 1.6–4.3% below it, and the gap grows with β

- G.md gravity.clock step 4 (field, no noise): .88 / .686 / .428 against .894 / .707 / .447 at β = .447 / .707 / .894. That is −1.6%, −3.0%, −4.3%.
- The field has no scatter, so this is a real deviation. It is probably the body walking into its own rays ahead (ε(1 − ρ)). The theorem line states an identity.
- Held clocks (moves: false, or held up after 3556e817) keep stand = 1024 for good (World.ts:175, Kernel.ts:950). Their sending rate never sees Φ, and rays carry no phase, so a far receiver sees z = 0 exactly. This adds to round 3's "held clocks see no shift": the gravity.metric/redshift step 5 has no counterpart in the code at all.

## 9. MINOR (statistics honesty)

- **dynamics.attractor**: from six starts the rays come to .1984–.1996, with quoted ±.0002–.0007 from **3 seeds**. The starts differ by up to ~5σ of their own errors, yet the theorem says "every start falls into it". (Round 2 #6 flagged the ρ∞ precision; this is the start dependence, still in the theorem.) A ± from 3 seeds is not a usable σ.
- **dynamics.wind**: "lit more than one at rest … on both levels". But on the rays at a = .3 it is .1997 ± .0004 against .1999 ± .0005, the opposite sign.
- **dynamics.selfpush**: "on the rays as on the field" with .146 ± .03 (rays) against .0348 (field) in the settled vacuum, 4.2× apart (3.7σ). The article's "53σ" (Physics.tsx:528) is stale: it is now .0596/.0009 = 66σ.
- **gravity.clock** (item 8) and **gravity.newton**'s Ḡ (two distances, known) are approximations written as equalities.
- No σ in the editor is computed across seeds of a deterministic run. The field's ± is 0 by construction (Survey.ts:107 `err: 0`), so the deterministic-seeds trap of g-theory-deterministic-across-seeds does not occur here. Note that since fixes 4 the field's move kernels draw with the world seed (Field.ts), so the field is no longer seed-independent where bodies contest a point.

## Checked and not a hole

- **1 − χ is well defined and the same on both levels.** wdark's mean is .06199 in every pass of the tick (s/chi.ts). It is not (1 − ρ)^24 (.005); it is what the /2 kernel counts. Fixes 4's rays give .0634–.0649. With matter it falls smoothly (.0607 → .0496).
- **Two bodies never share a point** (item 7, both levels, 300 ticks).
- **The local a0 equals (1 − χ)g₊/3 to 5 digits** next to a dark body (1.5575e-2 against 1.5574e-2). The S hold reads what the derivation says.

## Processes

All my runs were foreground and have finished. Nothing is left running. The worktree has no edits. Remove it with `git worktree remove --force /tmp/claude-1000/s/682900924797/scratchpad/critic5-wt`.
