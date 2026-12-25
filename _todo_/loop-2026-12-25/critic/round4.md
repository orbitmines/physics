# Critic, round 4 (2026-12-25)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/critic4-wt (editor main b7831819, detached, node_modules symlinked).
- The only edit there is languages/JavaScript.ts `kernel()`. It is a thread-order switch gated on env `ORDER` (reverse or shuffle), used by s/order.ts. Without `ORDER` it is a no-op.
- Scripts and logs are in /tmp/claude-1000/s/682900924797/scratchpad/critic4/s/.
- CPU only. "Field" means `new Field(w, true)` (ν off). Boxes are wrapped (`closed`) and on EVEN24.
- Every number below was run, except where marked "read off".

None of these repeats rounds 1–3. Ranked by severity.

---

## 1. FATAL: H and a0/cH rest on field-only bookkeeping. The rays contradict it in kind and in number

**Claim.**
- derivations a0.empty: a0/c̄H = (1 − χ)·g₊/g_net = (1 − .938)·.754/.284 = .165, with H = g_net/D, "what is left once the folds of (G/1) take theirs".
- a0.measured: .151 c̄H0.
- spec/answers.md (12-23) itself says: "the field's growth bookkeeping has to be checked against the rays before H can be read." This was never done. Here it is.

**What the field counts** (read off Field.ts:165, :169):
- `space += much + grew` is the would-be room.
- `lost += aim/2`, where `aim = 2·fold-table` is the share of a way that meets.
- So `lost` counts meetings, and g_net = space − lost.

**What the rays do** (read off Kernel.ts:602 `swallow … _fold`: `density[n] = density[n] + density[v]`):
- A fold moves the swallowed point's space into the hub. **No space is lost.**
- Space (Σ density over standing points) only ever goes up.

**Run** (s/grow.ts, grow2.ts, grow3.ts; empty vacuum, start .197869, after 40 ticks):

| per site, per tick | rays (N 8 / 12 / 16) | field |
|---|---|---|
| Σ density rises (space made) | **.7952 / .7963 / .7967** | g₊ = .7537 |
| folds actually taken (folded_at, same-tick hand-backs included) | **.0554** | lost = **.4698** (8.5×) |
| standing points, net | −.0002 / .0000 / −.0001 | — |
| net growth | **.796** (space never decreases) or **0** (standing points) | g_net = **.2839** |

- Σ density per site is exactly linear in time: 17.18, 33.11, 48.97, 64.73, 80.89, 97.08 at t = 20…120.

**Consequences.**
- On the rays, "what is left once the folds take theirs" is either the gross growth or zero. It is never .284.
  - With the rays' numbers, g₊/g_net ≈ 1, so a0/c̄H = (1 − χ) ≈ **.062**, not .165.
  - With standing points, g_net = 0, so H = 0 and a0/c̄H is undefined.
- The factor 2.65 (= .754/.284) that brings a0 into the measured band is a field quantity with no discrete counterpart. That breaks the "all levels agree" requirement at exactly the number the SPARC and Milky Way claims rest on.
- **H is per lattice site, not per unit of space.** Space grows linearly on both levels (the rays measure it; the field's `space` counter is linear per site). So V(t) ∝ (1 + .8t), and the fractional rate (1/3)·V̇/V → **1/(3t)**.
  - The rules make a decelerating, coasting volume, not a constant (de Sitter) H_Λ.
  - Under the theory's own "infinite past" assumption (answers §6), H = 0.

**What a fix must do.**
- Define H from a quantity both levels have: Σ density, or standing points.
- Show it is a constant fractional rate, not one per site.
- Recompute a0/c̄H from the rays' fold and growth counts, and add a rays-vs-field test of g₊, the folds and g_net.

---

## 2. SERIOUS: a0.measured depends on how the matter is laid out, not on how much there is

**Claim.** a0.measured lays bodies on every other point of every other row (a crystal of spacing 2, one point in 8) in a 4³ box. It reads H/H_empty and a0/c̄H by "rays a point", and takes the brightness where H/H_empty = 1/√Ω_Λ = 1.208.

**Run** (s/matter.ts; field, the derivation's own formulas, the same mean rays a point laid out differently):

| layout | rays a point | H/H_empty | a0/c̄H |
|---|---|---|---|
| spacing 2, 4³ (derivation) | .15 / .30 / .60 / .90 | 1.045 / 1.088 / 1.163 / **1.220** | .160 / .157 / .152 / **.151** |
| spacing 2, 8³ | .15 / .30 | 1.045 / 1.088 | .160 / .157 (box-independent, good) |
| spacing 3, 12³ | .15 / .40 / .60 / .89 | 1.042 / 1.089 / 1.102 / **1.079** | .161 / .158 / .161 / **.172** |
| spacing 4, 8³ | .075 / .15 / .30 / .375 | 1.021 / 1.035 / 1.045 / 1.042 | .163 / .162 / **.164** / .166 |

- At equal mean matter (~.9 rays a point), spacing 3 gives H/H_empty = 1.079 against 1.220. The H is **not monotonic** in brightness: it falls from 1.10 to 1.08.
- Spacing 3 and 4 **never reach 1/√Ω_Λ** with b ≤ 1, so a0.measured is undefined for them.
- The sign of the trend flips. On spacing 2, a0/c̄H falls as matter is added (.165 → .151). On spacing 4 it rises (.162 → .166).
- So ".151 c̄H0" is a property of the chosen crystal at spacing 2, which is exactly the near-field range where the force has a curl and repels (rounds 3–4). Real matter is clumped, and the more clumped, the less H rises.

**What a fix must do.**
- Either derive why spacing 2 is the world's layout, or define a0.measured on an observable that does not depend on the layout.
- Report the spread over layouts as the uncertainty.

---

## 3. SERIOUS: a lopsided body at rest pushes itself. It is a reactionless drive, stronger than gravity at 7 steps

Round 2 found self-push for moving bodies, and round 3 found momentum lost between pairs. This is new: an **isolated body at rest** accelerates itself because of its **shape**.

**Run** (s/shape.ts, s/shape2.ts; field, one free body, mass 2000, b = .25 on every way of every point, box 20):

| body | momentum at t = 30, 60, 120, 240 (x) | y, z |
|---|---|---|
| point, or a pair of points | 0 | 0 |
| L (5 points, arms +x and +y) | +0.05 along (1,1,0) at t = 120 | |
| wedge (9 points, apex at 0, opening to +x) | **+0.0137, +0.0444, +0.105, +0.226** | < 4e-7 |
| the same wedge mirrored | −0.0137, −0.0444, −0.105, −0.226 | |
| wedge + a b = .25 point at (0,7,0) | x as above; y: 4.0e-3, 9.2e-3, 1.95e-2, 3.99e-2 | |

- The self-force is ≈ **9.4e-4 a tick, constant for 240 ticks**. The pull from a b = .25 point 7 steps away is ≈ 1.7e-4 a tick, so the body's own shape pushes it **5.5× harder** than its neighbour's gravity.
- It is not emission recoil: the sending is uniform, so `_recoil` gives 0. It is /S.v counting folds of the body's own rays at its boundary. The user allows a body to feel its own rays (torus), but this makes a free body's momentum non-conserved at rest, with a direction set by its shape.
- Rays: 4 seeds × 120 ticks give per-seed momenta of ±40 (round 1's random walk), so 0.1 cannot be resolved. This is **field-only**: a rays check needs ~10⁵ seed-runs, or a variance-reduced estimator.

**What a fix must do.**
- Either show the self-push is a box artefact (it isn't: it is linear to 240 ticks), or add a theorem that a free body's momentum is constant for any shape.
- That needs /S.v to be paid for by the rays (fixes3: "no reading pays it").

---

## 4. SERIOUS: the waiting-body fix (b7831819) freezes bodies in contact forever. A body at rest keeps sending as if moving, and the source list decides who wins

**Run** (s/collide.ts): two equal bodies, mass 2000, b = .25, thrown head-on at p = ±1000 (β = .45) from x = ∓3.

| level, list order | t = 5 | t = 10 … 60 |
|---|---|---|
| field, [A, B] | A −1, B +1 | **A −1, B 0 for ever**; p_A = +1000 → +1002, p_B = −1000 → −1002; stand **915/1024** both |
| field, [B, A] | A −1, B +1 | **A 0, B +1 for ever**: the same, mirrored |
| rays, [A, B] | | A −1, B 0 for ever; p ≈ ±1000 (drifting 991–1008); stand 914–917 |
| rays, [B, A] | | A 0, B +1 for ever |

- **(a) They never come apart.** There is no exchange, no rebound and no exchange of momentum. Round 3 #5b already had "no contact interaction"; what is new is that the fix makes the freeze permanent. A body's momentum, kept at full value while at rest, is momentum with no motion. The momentum also **grows while stuck** (+2 in 60 ticks on the field), because the pull keeps adding and nothing ever spends it.
- **(b) A body at rest sends 11% less.** `stand = m/√(m²+p²)` uses p, not motion (Kernel.ts:829). A stuck body at v = 0 sends .894 of a body at rest, so its mass and gravity are lower and its clock is slowed with no motion.
  - This breaks the premise of **gravity.clock**: dτ/dt = m/√(m²+p²) = √(1−v²) assumes v = p/√(m²+p²).
  - In a clump held by gravity, the momentum would grow without bound and stand → 0: pressed bodies go dark.
- **(c) The list order decides the contested point.** In `_claim` (Kernel.ts, `best = max(best, s + 1)`), "the one counted last has it". In a mirror-symmetric collision the later-listed body takes (0,0,0), and swapping the list mirrors the outcome. This is the same class as fixer 1's steering tie-break, now in the body contest.

**What a fix must do.**
- Break the claim tie by a draw, not by index.
- Decide what a blocked body does with its momentum (a contact rule is the user's choice).
- Set `stand` from the motion actually made, or show why a blocked body should send less.

---

## 5. SERIOUS (honesty): 28 of the article's theorems are the old setup's, all marked standing, derived on rules G no longer has

**Where** (read off):
- gen/site.ts:33–34 copies every theorem in gen/notation/old.json that the editor doesn't derive into the article's registry. It keeps `standing` and prefixes `about` with "the old setup's, not derived again".
- s/oldthm.ts: the editor derives 37 theorems (all standing; fixer 2's `fails` registry is still not applied), and **28 more come from old.json, all `standing: true`**:
  - transport.exchange, vacuum.lean, gravity.expansion, space.recession, gravity.arrivals, gravity.reach, gravity.falloff, vacuum.record, transport.screened, lattice.counting, transport.speed;
  - gravity.absorbing, gravity.full, rotation.flat, gravity.suppression, gravity.shadow, force.range, gravity.coincidence, gravity.index, gravity.doppler, gravity.bending;
  - rotation.keplerian, galaxy.point, gravity.schwarzschild, gravity.einstein, gravity.motion, gravity.sign, galaxy.many.
- The user's 12-23 answer allows keeping old theorems "only if it makes sense to keep them story-wise". That does not cover a standing flag on premises that are now false.

**Their premises against the current G.ray** (editor physics/theories/G.ray):

| old theorem's step | current rules |
|---|---|
| "shells-3-3: 8 exits", BCC8 (lattice.counting, gravity.reach, gravity.sign …) | EVEN24, 24 ways, two per face neighbour |
| ρ∞ from (ρ² + 1 − ρ)^DEG = ρ² (force.range, gravity.sign) → .354 on BCC8 | /2 is `unfold if lights_around`, /t Refraction exists; ρ∞ = .197869 |
| ARRIVAL rule /4, CREATION on `Vertex{neutral}` (most of them) | no /4; creation is gated differently |
| TRANSPORT `momentum += cells.first.sinks * mass*(1-2u)/standing(u)` (gravity.absorbing, gravity.sign) | /S.v is `x.move` with fold pushes (`is pushed`) and the ν hold |
| "EMISSION is gated on not(moving), so it shines on 1 − β of its ticks" (gravity.doppler, gravity.sign) | /S.1 sends on `stand = m/√(m²+p²)` |

**Direct contradictions with runs on the current rules.**
- **gravity.sign**, "the sign of the force = 1 … never below 0". Against it: the total force repels at R = 2 (round 3 #5c, +2.0e-3 at box 28), dark bodies are pushed away (round 1 / fixer 1, η ≈ .004/b), and force.short's own "they push apart".
- **Three different a0 derivations are shown side by side:**
  - old rotation.flat: a0 = σFρ²ω(2 − 2ρ)/(D(2n_f + 1));
  - old gravity.coincidence: a0 = vH_Λ off ρ∞ on BCC8 (the physics repo's G.ray says a0/cH_Λ = 1/(1 + DEG) = 1/9);
  - new a0.measured: .151 c̄H0.
- **gravity.schwarzschild / gravity.einstein / gravity.shadow** stand beside the editor's gravity.metric. Round 3 #6 and metric-from-rules give B = A on these rules.
- The physics repo's branch one-kind-of-ray has 79 generated theorems/ from 2026-12-18 (commit 33dad5bc). All are on that same old G (implementation/physics.ray/theories/G/G.ray: BCC8, no /t, /S.2 Attenuation). None reflects the trade-model G that the editor runs since 12-22.

**What a fix must do.**
- In site.ts, set `standing: false` (or "not checked on these rules") for every old theorem, and drop or flag those whose conclusions the current rules contradict (gravity.sign, rotation.flat's a0, gravity.coincidence).
- Mark the physics repo's theorems/ as the old G.

---

## 6. MINOR: XOR+XOR's `came` is written last-writer-wins, so the world's lists depend on the thread order

Run: s/order.ts and s/order2.ts. The world was hashed every 10 ticks over 30 ticks, with threads forward, reversed and shuffled.
- **G: identical hashes in all three orders.** The order-free claim holds.
- **XOR+XOR: the hashes differ.** The only list that differs is `came` (539 of 24 000 entries). It is set at Kernel.ts `land`, `came[to] = r + 1`, when steering lands two rays on one way.
- Lit counts and momenta are identical, and `came` is read only under `meets: 'on a point too'`, which is not AS_WRITTEN. So there is no effect now. It is a cross-machine (GPU) nondeterminism the moment that reading is used.

Fix: write `came` as a max (or a sum), as the other put-aside lists are.

---

## Checked and not a hole

- **Field order-freedom:** with EVEN24's ways permuted (s/perm.ts), the lit field per point agrees to 2.5e-7 of 8.7. Mirror and axis-swap symmetry of a one-body field hold to 3.9e-7.
- **The snap to the nearest point changes no preset:** s/snap.ts (log s/snap.log) checked all 122 presets, and 0 name a place that is not a point.
- **`_recoil`:** zero for any body that sends alike on every way, whatever its shape. The wedge's self-push (#3) is /S.v, not recoil. Fixer 3's beam check stands.
- **Hydrogen:** nothing new beyond round 2 #3–4. gen/orbitals.ts sets scale = INNER/first node, so the innermost node sits at 1.8 (got 1.75) in all 8 states that have nodes. That is the per-state scale round 2 reported. Y_lm and the radial target are inputs; the fit's residual is 1–15%.
- **Cross-language determinism:** covered by the existing "every language gives the same world" test, which passes after fixer 3's rename. The GPU was not run (CPU only).

## Processes

- Mine were: the first snap scan (killed by its own `timeout`, exit 143), the second snap scan (finished), and foreground runs. None is left running.
- The worktree's languages/JavaScript.ts patch is env-gated. Remove the worktree with `git worktree remove --force /tmp/claude-1000/s/682900924797/scratchpad/critic4-wt`.
