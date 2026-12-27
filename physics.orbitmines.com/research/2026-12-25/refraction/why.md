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

`gen/derive.ts G` with `TREAD`, one reading at a time. It was paused 13:14–16:03 while SUM 6's derive held the machine.
- A derive takes about 4.7 h on the loaded machine (R1: 16 879 s).
- Order: R1 (done), then R0 on the copy (the baseline), R2, R4, R3, R5.
- R5's field is unstable (§4), so its field theorems can't be read as physics.
- The diff, theorem by theorem, is made with `scripts/dmd.py`. Until R0's derive lands, R1 is diffed against main's derivations/G.md.

**R1 against main.** Theorems that change their stand:

| theorem | main | R1 | why |
|---|---|---|---|
| outflow.kept | stands: Φ₀ .06678 → .06631 from R 3 to 6 | **does not**: .05987 → .05769 (−3.6%), so Φ₀ is 12% lower | the flux falls faster, as §3's shells do |
| gravity.superposition | stands: K .0714 / .0738 / .0686 at R 4 / 6 / 8 | **does not**: shapes off by up to 33%, K .126 / .124 / .112 | |
| gravity.shielding | stands: s ≈ .52 b_C, on the line only | **does not**: "not as a screen"; s ≈ .68 b_C, and the same off the line | |
| dynamics.pass | stands: /t's heading spread on the rays is 85% of the field's | **does not**: rays 140 ± 7% of the field's | the field's μ = .451 relaxes the second moment too little |
| dynamics.equivalent | stands | **does not** | follows dynamics.pass |
| em.pass | stands | **does not**: "/t part" | the same /t closure gap |
| em.keep | stands | **does not**: rays keep .92 / .86 / .91 of the polarity heading at ρ .05 / .2 / .4, field .95 / .75 / .68 | the field's keep table is the full pass's |

Numbers that move, with their stand unchanged:
- **gravity.newton:** F at R 6 is 2.218e-6 → 3.038e-6 (+37%), and at R 8 9.90e-7 → 1.29e-6 (+30%). Ḡ goes .000446 → .00084 a tick.
- **gravity.shadowing:** ×2–5.
- **gravity.fall and gravity.metric:** the shift goes .00594 → .00984 (+66%).
- **a0.measured:** up to 10%.
- **dynamics.selfpush:** .0296 → .0397 (+34%).
- **gravity.waves and dynamics.wave:** these move a lot.
- **em.steer:** within 3%.
- **vacuum.occupancy:** the rays' share is .19886 → .19473.

**Reading this.** Four of the seven flips (dynamics.pass, dynamics.equivalent, em.pass, em.keep) are the field's stand-in for R1 being too weak, not R1 itself. The rays' one trade a point spreads the headings 1.4× more than μ = .451 does, because μ was set from "ends on its own way" and not from the heading's second moment. A faithful field form of R1 would be derived from one trade's effect on each moment (N, P, Q, the keep λ_N), as the full shuffle's was. Until then the field-level R1 numbers, including §3's, carry an error of this size. Superposition and shielding rest on that field too.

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

**At the halt (2026-12-27, evening).**
- The R1 suite: 220 pass, and 5 fail, none of them a flip. Two are known fails, and the gr.clock/fall/curve paints fail on the copy under R0 too. The run stalled for 77 min on one test and was stopped.
- Not run, dropped in the trim: the R0, R2, R3, R4 and R5 derives, and the rest of the suite queue.
- The rays flux for R0 died at seed 16, so R0 against R5 on the rays is not compared.
- R1F (§9) is the candidate field form for R1. If its partial derive clears dynamics.pass and em.keep, the remaining R1 costs are the ones in §7, which are on the rays themselves.

## §9 R1's field form, derived from one trade (R1F)

§6 traced four of R1's seven flips to the field's stand-in: a relaxation μ = .451 of the way to the full pass's target, set from
"a ray ends on its own way". That fixes the first moment's rate, not the second: the rays spread a heading 1.4× more than that field.
R1F replaces the stand-in with the mean of the rule itself, nothing fitted (`ed/physics/Field.ts`, env `TREAD=R1F`; the rays run R1).

**The rule, on the rays.** A point draws an order of its 531 quads (a start, a stride, a direction) and walks it; each quad has a coin.
The first quad whose coin lands and which is *there* (a, b lit and e, f dark, or the other way round) trades; then the point is done.

**Its mean, each way read on its own (L_d = the way's occupancy, summed over kinds):**
- a quad is there and its coin lands, forward, with p⁺ = ½ L_a L_b (1 − L_e)(1 − L_f), and back with p⁻ = ½ (1 − L_a)(1 − L_b) L_e L_f;
- Λ = Σ_q (p⁺ + p⁻) is the mean count of quads that could fire; taking that count as Poisson, a given one is the first with chance
  sc = (1 − e^−Λ)/Λ, so it fires with sc·p⁺ (or sc·p⁻), and the point trades at all with 1 − e^−Λ;
- a fired quad moves each ray whole: a → e and b → f (back: e → a, f → b). So each kind i moves with its ray:
  Δf_i[a] = −sc·p⁺·f_i[a]/L_a + sc·p⁻·f_i[e]/L_e, and the same for b ↔ f.

**What it keeps, by construction:** N and P exactly (every quad has a + b = e + f); every carried kind exactly (polarity and charge go
with their ray, so the keep table λ_N is not used: it is replaced by the rays' own bookkeeping); f_i ≥ 0. All four moments (N, P, the
heading's second moment Q, the keeps) come out of the one formula, which is what the trim asked for. It reads the pass's frozen copy
(`pack`) and writes into f, so the order of the quads does not matter.

**What it does not take into account:** the ways are read as independent (as every field level does), and the count of quads there
as Poisson. At ρ ≈ .2 a point has Λ of a few, so the second is the larger approximation.

**Checks (scratch, box 16, 1e-3 bump; `scripts/stab.ts`):** stable: the bump falls from 1e-3 to 2e-6 in 10 ticks and to 5e-7 by
t 150, at the float's own noise (R0 and R6 .5 behave the same). The settled G field differs from μ-R1's by 2e-5 in its hash
(`scripts/xtest.ts`): the vacuum is the same, only the transport changes.
- **Light train on the field** (`scripts/train3.ts`, x wrapped over 160): D .948, against R0 .915 and μ-R1 1.081. The rays' own
  train is too noisy to read with 4 seeds (the twin difference goes negative), so the rays/field match is read from dynamics.pass in
  the partial derive below, not from the train.

**The partial derive** (`scripts/partial.ts`, a copy of derive.ts that runs only RUNS, levels, electro and the shape and shield
surveys; the pulse, phase and coast surveys are carried over from the R1 derive). It covers the flipped theorems (outflow.kept,
superposition, shielding, dynamics.pass, dynamics.equivalent, em.pass, em.keep) and newton, selfpush and fall. Status at the halt
(18:2x): RUNS, levels and the shapes are done, the eight shield runs are running on a machine at load 44; electro after that.
It lands as `data/derive/G_R1F.md` in the scratchpad, perhaps 30–60 min later, and is diffed with `scripts/dmd.py` against G_R1.md and
main's G.md. Its numbers are not in this note yet.

## §10 The partial derive under R1F (landed 20:30)

Diffed against main's derivations/G.md (scripts/dmd.py). Data: data/G_R1F.md, data/G_R1.md.

- outflow.kept stands again (Φ moves at most 4.1%).
- Still do not stand:
  - dynamics.pass: "every rule but /t" matches; under /t the rays now spread headings 75 ± 4% of what the field says, where under μ-R1 they spread 140%. So R1F overshoots, and is not yet faithful.
  - dynamics.equivalent: because dynamics.pass fails.
  - em.pass: the /t part.
  - em.keep: the rays keep .86-.92 of a point's polarity heading under /t; the field's form keeps none unless written in.
  - gravity.superposition: shapes off by up to 16% (33% under μ-R1).
  - gravity.shielding: "not as a screen". A third body between changes the pull no more than one beside it. Real physics has no gravitational shielding (Majorana bounds), so this flip is toward physics.
- Moved but standing: newton (up to 47% in single numbers), selfpush +34%, waves up to 80%, a0.measured up to 18%.
- Caveat: this partial derive carried pulse, phase and coast over from the R1 derive, and reran RUNS, levels, electro, shapes and shields only.
