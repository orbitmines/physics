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
  - The likely reason (read in the code, not isolated by a run) is in Field.ts: `_turn`/`_mean` replace a turned ray's share by the mean over all ways. On the rays a turn goes along a folded way "still heading as it was" (Kernel.ts `turn`).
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
- **Field fix (no decision needed):** Field.ts `_turn` should keep heading on a turn as the rays do (a turned share goes onto folded ways keeping its way's heading, not into the all-ways mean). It is invisible with every rule on.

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
The rules obey CHSH ≤ 2, against S = 2.42 ± 0.20 (Hensen et al. 2015) and 2.0747 ± 0.0033 with space-like separation (Storz et al., Nature 617, 265, 2023). The only escapes are:
- a seed hash chosen to correlate, which is superdeterminism and not a rule;
- links that carry rays, which signal.

**Q-R7 (for the user).** Which escape, if any, should the theory take?
- (a) Accept that the rules are a local hidden-variable theory, and state in the article that they can't reproduce entanglement.
- (b) Look for a non-local structure that doesn't signal. In an automaton that is impossible by the argument above: any link that carries anything can signal.
- (c) Superdeterminism: the coins are not free, they are a function of the whole state. That is a rule change to (ii): `rnd` would read the state.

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
- Elements: the shape result is Rumer–Fet's structure with a geometric doublet. Cite it; the exception test points the right way but is weak (4 periods).
- Hydrogen: no well. The screened-pull prediction is written down.

---

## Cheap items (critic's "not in the top 8")

### #24, shielding to a bound (arithmetic, no run)
**Inputs:**
- gravity.shielding: s ≈ 0.52·b_C for a point C (dim).
- For a body of depth 2R points along the line, thin limit: s ≈ 0.52·b·2R. This assumes shielding adds along a line, which is not checked.
- LLR's Majorana-type bound (Eckhardt, PRD 42, 2144, 1990): the Earth's shielding of the Sun's pull on the Moon, as a fraction, ≲ 10⁻¹¹, the critic's figure. So **b_E·R_E ≲ 10⁻¹¹**.

**Mass as sends:**
- Ḡ·m̄/R = GM/(c²R).
- For the Earth that is 7 × 10⁻¹⁰, with m̄ = 24·b_E·(4/3)πR_E³. So b_E·R_E² = 7 × 10⁻¹⁰ / (4.5 × 10⁻⁴ × 24 × 4.19) = **1.5 × 10⁻⁸**.

**Both together:** R_E ≳ 1500 steps, so **a step ≲ 4 km**, and b_E ≲ 7 × 10⁻¹⁵ a way.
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
