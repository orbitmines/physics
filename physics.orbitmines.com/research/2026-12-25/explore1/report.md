# explore1: vacuum transfer, constant H, passive mass, third law (2026-12-25)

All runs are on the field (continuous level), EVEN24, in a closed box, from the settled vacuum (.197869), on editor HEAD 321fd51a in
the worktree `explore1-wt`. Brightness b is per way. Mass is `weighs` (what a body sends a tick, every lit way). "Hold off" means
`new Field(w, true)`, which is the rules' own push with no ν. Scripts and logs are in `explore1/s/`, and proposals in `explore1/prop/`.
Nothing is committed and the main checkouts are untouched.

Push readings compared (Field.ts `_sinks`, env `PUSHW` in the worktree):
- **c0, as written**: a body is pushed by the folds on its own boundary edges ("toward what would swallow its points").
- **c2**: a body is pushed only by the folds its own sent rays take part in, a step out. Each fold is weighted by the share of the
  ray there that the body sent.
- **c3**: c2, with that share counting what every body point along the line behind sent (the body is transparent:
  1 − (1 − sent)^depth). c3 is c2 for a point.

## Headline

| question | result |
|---|---|
| 1. Is the vacuum transfer the rotation-curve effect? | **No.** The transfer goes along v, not toward the mass. Any part set by the mass is linear in g_N (+4% radial, +15% tangential at β .24), not √(g_N a0). It is ~100× smaller than a0. With the hold off, the pull is Newton-like with no 1/R tail. It cannot replace the S hold. |
| 2. Creation on all ways, constant H | **Works on the field, exactly.** H = .2512 a tick, constant, and ρ∞ is untouched (.19787 every tick). a0/cH = 1 − A = .062 at every age. On the rays H is also constant on average but ~1.4–1.5× higher (.34–.38, noisy). Diff in prop/. |
| 3. Passive mass of extended dim bodies | **c3 fixes it.** a = F/m agrees across 1, 19 and 81 points to within 6–9% (6% in box 28), and is the same at every small b. As written (c0), WEP fails in the dim limit **even for a single point**: below b ≈ 1e-3 a way, every dim body is pushed away from a mass. |
| 4. The third law per body kind | **c3 restores it with the hold off:** imbalance 0.1–5% (up to 8% at the dimmest pair over a long window) for every pair of brightnesses, sizes and speeds. c0 breaks it worst in the dim limit (imbalance → 2.0). **With the hold on, both readings break it:** in steady state F_B/F_A = .507 against √(m_B/m_A) = .498, from the per-body ν. |

The most important finding is new and goes beyond the question asked. **The as-written push (c0) gives dim bodies a push that does
not scale with their mass.** It is the dark-body push, ∝ b_A and independent of b_B. Its effects:
- A dim body's acceleration diverges as 1/b_B: it reverses gravity below b_B ≈ 1e-3, whatever b_A is.
- It drags or drives a moving dark body.
- It breaks the third law.

Spec/dim-bodies.md says ordinary matter is dim, so c0 fails exactly where the theory must hold. Reading c3 removes the term by
construction (a body that sends nothing is pushed by nothing). It also fixes passive mass and momentum, all at once.

---

## 3. Passive mass (s/passive.ts)

The setup:
- A is a point at b .3 (and .05), at R 8 from B, in box 20.
- B is 1, 19 or 81 points at equal mass M, every lit way counted.
- F = force on B with A shining, minus A dark (over ticks 40–120); a = F/m_B.
- "dark" is the force on B at b 0.

| B | M | b per way | c0 a | c2 a | **c3 a** |
|---|---|---|---|---|---|
| 1 pt | .024 | 1.0e-3 | −8.4e-7 | −4.62e-6 | **−4.62e-6** |
| 1 pt | .24 | 1.0e-2 | −9.60e-6 | −4.54e-6 | **−4.54e-6** |
| 1 pt | .96 | 4.0e-2 | −9.57e-6 | −4.49e-6 | **−4.49e-6** |
| 19 pt | .024 | 5.3e-5 | **+1.59e-4** | −2.17e-6 | **−4.31e-6** |
| 19 pt | .24 | 5.3e-4 | +9.9e-6 | −2.13e-6 | **−4.23e-6** |
| 19 pt | .96 | 2.1e-3 | −2.26e-6 | −2.09e-6 | **−4.18e-6** |
| 81 pt | .024 | 1.2e-5 | **+9.19e-4** | −1.30e-6 | **−4.19e-6** |
| 81 pt | .24 | 1.2e-4 | +8.6e-5 | −1.28e-6 | **−4.12e-6** |

- **c0 dark push** (b_B = 0): +2.37e-7 on a point, +3.76e-6 on 19 points, +2.30e-5 on 81. It grows with surface and does not
  depend on B's mass.
  - A point flips sign at b_B ≈ 9.4e-4 under b_A .3, and ≈ 9.6e-4 under b_A .05, because the dark push is ∝ b_A, like the pull.
  - So under c0, **every dim enough body is repelled**, points included. fixes6 found the extended-body half of this. The point
    half is new: at b .001 a point falls at 0.09 of a b .01 point.
- **c2** removes the dark push, but passive mass then goes with surface: 81 points fall at .28 of a point.
- **c3** is the same within 9% in box 20 (bodies 1, 19 and 81 points: 4.62, 4.31, 4.19).
  - In box 28 at R 10 the spread is 6.4% (3.43, 3.27, 3.21e-6). The rest shrinks with the box, so it is partly the walls and partly
    the ball's near side at R ≈ 5.5.
  - b_A .05 gives the same within 7% (6.30, 5.88, 5.84e-7).
  - F is linear in b_B to 0.2% (−1.084e-7, −1.082e-6, −4.316e-6). So a is independent of b at small b, which is the dim-limit
    check.
- **Hold on** (transient: 120 ticks against HOLD 256):
  - c3: −1.35e-4, −1.32e-4, −1.26e-4 (7%).
  - c0: points −2.0e-4, but 81 points +3.8e-4 (pushed away; the hold amplifies the dark push).
- Active mass is not changed by c3, since A's field is the same. The pull on B is linear in b_A up to .05 (−2.81e-8, −1.16e-7) and
  12% superlinear at .2 (−5.22e-7). That last figure is a bright-body prediction, not the law.

**Proposed fix: c3** (prop/push-own-folds.diff, field only; dry-run applies to HEAD). It adds the reading
`carried: 'is pushed by what it sends'` without changing AS_WRITTEN; the user's choice is needed.
- A body is pushed toward the folds its own rays take part in, a step off its points.
- Each fold is weighted by the share of the ray there that the body sent. That share counts its inner points' rays, which come
  through it (G/S.2 transparency), as 1 − (1 − sent)^depth along the line behind.

Proposed G.ray /S.v comment:
> a body is pushed toward where what it sends is swallowed - the folds its own rays take part in, as much of each as the ray there
> is its own (it is transparent, so what its inner points sent comes out too) - and goes a step once it has earned one: what is
> pushed is what it sends, which is its mass

This is the "pushed toward the folds its rays take part in" that dynamics.selfpush's step 3 already states. The code statement
`x.move` is unchanged; only the reading of "is pushed" changes.

**The rays (World) are not done.**
- c2 is local and one tick deep: the ray lit at (m, d) by /S.1 last tick is marked, and a meeting that takes it pushes its body by
  +d.
- c3 needs the mark to ride with a ray while it is inside the body that sent it. It is an owner only inside its own body, so
  check it against "carry must be local (no ray owners)" (memory levels-audit).
- In the diff the rays fall back to the old push.

**Costs and caveats:**
1. **Ḡ halves:** the pull on a point is −4.5e-6 against c0's cross term −9.6e-6.
2. **The law's shape is c0's from R 8 on.** Box 28, A at −9, hold off: c3 / c0 = .45, .43, .45 at R 8, 10, 12, and .61 at R 6.
   - So c3 is c0's far law at .45 the strength. It differs only in the near field.
   - Both fall faster than 1/R² past R 10 (R 14 is ~0 for both). That is the 60-tick settling, which is too short for the field's
     diffusion to R ≥ 12, not the law.
   - Box 36 (stopped after R 8) agrees with box 28 to 3–6%: c0 −1.12e-4 and −1.36e-4 (a R², R 6, 8), c3 −6.9e-5 and −6.2e-5.
3. **Near field, both readings:** the pull flips sign at R 2–4 (c3: −1.8e-4, +1.0e-5, −1.2e-6 at R 2, 3, 4; c0: +1.6e-3, −2.4e-4,
   +1.9e-5).
4. **Untested:** EM (XOR) under c3, and the GPU.

## 1. Vacuum transfer and self-acceleration (s/coast.ts, radial.ts, law.ts)

**(a) A lone body going at β, hand mass 2000 so β stays fixed, box 32 closed.** dp/dt along v; a_self = dp/dt over weighs.

| β | c0, b 0 (dark) | c0, b .005 | c0, b .08 | c3, b .005 | c3, b .02 | c3, b .08 |
|---|---|---|---|---|---|---|
| .05 | −2.17e-3 | a −1.80e-2 | | a −1.27e-4 | | |
| .10 | −1.45e-3 | a −1.17e-2 | a −4.7e-4 | a −9.7e-5 | a −8.7e-5 | a −4.3e-5 |
| .20 | +5.75e-4 | a +5.35e-3 | | a +1.8e-5 | | |
| .29 | +7.3e-4 | a +6.7e-3 | | a +5.4e-5 | | |
| .45 | +6.7e-4 | a +6.4e-3 | a +1.35e-3 | a +5.7e-5 | a +7.8e-5 | a +1.64e-4 |

(The c0 b 0 column is dp/dt, since a dark body has no mass. c0 b .25 gives +1.6e-4 at β .1 and +1.28e-3 at β .45.)

- **As written (c0), the transfer to a dim body doesn't scale with its mass.**
  - A dark body is dragged at β .1 (−1.45e-3 a tick) and driven at β .45.
  - Per unit of mass, a_self diverges as 1/b.
  - So it is not the same for all dim bodies, and it fails the dim-limit test outright.
  - The positive selfpush the theorem reports (b .25, β* .71–.89) is a bright-body effect. Dim bodies are dragged at small β.
- **Under c3 the transfer is universal at small b:**
  - a drag of ~1e-4 step/tick² below β ≈ .15;
  - a push of ~6e-5 above, up to β*;
  - b-independent as b → 0, to the 10–30% these points resolve.
- At galaxy speeds (β ~ 1e-3) both readings give drag. That would decay orbits, not hold them up.

**(b) Does going through the vacuum near a mass add a pull?**
- Setup: B is a point b .01 going along y at β .243, 8 from A. It is compared with B at rest at five places on the same path, A on
  minus A dark.
- c3, extra radial pull from moving / Newton pull at rest:
  - b_A .0125: +4.1%;
  - b_A .05: +3.9%;
  - b_A .2: +3.7%;
  - b_B .0025: +3.5%.
- So the extra is a **fixed fraction of g_N**: linear in the mass, not √(g_N a0). There is also a tangential push along v from A,
  about +15% of the pull, linear in b_A (4.4e-9, 1.8e-8, 8.1e-8).
- c0: −20% radial, plus its dark-term artefacts.
- For a rotation curve the extra would have to be √(a0/g_N) ≈ 100–160× the pull at R 8 (g_N ~ 6e-7 to 2e-6, a0 = .0156).

**(c) The rules' own pull, hold off, A b .05 / B b .01, box 28 (law.ts).**
- c0: a R² = −1.09e-4, −1.29e-4, −1.10e-4, −6.7e-5 at R 6, 8, 10, 12.
- c3: −6.8e-5, −5.8e-5, −4.8e-5, −3.0e-5.
- R 12 and up are not settled after 60 ticks.
- Neither has a far 1/R tail: √(|a| a0) would be 1.7e-4 to 8.6e-5, 30–150× the measured pull.

**Verdict.**
- The fold does move momentum in from the vacuum (under c0 even at rest, through the dark push). But what comes in is:
  - along v (a drag or push toward a preferred speed, with a vacuum rest frame);
  - or ∝ g_N (motion corrections of a few %);
  - or, under c0, ∝ b_other with no mass of its own.
- None of these is a pull toward the mass that goes as √(g_N a0). In size, the universal (c3) self-acceleration is ~1e-4, against
  a0 = .0156.
- A preferred speed would make all curves flat at one speed for every mass, against Tully–Fisher v⁴ ∝ M. At galaxy speeds it is a
  drag anyway.
- **It does not replace the S hold**, so no replacement is proposed.

## 2. Creation on all ways and a constant H (s/hubble.ts)

**The reading.**
- A point of the lattice stands for `density` points of space (World `density`, the field's `space`).
- "It expands on all its ways": each point of space it stands for makes room as one point does. So the room made at a point is
  proportional to the space it holds, both /1's room behind a leaving ray and /2's unfold room.
- This is also what an unbounded graph does: there a new point is a real point, which creates in turn. The closed box keeps it as
  density, which today makes no room of its own, and that is why growth is linear.
- Compared with G.ray /2: "where it lit them it is handed back a point". The code is unchanged (`x.unfold if x.lights_around`); only
  the meaning of "make room" changes, from one point to as many as it stands for.
- The other reading is one point per line lit. It raises the rate per point, but space would still grow linearly in t (H ∝ 1/t), so
  it does not give a constant H.

**Measured (box 10, settled start):**

| | field H(t) = (dV/dt)/V/D | rays | ρ |
|---|---|---|---|
| as written | .754 a point a tick: H = .0204, .0164, .0110 at t 16, 20, 30, = .754/(3(1+.754t)) | .79 ± .05 a point a tick, H .0108 at t 30 | .19787 |
| **all ways** | **H = .2512 at every tick** (V e^(0.56 t)) | H .31–.44 a tick (mean ≈ .37 box 10, .34 box 12), no decline | **.19787, the same every tick** |

- **ρ∞ is untouched exactly:** space and density feed nothing back into the rays or the field. On the rays the ρ sequence is
  identical tick for tick.
- On the rays the room is read off the tick as it began (`dens0`, order-free). An in-pass reading compounds within a pass and was
  order-dependent; that version is discarded.
- Rays and field differ by ~1.4–1.5× under this reading, against 5% as written. Room-making on the rays correlates with the space a
  point holds. This is unexplained, and is the first thing to check if adopted.
- **a0:** the hold's a0 reads `fresh` (room per point of space), which is unchanged at .0156. So **a0 / cH = (1 − A) = .062 at
  every age**, a constant. This answers round-5's "the ratio grows with the world's age". It is still not the observed ~.17.
- H = .25 a tick, so a tick ≈ 0.25/H0 ≈ 3.5 Gyr if H is H0. That is the old scale clash, unchanged.
- **Implementation note:** space grows as e^(0.56t). f32 holds it to t ≈ 150 ticks, and int32 density on the rays overflows at
  t ≈ 30 in box 10. Keep log(space) (or a per-tick factor) for long runs.

**Proposal:** prop/creation-on-all-ways.diff (applies to HEAD).
- Field.ts `_space`: `space += more * space`.
- Kernel.ts: unfold and grow make `dens0` room, with dens0 snapshotted at the tick's end (`_room`); vocabulary updated.
- World.ts: init.
- G.ray /2 comment: "... with none to hand back it makes room, as much as all the space it stands for, since every point of that
  space expands on its ways: space grows by a share of itself, a constant H".

## 4. The third law per kind of body (s/third.ts, third2.ts)

Setup: A at −4, B at +4, box 20. F on each = both shining, minus that body alone with the other dark. Imbalance = (F_A + F_B) / mean
|F|.

| pair (b per way) | c0 off | **c3 off** | c0 on | c3 on |
|---|---|---|---|---|
| points .04 / .01 | −.012 | **−.030** (long −.032) | .78 (long .655, F_B/F_A .507) | .45 (long .654, F_B/F_A .507) |
| points .01 / .0025 | .175 | **−.017** | .175 (hold off by the pushg floor) | −.023 |
| points .004 / .001 | 1.78 | **.005** (long .080) | 1.78 (long .70) | −.006 (long .13) |
| points .04 / .001 | 2.00 (B pushed away) | **−.051** | 2.00 | .44 |
| points .01 / .01 | −.035 | **−.001** | −.155 | −.001 |
| 19 pt M .96 / point .01 | −1.24 | **−.054** | −1.94 | 1.47 |
| 81 pt M .96 / point .01 | −2.00 | **−.050** | 1.57 | 1.82 |
| point .04 / point .01 going β .1 | .089 | **−.014** | 1.86 | 1.55 |

"Long" means ticks 300–500. Hold-on runs of 100 ticks are transient (HOLD 256).

**The pattern:**
- With the hold off, how much the third law fails is set by the **dark push**, not by how a body moves:
  - under c0 it grows as the bodies get dimmer at a fixed ratio (.012 → .175 → 1.78);
  - it grows with surface (19 and 81 points);
  - moving at β .1 adds little.
- Remove the dark push (c3) and every kind of body (point, extended, moving, any brightness) balances to ≤5%. The residual grows
  with the mass ratio (0.1% equal, 2–3% ratio 4, 5% ratio 40).
- So the imbalance is the same mechanism as question 1's dark-body transfer (momentum from folds on what a body doesn't send). It
  doesn't depend on motion, and goes away with c3.
- With the hold on, the remaining break is the **per-body ν**:
  - in steady state F_B/F_A = .507 against √(m_B/m_A) = .498, under both readings;
  - it is a body-kind dependence only through mass;
  - it is the hold's, not the vacuum's;
  - and it's not momentum taken from the vacuum by motion.
- The user's idea that kinds of bodies differ by how they move through the vacuum did not show up: speed changes the balance by
  ~1%.

## Long windows with the hold on (ticks 300–500)

- c3: .01/.01 balances (−.002).
- 19 pt / point: F_B/F_A = .311 (c3) and .288 (c0), against √(m_B/m_A) = .498. An extended body is held more than its mass says.
- The dimmest pair (.004/.001): F_B/F_A = .878 (c3); under c0 the hold is mostly off there (critic round 9's floor).

## Files

- s/lib.ts: the harness.
- s/passive.ts: question 3.
- s/coast.ts, s/radial.ts, s/law.ts: question 1.
- s/hubble.ts: question 2.
- s/third.ts, s/third2.ts: question 4.
- Logs: s/*.log.
- prop/push-own-folds.diff: c3 as a reading. Field only; AS_WRITTEN is kept, and the rays fall back to the old push.
- prop/creation-on-all-ways.diff: question 2.
- The worktree's Field.ts, Kernel.ts and World.ts carry env-flag versions (PUSHW = c0/c2/c3, CREATE = all) used for the runs.
