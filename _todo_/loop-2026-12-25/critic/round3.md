# Critic, round 3 (2026-12-25)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/critic3-wt (editor HEAD 9f0f1403, detached, fixer/fixes1.diff applied, node_modules symlinked).
Scripts and logs: /tmp/claude-1000/s/682900924797/scratchpad/critic3/s/
CPU only. Field = `new Field(w, true)` (sent, ν off) unless marked ν on. Wrapped boxes. Every number was run, unless it is marked "read off".

None of these repeat rounds 1–2. Ranked by severity.

---

## 1. FATAL: Newton is a property of EVEN24, not of the rules. Change the ways and the exponent, the isotropy and Ḡ all change

**Claim.**
- spec/answers.md (11-26): "DEG shouldn't matter for the shape right? only for the scale."
- Article (Physics.tsx): "nobody wrote down 1/R² anywhere … it is just what one kept current through ever bigger spheres comes to." Also "the pull is the same along an axis, a face diagonal and a body diagonal to ±15%".
- The rules (G.ray) name no geometry.

**Where.**
- Geometry.ts: EVEN24 is built so that Σx⁴ = 3Σx²y² ("heading carried alike every way").
- Every theorem and preset runs on EVEN24.

**Test** (`pull.ts`, `flow.ts`, `rho.ts`, `pullfine.ts`).
- Setup: the same rules and readings, mixed pull, box 20, b=.04, Ewald-corrected K = γR²/images.
- If the pull were Newton, K would be one constant across R and direction.

| geometry (W) | ρ∞ | κ | K(4,0,0) | K(6,0,0) | K(8,0,0) | K(4,4,2) R=6 | K(4,3,0) R=5 | what it does |
|---|---|---|---|---|---|---|---|---|
| CUBIC6 (6) | .430 | .296 | 0.61 | 1.00 | 1.24 | **0.0014** | 0.0063 | falls as ~1/R along an axis; the diagonal is 700× weaker |
| FCC12 (12) | .314 | .291 | 0.080 | — | 0.0080 | — | — | 10× drop from R 4 to 8 (exponent ≈ 5.3) |
| CUBIC18 (18) | .243 | .321 | 0.055 | 0.041 | 0.035 | 0.079 | 0.040 | exponent 2.65; diagonal 2× the axis |
| **EVEN24 (24)** | .198 | .355 | 0.071 | 0.074 | 0.069 | 0.074 | 0.067 | flat to ±5% |
| CUBIC26 (26) | .186 | .371 | 0.0005 | 0.0051 | **−0.018** | 0.23 | 0.12 | erratic; **repels** at R=8 |
| no lattice: `ways` 24, fine 2 | .198 | — | 0.027 (R 4) | — | — | — | — | K 0.064, 0.030, 0.027, 0.022 at R 2–5 (≈ R^-2.6) |
| no lattice: `ways` 48, fine 2 | .115 | — | 0.112 (R 4) | — | — | — | — | K 0.218, 0.126, 0.112, 0.101 at R 2–5 (≈ R^-2.4) |

FCC12's "—" cells: only the even sublattice exists (Space.ts grows the points the ways reach from the origin). A body put on an odd site is silently not placed, so its pull is exactly 0. See item 8.

Notes on the lattice-free rows:
- They run in a box of only 12 steps (L = 12). At R=5 the image correction is 0.53, so treat them as indicative.
- At the same W=24 they still give a K 2.7× below EVEN24's, and a K that keeps falling.

**What the runs say.**
- **ρ∞ depends only on W.** This part of the article is true: CUBIC6 = HEXAGON6 = .430160 and BCC8 = SQUARE8 = .383838.
  - It follows that "a fifth lit" is a choice of W, not a result. ρ∞ is .57 at W=2 and .43 at W=6.
- **The force law depends on more than W.**
  - Its exponent runs from ~1 to ~5.
  - Its anisotropy runs from ±5% to 700×, and it changes sign.
  - Ḡ = K/(DEG²(1−ρ)κ) runs from 4.5e-4 (EVEN24) to 0.165 (CUBIC6 axis) to 2.3e-4 (CUBIC6 diagonal).
- So 1/R², Ḡ, the isotropy, and everything built on them (the metric, a0, SPARC, the shell theorem) belong to one hand-designed set of ways. The only lattice-free space tried does not reproduce them either.
- "DEG shouldn't matter for the shape" is false for the pull.

**What a fix must do.**
- Derive, from the rules, why the ways must satisfy the fourth-moment condition. Alternatively, show that the lattice-free `ways` space converges to K = const as ways → ∞ and fine → ∞ (box ≥ 6R), with a Ḡ that converges.
- Until then, state the result as "on EVEN24".

---

## 2. FATAL: momentum is not conserved. The third law fails by 41–93% with ν off, an unequal pair drives itself, and the field drops emission recoil

**Claim.**
- Article: "since it's a local thing, every star held by what it meets, it's equal and opposite."
- Round 1 checked only the angular momentum of the rays.

**Tests.**

(a) Third law: `third.ts`, box 16, both bodies free with mass 2000 given by hand (so they barely move), pushes over ticks 30–90.

| b_A | b_B | R | ν | F_A | F_B | (F_A+F_B)/max |
|---|---|---|---|---|---|---|
| .04 | .25 | 6 | off | +1.46e-5 | −0.86e-5 | **41%** |
| .25 | .04 | 6 | off | +0.86e-5 | −1.46e-5 | −41% (mirror, as it should be) |
| .04 | 1 | 6 | off | +9.9e-5 | −0.65e-5 | **93%** |
| .04 | .25 | 6 | on | +9.2e-3 | −6.7e-3 | 28% |
| .04 | .04 | 6 | on | +3.09e-3 | −3.09e-3 | 7e-5 (equal bodies are fine) |

- The dim body is pushed up to 15× harder than the bright one. That is not the per-body ν factor (the audit's point): it holds with ν off.
- With ν on, the forces are 600× larger than with ν off, because every lattice pull is deep in the root regime.

(b) Total momentum of rays plus bodies: `mom.ts`, `mom2.ts`, field, A at −3 and B at +3, Σ f0·offset_x plus the bodies' momentum and push.

| pair | bodies, per tick | rays, per tick | total, per tick |
|---|---|---|---|
| .04 & 1 | +9.2e-5 | **+7.7e-4** | +8.6e-4 |
| .04 & .25 | +6e-6 | +4.5e-5 | +5e-5 |
| .25 & .25 | 0 | −1e-7 | ~0 |

Momentum appears from nothing, and it grows linearly for 120 ticks.

**Cause (read off).**
- **Field.ts:248–252 (`send`):** a body lights `sent·(1 − f)` on each way, so a way already lit by the neighbour's rays takes less. Emission is therefore anisotropic next to another body, and the field applies **no recoil** for it. On the rays, /S.1 recoils every emitted ray exactly (`s.momentum - x.ray.along`). So the rays level has a body force the field level lacks, here ~100× the S.v pull on the bright body. This is a third rays≠field mismatch, beyond round 1 #6 and round 2.
- **/S.v (Field `_sinks`, Kernel move):** it pushes a body toward the folds it counts, but takes no momentum from the rays. So even on the rays the S.v part is unbalanced: the 41% in (a).

**What a fix must do.**
- The field must carry the recoil of anisotropic emission: −Σ_d sent·(1−f_d)·offset_d.
- The S.v push must be paid for by the rays it counts.
- Add a theorem that Σ(rays + bodies) momentum is conserved exactly, and a third-law check at b_A ≠ b_B.

---

## 3. FATAL (EM): no Coulomb law, no magnetism, no conductor. Charge sign is inert at every distance, and dark matter is invisible to fields

**(a) Coulomb fall-off** (`pull.ts`, TH=XOR, b=.1, box 20; K as above).

| R | 2 | 3 | 4 | 6 | 8 |
|---|---|---|---|---|---|
| like (+,+) | **−0.049** (repels) | +0.080 | +0.051 | +0.053 | +0.050 |
| unlike (+,−) | +0.017 | +0.134 | +0.108 | +0.093 | +0.077 |
| polarity-odd part (unlike − like)/2 | 0.033 | 0.027 | 0.029 | 0.020 | 0.014 |

- The sign-carrying part is a **screened Yukawa**: it falls by 2× from R 3 to 8, so ℓ ≈ 7. That is consistent with em.cloud's ℓ = 8.7.
- It is **smaller than the sign-blind attraction at every R ≥ 3** (the even part is 0.064–0.107), so like charges attract beyond R ≈ 2.5.
- The real F_e/F_g is ~1e36–1e39. Here the "EM" part is less than the gravity-like part.
- Round 1 saw only R = 4 and 6. The sign flip at R=2 and the screening are new.

**(b) Charge sign at short range** (TH=XOR+XOR, box 14). K for charges (+,+) against (+,−):

| R | 1 | 2 | 3 |
|---|---|---|---|
| (+,+) | 0.17315 | −0.19262 | 0.01410 |
| (+,−) | 0.17323 | −0.19273 | 0.01419 |

- The two are equal to 0.05–0.7% at every R, so charge sign does nothing even at contact.
- This contradicts the article's electron paragraph: "if it differs … in charge, it spends 3.5 to 4.3 times as long within two steps … if it's alike in both, it spends less". The field's mean force cannot produce that.
- That paragraph comes from 8 runs on the rays, with no error bar. It is either noise or a fluctuation effect the field lacks. Either way it is not a charge force.

**(c) Magnetism** (`mag.ts`, XOR+XOR, R=3, both co-moving along y with p = ±1008 on M=2000, so β = .45). F_x on B:

| charges | β=0 | β=.45 | β=−.45 |
|---|---|---|---|
| (+,+) | −1.837e-4 | −1.3629e-4 | −1.3629e-4 |
| (+,−) | −1.838e-4 | −1.3621e-4 | −1.3621e-4 |
| (0,0) | −1.986e-4 | −0.713e-4 | −0.713e-4 |

- There is a velocity-dependent force: −26% for charged bodies and −64% for neutral ones.
- It is the same for like and unlike charges to 0.06%, so there is **no q_A·q_B·v² term**: no magnetic attraction of parallel currents.
- The transverse F_y (4.5e-6) flips with v and is even in q, so it is self-push, not a Lorentz force.
- This follows the fixer's mirror argument, but it holds even with motion breaking the mirror.

**(d) Shielding** (`shieldem.ts`, XOR, + nucleus b=.5 at (−5,0,0), net polarity summed within 1 of (4,0,0), box 20).

| between | none | dark shell (66 points round the probe) | dark slab x=0 (400 points) | bright (−) shell, b=.2 |
|---|---|---|---|---|
| polarity at the probe | 0.25386 | **0.25386** | **0.25386** | 0.0402 |

- A body that sends nothing changes the field inside it by exactly zero: dark points are vacuum.
- Bodies' sending is set by hand (SourceSetup.bright/polarity) and nothing they receive changes it, so there are no induced charges. There is no conductor, no dielectric and no Faraday cage.
- Only a body that is told to send the opposite sign "screens".

**(e) Superposition** (`super.ts`, B held at the origin, two sources at (4,0,0) and (0,4,0)). The residue |F₁₂ − F₁ − F₂|/|F₁ + F₂| is:
- G: 0.28%, 0.87% and 1.9% at b_A = .04, .25 and 1. This is fine.
- XOR: **1.7% at b=.02**, and 6.9% at .1 and .5 for a like-signed test body. So polarity forces do not superpose to better than a few percent, even in the dim limit. That is minor next to (a)–(d).

**What a fix must do.**
- A conserved, unscreened charge flux (round 1 #3).
- A force odd in q_A·q_B that dominates the even part.
- A q_A·q_B·v_A·v_B term.
- Bodies whose sending responds to what arrives (induction).
- Each needs a rule choice from the user.

---

## 4. SERIOUS: no conserved energy. The force near a body has a curl (perpetual motion), and emission never costs a body anything

**(a) Circulation** (`curl.ts`, `edges.mjs`).
- Setup: A at the origin, b=.25. A held test body B (b=.04) is put at each lattice point of the square loop x∈[3,7], y∈[0,4], z=0. F = push(A on) − push(A dark), box 20.
- This is the field, so the result is deterministic.
- Γ = ∮F·dl (trapezoid), against the same loop and scheme on the Ewald 1/r² field:

| geometry | Γ/Σ\|F·dl\| | same for Newton (the discretisation) |
|---|---|---|
| EVEN24 | **−0.245** | −0.024 |
| CUBIC18 | −0.353 | −0.024 |

- On the far edges (x=7, y=4) the force is Newton-shaped: W/W_Newton = 0.00085 ± 3%.
- The circulation comes from R ≲ 4, where the force is:
  - **not monotonic**: F(3,0,0) = −3.7e-4, F(4,0,0) = −1.55e-5 (24× weaker), F(5,0,0) = −3.1e-5 (stronger than at 4);
  - **not central**: at (3,1,0), F_y = +3.0e-5 points *away* from the axis, where Newton has −0.031·scale.
- A body carried round this loop gains about 1.1e-4 per lap, so there is no potential energy within ~4 steps of a body.
- Every short-range structure lives in that region: the em.cloud, hydrogen's r < 9, a clump of bodies.

**(b) Emission is free (read off).**
- World.ts:175 and :190 are the **only** writes of `mass`. They happen once, at setup.
- A body sends b on every way for ever: Σ emitted rays grows ∝ t while its mass and brightness stay the same. Nothing it absorbs adds to it.
- So radiation carries no mass away, accretion adds none, and there is no E = mc² bookkeeping.

**(c) The vacuum is an unbounded heat bath.** Rays: ⟨p²⟩ grows without limit (round 1 #6). Field: it drives bodies to β* (round 2 #2). Taken together, there is no fluctuation–dissipation balance and no finite temperature a body can reach.

**What a fix must do.**
- Identify a conserved quantity (for example, ray count plus body energy) that /1, /2, /S.1 and /S.v keep exactly.
- Make emission debit the source.
- Show ∮F·dl = 0 to the discretisation on loops at R ≥ 2.

---

## 5. SERIOUS: bodies are hand-made rigid sets that cannot collide, cannot spin and cannot bind. Composite matter is impossible as the rules stand

**(a) What a body is (read off).**
- World.ts `SourceSetup`: a list of points plus a per-way brightness, polarity and charge, all given by hand. Nothing in G.ray creates, merges or splits a body.
- Kernel.ts:810ff (`move`): one momentum per source, and every point steps along the same `going[s]`. So it is rigid translation only.
- There is no spin, so no tidal deformation, no tidal torque and no angular momentum of bodies. An off-centre emission's x × d has nowhere to go: Σx×d over rays plus bodies is not conserved for extended bodies.

**(b) No contact interaction** (`bodies.ts contact field`). A (M=2000, β=.5) is aimed at B, which is free and at rest.
- A steps round B: (0,0,0) → (1,1,0) → (4,0,0), using EVEN24's (1,1,0) way once `advance` reaches 2048 while it is blocked.
- B keeps p = (0,0,0) for ever.
- No momentum is exchanged, so there is no collision, no pressure and no solid.
- Kernel `move` also lets `advance` grow without bound while a body is blocked.

**(c) Motion is quantised too coarsely to orbit** (`pairpush.ts`).
- The field moves a body only when `push` reaches a whole unit (Field.ts `_pushed`: `momentum += w` with |w| = 1).
- The slowest a body can go is 1/√(m²+1). At the masses the rules give, that is far above the orbital speed:

| body | m (rays a tick) | v_min | push a tick | ticks to the first unit | circular v needed |
|---|---|---|---|---|---|
| b=.25 point, R=2 | 6 | 0.164 c | **+5.0e-3 (repels)** | 200 | — |
| b=.25 point, R=4 | 6 | 0.164 c | −1.4e-4 | 7200 | 0.0068 c |
| b=1 point, R=4 | 24 | 0.042 c | −1.0e-3 | 995 | 0.0092 c |

- A one-point body at the rules' mass cannot orbit: v_min is 5–25× the circular speed.
- On the field, a free pair two apart stays frozen for 200 ticks (`bodies.ts pair field`).
- On the rays the same pair is flung apart: separation goes 2 → 4.6–9.7 by t=10 in 4 of 4 seeds, the random value for a box of 16, with |p| up to 26 on m=6, so v ≈ 0.97c.
- At R=2 the total force **repels**, so even a held clump at spacing 2 pushes itself apart.
- Every dynamics run hides this with `mass: 2000` given by hand (Survey.ts coast, sends, doppler, clock).

**What a fix must do.**
- A rule-level definition of a body: what holds its points together.
- Contact momentum exchange.
- Rotation.
- A momentum resolution at least ~1/v_orbit, derived and not given by hand.
- A bound pair at the rules' own masses on both levels.

---

## 6. SERIOUS (honesty): the article states as derived several things that the code and theorems contradict

Sources: orbitmines.com/src/routes/Physics.tsx, the [TODO] paragraphs.

| article says | status |
|---|---|
| "settles at about a fifth of every way lit" | true for W=24 only (#1). It is .43 at W=6 and .31 at W=12 |
| "every rule does the same on the rays as on the field … checked on … the sum of their polarities and charges" | the charge is not conserved (round 1 #3); the field drops emission recoil (#2) |
| "pulls them together by the product of what each sends, over the square of their distance. That's Newton" | only on EVEN24 (#1). The total force repels at R=2 (#5c), the third law fails by 41–93% (#2), and the source side goes as b^1.3 (memory, heading-flux fixer) |
| "a moving body's sendings bunch up ahead of it … Doppler … nothing to add" | the own-ray push is the wrapped box's own rays coming back, and is 0 in open space (fixer 2) |
| "the equivalence principle, for free … a feather and a hammer fall together" | dark bodies are pushed away, η ≈ 0.004/b (round 1 #1, fixer 1) |
| "that's Schwarzschild's metric"; "a ray passing a body is turned twice as much … refraction (G/t)"; "γ_PPN … this says exactly 1"; the shadow at ~2.6 r_s | the rules give B = A (γ = −1). Light diffuses and /t turns it **away** from mass (metric-from-rules). No mode propagates (round 2 #1). gravity.horizon and deflection should stand false |
| "That's not a new rule, it's just one way of filling in a freedom" (the a0 hold) | ν = √(¼ + a0 m/\|h\|) − ½ is MOND's simple μ, written by hand in Kernel.ts:741–800 and Field.ts `_pushed` (gravity-critique-audit 1) |
| "Newton, so the solar system doesn't change" | a residual of a0 does not fall off: Saturn 6.9″/century (audit 2) |
| SPARC "Nothing is fitted … off by 0.09" | it runs on the hand-written ν. a0 uses Friedmann's 1/√Ω_Λ and a fitted 0.83 rays a point (round 1 #9) |
| "it's equal and opposite, and we can run whole galaxies on it"; Milky Way 220 km/s, Andromeda bound | the third law fails (#2). One-point bodies at the rules' masses cannot orbit (#5c). The films rest on ν and on mass given by hand. a0 = .151 cH0 fixes the tick at ≈ 1.3 Gyr (audit 4) |
| "Newton's shell theorem is the rules'" | to 8.5%, on EVEN24 only (#1) |
| "the pull is the same along an axis, a face diagonal and a body diagonal to ±15%" | EVEN24 only. CUBIC18 is 2×, CUBIC6 700×, and CUBIC26 changes sign (#1) |
| the electron "differs … in charge … 3.5 to 4.3 times" | the charge sign changes the mean force by under 0.7% at R = 1–3 (#3b) |
| "This c̄ is light speed" | signals go 3 hops a tick (round 1 #5), and the bulk of a pulse does not move (round 2 #1) |
| "Every ray goes at c, but only the front of the pull does" | stated honestly |
| em: "a field with a range is what a photon with mass would give" | stated honestly |

Honest and true as written:
- "the settled vacuum depends only on how many ways a point has, not on how many dimensions" (#1);
- the gravity.waves and self-push caveats;
- "two held clocks … would see no shift". Note that this contradicts the gravity.metric clock slowing, which the same article claims.

**Fix.** Each row needs either a theorem that stands or the sentence cut back. Cutting it back is what the fixer2 registry diff does for the theorems; the article text has no counterpart yet.

---

## 7. MINOR: the cosmological scale and the momentum quantum together leave no regime where a single body is Newtonian

This is derived from #5c and round 1 #4.
- Newton needs g_N ≫ a0 (0.0156). For a one-point body that only holds at R ≲ 1, and there the force repels (#5c) and has a curl (#4).
- Where the force is attractive and Newton-shaped (R ≥ 5), v_orbit < v_min.
- So there is no R at which a rules-mass body is Newtonian, attracted and able to orbit.
- This is minor only because it follows from the items above.

## 8. MINOR (code)

- **Space.ts (FCC12, or any lattice whose ways skip sites):** a source whose `at` names a point that doesn't exist is dropped silently (`selected` ignores `index = −1`). Its pull is 0 with no warning, so FCC12 runs at odd sites read as "no gravity". It should be an error.
- **Kernel `move`:** `advance` accumulates while `blocked`. A blocked body then takes EVEN24's first matching diagonal (the (1,1,0) way, index 0) as soon as advance ≥ 2048. So a body moving along +x makes ±y excursions whenever it is blocked, and its path depends on the way order. A one-way order is not its own mirror image, which is the same class as fixer 1's steering bug.

---

## Checked and not a hole

- **ρ∞ depends on W only**, as the article says: LINE2 .5698, SQUARE4 .4886, HEX6 = CUBIC6 .4302, SQUARE8 = BCC8 .3838, FCC12 .3136, CUBIC18 .2432, EVEN24 .197869, CUBIC26 .1863. It is the same from starts .02 and .6.
- **G superposition in the dim limit:** 0.3% at b=.04.
- **gravity.superposition's shell interior** is measured off-centre (d = 2, 3), not at the symmetric centre, so the test is fair.
- **The third law for equal bodies:** 7e-5.

## Processes

All of the critic's own PIDs are listed in critic3/s/pids, and all have exited. Nothing is left running.
