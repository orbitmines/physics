# Critic, round 1 (2026-12-25)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/critic-wt (editor HEAD 9f0f1403, detached). Scripts and logs: /tmp/claude-1000/s/682900924797/scratchpad/critic/s/.
CPU only, field = `new Field(w, true)` (sent, ν off) unless noted, EVEN24, wrapped boxes. All numbers below were run unless marked "derived".

Ranked by severity.

---

## 1. FATAL: free fall is not universal (WEP fails by O(1), and by sign)

**Claim.** How fast a test body falls depends on how bright it is and how big it is. The gravity.equivalence theorem proves something else: it compares the *source* outflow Φ0 with b·DEG, and never measures the passive side or the inertial mass the code actually uses.

**Where.**
- World.ts:183-190: `of.mass = max(1, min(20000, round(Σ bright over ways leading OFF the body)))`. The inertial mass is an integer, clamped to at least 1, and it counts **surface** ways only.
- Kernel.ts:806-815 (move): this `mass[s]` is the m in v = p/√(m²+p²).
- Derivation.ts:379-389 (gravity.equivalence): it uses m_i = b·DEG (continuous) and only one-point bodies.

**Tests.**
- (a) `wep.ts 16 6 .1 <bB...>`: A at b=.1 held, B at 6. Pull on B is "A on" minus "A dark". Acceleration = F/m_i(code):

  | b_B | 0 | .005 | .01 | .02 | .04 | .08 | .16 | .32 | .64 |
  |---|---|---|---|---|---|---|---|---|---|
  | m_i | 1 | 1 | 1 | 1 | 1 | 2 | 4 | 8 | 15 |
  | a (1e-6/tick) | **−0.62** | 0.17 | 0.96 | 2.46 | 5.30 | 5.14 | 4.49 | 3.31 | 1.86 |

  At the same place, accelerations differ by 30× and change sign: dark bodies are pushed away. Even with the theorem's own m_i = 24b, a/m varies 4× (1.4 to 5.5e-6). Eötvös η ~ 1 (bound 1e-15).
- (b) `ball.ts`, `ballflow.ts 20 .04 ...`: solid balls at b=.04. The gravitational mass (outflow Φ0, box-corrected) is ∝ points: 0.27, 5.48, 23.7, 52.4 for 1, 19, 81, 179 points. The inertial mass is 1, 10, 25, 44, which goes as points^(2/3) (and at b=.5 as 12, 120, 312, 552, 948, so m/n^(2/3) ≈ 17 for all sizes). So m_g/m_i = 0.27, 0.55, 0.95, 1.19, growing ∝ n^(1/3): big bodies fall faster. Also mass ≤ 20000 is a hard cap, and |p| ≤ 20000 at setup.

**What a fix must do.**
- Use one inertial mass that the rules derive. The same quantity must set the passive pull and the active outflow, for every brightness and size.
- Show that a(b_B, n_B) is flat to the precision the theorem claims.
- gravity.equivalence must measure the passive side and use the code's m_i.

---

## 2. FATAL (EM): no like-repel / unlike-attract, the charge sign does nothing, and a lone + charge propels itself

**Where.**
- XOR.ray /M.1: alike bounce, opposite annihilate.
- XOR+XOR.ray /c: steered by charge.
- ElectroDynamics.ts has no force-law theorem at all. em.cloud only shows a density cloud.

**Tests.** `coul.ts`: mixed pull (both send, less each alone, plus neither), Ewald-corrected K = γR²/images, b=.1, box 16.
- XOR, polarity (+,+) or (−,−): K = +0.051 (R=4), +0.054 (R=6). This is **attraction**.
- XOR, polarity (+,−): K = +0.111 (R=4), +0.099 (R=6). Also attraction, 2× stronger.

  So like polarities attract, and there is no Coulomb repulsion. The "EM" is a second gravity with a sign-dependent strength.
- XOR+XOR, polarity (+,+), charges 0: K = +0.071. With charges (+,+): mix = −0.001646. With charges (+,−): mix = −0.001627 (the same to 1%). The charge sign does not enter the two-body force. Any charge turns attraction into an equal repulsion.
- `selfq.ts 12`: **one XOR+XOR body alone**, b=.1, at rest in the settled vacuum. Push per tick:
  - q=+1: (−8.7e-5, 0, 0), for either polarity.
  - q=−1: ~1e-8.
  - q=0: ~1e-9.

  A positive charge accelerates itself along −x, a fixed lattice axis. That is C and P violation plus self-propulsion, 10× larger than the pair forces. It looks like an asymmetric "next way round" in steering (steer_to / the handedness of `x.steered`).

**What a fix must do.**
- Steering must be mirror-symmetric, so a lone charge feels zero push for both signs.
- The pair force must flip sign with q_A·q_B, and like charges must repel.
- An em.force theorem must show the sign rule and the R dependence.

---

## 3. FATAL (EM): charge is not conserved, on both levels

**Claim.** Net polarity in an isolated box decays after the sources stop. em.pass prints this (/c steered: ΔΣp = −0.00488 per pass) as "agrees with the field", but it is a conservation violation. Static sources also inject charge without limit (/S.1: ΔΣp = ΔN). So the steady cloud is a creation and destruction balance, not Gauss.

**Test.** `pol.ts XOR 12 30 field|rays`: a + nucleus at b=.5 for 30 ticks, then dark. Net polarity (f2 − f0):
- Field: 236 at switch-off, then 206 (+5), 170 (+10), 138 (+20), 106 (+30), 81 (+40). It decays with τ ≈ 37 ticks.
- Rays: 401, then 355 (+5), 276 (+20), 181 (+35).

**What a fix must do.** Σ polarity (and Σ charge) must be exactly invariant under /M.1, /c (both the merge and the bounce), /t and /M.2, checked exactly as heading.kept is. Emission must pay charge from the source. Without this, a 1/r² Coulomb field is impossible: there is no conserved flux.

---

## 4. FATAL (internal): the theory's own expansion rate forbids any bound orbit

**Derived from the theory's own numbers, no SI.**
- a0.empty: H = g_net/D = 0.2839/3 = 0.0946 per tick.
- gravity.newton: Ḡ = 4.46e-4.
- gravity.metric: a fully lit point has m̄ = 6.65, so Ḡm̄ = 2.97e-3.
- A mass binds only where Ḡm/R² > H²R (the de Sitter turnaround). That gives R_ta = (Ḡm̄/H²)^(1/3) = **0.69 steps** for the brightest possible point. Even with the MOND branch (a0 = 0.0156): R = √(√(Ḡm̄a0)/H²) = 0.87 steps.
- For a fully lit solid ball of n points, R_ta/r_body = 1.12. Nothing farther out than 12% of the body's own radius is bound.
- Every Newton pull the theorems measure (R = 4–12) is a pair receding at H·R = 0.4–1.1 c, if the growth is real and local.
- The pair runs use a fixed box and never include the expansion that a0.empty calls the world's H.

Separately, the Newton regime of a b=.04 point (g_N = 3e-6) is 5000× below a0. So every "Newton" measurement is deep in the regime where the theory says g = √(g_N a0), which is hidden by running with ν off.

**What a fix must do.** Either:
- the point growth is not a Hubble flow between bodies, and then a0.empty/a0.measured lose their H; or
- H must be ~1/(age) ≪ every dynamical rate.

The fixer must pick one, and show a bound two-body orbit with expansion on.

---

## 5. SERIOUS: signals outrun c (the causal cone is set by /2, not /c)

**Claim.** Creation reads the neighbour's rays (T_d) and writes the neighbour's rays, and rules are flushed in sequence within a tick. So a perturbation spreads 2–3 coordinates a tick, while a ray goes 1 along x. This contradicts fact (3), "a discrepancy spreads at c", and the "heard after R−1, a step a tick" step in gravity.newton.

**Tests.**
- `front2.ts 20`: a source switched on at t=1 against a dark twin. Ray-count change at x = 2, 4, 6, 8:
  - With /c and /S.1 only: the front reaches x = 2, 4, 6, 8 at t = 3, 5, 7, 9.
  - With all rules: x=6 changes at t=3 (4.9e-5), and x=8 at t=4 (1.4e-6). By t=5, x=8 already holds 5.4e-5, about 15% of its later level, 4 ticks before any ray could get there.
  - Without /2 the cone is c again.
- `front.ts 16`: apparent front speed 2–2.8 coordinates per tick along x, (110) and (111).
- `off2.ts 20 6 50`: the pull on B rises 2.4% (6× the 0.4% noise) one tick before light time, after A goes dark.

**What a fix must do.** No rule may write a place that depends on state more than one hop beyond where a ray could have carried it in that tick. For example, creation must read only its own point's rays (or the `was` state), and the passes must not chain within a tick. Then show the front at 1 hop a tick with all rules on.

---

## 6. SERIOUS: the discrete and continuous levels disagree on a free body

**Tests.** `walk.ts .04 - 160 N [field]`: one free body (moves:true), b=.04, so the code sets m_i = 1, in the settled vacuum, box 12.
- Field: p = (0, 0, 0) for all 160 ticks. The body never moves.
- Rays, 12 seeds: |p| = 3–11 by t=40–160, so v = p/√(1+p²) ≈ 0.95–0.995c. The body crosses the box every ~10–20 ticks.
- b=.4 (m_i = 10): |p| up to 19, so v ≈ 0.86c.

Each emission recoils one whole offset onto an integer mass of 1, and this random walk exists only on the rays. Also dynamics.selfpush itself prints rays 0.152 ± 0.03 against field 0.0348 (4.4×) "in the settled vacuum". dynamics.equivalent ("rule by rule the field is the mean of the rays") is a per-pass statement, and does not carry over to multi-tick body observables.

**What a fix must do.**
- Per-ray recoil must be ≪ mass (a mass far above one ray offset, derived not given by hand), or the field must carry the recoil noise.
- A theorem must compare ⟨p²⟩(t) of a free body on both levels.

---

## 7. SERIOUS: 1/R² rests on the box model; raw data fall faster, and the theorems use two different box models

**Where.**
- Derivation.ts:228 and :520: Ḡ from R = 6 and 8 only, box 20, Ewald `images` = 0.85 and 0.596.
- outflow.kept uses a different box law, Φ0(1 − (2R+1)³/N³).

**Test.** `aniso.ts 28 .04 4,0,0 8,0,0 12,0,0`: box 28, mixed γ.
- γR² = 0.0701, 0.0587, 0.0300. Raw exponents: 2.26 (R 4 to 8), 3.4 (R 8 to 12).
- Ewald-corrected K = 0.0710, 0.0672, 0.0629. That declines monotonically, 11% over R 4 to 12: an exponent of 2.11, or a Yukawa with λ ≈ 66 steps.
- With the theory's own outflow.kept correction instead, K = 0.0725, 0.0757, 0.104, which rises 43%.

The "1/R² to 7.5%" claim depends on which image model is chosen, and at R=12 the correction is half the signal.

Anisotropy (box 20, Ewald along the separation): K(6,0,0) = 0.0738, K(4,4,2) = 0.0736, K(3,3,3) = 0.0741, but K(4,3,0) = 0.0673 against K(5,0,0) = 0.0755. That is 11% lattice anisotropy at R=5 (minor).

**What a fix must do.** Measure where images are under 5% (N ≥ ~6R, or open or absorbing ends), at four or more distances, and fit the exponent with an error.

---

## 8. SERIOUS (overreach): gravity.fall, metric, deflection and horizon drop the a0 term that gravity.newton asserts

**Where.** G.md gravity.fall step 1 cites gravity.newton as g = Ḡm̄/R². But gravity.newton's headline is g = g_N(1 + a0/recur), which goes as √(g_N a0)/R far out. With that g:
- Φ = ∫g dr diverges logarithmically;
- β² = 2Φ from infinity is infinite;
- A = 1 − 2Φ goes negative at finite R for every mass. With the numbers above, for b=.04, A < 0 within a few steps.

The "checked" step (0.000296996 vs Ḡm/R) is a quadrature of the assumed 1/R², not a measured fall. The metric, and the 1919 and shadow results built on it, therefore use a force law that the theory says is wrong at those g.

**What a fix must do.**
- Derive the fall from the code's actual pull (ν on), or show that ν vanishes for light and falling bodies.
- Measure a fall on the field (drop a body, record β² against R) and compare it with 2Φ.

---

## 9. SERIOUS: hidden fitted inputs and a lattice choice in the cosmology and the pull

- a0.measured: H/H_empty = 1/√Ω_Λ is Friedmann (ΛCDM), imported. The theory never derives a Friedmann equation. "0.83 rays a point" is then chosen to hit 1.208, which is one fitted parameter.
- Field.ts `_pushed`: `vac = wdark·fresh/3` (D written in).
- Kernel.ts:744 and :767-784: HOLD = 256, kick clamp ±64, h clamp ±26000.
- World.ts:175: mass ∈ [1, 20000], momentum ±20000.
- `mass:` given by hand in every dynamics run (M = 2000 in sends/doppler/clock). That masks problems 1 and 6.
- EVEN24 is a designed lattice: the 6 axis ways are doubled so that the fourth moments are isotropic. ρ∞, κ, Ḡ and ℓ all depend on it. This runs against "never a lattice model" and "DEG is dynamic". Test: rerun ρ∞, κ and Ḡ on FCC12 and CUBIC18; if the numbers move, the "derived" constants are lattice constants.

**What a fix must do.** Remove each constant or derive it. Run the whole lawRuns on a second geometry and report what changes.

---

## 10. SHARPENS the known scale clash: the theory's numbers fix c/H to 10.6 steps; lunar-ranging shielding needs at least 1e22

- gravity.shielding: a body on the line removes s = 0.52·b of the pull per cell column.
- For a ball of radius r cells: s/Φ_surface = 0.52·b·2r / (Ḡ·6.65·b·(4/3)πr²) ≈ 84/r.
- Lunar ranging (Earth between Sun and Moon) needs s ≤ 7e-11 with Φ_Earth = 7e-10, so s/Φ ≤ 0.1, so r_Earth ≥ 840 cells.
- Since R_Earth/R_Hubble = 4.6e-20, c/H ≥ 1.8e22 steps. The theory's own number (problem 4) is 10.6. These are dimensionless ratios only, no SI tick.

**What a fix must do.** Make H per tick 1e-21 smaller without touching ℓ, κ or Ḡ, or show the shielding coefficient is ≪ 1.

---

## Checked and not a hole (so the fixer can skip it)

- Angular momentum on the rays: /1, /c, /t, /2 and /S.1 conserve Σ x × d exactly by construction (opposite pairs at x and x+d, trades at one point).
- Pull direction isotropy at R=6: 0.3% between (6,0,0) and (4,4,2).
- Mean emission recoil on the field: zero.
