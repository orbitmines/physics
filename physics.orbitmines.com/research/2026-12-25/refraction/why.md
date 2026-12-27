# Refraction (/t) readings: what moves if /t is reworded (2026-12-27)

The user's question: "the point of [Refraction /t] was to spread from a discrete setting at 1/R². If that can be achieved locally in a different way which would recover QM you can change it. What else moves if it's changed."

Scratch only. Nothing here is in the rules, and no reading is adopted.
- The copy was `scratchpad/refraction/ed`, the editor app with its working tree as of 2026-12-27 11:50 (HEAD a3342437).
- An env switch `TREAD` picks the reading on both levels; the diffs are in `scripts/tread-Kernel.diff` and `scripts/tread-Field.diff`.
- The scripts are in `scripts/`. The small data was kept in the scratchpad's `refraction/data/`.

## §1 The readings, in plain words

- **R0, as written:** "a point trades two lit ways for two dark ones with the same sum, at random." The engine tries all 531 EVEN24 quads in one pass, each on its own even coin.
- **R1:** "… at most once a tick". On the rays, the pass stops after its first trade.
- **R2:** "… and a ray that was traded this tick is not traded again".
- **R3:** "… only where the two lit ways are opposite: a facing pair turned into another facing pair".
- **R4:** R1 and R3 together.
- **R5:** "a point tries one trade a tick: the first its order draws, on its coin".
- **R6(q)** (added by the coordinator): "a point, on a coin that comes up with chance q a tick, trades two lit ways for two dark ones with the same sum, at most once". R6(1) is R1, to the bit. The coin a point is a new parameter that no rule as written sets.

**On the field,** /t is a full relaxation to the max-entropy spread at the point's N and P. Each reading is approximated there:
- R1, R2, R5 and R6 relax a share μ of the way to the same target. μ = (1 − q_R)/(1 − q_R0), where q is a ray's chance of ending on its own way, from the kernel statistics (`trade.mjs`):
  - R1: .451;
  - R2: .866;
  - R5: .0122;
  - R6: .452 q.
- R3 and R4 get their own target: whatever is unpaired on a line stays, and the facing pairs spread evenly over the lines that are paired or dark (each way read on its own). R3 relaxes fully; R4 relaxes μ = .748.
- Every kind (polarity, charge) is kept exactly in all of them.

## §2 Turns per ray per tick, on the real kernel (`scripts/tag.ts`)

**Method:**
- Settle the rays' vacuum (EVEN24 box 16, wrapped).
- Copy the state into a twin whose /t counts its trades (TCOUNT, opt-in). The counter's buffer is read by other rules, so it must never be on during normal ticks; a first try that left it on gave wrong numbers, which are discarded.
- Run /t alone once.
- On XOR, tag one lit ray a point with polarity −1, the rest +1. The trade carries polarity first lit to first dark, so the tag is the ray.

| | R0 | R1 | R2 | R3 | R4 | R5 | R6 .5 | R6 .3 | R6 .15 | R6 .05 |
|---|---|---|---|---|---|---|---|---|---|---|
| gross moves a lit ray a pass (G, kernel) | 5.58 | .386 | .743 | 1.03 | .169 | .0122 | .196 | .118 | .058 | .021 |
| same, Monte Carlo (`trade.mjs`, ρ .198) | 5.63 | .389 | .747 | 1.21 | .199 | .011 | | | | |
| tag ends off its way / off its heading (XOR, ρ .21) | .83 / .79 | .41 / .39 | .72 / .68 | .21 / .20 | .17 / .16 | ~.01 | | | | |

- **The Monte Carlo is right** except under head-on (1.2× high).
- **The phase spectra stand on it.** A turn counted per trade move (T1) is 5.6 a tick as written. A turn counted only where a ray ends on another way (T2) is .83.
- EVEN24 has two ways a heading along each axis, so "off its heading" is a little below "off its way".

## §3 The table

The field level, unless marked "rays". Under R5 the field is unstable (§4), so its field numbers are not physics.

| check | R0 | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|---|
| vacuum ρ, rays box 24, 3 seeds | .1991 | .1946 | .2002 | .1877 | .1873 | .1894 (stable to t 500: .1893–.1898) |
| settling from a start of .02, rays, ticks to within 1% | 5 | 6 | 5 | 7 | 6 | 74 (rings early) |
| field vacuum stable (1e-3 bump) | yes | yes | yes | yes | yes | **no**: ×2 every 10 ticks |
| dim-mass shell flux R 6 / 10 / 14 (box 48 open, b .1, t 240) | .668 / .647 / .609 | .684 / .590 / .552 | .654 / .625 / .584 | 1.06 / .70 / .49 | 1.06 / .69 / .48 | (unstable) |
| still moving t 180→240 at R 12 | +.9% | +.1% | +.6% | +.6% | +.8% | — |
| isotropy at R 8, per-point excess × R²: axis / face / body | .055 / .056 / .051 | .057 / .079 / .031 | .053 / .056 / .048 | .47 / .17 / −.001 | .48 / .18 / −.001 | — |
| same at R 16 | .042 / .047 / .046 | .038 / .050 / .033 | .040 / .046 / .043 | .30 / .13 / −.006 | .30 / .13 / −.006 | — |
| Newton pull, two dim bodies (derive gravity.newton) | §6 | §6 | | | | |
| longitudinal heading diffusion Γ/k² (m 1, box 32 × 8 × 8) | 1.02 | 1.25 | 1.06 | 1.31 | 1.39 | 1.75 |
| shear ν = Γ_T/k² (m 1; m 4) | .154; .146 | .259; .176 | .174; .163 | .076; **frozen at .707** | .075; **frozen** | .134; ~.007 |
| rays ring cavity N 16: c, Q (m 1); ν | .32, 1.4; .24 | .22, 1.0; .25 | .24, .8; .35 | .29, 1.5; .99 | running | running |
| light train (S 4, 6 packets, x wrapped 160): heading kept; D; centroid at t 199 | 242.88; .92; 2.15 | 242.21; 1.08; 1.97 | 243.01; .95; 2.13 | 276.60; 1.28; 9.37 | running | running |
| polarity sender (XOR+XOR, box 20 open, t 120): shell p-flux r 1–8; p/(1/r − 1/10) r 2–8 | .90–1.18; .24–.31 | 1.29–1.64; .17–.22 | 1.0–1.3; .22–.28 | 1.36–1.81; .15–.20 | running | running |
| Coulomb odd part (like − unlike)/2, R 8, box 24 (+ = like repel) | +3.34e-6 | +3.49e-6 | +3.45e-6 | running | running | running |
| common push on B there | −0.99e-3 | −1.87e-3 | −1.20e-3 | | | |
| label body's self-push at β .1 (field, box 24, plateau dp/dt) | 2.11e-3 | 1.89e-3 | 2.09e-3 | 1.20e-3 | 1.18e-3 | wanders (unstable field) |
| P3 T1 phase: \|λ0\|; k² term | .068; none (dead in a tick) | .649; b/a ≈ 6, k .05–.4 | .709; b/a ≈ .9 | .726; ballistic | .768; ballistic | .894; only at k ≤ .01 (b ≈ 18, a 1.5–4), x ≠ diagonal |

**Notes on the table:**
- **Flux:** R 6–14 is the clean window in box 48. At R 18–20 the open faces bend every reading's flux, and R0 is still settling there.
- **The field's vacuum is uniform,** so its ρ is .197869 under every reading. The trade can't change a uniform state; ρ differs only on the rays, through correlations.
- **"Frozen" shear under R3 and R4:** the share of a cos(kx) shear held on lanes with no x velocity never relaxes, because head-on trades can't turn an unpaired ray. I checked this on the raw series; it is not a fit artefact.
- **R3's larger light-train heading:** the injection fills the +x way toward 1 at each packet, and under head-on trades the earlier packets' rays are still on it.

## §4 Refraction keeps the field's vacuum stable (`scripts/stab.ts`, `bump.ts`)

**On the field** (G, box 16 wrapped, settled), I raised one way by 1e-3 against an unraised twin and followed the summed difference by trade share μ:

| μ | 0 | .0122 (R5) | .05 | .1 | .14 | .2 | R6 .5 (μ .226) | R6 .3 (.136) | R6 .15 (.068) | R6 .05 (.023) |
|---|---|---|---|---|---|---|---|---|---|---|
| sum at t 0 / 50 / 100 | 1e-3 / .45 / 24.5 | 1e-3 / .25 / 7.3 | 1e-3 / .037 / .15 | 1e-3 / 4.6e-3 / 5.7e-3 (t 100) | 1e-3 / 2.0e-3 / 2.1e-3 | flat at 1.8e-3 | flat at 1.7e-3 | 2.1e-3 → 2.3e-3 | 1.6e-2 → 2.5e-2 | .15 → 2.6 |

- **The settled field vacuum is linearly unstable below μ ≈ .1–.14,** that is, below about .12 moves a ray a tick. The bump grows about ×2 every 10 ticks at μ 0 to .0122, until it reaches order 1.
- The k = 0 mode is neutral: one way raised at every point stays where it is. So this is a finite-k mode.
- This is why R5's field flux run blew up (shell values around −100): it is the instability, not a measurement fault.

**On the rays** under R5 there is no instability:
- The vacuum holds .1893–.1898 in every 50-tick window to t 500 (3 seeds).
- A fully lit 3 × 3 × 3 block (+520 rays, 8 seeds, box 20 wrapped) decays to noise (±10 in the block) within 5–10 ticks, as under R0. The field's growth rate would have reached about ×1000 by t 100.

**So the instability is the mean-field closure's.** Under R5 the field no longer stands for the rays: AGENTS.md's rule that the continuous level does the physics breaks for R5.

**R5's dim-mass flux on the rays** (`rayflux.ts`: b 1, which is bright and labelled so; box 32 wrapped; no twin, because two rays twins diverge at once and give noise of about ±40 a shell; 24 seeds, t 60–200): §8.

## §5 The editor's suite

**How it was run:** one test file at a time (`--test-concurrency=1`). At concurrency 4 the preset files take about 3 GB each, 8.7 GB in all, which is over the budget.

**Results:** §8.

## §6 The derive

`gen/derive.ts G` with `TREAD`, one reading at a time. It was paused 13:14–16:03 while SUM 6's derive held the machine. The diff of each derivations/G.md against R0, theorem by theorem, is made with `scripts/dmd.py`. Results: §8.

## §7 What each reading costs and gains

- **R0, as written:** the reference. It gives an isotropic 1/R² (shells flat to ±5% from R 6 to 14) and a stable field. But it trades a ray 5.6 times a tick, so a phase dies within a tick (T1) or diffuses (T0).
- **R1 (one trade a point a tick):** the only reading that keeps every check and gives the phase a k² term.
  - **Gains:**
    - turns drop 14× (5.6 → .39);
    - a k² phase term with b/a ≈ 6;
    - |λ0| .65.
  - **Costs:**
    - ρ on the rays drops 2.3%;
    - the shell flux falls 19% from R 6 to 14, against 9%;
    - face-diagonal lanes at short range: face/body 2.6× at R 8, 1.5× at R 16;
    - shear ν up 70%;
    - the common push on a polarity sender nearly doubles;
    - self-push down 10%.
  - **Kept:** polarity's unscreened 1/r and the Coulomb sign and size.
- **R2 (once a ray):**
  - **Gains:** almost nothing moves. It is closest to R0 on every check.
  - **Costs:** turns only fall to .74, and the phase gets b/a ≈ .9: no gain for QM.
- **R3 / R4 (head-on):** fail.
  - The flux falls 2.2× from R 6 to 14: the shell slope is about −1, a density of about 1/R³.
  - The excess runs on axis lanes with nothing on the body diagonals.
  - Part of the shear never relaxes.
  - Self-push drops 45%.
  - The phase is ballistic.
- **R5 (one coin a point a tick):**
  - **Gains:** the fewest turns (.012) and the best |λ0| (.894).
  - **Costs:**
    - the field's vacuum is unstable, so field = rays fails;
    - the rays' vacuum takes 74 ticks to settle;
    - the phase is ballistic down to k .01, with a k² term only past about 600 steps, where isotropy would also have to be tested.
- **R6(q), the sweep between R1 and R5:**
  - The field stays stable for q ≳ .3 (≳ .12 moves a ray a tick).
  - |λ0| climbs: .65 (q 1) → .75 → .81 → .85 → .89.
  - The k² term persists, but only below a crossover in k that falls with q.
  - Isotropy at R 6–14 goes with the moves: face/body at R 8 is 2.6× at q 1, 8× at q .5 and 21× at q .3.
  - There is no q at which a stable field, a k² term and an isotropic 1/R² all hold inside R 6–14.

**The one scale behind all of it:**
- A reading that turns a ray ε a tick has a free path ℓ ≈ 1/ε.
- The spread is isotropic only for R ≫ ℓ.
- The phase's Schrödinger (k²) regime is only for k ≪ ε, as in Feynman's checkerboard, where non-relativistic means lengths ≫ the Compton length 1/ε.
- The field's closure needs ε ≳ .12.
- So "fewer turns for QM" and "isotropic 1/R² at R 6–14" are the same trade-off, set by one number. They can only both hold if the tests move out to R ≫ 1/ε.

## §8 Recommendation, and what is still running

**Recommendation: R1** (one trade a point a tick). It is the reading that best keeps 1/R², isotropy (beyond R ≈ 12), em.pass and a stable field while lowering turns most (×14). Within the test window R 6–14, no reading lowers turns further without losing isotropy (R6) or the field (R5). But R1 alone does not give QM:
- |λ0| .65 means a phase loses 35% a tick.
- /M.1's meetings alone cost about 10% (phase/why.md §11).

So it is a necessary step, not a sufficient one.

[suite, derive and rays-flux results are filled in below as they land]
