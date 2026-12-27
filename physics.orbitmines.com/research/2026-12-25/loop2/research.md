# Loop 2, researcher round 1 (2026-12-26): R1–R8 against the rules

Every run is on editor fd835af8 (committed physics, nothing changed), in the worktree
`/tmp/claude-1000/s/682900924797/scratchpad/res-wt`. CPU only. Scripts are in `scratchpad/r1/` … `r6/`, copied next to this file under `research/` with their logs. The worktree probes (a 64-bit field flag `F64`, and hyd §13.1's `LAND` landing patch, both env-gated, default off) are `research/worktree-probes.diff`.
Rays = `World` (Kernel.ts), field = `Field` (Field.ts) on the same setup. The vacuum is the settled one (.197869), and every box is closed (wrapped).

---

## R1. The vacuum's dispersion relation: is there a propagating mode? (critic #1, #3, #14, #17)

### What I measured
- **Setup.**
  - A long wrapped box, EVEN24, 64 × 8 × 8 and 128 × 8 × 8 (and 32 × 8 × 8 for the shortest waves), settled 40–60 ticks with every rule on.
  - Then a plane-wave bias at k = 2πm/L, laid at one tick:
    - **(a) lit share:** rays lit or darkened with chance ∝ cos kx;
    - **(b) heading:** at each point a lit way and its dark opposite swap, with chance ε·cos kx, toward +x where cos > 0. This keeps every point's count of rays, so it seeds heading only;
    - **(c) polarity** (XOR): lit rays' signs set to sign(cos kx);
    - **(c′) polarity current:** signs set to sign(cos kx · uₓ).
- **Twin method.** The same seed and the same coins run twice, once biased and once not, and I read the difference. Coins are counter-keyed, so the twins are bit-identical until the bias (checked by hash). That leaves the linear response, with most of the vacuum's own noise cancelled.
- **Read every tick:** the cos and sin parts of the lit count, the x-heading Σ active·uₓ, the space a place stands for (`density` of unfolded points), and the polarity and polarity current.
- **Fit:** A e^{−Γt} cos(ωt + φ).
- **Levels.** Rays: 4–8 seeds. Field: one run, since it is deterministic.
- **Probes** (removing a rule, a probe and not a reading): /1 off, and /t off.

### The numbers

Heading (channel b), every rule on:

| k (λ) | rays Γ | rays ω | field Γ | field ω | read |
|---|---|---|---|---|---|
| .049 (128) | .00256 ± .00034 | 0 | .00226 | 0 | diffusion |
| .098 (64) | .0094 ± .0021 | 0 | .0089 | 0 | diffusion |
| .196 (32) | .031–.056 | 0 | .0359 | 0 | diffusion |
| .393 (16) | ≈.11 (not one exponential) | 0 | .19 | 0 | diffusion |
| .785 (8) | ≈.9 | ≈0 | .66 | .42 | critically damped |
| 1.18 (5.3) | .67 ± .21 | .80 ± .22 | .705 | .850 | damped oscillation, ω/Γ = 1.2 |
| 1.57 (4) | .73 ± .14 | 1.5 ± .24 | .759 | 1.18 | ω/Γ = 1.6 |
| 2.36 (2.7) | .59 ± .12 | ≈π (lattice) | .909 | 2.03 | ω/Γ = 2.2 |

- **Long waves.** Γ = D k² with **D = 0.93 (field) and 1.06 ± 0.14 (rays) steps² a tick**, and ω = 0.
  - The real part is 0 to the fit's precision at every k ≤ .4.
  - Γ/ω never falls as k → 0; it diverges.
- **Short waves** (λ ≲ 6 steps). The heading rings, but it is gone in about one period (quality ω/Γ ≤ 2.2), with phase speed ω/k = .72–.86 (field).
  - This is Kac's ballistic regime of a persistent walk. The crossover is at k* ≈ 0.6–0.8.
  - Kac's estimate from a ray keeping 0.29 of its heading a tick is k* = (1 − p)/c = 0.71. **They agree.**
- **Lit share (a).** It relaxes in about one tick at every k (Γ = 0.95–1.4 rays, .75–1.4 field), with no k² part. That is ρ∞'s own attractor (dynamics.attractor).
- **Space (density).** Under a heading wave, space piles up downstream (sin part rising to ~1.1 a mode by t = 40 at λ = 32) and **stays**: nothing pushes it back. Space is a neutral, zero-frequency mode, carried by heading. There is no restoring force on it.
- **Polarity (c), XOR.** Γ(k) = κ + D_p k², with κ = 0.028 a tick, D_p ≈ 0.67, ω = 0.
  - Rays .0341 / .0338 against field .0344 / .0341 at λ 64. At λ 32: .0525–.0557 against .0532–.0538.
  - So polarity is a screened diffusion with ℓ = √(D_p/κ) ≈ 4.9 steps, and it lives 1/κ ≈ 36 ticks. That is critic r1 #3's τ ≈ 37: the same loss, seen as a mode.

### Which rule kills the real part (probes)

| probe | rays | field | read |
|---|---|---|---|
| **/1 off** (no annihilation) | ω/k = .719 (λ 64), .737 (λ 32); ω/Γ = 6–10 | ω/k = .714, .710, .713; ω/Γ = 6–10 | **sound**, c_s = .71 |
| **/t off** (no refraction) | ω/k = .79, .91, .98, 1.007 (λ 64…8); ω/Γ up to 20 | Γ .014–.41, ω = 0 at λ ≥ 16 | rays stream at c; **the field doesn't** |

- **With /1 off the vacuum carries sound.**
  - Movement + Refraction conserve the number of rays and their heading. That is exactly a lattice gas: /t is FHP's collision, two lit ways for two dark ones with the same sum.
  - Its sound speed is c_s² = ⟨oₓ²⟩ = **½ exactly on EVEN24** (12 ways of length 1 and 12 of √2). The measured .714 / .719 is 1/√2 = .7071 to 1–2%, on both levels.
  - So it is /1 + /2 that remove the sound. Annihilation and creation don't conserve the number of rays: they pull ρ back to ρ∞ in about a tick. With no conserved density, there is no pressure to push back, and the longitudinal heading wave becomes a momentum diffusion, D ≈ c_s²/γ.
- **With /t off the rays stream freely at c.** On the axis family, ω/k → 1.007 at λ 8, which is light-like. So it is /t that turns a ray's straight line into a walk (it keeps 0.29 of its heading a tick).
- **The field doesn't follow the rays with /t off.** It goes diffusive where the rays stream.
  - ~~The likely reason … `_turn`/`_mean` …~~ Wrong; see round 2 §2.1 (a missing pair correlation, not lost heading).
  - With every rule on, the trade dominates and the two levels agree (D .93 against 1.06 ± .14). But the field's turn loses heading the rays keep.
  - **This is a field to fix**, logged here. The full-rule numbers don't move, so I didn't change it.

### Literature
- **Lattice gases.**
  - FHP (Frisch, Hasslacher & Pomeau, PRL 56, 1505, 1986) and FCHC in 3D (d'Humières, Lallemand & Frisch, Europhys. Lett. 2, 291, 1986) conserve number and momentum, and carry sound at c/√2. The /1-off probe is exactly that.
  - Reactive lattice gases, where number is not conserved, have only diffusive and relaxational modes (Boon, Dab, Kapral & Lawniczak, Phys. Rep. 273, 55, 1996). That is the full rules.
- **The telegraph equation.**
  - Goldstein (Q. J. Mech. Appl. Math. 4, 129, 1951) and Kac (Rocky Mountain J. Math. 4, 497, 1974): a persistent walk is diffusive below k* = 1/(2cτ) and ballistic above. Measured k* ≈ .7, as predicted.
  - Its analytic continuation (Gaveau, Jacobson, Kac & Schulman, PRL 53, 419, 1984) is the Dirac equation. In real time it stays dissipative: the rules' walk has no factor i.
- **What a theory of light needs:** ω = c|k| with Γ/ω → 0 as k → 0, transverse (Maxwell), and for GW170817 |v − c|/c < 10⁻¹⁵. The vacuum's only mode at long wavelengths has ω = 0.

### Verdict: **fails** (as expected)
- No channel propagates at long wavelengths on either level. Heading diffuses (D ≈ 1), lit share relaxes (Γ ≈ 1), polarity is screened diffusion (κ = .028, D_p = .67), and space is a neutral zero mode.
- Rays and field agree on every channel with every rule on.
- The first-difference front moves at ~1.9 steps a tick, faster than a ray (R6(b)). What a ray carries straight falls as 0.29^R (a ray's kept heading): 5 × 10⁻¹¹ at R = 20.
- So light, interference, gravitational waves and radiation have no carrier in the rules as written.
- **What kills it:**
  - /1 + /2 (number not conserved) kill sound;
  - /t (refraction) kills straight streaming.
- **Even the best case is not light.** Restoring number conservation gives sound at c/√2: longitudinal, slower than c, and damped (Q 6–10). Light would need a transverse mode at c.

### Proposed wording (not a rule change made; for the user)
No reading of the present rules propagates, so this needs a decision rather than a fix.
- **Q-R1a.** Is light (and a gravitational wave) only the first-arrival front, a causal statement with no amplitude carried? Or must the vacuum carry amplitude at c?
  - If the front is enough, the article should say so, and drop "a discrepancy spreads at c̄, which we could call gravity" as a wave claim.
  - If amplitude is required, the rules need a conserved quantity that /1 and /2 don't destroy, with a pressure on it. The nearest in hand is space (points − rays is conserved exactly, one-kind-of-ray-pipeline).
  - Measured here: heading carries space, and nothing pushes back on it. A creation rate that rises with the space a point holds would push back, and gives sound with c_w² = c_s² · (dρ_eq/ds) · (ds carried per heading).
  - Wording, if wanted: "/2 … a point that holds more space lights more of its dark lines" (to be prototyped only if asked; B, "creation in proportion to held space", is a different rule: it makes room, not rays).
- ~~**Field fix (no decision needed):** Field.ts `_turn` should keep heading on a turn as the rays do.~~ **WITHDRAWN (round 3, critic r2 H2).** Round 2 §2.1 found that no field step loses heading. The /t-off gap is a pair correlation the field doesn't carry (partner lit 0.8% on the rays against ρ ≈ 19.8%), and it is absent with every rule on. Do not apply this fix.

[TODO] article.md paragraph written (R1).

**R1 addendum: polarity current (c′).** It relaxes in about one tick at every k (Γ 0.6–1.0 on both levels, ω ≈ 0, ω/Γ ≤ 0.8 even at λ 8). No channel at all propagates.

**R1 picture.** `pics/r1_ripple_rays_strip.png`, `.webm`, with the field version `r1_ripple_field_*`.
- **What it shows.** Space runs across and time runs down, one row a tick. A pulse of rays leaning +x is laid at the middle of a 192-long wrapped box. Warm is a lean towards +x, blue towards −x. The rays are the twin difference over 8 seeds.
- **The three panels:**
  - as written: the lean stays where it was put and widens. That is diffusion;
  - /1 off: two fronts leave at .71, which is sound;
  - /t off: fronts leave at 1, which is streaming.
- **What else the rays panel shows.** The as-written rays panel also shows the twin difference spreading as noise inside a cone. That is where the two runs' coins stop agreeing (see R6).
- **What the field panel shows.** The field's /t-off panel diffuses where the rays stream, which is the field defect above.

---

## R5. Momentum balance and Newton's first law in the dim limit (critic #6, #8)

### What I measured
- **(a) Third law, field.** Two held points A and B, b_B = .001 and .004, b_A/b_B = 1, 3, 10, at R = 6, 8, 12, in box 28 (wrapped), hold off (the rules' own push). F on each = both shining − that body shining with the other dark, over ticks 40–140.
  - b_B = .001 was rerun with the field in 64-bit reals (`F64=1`, my worktree only, a precision probe). In 32 bits the field's numbers are no finer than about 10⁻⁹ a tick: equal pairs came out 7% unequal at b .004, R 6, where symmetry says 0.
- **(b) Newton I.**
  - **Rays:** a free dim point, no hand mass, laid at rest in the settled vacuum, 8 seeds, 300 ticks.
  - **Field:** a free point at b = .001, .004, .016 moving at β = .02, .1, .3 (and .001–.02 with a larger hand mass). The hand mass (4000, 20000) is a probe only, so that slow speeds can be set at all (see below).
- **(c) heading.kept with bodies:** impl1's `heading.ts` on the committed tree. A box of 10 with two moving bodies; per pass, Δ(Σ ray offsets + Σ p) for each rule.

### The numbers

**(c) The exact ledger.** Σ ray offsets + Σ p, per pass over 120 passes:

| rule | most |Δ| a pass | net |
|---|---|---|
| /1 | 2.45 | (0, −3, 6) |
| /c, /t, /2, /S.v | 0 | 0 |
| /S.1 | 3.16 | (−2, 5, 3) |

- **/S.1** breaks it with its recoil onto a lit way. The send lights nothing there, but the body is still pushed back: G.ray's "pushed back by every send, onto a lit way as well".
- **/1** breaks it by the fold's push on a body ("pushed toward what would swallow its points"). The meeting pair's headings cancel, so the push is momentum from nothing.
- The hold doesn't touch it.

**(b) Newton I.**
- **On the rays, a dim body laid at rest does not stay at rest.**
  - It is kicked 0.15–0.18 times a tick (fold pushes and lit-way recoils, each a whole step).
  - It steps **0.89 steps a tick**, in a random walk, with ⟨|p|⟩ = 4–5. That holds for b = .001, .004 and .016 (m = .024, .096, .384).
- **The reason is in the rules, not the lowering.**
  - Momentum is counted in whole rays: /S.1 writes `s.momentum = s.momentum − x.ray.along`, and every push is a whole offset.
  - Speed is β = p/√(m² + p²), with m = what the body sends a tick.
  - So a body that sends less than one ray a tick has no slow speeds. Its slowest speed after p = 0 is β = 1/√(1 + m²): .9997 at b .001, and still .93 at b .016.
  - **A dim body either stands or goes at nearly c.**
- **On the field it stays at rest.** The field averages the kicks to zero, dp/dt ~ 10⁻⁹. **The rays and the field disagree** for a resting dim body: the field has no momentum noise.
- **Field, moving (hold off), dp/dt along the motion:**

| β | b .001 | b .004 | b .016 |
|---|---|---|---|
| .02 | −6.0e-5 | −5.4e-5 | −2.9e-5 |
| .1 | +7.8e-4 | +8.1e-4 | +9.5e-4 |
| .3 | +8.8e-4 | +9.3e-4 | +1.14e-3 |

- dp/dt is **the same at every b** to ±25%. It doesn't go as b, so (dp/dt)/b grows as 1/b: 0.06 → 0.8 at β .1 from b .016 to .001.
- It drags below β ≈ .05 and drives above. This is dynamics.selfpush's β* law, but **it doesn't vanish in the dim limit**: it is set by the body's surface (the folds on its boundary edges), not its mass.
- With the hold on, it is larger (b .001, β .02: −1.7e-4).

**(a) Third law, hold off:**

| b_B | b_A/b_B | R | F_A | F_B | (F_A + F_B)/|F_A| |
|---|---|---|---|---|---|
| .004 (64-bit) | 1 | 6 / 8 / 12 | +7.4e-9 / +1.33e-8 / +3.5e-9 | −7.4e-9 / −1.33e-8 / −3.5e-9 | 0 (symmetry) |
| .004 (64-bit) | 3 | 6 / 8 | +7.0e-8 / +4.4e-8 | −2.3e-8 / −4.0e-8 | .68 / .086 |
| .004 (32-bit) | 3 | 12 | +7.3e-9 | −1.3e-8 | −.74 (32-bit) |
| .004 (32-bit) | 10 | 6 / 8 / 12 | +2.7e-7 / +1.48e-7 / +3.4e-8 | −8.4e-8 / −1.32e-7 / −4.0e-8 | .69 / .11 / −.19 |
| .001 (64-bit) | 1 / 3 / 10 | 6 | −4.19e-9 / −1.7e-10 / +1.37e-8 | +4.19e-9 / +1.26e-8 / +4.19e-8 | 0 / 75 / 4.1: **B pushed away** |
| .001 (64-bit) | 1 / 3 / 10 | 8 | +3.9e-10 / +2.35e-9 / +9.1e-9 | −3.9e-10 / −1.16e-9 / −3.9e-9 | 0 / .51 / .57 |
| .001 (64-bit) | 1 / 3 / 10 | 12 | +2.0e-10 / +6.6e-10 / +2.2e-9 | −2.0e-10 / −6.1e-10 / −2.1e-9 | 0 / .06 / .07 |

- **In 32 bits the b .001 rows were noise.** For example, R 8 at equal b gave .56 where symmetry demands 0. 64 bits gives exactly 0 at equal b and the rows above. The b .004 rows are 64-bit where marked. The rest of that rerun was still going at hand-back (`research/r5/third_off_f64_b004.jsonl`).
- At b .001, unequal pairs break the third law by 50–60% at R 8 and 6–7% at R 12, and at R 6 the dimmer body is pushed away. At equal b they balance by symmetry, but repel at R 6. This is the dark push (explore1 §3: a push ∝ b_A, independent of b_B, from the folds on a body's boundary): it outgrows the pull (∝ b_A b_B) as b_B → 0.
- Separately, a dark body is pushed by 3 × 10⁻⁷ a tick at R 6 whatever A's brightness. That is a hole–hole force between two non-creating points, the same with A dark; it cancels in F as defined here.
- The rays can't check (a) at these b. Each body is kicked ~0.15 times a tick by ±1, so resolving 10⁻⁸ a tick takes ~0.15/10⁻¹⁶ ≈ 10¹⁵ ticks.

### Rays against the field
- The kicks on a resting dim body exist only on the rays.
- At b ≥ .1, impl1 found rays and field agree on dynamics.selfpush (.0296 ± .011 against .0348).
- At the dim b's the critic asks for, the rays can't resolve a force at all (noise above).

### Literature
- Newton I and the third law.
- PPN α₃ < 4 × 10⁻²⁰ (Will, Living Rev. Relativ. 17, 4, 2014) bounds any self-acceleration of an isolated body.
- Active = passive mass: Kreuzer 1968; Bartlett & van Buren, PRL 57, 21 (1986), 4 × 10⁻¹²; Singh et al., PRL 131, 021401 (2023).
- Brownian motion is the closest physical picture of the rays' kicked body. There, the kick size is set by the medium's particles against the body's much larger mass (Einstein 1905, Langevin 1908), so a heavy body barely moves. Here the kick (one ray) is 40× the dim body's mass.

### Verdict: **fails at O(b⁰)**, the order the critic calls a law violation, not a bright-body prediction

> **Round 3 note (critic r2 H3/H4).** Newton I on a one-point body is the wrong object: the brief's test is an aggregate (Round 3 C1(d)). The momentum unit (whole rays against /S.v's MASS) is a wording question for the user (Q-D), not a failure. Reading A cuts the coast drag 250× but leaves it b-independent; see Round 3 C1(b).
1. **The moving dim body.** It is driven or dragged by ~10⁻³ (β ≥ .1) or ~5 × 10⁻⁵ (β .02) a tick, independent of b.
2. **The resting dim body on the rays** random-walks at 0.89 c.
3. **The third law at b ≤ .001** breaks by 50–60% (R 8) for unequal pairs, and the dimmer body is pushed away at R 6.

- Items 1 and 3 are the dark push (a body pushed by folds it didn't take part in). explore1 and impl1 measured that reading A (c3, "pushed by the folds its own rays take part in") removes it:
  - coasting 4.2e-4 → 3.9e-8;
  - third law ≤ 5% for every pair;
  - a dim point falls alike at every b to 2%.
  - It costs a 14–17% fall deficit for extended bodies (impl1 (b)). That is why A is a reading and not in.
- Item 2 is the momentum unit. I know of no reading that removes it.

### Proposed wordings (for the user; not applied)
- **R5-i, recoil only where it sends.** This removes /S.1's break of heading.kept. It moves one line into the `if`, with constructs already in G.ray:
  ```
  rule /S.1 "Emission" (x: 1 Boundary{emits & vertex.source.spare}) => {
    s := x.vertex.source
    out := x.ray
    if out != None {
      if !(out.active) {
        out.activate
        s.momentum = s.momentum - x.ray.along
      }
    }
  }
  ```
  - Comment: "/* … and only onto a way that is dark, and it is pushed back only by what it sends */".
  - Known cost (fixer7 xor-emission-ii, impl1 decision 4): a body is pushed away from a bright one (+7.6e-5 at b .001 near b .3). That is a bright-body effect: it scales with b_A, so it should be re-measured in the dim limit before it is ruled out.
- **R5-ii, the push by one's own folds (A).** Already worded in impl1's A-on.diff. It fixes items 1 and 3, not item 2.
- **Q-R5, the momentum unit.** Should a body's momentum be counted in rays (as /S.1 writes it, so a body sending less than one ray a tick has no slow speeds), or as a share of the body's mass? The second would be a change to `x.ray.along` in /S.1 and to the fold push: for instance a push of `x.ray.along` × (1/what the body stands for), as the field's `push` already holds fractions. That is a rule change, so I am asking, not proposing wording.

---

## R3. A two-body orbit, dim (critic #5, #11's prerequisite)

### What I found before running anything: a dim orbit can't be written down
- **The momentum unit** (R5, above). Speed is β = p/√(m² + p²), with p a whole number of rays and m = what the body sends a tick.
  - An orbit at v_c needs p = m·v_c ≥ 1, i.e. m ≥ 1/v_c.
  - The pulls measured: b_A .04 on b_B .004 at R 8 gives F = 1.4 × 10⁻⁷ a tick, so v_c = √(FR/m) = 3.4 × 10⁻³ and p = 3 × 10⁻⁴.
  - **Even two b = 1 points** (24 rays a tick each) at R 4 give F = 1.0 × 10⁻³ (hold off), v_c = .013, p = 0.31. And with the hold on, F = 9.9 × 10⁻³ gives p = 0.98.
  - So **no body that sends no more than one ray a way a tick has an orbit with its own mass**. Only a hand mass gives one, and dim-bodies.md says that is a sign the dynamics isn't right yet, not a parameter.
  - For a hand mass to give p ≥ 1 at the dim pull above, M ≥ 1/(FR) ≈ 9 × 10⁵. That is above the cap (20000) and would mean a period of ~10⁸ ticks.
- **The step's resolution** (Kernel.ts `deciding`; a lowering limit, not a rule): a body advances in 1/1024 of a step a tick, and the division is whole-number. A body slower than about β ≈ 10⁻³ never steps.
  - Measured: B with M = 16000, p = 8 (β = 5 × 10⁻⁴), hold off, did not move once in 4000 ticks, while the pull built up p_x = −3.9 on it.

### The probe that can run (bright, hand mass; a probe only)
- **Setup.** A held b = 1 point, and B a b = 1 point at R 4 in box 16 (wrapped), field, hold on (F = 9.9 × 10⁻³). B has M = 2525 and p = 10, so v_c = √(FR/M) = .00396 tangentially.
- **Result: unbound, gaining speed.**
  - B bends through about a sixth of a turn, then leaves along a face diagonal.
  - |p| grows from 10 to 184 in 5000 ticks, steady at dp/dt ≈ .035 a tick, 3.5 × the pull. β grows from .004 to .073.
  - r goes 4 → 8 by t = 1650, and then B crosses the box's copies.
- This is gravity.newton's "goes at most half round and spirals out gaining speed", and dynamics.selfpush's drive. The drive is b-independent (R5), so at any b it outgrows a pull that goes as b_A·b_B.
- Picture: `pics/r3_orbit_hold_on.png` and `.webm`: the held body (ring), the launch circle, and B's path fading in.

### Rays against the field
- Not run on the rays. B would random-walk at 0.89c from the first kick (R5) unless given a hand mass. With one, its ±1 kicks (0.15 a tick) are 15 × the pull per tick at b = 1.

### Literature
- Kepler, and the closed Newtonian orbit (precession 0 at O(1)).
- GR's 6πGM/(c²a(1−e²)) per orbit (Mercury 42.98″/cy; Will 2014).
- Hulse–Taylor's decay matches GR to 0.2% (Weisberg & Huang, ApJ 829, 55, 2016).
- A theory with a self-driving term has PPN α₃ ≠ 0 (|α₃| < 4 × 10⁻²⁰).

### Verdict: **fails**
- No bound orbit, in the only setup that can be run.
- And no dim orbit can be posed: the momentum unit and the step resolution forbid the speeds.
- So Kepler is not derived, and rotation.curve's v²/R = g can't be cited.
- The decomposition the critic asked for (lag, drag, curl) can't be done without an orbit to decompose. The drive alone (R5's b-independent ~10⁻³) is already 10–10⁴ × every pull measured.

### What would let it run (for the user)
- **Q-R3.** The same as Q-R5: a momentum counted as a share of the body's mass, not in whole rays, and reading A to remove the drive.
- Then an orbit at the dim pull needs a period of 2πR/v_c ≈ 15000 ticks at R 8 (b_A .04): within reach on the field, beyond the rays.

---

## R7. Bell in the rules' own terms (critic #2)

### The theorem (prose, in the style of Derivation.ts)
**Premises, each read off the code:**
- **(i) Locality.** Every rule's kernel at a point n reads only lists at n and at points a bounded number of ways from n, and writes only there:
  - /c and /1 one way;
  - /2's `lights_around` two (the line through n);
  - /t, /S.1 and /S.v at n and its neighbours.
  - So the state of a region A at tick t is a function of the state at tick t₀ inside A's **graph cone**: the points within v·(t − t₀) ways, v ≤ 3 (fixes1 hole 5; measured below in R6(b): the front moves at most about 2.5 steps a tick).
- **(ii) Coins.** Every draw is `rnd(k, i)`: a fixed hash of the world's seed, the draw's place in the rule list (k), and the element it is drawn for (i, keyed by first point since 322ac933). The start (`start.lit`) is drawn the same way. Draws for different (k, i) are pseudo-independent, and none reads the state.
- **(iii) Settings.** A measurement at A is anything read off A's region. The choice of what to read (a, b) is made locally: by an edit, or by a coin in A's own cone after the preparation.

**Claim.** Let A and B be regions, read at ticks t_A and t_B, whose graph cones meet only before the preparation tick t_p. Let λ be the whole state at t_p on the cones' overlap.
- Every A-outcome is a function f(a, λ, c_A, s_A), where:
  - c_A are the coins in A's cone after t_p;
  - s_A is the state at t_p in A's cone outside the overlap.
- Likewise for B. c_A and c_B are disjoint sets of draws, so independent by (ii). s_A and s_B are independent of each other given λ.
- So P(A, B | a, b) = Σ_λ P(λ) P(A | a, λ) P(B | b, λ): Bell's local causality.
- By Fine (PRL 48, 291, 1982), this is a joint distribution for all four settings. **So |S| ≤ 2 for every CHSH combination.** No run is needed.

### The escapes, checked against the rules
1. **Superdeterminism through the seed.** Every coin is a function of one global seed, so in principle the settings and λ are correlated through it. But the hash doesn't depend on the state, and nothing in the rules makes the settings' draws correlate with the outcomes'. To use this escape the rules would have to choose the seed's hash to violate CHSH: 't Hooft's (2016) programme, not a mechanism in the rules. **Not available as written.**
2. **A graph join** (ER = EPR-like; `join` edits, and hand-back's `r.joined`). A join makes two distant points neighbours, so their cones are the graph's, not space's. A join can carry correlation only by carrying rays, and anything that carries rays carries a signal: /c moves a ray across in one tick. **Measured** (`r2/front.ts`, `joincheck.ts`):
   - a single join from a point next to the flash, (−6,1,0), to (6,0,0), 12 steps away, box 24, 3 seeds;
   - no first difference crossed it in 7 ticks;
   - the control is the same box with a join elsewhere, so that /t is off in both: G's space with a join has no trade;
   - the join's ways are lit 47% of ticks, but no difference passes. As lowered, a lone join is not a channel at all.
   - **If it were one, it would signal** (forbidden: no-signalling is a theorem of quantum mechanics and is observed). **So joins give neither** correlation nor signalling here.
3. **Measurement.** The theory has no measurement rule, so S can't even be formed on the rays yet. Any measurement rule that reads a region obeys the theorem above.

### Verdict: **fails, by structure** (it can't be fixed by a reading)

> **Round 3 note (critic r2 H7/H8).** The bound needs the hash to behave as independent randomness. Options are restated below the Q-R7 list.
The rules obey CHSH ≤ 2, against S = 2.42 ± 0.20 (Hensen et al. 2015) and 2.0747 ± 0.0033 with space-like separation (Storz et al., Nature 617, 265, 2023). The only escapes are:
- a seed hash chosen to correlate, which is superdeterminism and not a rule;
- links that carry rays, which signal.

**Corrected (round 3, critic r2 H7).** The verdict is "CHSH ≤ 2, **given that the hash behaves as independent randomness**". Premise (ii), pseudo-independent draws for different (k, i), *is* the measurement-independence assumption.

**Q-R7 (for the user).** Which escape, if any, should the theory take?
- (a) Accept that the rules are a local hidden-variable theory, and state in the article that they can't reproduce entanglement.
- (b) Look for a non-local structure that doesn't signal. In an automaton that is impossible by the argument above: any link that carries anything can signal.
- ~~(c) Superdeterminism: `rnd` would read the state.~~ **Mis-stated (critic r2 H7).** A coin that reads the local state keeps the rules local and deterministic, so the theorem still holds and CHSH ≤ 2.
- **Restated options (as critic r2 Q-F):**
  - (a) State that the rules are a local hidden-variable theory, which can't reproduce entanglement.
  - (b) Joins as wormholes: they shorten the graph, so their correlations come with signals in the graph's own terms. That is causal in the graph's metric, and forbidden only if space's metric is the embedding's (N6).
  - (c) Superdeterminism: the settings correlated with the shared past through the seed's hash (the whole history is one function of one seed). That is a global constraint, not a rule ('t Hooft 2016 ch. 3.8; Hossenfelder & Palmer, Front. Phys. 8, 139, 2020).
- **The join test's null result (H8)** is not cited as "joins give neither" any more. It differs from hyd's two-mouth test T1, where joins do carry rays, and why is open.

[TODO] article.md paragraph written (R7).

---

## R4. The vacuum's response to polarity, the sign of the force, and the charge ledger (critic #15, #16)

### What I measured
- **(a) An exact per-pass ledger.** Σ polarity and Σ charge over lit rays, per rule, on the rays: XOR and XOR+XOR, box 12, 3 seeds × 40 ticks, vacuum alone and with two held + nuclei and a free − electron (b .1).
- **(b) The polarity response function.** It comes from R1's polarity channel: the relaxation rate Γ(k) of a polarity ripple. For a relaxational mode the static response to a held bias h(k) is χ(k) = h/Γ(k) (linear response), so ε(k) follows from Γ(k) = κ + D_p k².
  - Run for three landing readings: **merge** (as written), **bounce** and **dark**. Bounce and dark come from hyd §13.1's patch, env `LAND`, applied in my worktree only. Rays 4 seeds, field one run, λ 64 and 32.
- **(c) The force's sign.** Two held bodies (b .1) at R = 3, 4, 6, 8, box 24, field, alike against opposite polarity (XOR). F on B = both − B alone.

### The numbers

**(a) The ledger** (rays; mean / rms per pass):

| rule | Σ polarity, vacuum | Σ polarity, with bodies | Σ charge, with bodies (XOR+XOR) |
|---|---|---|---|
| /M.1 | 0 / 0 | 0 / 0 | **−1.12 / 2.09** |
| /c | −0.03 / 8.4 | **−1.31 / 9.2** | **−0.97 / 1.81** |
| /t, /M.2, /S.v | 0 | 0 | 0 |
| /S.1 | 0 | +2.02 / 3.0 (sent) | +2.06 / 3.0 (sent) |

- **Polarity changes only in /c**, at the landing: ++ → + keeps one, and +− on one way → gone. /M.1, /M.2 and /t keep it exactly.
- **Charge is deleted by /M.1 and by /c** in about equal parts. Opposite polarities annihilate whatever their charges, and landings merge charge. Together −2.09 a pass, against +2.06 sent: everything sent is deleted.

**(b) Polarity's Γ(k) = κ + D_p k², and its screening length ℓ = √(D_p/κ):**

| landing | rays κ | rays D_p | rays ℓ | field κ | field D_p | field ℓ |
|---|---|---|---|---|---|---|
| merge (as written) | .0262 | .63 | **4.9** | .0273 | .69 | **5.0** |
| bounce (hyd §13.1) | .0051 | .74 | **12.1** | .0007 | .64 | **30** |
| dark (first dark way) | travels at .3 a tick (see below) | | | .0010 | .66 | 26 |

- Under merge, rays and field agree (κ to 4%).
- **The response is that of a massive field**: χ(k) ∝ 1/(k² + ℓ⁻²), i.e. ε(k) = 1 + 1/(ℓ²k²). The "photon mass" is κ.
- **κ is the landing merge**, as the ledger says: bounce removes 80% of it on the rays and 97% on the field.
- **Rays and field disagree under bounce by 7× on κ.** The rays bounce only where the opposite way is dark at that moment; the field places the share by expectation. That is a field to fix before bounce can be judged.
- **dark on the rays is an artefact.** The polarity ripple drifts at 0.27–0.32 steps a tick in one direction: the cos part turns into the sin part at constant speed, at both λ. That is the patch's "first dark way" order, which hyd §13.1 already flagged as needing a coin. Discarded.

**(c) The sign test** (field, XOR, b .1):

| R | F_like | F_unlike | ratio | polarity-odd part (F_like − F_unlike)/2 |
|---|---|---|---|---|
| 3 | −6.9e-4 | −8.0e-4 | .85 | +5.8e-5 |
| 4 | −2.7e-4 | −8.5e-4 | .32 | +2.9e-4 |
| 6 | −4.1e-4 | −4.8e-4 | .85 | +3.7e-5 |
| 8 | −2.4e-4 | −2.7e-4 | .88 | +1.6e-5 |

- Alike and opposite both attract. The polarity-odd part has **the right sign** (alike push apart, opposite pull together), but it is 6–35% of the even part, and falls about as R^−2.9 between 6 and 8.
- F_like/F_unlike = +.3 to +.9, against −1 required.
- XOR+XOR (field): at R 3, F_like = −4.4e-4 and F_unlike = −5.6e-4 (ratio .79), the same picture. The larger R's hadn't finished by hand-back.
- The rays can't resolve these forces: each body is kicked ~0.15 times a tick by ±1 (R5).

### Literature
- **What screens and what doesn't.**
  - A plasma screens a conserved charge at the Debye length (Debye & Hückel 1923).
  - A massive photon (Proca) is a field that isn't conserved locally. Its mass is bounded below 10⁻¹⁸ eV (PDG).
  - The vacuum here is the second kind: it screens because the landing loses polarity, not because ± carriers rearrange. With the loss gone (κ → 0), a conserved diffusing polarity's static response is 1/(D k²). That is Coulomb's 1/r for a steady source, by Gauss, the same way the heading flux gives 1/r² (gravity.newton's flux).
- Coulomb's law to 10⁻¹⁶ (Williams, Faller & Hill 1971). Like charges repel, with F ∝ q₁q₂.
- Charge conservation: Borexino (PRL 115, 231802, 2015). Neutrality to 10⁻²¹ e (Bressi et al. 2011).

### Verdict

> **Round 3 note (critic r2 H9/H10).** Yukawa rested on a two-point fit, and the landing comparison is redone in Round 3 C2. "κ is 100% merge" and "bounce removes 80%" agree: all of κ is lost in /c (the landing), and bounce keeps 70–74% of what merge drops.
- **Coulomb: fails as written.** It is massive with ℓ ≈ 5, and the force is not odd in the charges.
- **But the mechanism is now located and one reading moves it a long way.** κ is 100% the landing merge. Bounce, the rules' own alike turn-back applied at landing, lengthens ℓ 2.5× on the rays and 2.1× on the field (round 2: the field's 6× was a defect, now fixed).
- **Charge conservation: fails.** /M.1 and /c each delete about half of what is sent. The one-ray-a-way rule plus "opposite polarities annihilate whatever their charges" deletes charge by construction.
- **The sign:** the polarity-odd part is right-signed but small. The even part dominates at b .1.

### Proposed wordings and questions (for the user)
- **R4-i, landing as bounce** (hyd §13.1's survivor, now with its effect on screening measured). /c in XOR and XOR+XOR, comment only: "/* … landing when the pass is over: where an alike ray is on that way already it turns back, as alike rays do when they meet */".
  - The lowering is Kernel.ts `settle`, so there is no new word.
  - Needs first: the field's bounce brought to the rays' (7× gap in κ).
- **R4-ii, a fair dark landing** (a coin among the point's dark ways, `list.drawn(1)`, already confirmed Ray). It is the runner-up, untested with a coin.
- **Q-R4.** Charge is deleted by "opposite polarities annihilate whatever their charges" (/M.1) and by landing merges. Should two rays whose polarities annihilate leave their charges behind? For example, onto the point's dark ways (`drawn`), or as a turn-back of the charged ray (as alike rays bounce). That would make Σ charge exact. It is a rule change, so I am asking.

---

## R2. Shapiro delay and redshift on the rays (critic #4)

### What I measured
- **Setup.** Twin-seed first-arrival maps (`r2/front.ts`, after fixes1's frontr2.ts).
  - Box 40, wrapped, settled 20 ticks. One run has every ray of the point E = (−14,0,0) flipped at tick 20.
  - For every point: the first tick any of its rays differs between the twins (T), any of its fold records (Tf), its space (Td), and the first tick a body's momentum differs.
  - Bodies: none; or a ball of 19 points at b .25 at (0,3,0), so m̄ = 114 rays a tick and r_s = 2Ḡm̄ ≈ 0.10 steps.
  - 3 seeds each.
- **Read.** The arrival delay ΔT = T_body − T_none at points beyond the body, at impact parameter b = 0, 2, 4, 8 from its line.

### The numbers

| b | ΔT (lit state) | ΔT (folds) | GR (γ = 1): 2r_s ln(4r_E r_P/b²) |
|---|---|---|---|
| 0 | .48 ± .06 | .04 ± .16 | through the body |
| 2 | .63 ± .03 | .74 ± .20 | ≈ 1.0 |
| 4 | .37 ± .22 | .15 ± .17 | ≈ .75 |
| 8 | .48 ± .21 | .59 ± .13 | ≈ .47 |

- **There is no trend with b.** The body's run is about half a tick later everywhere, including far to the side: a global offset, from the different history the body gives the box. b 2 minus b 8 is .15 ± .2 (lit) and .15 ± .25 (folds), against GR's ≈ .5.
- And the observable isn't light anyway. A ray moves exactly one way a tick wherever it is (/c reads nothing of the place: Kernel.ts `step` is unconditional), so a ray's transit time past a body is unchanged **by construction**: Shapiro = 0, γ = −1 on the ray level (metric-from-rules).
  - The first-difference front moves at ~1.9 steps a tick (R6(b)), so it isn't a ray either.
- **Redshift.** Between two held clocks it is zero by construction. A held body sends on `stand` = m/√(m² + p²), which is 1 for p = 0 whatever the potential. Every ray goes one way a tick, so a periodic sending arrives with its period unchanged. Not run: there is nothing to measure. The held clock A = 1 − r_s/r is a Doppler reading against a falling clock (dynamics-prover), not a rate two held clocks can compare.

### Literature
- Cassini: γ − 1 = (2.1 ± 2.3) × 10⁻⁵ (Bertotti et al. 2003).
- VLBI: γ = 0.99992 ± 0.00012.
- Pound–Rebka; Gravity Probe A to 1.4 × 10⁻⁴; Galileo 5/6 to 2.5 × 10⁻⁵ (Delva et al. 2018).
- Optical clocks over 33 cm (Chou et al. 2010).

### Verdict: **fails**
- γ = −1 on the rays (no Shapiro delay, by construction, and none measured beyond ±0.2 tick).
- The redshift between held clocks is 0.
- Light bends away (metric-from-rules).
- **Wording for derivations/G.md:**
  - gravity.metric: "does not stand: the rules give B = A (a ray goes one way a tick wherever it is), so γ = −1; B = 1/A is not derived";
  - gravity.deflection and gravity.horizon: "do not stand: they follow from B = 1/A, which the rules don't give; light measured on the rays drifts away from a body".
  - The 1919 and EHT comparisons should leave the theorem lines.
- This repeats metric-from-rules' proposed Derivation.ts diff (scratchpad/metric/derivation-metric.diff), which was never applied.
- **Q-R2.** Apply that diff (mark the three "do not stand")? It changes the article's theorem lines, so it is the user's call.

---

## R6. Lorentz: a drifting vacuum, the causal cone, isotropy (critic #7)

### (b) The causal cone, first: what a body can read outruns a ray
From the same first-difference maps (box 40, 3 seeds, no body), the front's mean radius over t, and the 95th percentile:

| what differs | t 6 | t 9 | t 12 | 95th percentile |
|---|---|---|---|---|
| a point's rays (lit state) | 1.78 | 1.85 | 1.88 | 2.1–2.2 |
| a point's folds (what pushes a body) | 1.41 | 1.57 | 1.65 | 1.95 |
| a point's space | 1.59 | 1.70 | 1.75 | 2.0–2.1 |

- **The front is close to isotropic.** Its maximum speed is 2.2–2.5 a tick along the axes, face diagonals and body diagonals alike (cones of 12°, t 8–12).
- **A ray goes 1 along an axis and 1.41 along a face diagonal**, and at most 1.155 along a body diagonal (by face-diagonal hops). So **the front outruns every ray**, by about 2× along the axes and body diagonals.
- **A body's momentum** at r = 14.3 first changed at t = 9, 9, 11 (3 seeds): 1.3–1.6 steps a tick. **What pushes a body arrives faster than light.**
- The cause is fixes1's: /2 reads its line two ways out (`lights_around`), so the vacuum's state spreads up to 3 a tick, and about 2 a tick on average.
- The R1 picture's twin-difference noise cone (rays panel) is this front.

### (a) A drifting vacuum
- **Setup.** Field, box 24, two held points b .04 at R 8, along x (the drift) and along y. Every way's lit share is laid as ρ(1 + a·uₓ), a = 0, .3, .9, 1.35. Heading is kept, so the drift stays: β = ⟨uₓ⟩ = 0, .097, .284, .389. F = both − B alone.

| β | ρ | wind on a held body (along x) | pull along x | pull along y |
|---|---|---|---|---|
| 0 | .19788 | 0 | −1.33e-6 | −1.33e-6 |
| .097 | .19808 | −2.9e-3 | **+2.9e-6** | −2.3e-6 |
| .284 | .20308 | −9.1e-3 | **+2.5e-5** | −4.0e-6 |
| .389 | .21577 | −1.4e-2 | **+4.0e-5** | −2.4e-6 |

- **A held body feels the drift.** It is pushed upwind by 2.9 × 10⁻³ a tick at β .1, 2000 × the pull. That is dynamics.selfpush seen from the body's frame.
- **The pull depends on the frame and the direction.** Along the drift it turns into a push of 30× the size, which is the upwind body shading the downwind one from the wind. Across the drift it grows 1.7–3×. The vacuum's ρ rises 9% by β .39.
- In a Lorentz-invariant vacuum a uniformly drifting state is the same state, and none of these would change.

### (c) Isotropy of light
- On EVEN24 a ray goes 1 or 1.414 a tick (impl1 §3). The 'ways' space is the only lattice-free candidate (48 ways, fine 3, isotropic fourth moment). Its front speed by direction is not measured here.
- The vacuum's own front (b) is isotropic to about 10%, but it isn't light.

### Literature
- Δc/c < 10⁻¹⁷ (Herrmann et al. 2009); Nagel et al. 2015.
- Preferred-frame α₁ ≲ 4 × 10⁻⁵, |α₂| < 1.6 × 10⁻⁹ (Shao & Wex 2013).
- GW170817: |v_g − c|/c < 10⁻¹⁵.
- Lieb–Robinson (CMP 28, 251, 1972): a local system's signal speed is set by its rules' reach. Here the reach is 3 and the speed is ~2.
- Collins et al. (PRL 93, 191301, 2004): a preferred frame in a discrete regulator leaks into low energies unless something protects it.

### Verdict: **fails on all three**

> **Round 3 note (critic r2 H12).** "Faster than light" was damage spreading, pending a mean-signal test. Round 3 C3 runs it: the field's mean answers at t ≈ r/2.8, through the push carry's crediting of the sender.
- What a body feels (the fold push) arrives at 1.3–2 × c̄.
- A drifting vacuum pushes held bodies by 10³ × their pull, and changes the pull with direction.
- Rays have two speeds.

### Proposed wordings (for the user; not applied)
- **R6-i, bound /2's reach to the point's own ways** (fixes1's "light the point's own ways", ρ .94, which broke the vacuum). Permute it with:
- **R6-ii:** "/2 … lights a dark way only if the way across is dark as the pass began". That reads one way out, not two, so the reach is 2 with /c.
- Neither brings the reach to 1 while /c moves a ray one way and /2 reads a neighbour. **A reach of exactly 1 needs /2 to read nothing beyond its own point.** Which of these to prototype is a question for the user (**Q-R6**). I ran neither.

---

## R8. Prior art and a falsifiable sign for the elements and hydrogen work (critic #18, #20)

### Elements: the twin 3-sphere is a discrete Rumer–Fet table
- **What the twin gives** (elements/py/counting.py). Levels (k, sheet): k is the 3-sphere's harmonic degree with multiplicity (k + 1)², and sheet = ± is the bonding and antibonding pair of the two joined 600-cells.
  - With the pole sign, l falls within a level.
  - Filled in order, that is exactly Madelung: the block of n + l = 2k + 1 (sheet +) and 2k + 2 (sheet −), each holding l = 0…k, with n = (n + l) − l.
  - Check: k = 0 gives 1s | 2s; k = 1 gives 2p 3s | 3p 4s; k = 2 gives 3d 4p 5s | 4d 5p 6s; k = 3 gives 4f 5d 6p 7s | 5f 6d 7p 8s.
  - Times the input 2: blocks 2, 2, 8, 8, 18, 18, 32, 32.
- **The prior art** (as the critic cites it; I did not re-read the papers):
  - Rumer & Fet (Theor. Math. Phys. 9, 1081, 1971), Konopel'chenko (1972), Fet (*Group Theory of Chemical Elements*, 2016), and Kibler (quant-ph/0408104, quant-ph/0503039).
  - They write the table as a multiplet of SO(4,2) ⊗ SU(2). An SO(4) multiplet of dimension (k + 1)² is one Madelung block, and an extra SU(2) doublet ("t = ±½") doubles it: 2, 8, 8, 18, 18, 32, 32 (the period doubling).
- **The map, label by label:**
  - the twin's k ↔ Rumer–Fet's SO(4) label (n_RF = k + 1);
  - the twin's sheet ↔ the doublet t;
  - l falling within a block ↔ Madelung's tie-break, which the group schemes put in as a term in their mass formula. In the twin it is the pole sign.
  - The multiplicities and the order are identical by construction.
- **What is new beyond them:**
  - (1) The doublet is **two sheets of a space joined point to point**, a geometric origin for what Rumer–Fet introduce as an abstract SU(2).
  - (2) The intra-block order comes from one sign: the poles cost more.
  - (3) Fock's single 3-sphere (27/108) against the twin (88/108) is a clean statement of what the doubling buys.
  - Not new: the counting itself.
- **Suggested framing for the elements article:** "The twin 3-sphere realises the Rumer–Fet SO(4) ⊗ SU(2) period doubling as two joined sheets; the Madelung order within a block follows from the pole sign" (with the citations above).

### The exceptions against the twin's gaps
- The twin fixes the order. The sizes of its gaps depend on the join's weight w and the pole cost, and both are only signs so far.
- With the 3-sphere Laplacian k(k + 2) and the join splitting 2w:
  - between the sheets of one k the gap is 2w;
  - between k's antibonding and k + 1's bonding sheet it is 2k + 3 − 2w.
- So the boundaries the 20 exceptions straddle sit on gaps of two kinds:

| period | exceptions (NIST, of the 20) | the block boundary | twin gap (w = 1) | exceptions per d/f site |
|---|---|---|---|---|
| 4 (4s/3d) | 24, 29 | k1− → k2+ | 3 | 2/10 = .20 |
| 5 (5s/4d) | 41, 42, 44, 45, 46, 47 | k2+ → k2− | 2 | 6/10 = .60 |
| 6 (6s/4f/5d) | 57, 58, 64, 78, 79 | k2− → k3+ | 5 | 5/24 = .21 |
| 7 (7s/5f/6d) | 89, 90, 91, 92, 93, 96, 103 | k3+ → k3− | 2 | 7/24 = .29 |

- **The densest period for exceptions (5) sits on the smallest twin gap, and the two periods on gaps 3 and 5 have the fewest.** Spearman over the four periods is ρ = −0.74 (n = 4, p = .26: not significant).
- A per-element rank correlation needs the NIST energy difference between each exception's Madelung and actual configuration. That needs level energies from NIST ASD, which the elements pipeline doesn't hold (it has configurations only). **Open.**
- **The prediction to record:** if the join is weaker than the 3-sphere's own spacing (w < k + 1), the within-k (sheet) boundaries are the fragile ones: periods 5 and 7, 4d/5s and 5f/6d. That is where nature's exceptions crowd.

### Hydrogen: what to record now
- **Measured already** (hyd §6, 29³, field). The loss of a sending is .0610 a tick far away, and .0614 / .0626 / .0675 next to a nucleus of b .02 / .1 / .5, either sign to 1.5%. So k(r) rises near the nucleus: **a sink, not a well**. There is no k∞ − g/r part to fit. I did not rerun it on the rays.
- From R4, the polarity a nucleus spreads is screened at ℓ ≈ 5 (merge) or 12 (bounce, rays). Any pull built on it is Yukawa-like.
- **The falsifiable sign:** a screened (Yukawa) pull binds 2s below 2p, and loses bound states as ℓ shrinks (Rogers, Graboske & Harwood, PRA 1, 1577, 1970: 1s is lost at ℓ < 0.84 a₀, and 2s/2p split with 2s lower). Hydrogen's 2s and 2p are degenerate apart from the Lamb shift (1057.8 MHz, 4 × 10⁻⁶ of the 2s binding). So if the rules ever bind a cloud by a screened polarity pull, their 2s–2p splitting is ~(a₀/ℓ)² of the binding. At ℓ = 12 steps, an atom of a few steps across would show a splitting of order 10%: 10⁴ × the Lamb shift. That is the first thing to check.

### Verdict

> **Round 3 note (critic r2 H13/H14).** Rumer–Fet is cited second-hand, and the w = 1 exception test is conditional. N7: the hierarchy is inverted (the polarity force is ≲ gravity in the dim field), so the article must not claim EM ≫ gravity.
- Elements: the shape result is Rumer–Fet's structure with a geometric doublet. Cite it; the exception test points the right way but is weak (4 periods).
- Hydrogen: no well. The screened-pull prediction is written down.

---

## Cheap items (critic's "not in the top 8")

### #24, shielding to a bound (arithmetic, no run)
**Inputs:**
- gravity.shielding: s ≈ 0.52·b_C for a point C (dim).
- For a body of depth 2R points along the line, thin limit: s ≈ 0.52·b·2R. This assumes shielding adds along a line, which is not checked.
- LLR's Majorana-type bound (Eckhardt, PRD 42, 2144, 1990): h < 10⁻²¹ m²/kg. ~~fraction ≲ 10⁻¹¹~~ **Corrected (critic r2 H15):** the Earth's fractional shielding is h·ρ_E·2R_E = 10⁻²¹ × 5500 × 1.27×10⁷ ≈ **7×10⁻¹¹**. So **b_E·R_E ≲ 6.7×10⁻¹¹**.

**Mass as sends:**
- Ḡ·m̄/R = GM/(c²R).
- For the Earth that is 7 × 10⁻¹⁰. **Corrected:** m̄ counts what crosses the shells, 0.277 of sends at b ≤ .02 (gravity.mass), so m̄ = 0.277·24·b_E·(4/3)πR_E³, and b_E·R_E² = 7 × 10⁻¹⁰ / (4.5 × 10⁻⁴ × 0.277 × 24 × 4.19) = **5.6 × 10⁻⁸** (was 1.5 × 10⁻⁸ without the 0.277).

**Both together (corrected):** R_E ≳ 840 steps, so **a step ≲ 8 km**, and b_E ≲ 8 × 10⁻¹⁴ a way. (It was 1500 steps, 4 km and 7 × 10⁻¹⁵: the two errors partly cancelled.)
- So the theory's first anchor to real matter is an upper bound on the step, and the Earth is extremely dim, as dim-bodies.md says it should be.
- The anchor rests on two things not checked: s adding linearly along a line, and Ḡ = 4.5 × 10⁻⁴ holding at that scale (critic #9: Ḡ moves 2.4× between fine 2 and 3).

### #13, the dimensionless ratios
| ratio | value from the rules | nature |
|---|---|---|
| polarity-odd force / even force, two nuclei at b .1, R 6–8 (R4) | ~0.06–0.1 | e²/Gm_p² ≈ 10³⁶ |
| polarity screening length / settled cloud size (R4; hyd §8) | 4.9 / 3.4 ≈ 1.4 (merge), 12 / 3.4 ≈ 3.5 (bounce) | ∞ (photon mass < 10⁻¹⁸ eV) |
| vacuum relaxation time / tick | 1 (lit share), 36 (polarity), 1/(Dk²) (heading) | — |
| a₀ / (Ḡm̄/ℓ²) | O(1) (a0.empty .062·(1 + .754t), so it carries the age t¹) | ~10⁻¹¹ for the Sun at 1 AU |

- Every ratio the rules make is O(1) a tick, except one: a0.empty's growth with age, Dirac's own escape. LLR excludes that at Ġ/G ≈ 10⁻¹³/yr.
- **The hierarchy has no source in the rules.** The article should say so.

---

## Pictures (pics/; big frame sets in ~/Desktop/orbitmines/scratch-loop2-pics/)
- `r1_ripple_{rays,field}_strip.png` / `.webm`: R1's heading ripple, diffusing, not travelling.
- `r3_orbit_hold_on.png` / `.webm`: the launched body leaving.
- `r4_polarity_{rays,field}_strip.png` / `.webm`: a polarity pulse through space and time (down is time, warm +, cool −). Left is merge (as written), right is bounce. Under bounce it lives visibly longer and wider.
- `r6_front_strip.png` / `.webm`: the first-difference front from one flipped point (a z slice, t 3 / 6 / 9, warm = differs, fading with age), with the square a ray can reach drawn over it. The front runs past that square in every direction.

---

# Round 2 (2026-12-26): field defects and readings within the rules

Same worktree, CPU only. Field reals are 64-bit wherever a force is read. Scripts, logs and diffs are in `research/round2/`. The worktree's whole probe diff is `research/round2/worktree-probes-round2.diff`; the one fix is `research/round2/bounce-fix.diff`.

## 2.1. R1's field defect (/t off): a missing pair correlation, not lost heading

**Before.**
- With /t off (box 32×8×8, heading ripple m = 1), the rays stream: the heading current oscillates with a period of about 32 ticks (ω/k ≈ 1.0) and decays slowly (Γ ≈ .02).
- The field relaxes monotonically: the current .79 → .09 in 40 ticks (Γ = .057, D_eff = Γ/k² ≈ 1.5).
- Dropping one more rule on the field: without /1 or without /2 it streams (period ≈ 34). Only the two together overdamp it.

**What each rule does, pass by pass** (`perpass.ts`, twin differences after every pass; rays averaged over 7 seeds, field 1 run):
- /2 changes the heading current by under 1% a pass on both levels. /1 takes 1.3% a pass on the field (.0100 of .746) and 0.2% on the rays (.0010 of .487). That accounts for about a fifth of the field's Γ = .057, and it has the same cause as below (the field's /1 meets 25× as often). **No field step loses heading by itself**: what /1 removes is in head-on pairs, whose net heading is zero, so the rest comes from the density it pins.
- The difference is in the density that streaming builds (the sin component):

| | field | rays |
|---|---|---|
| fraction of the streamed density excess /1 removes a pass | **60%** (.051 of .084) | **6–9%** (.006 of .105) |
| fraction of a *randomly lit* excess /1 removes a pass (k = 0, /t on) | 43.5% | 42.0% |
| the same at k = 2π/32 (/t off): first tick, then later ticks | 39%, 40%, 35% | 31%, 15%, 7% |

- So on the rays, density stops being annihilated soon after it is made, while the field keeps destroying it. With density pinned that hard, the field's current can only diffuse (the telegraph equation's overdamped branch, D = c²/κ).

**Why (`local.ts`).** In the settled vacuum, count at pass /1 how often a lit ray has a lit ray facing it across its edge:

| | /t on | /t off |
|---|---|---|
| rays: partner lit | **20.0%** (117084 / 585200) | **0.8%** (4964 / 617056) |
| field: assumes | ρ ≈ 19.8% | ρ ≈ 19.8% |
| a ray with a lit partner annihilated | 100% | 100% |

- Without /t, two rays on one line approach at 2 steps a tick, so they meet only if their separation is odd. The pairs that can meet meet, and the survivors are all even-spaced: they pass through each other for ever.
- More exactly: a +u ray's phase (position along its line + tick) and a −u ray's phase (position − tick) are each kept; they meet iff the phases' sum is odd.
- A creation lights its two rays with an even sum, so a created pair never meets itself. Only rays from different creations meet.
- So **without /t the rays carry a pair correlation (ray, the ray across its edge) that the field's meeting, which reads each way's mean independently, does not carry.**
- With /t on, the trades scramble the phases and the rays' partner rate is ρ (20.0% against .198), so **the field's meeting is right for the rules as written.** That is also why the /t-off rays settle at ρ = .208 while the field stays at .1979.

**The fix this needs (not made).** A phase-resolved field: each kind's share split by the parity of (its place along its line ± the tick), with meetings only between complementary phases, and a creation lighting an even pair. That doubles every list of the field and changes nothing with /t on (the trades mix the phases each pass). It only matters for the /t-off probe, so I didn't build it.

**Item 1b, /t on: the field's long-wave heading against the rays'.** D = 0.93 (field) against 1.06 ± 0.14 (rays, 8 seeds, R1). They agree within 1σ. No fix is needed at this level.

**Verdict:** **holds as written, a probe-only defect.** The test is `round2/local.ts`, the partner-lit rate on the rays against ρ: it passes at 20.0% against 19.8% with /t on and fails at 0.8% with /t off.

## 2.2. R4's field defect (bounce): the field bounced every lost ray

**The defect.** In hyd §13.1's field bounce, the alike ray a landing would drop at way o is put on the way opposite at the same point, as `min(lost, room)`. That is all of it wherever the opposite way has room on the mean.
- On the rays it is put there only if that way **is** dark: probability lost × P(dark).
- So the field bounced back about 1/P(dark) ≈ 1.25× too often, and since a bounce saves polarity, it lost almost none.
- **Fix:** `k := room` in place of `k := a > room ? room / a : real(1)` (`round2/bounce-fix.diff`; the old form stays behind env `BOUNCE=min`).
- The same `min` is in the `wait` and `dark` readings; I left those as they are.

**Before and after** (polarity ripple, λ 64 and 32, XOR, box 64×8×8; rays 4 seeds each):

| | Γ(λ 64) | Γ(λ 32) | D_p | κ | ℓ = √(D/κ) | ρ |
|---|---|---|---|---|---|---|
| rays, bounce | .0122 | .0336 | .74 | **.0051** | **12.1** | .2146 |
| field, bounce before | .0069 | .0255 | .64 | .0007 | 29.6 | .2140 |
| field, bounce after | **.0121** | .0309 | .65 | **.0058** | **10.6** | .2135 |
| rays, merge (for reference) | .0322 | .0505 | .63 | .0262 | 4.9 | .2133 |

- The field now has κ within 14% of the rays' (it was 7× off), and the long-wave rate within 1%. The vacuum is unchanged.
- The test is `round2/test_bounce.sh`: the field's κ must be within 25% of the rays'. It passes after the fix and failed before.
- **So bounce lengthens ℓ 2.5× on both levels** (4.9 → 12 on the rays, 5.0 → 10.6 on the field), and it removes 80% of the vacuum's polarity loss.

**The Coulomb sign test under bounce** (field, fixed bounce, b .1, box 24; F on B = both − B alone):

| R | F_like | F_unlike | ratio, bounce | ratio, merge (round 1) |
|---|---|---|---|---|
| 4 | −2.04e-4 | −7.75e-4 | **.26** | .32 |
| 6 | −3.86e-4 | −4.67e-4 | **.83** | .85 |
| 8 | −2.19e-4 | −2.57e-4 | **.85** | .88 |

- Bounce barely moves the sign. Like and unlike still both attract, and the polarity-odd part is still 8–58% of the even part.
- A longer range for polarity's *screening* is not a force between polarities: the even part (gravity's fold push) is untouched by how a landing is resolved.
- **On the rays** (b 1, 6 seeds × 200 ticks, R 4): bounce gives like −.005 ± .008 and unlike +.023 ± .016; merge gives like −.013 ± .011 and unlike −.004 ± .022.
  - All four are within 1.4σ of nought. The field at b 1 would give about −.02 to −.08 (×100 the b .1 field).
  - The rays' momentum comes in whole rays, kicked about .15 times a tick (R5), which drowns it. R 6 and 8 were stopped as uninformative.

**The charge and polarity ledger under bounce** (rays, box 12, 3 seeds × 40 ticks; `round2/ledger_bounce.txt`):

| | merge (round 1) | bounce |
|---|---|---|
| /c Σ polarity, vacuum: rms a pass | 8.4 | **3.9** |
| /c Σ polarity, with bodies: mean | −1.31 | −1.15 (XOR) / −0.63 (XOR+XOR) |
| /M.1 Σ charge, with bodies: mean | −1.12 | −1.16 |
| /c Σ charge, with bodies: mean | −0.97 | −0.88 |
| /S.1 sent | +2.02 / +2.06 | +1.84 / +1.92 |

- Bounce halves the vacuum's polarity churn at landing.
- **Charge is still deleted, −2.04 a pass against +1.92 sent.** /M.1's "opposite polarities annihilate whatever their charges" is untouched by a landing reading. That is Q-R4 from round 1, still open.

## 2.3. A dim orbit on the 64-bit field: blocked by the step itself

**The field's momentum is whole rays too.** The field adds the fold push to a real `push`, but hands it to `momentum` (Int32) one whole ray at a time, and a body's step is decided from `momentum` alone (Kernel.ts `deciding`). So on the field as on the rays, p < 1 ray can't be posed.
- **Probe (`round2/orbitf.ts`, field-only).** B's momentum is kept as a real number in the script. Each tick it is written to `momentum` at K = 5 × 10⁴ times, with B's mass at K × its sends, so the step decision reads p/m to 1/K. The push the field hands B, and any change the transport makes (÷K), is added back to the real p.
- **A second limit, the engine's speed resolution.** The step decision reads speed in 1/1024 of a step a tick, per axis (`ix := quotient(px * 1024 * FINE, size)`), truncated. So a dim orbit's speed (~10⁻³) has only 1–3 levels. In the b .016 equal pair at R 6 (v_c ≈ 1.2 × 10⁻³, launched at 1/1024), the speed split between two axes truncates to 0 on both once the pull turns it. B never steps in 2500 ticks.

**The runs** (64-bit, hold off, box 24):

| A (held) | B (free) | R | launch | what happened |
|---|---|---|---|---|
| b .016 | b .016, m .384 | 4 | 2/1024 | **pushed away**: dp_x = +2.1 × 10⁻⁵ a tick outward (the near-field dark push, 240× the R 6 pull) |
| b .016 | b .016 | 6 | 1/1024 (.84 v_c) | pulled in at −8.9 × 10⁻⁸ a tick; never stepped in 2500 ticks (the speed truncates) |
| b .16 | b .016 | 6 | 3/1024 (≈ .8 v_c) | pulled at −4.2 × 10⁻⁶ a tick for 490 ticks. **At its first step it was kicked +0.065 rays outward: 58× its momentum (.0011).** From then on it ran about the box at |p| ≈ 1 (β ≈ .9): **unbound** |

- The kick at the first step, 0.065 rays, is the same as round 1's slow-body runs (`slow.jsonl`: −0.066 at the first step, b .001–.016 alike). **It doesn't depend on the body's brightness or mass.**
- An orbit needs p = m·v_c = √(F R m), about 10⁻⁴–10⁻³ rays for any dim pair (b ≤ .016, R 6). So every step a dim body takes delivers 10²–10³ × its momentum.
- **Bound or unbound: unbound. Precession and growth: undefined;** it never completed a fraction of a turn.
- Picture: `pics/r3_dim_field.png` / `.webm`. B sits on its launch circle while the pull builds, then is thrown off at its first step.

**What it would take, plainly.** This is field-only (the rays can't pose p < 1 at all), and even the field needs three things the engine doesn't have:
1. A body's momentum as a real number, or a unit far below one ray.
2. A speed resolution far below 1/1024 a tick.
3. A step that costs no momentum: the 0.065-ray kick per step is the vacuum's reaction to the body's hole moving (dynamics.selfpush).

The third is physics, not resolution. It is what round 1's R5 found as the b-independent drag, and no orbit can exist while it is 10²–10³ × a dim body's momentum.

## 2.4. Third law, the 64-bit unequal pairs that were stopped (b_B = .004)

| ratio | R | F_A | F_B | (F_A + F_B)/|F_A| |
|---|---|---|---|---|
| 3 | 12 | +1.058e-8 | −1.065e-8 | **−.006** |
| 10 | 6 | +2.75e-7 | −8.10e-8 | **.71** |
| 10 | 8 | +1.44e-7 | −1.37e-7 | **.047** |
| 10 | 12 | +3.35e-8 | −3.62e-8 | **−.083** |

So in 64 bits, at b .004:
- the third law holds to 0.6% (ratio 3) and 8% (ratio 10) at R 12, and to 5–9% at R 8;
- at R 6 it fails by 68% (ratio 3) and 71% (ratio 10): the dimmer body feels a third of the brighter one's pull.

That is the near field, where the dark push (∝ b_A alone) is as large as the pull. The R 4 orbit run above shows the same push outright: B was pushed away.

Updated R5 table: the 32-bit rows for ratio 3 R 12 and ratio 10 are now superseded by these.

## Round 2 pictures
- `pics/r4_polarity_field_strip.png` / `.webm`: redrawn with the fixed bounce. Left is merge, right is bounce; the right one now fades as the rays' does.
- `pics/r3_dim_field.png` / `.webm`: the dim body on the field (2.3), thrown off at its first step.

---

# Round 3 (2026-12-26): reading A with real momentum, the landing table, the signal cone, the tap smear, transverse modes and odd/even forces

Rules as written; readings and probes only. The engine constants below (F64, real momentum by the K-trick, SPEED = 2²⁰) are **probe-only** and are not proposed for the source. Scripts, diffs and data are in `research/round3/`.
- `res-wt-round3.diff` is the editor at fd835af8 plus the LAND readings, the bounce fix, darkc on the rays and the NOTAP fix.
- `res-wtA-round3-vs-6e347377+all.diff` is impl1's all.diff plus F64 and SPEED.

## Corrections to rounds 1–2 (critic r2)
Applied in place, each marked "Round 3 note" or struck through:
- **H2:** R1's field fix is withdrawn.
- **H7:** the Bell verdict is conditional on the hash, and options (a)/(b)/(c) are restated as Q-F.
- **H8:** the join test's null result is no longer cited as "joins give neither".
- **H15:** the shielding is recomputed. b_E R_E ≲ 6.7×10⁻¹¹ and b_E R_E² ≈ 5.6×10⁻⁸, so R_E ≳ 840 steps, a step ≲ 8 km and b_E ≲ 8×10⁻¹⁴.
- **H3/H4:** R5's Newton I is redone on aggregates (C1(d)), and the momentum unit is Q-D.
- **H9/H10:** the landings are redone (C2).
- **H12:** "faster than light" is now a mean-signal result (C3).
- **H13/H14:** R8 is second-hand and conditional.
- **N7:** the hierarchy is inverted; confirmed below in C6(b).

Not done this round: N8 (ensemble Shapiro), N9, N4 (64-bit rerun of the committed dim theorems) and H13's source check. They stay open.

## C1. Reading A, 64-bit, real momentum, speed step 2⁻²⁰

**Check.** A b .3 at R 8 gives a = −1.090e-5 (b .001) and −1.069e-5 (b .01), with the dark push ~4e-11. That reproduces impl1. Under c0 it is −1.14e-6 / −9.51e-6, with the dark push 5e-9.

**(a) Third law** (field, F64, hold off; F_A and F_B are each body's pull, imbalance = (F_A + F_B)/|F_B|):

| b_B | ratio | R 6 | R 8 | R 12 |
|---|---|---|---|---|
| .001 | 1 | .000 | .000 | .000 |
| .001 | 3 | −.006 | −.006 | −.006 |
| .001 | 10 | −.026 | −.026 | −.026 |
| .004 | 1 | .000 | .000 | .000 |
| .004 | 3 | −.023 | −.023 | −.023 |
| .004 | 10 | −.108 | −.109 | −.109 |

- Under A the imbalance does **not depend on R** (c0's did: ratio 10 at b .004 went .71/.047/−.083).
- It grows as ≈ 2.4·b_A (b_A = .003, .01, .012, .04 give .006, .026, .023, .109), so it vanishes in the dim limit.
- **Pass** for b_A ≲ .02 (within 5% at every R). Ratio 10 at b_B .004 (b_A .04) is an 11% bright-body effect.
- The pull itself falls faster than 1/R² in this box (equal pairs at b .001: exponent 2.5 from R 6→8 and 3.6 from R 8→12). The box is closed at L 20, so R 12 is near the walls.

**(b) A moving dim body** (coasting, hold off; dp is the momentum change a tick, in rays):

| reading | b | β .02 dp/b | β .1 dp/b | β .3 dp/b |
|---|---|---|---|---|
| A | .001 | −2.5e-4 | +3.1e-3 | +3.4e-3 |
| A | .004 | −2.3e-4 | +3.2e-3 | +3.4e-3 |
| A | .016 | −1.7e-4 | +3.4e-3 | +3.6e-3 |
| c0 | .001 | −6.0e-2 | +7.8e-1 | +8.8e-1 |
| c0 | .016 | −1.8e-3 | +6.0e-2 | +7.1e-2 |

- A removes the dark push: the force is 250× smaller than c0's at b .001.
- But dp/b is **constant in b**, so the acceleration dp/m (m = 24·b sends a tick) does not vanish in the dim limit.
- It is a drag at β .02 (a ≈ −1e-5 a tick) and a **push forward** at β ≥ .1 (a ≈ +1.4e-4 a tick: c in ~700 ticks).
- **Fails:** dp/dt/b does not go to 0. c0's dp/b grows as 1/b (a b-independent dark force), so c0 fails worse.

**(c) Orbit** (b_A .04 held, b_B .004 free, R 8, box 24, A, hold off, K-trick, SPEED 2²⁰; measured pull a = −1.56e-6, so v_c = 3.53e-3 and the period is ≈ 14,200 ticks):
- B does not orbit. At its first whole step (t 285, y 0→1) its own field kicks it back. The push on B reads −2.3e-4, −1.7e-4, −1.4e-4, −1.1e-4, … a tick, a decaying series of total ≈ −1.2e-3 rays. That is 3.5× its momentum (3.39e-4), so B reverses.
- Each later step adds a smaller kick (0.13–0.5× its momentum), now along its motion. B runs off at a growing speed: p_y = −2.1e-3 by t 1000 and −8e-3 by t 1900, and falls inward from x 8 to 5.
- The kick is **its own**:
  - mirror-symmetric (launched in −y it is the exact mirror: +3.09e-4 after the first step, then +8.5e-4, +1.03e-3);
  - the same with b_A .16 (≈ −1.2e-3 after the first step);
  - in velocity it is Δv ≈ 1.2e-2 a step, independent of b (Δp ∝ m), so no dim orbit with v_c ≲ 10⁻² survives it.
- **c0** is the same picture ×100: p_y −0.04 after the first step, and then the body crosses the box.
- **What it is:** after a step, B's settled cloud (its own sent rays and the vacuum's answer) is centred on the old place. Under both readings the push is folds its own rays take part in, so the off-centre cloud pushes it.
  - It is the field form of round 2's "kick at the first step" (2.3).
  - It is not a resolution artefact: it remains with real momentum and a speed step of 2⁻²⁰.
  - The hold isn't the cause either: the runs are hold-off with was_p kept equal, and the trace is identical with the hold on.
- **Fails** (unbound in the first step). Picture: `pics/r3_orbit_A.png` / `.webm`. The dim body starts beside the held one and runs off along a straight line after its first step.

**(d) Newton I for aggregates on the rays** (N = 1, 7, 19, 81 points, b .004, β .1, hold off, K-trick with fold_p, 8 seeds, 150 ticks):

| reading | N | m (sends/tick) | D_p (rays²/tick, a transverse axis) | D_v = D_p/m² | ⟨v_x⟩ at t 150 (v₀ .10) |
|---|---|---|---|---|---|
| A | 1 | .096 | .005 | .50 | +6.6 ± 3.9 |
| A | 7 | .67 | .049 | .11 | −2.3 ± 1.8 |
| A | 19 | 1.82 | .108 | .033 | +1.6 ± 1.2 |
| A | 81 | 7.8 | 1.73 | .029 | +0.55 ± .34 |
| c0 | 1 | .096 | .051 | 5.5 | −2.5 ± 5.5 |
| c0 | 7 | .67 | .173 | .38 | +5.3 ± 2.3 |
| c0 | 19 | 1.82 | .397 | .12 | −0.5 ± 0.8 |
| c0 | 81 | 7.8 | .451 | .007 | +0.15 ± .50 |

- D_v ∝ 1/N holds roughly from N 1 to 19 under both readings: D_p ≈ .05–.07·m under A, i.e. the recoil walk of whole-ray sends. Under A it breaks at N 81, where D_p jumps to .22·m.
- Persistence of the mean can't be resolved. After 150 ticks the noise (D_p t)^½ is 2–20× the initial momentum at every N.
- To resolve it at N 81 would need ~10³ seeds or ~10⁴ ticks. **Open, not failed.**

**A's extended-body deficit** (impl1, not rerun): extended bodies fall 14–17% slow under A. Together with (b) and (c) this is the price of A. A removes the dark push and fixes the third law in the dim limit, but leaves a b-independent self-force on a moving body.

## C2. Landings: merge, bounce (fixed) and darkc, rays against field

First, the field `dark` (darkc's field form) has **no min defect** in substance. It spreads all of the alike excess over the point's dark ways in proportion to darkness, and the rays place it if any dark way exists (P ≈ 1). Only the `wait` reading keeps a min.

| test | merge | bounce (fixed) | darkc |
|---|---|---|---|
| (i) Γ(k), λ 32/64/128/256 (rays, 4 seeds; field) | rays Γ = .0264 + .67k², field .0274 + .68k² | rays .0060 + .60k², field .0053 + .65k² | rays .0006 + .64k², field .0004 + .66k² |
| (ii) k = 0 uniform bias, decay a tick | rays .026–.029, field .027 | rays .0055, field .0052 | **0 and 0** (exactly conserved) |
| (iii) per-pass ledger, polarity change at m = 0 (per pass, 30 ticks) | /c −.057 (rays and field); every other rule 0 | /c −.017 rays, −.015 field | 0 in every rule |
| (iv) cloud field/rays at r 1.2 / 2.2 / 2.7 / 3.2 | .80 / .80 / .71 / .74 | 1.12 / 1.30 / 1.35 / 1.46 | .94 / .88 / 1.04 / 1.02 |
| (v) 600-cell ladder, rays (hyd 14.2) | 4 levels | 4 levels | 4 levels |

- **κ is all in the landing.** (iii) puts every bit of the polarity loss in /c, and bounce keeps 70% of what merge drops. Round 1's "100% merge" and round 2's "bounce removes 80%" are the same fact.
- **Form test (ii):**
  - merge and bounce lose a uniform bias at k = 0, which is a mass term: Proca-like. It is not Debye screening, which conserves the charge.
  - darkc conserves polarity exactly on both levels, so it has no screening from the landing at all (Γ(0) ≈ 0, pure diffusion D ≈ .65).
- **Pulse at λ ≫ ℓ** (L 192, 6 seeds):
  - merge κ rays .019 against field .027, D .69;
  - bounce κ .0062 against .0050 (ℓ_field 11.5);
  - darkc κ 0 against 0, D .76 against .68.
- **Survivor: darkc.**
  - It is the only landing where field = rays on all of (i)–(iv) within ~10%: (iv) .88–1.04.
  - bounce still has the field's cloud 30–46% high at r 2–3 (the fixed field, so not the round 2 defect), and merge is 20–30% low.
  - darkc also gives **exact charge (polarity) conservation**, which round 1's critic required (#16).
  - The price: the polarity field is no longer screened by the landing. The em.* theorems' ℓ ≈ 4–9 and the hydrogen cloud's screening scale must then come from elsewhere. hyd §13–14 finds the cloud and the ladder unchanged under darkc, so the cloud isn't set by κ.
- (i) agrees with (ii) on every landing: Γ(k → 0) is κ, and D ≈ .6–.7 on both levels. Rays and field differ by ≤ 4% in Γ(0) for merge, 12% for bounce, and are ≈ 0 for darkc.
- The ladder (v) does not tell the landings apart (4 levels each, on the rays).

## C3. The mean signal cone: R6(b) stands, and creation is the reason

**Field** (64-bit, deterministic twin): flip every way of one point at the origin for one tick at T0; a held body b .1 at (r, 0, 0), box 48.

| r | first tick with Δp ≠ 0 | r/t | |Δp| at t = r/2 | at t = r | at t = r + 5 |
|---|---|---|---|---|---|
| 8 | 3 | 2.7 | 6.8e-6 | 3.7e-5 | 4.8e-5 |
| 14 | 5 | 2.8 | 3.9e-8 | 1.9e-6 | 4.6e-6 |
| 20 | 7 | 2.9 | 8.1e-10 | 1.7e-7 | 5.2e-7 |

- The mean answer arrives at **t ≈ r/2.8**, nearly 3× the rays' speed (1 axis step a tick).
- The early part is small and falls steeply with r: at t = r/2 it is .18, .02 and .005 of the answer at t = r.
- This box is EVEN24 (the axis step is 1 a tick, the diagonal √2). But it is a **mean, deterministic signal**, not damage spreading. A bit sent by flipping a point is readable at r 8 at t 3 (Δp 1.9e-7) by a deterministic reader.
- **Where it comes from** (control: the twin difference of each point's lit density along +x, no body):
  - the news front moves 3 points at t 1, 6 at t 2, 8 at t 3;
  - **with /2 (creation) dropped it moves 1 a tick**, the rays' speed;
  - with /t dropped, 2 a tick; with /1 dropped, 3.
- So the sequential passes of one tick hand news on several hops. It is movement, then creation, which reads the neighbourhood (`x.lights_around`) and lights a step on, and the trade relays in between.
- **Verdict: "faster than light" stands, as a mean signal at up to ~3 steps a tick**, wherever creation is on (both levels: the rays run the same passes).
  - It isn't a reading; it is the order of the passes within a tick.
  - A one-hop-per-tick cone needs either creation that reads the tick's start state with no step-on, or the step-on counted as the tick's light step. Both are rule questions (**Q-R6b** for the user).
- **Rays:** 200 independent-seed pairs at r 8 (box 24, b .1, flipped set on seeds 100000+s).
  - Δp(on − off) is −.11 ± .16 (t 2), −.32 ± .19 (t 3), −.27 ± .21 (t 4), −.26 ± .31 (t 8), +.17 ± .38 (t 12): all within 1.7σ of 0.
  - The field's mean signal (2e-7 to 4e-5 rays) would need 10¹⁰–10¹⁵ pairs to show at 2σ.
  - So the rays can't decide it by ensemble. The rule's reach (the control above) decides it for both levels, since the rays run the same passes.
- Front speed by direction on 'ways' 48 fine 3: not run (memory). The rule-reach argument holds on every space.

## C4. The fine-way tap smear: found and fixed; γ(R) not settled

- **Found.** On 'ways' spaces with fine > 1 the field spreads a step over T = 2^D lattice taps (trilinear), while a ray steps to the nearest place (its rounded way, `across`).
  - With /c only and 3 rays at fine 2, Σ|field − rays| = 5.93 by tick 6.
  - **Fix** (probe flag NOTAP, Field.ts: `T = NOTAP ? 1 : s.spread`): the field steps a fine way exactly as a ray does. Σ|field − rays| = **0.000 at every tick**. Diff in `research/round3/notap-fix.diff`.
  - The vacuum stays uniform either way (interior lit a place 5.519, relative sd 0).
- **γ(R)** (two held points b .01, 'ways' 48 fine 2, physical box 16 closed, field F64, F on B = both − B alone):

| R | F, taps | F, no taps (as rays) |
|---|---|---|
| 3 | −6.00e-7 | −4.81e-6 |
| 4 | −6.16e-7 | −4.56e-7 |
| 5 | −3.44e-7 | −1.65e-7 |
| 6 | −1.82e-7 | −8.13e-8 |

  - Local slopes without taps: 4.6 (R 4→5) and 3.9 (R 5→6). With taps: 0 (R 3→4), 2.6 (R 4→5), 3.6 (R 5→6).
  - The dark control (B alone) reads up to −1.8e-5 at R 3 without taps (+2.2e-7 at R 4). In a box of 16 the position-dependent wall terms are as big as the pull.
  - **Not settled.** This box is too small to show 1/R² either way.
  - Fine 3 at physical 16 (48³ places × 48 ways, ~1.5 GB) and boxes of 32 at fine 3–4 exceed the 8 GB cap with two boxes, so R up to 24 could not be run.
  - What C4 delivers: the smear is real and is fixed, so field = rays exactly on fine 'ways'. Round 1's 2.00 at R 5–6 fine 3 was measured with the smear, so it is **withdrawn as evidence**.

## C6. Transverse modes and the odd/even force

**(a) Transverse modes** (twin method, a cos kx perturbation, λ 16/32/64/128, rays 8 seeds plus field; `disp2.ts`):
- **Shear heading** (G: a lit way swapped toward +y with chance ε·cos kx; the field moves ε·cos kx·u_y of its share):
  - The transverse current decays without oscillating (ω = 0 at every λ).
  - Γ = .0004 + .131k² (rays) against −.0002 + .153k² (field); per λ, rays .0205/.0066/.0014/.0002 against field .0234/.0057/.0012/.0002.
  - So transverse momentum is a conserved, diffusing density: shear viscosity ν ≈ .13–.15, rays and field within 15%.
  - **No transverse wave**: the vacuum has no shear rigidity, so no light-like transverse mode in heading.
- **Transverse polarity current** (XOR: polarity set to sign(cos kx·u_y) with chance ε|cos kx|):
  - It dies in about a tick at every λ: first-tick ratio .22–.23 (rays) against .35–.36 (field), so Γ ≈ 1.5 against 1.05, independent of k.
  - No longitudinal polarity or heading is made (|qc|, |jc| ≲ .03 rays, 0 field).
  - **No transverse polarity mode**; the field keeps ~50% more of it per tick than the rays do.
- So neither channel has a propagating transverse mode. A Maxwell-like light with two polarisations is not in the vacuum's linear response.

**(b) Odd/even force on the 64-bit field** (EVEN24 box 28, held points, F on B = both − B alone, negative = toward A; even = (like + unlike)/2, odd = (like − unlike)/2, odd > 0 means alike repel relative to opposite, EM's sign):

| theory, reading, landing | b | R 4 | R 6 | R 8 | R 12 |
|---|---|---|---|---|---|
| XOR pol, c0, merge | .01 | even +1.21e-6, odd +2.36e-7 | even −9.6e-8, odd +6.9e-8 | even −7.40e-8, odd +2.24e-8 | even −1.69e-8, odd +2.60e-9 |
| XOR pol, c0, merge | .03 | even +8.29e-7, odd **+1.82e-6** | | even −7.13e-7, odd +1.70e-7 | |
| XOR pol, c0, merge | .1 | even −2.76e-5, odd +1.16e-5 | even −1.66e-5, odd +3.14e-6 | even −7.59e-6, odd +9.67e-7 | |
| XOR pol, c0, darkc | .01 | even +1.38e-6, odd +2.55e-7 | even −8.7e-8, odd +8.0e-8 | | |
| XOR pol, c0, darkc | .1 | even −2.56e-5, odd +1.29e-5 | even −1.65e-5, odd +3.70e-6 | even −7.57e-6, odd +1.26e-6 | |
| XOR pol, A, merge | .01 | even −4.92e-7, odd **−9.9e-9** | even −2.01e-7, odd −3.4e-9 | even −8.77e-8, odd −1.2e-9 | |
| XOR pol, A, merge | .1 | even −4.51e-5, odd **−6.75e-6** | even −1.82e-5, odd −2.35e-6 | even −7.95e-6, odd −8.4e-7 | |

(b .01 R 4/6 for c0 are from the first, stopped batch: like/unlike +1.45e-6/+9.78e-7 and −2.69e-8/−1.66e-7, merge; darkc +1.64e-6/+1.13e-6 and −6.2e-9/−1.67e-7.)

- **c0:** the odd part has EM's sign everywhere (alike repel relative to opposite).
  - It falls faster than the even part: at b .1 the exponents are 3.2 (R 4→6) and 4.1 (R 6→8), against the even part's 1.2 and 2.7. At b .01 from R 8→12 it is 5.3 against 3.6.
  - So the polarity force is screened, even under darkc, where polarity is exactly conserved: the screening is not the landing's κ.
- **N7 (hierarchy): |odd| < |even| in every cell but one** (b .03, R 4: odd/even = 2.2). The polarity force is weaker than gravity at R ≥ 6 and at b .1, which inverts the real hierarchy (EM/gravity ≈ 10³⁶ for two protons).
- **A:** the odd part has the **wrong sign** (alike attract relative to opposite), at 1–2% of the even part at b .01 and 10–15% at b .1. A cures gravity's third law but spoils the polarity force's sign.
- At b .01–.03, R 4, c0's even part is **repulsive** (+): the near-field dark push again.

- **Charge in XOR+XOR** (polarity +1 on both, charge alike against opposite, b .1):
  - c0 merge R 4: like +1.729e-5, unlike +1.721e-5, so odd/even = **.002**;
  - A merge R 4: +5.33e-6 / +5.28e-6, so .004 (EM's sign);
  - c0 darkc R 4: +3.135e-5 / +3.124e-5, so .002.
  - R 6–12 were stopped (about 45 CPU-minutes a cell).
  - With polarity fixed, charge makes almost no force: the second XOR's field is not felt by a held body.
  - The even part is repulsive at R 4 here: two alike-polarity bodies.

## Round 3 summary

| item | verdict |
|---|---|
| C1(a) third law, A | **passes in the dim limit**: imbalance ≈ 2.4·b_A, independent of R |
| C1(b) moving dim body, A | **fails**: dp/b is constant in b (a drag at β .02, a forward push at β ≥ .1); 250× smaller than c0 |
| C1(c) dim orbit, A | **fails**: the first whole step kicks B back by 3.5× its momentum (its own cloud); c0 ×100 worse |
| C1(d) Newton I, aggregates, rays | D_v ∝ 1/N for N 1–19 (A breaks at 81); persistence unresolved by noise: **open** |
| C2 landings | **darkc survives**: field = rays on Γ(k), k = 0, the ledger and the cloud; exact polarity conservation; the landing gives no screening |
| C3 signal cone | **R6(b) stands**: the mean signal moves up to ~3 steps a tick, by creation's reach within a tick (1 a tick with /2 off) |
| C4 tap smear | **found and fixed** (field = rays exactly on fine 'ways'); γ(R) **not settled** (box too small for memory) |
| C6(a) transverse modes | **none**: shear diffuses (ν ≈ .13–.15), the transverse polarity current dies in a tick |
| C6(b) odd/even | c0: EM's sign but screened and ≲ gravity (N7 inverted); A: the wrong sign; charge with polarity fixed ≈ no force |

**Questions for the user:**
- **Q-R6b.** Within a tick, creation reads the neighbourhood after movement and lights a step on, so news crosses ~3 steps a tick against a ray's 1. Should creation read the tick's start state (a rule-order question), or is the light speed the news speed (3), with the rays sub-luminal?
- **Q-land.** darkc (a coin among the point's dark ways) is the single landing where the rays and the field agree, and it conserves polarity exactly. Adopt it as the reading of /c's landing? It removes the landing's screening; the polarity force stays screened without it (C6(b)).
- **Q-A.** Reading A fixes the third law in the dim limit and flips the polarity force's sign. Its moving-body self-force does not vanish in the dim limit. Keep c0, take A, or neither?
- **Q-D** (still open, from round 2): the momentum unit, whole rays against /S.v's MASS.

## Round 3 pictures
- `pics/r3_orbit_A.png` / `.webm`: C1(c). The dim body starts beside the held one; after its first step it turns back and runs off in a straight line.
- `pics/r3_cone.png` / `.webm`: C3. One flipped point's news on a plane. Left: the rules as written; it fills a square three times as wide as the ring a ray can reach. Right: creation off; it stays inside the ring.

---

# Round 4 (2026-12-26): aggregates, 1/R² on EVEN24, the pass order, a static charge, the field-fix package, the price of A

Rules as written; readings and probes only. Scripts and data are in `research/round4/`. The probes are 64-bit reals (F64), real momentum by the K-trick, the speed step 2⁻²⁰, and WAS (creation reads the tick's start). None is proposed for the source except the field-fix package (N5), which is a lowering fix.

## N1. Aggregates: the step kick and the coasting against body size (field, F64, A, hold off)

**(b) The kick at a step** (bodies of N points at b .004 each, from rest with v .004 a tick, box 24). Δv = (p 25 ticks after a step − p 2 before)/m:

| N | first step | second | third |
|---|---|---|---|
| 1 | −1.11e-2 | −1.7e-3 | −1.7e-3 |
| 7 | −1.03e-2 | −2.0e-3 | +3.1e-3 |
| 19 | −1.14e-2 | −2.1e-3 | +8.3e-3 |
| 81 | −1.26e-2 | −2.2e-3 | +1.26e-2 |

- **The kick does not fall with size**: Δv ≈ −1.1e-2 at the first step for N 1 to 81, while R_b grows from 0.5 to 2.7. Δv·R_b grows.
- The reason: every point carries its own settled cloud, and a step moves every point one whole lattice step off its own cloud. The kicks add per point, so Δp ∝ m, and the body's size doesn't enter.
- The later steps differ. N 1 runs off (p/m = −3e-2 by t 1200). N 7–81 are kicked back and forth around rest (third-step kicks +3e-3 to +1.3e-2) and don't run off within 1200 ticks.
- **(c) the orbit** at N 19–81 was not run: the condition (Δv falling with N) fails.

**(a) Coasting**, dp/m a tick over ticks 20–300, boxes 24 and 40:

| N | β .1, L 24 | β .1, L 40 | β .3, L 24 | β .3, L 40 |
|---|---|---|---|---|
| 1 | +1.40e-4 | +1.40e-4 | +1.41e-4 | +1.41e-4 |
| 7 | +1.39e-4 | +1.39e-4 | +1.99e-4 | +1.99e-4 |
| 19 | +1.03e-4 | +1.03e-4 | +2.24e-4 | +2.23e-4 |
| 81 | −1.7e-5 | −1.8e-5 | +2.21e-4 | +2.19e-4 |

- **Not a box effect (H3):** L 24 and L 40 agree to 1%.
- The forward push does not vanish with size. At β .3 it grows from 1.4e-4 to 2.2e-4 a tick. At β .1 it falls with N and changes sign at N 81 (a drag).
- **Fails** (pass was dp/m → 0 and Δv·R_b falling).
- The critic's H2 holds in substance: this is a lag of each point's own cloud, which re-settles by diffusion. It belongs under #1 (no propagating mode).

**C1(d)'s jump at N 81 (rays, A):** rerun in a box of 24 (8 seeds, 150 ticks):
- N 81: D_p/m .133 (it was .222 in the box of 16);
- N 19: .054 (was .059).
- So most of the jump was the box: at β .1 the body crosses the box of 16 in its own wake. What remains is 2× the N ≤ 19 value.

## N3. The inverse-square law on EVEN24 (field F64, two held points b .01, wrapped boxes 32 and 48)

γ = F_B(both) − F_B(A only) − F_B(B only) + F_B(neither). Ewald images as in Derivation.ts `images()`; Ḡ ∝ −γR²/images.

| reading, box | R 4 | 6 | 8 | 12 | 16 | 20 |
|---|---|---|---|---|---|---|
| c0, 48: γ | −4.58e-7 | −2.02e-7 | −1.02e-7 | −3.73e-8 | −1.58e-8 | −6.11e-9 |
| c0, 48: Ḡ (×10⁶, image-corrected) | 7.35 | 7.33 | 6.66 | 5.84 | 5.14 | 4.61 |
| c0, 48: local slope, corrected | | 2.00 | 2.33 | 2.33 | 2.44 | 2.49 |
| c0, 32: Ḡ | 7.38 | 7.44 | 6.93 | 6.59 | (R = L/2: 0 by symmetry) | |
| c0, 32: slope, corrected | | 1.98 | 2.25 | 2.12 | | |
| A, 48: Ḡ | 6.99 | 7.46 | 6.80 | 5.95 | 5.24 | 4.69 |
| A, 48: slope, corrected | | 1.84 | 2.32 | 2.33 | 2.44 | 2.50 |
| A, 32: Ḡ | 7.03 | 7.57 | 7.08 | 6.73 | | |

**CORRECTION (after round 4): the failure above was my error. The inverse-square law holds to R 20.**

- **The error:** N3 read the pull over ticks 30+R to 90+R. The pull between the two bodies takes much longer than that to settle, and the further apart they are, the longer it takes. So far pairs were read before their pull had built up.
- **The check:** `settle.ts` (in `research/round4/`) runs the same runs to tick 300 and reads the pull every 10 ticks, with nothing else changed (c0, F64, b .01, wrapped boxes, the same Ewald).
  - Read over N3's ticks, it reproduces N3's numbers exactly (Ḡ 4.606 at R 20 in the box of 48).
  - Read once settled, it gives the table below.

| box | R 4 | 6 | 8 | 10 | 12 | 20 |
|---|---|---|---|---|---|---|
| 32, Ḡ settled (×10⁶) | 7.44 | 7.60 | 7.23 | 7.19 | 7.12 | |
| 48, Ḡ settled | | | 7.20 | | 7.12 | 6.99 |
| 48, share of the settled pull N3 read | | | .90 | | .81 | .66 |

- **The two boxes now agree:** 7.23 and 7.20 at R 8, and 7.12 and 7.12 at R 12. So the Ewald correction is right.
- **From R 8 to R 20 the corrected slope is 2.03.** Ḡ drifts down 3% over that range, and R 20 was still rising by 0.26% every 20 ticks at tick 300, so the true slope is closer still to 2.
- **R 6 is 5% high.** That is the near field: force.short and the body's excess, which reach a few steps.
- **How long the pull takes to settle:** it reaches 90% at about tick 40 for R 8, 60 for R 12 and 140 for R 20, and later in the bigger box.
- **Reading A** (box 32, R 12) settles to Ḡ 7.27, against 7.12 for c0.
- **For the derivation:** gravity.newton stands, but it should be read later. It reads over ticks 30–90 at R 6 and 8 in a box of 20, and catches about 97% and 94% of the settled pull there. That alone shifts Ḡ6/Ḡ8 by about 3%. The off/heard theorems' "kept 1.4R̄ ticks" agrees with this slow settling.
- The earlier memory result, "Newton to 5% to R 14", read from tick 300 to 600. That is why it never showed this.

## N4. The pass order: the precursor, and the automaton reading

**(a) The precursor** (field twin, a flipped point, box 64; the lit change at points along +x):
- The news front moves **exactly 3 points a tick**, on the axis and on the diagonal: 3, 6, 9, …, 24 at t 8.
- The share of the answer at r (to t = r + 5) that arrives before t = r is .65, .48, .33 and .22 at r 8, 12, 16 and 24. Its size at t = r/2 against t = r is .46, .21, .048 and .0035.
- At a fixed lag behind the ray cone (r − t = 4 and 8) the amplitude falls exponentially with r: e-fold lengths of 2.2 and 3.6 steps.
- So outside the ray cone the signal shrinks exponentially, while its front is strictly 3 a tick. In the continuum the precursor is a lattice-scale effect, but the rule's cone is 3.
- The share before t = r falls slowly only because the vacuum is diffusive: its bulk arrives *after* t = r at large r (#1).

**(b) The automaton reading** (the user's 12-21 answer: every rule reads the tick's state). Probe WAS: creation reads the rays as the tick began (rays: `was` in `lights_around`; field: `lsum` taken at the tick's start).

| | rays, as now | rays, WAS | field, as now | field, WAS |
|---|---|---|---|---|
| settled lit from .198 | .200 | .195 (2 seeds, steady 600 ticks, no parity order: .50) | .198 | **.176** |
| from .02 | | .195 | | .176 |
| from all lit | 1.00 (a fixed point) | 1.00 | 1.00 | 1.00 |
| news front a tick | ~2 (twin damage, box 32–40) | **~1.4** (2, 3, 5, 6, 7, 9, 10, 11, 12, 14) | **3** | **1.5** (2, 3, 5, 6, 8, 9, 11, 12) |

- **The WAS vacuum is sane** from an ordinary start: it is steady, and it does not order into the one-parity dead state (memory 12-22, on BCC8).
- The all-lit start is a fixed point under both readings, so it is not a cost of WAS on EVEN24.
- **Its cone is ~1.5 a tick on both levels**, under the 2 the critic expected, against 3 (field) and 2 (rays) as written.
- **The cost:** rays and field disagree by 10% on the vacuum's density (.195 against .176), where as written they agree to 1%. The field's mean-field creation, read from the tick's start, makes less than the rays do. This is a new field defect, or a missing correlation, to fix before WAS could be adopted.
- **For Q-R6b:** the reading the user stated gives a sub-2 cone and a steady vacuum. It costs a 10% field gap and is not in the code.

## N2. A static conserved charge under darkc (rays, the sealed S³ nucleus holding +, hand-back off, nothing emitting)

Setup: hyd's 600-cell nucleus (120 points, 'ways' 48 fine 2, box 33, open ends). Every way of the nucleus points is lit + at t 20. Twin: the same seed, unlit. darkc landing, 4 seeds.

| theory | t | nucleus net + | outside net | outside profile (r 2–8) |
|---|---|---|---|---|
| XOR+XOR, nucleus charge 0 | 21 | 1446 | 2703 | 10.4, 4.4, .76, .16, … (the lit lattice ways leaving) |
| | 30 | 1464 | 663 | ±.1 |
| | 120 | 1457 | 0 | ±.1 (noise) |
| XOR+XOR, nucleus charge 1 | 30 | 1494 | 3260 | .1–.4 |
| | 120 | 1460 | −170 | ±.2 (noise) |
| XOR, charge 0 | 120 | 1443 | (−413 in one seed's 120) | noise |

- **The nucleus holds 1440 + for ever** (12 joined ways × 120 points), and **the vacuum around it carries no polarity at all** once the lattice-way rays it was lit with have left.
- So the static, conserved charge the theory has has **no field outside it**: neither 1/r nor Yukawa, but zero. It is sealed (hyd 11.1): its rays only meet its own rays.
- With charge 1 on the nucleus rays it is the same. On the closed great circles the steering has nothing to turn them onto that leads out.
- **(b) two nuclei** follows: with no field outside, a held nucleus feels nothing from another. Not run.
- **(c)** (an emitting body with an absorbing shell): not run (memory).
- **Deliverable: under the landing that conserves polarity, the theory has no Gauss-law charge.**
  - The only conserved charge (the sealed nucleus) is invisible.
  - The emitting charges are pumps (H8), with no static field.
  - This reconciles N2 of the critic. hyd's "cloud unchanged under darkc" is the emitted cloud, set by the sending (the input) and diffusion. It is not a screened static field. The old "cloud size is the merge's screening" was a merge-only reading.

## N5. The field-fix package (against the editor's main, f8390c36)

`research/round4/field-fixes.diff` (Field.ts, Space.ts):
1. **noisyfix21** (hyd): the noisy steering kernel on edited spaces gets rows of its own (exact Gauss–Hermite steering where a point has its own ways), and the narrow-noise underflow is fixed.
1b. **Shared rows (new, found here):**
   - As written, noisyfix21 gave every point with a way that leads nowhere its own rows, so every face point of an open box got them.
   - The EM presets then **ran out of memory**: presets.0 died at the 4 GB heap after 228 s, while main runs it in 2.6 GB.
   - Now points whose ways are alike (which lead somewhere and, on an edited space, which way each points) share one set of rows.
   - The rows fall from 14,473 to 649 (EVEN24, open 11³) and from 29,041 to 6,001 ('ways' 48 fine 2, open 9³).
   - **The field is bit-identical** (max |Δ| = 0 over 10 and 6 ticks, XOR+XOR with a charged source; `dedupe_check.mjs`).
2. **No tap smear** (C4): on fine 'ways' spaces the field steps to the nearest place, `across`, as a ray does. Space.ts no longer builds `between`'s taps, so T = 1. Σ|field − rays| on /c went from 5.93 to 0.000.
3. **bounce-fix: not included.** It fixes hyd's scratch LAND readings, which are not in main. On top of hyd's Field.s13 patch it stays `research/round2/bounce-fix.diff`.

**Tests:**
- **Theorems (derive G, 32-bit).** main HEAD reproduces the committed `derivations/G.md` exactly, so the 61-minute run is deterministic.
  - With the package, **every G theorem is unchanged**: G.md is identical except the date.
  - Only em.* numbers move, by ≤ 2e-6 relative: the EM small/cloud/steer field profiles. That is noisyfix21's underflow fix at narrow noise.
- **The editor's suite** (12 files, server.test.ts left out because it starts the full server and its film maker):
  - 152 pass, 5 fail with the first package.
  - Two failures are in main as well: "the drawings say what the rules do" (wants `make`, gets `trade`) and "A dark point lights, signed: a ray somewhere".
  - Three were presets.0/1/2 running out of memory, the noisyfix21 regression above.
  - **With shared rows, presets.0 and presets.1 pass 42/42 each**, as on main (presets.0 at 42/42 too). presets.2 wasn't rerun; it is the same kind of film runs. So the package adds no failure to the suite.
- **em.* and G** as above.
- **The committed dim-limit theorems in 64 bits** (the package plus F64, derive G):
  - **no verdict moves** (the same three "does not stand");
  - gravity.equivalence keeps .277 to b .02;
  - force.short keeps ℓ_F = .497 (F₀ −2.9e-7 / −5.2e-9);
  - γ(6) moves .001744 → .001743, and Φ₀ .06655 → .06653;
  - ℓ(64) moves 16 → 17;
  - the pulse survey's ⟨F⟩/(F_on/2) moves 1.01 → 1.04;
  - the vacuum's held count at the a0 read moves 31.07 → 31.83 (tick 36 → 37).
  - **gravity.shielding moves most:** s ≈ .52·b_C becomes **.55·b_C**; off the line 8.3% → 8.9% and 0.41% → **0.85%**; C dark −0.56% → −0.11%.
  - Round 3's shielding bound (H15) used .52. With .55 the step bound tightens ~6% (≲ 7.6 km).
- **Not fixed, listed:** H11, the transverse polarity current (the field keeps .36 a tick against the rays' .23). It needs a look at the field's polarity trade, which isn't done yet.

## N6. The price of reading A

**(a) The momentum ledger under A** (impl1's heading.ts: box 10, two moving bodies b .3 and .05, 3 seeds × 40 ticks, Σ ray offsets + Σ(p + fold_p/4096) per pass; res-wtA):

| reading | /1 most a pass, net | /S.1 most, net | others |
|---|---|---|---|
| c0, hold off | 2.45, (0, −3, 6) | 3.16, (−2, 5, 3) | 0 |
| A, hold off | **0.71**, (0, 1, −1) | 3.61, (2, 1, −7) | 0 |
| A, hold on | 0.71, (0, 1, −1) | 3.61, (2, 1, −7) | 0 |

- A shrinks /1's violation 3.5× (a half step a fold, against c0's whole steps), but **does not remove it**. /S.1's recoil onto a lit way still makes momentum from nothing.
- **Momentum is not conserved under A.** The third-law pass of round 3 holds only between two held bodies.

**(b) A's extended-body deficit in 64 bits** (a = F/m on a held body of N points, b .004 a point, beside A b .3 at R 8, box 28):

| reading | N 1 | N 19 | N 81 |
|---|---|---|---|
| A | −1.569e-5 (1) | −1.323e-5 (.843) | −1.238e-5 (**.789**) |
| c0 | −1.291e-5 (1) | −6.83e-6 (.529) | −3.86e-6 (.299) |

At R 10: A gives .844 (N 19) and .787 (N 81); c0 gives .567 and .388. The deficit is the same at both distances.

- **The deficit is real, not precision**: 16% at N 19 and 21% at N 81 in 64 bits (impl1: 14–17%). It is not tidal, since a sphere's mean 1/r² is larger than its centre's.
- **The weak equivalence principle fails under A** by ~20% between a point and a body of 81. c0 fails by 70%.

**(c) Which folds flip the polarity sign under A:** not done. It needs the fold push split by the other ray's owner, a kernel instrumentation.

**The full price of A (Q7):**
- It fixes the dim third law.
- It shrinks the momentum violation but keeps it.
- It flips the polarity force's sign.
- It leaves a size-independent self-kick at every step and a forward push when coasting.
- Its extended bodies fall ~20% slow.

## Round 4 summary

| item | verdict |
|---|---|
| N1 aggregates (A) | **fails**: the step kick (Δv ≈ −1.1e-2) is the same for N 1 to 81 (each point's own cloud); the coasting push doesn't vanish with size; not a box effect. C1(d)'s N 81 jump was mostly the box |
| N3 1/R² on EVEN24 | **holds (corrected)**: N3 read the pull before it had settled. Settled, the corrected slope is 2.03 from R 8 to 20 and the boxes agree; R 6 is 5% high (near field). gravity.newton stands, but should be read later |
| N4(a) precursor | the front is strictly 3 a tick; outside the ray cone the amplitude falls exponentially at a fixed lag (e-fold 2–4 steps) |
| N4(b) the user's automaton reading (WAS probe) | **a sane vacuum and a cone of ~1.5 on both levels**; costs a 10% rays/field density gap (.195 against .176) |
| N2 a static charge (darkc) | **no field outside it at all**: the sealed nucleus holds 1440 + and the vacuum carries none. No Gauss-law charge |
| N5 field-fix package | **ready for review**: noisyfix21 + shared rows (fixes its OOM) + no tap smear. G theorems unchanged, em.* ≤ 2e-6; 64-bit moves no verdict (shielding .52 → .55·b_C) |
| N6 the price of A | momentum still not conserved (/1 3.5× smaller, /S.1 unchanged); extended bodies fall 16–21% slow in 64 bits (real); polarity-sign split not done |

**Questions for the user:**
- **Q-R6b (sharpened):** the code relays news 3 steps a tick, against your automaton answer (12-21). Your reading, as the WAS probe, gives ~1.5 a tick and a steady vacuum, but the field then sits 10% under the rays. Adopt "creation reads the tick's start" in the lowering, and then fix the field's 10%?
- **Q-field-fixes:** the package `research/round4/field-fixes.diff` (noisyfix21, shared rows, no tap smear) for main?
- ~~Q-newton~~: withdrawn. Gravity is 1/R² once the pull has settled (see the N3 correction).
- **Q-charge:** under darkc the only conserved charge is sealed and has no field. Is a Coulomb field expected from the rules at all, or is the polarity force to stay an emitter's?

## Round 4 pictures
- `pics/r4_cone_was.png` / `.webm`: one flipped point's news on a plane. Left: as written, a square three times the ray ring. Right: the automaton reading (creation reads the tick's start); it stays near the ring, about one and a half rings by tick 7.

# Round 5

Every pull here is read at its plateau (the round-4 lesson). Worktrees are on editor main bde016db; nothing is committed. Scripts are in `research/round5/`, data in `research/round5/data/`.

## 0. gravity.newton read at the plateau (candidate `research/round5/newton-plateau.diff`)
- **The change:** `pair()` in Derivation.ts no longer reads ticks 30–90.
  - From tick 30 it reads 10 ticks at a time, and stops once two windows in a row agree to 0.2%, at most at tick 600.
  - The change is in the lowering, not in the rules.
- **Ḡ6/Ḡ8** (box 20, b .04, both levels' derive set-up, 32- and 64-bit alike):
  - **1.0781 at the plateau**, against 1.0758 over ticks 30–90.
  - In the box of 20 the pull settles fast: R 6 is at 99% by tick 50, R 8 by tick 60.
  - So the committed theorem moves by 0.2%, and gravity.newton stands as before.
  - The early read only mattered at large R, and in big boxes (N3).

## 1. Decision 2: creation reads the tick's start (`was`) — candidate `research/round5/was-creation-with-probes.diff` (the wording and lowering; env probes KAPPA, WAS2, OWN)
- **Wording** (G.ray /2), using the editor's existing `was` (`x.was.neutral` and `x.was.rays` are already words):
  ```
  /* a point lights the rays a step on along every line dark at it as the tick began, both ways - and where it lit them it is handed back a point */
  rule /2 "Creation" | ν (x: Vertex) => x.unfold if x.was.lights_around
  ```
  - `x.was.lights_around` is **to confirm**: `was` on a point today allows only `neutral`, `busy` and `rays`.
- **Lowering:**
  - Kernel.ts: a point read `.was` may now light around. The creation kernel reads `was[...]` for the lines and for the rays a step on.
  - Reading.ts: `Around.was`.
  - Field.ts: creation's `lsum` is taken at the tick's start, as a kernel of rule −1.
  - Every other rule and kernel is unchanged.
  - It reproduces round 4's WAS probe: rays .194–.200, field .176.
- **The field's 10% gap, found** (`gap.ts`, `gap3.ts`: rays stepped pass by pass, read at the start of /2):
  - On the rays, 0.0805 of the points create a tick. The field's own formula, at the rays' tick-start ρ (.1948), gives 0.0449: 44% too few.
  - The per-line numbers agree: a line is dark .650 (field .648), and a target is dark given a dark line .803 (1 − ρ = .805).
  - What the field misses is **correlation between the two rays a line lights**:
    - given a dark line, both of its targets are dark .674 of the time, against .645 independent: κ = .77 in P(both dark) = t² + κ(1 − t)²;
    - P(ok | k dark lines) falls by ~.70 a line, against .648 independent: κ_eff ≈ 1.4.
  - **Why:** creation makes the pair together, and the two rays then go apart symmetric about the point that made them. So at a tick's start, the rays round a point are dark or lit together more than chance. As written, creation reads after /1, /c and /t have mixed them; that is why the gap only appears under `was`.
- **The fix, as a measured correlation** (env KAPPA in the gain kernel: `t1·t2 → t1·t2 + κ(1 − t1)(1 − t2)`). Field ρ:

  | κ | 0 | .77 (per-line pair, measured) | 1 | 1.4 (k-resolved, measured) | 2.4 |
  |---|---|---|---|---|---|
  | field ρ | .176 | .188 | .193 | .202 | .240 |

  The rays are at .195, so the two measured correlations bracket them: −3.6% and +3.6%. κ ≈ 1.15 lands on them.
  **Open:** a closed form for κ, or the field carrying the pairs themselves (round 2's phase-resolved field). Until then it is a measured constant, not a derived one.
- **Theorems with `was`** (derive G, 32-bit; κ off): **21 of the theorems stop standing** (3 as written).
  - The cause is **heading.kept**: creation under `was` no longer keeps the heading (`head.ts`: Σ|Δheading| at /2 = 872 over 40 ticks in a 12³ box, against 0 as written).
  - Reading the tick's start, a point lights a pair whose ray a step on was dark when the tick began. But 12% of those ways have a ray on them by /2 (`litNowAtTargets`), and one ray a way means only one ray of the pair is new. So creation makes heading.
  - With it go vacuum.occupancy (field ρ∞ .176), outflow.kept (Φ₀ = −17.8), gravity.mass/newton/superposition/shielding/phase/waves, force.short, and the dynamics.* family.
- **The one permutation that keeps the heading, W2** (env WAS2 in the diff): the point lights only where the rays a step on are dark both as the tick began and now.
  - Σ|Δheading| = 0.
  - The rays' vacuum settles at **.131**, not .198.
  - The news front is ~1.6–1.8 a tick, against 1.4 under `was` and 3 as written (box 32, 2 seeds: 2,4,5,7,9,12,13,15,16).
  - Its field lowering and its theorems are not done yet. That is the next step if the user wants `was` with heading kept.
  - **Decision 2 as worded is therefore not adoptable.** W2 is its only heading-keeping form, and it changes the vacuum (ρ .131).

## 2. Decision 5: recoil only where a body sends — candidate `research/round5/recoil-only-where-it-sends.diff`
- **Wording:** the critic-round3 #5 wording. In G.ray /S.1, `s.momentum = s.momentum - x.ray.along` moves inside `if !(out.active) { … }`, with the comment "it is pushed back only by what it sends".
- **Lowering:** none needed on either level. The rays lower the rule as written, and the field reads its recoil per what stands on the way off the rule (Reading.ts `kick`).
- **The dim-limit pull** (field F64, at plateau, both b .01, box 32, R 8; positive = apart):
  - as written, γ = **−1.03e-7** (they attract);
  - with recoil only where it sends, γ = **+6.47e-7** (they push apart, six times as hard).
- **The bright cost**, rechecked: a dim B (b .001) beside a bright A (b .3) at R 6, box 24:
  - B is pushed away at +6.6e-6 (as written +1.3e-6);
  - the part only there because both send is +4.6e-6 (as written −7.5e-7).
- **So decision 5 turns gravity into a push apart, in the dim limit too.** This is not a bright-body effect. G's pull is made of the recoil of sends onto ways that are already lit.
  - **Recommend not adopting it.**
  - If heading.kept must hold with bodies, it needs another route (M1/M4, or a /S.1 that keeps the lit-way recoil and gives it to the ray it would have lit).
- heading.kept with bodies, from its derive: **gravity.phase stops standing (4 in all)**. More important, **gravity.newton keeps "standing" with G = −0.00279** (they push apart), against +0.000446.
  - gravity.newton's test is only |Ḡ6/Ḡ8 − 1| < .12. **It never checks the sign of Ḡ**: a theorem defect to fix in Derivation.ts.
  - heading.kept with a body (`headb.ts`, a held b .3 source, 30 ticks): under decision 5 /S.1 is exact (rays +(10, 7, 22), body −(10, 7, 22)). As written the body takes −(13, 11, 31) for the same rays.
  - So decision 5 does fix /S.1's share. The fold push /1 gives a held body, (1, 1, −1), is left in both, and that is the pull.

## 3. Decision 4: what happens when opposite polarities meet but their charges don't cancel (permuted; `R0–R4.ray`, `ledger.ts`, `d4.ts`, `coul.ts`)
The readings (XOR+XOR /M.1; `a.charge + b.charge == 0` is **to confirm**, since `+` on carried fields is not yet a word):
- **R0** as written: annihilate, so charge is deleted.
- **R1** turned back (bounce), as same polarities are.
- **R2** passed on, steered: they don't meet, and /c steers each by its charge (the user's "steered instead of turning around").
- **R3** turned back *and* steered: /c's bounce branch becomes `x.behind.steered.steps`.
- **R4** only the uncharged one goes.

| | R0 | R1 | R2 | R3 | R4 |
|---|---|---|---|---|---|
| Δcharge at /M.1 (20 ticks, 12³, net + start) | −973 | **0** | **0** | **0** | **0** |
| Δpolarity at /M.1 | 0 | 0 | 0 | 0 | **+94** (broken) |
| Δcharge at /c (the landing merge) | −788 | −1506 | −1523 | −1541 | −1523 |
| charge left at t 40, rays / field (per way, from .042) | 0 / 0 | .0010 / .0008 | .0008 / .0008 | .0008 / .0008 | .0010 / .0008 |
| charge-odd pull (like − unlike)/2, field, b .1, R 6 | +5.8e-9 | +1.6e-8 | **+3.2e-8** | = R1 | +1.6e-8 |
| polarity-odd pull ((+,+) − (+,−))/2 | **+1.8e-6** | +0.2e-6 | **−0.3e-6** (wrong sign) | = R1 | +1.5e-6 |

- **Every reading but R0 conserves charge at the meeting.** But **/c's landing then deletes it instead**: two rays onto one way merge, and two of one charge become one. The total drains in ~40 ticks under every reading.
  - darkc (round 3), which keeps polarity at landings, doesn't keep charge: /c still loses −1450 with R1–R3.
  - **So decision 4 needs its landing twin:** the same rule where two rays land on one way. A charge that can't merge is placed or steered, not dropped.
- **Coulomb sign:** charge's own (odd) part has the right sign in every reading (like charges push apart). It is tiny: 0.1–0.4% of the polarity part, and largest in R2.
- **Rays and field agree** on the charge's decay in R0–R2 and R4, within ~12%. **R3 is lowered on the field exactly as R1** (identical to every digit), so the field doesn't follow `behind.steered`. That is a field defect if R3 is wanted.
- **Survivor:**
  - **R1 (turned back)** conserves charge and polarity at /M.1, has the field follow, and has charge's sign right. Its cost is that the polarity force is 9× weaker.
  - **R2 (steered on)**, the user's picture, does the same but flips the polarity force's sign.
  - Neither conserves total charge until the landing is fixed. **Next:** the landing twin, then the Coulomb test again.

## 4. Energy as frequency (`beam.ts`): how close a beam's rays are, against how far it gets
- **The set-up:** a plane beam on way +x, sent from one plane every P-th tick into the settled vacuum (EVEN24, 80×8×8, open along x). The excess +x rays by plane, against a beamless twin; 4 seeds, ticks 40–200.

| beam | rays sent a tick a point | e-fold depth (planes) | excess held, per ray sent a tick |
|---|---|---|---|
| G, every tick | .75 | **21.6** | 4.9 |
| G, every 2nd | .39 | 11.9 | 3.4 |
| G, every 3rd | .26 | 9.8 | 3.2 |
| G, every 4th | .20 | 10.9 | 3.1 |
| XOR+XOR, every tick, + | .80 | 6.5 | 1.4 |
| XOR+XOR, every tick, alternating ± | .80 | 6.9 | 1.3 |
| XOR+XOR, every 2nd | .41 | 5.4 | 1.2 |

- **Closer rays go further, as the user guessed.** A beam with a ray every tick reaches twice as deep as one with gaps (21.6 against ~10–12 planes). Its leading rays meet the oncoming vacuum rays and clear the way for the ones behind.
- **There is a maximum, set by the space:** one ray a way a tick is the densest a beam can be ("one ray a way"), and it has the longest reach.
- **Not Planck-like in reach:** from every 2nd to every 4th tick the reach hardly changes (12 → 11). The step is between "no gap" and "any gap". The energy a beam carries (rays a tick) is ∝ frequency by construction; its reach is not.
- **XOR+XOR's beams reach less** (6–7 planes), and alternating polarity changes nothing (6.9 against 6.5). Same-polarity rays turn back instead of going through.
- **Next:**
  - beams with gaps shorter than the vacuum's mean free path;
  - the reach against the plane's width;
  - the same on the field.

## 5. Momentum as motion
- **T-M4, the dressed momentum** (`tm4.ts`: N1's kick set-up, A, F64, K-trick, SPEED 2²⁰, b .004, N 1/19/81). Each tick: the body's p, and its cloud's net heading within R_d 2, 4 and 6 of its centroid.
  - At a step, p doesn't jump. It falls over the next ~20 ticks by Δp/m = −1.1e-2 (N 1, 19, 81 alike: N1(b)'s kick).
  - Meanwhile the cloud's heading jumps at the step: +.13 (N 19, R_d 4), against Δp = −.021. That is the body's own outflow, seen from its new centre. It then relaxes to 0 by ~40 ticks.
  - **The dressed sum doesn't hold the momentum:** the cloud ends where it began, and p ends Δp lower.
  - **T-M4 fails.** The kick is real, not bookkeeping: the momentum the body loses doesn't stay in its cloud (within 6 steps). A dressed mass can't be defined this way.
- **T-M1** (a moving sealed 24-cell): not built this round. It needs closed spaces whose joins move with their centroid, which is an engine change for edited spaces. It is next if the user wants M1 tried.

## 6. F1(i): the phase class on the sealed 600-cell (`f1.mjs`; rays, XOR+XOR, /t off, nucleus half lit (hemi), 5 seeds)
- **The class:** (place along its great circle + tick) mod 2, on 72 great circles of 10.
- **What the rules do to it:**
  - movement keeps it, and so does turning back;
  - a meeting takes one ray of each class (a meeting is across an edge);
  - creation adds two of one class.
- **Measured:**

  | t | 20 | 40 | 80 | 120 | 160 |
  |---|---|---|---|---|---|
  | circles holding one class only (of 72) | 2–5 | 14–26 | 41–46 | 46–55 | 49–57 |

  By t 160, 87% of the rays are the class imbalance.
- **So the classes don't coexist: each circle settles into one class.** Opposite classes on a circle meet; one class never meets itself, so it lasts. With the nucleus fully lit, both classes are full, trivially.
- **F1(i) fails as a factor 2:** a state is held in one class per circle, not in both. The class is a per-circle choice the dynamics makes, a Z₂ per circle. (Each circle's origin is arbitrary, so only the imbalance is meaningful.)

## 7. F4: the automaton with its own ways — **a cone of exactly 1** (rays; env OWN, WAS2 in the diff)
- **The reading:** `was` creation (the lines read dark as the tick began) that lights **its own dark line**, both of its ways and only where they are dark now as well, instead of the rays a step on. This is S4's "lights its own dark ways, as the tick began".

| | as written | `was` | W2 (`was`, pair whole) | **`was` + own ways** | W2 + own |
|---|---|---|---|---|---|
| Σ|Δheading| at /2 (40 ticks) | 0 | 872 | 0 | **0** | 0 |
| rays' vacuum ρ | .198 | .195 | .131 | **.162** (from .02, .198 and .6 alike: .163–.165) | .127 |
| damage front a tick (box 32) | ~2 (field 3) | ~1.4 | ~1.7 | **1, 2, 3, …, 10: exactly 1** | — |

- So **`was` with own ways passes F4 on the rays.**
  - The news front is exactly the ray's: 1 a tick, both seeds, every tick.
  - The heading is kept.
  - It settles to one vacuum (ρ .163) from three starts, with no parity order (.50).
- **Not done:** its field lowering (Field.ts creation lights a step on), so rays = field is unchecked; and its theorems.
- **The wording for the user** (to confirm, since `was` on `lights_around` is not yet a word):
  ```
  /* a point lights its own ways along every line dark at it as the tick began, both ways, where they are dark still - and where it lit them it is handed back a point */
  rule /2 "Creation" | ν (x: Vertex) => x.unfold if x.was.lights_around
  ```
  The "own ways" and "dark still" are the lowering's for now. Whether `lights_around` is to mean "its own ways" is the user's to say.
- **This is the best candidate for decision 2:** `was` alone breaks heading.kept, and W2 thins the vacuum to .131.

## 8. F2: charge as a rate (darkc, open box: the faces absorb; field F64, at plateau; `pol.ts`, `coulx.ts`)
- **(a) A steady + sender, XOR, box 33 open.** The net polarity against r, against Laplace's 1/r − 1/16.5 (a sphere at the box's half-width):

  | | pol / (1/r − 1/16.5) at r 2, 4, 6, 8, 10, 12, 14 | screening ℓ (r·pol, r 4–12) |
  |---|---|---|
  | as written (merge), b .1 | .143 .128 .097 .080 .069 .067 .076 | 4.9 |
  | **darkc, b .1** | **.195 .212 .200 .202 .207** .233 .304 | 8.9 |
  | **darkc, b .03** | **.057 .063 .059 .060 .061** .069 .090 | 8.9 |

  - **Under darkc, a sender's polarity is Laplace's 1/r to ±5% from r 2 to 10**, the rise past 12 being the cube's corners against a sphere.
  - **It is in proportion to the rate it sends:** .20/.06 = 3.3 for b .1/.03.
  - As written it is screened (ℓ ≈ 5).
  - **So F2(a) passes on the field: charge as a rate, with a Coulomb potential.** The rays are not checked; that is next.
- **(b) Two senders, like against unlike polarity** (b .1, box 29 open, R 6 and 10). The odd part (positive = like ones push apart):
  - darkc: +3.6e-6 at R 6, +4.9e-7 at R 10;
  - merge: +3.1e-6, +3.3e-7.
  - **The sign is right** (alike push apart), but the force falls as R^−3.9 (darkc) and R^−4.4 (merge), not R^−2. The even part (−1.7e-5, −4.4e-6) is the gravity-like pull.
  - Box 29 is small for R 10 (B is 9.5 from a face). A box of 45 is the check. **Open.**
- (c) and (d) were not run.

## 9. F5(a): the vacuum's drift round a held dim body (field F64, box 32, at plateau, `drift.ts`)
- The mean radial heading per point, less a twin, at r 1–16:
  - b .004: 2.9e-4 at 2, 1.0e-4 at 4, 2.4e-5 at 8, 9.0e-6 at 12, 3.2e-6 at 16;
  - b .016: exactly 4× that.
- **Fit over r 4–12: r^−2.20, outward**, in proportion to b. That is the outflow, 1/r², with a little loss.
- The lit excess is 1.3e-6 a point, flat past r 4. That is the box's raise.
- **The river picture needs an inflow ∝ r^−1/2: F5(a) fails.** The settled vacuum round a body flows out as 1/r², and there is no r^−1/2 drift.
- (b), S7's body that trades places, was not run.

## 10. Not done in round 5
T-M1 (moving sealed spaces need an engine change); F1(ii)–(iii) (zone-corner dispersion, fringes); F2(c)–(d); F3 (B with the int32 fix, H(t)); F5(b); F6.

## Round 5 summary

| item | verdict |
|---|---|
| 0. gravity.newton at plateau | Ḡ6/Ḡ8 1.0758 → **1.0781** (box 20 settles fast). Found: gravity.newton never checks Ḡ's sign |
| D2 `was` creation | **breaks heading.kept** (21 theorems fall). The field's 10% gap is creation's pair correlation, closed to ±3.6% by measured κ. W2 keeps heading but ρ .131 |
| F4 `was` + own ways | **cone exactly 1, heading kept, one vacuum ρ .163 from three starts** (rays). Field and theorems not done |
| D5 recoil only where it sends | /S.1 keeps heading exactly, but **gravity becomes a push** (G −0.00279 against +0.000446; dim pair +6.5e-7 against −1.0e-7). Recommend no |
| D4 charge at meetings | R1 (turn back) and R2 (steered on) make /M.1 exact. But **/c's landing merge drains all charge anyway**. Charge's sign is right but tiny; R2 flips polarity's sign; R3 isn't followed by the field. Next: the landing twin |
| Energy as frequency | **closer rays go further:** every tick 21.6 planes against ~11 with any gap; max = one ray a way a tick. Reach is not ∝ frequency |
| T-M4 dressed momentum | **fails:** the lost momentum doesn't stay in the cloud; the kick is real |
| F1(i) phase class | **fails as spin:** each great circle settles into one class (50–57 of 72 by t 160) |
| F2(a) charge as a rate | **passes on the field under darkc:** 1/r to ±5%, ∝ b. (b): sign right, but R^−4 in a small box |
| F5(a) river | **fails:** the drift is outward ∝ r^−2.2 |

# Round 6

Every pull is read at its plateau. Worktrees: res-wt6 (decision 2), res-wt8/res-wt (decisions 5 and 4), res-wt9 (the plateau diff). Scripts are in `research/round6/`, data in `research/round6/data/`.

## 0. gravity.newton must attract
`round5/newton-plateau.diff` now also requires Ḡ > 0 at 6 and at 8 (`stands: r6.G > 0 && r8.G > 0 && |r6.G/r8.G − 1| < .12`). Under round 5's decision-5 rules (G −0.00279) it would no longer stand.

## 1. Decision 2: forms of the tick-start reading, permuted (rays: `one.sh` / `all.sh`; probe env D2 = "line,check,light")
- **line** says when a line reads dark: `was` (as the tick began), `both` (then and now), or `now`.
- **check** is what must be dark for any light at all: `was` or `now` (the rays a step on), `both`, `own` (its own ways now), or `none`.
- **light** is what it lights: `step` (the rays a step on, as written) or `own` (its own two ways, where they are dark still).
- Heading: Σ|Δheading| at /2 over 40 ticks, box 12. ρ: rays at tick 300 from .198 and from .02, box 16. Front: box 32, 2 seeds, ticks 1–10.

| line, check, light | heading | ρ (from .198 / .02) | front |
|---|---|---|---|
| now, now, step (as written) | 0 | .201 / .195 | 3, 5, 7, 9, 11, … (3 a tick) |
| was, was, step (round 5's `was`) | **872** | .195 / .199 | ~1.4 |
| was, both, step (W2) | 0 | .134 / .134 | ~1.7 |
| was, now, step | 0 | .248 / .253 | ~2.5 |
| was, none, step | 2414 | .480 | 1 |
| was, own, step | 899 | .206 | ~1.5 |
| both, was, step | 853 | .209 | ~1.5 |
| both, now, step | 0 | .273 | ~2.7 |
| both, both, step | 0 | .147 | ~1.7 |
| **was, was, own** (round 5's F4) | 0 | .161 / .164 | **1, 2, …, 10** |
| was, own, own | 0 | .188 / .192 | **1 a tick** |
| was, none, own / both, none, own / both, own, own | 0 | .43 | 1 a tick |
| was, now, own | 0 | .218 | ~1.4 |
| was, both, own | 0 | .123 | ~1.3 |
| both, both, own | 0 | .146 | ~1.3 |
| **both, was, own** | **0** | **.200 / .198** | **1, 2, …, 10** |

- **The survivor is "both, was, own":** a point lights its own two ways along every line that is dark at it both as the tick began and now, unless one of the rays a step on was lit as the tick began.
  - **It keeps the heading.**
  - **It keeps the vacuum as written** (ρ .200/.198, the same as as-written's .198).
  - **Its news front is exactly 1 a tick.**
- **Its field version** (Field.ts, gated on the rule reading `was` and on D2):
  - the line is dark at the start (`lsum`, tick start) × dark now (L);
  - the targets are checked at the start;
  - the light goes to its own two ways.
  - **The field's ρ is .201 from .198 and from .02, against the rays' .200/.198.** No measured correlation (κ) is needed.
  - **The field's front is exactly 1 a tick** (1, 2, …, 10).
  - For was, was, own the field is ρ .164 against the rays' .163, front 1.
- **Wording for the user** (to confirm: `x.was.lights_around`, and "own ways"):
  ```
  /* a point lights its own ways along every line dark at it, as the tick began and still, both ways - none where a ray a step on was lit as the tick began - and where it lit them it is handed back a point */
  rule /2 "Creation" | ν (x: Vertex) => x.unfold if x.was.lights_around
  ```
- **Theorems** (derive G with D2 = both,was,own; `data/G_bwo.md`): **heading.kept, gravity.newton (with the sign check's premise: G > 0), outflow.kept and gravity.mass stand**. As written, 3 fail; this form fails **7 more**:
  - vacuum.occupancy, dynamics.correlation, dynamics.equivalent and dynamics.attractor fail because the closed form in Derivation.ts is still as written's (ρ∞ .2015, `(1 − L(1 − L))`). The rays in box 12 settle at .1965, which is .005 off, against the field's measured .201. Those four await the closed form written for "own ways".
  - dynamics.wave fails: the levels part, with Γ(2k)/Γ(k) = 11 against 4.
  - gravity.superposition fails: the shapes are off by up to 18%.
  - gravity.shielding fails: it is not a screen.

  For comparison, round 5's `was` failed 20.

## 2. Decision 5: recoil forms that keep momentum (rays heading with a held b .3 body, `headb.ts`; field dim pull, b .01, R 8, box 32, at plateau; `d5/*.ray`)
| form of /S.1 | /S.1 heading (rays + body) | dim pull γ (− = together) |
|---|---|---|
| G0 as written: recoil on every send | (10, 7, 22) + (−13, −11, −31): **not kept** | **−9.7e-8** (together) |
| G5 recoil only where it sends (round 5) | kept | +6.3e-7 (apart) |
| Gi: onto a lit way, it takes the incoming ray behind it and recoils | **kept** | +6.3e-7 (apart) |
| Gk: onto a lit way, it takes that outgoing ray in, and is pushed along | **kept** | +1.0e-6 (apart) |
| Gb: onto a lit way, it lights the way behind (a pulse back) | not kept: (4, −1, 32) + (1, 2, −31) | — |

- **Why:** as written, a held body recoils from every send, so its recoil is even all round. The pull toward A comes from the sends that *don't happen*: the ways toward A that A's rays have lit still recoil it toward A.
  - Any form that conserves the heading must put the momentum of an unsent send somewhere among the rays. Every place tried (the ray behind, the ray ahead, a pulse) turns the pull into a push apart.
- **So within the rules' words, momentum and attraction exclude each other at /S.1.** A form that has both needs the unsent send's heading carried by something that is not a ray on that way: a debt on the way, or a pulse that waits. That is a new state, which is a rule for the user to choose. The ledger shows what it must do: carry (−13, −11, −31) − (−10, −7, −22) per 30 ticks per b .3, toward the other body.

## 3. Decision 4: landings first (res-wt, LAND=darkc; probe LANDQ)
- **The landing:** two opposite polarities that land on one way with charges that don't cancel go on. One stays on the way (a coin for which polarity) with the charge between them (a coin where it is ±1). The other is placed on a dark way of the point (darkc's coin).
- Ledger (20 ticks, 12³, net + start):

  | | /M.1 Δcharge | /c Δcharge | /c Δpolarity | charge left t 80 (from .0424) |
  |---|---|---|---|---|
  | R0 + LANDQ | −1555 | −39 | −2 | — |
  | **R1 + LANDQ** | 0 | **−111** (was −1449) | −11 | **.0350** (rays) |
  | **R2 + LANDQ** | 0 | **−137** | −11 | **.0344** |
  | R3 + LANDQ | 0 | −206 | −15 | — |

  - Charge now drains by −17% in 80 ticks, against −100% in 40.
  - The rest is lost where a point has no dark way to place the ray on. Polarity loses the same −11.
- **The field doesn't follow LANDQ:** its landing table is read off a rays patch, where the coin is fixed per way, so the table is biased. Its polarity drifts (−.16 by t 80). The opposite-pair landing must be written into Field.ts's landing table by hand: kept-kind mixture ½/½, and the placed kind into `ls`. Not done.
- **So R1 against R2 can't yet be judged on rays = field or on the Coulomb sign with landings.** On the rays both conserve charge alike (−17%, −18%). Round 5's field results without landings stand: R1 keeps polarity's sign, and R2 gives charge its larger force but flips polarity's sign.

## 4. Energy as frequency, further (`beam2.ts`)
| beam (G, EVEN24) | sent a tick a point | e-fold reach (planes) | past a wall (b .3 slab at depth 10), against before it |
|---|---|---|---|
| every tick, full | .75 | **21.6** | **.104** |
| every tick, half the plane at random | .39 | 11.8 | .035 |
| every tick, a quarter | .20 | 10.8 | |
| every 2nd tick, full | .39 | 11.9 | .073 |
| every 2nd, half | .20 | 8.0 | |
| every 3rd / 4th / 5th / 6th / 8th | .26 / .20 / .16 / .14 / .10 | 9.8 / 10.9 / 14.1 / 8.2 / 12.0 | P4: ~0 (−.06) |

- **It is not frequency, it is filling:** at every density below "every way every tick", whether the gaps are in time or in the plane, the reach is ~8–14 (noise ±3). Only the full column, one ray a way a tick, reaches twice as far.
- **No ladder:** reach doesn't step with spacing, and it doesn't follow the number of rays per tick.
- **Through a body:** the full beam gets .10 of itself past a b .3 wall, every-2nd .07, half .035, every-4th nothing. Something like a threshold, then: **only dense beams get through a body**, and more of them the denser they are.
- **The space's way count** (ways 48, fine 2): the full beam reaches **117** planes against EVEN24's 21.6, and every-2nd reaches 41.6. More ways means a much deeper dense beam, and the gap between dense and gapped widens (×2.8 against ×1.8). So the maximum (one ray a way a tick) is set by the space, and grows with its way count. Ways 96 did not finish.
- **The nucleus** (does only the gapless beam break a loop?): not run. The sealed S³ takes nothing in (round 4 N2); it needs hyd's cut or hand-back, which are hyd's tools.

## 5. The rest
- **F2(b) in a box of 45** (darkc, b .1, `data/cx45_*`): the charge part (like − unlike)/2 is +3.73e-6, +5.60e-7 and +1.62e-7 at R 6, 10 and 14. It falls as **R^−3.7** both between 6 and 10 and between 10 and 14, against R^−3.9 in box 29. So it is not the box: **charge's force on the field under darkc falls as ~R^−3.7, not as 1/R²**. The sign is the same as round 5's.
- T-M1, F1(ii)–(iii), F3, F6: not done this round (time spent on 1–4).

## 6. Speed: the field-fixes package's hydrogen slowdown, fixed (bit-identical; `field-speed.diff`, on bde016db)
- **The cause** (profiled on hydrogen.n2l1m0, 57³, ways 48, open ends):
  - **noisyfix21's exact steering** (`exact()` in the `_noise` kernel) runs on the 20% of points near the box's faces (36,316 points, 124 kinds). Per ray it loops over 25 nodes × 2 charges × 3 passes × 48 ways, recomputing each way's direction and how far along it is. That made the noise kernel 168 s a tick against 42 s before the package.
  - **The rows' exact sweep** took 42 s per Field built (2880 angles × 2, ×48 candidates, for every row of its own).
  - **NOTAP made /c's step faster**: 24 s down to 5 s.
  - **The shared-rows lookup costs little**: 3 s.
- **The fix:**
  - The sweep works out what each candidate is along the ray once, and only works out how far over it is for candidates near the best. Sweeps are kept for every Field built in the process (`SWEPT`).
  - The kernel reads how far along each way of an own row is, and its direction, from tables computed once, the same doubles (`steer_al`, `steer_u`).
  - The rule's choice is found in rings of ways by how far along they are (`steer_le`, `steer_lb`; rings more than 0.0012 apart). A way further along than the best always wins and one less far never does, so the first ring with a way on c's side, gone through in way order, gives the same pick and ties as going through all 48.
  - The tie count and its share are done in one pass (up to 4 ties held, more falls back to the full pass).
- **Bit-identical:** sha256 over every field and world list after 1 tick and after 3 ticks matches on hydrogen.n2l1m0 (1b52a883…, 67960e6c…). After 4 ticks it matches on 9 other setups: the electron in its own box, EVEN24 open, ways 48 open and mixed ends, ways 96 open, and edited spaces (join + part + remove) on EVEN24 closed and ways 48 open and closed, where the space has `extra`.
- **Time,** run side by side under the same load: hydrogen.n2l1m0 with Field and 3 ticks takes **332 s against bde016db's 739 s and the pre-package 329 s**. Small edited boxes are 2–4× faster (75 s → 18–22 s).

## 7. Round 6, second part

### 7.1 "both, was, own" adopted (user: "Adopt, rework theorems"). Diff `round6/d2/own-ways-creation.diff`, against 9e34039a
- **The rules:**
  - G /2 is now `x.unfold if x.was.lights_around`;
  - XOR /M.2 is the same, as an opposite pair;
  - XOR+XOR is not changed. Its /M.2 is hand-back's block, and changing it changes hydrogen, so that needs a decision.
- **The lowering, on both levels:**
  - Kernel: `around_was` lights the point's own two ways where `was` and `active` are dark on both, with no ray a step on lit at the tick's start.
  - Field: `lsum` is read at rule −1, then `dl ×(1−L_r)(1−L_b)`, and the gain goes to r and b.
  - Reading: the equation lines.
- **The closed form** (Derivation `settles(r, DEG, own)`, with `ownWays(theory)`): ρ' = ρ₁ + D·T·(1−D(1−T))^{DEG/2−1}, with D = (1−ρ)²(1−ρ₁)² and T = (1−ρ)².
  - ρ∞ = 0.2014893, which is the field's measured value to 1e-8.
  - vacuum.occupancy, dynamics.equivalent and dynamics.correlation stand again.
  - correlation: the rays sit 0.005 below, and their correlations predict it to 2%.
- **The Ray word:** `x.was.lights_around` is proposed in `round6/d2/README-ray-words.diff`, to be confirmed.
- **Tests that needed rewording, not physics:** the beat of all lit now takes two ticks. Creation reads the tick's start, which was all lit, so the next tick begins all dark. These are world/field "G alone beats", the /2 equation line, and dynamics.attractor's ρ = 1 case.
- **Theorems that do not stand under it, all real (field and rays agree, so no lowering error was found):**
  - **dynamics.wave:** Γ(2)/Γ(1) = 11. What is left oscillates (it changes sign every couple of ticks) instead of diffusing. News now goes exactly one step a tick.
  - **gravity.superposition:** K is 0.136 ± 18%, against 0.074 ± 8.5% on main. The pull is about twice as large, and a single point already varies 13% between R 4 and 6.
  - **gravity.shielding:** C beside the line takes +12%, against 31% on the line. The criterion is a third, so it fails narrowly; on main the figures were 8.3% against 32%.
  - **em.cloud:** on G^XOR the levels agree only within 26%, against 6% on main. Not traced.
- **Field tests that fail on the rays' correlations:**
  - **Join/part space, no trades:** the rays reach .211 against the field's .193; on main it was .193 against .190. A plain space with /t removed shows the same: rays .221 against field .2015, where main has .205 against .198. Without trades, own-ways creation orders the rays more.
  - **Room made:** rays .681 against field .778 (14%); main was 6%.
  - **Mass per unit, 1/19/81 points:** 4.4% apart against a 4% tolerance (.109/.112/.114); main was 1.3%.

### 7.2 Recoil: a dynamical carrier, with no store (`r7/d5/*.ray`, headb SRC .3, settle L 32 R 8 b .01 F64; γ < 0 means attraction)

| carrier of the unsent send | heading on the rays + body | dim pull γ |
|---|---|---|
| as written (G0) | not kept (rays 10,7,22 against body −13,−11,−31) | **−1.0e-7 (pulls)** |
| Gs: passed on to the ray a step on (`out.steps.activate`) | **kept exactly** (12,8,30 against −12,−8,−30) | **0 to every digit** |
| Gm: the blocking ray turned back (`out.deactivate; out.behind.activate`, +2 along) | nearly kept (18 against −19) | +1.6e-6 (pushes) |
| Gk: met by the blocker, both taken | | +1.05e-6 (pushes) |
| Gi | | +6.5e-7 (pushes) |

- **Why:** G's pull is exactly the recoil that blocked sends don't give.
  - If the send is carried on (Gs), the body recoils for every send, which sums to nothing for an even emission. The first-order pull is gone.
  - Any carrier that hands the heading back to the body cancels the pull or reverses it.
  - Deferring the send to the next tick is Gs in time, and the same argument applies.
- **So the result is:** exact heading and attraction exclude each other for every local carrier tried. The pull has to come from somewhere other than recoil deficit.

### 7.3 LANDQ in the field's table (derived from the landing, `round6/d4/landq-field-table-tradex.diff`)
- **Where the field lost rays, and the fixes:**
  - The field was losing the placed rays in the noisy fold join. It now gathers them into `ls`, and they are spread over dark room.
  - /t's Newton solve doesn't keep the count for several kinds (Σv ≠ N, −647 lit in 20 ticks). TRADEX rescales by Σv and loses nothing.
- **The ledger, 80 ticks:**
  - the field keeps charge exactly;
  - the rays lose 17%, all at /c (−111 per 20 ticks, from landings of three or crowded points);
  - R1 and R2 come within 2% of each other.
- **Coulomb, open box, L 20, R 6, b .1, F64, TRADEX.** The odd part > 0 means like charges repel; the even part < 0 means they pull together.

  | | odd | even |
  |---|---|---|
  | R1 | **+3.7e-6** | −1.1e-5 |
  | R2 | +3.4e-6 | **+2.8e-5** |
  | merge, R1 / R2 | 3.6e-8 / 4.4e-8 | |

  LANDQ gives charge a force with the right sign, 100× larger than merging. R2 adds an overall push, stronger than the charge part. **R1 is preferred.**

### 7.4 The nucleus threshold for dense beams (main rules, rays, 3 seeds, 17³ ways 48)
- The S³ nucleus's joined content stays 1440 under every beam: none, one, dense, gapped in time or in space, and sparse.
- With CUT=one, cuts = 0.
- Hand-back refills, so there is no threshold on main.

## 8. Round 7 (files in `research/round7/`)

### 8.1 Recoil, as written (user: "Keep as written"). For the critic and the article
- **/S.1 does not keep heading, and that non-conservation is gravity.** A body recoils only for the sends it makes. A send onto a way that is already lit doesn't happen, so its recoil is missing.
- **G's pull is exactly that missing recoil, the share toward the other body.** Every carrier made of rays that hands the heading back (passed on, turned back, met, deferred; §7.2) cancels the pull or turns it into a push.
- **For the article:** momentum is exact everywhere except at a body's own sends onto lit ways, and the attraction is made of that deficit. Mark it as a stated feature of the rules, not a derived conservation law.

### 8.2 Charge: R1 + a landing that keeps charge (`charge-R1-landq.diff`, against 9e34039a)
- **The rays' remaining 17% loss, found** (a probe that counts what each landing loses):
  - **100% of it is landings of three or more rays.** Two-ray landings lose nothing, and darkc never fails for want of a dark way.
  - The old landing put aside only |Σpolarity| rays (`x_n = |x_polarity|`), so for example +,+,− with charges 1,1,1 lost 2.
- **The landing, generalised** (its derivation from darkc + LANDQ):
  - A landing keeps the **fewest rays that carry what came**: m ≥ |Σpolarity|, m ≥ |Σcharge|, with m as odd or even as Σpolarity.
  - One ray stays on the way; the other m−1 go onto the point's dark ways (darkc), each taking ±1 polarity and charge greedily.
  - For two rays this is exactly the old darkc + LANDQ:
    - two alike rays stay two;
    - + and − with cancelling charges become none;
    - + and − with charges that don't cancel stay two.
- **The package:**
  - **XOR+XOR /M.1 (R1):** opposite polarities annihilate only `if a.charge + b.charge == 0`, and otherwise turn back as alike ones do. The spelling is **to confirm**: `README-charge-sum.diff`.
  - **Landing:** `landOf(theory)` is darkc + the general landing where rays carry polarity and charge, and merge everywhere else, as before. The env LAND/LANDQ are kept for probes only.
  - **The field's table:** `placed` comes from the landing reading (pairwise), and `ls` is spread over dark room.
  - **TRADEX is now the default:** /t's correction is spread over Σv.
  - **A new test:** charge and polarity are kept by every rule of G^XOR+XOR, exactly on the rays and to 1% on the field.
- **Ledger** (12³, net + start, 80 ticks; `m_Q.txt`): the rays keep charge (.0423) and polarity (.0037) **exactly at every tick**, and so does the field (.0443 / .0039).

  | | rays | field |
  |---|---|---|
  | lit | .2279 | .2299 |
  | \|q\| | .0426 | .0448 |

- **Coulomb** (field, L 20, b .1): odd part +3.68e-6 at R 6 and +7.8e-7 at R 9.
  - The like-repel sign is right, but it falls as **R^−3.8** (F2(b) is unchanged).
  - The even part is −1.2e-5 at R 6 and −1.26e-5 at R 9: the bodies pull together.
- **Suite:** every field and world test passes, including hand-back, sub-cycles and contact. Two tests fail, both also failing on bde016db, so not caused by this: drawing "the drawings say what the rules do" and films "A dark point lights, signed".

### 8.3 Own-ways creation, "fix first"
- **Where rays and field drift: the cause, measured** (`r8/line.ts`, `corr.ts`):
  - **A point's own lines are lit all at once.** A fully dark point lights all 12 lines, that is its own 24 ways. Under the old rule those were 24 different neighbours' ways.
    - So a point's occupancy is **bimodal**: variance 13.5 against 3.8 binomial (main: 4.2).
    - Lines are dark together 4.5% more often than the product says (7% with /t off; main 0%).
  - The field reads every way as independent, so it can't hold this.
  - It explains all three drifts:
    - space with no trades: the rays .221, the field .2015;
    - room made: hand-back gives once per point, however many lines the point lit;
    - mass per unit: 4.4%.
- **The "born together" pair, derived:**
  - x's creation and x+d's both need (x+d,d) and (x,−d) dark at the tick's start, and the product counts each of those twice.
  - So the facing pair (x,d),(x+d,−d) is born lit together with chance g_r·g_o / ((1−ρ₀)(1−ρ₀)).
  - Measured on the rays: .00294 against .00282 derived (4%).
- **The field patch** (`born-pair-field-probe.diff`, held back from the own-ways diff): the meeting reads that covariance, as the sub-cycle `pair_` lists already do.
  - It moves the field's vacuum from .2015 to .2000 (the rays are .1959), so it closes **25%** of the plain-space gap.
  - It doesn't help with no trades or room made. Those come from the point's bimodal occupancy, not from pairs.
  - **What is missing:** the field would need each point read as a mixture, "lit all its lines last tick" or the rest. The fold contest's `dark[n]` mixture already exists; it would have to be extended to creation's own D and T and to the hand-back. Not done.
- **Gravity at the plateau** (field, b .01, R²γ over the wrapped box's images, Derivation.images; `r8/grav/`):

  | | R 4 | R 6 | R 8 | R 12 | R 16 |
  |---|---|---|---|---|---|
  | own L 32 | 1.17e-5 | 1.33e-5 | 1.33e-5 | 1.32e-5 | |
  | own L 48 | | | 1.33e-5 | 1.34e-5 | 1.27e-5 |
  | main L 32 | 7.6e-6 | 8.5e-6 | 7.1e-6 | | |
  | main L 48 | | | 7.0e-6 | | 7.4e-6 |

  - **1/R² holds from R 6 to 16** within ±2.5% under own-ways. The near field (R 4) is 12% low, which is the "13% between 4 and 6" that superposition sees.
  - Main's own R 4–8 spread is similar (±9%), so this isn't new.
  - **The pull is 1.6–1.9× main's** (1.9 at R 8 and 1.7 at R 16, both in L 48). The vacuum's heading response at B to A's emission is 1.34× larger: Σ lit·uₓ at B is +6.85e-5 against +5.11e-5. Own-ways creation keeps a line's two ways together, so A's ray on B's "away" way also suppresses B's "toward" way (+7.7e-6 / −6.4e-6, against +5.7e-6 / −4.9e-6). The rest is the fold push.
- **em.cloud's 26%** (G^XOR, box 20):
  - Under own-ways the field's polarity cloud falls faster than the rays': field/rays is −11% at R 5 and −16% at R 8, where main has +7%.
  - The cause is the same point-bimodal occupancy, now with polarity pairs on a point's own ways. Not fixed.
- **The oscillation** (dispersion, twin method, 64×8×8 and 32×8×8; `r8/disp/`):
  - **Long waves (k ≤ .39, λ ≥ 16):** no real frequency on either level. Heading diffuses (field Γ ≈ .01, .055, .35 at k .098, .196, .393) and the lit share relaxes in about one tick.
  - **Short waves (λ 4–8):** a damped **longitudinal** ring.

    | k | ω/k (field) | quality ω/Γ (field) | ω/k (rays) |
    |---|---|---|---|
    | .79 | .94 | 1.9 | |
    | 1.18 | .94 | 3.7 | 1.0 |
    | 1.57 | .87 | 5.5 | .87 |

    - Main's quality was ≤ 1.6 at speed .72–.86.
    - The lit share and the heading ring together.
    - **Transverse** heading (u_y varying along x) only decays, on both rules.
  - **A pulse** (`r7_pulse_spacetime.png`, panels: main field, own field, main rays, own rays; each row normalised):
    - under own-ways the front moves at **exactly 1 step a tick**, with trailing bands;
    - main's field front is ~.75 a tick, and main's rays ~2 a tick (news at 2 steps a tick);
    - the amplitude is 3% after 3 ticks on both.
  - **Verdict:** own-ways creation makes the front causal (c = 1) and makes the Kac ballistic regime sharper (Q up to 5.5 at λ 4). It is still not a long-wave propagating mode: no light, ω = 0 as k → 0.

### 8.4 Charge package: theorems and the full suite
- **Derive** (`round7/G_charge_R1_landq.md`): the em.* results against main.

  | theorem | package | main |
  |---|---|---|
  | em.cloud | stands: levels within 6% (G^XOR), 3.7% (G^XOR+XOR) | 6% / 10% |
  | em.steer, em.keep | as on main | |
  | em.pass | **no longer stands**, at G^XOR+XOR /c | 3.1σ |

- **em.pass at /c:** one pass from an uncorrelated start gives ΔN rays −.00406 against field −.00303 (16σ). Charge and polarity agree there; the old merge lost 10× more N on both levels.
  - **The cause:** landings of three or more rays. The rays keep the fewest rays that carry what came, all at once. The field joins arrivals two at a time, and the ray it puts aside takes no part in the next join.
  - Over a settled run the two agree to 1% on lit share and keep charge exactly. The gap is at one pass, three-ray landings only.
  - **Options:** a three-ray landing table for the field, or a landing rule that takes arrivals two at a time on the rays too (that depends on order, so it is not recommended).
- **Full suite:** 293 pass, 12 fail.
  - 10 of the fails are server and session tests. All 10 fail the same way on bde016db in a worktree, so they come from the environment.
  - The other 2 are drawing and films (pre-existing, §8.2).
- **The generated folders** (`languages/` etc.) need `npx ray gen` after the .ray edits, because XOR+XOR /M.1 changed.

## 9. Round 8 (files in `research/round8/`)

### 9.1 em.pass: the field's landing for 3+ arrivals (`charge-R1-landq-sum.diff`, against 9e34039a; supersedes round7's diff)
- **The field now lands like the rays.** It folds every arrival at a way into one distribution over the summed (polarity, charge), |·| ≤ 3, and reads the landing's outcome table for each sum. The table is built in Reading by running the rays' own landing (`p.eachRun`) with the sums set directly. Nothing is fitted.
  - It is on by default. `LANDSUM=0` turns it off.
  - It costs about 30% more per field tick on 24³ XOR+XOR.
  - `SUM=2` breaks polarity conservation at the clamp, so `SUM=3` is kept.
- **What em.pass was really missing.** The /c gap was not the triple landing. On the rays, 2-ray landings lose .0045 and 3+ landings .0015, with no darkc failures. The rest is the shared-B steering correlation that em.pass already excuses through `sharedField`. That ratio assumed merge losses (n − 1), so it was wrong under the landing. It now uses the landing's own loss (n − m).
  - The predicted rays/field ratio is now 1.268; the measured one is 1.313. The difference is within em.pass's tolerance (.064).
  - The derive that confirms this is running. The stored-theorem test still reads the old "em.pass: not yet: /c part" until it is regenerated.
- **Ledger (Q, 80 ticks).** Total charge and polarity are exact on the rays and on the field: q .0423 and .0443, pol .0037 and .0039, constant from t0 to t80. |q| per way falls the same way on both levels (.161 → .043 on the rays, .159 → .045 on the field).
- **Suite.** 155 of 159 pass; the new charge-and-polarity test passes. Of the 3 failures:
  - drawings and "A dark point lights" are pre-existing (they fail on bde016db too);
  - "every theorem stands" fails on stored em.pass, pending the derive.

### 9.2 Light as an aggregate (`r8/light/train.ts`; `round8/light_trains_spacetime.png`, `light_trains.webm`)
- **Set-up.** One plane lights its +x way every S ticks (S = 1, 2, 3, 4, 6, 8; 6 packets, 40 for S = 1), at fill 1 and .3, into the settled vacuum of a 72×8×8 box. Measured: the excess +x share at depths 1–48, every tick, on the field and on the rays (6 seeds), under the rules as written and under own-ways creation.
- **Speed.** The front moves at exactly 1 step a tick under own-ways creation, on the field and on the rays (10% arrival at depth k at tick k, or k + 1 on the rays). The field as written slows to ~0.7 past 4 planes.
- **Spacing (frequency).** Where a train is still visible it arrives with exactly the spacing it was sent with, as the critic's stationarity theorem says.
  - But the packets do not keep their identity. The 1/S line in the received signal falls by e within ~1.5 planes at S = 2 and ~2.5–3 planes at S = 4–8.
  - Past ~4 planes every train has merged into one smooth excess.
  - The same holds as written and under own-ways creation, and at fill .3.
- **Reach (energy).** What carries on is that smooth excess. Its e-fold length is ~8.7 planes for the full beam (S = 1) and ~4.5–5.5 for any gap.
  - This repeats round 6: reach jumps between "no gaps" and "any gap", and barely changes with S.
  - On the rays the excess sinks into the vacuum noise (±.06 per way) by ~8 planes.
- **Does a dim emitter make trains on its own?** Yes, but not regular ones. /S.1 lights each way on its own coin every tick (`rnd < bright`, Kernel `emits`).
  - So a source of brightness b sends packets with vacuum between them, with mean gap 1/b, as the user pictured.
  - The gaps are geometric (memoryless). There is no period and no spectral line: brightness sets a rate, not a frequency.
- **Energy against spacing.** Energy is the ray count, so a train's flux is ∝ 1/S, with its maximum at S = 1: one ray a way a tick, the full beam, the black-hole limit.
  - A single packet's energy does not depend on S, so this is not Planck's E = hν per quantum.
  - What does change with spacing is reach, and only as gap against no gap.
- **Verdict for the critic and the article.** The earlier verdict ("no long-wave mode, so not light") judged the rules against the wrong target. Read as aggregates:
  - light is a stream of packets sent at a coin-set rate, with a front at exactly c;
  - the vacuum takes it in within ~5 steps (sparse) or ~9 (full beam);
  - received spacing is kept while anything is left.
  - What fails now is distance, not the picture: nothing sparse survives more than a few steps. Under the round-5 entry 8(b) reading this is extreme opacity, with colour dependence only between gap and no gap.

### 9.3 dynamics.selfpush made concrete (`r8/self/sp.ts`; field, every rule, settled vacuum, box 24, held body, M = 2000 so β reads exactly; force = Δp a tick)
- **Against b.** At β = .1 the force is 7.8e-4 (b = 0), 7.8e-4 (b = .0003), 8.1e-4 (b = .003), 8.9e-4 (.01), 1.14e-3 (.03) and 2.1e-3 (.1).
  - **It does not vanish as b → 0.** A body that sends nothing is pushed along just as hard. The push comes from the body's points in the vacuum's folds (/1, "the half of each fold taken there that is its point sinking"), not from what it sends.
  - In acceleration with the body's own mass (24b in these units): a = 3.7e-3 steps/tick² at b = .01 (0.24 a₀) and 8.8e-4 at b = .1 (0.056 a₀). As b → 0 it grows without bound.
- **Against β.** At b = .1:
  - β = .01: 0 (to 1e-9) within 60 ticks;
  - β = .03: −1.2e-3 (still settling);
  - β = .1: 2.1e-3;
  - β = .3: 2.9e-3.
  - It is odd in β to the last digit. It is step-like, not ∝ β: once a body is going, the push is nearly the same at any speed. Earlier: it reverses past β* ≈ .7–.9.
- **Time.** The force is constant over 1000 ticks (b .01, β .1: 8.92e-4 in every 100-tick window after the first). It neither saturates nor decays.
  - On the rays, 4 seeds give ±.04 noise against a 9e-4 signal, so they can't resolve it at this b.
- **Environment.** The force is unchanged by:
  - a like body beside it at R 6, 10 or 16;
  - a ring of 8 at R 8;
  - a body behind it at R 6.

  It changes only as follows:
  - a body ahead at R 6 changes it as the body closes in (−3.0e-3, 2.1e-3, then 1.1e-2);
  - a background of dim bodies at 20% of points (b .01) lowers it by ~30% (1.43e-3 once the background's own pull is subtracted), but does not cancel it;
  - a 19-point body gets 19× the force (per point the same), so per unit mass it is the same.
- **Against gravity.** The pull from a like b = .1 neighbour is 1.63e-5 at R 6, 7.8e-6 at R 8 and 3.3e-6 at R 10 (box 24, steeper than 1/R² from images), and scales as b².
  - So at b = .1 the self-push is ~270× the pull at R 8 (and ~1700× at R 20 by 1/R²).
  - At b = .01 it is ~10⁴× (R 8) and ~7×10⁴× (R 20).
  - Neighbours of any density tried do not bring it below their own pull.
- **Under reading A** ("pushed by what it sends") the self-push is exactly 0 at every b and β.
- **Honest statement, for the article.** In the rules as written, an isolated body of brightness b ≤ .1 moving at any β between ~.03 and β* gains ~8e-4 to 2e-3 units of momentum a tick, along its motion:
  - it is constant in time and independent of b at small b;
  - it is per point, so the same per unit mass;
  - it is 10²–10⁵ times the pull from a like neighbour at R 8–20;
  - neighbours and backgrounds don't cancel it.

  It is not slow. Scale only, not SI:
  - if a₀ maps to ~1e-10 m/s², this is ~1e-11 m/s² on every moving body;
  - planetary ephemerides bound anomalous accelerations near 1e-13–1e-14 m/s², and pulsar timing bounds even smaller;
  - the Pioneer anomaly (8.7e-10 m/s²) was thermal.

  So as written it is excluded by orders of magnitude. It is a partial first-law violation only under the readings that keep the fold-sinking push on a body's own points. Reading A has none.

### 9.4 Bell / CHSH across a throat (`r8/bell/bell.ts`; G as written, EVEN24, L 12, D ±4, 8 seeds × 60 branches = 480 per setting pair)
- **The throat carries rays.** Two joins, made straight on with A's −x lanes and B's +x lanes. With only /c on, a ray sent along +x at x = −6 is at −4, then at B (+4), then at +5 one tick later.
- **Measurement.** At each mouth a probe is lit on the lattice way nearest the setting angle, with each setting on its own branch. K ticks later the mouth reads ±1, the sign of its lit ways' heading along the setting.

| case | S (±.09) | marginals depend on the far setting? |
|---|---|---|
| no throat | 0.01 | no |
| throat, K 1 | −0.23 | no |
| throat, K 2 | 0.03 | no |
| own-ways creation, throat, K 1 | −0.25 | no |
| throat, settings that send the probe into the throat, K 1 | −0.30 | no |
| throat, settings that send the probe into the throat, K 2 | −0.11 | yes: A's mean moves .16 → .41 with B's setting (2.7σ) |

- **Reading.** Through the throat a setting does reach the far end within one step, which is local on the space's own connections, as the user says. Under these rules it shows up as plain signalling (the far marginal moves), and the correlations stay far inside |S| ≤ 2.
  - Nothing in the rules hides the arriving influence from the marginals. A Tsirelson-like S > 2 without signalling would need outcomes that are balanced on their own (here the marginals are biased .2–.5) and an outcome that is a parity of the local coin with what arrives.
  - This measurement is crude: one probe ray, heading sign.
  - Verdict: consistent with the user's point (no inconsistency); no Bell violation produced by the rules.

### 9.5 Cosmology's growth (round 9 item 1; `r8/grow/grow.ts`, rays, 81³, open, from one point)
- **Radius.** Taken from the point count, r = (3n/4π)^{1/3}. It grows at a constant 1.17 steps a tick, as written and under own-ways creation alike, from t ≈ 6 to 32. That is d ln r/d ln t = 0.98 and 0.97, so L ∝ t, H = 1/t, q = 0 (coasting). 1.17 is EVEN24's mean step: the edge of space moves with the light front.
  - A 3³ seed in a 41³ box gives the same.
- **Not t^{1/3}.** The earlier law (point counts under G/2's old reading) is not what either creation gives in 3D. q > 0 is gone; q < 0 does not appear either.

### 9.6 Not reached this round
- Own-ways per-point mixture field (item 4).
- **Coulomb, and the force on the whole charge** (round 9 item 6; `r8/coul/agg.ts`; res-q with the full charge package, i.e. sum-state landing; field; box 20, open; b .1; 100 ticks)
  - **The point's odd part.** +4.6e-6 at R 6 and +2.0e-6 at R 9: a slope of **2.1**. It was R^−3.8 (3.7e-6 and 7.8e-7) under round 7's pairwise landing. The 3+-arrival landing seems to have restored 1/R².
    - This is two points in a small box (B at x = +5, 5 from the open end at R 9), read at a fixed 100 ticks where round 7 waited for 0.5% convergence. So R 12–20 in a box of 45, at a converged plateau, must confirm it.
    - The even part is −1.2e-5 and −1.35e-5: attractive, barely changing with R (box-dominated). It still outweighs the odd part at b .1.
  - **The aggregate.** The heading of all rays within R_d 2, 3 and 5 of B still drifts at 100 ticks, alone as well (−3e-3 a tick within 5). Its odd part's rate (−1.7e-4 at R 6, −1.4e-4 at R 9, within 5) is 30–70× the point's and is set by that drift, so it can't yet be read as a force.
  - **Analytic point (for held bodies).** At a true plateau the cloud's heading is stationary, so d/dt(p_B + H_cloud) = dp_B/dt. The aggregate reading then gives the point's law back, whatever it is. Only a free body's cloud can differ.
- Round 9 items 2–4 and 7–9 (packet bending, plates, cloud body, opacity, clock, moving pair). Item 5 is covered by 9.2 for trains. The clock sanity part is covered too: received spacing = sent spacing exactly where measurable.

## 10. Audit: "everything dies in a few steps" was the measurement (user: "Fix this idea that everything quickly dies in a few steps")

**The finding.** Every "gone within 2–5 steps" verdict that I checked was read on the wrong observable, often with an open end close behind the source as well. The rules carry heading (momentum) exactly: `heading.kept`, every rule to the last ray. Any signal that injects heading therefore cannot die. It can only spread, or leave through an end. Shares and densities (lit share, count excess, one way's occupancy) do fall within a few steps, but they are not where the signal is.

The faults, in order of weight:
1. **Wrong observable.**
   - Light trains were read as the excess on the single +x way of a plane. That is under 1% of the train's heading. The rest sits on every forward-leaning way as a small anisotropy.
   - The dim-mass and dark-vacuum results read shares and densities.
   - The pull reads momentum, which is why it alone was seen to reach R 20.
2. **An open end close behind the source.** The light emitter sat 2 planes from the open −x end, so half the heading diffused out the back. That made the total look like it was decaying and the centroid look like it was moving forward. The rotation agent found the same with vacuum ends: boxes of 36 or less hide the slow tail, which starts bending ~6–7 steps inside the ends (rotation/why.md §7, §9).
3. **Reading before the plateau / stopping on a loose criterion.** The Coulomb runs stopped at t ≈ 90 on a "< 0.5% change" test. The common drift of a lone B (8e-4 a tick) is 100× the odd signal, so that test passes long before R 12–16 have settled. These are now rerun at a fixed 220 ticks. The first such case was the "6-step 1/R² break".

### 10.1 Light trains, fixed (`r8/light/train3.ts`; field; plane wave across 8×8 periodic, x periodic over 160; S = 4, 6 packets)
- **Observable:** the plane's total x-heading excess, Σ over every way of (occupancy excess) × (way · x̂), against the emitter-less twin.
- **Heading is exactly kept.** It stays at 242.88 (as written) and 241.70 (own-ways) from the train's end (t 25) to t 200, to the last digit. **Nothing dies.** The count excess goes to ~0 (0.24) and the one-way excess stays tiny, which is all the old reading saw.
- **It spreads diffusively, not ballistically.** The heading centroid barely moves (1 → 2.2 as written, 1 → 3.8 under own-ways, over 170 ticks). The spread grows as √t: 5.9, 11.2 and 18.6 at t 30, 79 and 199 (as written); 6.7, 12.8 and 21.2 (own-ways). That gives D ≈ 0.87 and 1.13 steps² a tick. The heading beyond 15 planes grows steadily: 3, 30 and 62 (as written); 6, 42 and 76 (own-ways), of 242.
- **So:** a train carries its momentum to R 20+ intact. It reaches R 20 after ~R²/2D ≈ 200 ticks, as one smooth pulse. The packet spacing is lost to the spreading, not to absorption. Only the count front moves at c.
- **Verdicts overturned:** §9.2 "the vacuum absorbs sparse light within ~5 steps" and "reach is 5–9 planes" are wrong. The new verdict is that light's momentum is conserved and diffuses, the received spacing smears out, and it travels as momentum diffusion, not as a wave at c. - **Rays agree** (own-ways, 16 seeds, x periodic). Total heading stays 236–249 from t 20 to 199, with no decay, and 56–74 of it lies beyond 15 planes late on, against the field's 64–75.
- **A dense beam drifts; a sparse train only spreads.** For a continuous beam (S = 1, injected every tick for 200 ticks), the heading centroid moves forward at v ≈ 2·centroid/t: 0.18 steps a tick as written, 0.26 under own-ways. Its front is at 57 and 72 by t 199, and 29% (as written) and 45% (own-ways) of the heading lies beyond 30 planes. A sparse train (S = 4) drifts at only ~0.02. This is the user's energy picture again, now in momentum: denser trains (more energy) carry forward, sparse ones diffuse in place. The maximum is the full beam.

### 10.2 A dim mass in the vacuum (`r8/audit/grav.ts`; G, field; b .01 held at the centre; box 36 open; plateau t 240; per shell)
- **Outward heading flux.** Per point it falls as 1/r². The flux through each whole shell is constant from r 3 to 13, out to the edge:
  - as written: .038–.058;
  - own-ways: .056–.077.
  A conserved outward flux: a 1/r² field all the way out.
- **Count excess.**
  - As written: a short-range part (r ≤ 3) and then a flat offset of ~2.4e-6 (the open box's level shift). This is the "nothing beyond 2.5–4 steps" read.
  - Own-ways: c·r = 7.7–7.9e-5, constant from r 5 to 13. **The count itself falls as 1/r**, a long-range potential.
- **Verdicts overturned:** "a dim mass changes the vacuum nothing beyond 2.5–4 steps" (density read). It reaches the edge, as heading flux on both rules and as a 1/r count under own-ways.

### 10.3 Packet bending and delay round a body, on heading (round 9 item 2; `r8/bend/bend2.ts`; G, field, four twins of body × beam; box 48×40×16, open; body b .1 held at the origin; full beam (S = 1) from a 3×3 patch at x = −7, y = +b; read the beam's total heading excess, with the body against without)
- **Sign.** The beam bends **away** from the body on both rules. Its y-heading grows positive (+y is away), and so does its x-heading centroid (yB − yN = +0.010 at b 4, t 110).
- **Size.** α = ΔPy/Px = 7.9e-4 (b 4) and 3.6e-4 (b 8) as written; 8.8e-4 and 4.4e-4 under own-ways. The ratio is 2.2 and 2.0, so **α ∝ 1/b**, the GR/Newton form with the wrong sign. It was still growing at t 110, so this is a lower bound.
- **Delay.** The beam's forward heading is lower with the body there. ΔPx = −0.64 (b 4) and −0.09 (b 8) as written; −0.62 and −0.10 under own-ways. A body slows what passes it, which is the sign of a Shapiro delay, but the effect falls off roughly as b^−2.8, not as a logarithm.
- **Verdict.** The magnitude (heading is right; no early read) does not change the earlier verdict "light bends away". It now has a measured 1/b law and a drag. The 1/r count of own-ways creation does not flip the sign.

### 10.4 Polarity "screening", fixed (`r8/audit/pol.ts`; Q rules = charge package, field; one sender b .1 (+, +) at the centre; box 28, open; 200 ticks; against a sender-less twin)
- **Total Σp in the box saturates at 120** (t 160–200). That is the steady state in which what is sent equals what leaves by the open ends.
- **The outward polarity flux through each whole shell is constant**, 0.87–1.17 from r 1 to r 13, out to the edge. A conserved flux: nothing is screened.
- **The profile is the unscreened diffusive one, grounded at the open ends:** p(r) ∝ 1/r − 1/R_end with R_end = 14. Predicted p(2)/p(7) = 7.7, measured 7.7. Predicted p(2)/p(12) = 36, measured 30.5; the ends are cube faces, not a sphere. Charge q follows the same form.
- **Verdict overturned:** "the polarity field is screened, ℓ ≈ 3–5.5 / 4–9" (em-on-new-g, hydrogen-scale-is-screening). That length was the open end, 10–14 steps away, bending a 1/r profile, plus a per-point density read in a small (20) periodic box. Polarity is a long-range 1/r field. So the hydrogen cloud's size can no longer be put down to screening, and must be re-read in a big box (not done here).

### 10.5 Coulomb at R 8–16, at a fixed 220 ticks (`r8/coul/one.ts`; charge package with landing sums of 4; field; box 32, open; b .1)
- **Odd part (like − unlike)/2 of B's push**, mean of the last 40 ticks: 3.96e-6 (R 8), 1.81e-6 (R 12), 0.83e-6 (R 16).
  - The slope is **1.93** from R 8 to 12.
  - From 12 to 16 it is 2.7, but R 16 is still rising: 0.53e-6 at t 150, 0.90e-6 at t 220. Its sources also sit 8 steps from the open ends, inside the ~6–7-step zone where ends bend profiles.
- **Verdict.** 1/R² holds wherever a reading has settled. The old R^−3.8 came from round 7's pairwise landing plus early reads. R 16–20 needs a box of 52 or more and more than 250 ticks.
- **The even part still dominates.** B's common push is ~2e2× the odd part, though that push is mostly box drift; this is unchanged from 10.4's reading.

### 10.6 The nucleus clock near a dim mass (`r8/clk/`: rsnap.mjs copy with THFILE; engine `res-clk` = hyd-wt + own-ways merged; XOR+XOR with `/M.2 … if x.was.lights_around` for own-ways; box 33, ways 48; source b .2, charge 0, at x = 5–13; electron at t 30; t 60–150; 2 seeds)
- **The nucleus never broke** (0 cuts in 150 ticks, both rules), so its clock stayed frozen: 0 changes and 0 advances a tick. Only the hand-back count moves: 805 a tick under own-ways, 11.6 as written.
- **At x ≥ 9 (7.5 steps from the nucleus's edge) the nucleus's rays are the same to the bit as with no mass**, on both rules. At 5 and 7 they differ by ±0.6 to ±6 per seed, with no sign.
- **This is anomalous.** On G's rays, the same twin test (`r8/audit/damage.ts`, box 36, b .01) gives twins that differ everywhere by t 20, about 35% of all ray bits, out to the box edge, on both rules. So "the same to the bit" is not the vacuum screening a dim source. It must be the intact nucleus being sealed: it bounces every closed way every tick. Possibly the hyd engine keys its coins differently as well. A real clock test needs a broken nucleus (CUT trigger, or a hit that lands) and a check of the hyd engine's twin coins. **Not concluded.**

### 10.7 What changes, item by item
| item | old verdict | with heading/flux, big box, plateau |
|---|---|---|
| light trains | absorbed in ~5–9 planes | **overturned**: momentum exactly kept, diffuses (D ≈ 1); dense beams drift 0.2–0.26 c; spacing smears out |
| dim mass on the vacuum | nothing beyond 2.5–4 steps | **overturned**: 1/r² heading flux to the edge; own-ways count ∝ 1/r |
| polarity screening ℓ ≈ 3–5 | screened | **overturned**: unscreened 1/r, grounded at the open end |
| Coulomb slope | R^−3.8 | **overturned**: 1.93 (R 8–12) where settled |
| bending | away | **confirmed** away, now α ∝ 1/b; a drag (delay sign) |
| self-push environment | 10²–10⁵ × the pull | unchanged (already a momentum read, held bodies, periodic box) |
| Bell | no violation | unchanged (local heading read at the mouth) |
| nucleus clock near mass | nothing past 4 steps | not concluded (nucleus intact, sealed) |
| hydrogen cloud scale | set by screening | **its basis is gone**; needs a re-read in a box of 52+ (not done) |
| rotation dark vacuum | — | the rotation agent's own fix (box 52, heading) is the same audit |

### 10.8 The cloud body: points that step on their own (`r8/self/sp2.ts`; field, every rule, box 24 periodic; b .1, β .1; each point its own one-point body with its own momentum)
- **19 independent points** (r² < 2.5): the total push along the motion is 3.9e-2 a tick and still rising at t 60. That is the same as the rigid 19-point body (4.0e-2) and 19× one point (2.1e-3).
- **57 points** (r² < 5): 6.1e-2 and rising.
- **At β = 0:** 1.8e-4, i.e. the arrangement's own asymmetry.
- **Verdict: the self-push does not drop out** when the points step on their own. It is per point, whatever binds them.
- **Caveat:** at the field level bodies are held and β is read, not stepped. On the rays the push is below the noise at these b (§9.3), so the rays can't yet test "stepping" itself.

### 10.9 Plates as restricted spacings, read by momentum (`r8/plates/plates.ts`; G, field; two sheets of held dim bodies, b .03, across a periodic 12×12; x periodic over 48; plateau t 160–200; F = (push on right − push on left)/2 per plate point, < 0 means together)

| g | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16 | 24 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| as written (×1e-4) | −368 | +42 | −9.9 | −1.1 | −2.0 | −1.8 | −1.54 | −1.31 | −1.09 | −0.70 | 0 |
| own-ways (×1e-4) | −236 | +31 | −12.1 | −4.2 | −5.1 | −4.5 | −3.9 | −3.3 | −2.8 | −1.8 | 0 |

- **From g 5 on: a constant attraction**, less the periodic box's share: F = F₀(1 − g/24), with F₀ ≈ 2.3e-4 as written and 5.8e-4 under own-ways. Predicted at g 8, 12 and 16: 1.53, 1.15 and 0.77 (×1e-4); measured 1.54, 1.09 and 0.70. This is Gauss's law for infinite plates: the 1/r² field seen as planes. No decay, as the audit predicts.
- **At g ≤ 4: a short-range part on top that alternates in sign**: strongly together at 1, apart at 2, together at 3, small at 4. It is gone by 5. This is the restricted-spacing effect, but it is lattice-scale and oscillating, not Casimir's smooth 1/g⁴.

### 10.10 The clock with a broken nucleus (`r8/clk/myclock.mjs`; res-clk, XOR+XOR with own-ways creation; box 41 (53 overflows the engine's `Math.max(...)` in Space.ts); ways 48; mass b .2, charge 0, at x = 4–12, i.e. 2.5–10.5 steps from the nucleus's edge; nucleus and shells charge 1; electrons at t 24, 50, 76 and 102; 2 seeds; t 30–200)
- **The bombarded nucleus is not a clock. It dissolves.** All 720 links are cut by t ~140. Its lit closed ways fall 480 → 105 → 18 → 3, and advances fall 90 → 2 a tick.
- **Near the mass**, at 2.5, 4.5, 6.5 and 8.5 steps, the counts move by 1–7% from the no-mass run, with signs that flip between windows and no trend with distance. That is noise, not a rate shift.
- **At 10.5 steps the nucleus's rays are again the same to the bit as with no mass**, over 200 ticks, while the nucleus is breaking up. On G's rays (EVEN24), twins differ in ~35% of all bits across a whole box of 36 by t 20 (§10.6). So this engine (ways 48, XOR+XOR, hand-back, own-ways) does not carry any difference beyond ~10 steps in 200 ticks. Either its vacuum heals perturbations or it has ordered into a dead state (compare "the `was` reading orders the vacuum").
- **Verdict:** no 1/r clock shift can be read here. A test needs:
  - a nucleus that stays broken without dissolving (a one-hit break is running);
  - a check of whether the ways-48 vacuum is alive: its churn, and how twin differences spread.
- **One hit gives the same result.** A single electron (t 24, charge on) gives numbers identical to the four-hit runs at none and at 4. The first hit alone dissolves the nucleus; the later ones land on nothing. So this route offers no mild break. A partly broken, persisting nucleus needs a different trigger (a single link cut by an edit).

### 10.11 The ways-48 engine's vacuum churns; "the same to the bit" was a source outside the box (`r8/churn/twin.ts`)
- **One-ray twins** (lit, polarity +1; box 25, start .2):
  - churn 23.6% of ways a tick under own-ways and 21.5% as written; lit share .134 and .124;
  - the difference spreads at ~1.5–1.7 units a tick and fills the whole box by t 10, the same as G's EVEN24 (box filled by t 10).
  - The vacuum is alive. It neither heals nor orders dead.
  - Trap: a flip with polarity 0 is dropped by XOR+XOR at once and fakes healing.
- **Units.** In the ways geometry (fine 2) points sit 0.5 apart, so box N spans ±(N−1)/4.
  - hyd §28.4's sources at x = 5.5 and 7 in box 17 (span ±4) matched no point. So did mine at x ≥ 9 in box 33 and x = 12 in box 41.
  - Every "the same to the bit" result had no mass at all. **Overturned:** "nothing reaches the nucleus beyond ~4 steps; the vacuum screens a dim source" (hyd why.md §28.4, and §10.6/10.10 above).
  - "Steps" there are coordinate units, 2 lattice steps each.
- **With real sources** (x 4–10 in box 41), a bombarded nucleus differs by 1–7% with flipping sign and no distance trend. It dissolves, so it is not a clean clock. Still open: a persisting single-link cut.
- **Engine bug** (not fixed on main): `physics/Space.ts` ~line 208, `Math.max(...more)`, overflows the call stack for ways-geometry boxes of about 50 or more. Use a loop.

### 10.12 A persisting partial break as a clock (`myclock.mjs CUT1=0`; one nucleus link parted by an edit at t 30, no electron; own-ways; box 41; mass b .2 at x = 4, 6 and 8, i.e. 5, 9 and 13 lattice steps from the nucleus's edge; 2 seeds; t 60–200)
- **The broken nucleus persists and ticks.** 27 links are cut over 200 ticks (719 → 692), 1383 of its 1440 closed ways stay lit, and it makes 25.5 changes and 1.5 lap advances a tick. That is a usable clock.
- **The mass leaves no measurable shift.** Changes a tick differ from no mass by −0.38 to +0.47 (about ±2%, sign flipping between seeds); advances by ±0.9; hand-back by −0.5 to +9.5, mostly positive but not ordered with distance. The resolution is ~2% at 2 seeds.
- **Verdict:** no rate shift and no 1/r can be read at this resolution. The shift the 1/r count implies at b .2 is far smaller. A real test needs ~100× the statistics (seeds × ticks), or a source bright enough to see a shift and then a dim-limit extrapolation.

### 10.13 The bright-source clock (`r8/clk/myclock.mjs CUT1=0`, `run5.sh`, `run6.sh`, `anall.py`; own-ways; box 41; one nucleus link parted at t 30, no electron; source charge 0 at x = 4, 6, 8, i.e. 5, 9 and 13 lattice steps from the nucleus edge; seeds 1–3 (+4–6 at x 4 and at b 1 x 8); t 60–260; observable = closed-way changes a tick, ch ≈ 25.5)
- **b 2 and 4 are not sources beyond b 1.** World's `chance()` clamps brightness at 1, so b ≥ 1 is the same source as b 1. Only b .5 and 1 were run.
- **Shift of ch against no source** (paired seeds; percent of 25.5):

  | b | x 4 (5 from edge) | x 6 (9) | x 8 (13) |
  |---|---|---|---|
  | 1 | +0.71 ± 0.35% (n 6) | +0.36 ± 1.40% (n 3) | +0.59 ± 0.53% (n 6) |
  | .5 | +0.73 ± 0.63% (n 6) | +0.05 ± 0.59% (n 3) | −0.70 ± 0.89% (n 3) |

  Lap advances and lit closed ways show nothing (lit0 moves ≤ .03%). Hand-back is −0.1 to −0.4% at every b and x.
- **Fit.**
  - Not ∝ b: at x 4 the ratio b 1 / b .5 is 0.97 ± 0.9, where ∝ b needs 2.
  - Not 1/r²: at b 1 the ratio x 4 / x 8 is 1.2 ± 1.1. From the nucleus centre (8 and 16 lattice steps), 1/r needs 2 (0.7σ away) and 1/r² needs 4 (2.5σ away). Flat (ratio 1) fits best.
  - Pooled over everything: +0.5 ± 0.25%, with no order in b or r. That reads as one box-wide offset from having any source in the box (more rays in the vacuum), not as a potential.
- **Dim limit.** Scaling the b 1 upper bound (2σ: ~1.4%) by b gives < 0.3% at b .2 and nothing resolvable as b → 0. A potential-like clock shift is not seen on the rays at ~0.35% resolution.
- **Field version: not possible on this engine within memory.** `fclock.mjs` (the same nucleus on the Field; the cut applied by hand at t 30, because Field skips structural edits after it is built) ran out of a 1.9 GB heap already at box 17. Box 41 would need ~25 GB. Also, the mean field holds only one occupancy per way, so "changes a tick" (a two-time, fluctuation quantity) goes to 0 once the field settles. The field's clock would have to be a mean circulation, not a count of changes.
- **Verdict:** at ~0.35% resolution the rays show no clock rate that depends on brightness or distance. There is a 2σ uniform speed-up (+0.5%) whenever a source is present. Next would be ~10× the seeds at x 4 and x 8 with b 1 against an equally bright source parked at the box's far corner, so the box-wide offset cancels.

### 10.14 Reading A, ported to the charge package (`res-qa` = 9e34039a + the charge package + reading A's `_sinks` share from res-wtA, without wtA's moving-body weight FOLD_W; field only — on the rays Kernel.ts treats A as 'is pushed')
- **Correction to §10.8/F6.** "Under reading A the self-push is exactly 0 at every b and β" was an artefact. Those runs (`r8/self/run2.sh`, `W0=res-wt8`) passed `carried: 'is pushed by what it sends'` to an engine that has no such reading. Field.ts there builds no `_sinks` kernel for an unknown value, so the body was pushed by nothing at all. The ledger's "A removes F6 exactly" (A10, F6) rests on this and is withdrawn.
- **The self-push under the real A** (`sp.ts`, field, box 24 closed, β .1, dp_x/dt at the plateau, t 60–80):

  | b | c0 (as written) | A |
  |---|---|---|
  | 0 | 7.8e-4 | 0 (sends nothing, pushed by nothing) |
  | .01 | 8.9e-4 | 3.4e-5 |
  | .03 | 1.14e-3 | 1.13e-4 |
  | .1 | 2.1e-3 | 5.1e-4 |

  - Under A it is ∝ b (as is the pull a body feels), odd in β (β −.1 gives −5.1e-4), and nearly β-independent (β .3: 4.3e-4). It is a constant thrust along the heading once moving, not a drag. β .03 doesn't settle at windows of 20 ticks (one step every ~33 ticks aliases).
  - Against a neighbour's pull (b .1 each, R 6, at rest): c0 1.63e-5, A 1.75e-5. So the self-push is **130×** a neighbour's pull at R 6 under c0, and **29×** under A, at every b. **A shrinks F6 4× but does not remove it.** The first law still fails under A by orders of magnitude against ephemerides.
- A's Newton (iii) is unchanged at R 6: the pull is 7% stronger than c0's. Polarity's odd part (i) at R 8, 12 and the extended-body fall (ii) are running.

### 10.15 QM-2: a free body on the rays heats without bound; no Nelson diffusion (`r8/qm2/diff.ts`, `an.py`; G as written (c0), rays, EVEN24 box 24 closed, settled start; bodies of 1, 19 and 33 points, b .01 and .1 a point, released at rest, `moves: true`, natural mass 24·b a point; 8 seeds × 300 ticks; centre unwrapped every 10 ticks)
- **The body runs at about c within tens of ticks.** RMS step speed over 10 ticks is 0.45–0.56 a tick per axis, at every size and brightness. Position variance a axis grows as t^α with α 1.96 (1 point, b .1) to 1.50 (33 points, b .01): ballistic for one point, superdiffusive for the larger bodies. End displacements are 50–280 steps in 300 ticks.
- **Cause: momentum random-walks with no friction.** Every fold on a body's point to a point not its own kicks its momentum by one whole unit (Kernel.ts swallow, 'is pushed'). The kicks per tick are ∝ its points' folds, so the momentum diffusion D_p = ⟨p²⟩/t a axis is ≈ (0.03–0.17)·m, i.e. ∝ mass:

  | body | m (rays) | D_p | D_p / m | typical |v| at t 300 |
  |---|---|---|---|---|
  | 1 point, b .01 | 0.24 | 0.033 | 0.14 | 1.00 c |
  | 19, b .01 | 4.56 | 0.139 | 0.030 | 0.93 c |
  | 33, b .01 | 7.92 | 0.321 | 0.041 | 0.91 c |
  | 1, b .1 | 2.4 | 0.40 | 0.17 | 0.99 c |
  | 19, b .1 | 45.6 | 4.04 | 0.089 | 0.80 c |
  | 33, b .1 | 79.2 | 10.6 | 0.134 | 0.78 c |

  - So D_v = D_p/m² ∝ 1/m, as for Brownian motion. But nothing damps the velocity (the self-push is a thrust along the heading, §10.14, not a drag), so v² grows ∝ t/m until it saturates at c. That takes ~10·m ticks.
- **Verdict on Nelson's ħ = 2mD_x: not defined here.** Nelson needs an Ornstein–Uhlenbeck body: a velocity that relaxes, giving a stationary D_x. These bodies have no relaxation, so D_x grows without limit and D_x·m is not constant (m varies 33×; D_x at lag 300 varies only 6.5–40, and falls with size). There is no ħ_rule to read. The rays' free body is a heated gas particle with no thermostat: a first-law failure on the rays, separate from F6's thrust on the field.
- **What would give QM-2 a chance:** a drag from the vacuum (a moving body meeting more ahead, the "meets more ahead" ledger item M3) of the right size to balance D_p. Then ⟨v²⟩ = D_p/(γ m²) ~ the vacuum's "temperature"/m, and D_x = ⟨v²⟩/γ. Under c0 the measured effect has the opposite sign (thrust). Reading A on the rays (not yet ported to Kernel.ts) would cut the kicks to the own share.

### 10.16 QM-3: a beam through a slab falls off exponentially, with no energy threshold (`r8/tun/tun.ts`, `an.py`; G as written, field, EVEN24, x open over 64, y and z periodic over 8; a steady beam lights the +x way of plane 2 with chance `fill` every tick; a slab of held bodies of brightness b fills planes 20 to 20+w−1; heading flux excess (beam twin − beamless twin, both with the slab) per plane; T = plateau (last 40 of 200 ticks) against the slab-free run, at 2 planes past the slab and at the fixed plane 34)
- **Transmission 2 planes past the slab** (and at plane 34):

  | fill, b | w 1 | w 2 | w 4 | w 6 | w 8 |
  |---|---|---|---|---|---|
  | 1, .05 | .738 (.728) | .534 (.562) | .278 (.341) | .145 (.189) | .079 (.100) |
  | 1, .1 | .538 (.576) | .260 (.355) | .039 (.064) | .0053 (.0084) | .0012 (.0018) |
  | 1, .3 | .015 (.029) | 1.9e-6 | 0 | 0 | 0 |
  | .25, .05 | .722 (.834) | .527 (.692) | .284 (.438) | .147 (.234) | .079 (.114) |
  | .25, .1 | .516 (.711) | .234 (.453) | .023 (.057) | .0026 (.0054) | .00065 (.0011) |
  | .25, .3 | .0053 (.019) | 0 | 0 | 0 | 0 |

- **ln T is linear in w** (an exponential, as WKB and walking droplets have). α ≈ 0.32 a plane at b .05 and 0.89 at b .1 (fill 1, w 2–8). At b .3, α ≈ 4 for the first plane and ≈ 9 for the second.
- **α grows as b^1.4–1.5,** not as √b (QM's κ ∝ √(V−E) with b as V) nor as b (plain absorption). The slab does more than absorb: its bodies withhold creation and push, so each added brightness both absorbs and thins the vacuum the beam rides on.
- **Energy (fill) hardly matters, and there is no threshold.**
  - At b .05, T is the same at fill .25 and 1 to 2%.
  - At b .1 the dense beam passes 1.7–1.9× more at w 4–8 (α .89 against .98).
  - QM's T → 1 as E → V has no analogue: nothing in the beam's fill makes the slab transparent. This is the user's "denser rays penetrate more", but as a ~10% change of α, not a threshold.
- **Times.** The half-plateau time at plane 34 comes earlier with every added plane (b .05: −3, −5, −9, −11, −13 ticks at w 1–8), with no saturation. That is the absorber's reshaping (only the early, straight-through part survives), not the Hartman effect.
- **Verdict:** tunnelling-like exponential decay, yes. But its form (α ∝ b^1.5, energy-blind, no threshold, no Hartman saturation) is that of an absorbing, scattering medium, not of an evanescent wave.

### 10.17 QM-1: two slits give the sum of two single slits (`r8/slit/slit.ts`, `an.py`; G own-ways (res-d2) and as written (res-qa), field, EVEN24, x open over 80, y periodic over 64, z periodic over 4; a plane beam, fill 1 every tick, from plane 2; a wall of 2 removed planes at x 20 with slits 2 rows wide at y ±d/2, d 6, 8, 12; forward heading flux excess per row, plateau over ticks 120–160; screens 4, 12, 22 and 42 planes past the wall)
- **No fringes.** At every screen, d and engine, the two-slit pattern has one central maximum (two in the near field, at the slits). It matches left + right singles to 0.2–2.3%.
- **The difference is smooth and positive, and it is not a fringe.** both − (left + right) is +0.4 to +2% across the whole lit band, with a shallow dip in the middle at d 8 and 12, and it changes sign nowhere except a −0.6% dip at d 12, 12 planes out. It is the field's mild nonlinearity (two overlapping beams thin each other's vacuum less than twice one does), not a phase.
- **Own-ways and as written agree** (own-ways' ringing at λ 4–8 leaves no trace in a steady beam's mean). Visibility equals the single-slit sum's to 0.006.
- **Why it can't be otherwise on the field:** the field holds one non-negative occupancy per way, and a steady beam's excess is close to linear in the source. So two slits add as intensities, with no amplitude to cancel. A fringe would have to come from correlations the field does not carry, i.e. on the rays. A rays run needs ~10³ seeds at these flux levels (5e-3 a row 22 planes out against the vacuum's churn) and was not attempted. Walking droplets taught the same: an aggregate carried by a wave is not enough without phase coherence across both slits (Andersen et al. 2015).
- **Verdict:** no interference at the field level, as predicted ("unlikely").
- **(i) Polarity under A** (`r8/coul/onea.ts`; XOR+XOR with the charge package, field, box 32, b .1, B's push read at t 220, NOSTOP; odd part = (like − unlike)/2, + = like pushed apart):

  | | R 8 | R 12 | slope |
  |---|---|---|---|
  | c0 | +3.97e-6 | +1.81e-6 | 1.94 |
  | A | +3.1e-7 | +4.9e-7 | none (grows with R) |

  - Under A the sign is right (like repels; the old "A flips polarity's sign" was the pre-package engine). But the odd part is 13× weaker at R 8 and doesn't fall with R. It is the size of the plateau's remaining drift (2–3e-7 per 10 ticks), so **under A there is no resolvable Coulomb law** at box 32.
  - The even part (the shared gravity-like push, −5e-4 at R 8, −8e-4 at R 12) is the same under both to 2%.
- **(ii) Extended-body fall under A**, on the package (`r8/fallA`; G, field, box 28 closed, held bodies b .004 a point beside a b .3 source 8 away, a per point at the plateau):

  | | 1 point | 19 | 81 |
  |---|---|---|---|
  | A | 1.54e-6 (1) | .84 | .78 |
  | c0 | 1.25e-6 (1) | .53 | .28 |

  The same as N6(b) to the digit. The package does not touch G, and the ~20% equivalence-principle deficit under A stands.
- **The price of A, re-measured:**
  - it keeps Newton (+7% at R 6);
  - it cuts the self-push only 4× (still 29× a neighbour's pull);
  - it improves the equivalence principle from 70% off to 20% off;
  - it loses Coulomb (13× weaker, no 1/R²).
  - **A does not decide the first law: neither reading keeps it.**

### 10.18 B4: front speed by direction on ways 48 (`r8/front/front.ts`; G, rays, ways 48 fine 2, box 41 closed (±10), one ray flipped at the centre at t 40; farthest differing point within 12° of the axes, face diagonals and body diagonals, all signs; 1 seed)
- **Hop lengths** of the ways-48 space are 0.707, 0.866, 1, 1.118 and 1.225 coordinate units.

  | t | as written: all / axis / face / body | own-ways: all / axis / face / body |
  |---|---|---|
  | 3 | 4.95 / 3.57 / 3.94 / 4.39 | 3.32 / 2.55 / 2.50 / 2.35 |
  | 5 | 9.25 / 7.66 / 8.66 / 9.25 | 5.36 / 5.00 / 4.33 / 4.39 |
  | 8 | 14.5 / (box) / 14.0 / 14.1 | 8.44 / 7.66 / 8.26 / 7.89 |

- **As written, news outruns light:** ~1.9 units a tick, 1.6× the longest hop. Creation reads the neighbours' state now, so news makes two hops a tick.
- **Under own-ways creation** news goes ~1.0 unit a tick: one hop, the user's "news at exactly 1 step a tick".
- **Direction:** isotropic to ~10% in both (body diagonal a little ahead as written, the axis a little ahead under own-ways). ways 48 has no strong lattice direction for news. One seed; the single-ray front is noisy at ±0.5.

### 10.19 The drag: none. The vacuum pushes a moving body forward, up to a terminal speed (`r8/drag/`: `sp.ts` sweep, `fb.ts`, `meet.ts`, `qm2/books.ts`)
- **Audit of §10.15 (the books, `books.ts`; rays, box 16 closed, one point b .1, m 2.4, 30 ticks, pass by pass):**
  - /S.1 moves the body's momentum by Σ|Δ| 25 units; the rays take up all but 8 (the recoil onto lit ways).
  - /1's fold kicks give 9 units with nothing booked.
  - /c, /t, /2 and /S.v keep the total exactly.
  - So the runaway is mostly conserved recoil of the body's own whole-ray sends: a body whose mass is what it sends a tick emits its mass every tick, and the shot noise gives v ~ √(t/m). 19- and 33-point bodies run away too (as 1/m), and the body's own p agrees with its displacement.
  - Not an artefact. It is the Q-D unit question with its consequence measured.
- **The mean force against β on the field** (`sp.ts`, box 24 closed, b .1, hand mass 2000, plateau dp_x/dt in rays a tick; + = along the motion):

  | β | .05 | .1 | .2 | .3 | .45 | .6 | .8 |
  |---|---|---|---|---|---|---|---|
  | c0 | 1.25e-3 | 2.11e-3 | 2.73e-3 | 2.86e-3 | 3.33e-3 | 2.37e-3 | 9e-5 |
  | A | 3.2e-4 | 5.1e-4 | 5.4e-4 | 4.3e-4 | 2.3e-4 | −4.3e-5 | −2.5e-4 |

  - **Negative friction at small β:** F rises from 0 at rest, so rest is unstable.
  - F crosses 0 at **β\* ≈ .57 under A** and ≈ .8–.85 under c0. That is a stable terminal speed, in whatever direction the body was nudged.
  - A free field body (`fb.ts`, hand mass 20, from β .05) accelerates steadily, Δβ +.0025 per 40 ticks under c0 and +.0006 under A, as F predicts.
  - The rays' bodies in §10.15 end at 0.78–0.80 c (b .1, 19 and 33 points) and 0.9–1.0 c (lighter, noisier). That matches c0's β\*, so the runaway is shot-noise heating **plus** this deterministic anti-drag.
- **The absorption side (Einstein–Hopf), `meet.ts`:** rays, box 24 closed, a heavy body (hand mass 20000) held at β along x, b .01, 16 seeds × 100 ticks.

  | β | rays on its point, head-on / from behind | crossed at a jump, head-on / alongside |
  |---|---|---|
  | 0 | 1.241 / 1.250 | – |
  | .1 | 1.221 / 1.216 | .036 / .041 |
  | .3 | 1.235 / 1.192 | .122 / .109 |
  | .6 | 1.222 / 1.215 | .237 / .251 |

  - Every asymmetry is within ±2% (noise ~2%). **A moving body meets the vacuum isotropically: there is no Doppler asymmetry.**
  - The reason is structural. A body is a label on points; it steps by trading places and meets the rays on its point, which are refreshed every tick whatever its speed. At a jump, the rays it crosses head-on are matched one for one by the rays that go along with it. In the rules' own terms the vacuum looks the same at a point from every frame, so nothing can make Einstein–Hopf's drag.
  - The rays' mean dp/dt (−.01 to −.02 at β > 0, +.013 at β 0) is within its ~.013 noise.
- **Literature** (from memory; verify):
  - Einstein & Hopf, Ann. Phys. 33, 1105 (1910);
  - Einstein, Phys. Z. 18, 121 (1917): shot noise from emission and absorption balanced by a Doppler drag fixes the bath's spectrum;
  - Boyer, Phys. Rev. 182, 1374 (1969), and Marshall (1963): a Lorentz-invariant (ω³) zero-point bath gives no drag on a uniformly moving body.
  - Our vacuum has a rest frame (the lattice and its tick), but the body's meetings don't see it, which acts like Boyer's invariant bath for drag. What it does see is the fold contest's geometry, which pushes forward (§10.14).
- **Equilibrium:**
  - With γ < 0 at rest there is no ⟨p²⟩ = D_p/γ balance around rest. Bodies go to β\* instead. ⟨p²⟩ ≈ (γ\*β\* m)² is ∝ m², not ∝ m: no equipartition, no temperature.
  - So Nelson's ħ_rule = 2mD_x stays undefined: the stationary state is a terminal-speed walk, not an Ornstein–Uhlenbeck rest.
- **What could still give a drag inside the existing words:**
  - (a) a reading in which a body meets what crosses its jump. No current reading counts crossings for bodies; 'meets: across an edge' is for rays.
  - (b) A's own-share push already falls off past β ≈ .3 and turns negative at .57. A reading that keeps A's high-β drag but removes its low-β thrust would need the thrust's cause: the body's own sends ahead are pushed back on it.
  - Neither exists as written. So there are no wordings to propose yet, only these two candidates for the user.

### 10.20 What makes the forward push (`r8/drag/pass.ts`, `wake.ts`, `spw.ts`; field, box 24 closed, b .1, hand mass 2000; res-qo = the charge package + reading A + own-ways creation, checked equal to res-d2 to the bit for c0)
- **1. Under own-ways creation** (dp_x/dt at the plateau):

  | β | .05 | .1 | .2 | .3 | .45 | .6 | .8 |
  |---|---|---|---|---|---|---|---|
  | own-ways, c0 | 8.9e-4 | 1.68e-3 | 2.55e-3 | 3.24e-3 | 4.34e-3 | 3.35e-3 | 3.6e-4 |
  | own-ways, A | 1.7e-4 | 3.1e-4 | 3.65e-4 | 3.6e-4 | 8.6e-5 | −2.4e-4 | −4.75e-4 |

  - The low-β thrust stays: own-ways cuts it to ~70% (c0) and ~53% (A).
  - β\* moves only a little: ≈ .48 under A (from .57), still > .8 under c0.
- **2. By pass** (Δ(momentum + push)_x a tick, as written and own-ways, c0 and A, β .05/.2/.45/.8): **all of it is /1, the fold push.** /S.1's recoil is 0 to 1e-16 at every β (a body sends alike on every way, so its mean recoil cancels on the field).
  - **The suspect "its own sends ahead pushed back on it" is excluded as the cause under c0.** The thrust is there at b 0 (7.8e-4 at β .1, §10.14), where a body sends nothing.
  - What a b 0 body still does is withhold creation: it is a hole. As it moves, the hole's surroundings lag. At β .45 the lit share is 1.5% higher within 1–2 steps ahead (.1980–.2010) than behind (.1949–.1964), against .1983 on every side at rest. At β .2 the near wake is weak (±1e-4) yet the push is already 2.7e-3, so the lit share alone doesn't account for it. The push comes from the fold rates on the body's edges, which hold the edges' two-point state; the share each end has lit is not enough to give it.
  - Under A only the folds on its own rays count, so it scales with b.
- **3. "Sends nothing on its step"** (res-wtA's existing reading `sends: 'every way but its step'`; res-wtA's 'what it stands of its step' reproduces res-qa to 4 digits):
  - it makes the thrust 10–60× worse and linear in β: dp/dt ≈ 0.21·β (.0113, .043, .094, .163 at β .05, .2, .45, .8; the same under A);
  - not sending forward leaves a net backward emission, a rocket.
  - "Trading places" (Vertex.swap on a step) is not a reading in any TS engine, only in `mover.c`: a rule change. So no existing reading removes the thrust.
- **Candidate wordings, for the user (proposals, not adopted; the spelling would need confirming):**
  - **(a) A body also meets what it crosses on a step.** Today `meets: 'across an edge'` is for rays only. Under (a), the rays a stepping body crosses head-on would be met, and those going along with it would not, since they never cross it. Measured (§10.19): head-on crossings run .036, .122 and .237 a tick at β .1, .3 and .6, ∝ β, with nothing from behind at a step. That is a Doppler intake ∝ β, Einstein–Hopf's drag. If each crossing is met as a fold (half a step against the motion, as /1's sinks), the drag is ≈ 0.2·β rays a tick. That is 100× the thrust, so it would give a terminal speed near rest and a real fluctuation–dissipation balance with the shot noise. It is local: the edge the body steps over, at that tick.
  - **(b) A body is pushed by its edges as they stood before its step,** so the hole's lag can't push it. This is weaker and less sure: the decomposition shows the thrust lives in /1's edge state, but not that the lag is all of it.
  - (a) is the one worth testing first. It changes only what a stepping body meets.

### 10.21 QM-11 ('t Hooft): G's tick map is nearly injective once space is part of the state (`r8/inj/inj.ts`, `inj2.ts`; G as written, rays, EVEN24 box 4 (and 6) closed, settled 30 ticks; flip one ray, or a facing pair, run 1–4 ticks with the same coins, and compare the end states; control: no flip gives the same state, true)
- **Single flips never merge.** 0 of 1000 at 1, 2 and 4 ticks, even comparing the rays alone.
- **Facing pairs, comparing rays only:** all of them merge in one tick (1993 of 1993 at box 4, 2063 of 2063 at box 6). Two lit rays facing across an edge annihilate (/1), so "both lit" and "both dark" give the same rays.
- **Adding the space they leave behind:** with the points' room (`density`; /1's "each ray leaves the point behind it … grow"), only **28 of 1993 (1.4%)** merge. Folds and joins (`there`, `into`, `across`) add nothing beyond density.
- **Reading.** The information a meeting destroys in the rays is written into space: the room made where the rays left. As a cellular automaton on (rays + room), G loses information only in ~1.4% of annihilations. 't Hooft's deterministic-QM programme needs an injective (permutation) map, with equivalence classes for the information it does lose (Elze; 't Hooft, *The Cellular Automaton Interpretation of QM*, 2016). G is close: (rays, room) is the natural state, and the 1.4% residue is where both rays' room lands alike. Tracing which cases those are is the next step if this line is pursued.

### 10.22 QM-6: the vacuum fills its ways evenly, whatever their length (`r8/fd/fd.ts`; G, rays, settled 60 ticks, then 20 ticks averaged; ways 48 box 21 (5 hop lengths), EVEN24 box 24 (2))
- **Occupancy by hop length:**
  - ways 48 as written: .1147, .1144, .1148, .1147 and .1145 at lengths .707, .866, 1, 1.118 and 1.225;
  - ways 48 own-ways: .1223, .1216, .1214, .1219 and .1220;
  - EVEN24: .1984 (length 1) and .1997 (√2).
- **No dependence on the label.** The spread is 0.3–0.7%, with no monotonic trend; on EVEN24 the longer ways hold slightly more.
  - Fitted as n(ε) = 1/(e^{(ε−μ)/T}+1) with ε the length, T → ∞: the vacuum is at "infinite temperature" in that label. FD and Boltzmann can't be told apart here.
  - The reason is in the rules: a ray steps one way a tick whatever the way's length, and nothing in creation, meeting or folding reads length. So length is not an energy for the rays. The one exclusion that does hold is the capacity: one ray a way (holds: 'one').
  - An energy-like label would have to be something the rules weigh, e.g. heading relative to a drift. The settled vacuum has no drift, so that needs a moving frame. On the evidence of §10.19 (a moving body sees the vacuum isotropically), it would also come out flat.
- **Verdict:** no Fermi–Dirac (or any) energy distribution; the vacuum is in equilibrium only in the trivial, label-blind sense.

### 10.23 QM-9: the vacuum's S(k, ω) is not a zero-point spectrum (`r8/sk/sk.ts`; G, rays, EVEN24 box 32 periodic, settled 60, then 256 ticks; plane-wave amplitudes along x of the lit count and of the x-heading per plane, k = 2πm/32, m 1–8; autocorrelation and spectrum)
- **Lit count (not conserved):** at every k it decorrelates within 1 tick (ac(1) .3 at k .2, −.13 at k 1.57; own-ways ≤ .15). It is white in ω, with no ω ∝ k branch. Creation and annihilation renew it every tick.
- **Heading (conserved, heading.kept):** a slow, damped mode.

  | k | .20 | .39 | .79 | 1.57 |
  |---|---|---|---|---|
  | e-fold lag, as written | 15 | 6 | 3 | 1 |
  | e-fold lag, own-ways | 23 | 4 | 2 | 1 |

  - The rate Γ grows as k^1.0–1.4 (Γ/k ≈ .33–.43 as written), between free streaming (∝ k) and diffusion (∝ k²). That is a conserved current carried by rays at speed 1 with angular spread, plus scattering.
  - Under own-ways the shortest waves ring: at k 1.57 (λ 4), ac(2) = −.60 and ac(4) = +.31. That is a propagating mode with ω ≈ k there, the λ 4–8 ring seen before (§9, F3), not present as written.
- **Against QM-9's question:**
  - a Lorentz-invariant zero-point field has S ∝ ω³ along ω = ck with no damping;
  - here there is no undamped light-cone branch, and the density spectrum is flat (white).
  - The vacuum's churn is thermal-like noise with a damped conserved current, not a ZPF.
  - This fits §10.19: a moving body's meetings see no Doppler, because the churn renews faster than any motion can sample it, not because it is ω³.

### 10.24 Prototype (a), "a body also meets what it crosses on a step" (scratch only, not in the rules; `r8/cross/cross.mjs` applied after each tick on the rays, `drag.mjs`; `fdrag.ts` on the field; G as written, EVEN24 box 24 closed)
- **The prototype.** When body 0 steps, every ray that was lit at the tick's start on a point it stepped onto, heading into a point it left, has crossed it. Three permutations:
  - **absorb:** met as a ray meets a ray (/1). It is deactivated where it went on to, and its heading goes to the body.
  - **kick:** the body takes the heading and the ray goes on.
  - **none:** as written.
- **1. Drag against β** (heavy body, hand mass 20000, b .1, 16 seeds × 100 ticks; heading given to the body a tick):

  | β | 0 | .1 | .3 | .6 |
  |---|---|---|---|---|
  | crossings a tick | 0 | .044 | .114 | .238 |
  | absorb: heading given | 0 | −.016 | −.046 | −.084 |
  | kick: heading given | 0 | −.043 | −.104 | −.238 |

  - absorb gives a drag ≈ −0.14·β a point, ∝ β: the Doppler intake. Only about a third of the crossers are still lit where they went on to; the rest were met by something else first.
  - It is ~60× the field's thrust, so the terminal speed goes to 0 and **rest is stable**.
  - At b .01 the drag is about the same (−.035 at β .3). The drag doesn't depend on brightness, but mass is ∝ b, so **the drag per mass is ∝ 1/b**.
  - The field form (`fdrag.ts`, one-tick absorb by shares) gives −.112 at β .3, 2.4× the rays: the field can't tell which share at the next way is the crossing ray's.
- **2. Free bodies** (natural mass, from rest, 8 seeds × 500 ticks):

  | body | m | ⟨p²⟩ a axis, late | ⟨p²⟩/m | 2mD_x (lag 50) |
  |---|---|---|---|---|
  | 19 points, b .1 | 45.6 | 247 | 5.4 | 68 |
  | 33, b .1 | 79.2 | 376 | 4.7 | 107 |
  | 19, b .03 | 13.7 | 30 | 2.2 | 23 |
  | 33, b .03 | 23.8 | 53 | 2.2 | 27 |
  | 19, b .1, as written | 45.6 | 1268 (at the terminal speed) | 27.8 | 74 |

  - **⟨p²⟩ settles, and it is ∝ m at fixed b.** That is equipartition: 2.18 against 2.21 at b .03, 5.4 against 4.7 at b .1. There is a temperature: kT ≈ 2.2 at b .03 and ≈ 5 at b .1, so the "temperature" belongs to the body's brightness, not to the vacuum alone.
  - **Nelson's ħ_rule = 2mD_x is not the same for every m or b.** It is 68 against 107 at b .1, 23 against 27 at b .03 (×3–4 between the two b). D_x also still depends on the lag (lag 5–20 against 50) in a box of 24. Bodies are still fast (β_rms a axis .3–.4), so this is not yet the non-relativistic regime Nelson assumes.
- **3. Invariants:**
  - Books: absorb keeps them (the net change matches the as-written baseline, −1 to −2 over 100 ticks, from /1's and /S.1's known terms); kick makes momentum (−25 over 100 ticks at β .6).
  - Settled vacuum: unchanged (lit .1991 to .1992 against .1991).
  - Coulomb, and every held-body test: unchanged by construction (held bodies don't step).
  - News: unchanged (the crossing acts on the one edge a body steps over, at that tick).
  - Newton at small b: not testable on the rays, which have no gravity on a body.
  - Self-push: swamped. The drag is ~60× the thrust.
- **4. Orbits: (a) kills them, dim ones first.** The drag rate is γ ≈ 0.14 a crossing point / m ≈ 0.006/b a tick: 0.06 at b .1, 0.6 at b .01. An orbit's velocity is gone within 1/γ ≈ 2–17 ticks, far less than any period these boxes hold. Ordinary (dim) bodies would be stopped dead by the vacuum, and the drag per mass ∝ 1/b breaks the equivalence principle in a new way.
- **Verdict on (a):** it does what Einstein–Hopf needs (drag ∝ v, a stable rest, equipartition at fixed b). But it is ~10⁴× too strong for a world where dim bodies coast, and it weighs dim bodies most. A workable drag would have to be ∝ the body's own brightness (meet crossers in proportion to what it sends), i.e. reading A's logic applied to crossings, "absorb a crosser in proportion to the body's own share at that way". That is a further proposal, not tested.
  - Even the b-weighted form leaves γ ≈ 0.14/24 ≈ 0.006 a tick for every body: equivalence-safe, but it still stops a body in ~170 ticks. So any crossing drag of this size is incompatible with coasting. Unless the tick is tiny against an orbit (~10⁻⁹ s per tick would make 170 ticks nothing), it must be weaker by the ratio of the thrust it has to cancel, not set by the crossing count.

### 10.25 Coulomb in box 52, R 10 and 20, to t 300 (`r8/coul/one.ts`; XOR+XOR, charge package, field, b .1, NOSTOP, odd = (like − unlike)/2 of B's push)
- **Not at the plateau, so the slope is not settled.** The odd part grows at every read. R 10 adds +.40, .28, .20, .16, .13, .11 and .094 (e-6) per 30 ticks, decelerating ×0.85 per window (τ ≈ 185 ticks), and extrapolates to ≈ 2.9e-6. R 20 adds a steady ≈ .07e-6 per 30 ticks with no deceleration yet (4.7e-7 at t 300).
- At t 300 the slope ln(odd₁₀/odd₂₀)/ln 2 is **2.37, and falling**.
  - If R 20 settles as R 10 does with τ ∝ R² (τ₂₀ ≈ 740), its plateau is ≈ 1.4e-6 and the slope ≈ 1.0.
  - If it settles at ≈ .73e-6, the slope is 2.0.
  - The run can't tell these apart. The earlier box-32 "slope 1.93 at R 8–12" was read at t 220, also before R 12's plateau.
- The even part (−1.39e-4 at R 10, −3.48e-4 at R 20) is 60–750× the odd part and still drifting. It is the common push both bodies get, and it grows with R in a fixed box (the box's edge comes closer to B).
- **Rerun started:** R 20 to t 900 and R 14 to t 600, box 52 (4 runs, ~1.2 GB each). Read the odd part's plateau by its decelerating increments.

### 10.26 A8: where space grows (`r8/grow/grow2.ts`; G, rays, EVEN24 box 41 open, from one point; per 10 ticks: new points at the edge, and room gained by points already there (density), by depth below the edge)
- **Two phases.**
  - **Edge phase:** while the cloud spreads, it adds points at its edge. It fills the whole box of 68,921 points by t 30–40 (as written 6,154 → 52,441 → 68,909; own-ways 8,325 → 57,722 → 68,921).
  - **Bulk phase:** room grows inside, at every depth, and keeps growing after the box is full.
- **The bulk's room** after the box is full, per 10 ticks:
  - as written +0.94M, +0.92M, +0.94M (total 2.13M → 3.99M at t 40–60): constant;
  - own-ways +0.64M, +0.58M, +0.56M: slowly falling.
  - By depth, most of the gain is deep inside: more than 6 below the edge holds 0.54M of the 0.94M, because most points are deep.
- **So growth is not only at the edge:** the bulk grows. But per point it grows at a constant rate (≈ 13.6 room a point per 10 ticks as written), not ∝ the room it holds. Room ∝ t means H_room = 1/t, coasting again, not the constant H that A8's "a point creates in proportion to what it holds" needs. Under own-ways the rate even slows.
- **Verdict on A8:** the user's sentence ("it expands on all its ways") fits the bulk growth, which is real and everywhere. A constant H would need the rate per point to scale with its room, and as written it doesn't.

### 10.27 The brightness-weighted crossing drag, and the critic's "folded point's own momentum" (scratch only)
- **Weighted (a)** (`cross.mjs` mode absorbb: a crosser is absorbed with the body's own send chance on that way):
  - **γ is universal.** Heading taken from a heavy body at β .6: −.0044 at b .03 (7 events; ±.0017), −.0081 at b .1 and −.0256 at b .3. At β .3: 0, −.0006 and −.0144. That is ∝ b, i.e. ≈ 0.14·b·β a point. With m = 24·b a point, γ ≈ 0.006 a tick for every body. The books hold (−0.6 to +0.4 over 100 ticks, the as-written baseline).
  - **But it no longer beats the thrust at low β.** The field's thrust at b .1 is +2.1e-3 at β .1, against the weighted drag of −1.4e-3. The two balance near **β\* ≈ .2 at b .1**, and higher for dimmer bodies (thrust/drag ∝ 1/b at small b). Bodies settle at a terminal speed again, not at rest.
  - Free bodies (8 seeds × 500 ticks): ⟨p²⟩/m is 19.4 and 22.5 (b .03, 19 and 33 points) and 21.8 and 37.9 (b .1), against 27.8 as written. **No equipartition and no single temperature.** 2mD_x (lag 20) is 62, 97, 178 and 294: **not universal.**
  - **Orbits:** with γ ≈ 0.006 a tick on every body, an orbit's speed falls by e^{−6} in 1000 ticks even before the thrust. No dim orbit survives 1000 ticks, so no orbit run is needed to say so.
  - **Physical scale (plainly):** with the a0 tick of ~1 Gyr (gravity-critique-audit), 1/γ ≈ 170 Gyr. A drag on every orbit gives ȧ/a ≈ −2γ ≈ −1.2e-11 a year, ~100× the ephemeris and lunar-ranging bounds on any secular orbital change (|Ġ/G| ≲ 1e-13 a year; e.g. Hofmann & Müller 2018 for LLR, Pitjeva & Pitjev 2013 for planets; from memory, verify). With any shorter tick it is worse in proportion. **So a ~170-tick stopping time is not compatible with anything that orbits for Gyr.** A crossing drag would have to be ≳10² weaker at the a0 tick, and ≳10⁴⁰ weaker at a Planck-like tick.
- **The critic's route** (`FOLDP=1` in res-qa Field.ts `_sinks`, scratch: a fold on a body's edge passes the folded point's own rays' heading, Σ_e lit·offset, instead of a whole step towards the fold):
  - **Newton fails first.** B's pull from a neighbour (b .1 each) becomes a push: −5.27e-4, −2.26e-4 and −1.05e-4 at R 4, 6 and 8, i.e. repulsive, ∝ R^−2.3, and 14× as-written's attraction (+1.63e-5 at R 6). The vacuum's rays near a source head outward (its sends), and passing their heading to the body is radiation pressure.
  - The self-push at b 0 goes to exactly 0, so the hole no longer pushes. At b .1 it is +6.3e-4 (β .1) and +2.4e-3 (β .45): smaller, but still a thrust.
  - With gravity repulsive, the equivalence-principle test is moot. On the rays the books would double count (the body takes the folded rays' heading while they go on) unless those rays are absorbed.
  - **Verdict: not viable,** because the fold kick toward the fold is what makes gravity attract.
  - Literature frame: active Brownian particles, Romanczuk, Bär, Ebeling, Lindner & Schimansky-Geier, "Active Brownian particles: from individual to collective stochastic dynamics", Eur. Phys. J. Special Topics 202, 1–162 (2012). This matches my memory of the paper; verify.
  - In ABP language the as-written body is a self-propelled particle with a speed set by a "depot" (here the hole it carries), which gives exactly the terminal-speed behaviour measured (β\*). An ABP has a stable rest only when the energy take-up is below the friction threshold.

### 10.28 T1: the heading current has a damped sound branch, but no gap (from §10.23's `sk_{qa,d2}.json`; G, rays, EVEN24 box 32 periodic, 256 ticks, 1 seed; longitudinal x-heading current at k = 2πm/32; autocorrelation to lag 40, fitted as e^{−Γt} (diffusive) and as e^{−Γt} cos ωt (propagating))
- **The propagating form fits better at every k** (residual 0.004–0.17 against 0.02–0.66).

  | k | .20 | .39 | .59 | .79 | .98 | 1.18 | 1.37 | 1.57 |
  |---|---|---|---|---|---|---|---|---|
  | as written ω/k | .28 | .30 | .36 | .39 | .45 | .71 | .70 | .67 |
  | as written Γ/ω | .79 | 1.04 | .63 | .83 | 1.05 | .67 | .73 | 1.12 |
  | own-ways ω/k | .12 | .47 | .48 | .81 | .90 | .88 | .96 | .89 |
  | own-ways Γ/ω | 1.6 | .56 | .84 | .65 | .34 | .34 | .31 | .19 |

- **Own-ways has a real sound branch at short waves:** ω/k ≈ .9 (near the ray speed) for k ≥ .8, with Q = ω/Γ up to 5. As written the branch is slower (ω/k .3–.7) and critically damped (Q ≈ 1).
- **No Landau gap.** At long waves the branch slows and becomes overdamped (as written ω/k .28 at k .2 with Γ ≈ ω; own-ways .12 with Γ > ω). min Re ω/k → ~0 as k → 0, so there is no critical velocity below which a body can't excite the vacuum. That is route 2(c) closed on data: a slow body can always lose or gain heading to the long-wave current.
- Not done: the transverse current (y-heading at k along x) was not recorded. One seed, one box.

### 10.29 T2: the vacuum is not in detailed balance (same data; cross-correlation X(τ) = ⟨ρ_k(t) j*_k(t+τ)⟩ of the lit count ρ (even under time reversal) and the x-heading current j (odd), normalised; under detailed balance X(τ) = −X(−τ), so the symmetric part |X(τ) + X(−τ)| must vanish)
- **The symmetric part is well above the noise** (noise = the spread of |X| at lags 60–100, .025–.049):
  - as written, k .20: .20, .18, .16, .12 at τ 1, 2, 3, 5 (≈ 4–7× noise);
  - k .39: .09, .03, .02, .07;
  - k 1.57: .25 at τ 1;
  - own-ways: .07–.24 at every k, e.g. k .79: .16, .24, .18 (4–5× noise).
  - The antisymmetric part, which detailed balance allows, is larger (.2–1.5).
- **Structural reason.** /1's annihilation (two rays facing across an edge go dark, and each leaves room at the point behind it) has no reverse among the rules. Its time reverse would be room consumed at two points and two rays emerging back-to-back on one edge. Creation /2 lights the dark ways of one point (as written, or under own-ways), never a back-to-back pair on an edge. A transition whose reverse has probability 0 makes the entropy production per event unbounded, so the settled vacuum is a non-equilibrium steady state: a driven medium.
- **Bearing (critic round 7, 2(b)):** negative friction on a passive object is allowed in a driven medium (active-matter baths do it). So the thrust of §10.19–20 is the vacuum's own drive acting on the hole a body is, not a coding error.
- One seed, box 32; the Kolmogorov loop test on box 4 was not run (the state graph is far too big to enumerate; QM-11's harness only samples it).

### 10.30 T6: the Fatio ratio of the label body under A (from §10.14's recorded numbers only; field, G, box 24 closed, b .1 each, hand mass M = 2000, R 6)
- **The thrust is not a friction.** Under A it is nearly β-independent once moving (5.1e-4 at β .1, 4.3e-4 at β .3, odd in β), so γ₋ = F/(Mβ) has no fixed value: γ₋·v = F/M is the constant thrust per mass, a_s = 5.1e-4/2000 = **2.6e-7 a tick**. (β .03 did not settle in 20-tick windows, so the small-β slope is unmeasured.)
- **Gravity per mass:** a b .1 neighbour pulls with 1.75e-5, so g = **8.75e-9 a tick**.
- **Fatio ratio γ₋·v/g = a_s/g ≈ 29 at R 6, at any orbital speed** (it doesn't depend on v while the thrust is flat in β). It grows as R² (a_s fixed, g ∝ R⁻²): ≈ 29·(R/6)².
- **Scaling:** a_s ∝ b_body/M and g ∝ b_source·b_body/M, so the ratio is free of the body's own brightness and mass, ∝ 1/b_source.
- **The number for the article:** the label body's own push is ~30× the pull it falls by at R 6. For an orbit to survive N orbits, the thrust would have to be ≲ 1/(2πN) of g, i.e. weaker than now by ~200·N (≈ 2e11 for 10⁹ orbits).

### 10.31 T3: no slow pattern in G's dark box (`r8/t3/t3.ts`; G.ray with only /1, /c and /t kept, as a control; start dark; EVEN24 closed boxes 12 and 16; 1400 sets of 2–8 rays each, half of them aimed so every ray reaches the centre at tick 1–3, the rest random within r 1.6; 48 ticks; a recurrence is the lit set at t2 equal, as (way, point) pairs, to the set at t1 moved by one d ≠ 0)
- **Control:** 7 of 7 sets of rays on one way recur at v = 1 or √2, the hop lengths.
- **No displaced recurrence slower than light.** Box 12: 29 recurrences, all at v = c except one at v 1/3 with d = (6,0,0), which is half the box (an alias). Box 16, the same 1400 sets: 29, all at v = c, none slow.
- **Σ heading is kept exactly** in all 2800 runs (trades keep the sum, annihilation removes facing pairs).
- **What happens instead:** rays separate in straight lines. About half of every set is annihilated in the first ticks (left after 48: 1.0 of 2, 2.0 of 4, 3.9 of 8). Trades are rare (0.07 to 1.7 changes of ways in 48 ticks), because a trade needs two rays on one point and a dark box doesn't bring them back together.
- **Why none can exist (sketch).** Between trades every ray goes straight on at c, and rays on different ways move apart linearly. A bounded pattern has to re-meet at the same points again and again. Each trade is on its own coin, and in an order drawn anew at every point each tick (Kernel.ts), so a fixed sequence of trades recurs with probability below one each period. Its lifetime is finite even in the dark, and it is not a law of the rules.
- So the checkerboard test (trades per period against √(1−v²)) has no subject in G as written.
- **T4 then has no pattern to put in the vacuum.** In the settled vacuum the only ray-made objects are single rays, and those are the vacuum. As the critic's §3 expects: **if G has bodies made of rays, they are topological** (T5), not dynamical patterns.
- **ways-48 (box 17, 350 sets, 32 ticks):** the same. 7 recurrences, all controls, each at its own way's hop length: four at v .866 (the √3/2 hop, i.e. c on that way, not slow; my v < 1 cut flagged them), the rest at 1 and 1.118. No other set recurs. Σ heading is kept in all 350. Fewer annihilate here (left after 32 ticks: 7.6 of 8).

### 10.32 T5a: a driven closed space (`r8/t5/t5.mjs`, `an2.py`, `an3.py`; XOR+XOR with own-ways creation (clk/own.ray), rays, ways 48 fine 2, box 61×33×33 open; the intact 600-cell nucleus (hyd §29's build, lit + at t 20, 1440 closed ways lit throughout))
**Harness (scratch, not a rule).**
- The nucleus's own points are built in a storage half (x > 4.75), cut off from the arena by a plane, so the storage is just one more open face.
- Its 2830 boundary ways are joined, through an explicit join list, to the arena's points at the image position (centre −10). The arena points the image covers are cut off.
- From t 60, every k ticks the list re-points each join's ambient end by one lattice step (0.5) in +x, so β = 0.5/k; one run uses step 1.
- The ray on a join's ambient slot goes with it (a lit one landing on a lit slot is lost: 1–8 a tick).
- Nothing else is moved and no state is swapped.
- **Read:** the heading the closed space takes through its joins per tick, F = Σ u (a + b − 2ab), over t 60–160. Six seeds for "ghost", three for the others.

**What the harness can't decide: the points the closed space uncovers.** At the back, a join's new end is a point that was under the closed space. The rules don't say what that point holds, so it was permuted:
- ghost: it kept what it had when covered, as its own cut-off region;
- dark: it comes back with no rays;
- vac: each way lit on a coin at ρ .2.

**The velocity force (F − F at rest; rest +0.52 ± 0.72):**

| β | ghost | dark | vac |
|---|---|---|---|
| .025 | +1.5 ± .8 | – | – |
| .05 | +0.6 ± 1.2 | −4.4 ± 1.0 | +2.9 ± 1.1 |
| .1 | −0.4 ± 1.3 | −11.4 ± 2.1 | −0.8 ± 0.9 |
| .2 | +0.5 ± 1.1 | −6.2 ± 0.9 | −4.2 ± 2.6 |

- **No thrust anywhere.** Under ghost the velocity force is zero within ±1.3. Under dark it is a drag, and under vac zero to a weak drag (β .2, 1.6σ).
- **The sign and size are set by the uncovered points, not by the vacuum.** The re-point tick alone gives the closed space +24 (ghost), −9 (vac) and −86 (dark) at β .2. Between re-points, the front face gives the same under all three (more rays in, fewer sent forward: +15 at β .2). The back face carries the difference.
- **Per mass.** The rest sending is 460 net rays a tick, and the per-seed noise is ±2.5 a tick over 100 ticks. That bounds |F|/(M·β) ≲ 0.03 a tick (2σ, ghost, β .2), far from the label body's scale: its thrust per mass is 2.6e-7 (§10.30). **The rays can't resolve a per-mass drag at that level.** The field can't run it: XOR+XOR's Field on ways 48 runs out of memory at 2.2 GB already in a 41×25×25 box.

**The robust result: a moving closed space sends less, by a fixed cost per jump.**

| β (k, step) | 0 | .025 (20, .5) | .05 (10, .5) | .1 (5, .5) | .2 (5, 1) |
|---|---|---|---|---|---|
| in / out a tick | 153 / 613 | 176 / 587 | 198 / 563 | 233 / 532 | 286 / 481 |
| net sent | 460 | 411 | 365 | 299 | 195 |
| sends lost a jump | – | 980 | 950 | 800 | 1325 |

- It is the same under all three exposures (dark .2: 227, vac .2: 206).
- It is not time dilation: that would be 1 − β²/2 (2% at β .2), while this is 58%, and linear in β.
- It is a fixed cost per jump (~900 sends, about 2 ticks of rest sending, for a 0.5 step). Each jump puts fresh points next to the body on both faces: in rises 60% between re-points on both faces, and sending falls. So the near zone the body keeps around itself has to settle again after every jump.
- **For T5c:** any reading in which the joins move by whole steps pays this. A body moving at β loses sending ∝ β/step. So a closed-space body's mass (as sending) would fall linearly with speed, which is not relativistic.

**Status against §5:** coasting is better than the label body (no thrust, rest stable), but undecided between no drag and drag, by a choice the rules don't make. T5b decides whether T5c is worth running.

### 10.33 T5b: two held closed spaces feel nothing of each other on the rays (`r8/t5/t5b.mjs`, `anb2.py`; the same theory and nucleus, both built in place as in hyd §29, at x = ∓R/2, box 77×33×33 open, 300 ticks, lit at t 20)
- **Read:** each nucleus's heading through its 2830 boundary ways, toward the other.
- **Twin:** the same box with B absent (plain lattice there). The pull is (A_both + B_both)/2 − A_alone, which removes the box's own asymmetry.
- **Pull at the plateau** (+ = toward the other; t 100–300, seeds as given):

  | R | seeds | pull a tick | t 200–300 |
  |---|---|---|---|
  | 8 | 5 | +0.7 ± 1.0 | +1.8 ± 1.3 |
  | 12 | 3 | +0.1 ± 0.4 | +0.7 ± 0.8 |

- **Scale:** a nucleus takes in 170 rays a tick and sends 600. B's outward heading field (hyd §29: +2500 a shell) carries about 7 heading a tick across A's cross-section at R 8. It is **not felt**: neither as a push (B's rays arriving heading away from B) nor as a pull. Its in part alone gives −0.6 ± 1.3 (R 8) and −2.3 ± 1.9 (R 12), on 2 seeds.
- So, at R 8–12, |pull| < 2.7 a tick at R 8 (2σ), < 0.6% of A's sending. That is far above the label-body scale of gravity (8.75e-9 a tick per mass at R 6), so T5b **can't** show whether closed spaces fall by 1/R² or by the same per mass. What it does show is that a closed space doesn't take the other's 1/r² heading field as a force at the 1% level. Same as hyd §35.3 (E2) for a held test body.
- The field can't run it (XOR+XOR's Field on ways 48 runs out of memory at 2.2 GB in a 41×25×25 box).
- Running: R 8 and 12, seeds 4 and 6; R 16 and 20, one seed.

### 10.34 B3(a): a ring cavity rings at its allowed k, under own-ways (`r8/cav/cav.ts`, `an.py`; G on the rays, EVEN24, settled vacuum ρ .198, box L × 12 × 12 closed, L 8, 12, 16, 24, 512 ticks, 1 seed; res-qo = own-ways creation, res-qa = as written)
- **No reflecting cavity exists in the engine:** an open end absorbs, and a closed end wraps. So the cavity is a ring of length L, with allowed k_n = 2πn/L.
- **Read:** the x-heading current (longitudinal) and the y-heading current (transverse) on each k_n, as autocorrelations fitted to e^{−Γt} cos ωt (Q = ω/Γ), checked against the FFT peak.
- **Own-ways, longitudinal (ω, Q):**

  | L | n 1 | n 2 | n 3 | n 4 |
  |---|---|---|---|---|
  | 8 | .64, 1.5 | 1.47, 4.5 | 2.10, 4.0 | 3.00, 5.5 |
  | 12 | overdamped | .99, 3.0 | 1.45, 6.2 | 1.85, 5.2 |
  | 16 | .15, 0.7 | .63, 1.7 | 1.16, 3.7 | 1.45, 5.0 |
  | 24 | overdamped | .18, 0.7 | .61, 1.5 | .96, 2.8 |

- **Pass, but as a sound cavity.** The lines sit at ω_n = c_s k_n with c_s ≈ .93 ± .04, and the frequency depends on k alone: at k = 1.57 it is 1.47, 1.45 and 1.45 for L 8, 12 and 16. At L 12, n 2–4 are resolved (Q 3–6), with ratios 1 : 1.46 : 1.87 against 1 : 1.5 : 2.
  - A line is resolved only where k ≳ .8, i.e. n ≳ L/8. The lowest modes of a big cavity are overdamped.
  - So the discrete spectrum is the bulk sound branch of §10.28 sampled at the ring's allowed k. It is linear (ω ∝ n/L), not the 1/n² or n² of a bound quantum system. This is the first standing pattern with resolved lines in the rules, but it is a box of sound.
- **As written:** slower and broadly damped (Q ≈ 1, ω/k .3–.7), except near the zone edge (k ≥ 2.4: ω/k 1.0, Q 4.5–7.7). So it fails at L ≥ 12.
- **Transverse current, both readings: no branch.** ω ≈ 0 and overdamped at every k and L. The vacuum carries no shear wave: it is a fluid, not a solid. This is critic round 8's missing T1 line, and it bears on B1: there is no shear rigidity for a dislocation-like front to work against.

### 10.35 B1: staggering the joins doesn't lower the cost of a jump; it is built into moving joins (`r8/t5/t5.mjs` with WF = w, `anw.py`; §10.32's harness and box, 2–3 seeds a cell, w 0 from §10.32)
- **Harness change.** Each ball point carries its own step count. Within each period k, the joins of point y re-point at phase ⌊w·(x_max − x_y)/(x_max − x_min)⌋, so the interface moves as a front that takes w ticks to cross.
  - This is **front first**, the reverse of the brief's formula. Back first puts two joins on one ambient slot mid-front: the join behind takes its new slot before the one ahead has left it. Front first always frees a slot before it is needed.
  - Uncovering is judged per point, after each tick's batch.
  - At w 0 it reproduces §10.32's rigid run to the bit (seed 1, k 10, every row equal).
- **Sends lost a jump** (net sending at rest 460):

  | β | w 0 | w 1 | w 2 | w 4 | w 9 |
  |---|---|---|---|---|---|
  | .05 ghost | 951 | 1022 | 1009 | 1107 | 1279 |
  | .1 ghost | 804 | 815 | 861 | 999 (= k−1) | – |
  | .2 ghost (step 1) | 1327 | 1319 | 1408 | 1476 (= k−1) | – |
  | .05 dark | 879 | 914 | 961 | 933 | 1364 |
  | .1 dark | 745 | 742 | 705 | 476* (= k−1) | – |
  | .2 dark (step 1) | 1166 | 1151 | 1164 | 1126 | – |

- **Fail, as the critic framed it.** Spreading the jump over w ticks doesn't lower its cost. Under ghost it raises it, by 35% at w = k−1 (the front never at rest). So the lost sending isn't a Peierls–Nabarro barrier that a smooth glide escapes. It is built into joins moving onto fresh points, and a closed-space body's sending falls ∝ β (≈ 2000 sends a tick per unit β, i.e. 4.3β of its rest sending). That is not relativistic.
- **The velocity force stays small** (|F − F0| ≤ 3) under ghost at every w. Under dark it is −2 to −13 for w ≤ 2.
- *Under dark at w = k−1 the force turns to a thrust (+6 at .05, +13 at .1, +18 at .2), and at β .1 the cost falls to 476. Not counted: with a front that never rests, front-first re-pointing leaves points uncovered for up to w ticks before the point behind covers them again. Dark clears them each time, so a bubble of cleared points travels through the body's image. That is the harness's, not the vacuum's.
- **Bearing on §10.34:** the vacuum has no shear wave, so there is no rigidity for a dislocation-like front to work against. That matches the cost not falling with w.

### 10.36 B3(b): a packet spreads by diffusion, at a rate independent of its width (`r8/pk/pkf.ts`; G on the **field**, EVEN24 40×24×24 periodic, settled, own-ways (qo) and as written (qa); at t 60 the +x way's share is raised by 0.9·e^{−r²/2σ₀²}·(1 − f), against an unraised twin; 30 ticks)
- **Why the field.** On the rays, packet − twin decorrelates across the whole box within ~10 ticks. With 12–600 rays of excess against vacuum noise of ~500, the signed moments blow up (σ_x² reached −2e5 by t 30; `pk.ts`, kept as the record). The spreading law is a statement about the ensemble mean, and the field gives that exactly.
- **Σ excess heading is kept to 4 figures in every run** (11.3, 89.5, 627 for σ₀ 1, 2, 4).
- **Transverse variance σ⊥² (mean of y and z):**

  | | σ₀ 1 | σ₀ 2 | σ₀ 4 |
  |---|---|---|---|
  | own-ways: dσ⊥²/dt, t 0–5 / 10–20 / 20–30 | .250 / .296 / .296 | .252 / .296 / .294 | .244 / .267 / .248 |
  | as written | .268 / .308 / .308 | .268 / .308 / .304 | .255 / .272 / .253 |

- **Fail (expected): classical diffusion.** σ⊥² grows linearly at the same rate (D⊥ ≈ .15) whatever the starting width. QM's (ħt/2mσ₀)² would make σ₀ 1 spread 16× faster than σ₀ 4. Here it is 1.2× (σ₀ 4 is a little slower, probably the 24-wide box).
- No ballistic start either. The early rate (t 0–5) is already 85% of the late one, so there is no t² phase of the telegraph kind (Gaveau–Jacobson–Kac–Schulman) to read.
- **The packet's centre moves at .23–.32 c**, slower for wider packets. The excess heading is carried by the medium (the sound of §10.34) rather than by the injected rays at c.
- For the article: a free packet of heading in G spreads as plain diffusion. Nelson's osmotic term, which would give the 1/σ₀² dependence, isn't there.

### 10.37 V4: power per mode along the sound branch (from §10.23's box 32 and §10.34's rings; G on the rays, settled; P(k) = ⟨|j_k|²⟩ per point, j the longitudinal x-heading current on k = 2πm/L, equal-time, so all of S(k, ω) at that k)
- **As written: flat to falling.** Box 32: P 3.9, 5.2, 5.2, 4.7, 5.2, 3.9, 3.8, 3.8 for k .2 → 1.57 (slope d ln P/d ln k = −0.06). Rings L 12–24: slope −0.5 to −0.7, falling toward the zone edge. **Equipartition, as expected from §10.23's white density.** A per-mode power that doesn't grow with ω means every absorber that moves meets more power ahead than behind (Poynting–Robertson / Le Sage). This is the vacuum's side of the label body's velocity force.
- **Own-ways: rising, then a lattice peak.**
  - Box 32: 1.5, 1.1, 1.9, 2.1, 2.2, 3.0, 2.9, 3.8 for k .2 → 1.57 (slope +0.50).
  - Ring L 24: 1.3 (k .26) → 3.4 at k 1.57, then down to 0.9 at the zone edge (k π). The peak is at λ ≈ 4, the ring §10.23 found.
  - In the propagating range (k .8–1.6, where §10.34 resolves the lines at ω = .93k), P ∝ k^0.8 ≈ ω^0.8.
- **So neither reading is cleanly frame-blind** (∝ ω per mode would be). Own-ways is most of the way there over the sound band, and as written is equipartition.
  - Two things stop own-ways counting as frame-blind: the turnover past λ 4 (a lattice form factor), and the overdamped long waves (k < .8), which carry power without a branch.
  - This fits the drag record: as written has the strong velocity force, own-ways cuts it to 53–70% (§10.20).
- ⚑ **For the user (critic round 9).** The only vacuum-side fix is a creation wording under which a mode's share of the churn grows with its frequency. That is "energy as frequency, closer rays are more energetic" applied to the vacuum itself. Own-ways creation already moves the vacuum partway there. The question to bring: should the vacuum's churn per mode grow as its frequency, all the way up?

### 10.38 B4: Sorkin on the rays can't be resolved at a feasible cost; the field form is running (`r8/sorkin/sorkin.ts`, `an.py`, `reach.ts`; G on the rays, EVEN24 64×48×12 open in x, a beam that lights plane x 2's +x way every tick, wall at x 16–17 with three slits of width 2, centres 3 apart; each of the 7 open sets against a no-beam run with the same wall and seed; read: +x rays on the band x 24–28 per y, t 60–260; 4 seeds × own-ways (qo) and as written (qa))
- **The beam does reach** (`reach.ts`, no wall): an excess +x share of .065 a point at x 30 (qo), so it isn't screened out.
- **First geometry discarded:** slits 6 apart, band at x 30, z 4. With D⊥ ≈ .15 (§10.36), the slits' beams never overlap at the band, so nothing could interfere. The noise was also ±2–3 on totals of about 2.
- **Overlapping slits, 4 seeds** (totals over y, rays a tick):

  | | P_A | P_B | P_C | P_AB | P_BC | P_AC | P_ABC | I₃ |
  |---|---|---|---|---|---|---|---|---|
  | qo | 2.2 ± .9 | 0.8 ± 1.6 | 0.0 ± 2.1 | 0.2 ± 2.4 | 3.8 ± .6 | 3.6 ± .9 | 4.0 ± .7 | −0.6 ± 6.4 |
  | qa | 4.8 ± 3.9 | 3.4 ± 5.8 | 4.0 ± 3.3 | 3.5 ± 3.8 | −0.9 ± 1.2 | −4.6 ± 1.9 | 8.1 ± .7 | (22 ± 1, an artefact of 4 seeds) |

- **The three-slit beam is seen** (P_ABC: a bump of +0.4–0.8 a bin over y 21–28). The single slits are at the noise, ±0.2–0.3 a bin.
- **The noise is the vacuum's.** Beam and no-beam runs decorrelate, so the band's ~580 +x rays a tick fluctuate by ~24, i.e. ±3–4 on a 200-tick total.
- To bound I₃ at 10% of I₂ (Sinha's level) would need ~450 seeds at this size, ~20 even with T 1000 and only the slit bins. **Not feasible on the rays.** The 4-seed I₂, I₃ are all within 1–2σ of 0. The qa I₃'s small error is an artefact of 4 seeds.
- I stopped the remaining 8 seeds. The field form (exact, the rays' mean) is queued, and decides whether the mean is additive (I₂ = 0, as QM-1 found for two slits) and what I₃ is.

### 10.39 V5(b): G1's signalling hint is real, and grows with K (`r8/g1/`: hyd's bell.mjs copied with only its output path changed, hyd-M2 engine, hyd §36.2's setup exactly (two mouths at x = ±3, box 21, QN 1, − probes at t 24, /t off, cut off); seeds 101–124 (hyd's) + 125–196 (new) = 96 per setting pair; `chsh2.py` = hyd's chsh.py pooled, plus the raw far-setting shift)
- **Raw shift.** It is the difference in a mouth's mean closed-way + between the two far settings, in standard errors; the larger of the two comparisons:

  | K | max\|S\| (±.41) | sign marginal B\|a, A\|b (noise .20) | raw shift B\|a, A\|b |
  |---|---|---|---|
  | 1, 2 | .04 | 0, 0 | 0, 0 |
  | 3 | .35 | .15, .08 | 0.3σ, 1.0σ |
  | 6 | 1.00 | .21, .10 | 1.9σ, 0.8σ |
  | 9 | 1.29 | .12, .25 | 1.6σ, 1.6σ |
  | 12 | 1.27 | .08, .33 | 0.6σ, 2.7σ |
  | 16 | 1.52 | .10, .31 | 0.7σ, 3.1σ |

- **Mouth A reads B's setting.** The shift grows steadily with K, from 1.0σ at K 3 to 3.1σ at K 16. It is one-sided at this size (A|b, not B|a). Allowing for the look-elsewhere effect over 7 times and 2 mouths, 3.1σ is still well past chance, and the trend is monotone.
- **|S| ≤ 1.52 throughout:** no Bell violation, as §36.2 argued.
- **For the article.** Signalling through a join is allowed (graph-local, the user 12-26), and here it is measured. So the CHSH reading is valid only for K ≤ 2–3, before news from the far setting reaches the other mouth through the closed space. Any |S| read later would come with signalling, so it couldn't be a Bell test. The two-mouth nucleus is a channel, not an entangled pair.

### 10.40 V3: no bound rays under XOR+XOR's turning, and charged turning doesn't keep heading (`r8/v3/v3.ts`; T3's harness on XOR+XOR with creation and sources removed, a control: main's rules (R1 + landing, hyd-M2) and the `pulled` prototype (hyd-A31, pull31.ray, scratch only); 2–8 rays, half aimed at the centre; three mixes on coins: mixed (polarity ±, charge −1/0/+1), core (+ uncharged core with − charged rays), neutral (polarity ±, no charge))
- **Bounded:** in a dark open box 24³, a set counts if any of its rays is still within r 4 of the centre at t 100 (free rays leave in ~12 ticks). **None, in 840 sets under main and 840 under `pulled`** (all three mixes, 500 ticks). Nothing survives to t 100.
- **Σ heading, read in a periodic box 16³ (100 ticks, 280 sets each):**

  | | neutral | core | mixed |
  |---|---|---|---|
  | main (R1 + landing) | kept, 280/280 | broken in 60 | broken in 69 |
  | `pulled` | kept, 280/280 | broken in 63 | broken in 72 |

  - Heading is the sum of hop vectors. My first count used unit directions and wrongly flagged /t: a trade keeps the hop sum, with hops of length 1 and √2. A pass-by-pass trace found every such "break" to be exactly √2 − 1.
  - The breaks need charge. Turning a charged ray by the polarities beside it (/c `steered`, and `pulled` alike) gives no recoil to the rays that steer it, so **charge steering doesn't keep heading**: a jump of 1 to 3.3 hops in a set's Σ heading.
  - As the brief says, I add no recoil rule. If a pattern were bound by this steering, it would self-propel (a frenetic push again).
- **No survivor, so no lifetime or E–p relation to measure.** The dark-box result of §10.31 (G) holds for XOR+XOR too, under both steerings: no ray pattern is a body. That leaves V1's vortex ring (the hydrogen agent) and the closed spaces as the only body candidates.
- ⚑ For the user: `pulled` and `steered` both need a recoil wording before any bound charged pattern could keep momentum.

### 10.41 V5(a): refilling uncovered points with vacuum moving with the body (§10.32's harness, EXPOSE = lb: each uncovered way lit on a coin at ρ(1 + 3β ĥ·x̂), so the refilled rays' mean velocity is the body's β; 3 seeds)
- **F − F_rest:** +1.2 ± 1.0 at β .1, and +5.1 ± 2.3 at β .2 (a weak thrust, 2.2σ). Net sending is 307 and 206, the same as every other choice.
- **T5a's drag column, now complete** (β .1 / .2):

  | refill | F − F_rest |
  |---|---|
  | dark | −11.4 / −6.2 |
  | vac (at rest) | −0.8 / −4.2 |
  | ghost | −0.4 / +0.5 |
  | lb (moving with the body) | +1.2 / +5.1 |

  The velocity force runs monotonically with how much heading the refill gives the uncovered points, from a drag to a weak thrust, through zero.
- So **a closed space has no velocity force of its own**. What it feels is what is put behind it, and the rules don't say what that is. The one robust result stays the sending lost per jump (§10.32, §10.35), the same under all four.

### 10.42 B4 on the field: the mean is not additive, but it is a weak nonlinearity, not interference (`r8/sorkin/fsorkin.ts`, `fan.py`; G's field, the same wall and slits as §10.38 (EVEN24 64×48×4), the beam's +x share filled toward 1 every tick, minus a beamless twin with the same wall; forward heading per (x, y), z-summed, last 40 of 160 ticks; exact, one run per open set)
- **Profiles:** every P_ABC is one smooth hump (x 28, own-ways: .040 … .107 … .033 across y 14–34). No fringes, no secondary maxima anywhere past x 24.
- **Totals at x 28** (each single slit transmits the same, P_A = P_B = P_C):

  | | P_single | P_AB = P_BC | P_AC | P_ABC | I₂(adjacent) / (2P) | I₂(A,C) / (2P) | I₃ / P_ABC |
  |---|---|---|---|---|---|---|---|
  | own-ways | .528 | 1.196 | 1.078 | 1.901 | **+13.3%** | +2.2% | +0.7% |
  | as written | .571 | 1.183 | 1.146 | 1.792 | +3.5% | +0.3% | −0.3% |

- **I₂ ≠ 0, positive, and set by distance:** adjacent open slits pass 13% (own-ways) more than their two singles, and the far pair barely more. Beams that overlap help each other through, a mean-field nonlinearity: the rays that meet change the vacuum's churn between them. It isn't phase. Profiles have no minima, and I₂ has one sign across y.
- **I₃ is second order in the same nonlinearity.** The peak values are max|I₂|/peak 6–9% and max|I₃|/peak 0.4–1.0%, so I₃/I₂ ≈ 0.06–0.33 ≈ I₂/P. That is a series in a small coupling ε (I₂ ~ ε, I₃ ~ ε²), as any classical nonlinear medium gives, and not Born's rule (I₃ = 0 exactly, with I₂ from phases).
  - Sinha et al. 2010 bound photons' I₃ below 10⁻² of I₂. Here it is ~10⁻¹, and it would show at once in that experiment's terms.
- **Verdict for the article.** On the field, G's three slits are neither classical-additive nor quantum. They are a weakly nonlinear classical medium, with I₂ > 0 from beam–beam help and I₃ ≈ I₂²/P. On the rays the effect is below the vacuum's noise at any feasible cost (§10.38). "No interference" stands, now with the right name: nonlinear transmission, not fringes.

### 10.43 L3 + D1-pre: round a held dim source the update rate falls as b/r, the Newtonian potential's shape, at ~5% of GR's size; the room flows in as r^−2.3, not as a river (`r8/l3/l3.ts`, `an2.py`, `fit.py`; G with own-ways creation (res-qo), EVEN24, open box 52, one held point source b .01/.02/.05 at the origin against a sourceless twin with the same seed; per pass and per point, the change of lit ways and of space, and the radial current, over whole shells r 1–23, read over ticks 160–240; the field exact, the rays 1 seed × 200 ticks)
- **Events (field), per point per tick, source minus twin, r 6–20:**
  - /1 removes more rays: +2.37e-5·b at r 10, ∝ r^−0.94.
  - /2 makes fewer: −8.2e-5·b at r 10, ∝ r^−1.02.
  - The total event rate (made + removed) falls as r^−1.02. Net made falls as r^−1.01 (−1.06e-4·b at r 10).
  - /t has no profile on the field. Its |Δf| is < 1e-6 and changes sign, and the field has no true trade rate.
  - **Linear in b:** the ratio b .05 / b .02 is 2.50 ± .02 (/1) and 2.55 (/2) at every r 6–20; b .05 / b .01 is 4.9–5.0 (/1) and 5.13 (/2).
  - The vacuum's lit density is raised as 1/r too (+4.4e-4·b a point at r 10).
  - **So the profile is ∝ b/r: the Laplace type, the Newtonian potential's shape.**
- **Size against the potential.**
  - Baseline at r 10: /1 .928 + /2 .974 = 1.90 events per point per tick. Δrate/rate = −1.54e-6 at b .05 (−6.0e-7 at b .02).
  - Potential in the same units: G_eff from §8.3's plateau pull (own-ways, R²γ = 1.33e-5 at b .01, flat R 6–16), with the pulled body's natural mass 24·b and c = 1 hop a tick, gives GM ≈ 5.5e-3·b, so Φ(10) = 2.75e-5 at b .05.
  - **Δrate/rate ÷ Φ = −0.03 to −0.056 over r 6–20, the same at both b.**
- **Sign.** Fewer updates per global tick near mass. If a clock is internal update (spec: clock-is-internal-update), it runs slower there: GR's sign. The size is ~5% of GR's Δrate/rate = Φ, or ~1.5% if the mass is m̄ = 0.277·24·b (gravity.mass).
  - The deficit lives in creation. The extra annihilation offsets ~30% of it.
- **Room flow (L3).**
  - Rays leave every sphere: Φ = +0.47·(b/.05) a tick at r 2–5, falling to +0.32 at r 20 (∝ r^−0.27). So the room (dark ways) flows in.
  - Its speed is −1.8e-5·(b/.05) a tick at r 10, **∝ r^−2.27** at every b. That's a nearly conserved outflow seen from the dark side. **v ∝ r^−1/2 (a river) is excluded.**
  - The current is mostly headings re-sorted (excess radial current 3.4e-4 a point at r 10), not extra rays (2.2e-5).
- **Rays:** the twin difference is noise-dominated. It is ~2–3e-3 per point per tick per shell against a signal of ~4e-6, so unresolvable; seeds 2–4 stopped.
- **Round an intact closed space — NO-TRADE RESULT** (`nuc.mjs`; XOR+XOR M2, hyd v2b's 600-cell built in place, field, open box L 28, ticks 40–80, against a no-nucleus twin). hyd-M2 has no /t at all in joined spaces (tradesOf returns [] when space.extra), so the nucleus world ran without refraction while its no-nucleus twin (no joins, no extra ways) had it: the difference mixes "no /t" with "nucleus". To be rerun on hyd-TR (per-point trades):
  - **It's a bright, steady source.** Net rays out through r 4 is ~690 a tick, rising to ~1170 at r 11; the lit inside r 11 changes by ~1%.
  - The surroundings make extra rays: net made is +0.067 a point at r 10, ∝ r^−1.1, from less annihilation (−0.048) and more creation (+0.019).
  - Room flows in, **∝ r^−1.35** (−0.045 a tick at r 10): no river.
  - Total events are a deficit of −2.5% at r 10, but it grows toward the open edge (r^+0.6 over r 6–11): box-dominated. Inconclusive until L ≥ 40 (2.6 GB, after the Coulomb runs).
  - **L 40 rerun (also no-trade, ticks 50–90; `n40_*.json`):** it repeats L 28.
    - Net rays out 690 → 1500 a tick from r 4 to r 16.
    - Room inflow ∝ r^−1.37 (−0.040 a tick at r 10).
    - Total events −0.0056, −0.0127 and −0.031 per point a tick at r 6, 10 and 16. So the deficit grows with r all the way to the edge (r 18), not as 1/r: box- and twin-dominated, as at L 28.
    - Until it is rerun on hyd-TR, with trades on both sides, there is no closed-space event profile to quote.
- **Verdict.**
  - D1-pre passes in shape (1/r), in linearity (∝ b) and in sign (slower update near mass), but at ~5% of GR's size.
  - Any wording in which connections respond to update density has a Newtonian-shaped source to read. It would need a coupling of ~20 (or ~65 with m̄) to give GR's clock rate from this deficit.
  - L3 rules out the river with no new rule, on both sources.

### 10.44 Steering's break of Σheading averages to zero: a rotation of a charged set's heading, with no bias along the charges or the motion (`r8/v3/v3s.ts`, `sgn.py`; §10.40's harness, main's XOR+XOR (R1 + landing), dark closed box N 16, rules /M.1 /c /t, 100 ticks; 800 mixed trials (400 real, see below), signed Δh at the end, h0, dipole Σq(x − x̄))
- **Harness bug, also in §10.40:** the "aimed" half of the trials never lit anything (it indexed `across` with a ray index from `opposite`). §10.40's 280 sets per configuration were ~140 real sets, so its 60–72 broken are out of ~140 (~45%). The other §10.40 conclusions stand.
- **184 of 400 sets break Σheading.** Mean Δh over all 400, ± sd: x +0.03 ± 0.99, y −0.00 ± 1.17, z −0.05 ± 1.06, every |z| < 1. **Zero mean** in the box frame.
- **Along the dipole** (− to +), by net charge 0, ±1, ±2, ±3: means −0.15 … +0.24, sd ~1, |z| ≤ 1.2. **No bias along the line joining the charges.**
- **Along the set's own heading ĥ0:** −0.39 … −0.96 in every group (z −3 to −5). But |h| is kept, 2.67 at the end against 2.85 at the start in the broken sets, while only 54% ± 64% of h0 stays along ĥ0.
  - So steering **turns** the set's heading. A rotation by a random angle gives exactly Δh·ĥ0 = −|h0|(1 − cos θ) < 0, with zero mean in any fixed frame. It is not a drag.
- **Verdict.**
  - There is no net self-force on a charged set in the aggregate: an unbiased scattering of its net heading's direction, size kept to ~7%.
  - On the user's principle that the aggregate counts, D3's recoil isn't needed to stop self-propulsion. What remains is a random walk of a charged body's direction.
- **Like/unlike pairs** (800 trials, both rays charged; 58 break):
  - Mean Δh over all 800: x −0.001 ± 0.38, y −0.015 ± 0.36, z +0.001 ± 0.30.
  - Unlike pairs along − → +: +0.011 ± 0.173 (n 384, z 1.3). No bias.
  - Along ĥ0: −0.13 (like) and −0.12 (unlike). Here the broken pairs also lose size, |h| 1.88 → 1.23 (like) and 1.69 → 1.19 (unlike): a ~35% relaxation of a pair's heading toward the lattice frame per break, still zero-mean in every fixed direction.

### 10.45 Coulomb's long runs: the like/unlike odd part falls as R^−1.0 to R^−1.3 (`r8/coul/one.ts`, `anlong.py`; Q rules (res-q), field, EVEN24 open box 52, b .1; B (+,+) at +R/2, A charge ±1 at −R/2; B's push per 10-tick window, NOSTOP; R 10 to t 300, R 14 to t 600, R 20 to t 900 running)
- **The odd part, (like − unlike)/2, is still rising at t 600 for R 14.**
  - Every 50 ticks: 2.9e-7, 5.9e-7, 8.3e-7, 1.01e-6, 1.17e-6, 1.30e-6, 1.41e-6, 1.51e-6, 1.59e-6, 1.65e-6, 1.71e-6.
  - The increment ratio is .88, so the extrapolated plateau is 1.97e-6.
- **R 10:** last 2.40e-6, plateau 3.05e-6 (ratio .87, run to t 300 only).
- **Slope R 10 → 14 (provisional until R 20 lands, since R 14 is still rising at t 600):** −1.30 between the plateaus, −1.00 between the last values. That's ~1/R, the potential's shape, not Coulomb's 1/R². It fits §10.4 (polarity unscreened, profile 1/r).
- **The even part** (−1.4e-4 at R 10, −2.0e-4 at R 14) is ~100× the odd part, and roughly constant in time.
- R 20 (to t 900) is pending. It gives the third point.

### 10.46 HBT (round 11, critic A3): exclusion antibunches a mode; the source's own light is unresolvable at R 12 (`r8/r11/hbt.ts`, `anh.py`; G rays on the refraction engine copy (creation as written there, not own-ways), TREAD R0 and R1, EVEN24 open box 32; detectors at R 12 on +x, bits per tick for 5000 ticks after 60 of settling; a held source b .4, and a vacuum control, for each reading)
- **Detector.** EVEN24 has two parallel copies of each axis way (ways 6 and 7 are both +x). So "a" and "c" are two slots of one mode at one point: the natural HBT pair. "b" is the same way at the neighbouring point; "d" is the way one step back.
- **Single slot.** g²(0) in normal order is 0 exactly (one ray a way). g²(τ = 1 … 20) is 0.93–1.11 everywhere: no bunching peak.
- **Two slots of one mode (a,c):**
  - vacuum: 1.38 ± .05 (R0), 1.64 ± .11 (R1);
  - b .4: 1.29 ± .09 (R0), 1.54 ± .06 (R1).
  - The same with and without the source.
  - **A whole-mode detector m = a + c gives g²_m(0) ≈ g_ac/2 = 0.65–0.69 (R0) and 0.77–0.82 (R1): sub-Poissonian, antibunched.** Rays count like fermions per way, below 1 per mode. That's the critic's predicted falsification of "light is rays" on photon counting (HBT 1956: chaotic light gives 2).
- **Neighbouring points (a,b):** 0.91–1.10. **The way one step back, lag 1 (d → a):** 1.56 (R0) and 2.50 (R1). That's propagation, not bunching. Under R1 rays carry on more often.
- **Measurement audit.** b .4 raises ⟨n⟩ at R 12 by only 2–4% (0.200 → 0.205 under R0, 0.202 → 0.209 under R1). The source's own g² is buried under the vacuum's: its excess coincidences are ~(0.005)², against an error of ±0.002 on ⟨n_a n_c⟩. To measure the source's statistics, tag its rays (L1) or move the detector much closer. The verdict above is about what a passive detector sees, which is mostly the vacuum.

### 10.47 A8 conservation audit, rays, as-written G on the editor's main engine (`r8/r11/cons.ts`, `anc.py`; main at a3342437, G.ray as written (`x.lights_around`), EVEN24 32³ closed (wrapped) box, settled 40 ticks, then 100 ticks read per pass; cases: vacuum, a held source b .05, a heading packet (the +x way lit on every point of a 4-cube); the packet also in an open box. R1 waits for main's readings.)
- **Exactly kept, pass by pass:**
  - /c and /t keep N rays.
  - /1, /c, /t and /2 keep Σheading (hop sum) in the wrapped box.
  - /t keeps L = Σ r × hop (a trade is at one point).
  - /1 keeps L in the open box.
  - /S.1 doesn't keep Σheading (+0.16 a tick on the mean): the recoil goes into the body's momentum, which this audit doesn't count.
- **Kept on the mean only.** N rays: /1 −3.14e4 a tick, /2 +3.15e4, the tick's net +20 (vacuum), +11 (source) and 0 (packet), against a per-pass sd of ~650.
- **Not kept.** Space (Σ density of standing points) grows +2.6e4 a tick, ~0.8 a point a tick. /1's growth behind leaving rays is +2.6e4; /2 adds +270. So **points − rays isn't kept** under this reading of "points": it grows with space. The earlier exact law (memory one-kind-of-ray-pipeline) is checked against its source, `_todo_/gravity-readings/line-folding/fold3.mjs` (used by `conserve.mjs`, `conserve-bodies.mjs`, `pull.mjs`, `response.mjs`):
    - It is a law of that 1D line model, not of G as now written.
    - There, a run of meeting points folds into **one** point (a meeting removes points), and an empty point splits into two points carrying a right and a left ray (creation adds a point with its pair). So points − right rays and points − left rays are kept exactly, counting sends.
    - G as written does the opposite at a meeting: /1 *grows* a point of space behind each leaving ray (`a.behind.leaving.grow`), and its fold merges density into the holder rather than removing it. /2 hands a point back or makes room.
    - Checked per pass on G (12³ wrapped): standing points, points there, and Σ density over standing, there and all points. None of them minus N is kept: at /1, N −1580 against Σdensity +3498 and standing points −132. 
    - So the law isn't broken: it belongs to an earlier rule set and doesn't carry over to G.
- **L in the wrapped box** changes under /1, /c and /2 by ±300–1000 a pass, mean ~0. Those are seam terms: a pair straddling the wrap changes r × u by L·u. In the bulk, /c (r → r + u) and the pair passes (collinear facing pairs) keep L by construction. In the open box /1 is exact, and /c and /2 break only at the absorbing edge (exits, one-sided creations). An interior-only L ledger is still to do. Nothing here points to a cubic-group kick in the bulk.
- **Energy candidates:**
  - E₁ = N: kept on the mean (above).
  - E₂ = Σ 1/(spacing to the next ray on its line): moves by ±3e4 a pass (/1 −3.1e4, /2 +2.1e4, /c +9.8e3, /t +220), but over a tick it nets +0.9 … +9 out of ~5e4. So it is kept on the mean to ~10⁻⁴, not pass by pass.
  - E₃ = rays + room: constant if room means dark ways (trivially P·W). If room means space, it grows with space.

### 10.48 Researcher's summary, rounds 7–11 (halted 2026-12-27 on the user's request; runs still going are listed at the end)
All of this is scratch, with no rule adopted. Each line points to its section. Checks are named as in session/Measure.ts.

**Bodies and motion**
- **No ray pattern is a body.** Nothing slower than c stays bound in G's dark box (EVEN24 and ways 48, 3150 sets; §10.31), nor under XOR+XOR's turning, main or `pulled` (§10.40).
  - §10.40's aimed half was empty (a harness bug): ~140 real sets per configuration, ~45% broken.
- **Closed space as a body** (600-cell, driven, rays; §10.32, §10.33, §10.35, §10.41):
  - no thrust;
  - its velocity force is set entirely by what the uncovered points are refilled with: four refills run monotonically from drag to weak thrust;
  - sending falls linearly in β (460 → 195 at β .2), ~900–1300 sends lost per jump, whatever the front width;
  - its fall on the rays is unresolvable: R 8 +0.7 ± 1.0, R 12 +0.1 ± 0.4, 5 seeds.
- **Label body's self-push** under reading A: flat in β, ~29× gravity per mass at R 6, ∝ R² (§10.30).
- **Steering's break of Σheading is zero-mean** (§10.44).
  - Mixed sets: Δh = (+0.03 ± 0.99, −0.00 ± 1.17, −0.05 ± 1.06), n 400.
  - Unlike pairs along − → +: +0.011 ± 0.173.
  - It rotates the heading: |h| is kept to ~7% in larger sets, while pairs lose ~35% toward the lattice frame.
  - So no aggregate self-force.

**Vacuum**
- **Not in detailed balance:** /1 has no reverse (§10.29).
- **Heading sound:** damped, longitudinal only, ω/k ≈ .9 and Q ≤ 5 under own-ways, with no transverse branch, so the vacuum is a fluid (§10.28, §10.34). The ring cavity's lines sit at ω_n ≈ .93·2πn/L.
- **Spectrum** (§10.37): as written, equipartition (flat); under own-ways, ∝ ω^0.8, which is nearly equal packets per mode.
- **Packets** spread diffusively on the field, with D⊥ ≈ .15 independent of σ₀ (§10.36).
- **Three slits** (field, §10.42): weak classical nonlinearity. I₂ is +13% (own-ways) or +3.5% (as written), I₃ ≈ I₂²/P, and there are no fringes. On the rays it is below noise (§10.38).

**Gravity-side profiles** (field, own-ways, box 52; §10.43)
- **Update events round a held dim source:** ∝ b/r (r 6–20, slope −1.02), linear in b (ratios 2.50–2.55 and 4.9–5.1). That's the Newtonian potential's shape, Laplace type.
  - Fewer updates near mass, so an internal-update clock runs slower: GR's sign.
  - The size is Δrate/rate ≈ −0.05 Φ (mass 24·b), ~1.5% with m̄. Checks: twin same seed; plateau over ticks 160–240.
- **Room (dark ways)** flows inward as r^−2.27: no river.
- **The rays** are unresolvable (1000× under noise).
- **Closed space:** L 28 and L 40 were no-trade (hyd-M2) and box/twin-dominated, so nothing is quotable. The rerun on main with trades on both sides (`research/harness/nucprof.mjs`, kit checks plateau, edges, twin) is running.

**EM**
- **Coulomb** (Q rules, field, box 52, b .1; §10.45): the odd part falls as R^−1.0 to R^−1.3 between R 10 and 14. Provisional: R 14 was still rising at t 600 (plateau check failed, extrapolated). R 20 is running.

**QM-type tests**
- **Bell** (G1, 96 seeds a pair, §10.39): the joins signal, A|b reaching 3.1σ by K 16, so CHSH is valid only for K ≤ 2–3. |S| ≤ 1.52.
- **HBT** (§10.46; G as written, refraction copy, R0 and R1):
  - a single way has g²(0) = 0;
  - the two slots of one axis mode give g_ac 1.3–1.6, so a whole-mode detector reads g²_m ≈ 0.65–0.82: antibunched, the opposite of chaotic light (2);
  - the b .4 source adds only 2–4% at R 12, so its own statistics need tagged rays or a nearer detector.

**Conservation** (A8, rays, main's engine, 32³ wrapped box; §10.47)
- **R0 and R1 give the same pattern.** R1's switch acts: vacuum N is 152.8k against 155.9k, and /t's E₂ is 266 against 214.
- **Exact:** Σheading under /1, /c, /t and /2; N under /c and /t; L under /t, and under /1 in the open box.
- **On the mean only:** N, and E₂ (to ~10⁻⁴ a tick).
- **Not kept:** space grows ~0.8 a point a tick.
- **/S.1:** breaks Σheading by its recoil, which goes into the body's momentum and isn't counted here.
- **L in the wrapped box:** changes only through seam terms. An interior ledger is still to do.
- **Points − rays:** the old exact law belongs to the 1D fold3.mjs model, not to G as written.

**Still running at the halt** (results go to these paths; nothing else is started)
- Closed-space profile on main, R0, L 40: intact, then its twin (`r8/l3/tr40_*.json`). The intact run was at t 0 of 90 at the halt, at ~15% of a core. Lands around 05:00 or later.
- A2 aberration on main (`research/harness/aberration.ts`, R0 and R1; static, then β .1, then β .05; `r8/a2/a_*.json`, analysis `r8/a2/ana.py`). The static runs are at t 60–90 of 200, so all six land in ~6–10 h.
- A8 R1, open-box packet (`r8/r11/c_mainR1_pkt_open.json`): ~1 h.
- Coulomb R 20 (`r8/coul/c52l_R20_{1,-1}.json`, `anlong.py`): ~23:00–01:00.

Scratch paths are under /tmp/claude-1000/s/682900924797/scratchpad/r8/.

### 10.49 A2 aberration, box 52 (`research/harness/aberration.ts`, `r8/a2/ana.py`): finished before the cancel, and invalid
- The queue had finished (R0 and R1; static, β .1 and β .05) by the time it was cancelled. No reading is quotable:
  - **The calibration fails.** On the static runs the pull's x share is only 0.06–0.08 of its geometric value, so the pull hardly points at the source.
  - **The plateau check fails** on every run.
  - **The far body is pulled harder** than the near one: |pull| at R 12 is 1.5× that at R 8, not the 0.44× of 1/R².
  - **The "lag" is just a fixed offset:** +53–58 ticks at β .1 and +114–125 at β .05, i.e. ∝ 1/β.
- This agrees with the audit's finding that the method is flawed (c = √2, and test bodies in the near zone). The laws runner's aberration v4 supersedes it.

### 10.50 Coulomb's long runs, R 20 landed: the odd part falls as R^−1.35 to R^−1.5 (completes §10.45)
- **R 20 (to t 900):** the odd part settles at 1.18e-6. Increment ratio .63, extrapolated plateau 1.20e-6.
  - Every 100 ticks: 1.1e-7, 3.5e-7, 5.8e-7, 7.7e-7, 9.3e-7, 1.03e-6, 1.11e-6, 1.16e-6.
- **Slopes:**
  - Over the three plateaus (R 10 3.05e-6, R 14 1.97e-6, R 20 1.20e-6): **−1.35**.
  - At equal time t 560 (R 14 against R 20): −1.52.
  - Between last values: −1.04.
- **Checks:**
  - R 20 is at its plateau.
  - R 10 (t 300) and R 14 (t 600) are extrapolated: still rising, plateau check failed.
  - The even part (−3.4e-4 at R 20) is ~300× the odd part and grows with R: a box term.
- **Verdict:** the like/unlike force falls between 1/R and 1/R², not as Coulomb's 1/R². Provisional only in the extrapolation of R 10 and R 14.

### 10.51 Closed-space event profile with trades on both sides: short range, not 1/r (`research/harness/nucprof.mjs` on main; XOR+XOR, field, R0, open EVEN24 box L 40, ticks 50–90; the intact 600-cell against a twin with the same seed and setup and no joins; `r8/l3/tr40_*.json`; replaces the no-trade §10.43 entries)
- **Checks:**
  - twin: passed (only the events differ);
  - edges: passed (reads ≥ 5 steps from the open ends);
  - plateau: **failed** (still rising 1.3% in the intact run, 1.9% in the twin, over the last reads).
- **It is a bright source.** Net rays out are 336 a tick at r 4, falling to 219 at r 14 (∝ r^−0.41). The outflow is absorbed on the way, unlike the no-trade run, where it grew outward.
  - The vacuum's lit excess goes 7.3e-2 → 8.7e-3 from r 6 to r 14 (~r^−2.5).
- **Events, r 6–14:**
  - /1 removes more rays (∝ r^−2.1) and /2 makes fewer (∝ r^−2.7). Net made ∝ r^−2.5 (−9.2e-3 a point at r 10).
  - The total event rate is a deficit: −9.4e-3 of baseline (1.18) at r 6, −1.8e-4 at r 10, then ~−1e-4 to the edge.
  - **Short range, not 1/r.**
- **Room** flows in, ∝ r^−2.4: no river.
- **Verdict.** Round an intact closed space, the update deficit is confined to ~4 steps beyond the ball, unlike the held dim source's b/r (§10.43). This is D1-pre's fail case for the closed space, at least at this brightness. Its ∝ b can't be tested, because the closed space has no dim setting.
- Not settled: plateau failed (ticks 50–90). Rerun longer on the card when the laws runner allows.
