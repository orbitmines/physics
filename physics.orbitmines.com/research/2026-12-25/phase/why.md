# Phase prototypes (2026-12-27): a label that changes when a ray turns

Scratch only. Nothing here is in the rules, and no rule wording is adopted. The wordings are for the user to judge.
Scripts are in `scripts/` (the originals are in the scratchpad `phase/`), and the small data is in `data/`.

## §1 The idea and the literature

Give every ray a phase that changes when it turns, and let rays that meet out of phase cancel. This is Feynman's checkerboard, where mass is the turn rate.

- **Reversible walks give Weyl and Dirac:** Bialynicki-Birula 1994, Meyer 1996, Bisio–D'Ariano–Tosini 2015, Arrighi et al. 2014.
- **A random coin gives diffusion:** Kac's telegraph process (Gaveau–Jacobson–Kac–Schulman 1984).
- **Signed walkers that annihilate give Schrödinger ground states:** FCIQMC (Booth, Thom & Alavi 2009).

## §2 How it was measured: a linear test-ray mean on the settled vacuum

A signed label on the rays is hopeless: §10.36 already lost the unsigned packet in the vacuum's noise. So every number here is the *mean* label difference, packet − twin, under the field's one assumption: ways are lit independently, at ρ = .197869.

The difference is linear in the packet. One tick is /M.1 meet, then /c move, then /t trade, as the rules order them.

- **/t:** per-ray statistics of Kernel.ts's trade pass, replayed exactly by Monte Carlo (`trade.mjs`). A tagged ray sits on way d0, and the other 23 ways are lit at ρ. The output is P[d0][d][m]: the chance the ray ends on way d after m moves.
- **/M.1:** a test ray meets a head-on partner with chance ρ. The partner's label is uniform and independent. The partner's own difference terms are kept (`model.py` meet()). With them, XOR's polarity is conserved exactly (control: |λ0| = 1.0000), as em.pass's unscreened 1/r needs.
- **Opposite-label annihilation leaves Σlabel unchanged against the twin.** The partner's lost forward path cancels in the mean (R0 = 0 in every reading).
- **Not in the model:**
  - /M.1's `leaving.grow`, the room made at a bounce;
  - the packet's blocking of creation, a ~.6% chance a point;
  - steering, because the packets are uncharged.
- **Creation's two rays start at opposite phases.** Under "both start at +1" the vacuum would hold a standing phase, and the packet's blocking of creation would add a source term of about −.01 a test ray a tick.

**Readings of "a turn":**
- **T0:** only a bounce at /M.1 (and steering at /c).
- **T1:** every move a /t trade makes.
- **T2:** one turn a tick, if the trade pass leaves the ray on another way.

Each per-tick operator U(k) is a 24×24 matrix. Its top eigenvalue λ(k) gives:
- λ0 = λ(0): the loss a tick, and the rest frequency arg λ0;
- the small-k form ln(λ(k)/λ0) = −(a + i b) k². Here a is diffusive and b dispersive. QM needs |λ0| → 1 and |b| ≫ a.

## §3 Why the ray turns 5.6 times a tick

Kernel.ts:555, the `trade` kernel. Each tick a point goes through all 531 trade quads of EVEN24, starting at a random offset, with a stride prime to 531 and a random direction, each quad on its own even coin. Every quad whose two lit and two dark ways match fires, in either direction.

A ray moved by one quad can be moved again by a later quad in the same pass. So the 5.6 is repeated trades at one point within one pass. It is not chained across points: /t is ν over a point's own ways.

Per-ray moves in one pass, in the settled vacuum:

| | moves 0 | 1 | 2 | 3 | 4 | 5 | 6 | ≥7 | mean | ends on own way |
|---|---|---|---|---|---|---|---|---|---|---|
| as written | .062 | .072 | .085 | .097 | .100 | .102 | .099 | .382 | 5.63 | .138 |

The phase averages over this: ⟨(−1)^m⟩ = .025 and ⟨i^m⟩ = .024 + .026i.

## §4 The prototypes, in plain words

- **P1** (XOR's polarity is the phase): "a ray that turns changes its polarity: turned back at /M.1, traded at /t, or steered off its way at /c". Everything else is as written.
- **P2** (a third label, XOR³, `phase: -1 | 1`): "a ray's phase changes each time it turns; creation's two rays have opposite phases".
  - P2a: "two rays of opposite phase that meet annihilate, as opposite polarities do; rays of one phase meet as written."
  - P2b: "rays annihilate only where both their phase and their polarity are opposite; any other meeting turns both back."
- **P3** (XOR³ with four values): "a ray's phase goes one on round 1 → i → −1 → −i each time it turns; rays two apart that meet annihilate; rays a quarter apart pass each other; rays of one phase meet as written."

Meeting weights, from `model.py` meet(). F is straight on; R1 is the test ray turned back; R2 is the partner turned back.

| | F | R1 | R2 | factor on a turn |
|---|---|---|---|---|
| XOR control | 1−ρ | ρ/2 | ρ/2 | 1 |
| P1 | 1−ρ | −ρ/2 | −ρ/2 | −1 |
| P2a | 1−ρ | −ρ/4 | −ρ/4 | −1 |
| P2b | 1−ρ | −3ρ/4 | −ρ/4 | −1 |
| P3 | 1−ρ/2 | iρ/8 | iρ/8 | i |

## §5 Spectra (`ctrl.py`, `ctrl2.py`; the k = 0 mode followed continuously)

| case | λ0 | a | b | \|b\|/a |
|---|---|---|---|---|
| XOR control | 1.0000 | .669 | .003 | .005 |
| P1 T0 / T1 / T2 | .604 / .097 / −.440 | .77 / 1.32 / .28 | .008 / .45 / .07 | .01 / .34 / .24 |
| P2a T0 / T1 / T2 | .703 / .097 / −.512 | .70 / 2.02 / .33 | .006 / 2.6 / .06 | .01 / 1.3 / .18 |
| P3 T0 | .902∠.055 | .672 | .000 | .000 |
| P3 T1 | .068∠−.31 | — | — | arg ∝ k (drift), dead in a tick |
| P3 T2 | .788∠1.47 | .47 | −.10 | .22 |

- **No reading has |λ0| near 1 together with dominant dispersion.** T1 kills the phase within a tick (×.07–.10 a tick).
- **T0 is the coordinator's control C2** ("a trade isn't a turn"): pure diffusion, b/a ≤ .01.
- **C1, the dark box:** at linear order a lone ray has no partner to meet and no second lit way to trade with. So λ = e^{−ik·e_d}, with 24 massless straight lanes, no turn, no k² term.
- **At low vacuum density** (ρ .03 and .01, trade statistics rerun): Δarg/k² halves each time k doubles, so arg ∝ k. These are ballistic lanes, nearly degenerate with the next mode, with |λ0| .87–.90 once phase is on. There is no Schrödinger window between "dense trading → diffusion" and "sparse → straight lanes".

## §6 Test 1: packet spreading (`spread.py`, box 52 open, σ₀ 1/2/4, both +x ways lit, 30 ticks)

The rate of σ⊥² is (mean of y², z²)/tick, weighted by the net amplitude a and by |a|².

| case | a: rate t 0–5 / 10–20 / 20–30 | \|a\|²: rate t 10–20 | \|Σa\|(30)/\|Σa\|(0) | same for σ₀ 1, 2, 4? |
|---|---|---|---|---|
| XOR control | .66 / .97 / .97 | .49 | 1 | yes, to 3 figures |
| P1 T0 | .34 / .69 / .70 | .36–.39 | 6e-6 | yes |
| P1 T2 | .17 / .24 / .24 | .13 | 5e-10 | yes |
| P2a T0 | .47 / .78 / .78 | .39–.41 | 6e-4 | yes |
| P2a T2 | .29 / .36 / .36 | .18–.19 | 4e-8 | yes |
| P2b T2 | .25 / .36 / .36 | .19 | 5e-10 | yes |
| P3 T0 | .55 / .86 / .86 | .43–.44 | .07 | yes |
| P3 T2 | .48 / .64 / .64 | .34 | 2.5e-3 | yes |
| any T1 | sign noise | — | ~1e-31 | — |

- **Fail for every prototype: diffusion, width-independent,** as B3(b) found (§10.36).
- There is no ballistic start: the early rate is already 50–70% of the late one.

## §7 Test 2: two and three slits (`slits.py`; B4's geometry, 64×48×4, wall x 16–17, slits 2 wide with centres 3 apart; beam phase e^{−iwt}; band x 24–28; last 40 of 160 ticks)

- **Phase amplitude reaching the band, relative to the source plane:**
  - XOR: 4e-3;
  - P3 T0: 1e-5 to 8e-7;
  - P3 T2: 2e-12;
  - P1/P2 T0: 4e-14 to 9e-10;
  - T2: 2e-17 to 8e-16;
  - T1: 1e-21 to 1e-27.
- **No fringes.** Sign flips of I₂ across y appear wherever there is phase. But their spacing doesn't scale as λL/d: the AB/AC spacing ratio should be 2, and across 19 cases it is .59–1.32. The one outlier is P1 T0 at w = π, 2.2, on 9e-9 of the beam. The flips are lattice-scale sign structure.
- XOR's I₂ > 0 is 2a_A·a_B of a real label: no flips.
- I₃/peak is 1e-3 to 1e-5. That is automatic for any linear amplitude read as |a|², so it is no evidence.

**Fail for every prototype.** So tests 3 (Coulomb well) and 5 (light) were not run.

## §8 Test 4 (em.pass), from the spectra only

**P1 breaks the polarity's conservation.** |λ0| is .60, .10 or .44 a tick against XOR's 1.0000, so a sender's polarity field becomes screened, with ℓ = √(a/−ln|λ0|) of about 1.2, 0.8 or 0.6 steps. That is the end of em.pass's unscreened 1/r: a clear fail, and not a run of em.pass's harness.

P2 and P3 leave polarity and charge to their jobs. Their em checks were not run, because they failed tests 1–2.

## §9 P4: branching + annihilation (the coordinator's prototype, `p4.py`)

**Rule:** "where a ray could turn, it goes on straight, and a child ray is lit on the way it would have turned onto, its phase one step on; opposite phases that meet annihilate." The local control: "… lit only where that way is dark".
- It resembles /M.2, which lights pairs onto dark lines, and /S.1, which sends only onto dark ways.
- No global shift.

| opportunity | Z | \|λ0\| ungated / dark-only | unsigned ×/tick | \|b\|/a |
|---|---|---|---|---|
| every /t move | Z2 | 2.99 / 2.26 | 5.64 / 4.70 | .06 |
| every /t move | Z4 | 4.83 / 3.91 | — | .30–.37 |
| alike meeting only | Z2 | .80 / .82 | 1.00 / .98 | .008 |
| alike meeting only | Z4 | .95 / .95 | — | .01 |

- **Trade opportunities blow up** at about 1.6 e-folds a tick.
- **The dark-way gate isn't enough at linear order.** It bounds the packet only once its ways fill, giving a lit front invading the vacuum, not a wave.
- **Annihilation can't bound a signed amplitude:** it leaves Σ unchanged against the twin.
- **Meeting opportunities don't blow up, but diffuse.** /t still turns the carrier 5.6 times a tick.

## §10 P5a: rarer trades (scratch: `trade.mjs` READ=…; engine diff `scripts/eng-p5a.diff`)

**Readings of /t, in plain words:**
- **one:** "a point trades two lit ways for two dark ones with the same sum, at random, at most once a tick". On the rays, the pass stops at its first trade.
- **once:** "… and a ray that was traded this tick is not traded again".
- **head-on:** "… only where the two lit ways are opposite, a facing pair turned into another facing pair".
- **one + head-on:** the two together.

| /t | mean moves a ray a tick | never moved | ends on own way |
|---|---|---|---|
| as written | 5.63 | .061 | .137 |
| once | .75 | .253 | .253 |
| head-on | 1.21 | .705 | .734 |
| one | .39 | .610 | .610 |
| one + head-on | .20 | .800 | .800 |

**Vacuum on the rays** (`vac.ts`, G, EVEN24 box 24 closed, seeds 1–3, lit share every 25 ticks to 200):
- as written: .1990 ± .0012;
- one: .1949 ± .0012.
So "one" still settles, 2% lower, with the same spread.

**Dim-mass heading flux:** see §12.

## §11 P5b: P3's phase on the rarer trades (`ctrl2.py`, `spread.py` with TRADE=…)

| /t | P3 T0 λ0, a, b | P3 T1 (turn = trade) λ0, a, b |
|---|---|---|
| as written | .902, .67, ~0 | .068, —, (arg ∝ k) |
| one | .902, 1.5–3.5, 2.2–2.9 | **.649∠.63, .28–.36, 1.8–2.3 (b/a ≈ 6, Δarg/k² about constant: a k² term)** |
| once | .902, 1.7–2.5, .7–1.7 | .709∠1.31, .95–1.16, 1.0–1.1 (b/a ≈ .9) |
| head-on | .902, ~1.0, arg ∝ k | .727, .13–.30, arg ∝ k (ballistic) |
| one + head-on | .902, 1.3–1.5, arg ∝ k | .768, arg ∝ k |

Packets (box 52, σ₀ 1/2/4). The rate is of σ⊥² weighted by |a|²:
- **one, P3 T1:**
  - t 0–5: .50 / .58 / .57;
  - t 10–20: **3.48 / 2.48 / 1.67**;
  - t 20–30: 3.51 / 3.27 / 2.35.
  - **The first width dependence anywhere:** narrower spreads faster, ×2.1 between σ₀ 1 and 4, where QM gives ×16 in the t² regime.
  - The amplitude is ×5e-5 by t 30.
- **one, P3 T0:** 2.26 / 2.21 / 2.12. Width-independent.
- **once, P3 T1:** .85 / .81 / .71. Nearly width-independent.

**Verdict:** rarer trades are necessary, and "one trade a point a tick" is the first reading with a real dispersive k² term (b/a ≈ 6). But it isn't enough:
- |λ0| = .65 a tick: the turns are still 39% a tick, and /M.1's head-on meetings cost ~10% a tick by themselves (P3's 3/8 annihilation share of ρ).
- The width dependence is ×2, not ×16.

A unitary-looking regime would need both of these:
1. turns a tick ≪ 1 (Feynman's ε);
2. meetings that don't lose phase amplitude.

## §12 Dim-mass flux under rarer trades (`flux.ts`; field; G as written; EVEN24 box 40 open; held body b .1 at the origin against a body-less twin; t 100/140/180)

**A scratch approximation.** The field's trade is a whole-pass shuffle, so each reading is approximated by relaxing a share μ of the way to it. μ is the reading's moved share against the full pass's .94:
- as written: μ 1;
- once: .80;
- one: .415;
- head-on: .31. This one is crude, because a head-on-only trade changes the target too, not just the rate.

The engine diff is `scripts/eng-p5a.diff` (the env TRADEMU on the field, TRADE_ONE on the rays).

The flux is the radial heading excess summed over each whole shell, round(R), at t 180. A 1/R² density means the same total at every R.

| μ | ρ far | R 6 | 7 | 8 | 9 | 10 | 11 | 12 | R12/R6 | change t 140→180 at R 12 |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 (as written) | .1973 | .662 | .652 | .630 | .729 | .625 | .592 | .600 | .91 | +1.0% (still settling) |
| .80 (once) | .1963 | .645 | .626 | .603 | .698 | .594 | .564 | .567 | .88 | +.5% |
| .415 (one) | .1950 | .683 | .602 | .582 | .676 | .563 | .553 | .535 | .78 | +.1% |
| .31 (head-on) | .1947 | .714 | .602 | .582 | .665 | .556 | .558 | .521 | .73 | 0 |

- **The flux survives in every reading, roughly as 1/R².** The R 9 bump is the lattice's shell count, and it is the same in every row.
- **Rarer trades steepen it a little:** the shell total falls 22% from R 6 to 12 under "one", against 9% as written. Part of that gap is that "as written" is still settling at R 12.
- **ρ drops 1.2% on the field** and 2% on the rays (§10).

So "one trade a point a tick" keeps G's vacuum and its dim-mass flux to within about 10–15%. It is the only reading found that gives the phase a real k² term (§11).

## §13 What would have to change for QM, in one place

- **/t must turn a ray rarely.** As written it moves a ray 5.6 times a tick (§3). That makes any phase label diffuse (T0) or die (T1). "One trade a point a tick" is the best local reading found: it keeps the vacuum and the flux, and gives b/a ≈ 6.
- **Turning and meeting must stop losing phase amplitude.** |λ0| is at most .65 with turns, and ≤ .90 from /M.1's meetings alone. A sampled turn gives 1 − p + p·e^{iφ}, which has modulus below 1. Branching (P4) restores the sum over paths but explodes on dense trades.
- **Nothing passed tests 1–2,** so the Coulomb well, em.pass's own harness and light (tests 3–5) were not run. P1 fails em analytically (§8).
