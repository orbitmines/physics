# Researcher notes, 2026-12-28 (critic and researcher pair, round 12)

These continue loop2/research.md §10.51. Everything here is scratch: no rule is changed. Scripts sit beside each section.
They run on the editor's main engine through `research/harness/engine.mjs`, with Node 26 and `--import server/ray.ts`.

## 1. Charge is made only by a body's sending (critic hole 5; `charge/pump.mjs`)

**Setup.** XOR+XOR as written, on the rays. EVEN24 12³ box, wrapped. Start lit .2 from the engine's coin. One held source of b .1,
polarity 1 and charge 1 on `r < .6`, against the same box with no source. Σ charge and Σ polarity of the lit rays are read
every 20 ticks.

| t | 0 | 20 | 40 | 60 | 80 | 100 | 120 |
|---|---|---|---|---|---|---|---|
| Σ charge, with the source | 0 | 26 | 84 | 117 | 155 | 193 | 239 |
| Σ polarity, with the source | 328 | 354 | 412 | 445 | 483 | 521 | 567 |
| Σ charge, no source | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Σ polarity, no source | 324 | 324 | 324 | 324 | 324 | 324 | 324 |

- **What keeps charge.** /M.1, /c, /t and /M.2 keep both sums exactly.
  - /M.1 annihilates only where the charges cancel.
  - Creation and the hand-back give charge 0, and pairs of opposite polarity.
- **What makes it.** /S.1 sets `out.charge = s.choose("charge")`, and nothing is taken from the body. So a charged body
  is a reservoir that is never debited, and it pumps about +2 charge a tick at b .1.
- **The test misses this.** em.charge's test has no body, so its "holds" says only that the rays' own rules keep charge.
  That is true, but it isn't charge conservation with matter in the box.
- **Needs the user.** What is a body's charge? Either it is debited by what it sends (a store, which the approach rules out), or
  charge has to come from closed space alone, so that a charged body is a nucleus and not a source. Next to test: the
  closed-space nucleus's hand-back gives charge 0, so in a world with no sources Σq is fixed at its start.

## 2. Relativity verdicts from the body's lowering are by construction (critic hole 1, checked)

- Kernel.ts `deciding` writes the body's speed as p/√(m² + p²), and its standing share `stand` as m/√(m² + p²). /S.1 then
  sends on `spare`, which is that stand.
- So relativity.dilation and relativity.mass-energy, as read off a source's sending, hold by the definition of /S.v
  (`x.move`), which no Ray text defines.
- The emergent measurements disagree:
  - a packet's turns a tick are flat in κ (1.01 ± .02 at κ 8, against √(1 − β²) = .35; hyd §46);
  - the driven closed space's sending falls linearly in β (§10.48).
- Proposal for the laws runner: read these laws off an internal update that no lowering defines. That means the 600-cell's
  closed-way changes a tick (§10.13's clock), driven at β .05 to .3, against √(1 − β²) and against 1 − β.

## 3. One mass: Newton's size agrees with the derive's Ḡ once the derive's masses are used (critic, mass units)

**Data.** The stored run `.data/laws/runs/gravity.inverse-square/G/2026-12-28T00-32-48-972Z-54831b75b5104276842a`: G on the
field, open box 52, a source of b .05 at the origin, test bodies of b .01. R²F is 3.33, 3.43, 3.32 and 2.90 (×10⁻⁵) at R 8, 10,
12 and 16.

**The derive's masses** (derivations/G.md, gravity.newton step 8):
- inertial: what B weighs, DEG·b_B;
- active: A's mass read on the shells, DEG·b_A·(1 − ρ)·κ, with ρ .197869 and κ .346.

**Prediction:** Ḡ·m_A·m_B = .000446 × (24·.05·.8021·.346 = .333) × (24·.01 = .24) = 3.57e-5.

| R | 8 | 10 | 12 | 16 |
|---|---|---|---|---|
| measured / predicted | .93 | .96 | .93 | .81 (near the box edge) |

**Why the judge prints 1390×.** It uses the kit's Φ₀ for both bodies: .01617 for b .05, and .00323 for b .01. That gives two errors:
- the kit's shell Φ₀ is 20.6× below the derive's Φ₀(.05) = .333 (a normalisation in `readFlux` still to trace);
- the test body is given an active mass where Ḡ needs an inertial one, a factor 1/((1 − ρ)κ) = 3.6.

**Proposal: one mass, m = DEG·b** (what a body lights a tick, its natural mass), for inertial and passive mass.
- Active mass is m·(1 − ρ)·κ, the same factor .2775 for every body, so it folds into Ḡ_eff = Ḡ(1 − ρ)κ = 1.24e-4.
- Then R²F / (Ḡ_eff m_A m_B) = .93 to .96.
- The bending judge's "6.65·b" is this active mass (24 × .2775 = 6.66).
- §10.43's "5% of GR" was read with the hand mass. With m = 24·b and Ḡ_eff, it needs recomputing before it is quoted.

**Caveat.** This is consistency, not an independent Ḡ. The derive read Ḡ on the same field, in a closed box with Ewald images
taken out. Active = passive isn't tested here: that needs the source and test-body roles swapped (gravity.masses).

## 4. The Le Sage triad is one problem: the vacuum's spectrum per mode (critic, round 12)

Le Sage's push gravity has three classic objections (Le Sage 1784; Maxwell 1875, "Atom", *Encyclopaedia Britannica* 9th ed.;
Poincaré 1908, *Science et Méthode*; Feynman 1965, *The Character of Physical Law*, ch. 1; Edwards (ed.) 2002, *Pushing
Gravity*, Apeiron, ISBN 0-9683689-7-2):
- the push isn't additive (shielding);
- a moving body meets more flux ahead than behind (drag);
- absorbed flux heats the body.

**Here, measured:**
- **Drag** comes with the opposite sign, as anti-drag: rest is unstable and bodies run to β* .57 (reading A) or .8 (c0) (§10.19).
- **Heating** runs without bound on the rays (§10.15). Most of it is the body's own whole-ray recoil, and the rest is that same
  anti-drag (§10.19's books).
- **Shielding**: in the dim limit the pulls are linear (the inverse-square run's half-source calibration gives 2.01-2.05), so it is
  a bright-body effect.

**The one criterion.** A random field with no detectable rest frame has to have a per-mode energy ∝ ω, which is an energy density
∝ ω³:
- Marshall 1963, *Proc. R. Soc. A* 276, 475, doi:10.1098/rspa.1963.0220;
- Boyer 1969, *Phys. Rev.* 182, 1374, doi:10.1103/PhysRev.182.1374.

For exactly that spectrum, the Einstein–Hopf drag on a moving absorber vanishes, and a body in it gains no energy on average.
That is the zero-temperature equilibrium (Einstein & Hopf 1910, *Ann. Phys.* 338, 1105, doi:10.1002/andp.19103381604; Boyer
1969).

So drag and heating have one root, the vacuum's spectrum per mode. §10.37 measured it:
- as written it is flat (equipartition), which is Le Sage's case and gives the strong velocity force;
- under own-ways creation it rises as ω^0.8 over the sound band, most of the way to ω^1, and the velocity force falls to 53-70%
  (§10.20).

**The fix to look for** is a creation reading under which each mode's share of the churn grows as its frequency. That is "energy as
frequency, closer rays are more energetic" applied to the vacuum itself (§10.37's question for the user, still open). The test is
one number, d ln P/d ln ω = 1 on the propagating band, read beside the force against β, which must then be 0 at every β.

The shot-noise part of the heating isn't fixed by the spectrum. It is the body's own sending in whole rays (§10.19), so the
question there is the size of the unit, not the vacuum.

Non-trivial space doesn't touch the spectrum unless it changes the mode counting. A join adds modes at its own length, and the
lattice turnover past λ 4 (§10.37) is a form factor of the lattice. Both are corrections to the slope, not the slope itself.

## 5. Heading on XOR and XOR+XOR: lost only at /c's landing, and an alike-pass reading that keeps it (`heading/leak.mjs`, `fvac.mjs`)

**Setup.** Rays, wrapped EVEN24 16³, start lit .2, no sources, 40 ticks, the first 10 left out. Σheading is the sum of the lit
rays' way offsets, the quantity /t's trades keep. Unit vectors are the wrong observable, because EVEN24's axis and diagonal ways
differ in length. The table gives the per-pass change, its mean (x, y, z) and its rms over 30 passes, and dN, the rays a pass.

| theory, landing | /M.1 | /c mean | /c rms | /c dN | /t |
|---|---|---|---|---|---|
| G | 0 | 0 | 0 | 0 | 0 |
| XOR+XOR darkc (as written) | 0 | −0.9, −2.4, −1.8 | 34 | −368 | 0 |
| XOR+XOR wait | 0 | 2.4, 1.9, −3.3 | 29 | −369 | 0 |
| XOR+XOR bounce | 0 | 0.3, −0.3, 2.9 | 44 | −394 | 0 |
| XOR+XOR dark | 0 | 47, 20, 0.8 | 63 | −356 | 17, 7, 0.3 (a bias) |
| XOR as written | 0 | as XOR+XOR darkc to the digit (no charge in the box) | | | |
| **XOR / XOR+XOR, alike pass** | 0 | **0** | **0** | **0** | 0 |

**Cause.** /c's bounce. A bounced ray steps `x.behind.steps`, onto the same way its point's `behind` ray steps onto when it goes
straight on. So two rays with the same offset land on one way, and the landing has to put one of them elsewhere (darkc, on a
random dark way of its point) or end it. Under LANDQ an opposite pair whose charges cancel becomes none. That is a second
annihilation inside the lowering, about 370 rays a pass, beside /M.1's 2280.

**No landing reading can keep heading on EVEN24.** EVEN24's ways are 12 face diagonals and the 6 axis directions, and only the axis
directions come in two slots each. A diagonal landing's 2u has no other split into two of its offsets. Except for the dark
reading's bias, the leak averages to zero: a random walk of Σheading.

**The alike-pass reading** (scratch: `heading/xx_pass.ray`, `x_pass.ray`). Alike rays whose charges are equal pass each other
at a meeting. Under XOR, alike rays always pass. Only alike rays with different charges still bounce. For identical rays, a
bounce and a pass leave the same occupation, so this is the same meeting read without anything stepping back. The two variants,
with and without `a.leaving.grow` on the pass, give identical numbers here: no point grew in this wrapped box in 40 ticks.
- **Heading:** exact in an uncharged box, with /c rms 0 and dN 0. This is the same as G's /c.
- **With charged rays** (start charge `sign(sin(τx/7) + .1)`): /c rms 79 under the pass reading, against 80 as written.
  - That is steering's own rotation of charged rays (§10.44), the intended u × B turn, so it isn't a landing loss.
  - The landing's dN falls from −390 to −208 a pass, leaving only the bounces of alike rays with different charges.
- **Vacuum, settled lit share (wrapped 12³):**

  | | field | rays, t 10-80 |
  |---|---|---|
  | XOR as written | .21396 | .209-.221 |
  | alike pass | .21981 (+2.7%) | .214-.225 |

  The two levels agree on both readings.
- Still to read under the pass reading: em signs, and the nucleus and cloud (§6).

**Needs the user.** This is a wording of /M.1 ("alike: both turn back"), so it's a proposal only. Its gains are exact heading
on the polarity theories, and no lowering-made annihilation in an uncharged vacuum. Its cost is a 2.7% denser XOR vacuum.

## 6. The cloud round the 600-cell on main: polarity only, and not held (`harness/cloud.mjs`, `cloud/`)

**Setup.** XOR+XOR as written, with the 600-cell nucleus built as in nucprof.mjs (hyd's v2b build). Per shell, the lattice ways'
net polarity and charge and the joined ways' net are read every tick. `NOLIGHT` leaves the lighting of the nucleus to the rules'
hand-back, with no edit. `EQ` adds an electron once: shell r 4-5, its lattice ways lit − with charge EQ.

- **Charge is identically 0 in every run without an electron.** Hand-back and creation give charge 0, so the atom's cloud is
  polarity only, and steering, which acts on charge, is inert (critic H12).
- **Field, nucleus lit by the edit (L 32 open):** the hand-back's −44 goes out as a front. By t 30 the lattice net is −0.1
  within r 4 and −23 outside, with no − held near the nucleus.
- **Field, rules-lit nucleus:** joined net +44 → +470 → +700 → +721 at t 0/10/20/30, against a lattice net of −44 → −345 →
  −428 → −345. About 270-380 of the − is already gone through the open ends by t 20.
- **Rays (L 32, rules-lit, one seed per cell):** under main's hand-back an added electron of charge −1 leaves r < 8 at the same
  rate as one of charge +1.

  | | t 61 | t 80 | t 120 | t 199 |
  |---|---|---|---|---|
  | qin, electron −1 | −5608 | −2686 | −1121 | −387 |
  | qin, electron +1 | +5608 | +2611 | +1151 | +402 |

  The nucleus's jl comes back to its no-electron level (527-598 against 534).
- **Why neither sign is held.** Steering is a u × B turn, with B = Σ polarity · way at the ray's point (Kernel.ts `steered`).
  Round a radially symmetric polarity field, B ∥ r̂, so the turn has no radial part. This is the monopole case: a charge round a
  magnetic monopole moves on a cone and isn't bound (Poincaré 1896, *C. R. Acad. Sci.* 123, 530).
- **A lead.** A bound cloud under steering needs a non-radial B. In a dipole field, charges are trapped (Störmer 1907, *Arch. Sci.
  Phys. Nat.* 24; the Van Allen belts). So the configuration to try next is a nucleus whose polarity field is a dipole.
- The full charge-pairing permutation (hand-back charges (0,0), (+1,−1), (−1,+1), times R1 or "charged opposite rays bounce",
  times an electron of charge −1, 0, +1 or none) was stopped part-way, so it can be rerun on one engine after §7's fix. The cells
  that landed are the main-rule rows above.

## 7. The nucleus's ledger: two lowering faults fixed in scratch, and one in the build (`harness/cloud.mjs PERPASS=1 SPLIT=/M.2`)

**Setup.** Rays, wrapped EVEN24 24³, the nucleus lit by the rules, dark start. Σq and Σp are read per pass over 20 ticks.

| | /M.2 Σp | /c Σp | /c Σq (charged hand-back) |
|---|---|---|---|
| main as written | −348 | +590 | +736 in ticks 0-9, then ~+3 a tick |
| no nucleus | 0 | 0 | 0 |
| hand-back lines removed | +31 | +58 | – |
| **after the fix** | **0** | +317 | – |

1. **The hand-back's draws overwrote neighbours' lights.**
   - XOR+XOR's /M.2 drew its dark closed and lattice ways in the same kernel as lights_around's lights.
   - A way it lit could be lit by a neighbour too, and `_done` then re-signed it with the pair's coin. In 20 ticks: ball lattice
     lit +569/−1718, joined +1349/−608.
   - Fix (Kernel.ts, `${name}_hand`): what the body does after the unfold runs once the pass's lights have landed. That is the
     body's own statement order, under the "as the pass began, then lands" convention.
   - The nucleus's lighting is unchanged with a lit start: jl ≈ 510 and joined net ≈ +505 under both orders.
2. **lights_around lit lone rays.** A line with one way leading nowhere (an open end, or a parted link) lit one ray, a polarity
   from nothing. Fix, polar theories only: such a line lights neither (LINEBOTH).
3. **Not a lowering fault: the build's internal open ends.**
   - The nucleus is made by `part`ing the lattice links inside the ball, so those ways lead nowhere.
   - 5987 rays sat on such ways in 20 ticks (Σp −203), and bounces into them make up the rest of /c's +317.
   - So every nucleus run so far has leaked about 300 rays a tick out of the world inside the ball.
   - A fallback for landings at full points (return to the way it came from) changed nothing, so the landing doesn't drop here,
     and it was taken out.
   - Fixing it belongs to the build, or to what `part` means. A parted link could be re-pointed rather than left dangling.
- **Fingerprints:** G is unchanged. XOR changes on open and bcc worlds. All XOR+XOR worlds change, by design.
- **Levels** (L 16 wrapped, rules-lit, lit .2 start, t 30):

  | | jl | joined net | net polarity in the box |
  |---|---|---|---|
  | field | 735 | +721 | +359 |
  | rays | 508 | +482 | – |

  The field's net polarity should be 0. This predates the fix and is in Field.ts.

### 7b. After review: hand-back split at the rule's AST, LINEBOTH dropped, `part` read both ways

The critic and main reviewed §7 and made two calls.

- **The hand-back now runs after the lights.** `Kernel.ts afterUnfold` splits the creation rule at its own statements: `if x.lights_around { x.unfold }`, then the rest as a `_hand` points kernel and its `_handdone`.
  - The split takes only the shape `if x.lights_around { x.unfold; … }` and throws on any other shape. It also throws if the rest would light around, trade, turn, keep or move.
  - Behaviour is unchanged where there is no hand-back: G, and XOR+XOR plain step by step on a closed 8³.
  - The fingerprints still change, because the `fired` array now sits in the hashed state. With `HANDAFTER=0` every fingerprint matches main.
- **LINEBOTH is dropped.** The words say "both ways", and a lone ray past an end is an end loss that the ledgers already count.

**The nucleus ledger.** Rays, wrapped 24³, Σp per pass over ticks 0-19:

| | parted ways dangle (as built) | parted link gone on both sides (`GONE=1`) |
|---|---|---|
| dark start, nucleus lit by the rules: /c, /M.2 | +328, +39 | **0, +3** |
| lit .2 start, nucleus lit by the rules: /c, /M.2 | −275, +10 | −387, +2 |
| nucleus's jl at t 70, lit by the rules | 531 | **411** |
| nucleus's jl, lit by the edit | 1440 | 1440 |

- **What `GONE=1` does** (harness only, `cloud.mjs`): at each ball point the lattice ways that still lead somewhere are paired anew as lines, most opposite first, and a way that leads nowhere is a line of its own.
- **Its leak is gone after tick 0.** The −387 under the lit start is all at t 0. It is the start's lighting of ways that lead nowhere (33455 rays) and never recurs. The dark start is exact on /c.
- **The +2 to +39 left on /M.2** is the hand-back's own coin. A point whose closed and lattice draws are short gives fewer than k.
- **The nucleus as the rules light it is about 23% dimmer** once the leak is closed: jl 411 against 531.
- **`part`'s words don't settle the choice.** Space.ts says only "points joined and parted by hand". Its code cuts `across` on both sides but keeps each way's `opposite` line, so the way dangles. Which reading holds is the user's decision.

**Provisional until that decision:** every quantitative nucleus number so far. That covers Q_enc, jw after hits, E2's pull, the §41/§45 parity sizes and §6's cloud. Their signs likely survive, since both arms of each comparison share the leak, but they need rerunning.

## 8. Störmer: a dipole of polarity doesn't hold a charge either (`harness/cloud.mjs SRC=…`, scratch `stormer/`)

**Setup.**
- Rays, XOR+XOR as on main 1e4b7cc1, wrapped 24³, lit .2, no nucleus.
- Three bodies: none; a monopole, a source r < 1.5 with b .5 and polarity +1; a dipole, the same source with polarity sign(z + .01), + above and − below.
- At t 30 a shell r 4-6 is lit with polarity − and charge ±1, Σq ≈ ±15430. Below is the charge left within r < 8:

| | t 31 | t 40 | t 61 | t 80 | t 120 | t 199 |
|---|---|---|---|---|---|---|
| none −1 | −14694 | −8354 | −4474 | −3278 | −2461 | −2078 |
| none +1 | +14723 | +8265 | +4536 | +3276 | +2355 | +2024 |
| monopole −1 | −14697 | −7888 | −4031 | −2903 | −1926 | −1545 |
| monopole +1 | +14691 | +7959 | +4039 | +2742 | +1885 | +1500 |
| dipole −1 | −14717 | −8107 | −4161 | −2886 | −2004 | −1721 |
| dipole +1 | +14696 | +8018 | +4248 | +2923 | +2084 | +1748 |

- **No trapping.** The charge spreads to about the box's share in every case: r < 8 is 15% of the box, which would hold ~2300.
- **Sign makes no difference** within noise.
- **A body of either shape slightly speeds the charge out,** by 15-25% against the empty box. This reads as scattering off the source's rays, not steering.
- **Why.**
  - Störmer trapping needs a charge to turn coherently round a static B over many steps.
  - Here B at a point is the sum over the rays there of polarity times way, and a ray's own turn is u × B per pass.
  - Rays have no memory of momentum besides their way. The likely reason, not yet measured, is that the vacuum's own rays dominate B outside the source, so the dipole's B is noise against the vacuum's ±√N.
  - If so, no static shape of the polarity field will hold a cloud of charge on these rules. The check is |B| from the source against the vacuum's spread, as a function of r.
- **The field level agrees: no trapping, and no sign effect.**
  - Setup: L 16 wrapped, the same three bodies and the same shell.
  - The field's charge is exactly odd in its sign, so −1 and +1 give the same profile with opposite sign.
  - Mean charge a point over t 30-119, by shell r = 0 … 6:

    | | r 0 | r 1 | r 2 | r 3 | r 4 | r 5 | r 6 |
    |---|---|---|---|---|---|---|---|
    | none | 4.12 | 4.19 | 4.33 | 4.53 | 4.63 | 4.55 | 3.60 |
    | monopole | 0.72 | 1.34 | 2.37 | 3.40 | 4.12 | 4.44 | 3.73 |
    | dipole | 0.99 | 1.74 | 2.85 | 3.81 | 4.37 | 4.52 | 3.69 |

  - A body of either shape keeps the charge out of its middle, holding a fifth to a quarter of the empty box's charge at r 0. On the rays the same bodies speed the charge's loss from r < 8.
  - This reads as the body's own rays filling ways near it (exclusion), not steering. The dipole is a little less excluding than the monopole.
- **Verdict: Störmer trapping doesn't happen on either level.** It isn't the route to a held cloud on these rules.

## 9. The rules-lit nucleus: rays against field is 15% once both have settled, not 70%

**Setup.** Main 1e4b7cc1, L 16 wrapped, lit .2. The nucleus is lit by the rules (NOLIGHT).

| t | 10 | 30 | 50 | 60 | 100 | 150 | 200-400 (mean) |
|---|---|---|---|---|---|---|---|
| field jl | 494 | 658 | 717 | 588 | 578 | 577 | settled at 577 |
| rays jl, seed 1 | 388 | 387 | 456 | 454 | 482 | 513 | – |
| rays jl, seed 2 | 369 | 387 | 431 | 442 | 479 | 493 | 503.5, rising about 0.15 a tick |

1. **Most of the 70% was timing.**
   - The field lights the nucleus in about 30 ticks and overshoots: 717 at t 50, then a smooth fall to 578 by t 65.
   - The rays take 150 or more ticks to come up.
   - Read at t 30, the field is near its peak while the rays have barely started.
   - Once settled the gap is 577 against about 505-520, which is 11-15%.
2. **About 6% of the gap is a correlation the field's closure misses.**
   - The hand-back draws k = min(dark closed, dark lattice) at each point.
   - On the rays, the mean of Σ min is 520.9 a tick. Σ min of the time-averaged counts is 552.2.
   - A closure on means computes the second. By Jensen, min(E c, E l) ≥ E min(c, l), and the two counts fluctuate a lot per point.
   - So a field that hands back from mean dark counts runs about 6% bright. That is a measured correlation term the field could carry.
3. **The rest, about 5-9%, is open.**
   - Candidates: the rays still creeping up, and correlations between the joined ways at a point (they are lit by the same draws).
   - Field.ts's `_hset` reads the sets after the lights, as the rays do, so the order of the lowering is no longer one of the candidates.

Until this closes, nucleus numbers on the field are 10-15% brighter than the rays. Read them after t 150, never at t 30.

## 10. The charge-pairing permutation on the fixed engine: nothing holds an added charge (secondary; `cloud/perm2/`)

**Setup.**
- Rays, main 1e4b7cc1, L 24 open ends, the nucleus lit by the rules, a dark start (LIT 0).
- At t 60 an electron is added: the shell r 4-5 lit with polarity − and charge ±1.
- The hand-back's charges vary: h00 is main as written; hpm gives + on joined ways and − on lattice ways; hmp is the reverse.
- R1 is main's annihilation. R2 is "charged opposite rays bounce, only uncharged pairs annihilate".
- Columns: the charge left in r < 8 at t 61, 80, 120 and 159, and jl averaged over t ≥ 100.

| | e − | e + | no electron |
|---|---|---|---|
| R1 h00 (main) | −5616 → −364, jl 454 | +5616 → +348, jl 448 | 0, jl 489 |
| R1 hpm | −5505 → −254, jl 429 | +5724 → +484, jl 449 | +95 → +127, jl 429 |
| R1 hmp | −5724 → −485, jl 457 | +5506 → +217, jl 431 | −102 → −124, jl 437 |
| R2 h00 | the same bits as R1 h00 | the same bits | the same bits |
| R2 hpm | −5519 → −159, jl 444 | +5713 → +490, jl 470 | +98 → +124, jl 458 |
| R2 hmp | −5726 → −472, jl 479 | +5506 → +238, jl 460 | −106 → −145, jl 460 |

- **R2 is R1 here.** An electron's rays all carry one charge, and the vacuum's carry none, so no two charged opposite rays ever meet.
- **The nucleus's charge has no effect on the electron.**
  - A charged hand-back gives the nucleus about ±125 of its own, held in r < 8.
  - Subtract that, and the electron's remainder at t 159 is the same in every row: −364 ± 20 and +348 ± 15.
  - That holds whatever the sign of the nucleus.
- **Charge is conserved** apart from what leaves through the open ends.
- **Verdict on H12:** none of the three readings holds an added charge (in the coordinator's numbering: 1 = the nucleus's charge on its rays, 2 = R2).
  - Option 1 survives on conservation and on jw (jl 429-449 against 454).
  - It fails on Q_enc: the electron isn't held. That is the measure secondary to §11.
  - Option 3, Wheeler's flux asymmetry, has no reading on these rules yet and isn't run.

## 11. The nucleus's own cloud (primary): its opposite charge spreads over the whole box (`cloud/induced/`)

This follows the user's picture: the electron is the cloud the nucleus's sending forms in the vacuum, not an added body.

**Setup.**
- Rays, main 1e4b7cc1, L 24 wrapped, lit .2, the nucleus lit by the rules.
- The vacuum's rays carry charge ±1 at random from the start (`SCH=sign(random(...) − .5)`).
- Averages over t 150-300, set against the same box with an uncharged nucleus (main's h00).
- Both runs share one space and start, so the start's charge offset of −336 cancels.

**The charged hand-back (hpm)** gives the nucleus +1 a joined way and −1 a lattice way:

| r | 0-2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | the rest (10129 points) |
|---|---|---|---|---|---|---|---|---|---|
| Q_enc(r), hpm − h00 | +82 | +115 | +112 | +111 | +111 | +113 | +118 | +120 | 0 |
| charge a point, hpm − h00 | ~+1 | +.34 | −.014 | −.004 | +.001 | +.004 | +.006 | +.002 | −.012 |

- **The nucleus holds +115 and the opposite charge isn't held near it.** All but about 4 of the −115 goes to the far box, uniformly, at −.012 a point.
- **The cloud's extent is the box.** A trace of −0.014 a point lies at r 4, just outside the ball (r ≈ 3).
- **Polarity, main (h00) against its twin with no nucleus:**
  - inside the ball, +3.4 to +3.6 a point at r ≤ 2 and +1.4 at r 3, from the joined ways lit +;
  - outside, about −.03 a point against the twin, flat out to the box's edge.
  - So the hand-back's − polarity also spreads over the whole box, with no profile.
- **So on these rules the nucleus has no cloud:**
  - the opposite charge and polarity it makes leave it and fill the box evenly;
  - with no Coulomb-like pull on a charge, as §10 and the critic's em.signs found, nothing gathers them;
  - the steering by charge is a magnetic-like turn (§6, §8).
  - Recovering "the electron is the cloud" needs a pull of opposite charges first. It isn't a configuration question.
- **The field level** (L 20, same setup) will be added below.

**Dated lowering readings for `part` (2026-12-28; the critic's W36).** As main 1e4b7cc1 lowers "the link is gone on both sides", Space.ts `rejoin` re-pairs a parted point's remaining ways as lines, most opposite first. Two consequences belong to that lowering, not to the rule's words:
1. A ray reaching the nucleus edge along a way whose opposite was parted goes on along the re-paired way. That way need not be straight across, so the edge can bend the ray.
2. A way left over after the pairing is a line on its own: a ray on it steps back the way it came, so it reflects.

## 12. em.signs' even push: what a charged body's rays do, not their bounce off the vacuum (`em/arms.mjs`, the card)

**Setup.** em.signs' own set-up on the field, read the same way: A at x −5 and B at +5, both b .02 sending polarity +, in an open 28³ box. B has charge +. B's pull a tick over ticks 60-90 and 90-120, net of B alone, where + is away from A. A fourth arm, **neutral**, gives A charge 0.

| theory | like (A +) | unlike (A −) | neutral (A 0) | odd, (like − unlike)/2 | even − neutral |
|---|---|---|---|---|---|
| main (R1) | 7.36e-7, 9.61e-7 | 6.40e-7, 8.31e-7 | −1.78e-7, −1.92e-7 | 4.8e-8, 6.5e-8 | 9.8e-7 |
| P1, charged meeting neutral passes | 1.90e-6, 2.28e-6 | 1.81e-6, 2.16e-6 | −2.25e-7, −2.29e-7 | 4.4e-8, 5.9e-8 | 2.3e-6 |

Main reproduces the stored em.signs run: like 8.48e-7 and unlike 7.35e-7, as averages over the two windows.

1. **A neutral A attracts B.** The pull is −1.85e-7 a tick, toward A. That is gravity's sign: a neutral body's rays annihilate with the vacuum like any other, and leave a shadow.
2. **Making A charged adds a push of about 1e-6 that ignores the sign.** It is 5× the neutral attraction and 17× the odd part.
3. **It isn't the bounce.**
   - Under P1 a charged ray no longer bounces off the vacuum's opposite rays, and the push grows 2.4×.
   - The reading that fits both theories: under R1 a charged ray can't annihilate with a neutral one, because the charges don't sum to 0. Under P1 it can't either, it just crosses.
   - So a charged body's rays outlive the vacuum and reach B, and a ray pushes what it runs into along its heading.
   - The neutral body's rays die in the vacuum, so it sends no such push.
   - The bounce in main turns some of them back, which is why P1, with no bounce, pushes harder.
4. **The odd part is the same under both:** 5e-8, with Coulomb's sign. P1 changes the even part, not the coupling to sign.

**Net, for opposite charges:** B is pushed +7.4e-7 away from an unlike A under main, and +2.0e-6 under P1. Neither attracts.

For opposite charges to attract on net, the sign-blind push of a charged body's long-lived rays has to go, or follow the sign. Two ways that are local and keep charge:
- a charged ray annihilating a neutral opposite one while its charge stays on the point;
- a charged ray's push read as its charge's sign.

Neither is in the words yet. P1 is excluded as a fix: it makes the push worse.

**P1's costs** (charge/pump.mjs, closed 12³ box, one source of b .1 and charge +): Σq goes 0 → 239 by t 120 under both main and P1. The pump is the source's own emission, and P1 leaves it as it was.

## 13. The induced cloud with the vacuum's polarity = sign(charge): `pulled` makes a − shell, and breaks charge at saturation (`cloud/induced/run2.sh`)

**Setup.** As in §11: rays, L 24 wrapped, the nucleus lit by the rules, averages over t 150-300. Two changes, following the critic's W35:
- the vacuum's rays start with charge ±1 at random and polarity equal to that sign;
- each pair compares the hpm hand-back (+ on joined ways, − on lattice ways) with h00 under the same rules and the same start.

The table gives Q_enc(r) = Σ(hpm − h00) within r. In brackets is the difference in charge a point at that shell.

| | r 2 | r 3 | r 4 | r 5 | r 7 | r 9 | rest |
|---|---|---|---|---|---|---|---|
| main (R1, steered) | +100 | +135 | +131 (−.020) | +128 (−.008) | +113 (−.014) | +93 (−.010) | 0 |
| P1 (pass) | +66 | +89 | +88 (−.008) | +85 (−.006) | +80 (−.005) | +75 (−.003) | 0 |
| P2 (`pulled`) | +483 | +656 | +620 (−.171) | +577 (−.125) | +467 (−.098) | +333 (−.063) | −78 |

- **Main and P1: no cloud,** as in §11. The opposite charge goes to the far box.
- **P2 gathers the nucleus's own charge fivefold** (+656 against +135) and lays a − shell round it.
  - The − charge a point falls off from −.17 at r 4 to −.06 at r 9.
  - Q_enc drops by about half of the nucleus's charge between r 3 and r 9.
  - This is the first rays run where a + core has a − cloud round it.
- **But P2 doesn't conserve charge at the nucleus.**
  - Σq holds at −16 to t 80, then falls faster and faster, to −204 by t 290.
  - Per pass over ticks 230-259: /c −64 Σq and −43 Σp, /M.2 −37 Σp.
  - P2 pulls rays into the core until its points are full. /c's landing then drops what it can't place: this is the "drop at saturation" case, never seen in the plain runs (§7).
  - So P2's profile is provisional until landing at a full point keeps the ray. Option (a): back onto the way it came from.
- **Levels and checks still missing:** P2 is rays only, so the levels are not compared. |h| per pass, the vacuum, and em.signs with polarity = sign(charge) are still to run.

## 14. Landing at a full point: back where it came from (the 'wait' reading at saturation), and what still drops

**The change.** Kernel.ts, darkc with LANDQ; patch in scratch `landing-back.patch` against main 5d51027b.
- Rays left over at a point with no dark way are written back as left over.
- A new `_xback` pass hands one back to the way a step behind (r with opposite[across[r]] = o), if that way is dark. This is the same index map as LAND=wait, so every leftover has exactly one way to go back to.
- Whatever still finds no room is counted in `dropped`, a list no rule reads and the fingerprint doesn't hash.

**On P2** (§13's hpm nucleus in a charged vacuum, rays, wrapped 24³, ticks 10-300):

| | Σq lost by /c, ticks 10-300 | rays dropped |
|---|---|---|
| without `_xback` | about 188 | not counted |
| with `_xback` | 46-52 | 96 in all, with 39-42 at tick 0 and 51 after t 200 |

- **Tick 0's drops are a start artefact.** The random start lights ways that lead nowhere (unused join slots), and the first /c drops those rays.
  - The start's Σq jumps by +55 at tick 0 on /c.
  - The same thing, on polarity, was §7's −387 at a lit start.
- **The rest are real crowding.** From t 200 P2 has packed the core so full that the way a step behind is taken too.
  - With one ray a way, this is a hard limit of the pull, not a lowering fault.
  - What could still catch them is a second fallback (a dark way at the origin's point). That is a choice, asked of the critic.
- **P2's cloud with the fix.** Core +535 at r 3, Q_enc +292 at r 9, and the charge a point at r 4 to r 9 runs −.121, −.104, −.084, −.070, −.061, −.048.
  - It is the same − shell as §13, slightly weaker.

## 15. The critic's configuration: a charge is the polarity a body sends, and its rays are neutral (`em/arms.mjs`, the card)

**Setup.** em.signs' set-up on the field. Both bodies send charge-0 rays; A's polarity is ±1 and B's is +. Pushes are a tick, over the windows 60-90 and 90-120, net of B alone:

| arm | B's push |
|---|---|
| like (A +) | −2.898e-6, −3.640e-6 |
| unlike (A −) | −2.980e-6, −3.721e-6 |
| like, A at b .01 | −2.823e-6, −3.560e-6 |
| unlike, A at b .01 | −2.862e-6, −3.603e-6 |

- **The odd part,** (like − unlike)/2, is +4.10e-8 and +4.05e-8.
  - Coulomb's sign, settled to 1%.
  - Linear: 4.07e-8 at b_A .02 over 2.05e-8 at b_A .01 is 1.99.
  - It is the same as XOR's em.signs (4.08e-8, linear 2.04). The charge's sign is carried by polarity, as in XOR.
- **Charged sends fail a neutral B.**
  - A is charged ±1 and sends charged rays; B is neutral.
  - B is pulled toward A by −1.938e-6, −2.429e-6 (A +) and −1.939e-6, −2.429e-6 (A −).
  - The two signs agree to 4 digits, so the whole effect is sign-blind. A real Coulomb force is 0 on an uncharged body.
  - With §12's charge wind, that excludes charged sends.
- **The even part is not to be trusted on XOR+XOR's field.** With all rays neutral, XOR+XOR should be XOR:

  | | even part, like arm |
  |---|---|
  | XOR (stored) | −1.5e-7 |
  | XOR+XOR, steered | −2.9e-6 and −3.6e-6 |
  | XOR+XOR with /c not steered (`em/nosteer.ray`) | +4.03e-6 and +3.92e-6 |

  Three readings that should agree differ 20-fold, and in sign.
- **Checks that do agree,** on main f403d48d:
  - Rays matter.vacuum, wrapped 16³, 3 seeds: XOR, XOR+XOR, and XOR+XOR with LANDQ=0 all give **.21486 ± .00020, bit for bit**. The landing doesn't split the theories in a neutral vacuum.
  - The field, one body of b .2 in an open 14³, 30 ticks: the lit share by shell is identical for all three theories.
  - So the gap appears only with **two bodies and the pull read on them.** A card-against-processor comparison of that pull is running: the perf agent is routing XOR+XOR to the card.
- **What stands:** the odd part (4.1e-8, linear, Coulomb's sign) and its form, which needs no rule change.
- **What doesn't yet:** every even part on XOR+XOR, including §12's numbers, until neutral XOR+XOR reads XOR's pull.

## 16. Correction to §15 (2026-12-28): the twin was a charged B

`em/arms.mjs` built the twin (B alone) from em.signs' own B, which has charge 1. `BQ` reached only the world and `also`. So
every row with a neutral B was read against a charged twin. **§12 stands**: B is charged in every arm there, so a charged twin is
its own. The rows that used the wrong twin are §15's likec, unlikec, likeh and unlikeh, and the nB/nBu arms. The twin is fixed
in arms.mjs (`twin: { sources: [B] }`; `TWINONLY=1` reruns only it). Rerun of B alone, q 0: `em/twin_q0.json`. The pull of B a
tick over windows 60-90 / 90-120:

| arm (field, XOR+XOR) | against the charged twin (§15) | against B q0's own twin |
|---|---|---|
| likec (A sends charge 0, polarity +) | −2.898e-6 / −3.640e-6 | **−1.482e-7 / −1.546e-7** |
| unlikec (polarity −) | −2.980e-6 / −3.721e-6 | **−2.305e-7 / −2.360e-7** |
| likeh (half bright) | −2.823e-6 / −3.560e-6 | −7.376e-8 / −7.426e-8 |
| unlikeh | −2.862e-6 / −3.603e-6 | −1.124e-7 / −1.176e-7 |
| nB (A charged +, B neutral) | −1.938e-6 / −2.429e-6 | **+8.120e-7 / +1.057e-6** |
| nBu (A charged −, B neutral) | −1.939e-6 / −2.429e-6 | **+8.109e-7 / +1.056e-6** |

- The configuration's even part is −1.89e-7 and its odd part +4.1e-8 (like pushes less than unlike pulls). That is XOR's
  em.signs (even −1.9e-7, odd 4.08e-8), as the perf agent's exact XOR = neutral XOR+XOR says. The half-bright arm halves it:
  even −9.3e-8, odd +1.9e-8. The two-body pulls were identical to every digit across XOR, nosteer and XOR+XOR all along.
- **A charged A pushes a neutral B, sign-blind: +8.1e-7 a tick, 4.3× the neutral even part and of the opposite sign.** That
  is the charge wind. Charged rays can't annihilate on the neutral vacuum (R1: 1 + 0 ≠ 0), so they bounce off it as a push.
  The user (2026-12-28) says a charge is an aggregate disproportion of the label, made locally and annihilated elsewhere, so
  this wind is the thing to remove (critic: a charged ray meeting a neutral opposite ray annihilates; R1's gate only when both
  are charged).

## 17. Own-ways creation and the order-free tick (2026-12-28, scratch worktree res4 at f6431036)

**Own-ways creation, ported** (the user 2026-12-28 "1."; `x.was.lights_around` confirmed 2026-12-26). G /2, XOR /M.2 and
XOR+XOR's /M.2 block now read `x.was.lights_around`. Rays: Kernel lights the point's own two ways of a line dark as the tick
began and still, none where a ray a step on was lit as the tick began. Field: `lsum` read at rule −1, the line's `still`
factor, gain onto r and b. **Reading (2026-12-28): a lone way (opposite[r] == r, made by part/rejoin) is not a line and does
not create**, on either level (the field's `r < b` already did so). First reads on G (`orderfree/law.mjs`):
- matter.vacuum partial: rays .19636 ± .00023 from every start, field .20149, so the rays sit 2.5% below (round 6 found the same).
- conservation.heading holds exactly on every pass.

**Coins keyed by rule id** (`idSalt`, FNV-1a of the id, 1..4095; the lowering throws if two ids collide). Keyed by position, a
rule drew different coins wherever it stood.

**Order test** (`orderfree/perm.mjs`: G own-ways, 6³ joined, one body, 10 ticks, rays, all 720 orders of the six rules):
- 600 distinct end states with coins keyed by position, 345 with coins keyed by id.
- The written order lights 983 ways; the other orders run from 1020 to 1253.
- /t then /2 against /2 then /t differ on 1585 ways on G (lit 983 against 1058) and on 1942 on XOR (1128 against 1430).
- The rules don't commute: /c with /t, /1 with /c, and /t with /2 at one point.
- The user rejected both a synchronous tick with priorities and a collide-then-stream tick with phases: "Some other way which
  doesnt use extra memory, and is more convenient. THere shouldnt be conflict or need or priority."

**Prototype: owners and one rule per input** (`orderfree/pe.mjs`, G without bodies or folds). The tick alternates an E phase,
where each edge owns the two way-ends facing across it, and a P phase, where each point owns its ways. Inside a phase an owner
applies exactly one rule, chosen by its own input. The guards partition the inputs, so nothing is composed and nothing needs a
priority.
- E: both ends lit is a meeting (/1); one lit crosses (/c).
- P: a point nothing came into lights every line (/2); otherwise its rays go straight on, traded two for two (/t).
- Memory: one bit a way and one global phase bit.
- Shuffling the visit order inside each phase gives the same hash (b53efe0a80a8, 8³, 30 ticks). News goes ≤ 1 hop a tick.
- Vacuum without folds: from .2 it creeps up (.31 at t50, .375 at t600); from .02 it locks into a frozen blink at .82, where
  the same 65% of points create every tick and their rays meet head-on in the next E. Today's G avoids that with creation's
  block, which reads past the edge, so it has no place in this ownership; G also folds every meeting. Next: folds, unfolds and
  hubs in the prototype.

## 18. The owner-per-phase prototype with folds, hubs and creation's block (`orderfree/pe2.mjs`, G, no bodies)

**Hubs.** A hub is a set of points (`into` = its root, flat), and it owns all its members' ways in P. An edge inside a hub is no
edge: a ray reaching a member goes on by its own line's partner, across inner edges in the same P, until a way leads out (the
user 2026-12-28: line identity kept). This is a bijection, so no two rays leave by one way.

**Folds.** E records each meeting on an edge between two hubs as an offer. At the phase's end each hub takes its least-coin
offer (the coin keyed by tick, the two roots and the edge), and two hubs fold where each took the other: G's mutual best, one
pass. Unfolds also take effect at the phase's end: a member nothing came into lights its ways out and is handed back (at the
root, the newest member, by `foldT`).
- **Folding every meeting (a union, no matching) collapses all of space into one hub by t 10 (99% held).** G's mutual-best
  rule is necessary.
- The first version keyed the fold coin by an offer's place in a list, and the visit order leaked (4 shuffles, 4 hashes).
  Keyed by the edge, all shuffles give one hash (909dc198604c).

**Vacuum without a block** (8³, 600 ticks, second half; ρ / meetings / creations a point a tick / held):
- start .02: .769 / 15.1 / .517 / .239
- .1: .482 / 6.30 / .246 / .592
- .2: .520 / 8.93 / .332 / .583
- .4: .488 / 8.55 / .319 / .624
- .8: .482 / 8.47 / .318 / .633

There are two attractors. A 3³ patch emptied inside the settled vacuum (10³, t 200) goes to .97 lit at once and stays there
to t 399, so the blink is a stable domain inside the vacuum, not only a state an empty start reaches.

**Creation's block as one bit a point.** "None where a ray a step on was lit as the tick began" reads h(n+d, d), which sits
on an edge not incident to n. So at E's start every lit end h(m, d) ORs `blocked[n]` for the point n behind m on its line. The
OR is idempotent, so it is the same in any order, and the owner clears the bit in P. Visit orders give one hash (1f4566360d1e).
- **One vacuum from every start:** ρ .1002 (.02), .1002 (.2), .0995 (.8); held .77; meetings .32 and creations .024 a point a
  tick.
- That is half of today's ρ .196, and standing .23 against .42.
- Caveat: /t acts only at single points in the prototype, and 77% of points are held, so /t barely acts.

**Memory.** Per way: G 1 bit, XOR 2 (polarity), XOR+XOR 4 (charge, 2 bits). Bounce needs no `bounced`: an alike meeting is no
swap, so each ray stays on its own end and P sends it straight back. Per point: `into`, `foldT` and the block bit. Today holds
besides, per way, was, arriving, gave, took, offer, put_*, wrote_*, x_* and bounced.

**Same-way meetings can't happen here.** Each way-end takes in only from across its own edge. So the user's "a same-way
meeting does all of /M.1" has nothing to apply to, consistently.

## 19. pe2 checks (2026-12-28): the healed patch, the front, XOR and XOR+XOR, and a leak at hubs

- **The blink heals with the block.** A 3³ patch emptied at t 200 in the settled vacuum (10³) returns to the vacuum's level.
  G: patch .36 at t 200, .14 at t 201, .10-.13 to t 399, global ρ .101-.115. XOR: .28, then .18, then .09-.13.
- **Visit order, one hash each over shuffles** (6³, 40 ticks, block on): G 99871d61e8e6, XOR 8179fc021341, XOR+XOR with a
  random ±1/0 charge start (R1: opposite polarities annihilate only where the charges cancel, else no swap) cc1721716aaa; the
  state-chosen /t (REV) 2c4acb85acd0; /t at hub members (HUBT) cb970a04f803, with REV 446ba83276bc.
- **XOR's vacuum** (8³, 1000 ticks, second half): ρ .098 / .0975 / .097 from .02 / .2 / .8, held .62-.64, alike no-swap
  bounces .023 a point a tick. From .02 it holds near .2 until t ~300 before it falls to .10.
- **The front** (`orderfree/front.mjs`, 12³, block on, one point's ways flipped at t 150 against an unflipped twin). The
  farthest differing point, in lattice hops, at ticks 1-10: 2, 4, 4, 6, 6, 7, 6, 7, 7, 8. In hops with a hub's inner edges
  free: 1-2 throughout.
  - More than one lattice hop a tick is the user's "that's the whole point of a fold": a ray crosses a hub in one P.
  - But the hubs percolate: one hub holds 40-48% of all points (10³; 395-479 points, then 159, 58, ...). So hub hops can't
    test the speed, since the whole box is within 2. Without the block the front is 2, 3, 3, ... and dies out by t 3.
- **Σ polarity wanders** (−92..+138 over 1000 ticks; Σ charge too under XOR+XOR). Located: every change is in P at a hub of
  more than one point, never in E, at single points, or at unfolds.
  - The cause: a fold makes an edge between two multi-point hubs inner while rays sit on it. Two rays then lie on one hub line
    heading alike and route to one way out, and one is overwritten.
  - Routing rays on inner ways (instead of dropping them) and letting the one behind wait did not close it: the waiting ray's
    way can be another's exit.
  - Needs a rule for two rays on one line of one hub (they are one point's way twice). Open.

## 20. pe2 with G's standing-point folds, the no-carry rule, and the sync batch (2026-12-28)

**Standing-point folds** (G as written, `folds: 'standing points'`: an offer only where both end points stand, `into < 0`; the
critic). **No-carry** (the critic's (a)): no fold while another edge between the two hubs carries a ray, read at E's end. A bug
in hub creation is fixed: it lit one way of a line, not both, so polarity was made unpaired.
Results on 10³, 1000 ticks, block on, second half, from starts .02 / .2 / .8:

| | ρ | meetings | creations | held | largest hub (t 250..1000) | Σ |
|---|---|---|---|---|---|---|
| G | .120 / .119 / .121 | .35 | .015 | .69-.70 | 14-27 points | |
| XOR | .112 / .111 / .111 | .13 | .006 | .65 | 12-22 | Σpol drifts 8-16 over 1000 ticks |
| XOR+XOR (random ±1/0 charge start) | .113 / .113 / .213 | .12 / .12 / .008 | | .66-.70 | 10-26 | Σq exact |

- The hubs no longer percolate. Today's G has ~410 hubs, the largest 11-20 points, held .57-.59 (critic).
- No-carry blocks .003-.007 folds a point a tick.
- XOR+XOR from .8 with a random charge start jams: 1.46 alike-or-uncancelled bounces a point a tick, .008 meetings. That is the
  charge wind in the prototype (charged rays can't annihilate on neutral ones).
- Σ polarity still moves by 8-16 over 1000 ticks (it was −92..+138). A rare leak is left at hubs. Open.
- **The front in hops on the graph as it is (a hub one point):** G 1, 2, 3, 3, 3, 4, 4, ... (box-limited at 4); XOR 1, 2, 3, 3,
  4, 4, ... So it is ≤ 1 a tick. In lattice hops it is 2, 3, 4, 6, 6, 6, 7, 8, 9, 9: folds shortening the way, as the user
  intends.

**The sync batch in res4** (`orderfree/sync-batch.diff`):
- Own-ways creation and coins keyed by id.
- Ids unified (/1 and /2 in every theory; Films, ElectroDynamics, Laws and hand.test follow).
- The alike bounce grows both `leaving`.
- **Signed fields, general** (the user 2026-12-28): `PAIRED = ['polarity']` is gone. `pairedOf(fields)` reads the values: a
  field whose values sum to 0 and hold no 0 (polarity) is made in opposite pairs, one holding a 0 (charge) is made 0. XOR's
  comment points at the reading.

Reruns on XOR+XOR:
- em.charge fails as before (Σ charge kept every tick; the minority annihilates away).
- em.polarity fails as before.
- conservation.heading partial as before (/c's steering).
- matter.vacuum: rays .22511 ± .00024 against the stored .21698, field .23884 against .21396; the levels are 6% apart under
  own-ways.

## 21. The levels' gap, momentum on XOR, the pairing readings, Σpolarity in pe2, and a reversible tick (2026-12-28)

**The gap between rays and field under own-ways creation is not in creation's reading** (`levels/gap.mjs`, `levels/pass.mjs`; res4, 12³ closed, settled). The change in ρ a pass, a way a tick:

| | ρ | /1 | /c | /2 |
|---|---|---|---|---|
| G rays | .1960 | −.04259 | 0 | +.04255 |
| G field | .2015 | −.04060 | 0 | +.04060 |
| XOR rays | .2201 | −.02588 | −.01004 | +.03589 |
| XOR field | .2388 | −.02852 | −.00519 | +.03371 |

- Creation's formula, fed the rays' own global densities, gives the share of points that fire within 2% (G: .1163 against .1187) and 5% (XOR: .1240 against .1182).
- G: the rays meet head-on 11% more than ρ² (.0426 against .0384). Neighbours fire in one tick, which a mean field can't hold without a pair closure.
- XOR: the rays lose twice the field's rays at /c's landing. An alike bounce sends a ray back onto a way that is already lit, and darkc scatters the extra ray.

**conservation.momentum on XOR (the test-builder)** (`levels/mom.mjs`, a +x stream on 12³, px 3355 at the start):

| Arm | px at t 200 |
|---|---|
| XOR | ≈ 0 |
| alike annihilating as G's | 3342 |
| bounce without grow | identical to XOR |
| LAND=merge | 45 |

- Per pass, /c takes px −2928 and 8634 rays over 60 ticks. /1 changes px by 0.
- The cause is the same landing as above: the alike bounce puts two rays on one way, and the landing thermalises one. The symmetric grow changes nothing (identical to the digit).
- pe2 keeps px within 0.7%: 3293 → 3300 (XOR), 3317 (XOR+XOR) and 3304 (G). There an alike meeting is no swap, and the point maps arrivals to departures one to one.

**Pairing, the critic's two readings** (`levels/pq.mjs`, XOR+XOR, res4):

| Reading | em.charge, Σ+ over 120 ticks | vacuum rays / field |
|---|---|---|
| A (charge made 0) | .0986 → .0043 | .2251 / .2388 |
| B (−1, 0, 1 alike often) | .0986 → .0964 | .2901 / .3098 |
| B1 (±1 only) | .0986 → .0786 | .2996 / .3097 |

- Σq is exact in every reading.
- B and B1 make charge from a neutral start, so XOR+XOR at charge 0 is not XOR. That breaks G ⊂ XOR ⊂ XOR+XOR. A is the only reading that survives.

**pe2's Σpolarity leak, fixed.** A hub nothing came into lit both out-ends of one hub line with independent signs. It now lights them as one opposite pair. Σpolarity and Σq are exact over 1000 ticks from .02, .2 and .8 on XOR and XOR+XOR. ρ is .111 to .113, unchanged.

**A whole-tick reversible prototype** (`reversible/rv.mjs`):
- State:
  - per cell, the lit bit, polarity and charge;
  - per edge, one fold bit. Hubs are the components of folded edges, so into and foldT are gone.
- E and P are each an involution:
  - E: a crossing swaps. An annihilating meeting on an open edge folds it and keeps the two rays in its cells as the record. A folded edge with an exposed record unfolds.
  - P: routing along hub lines, and a state-chosen trade equivariant under opp. Where C holds, records flip between exposed and hidden.
- Turning every ray is reading the cells as arrivals, so the reverse run is P, E, ... with no change of data.
- Exact reversal is 100% on G, XOR and XOR+XOR (8³, 40 + 40 ticks).
- But a record lives 1 tick (C quiet or never) or 2 (C busy), so a meeting is a delayed bounce. ρ stays where it started.
- Kac's lemma bounds every such design: a record's mean life is 1 over the share of its states that are exposed. A slow release needs many states per record, such as a hub-level store.

## 22. Reversible designs measured against "unaffected, no memory" (2026-12-28, `reversible/rv.mjs`)

| design | reversal | visible ρ from .05 / .2 / .6 | a record's life | hubs |
|---|---|---|---|---|
| record in the edge's cells (C never) | 100% | stays at the start (.175 from .2) | 1.00 | held .34-.51 |
| line-carried hidden rays (LINE) | 100% | G .047 / .175 / .502; XOR .048 / .185 / .525 | 1.0-1.45 | largest 993 at .6 |
| folds as a bath (BATH, FB .03 / .3, XOR) | 85.8% G, 82.6% XOR | .042 / .168 / .740; .044 / .198 / .760 | 80 at .05, 15 at .2, 3.5 at .6 | one hub of all points |
| reversible creation at a point (MAKE) | 100% G, 82% XOR | → about .5 | 1 | percolates |

- A closed reversible map with a conserved count can't settle to one ρ from every start; its equilibrium depends on the
  conserved total (the critic). So "unaffected" and "no extra memory" can't both hold exactly.
- The options put to main: a ledger (memory grows); the cell record (ρ set by the start); a tour store (needs a new word,
  C·T); the bath (above); a second-order tick (fixed 2× memory).

**The charge wind in pe2** (WIND=1: a charged ray meeting a neutral one of opposite polarity annihilates; R1's gate only for
two charged rays):
- From ρ .8 it no longer jams: ρ .1115, bounces .176 a point a tick (1.457 without), meetings .135 (.008 without).
- Charge stays bounded, made and annihilated, and the vacuum holds none: charged rays 3009 → 5 by t 200 from .2, and 9415 → 0
  by t 800 from .8.

**Steering's share of today's landing loss** (`levels/steer.mjs`, 12³, t 60-100), rays lost at /c a ray a tick:

| | darkc | merge |
|---|---|---|
| XOR | .01918 | .02763 |
| XOR+XOR, charged start | .01852 | .02743 |

The loss is the alike bounce's. Steering adds nothing measurable.

**The second-order (Fredkin) tick** (`reversible/fk.mjs`; the user chose a fixed 2× memory):
- Reversal is 100% on all three theories, at exactly 2× memory.
- The vacuum (XOR, 10³), ρ from .05 / .2 / .6:
  - x(−1) = F(x0): .622 / .557 / .530;
  - x(−1) empty: .324 / .412 / .539;
  - the two-phase F alone: .121 / .134 / .323.
- The lit count flickers tick to tick, and Σpolarity is conserved only as a two-time sum (it wanders −259…+352).
- With F = R ⊕ D (R the reversible streaming, D the many-to-one part), the only second-order form that keeps free rays ballistic
  is x(t+1) = R x ⊕ D(x) ⊕ R⁻¹d, with d(t) = x(t) ⊕ R x(t−1). Then d(t+1) = D(x(t)) ⊕ R⁻¹d(t): what an annihilation forgot runs
  back out as rays turned round.
- A fixed store fills up, after which what the rules forget comes back as visible noise. So only a growing ledger leaves the
  physics exactly unaffected.

**Light on the two-phase G prototype** (`orderfree/light.mjs`: 40×6×6, 24 seeds, each run against its same-seed twin):
- A plate of +x rays leaves as two fronts at about 1 lattice step a tick: forward the rays, backward the vacuum's −x rays they
  annihilated (a hole of +heading). A lump of about 30% stays at the source.
- The state-chosen /t, the coin /t and no /t agree within noise:

| /t | centre at t 10 | variance at t 10 |
|---|---|---|
| state-chosen | −3.8 | 26.9 |
| coin | −5.1 | 17.2 |
| none | −4.2 | 23.4 |

- Heading plane modes damp at γ .03 / .33 / .57 at k .16 / .31 / .47.
- So /t doesn't shape light on G. Annihilation with the vacuum does.
- Hubs reach 10 points (mean 3.2), so lattice x is only roughly the graph's metric.

**The two-phase field's quiet closure (G; rays .1175, field .0973)** (`orderfree/qc.ts`, `qc2.ts`, `shade-closure.diff` on twophase c1793183):
- Quiet means no arrival and not blocked. On the rays it is .0151 a point a tick, against .0094 independent (1.56×).
  - No arrival: 11.1% against 7.4%.
  - Not blocked: 8.5% overall, but 17.7% among points with no arrival.
- Per way, there's no correlation: P(no arrival on a way & the way a step on dark) is 1.01× the product, and an edge's two ends are 1.03×.
- **The excess sits across a point's ways.** Every way clear is 3.06× the product of the per-way marginals.
  - By hub role: members 1.67×, roots and singles 6.99×.
  - By the point's own departures last tick (D): D=0 36.9×, D=2 2.25×, D=5+ 2.44×.
  - So it isn't the point's own history: dark neighbourhoods persist.
- **Derived closures tried, in the field's creation weight:**
  - The burst's own shadow: a creator sends on every way, so next tick its arrivals are gone (P(no arrival | made) .89 on the rays). Field ρ .0973 → .0981.
  - Plus each neighbour's last-tick creation lighting both ends of its line through the point: → .1012.
  - A single-point departure chain reproduces no-arrival (.1089 against .1106) but not quiet (.0085 against .0151).
- Residual: the field is 14% low. The rest is the persistence of dark regions, multi-point and multi-tick, strongest at hub roots and singles.
- **Split by fold role** (every way clear, against the product of marginals):

| role | share | all clear | product | ratio |
|---|---|---|---|---|
| singles | .131 | .0474 | .0030 | 16× |
| roots | .190 | .0143 | .0049 | 2.95× |
| members | .680 | .0091 | .0055 | 1.67× |

  - Singles carry 41% of quiet.
  - Ruled out: two-time persistence (P(clear | clear last) .113 is the burst shadow), static lumps (.0057), inner ways (.0066).
  - So the field has to follow folds: points as single and folded species.

**A field that follows folds (design, after the user's 2026-12-28 "It needs to do anything the rays does but just faster")**
- State per edge, beside the ways' kinds: φ_e, the chance the edge is folded. On the rays this is the fold bit; a hub is a component of
  folded edges. Single: Π_e (1 − φ_e).
- **E's end.**
  - φ_e rises by P(meeting) × edge.fold[x][y] (phases() already reads it off /1) × P(no carry). No carry is P(no other edge between
    the two points' hubs is lit), read along folded edges with the same messages as below.
- **P, routing.**
  - An arrival at n on line L leaves at the first point along L whose next edge is open. In expectation this is a scan along each
    line, T(n, d) = arrival(n, d) + φ_behind · T(previous point, d), relaxed a few sweeps a phase (hubs are ≤ 10 points).
- **P, a hub's quiet.**
  - A hub makes rays only when no member has an arrival and its root isn't blocked.
  - In expectation, messages along folded edges, as in belief propagation (exact on trees):
    μ_{n→m} = P(the part of the hub behind n, away from m, is clear) = clear_n Π_{e ≠ (n,m)} [(1 − φ_e) + φ_e μ_{other→n}].
  - Quiet_n = clear_n Π_e [(1 − φ_e) + φ_e μ_{e→n}].
  - clear_n itself keeps the burst shadow and the neighbours' line pairs (`shade-closure.diff`).
- **P's end.**
  - The handed-back member's edges unfold: φ falls on the edges of a quiet hub's newest member, which in expectation is the
    member whose fold is youngest. That needs a fold-age per edge (or a "newest" share) if the rays' choice is to be followed.
- Bodies and held space follow from the same φ: held = 1 − single.
- To check: ρ, held, quiet, singles share and the held profile round a body against the rays, after the engine's hand-back leak fix.

## 23. The field that follows folds: a 3-tick breathing, and a JS prototype (2026-12-28, `fieldfold/`)

**Rays after the hand-back fix** (twophase 037ec678, G, 10³ wrapped, settle 200, read 100, 3 seeds; `vs.ts`, `vs4.ts`):
- ρ .1242 ± .0012, single .099, root .182, member .719, mean hub 4.96, φ (inner edges) .077.
- quiet .0167, singles' share of quiet .50.
- New members .0050-.0058 a point a tick, about 2 new inner edges each.
- Meetings on outer edges .18 a point a tick, so only 3.7% of meeting hub pairs fold. The filter is that folds happen only between standing points (`into < 0`); no-carry passes 38% (5.3 edges between a meeting pair, 1.27 carrying after E).

**A point's last creation sets its quiet** (`vs3.ts`, before the fix, every role alike): quiet by how many ticks ago the point last made rays.

| made last | singles | roots | members |
|---|---|---|---|
| 1 tick ago | .21 | .21 | – |
| 2 ticks ago | 0 | 0 | 0 |
| 3 ticks ago | .57 | .40 | .45 |
| 4+ ticks ago | .015 | .009 | .006 |

- About 60% of all quiet, and 87% of singles' quiet, is a re-creation within 3 ticks.
- The mechanism: the shell a point sends blocks it 2 ticks later, then leaves a void around it.
- This is a correlation in space and time along the point's own lines, not a fold structure.

**The prototype** (`ff.ts`): a JS copy of Field.two() on Reading.phases tables. With nothing added it gives ρ .09725, two()'s own value exactly. Two layers are added:
- **TAGS: creation-history tags.** Per point, its field along its own lines, conditioned on its last creation k ticks ago. Each tag runs the same edge, route and light tables, a newborn tag inherits from the older tags, and the tags are mixed back in.
  - Before the fix: ρ .0973 → .1071, which closed 49% of the gap to the rays' .1176.
  - It breathes as the rays do: Q2 = 0, Q3 .48, Q5 .21.
  - Q1 is .04 against the rays' .21. That is darkness that persists from before the creation.
- **HUB: folds.**
  - φ per edge;
  - offers between standing points (with a member share per point);
  - each hub's best offer by (1 − e^−λ)/λ;
  - no-carry over parallel edges and one-hop members;
  - merging spill-over;
  - routing by a scan along each line through folded edges;
  - a hub's quiet by messages along folded edges;
  - the hand-back.
  - With TAGS 4: ρ .0955 against the rays' .1242, φ .157 against .077, single .016 against .099, member .62 against .72. Inner edges are made 4× too often, .05 against .0115 a point a tick.
  - So the fold layer as built does not close. Next to fix are the merge spill-over and the offer rate, against vs4's numbers, before anything is ported to Field.two().

**§23 continued: the fold layer, for a successor (2026-12-28).** The researcher's context filled here. The state:

Rays vs field (prototype `fieldfold/ff.ts`, HUB=1, TAGS=0, t 150), per point a tick:

| | rays | field |
|---|---|---|
| meetings on outer edges | .180 | .116 |
| offers (meetings between standing points) | .0174 | .021 |
| folds | .0058 | .0094 |
| fold / offer | .33 | .45 |
| new inner edges | .0115 | .040 (4.2 a fold, against the rays' 2) |
| inner edges lost (hand-backs) | .0112 | .037 |
| φ | .077 | .153 |
| single | .099 | .018 |
| member | .72 | .56 |
| ρ | .1242 | .091 |

- **Fixes already in:**
  - the carry is read conditional on the edge being outer;
  - no-carry also counts member–member edges between the two hubs (XY=1);
  - the mutual-best λ subtracts the edge's own offer.
  - None of them moved the result much.
- **The turnover is 3× the rays'.** Hand-backs are too frequent and so are folds. Suspects, in order:
  1. The hand-back rate `hb` uses the point's own quiet and 1/(S − 1) as proxies for the root's events, and lowers φ on every inner edge of a handed-back point by hb/(1 − single). Check it against the rays' hand-backs split by cause: member alone, hub quiet, root alone.
  2. The spill-over at a merge adds φ(n,x)·F to every edge x–m. Since φ is 2× too high, this feeds back. Read the rays' new inner edges per fold split by type: the edge itself, parallel edges, one-hop.
  3. Meetings are .116 on the field against .18: the field has too few rays on outer ways. The routing scan through hubs may lose rays: its depth is 8, and its weights are φ, not "the next edge is inner given this one was".
- **The creation-history layer (TAGS)** is kept. It is independent of hubs, and it added +.005 to .01 of ρ in every configuration.
- The successor's first step: a rays harness for the hand-back causes and the merge's edge types, beside vs4.ts.

## 24. The fold layer by edge kind, hand-backs by cause, and what the field still lacks (2026-12-28, `fieldfold/` vs5-8, ff3-6)

Runs: rays on twophase f12a7d69 (G, 10³ wrapped, settle 200, read 100, 3 seeds); field = ff*.ts with TAGS 4, t 200-250, read the last 50.
`Gnf.ray` is G with the fold line of /1 taken out; `Gnt.ray` is Gnf with /t taken out as well (copied here; they were run from a
private worktree at twophase).

**Rays, split by cause** (`vs5.ts`, per point a tick):
- Folds .00518. A fold's new inner edges: 1.25 between the two folding points (the fold edge and its parallels), .64 one-hop, .13 member-member. That is 2.02 a fold.
- Hand-backs .0050: a member quiet alone .00421 (84%), a root quiet alone .00064, a quiet hub .00016. Each takes away 2.15 inner edges.
- Root quiet alone happens .00415 a point a tick, but only 15% of those hand anything back.
- Geometry (`vs6.ts`): inner pairs .. member 1.59 (of which .50 to its root), root 1.86; members adjacent to a standing point 1.21; hub size .. root 4.72.
- A fold picks small hubs (`vs8.ts`). Adjacent members per fold are 1.375, against 2.32 for any standing adjacent pair. Of those, the ones touching the other end are .375 against .90, and the ones not touching are 1.00 against 1.42.
- Creation and annihilation (`vs6.ts`): created .362 a point a tick and 2.93 rays a point with folds; .273 and 2.52 without (Gnf). Folds raise creation 33% and ρ 18%.

**No folds: the totals agree, the age profile doesn't.**
- Gnf: rays ρ .1051 ± .0003, quiet .0113; field TAGS 4 gives ρ .1050, quiet .0110.
- Re-creation by ticks since the point made rays (`vs7.ts`: P(makes | made k ago), k = 0 is the next tick):

| | k=0 | 1 | 2 | 3 | rest |
|---|---|---|---|---|---|
| rays Gnf | .094 | 0 | .053 | .019 | .0101 |
| rays Gnt (no /t) | .49 | 0 | .99 | 0 | .0004 |
| field TAGS 4 (no /t) | .037 | 0 | .487 | .015 | – |
| field + /t in the tags (ff6) | .067 | .001 | .010 | .011 | – |
| rays G, singles / roots / members | .29 / .21 / .075 | 0 | .70 / .42 / .31 | .12 / .09 / .02 | .0063 |

- The field does not follow /t (Field.two says so). The tags' 3-tick cycle is what the rays have *without* /t. With /t the rays' cycle is broken; the field's matching totals came from the cycle making up for a rest that is too quiet.
- In G only standing-alone points trade (Tick.ts p1: hub points route and never trade). That is why G's singles keep the cycle (.70).
- ff6 adds /t to the tags as the maxent spread at fixed N and P, taken to first order about the field's spread and weighted by P(single). On Gnf it moves the cycle the right way but overshoots (k=2 .010 against .053), with ρ .0976. On G it lowers ρ to .0955. Not yet right: the tag point's own trade should be weighted by P(single | it made rays), which is close to 1, and the spread should be taken about the tag's own cells, not the field's.

**The fold layer rebuilt by edge kind** (ff4 and ff5).
- Per pair, A = inner with this end the root, B = inner with both ends members. φ = A + A' + B.
- A fold makes the pair's edges A (the root at either end, half each). The folded end's own A edges become B. Members beyond either end join the other end, and members beyond both ends join each other.
- Both the no-carry and the spill-over use P(x is n's member | n standing) = A/(1 − mem).
- Hand-backs by cause:
  - a member quiet alone, at the member's own quiet (the rest's cells, with its inner ways empty, times the hub not being quiet);
  - a root quiet alone, times P(some adjacent member has no ray and is not quiet);
  - a quiet hub.
  - Each takes away A' and B on the member's edges.
- In ff5, quiet and lights are split by role: tags and the rest's non-members as single : root, members in the rest. A member alone or a root alone lights only its own lines.

| per point a tick | rays | ff (old) | ff5 |
|---|---|---|---|
| ρ | .1242 | .091 | .0988 |
| member | .72 | .56 | .740 |
| root | .182 | .42 | .145 |
| single | .099 | .018 | .115 |
| φ | .077 | .153 | .117 |
| inner pairs .. member | 1.59 | – | 2.35 |
| folds | .0052 | .0103 | .0062 |
| new edges a fold (rr / one-hop / mm) | 1.25 / .64 / .13 | 1.37 / 2.95 / 0 | 1.42 / 1.28 / .39 |
| hand-backs (member / root / hub) | .0042 / .0006 / .0002 | .0084 / .0022 | .0058 / .0002 / .0001 |
| quiet | .0167 | .0154 | .0137 |
| created | .362 | – | .267 |

- Roles: member within 3%, root −20%, single +16%; φ +52%, inner pairs a member 2.35 against 1.59. Still open:
  - one-hop and member-member spill-over are 2-3× too high, because the field has no fold selection: a fold picks small hubs, and the members that touch the other end are vetoed;
  - the member's quiet is 1.4× too high.

**Where ρ is lost.** Quiet by age, rays G against ff5:
- k=0: .0034 against .0005;
- k=2: .0064 against .0056;
- rest: .0060 against .0075.

The deficit at k=0 alone is worth about +.06 created a point a tick, which would put ρ near .12.
- On the rays, at k=0 nothing ever arrives at a single (`vs7.ts`: no arrival 1.000; the point's own shell meets every incoming ray). A member handed back or a root that made rays lights only lines with standing far ends, and does receive: no arrival .79 (member), .87 (root). So quiet = not blocked, and on the rays that is .29 for a single.
- On the field the newborn tag holds n's departing rays at E's start at the field's mean (.12 a way), so it is blocked with (1 − .12)^24.
- On the rays, a point quiet at t has few departing rays at t, because its darkness runs back over several ticks along its lines.
- Following that needs the joint of a line's cells over time (or of neighbouring points' quiet). A product field with one marginal a cell cannot hold it, and the tags hold only marginals. This is a closure with a known gap, which the user's ruling forbids. The next layer has to carry pair correlations along each line (at least o_0 at n with o_1 at the neighbour, through the last few ticks), or the newborn must be conditioned on the history of the tag it came from.

**Critic review of §24 (2026-12-28).** (b): in Tick.ts p1 only standing-alone points trade, but /t is `ν (x: Vertex{busy & vacuum})` and a hub is one Vertex. So by the rule text a busy hub should trade over its out-ends as one owner (pe2 HUBT, cb970a04f803). This is a lowering gap; it was sent to the engine agent. The rays' age table and roles must be retaken after that fix, before any more of the field layer is built; the pair-correlation layer waits on it.
**User decision (2026-12-28, "Both, GPU first").** The two-phase tick lands with the GPU rays as the fast level. The field is swapped in once it matches the rays on every observable. The researcher's state: waiting on the engine agent's hub /t commit (in progress, uncommitted in perf-wt Tick.ts `tradeAt(hub)`). Then: retake vs5-vs8 on it, and build the pair-correlation layer along lines (§24).

## 25. Rays retaken with /t at hubs (twophase 6ebdc272, G 10³ wrapped, settle 200, read 100, 3 seeds; vs, vs5-vs8)

- ρ .10145 ± .0002 (was .1242); quiet .0132; single / root / member .137 / .200 / .663; hub size .. root 4.22; φ .0718.
- Quiet by role is now nearly even: single .0167, root .0143, member .0122. Singles' share of quiet is .17 (was .50).
- Created .264, annihilated .267, rays .2.43 a point a tick.
- Re-creation, P(makes | made k ago) for single / root / member:
  - k=0: .092 / .087 / .086;
  - k=2: .082 / .050 / .048;
  - k=3: .012 / .009 / .010;
  - rest .0116.
  - The strong cycle of §24 (.70) was the hubs not trading. The profile is now close to Gnf's (.094, 0, .053, .019, rest .0101).
- Folds .0091. A fold's new edges: root-root 1.31, one-hop .65, member-member .14.
- Hand-backs: member alone .0082, root alone .0008, hub .0001. Lost edges 2.11 a hand-back.
- Geometry: inner pairs .. member 1.42, .. root 1.70; members adjacent .. standing .99.
- Fold selection (vs8): adjacent members per fold 1.36 against 1.90 for any standing pair. Of those, touching the other end .40 against .75, and not touching .96 against 1.15.
- Against ff5 (no /t, measured before the fix): ρ .0988 and quiet .0137 are now within 3% and 4% of the rays. Roles are off: single .115 against .137, root .145 against .200, member .740 against .663. Folds .0062 against .0091.
- Next: /t in the field at every point not quiet (out-ways only), in the global field and in the tags, and fold selection in the spill-over. Then compare by age and role again.
- **Field ff6 with /t at every point** (TW default; `TW=single` is the old reading; tags' trade the first-order maxent spread). Field against rays:
  - ρ .0935 against .1015 (−8%);
  - quiet .0120 against .0132;
  - created .233 against .264;
  - single / root / member .166 / .145 / .689 against .137 / .200 / .663;
  - φ ~.10 against .072;
  - folds .0081 against .0091.
  - By age: Q1 .070 against .088, Q3 .011 against ~.055, rest ~.010 against .0116.
  - So the tags' trade erases the line's history too fast here, as on Gnf (§24): the first-order maxent spread at full share is too strong for a tag, whose excess is not a point's whole mix. This is to be read off the rays and not tuned: what of an excess on one way stays on it after a tick of /t (Field.ts keeps(), λ_N), against what goes to the point's mix.
- **Order of work** from here:
  1. The tags' trade by λ_N (keep_N per way, the rest spread as the point's mix), not the full maxent.
  2. Fold selection in the spill-over: vetoed members touching the other end, and the small-hub pick.
  3. The pair layer along lines, if (1) and (2) leave the age profile off.
- Worktree for the runs: `git worktree add --detach <dir> 6ebdc272`, with node_modules linked; copy Gnf.ray into its theories.

## 26. Rays at twophase head 4f07dfe7 (after the sync merge), and /t in the tags by keep_N (2026-12-28, wind-down state)

- Rays (vs, 3 seeds): ρ .10095 ± .0001, quiet .0132, single / root / member .137 / .203 / .660, φ .069, folds .0088.
  - These match 6ebdc272 within errors, so the new coin salt moves nothing on the mean. The engine's one-seed .0935 is not the rays' ρ here (perhaps a field reading or another setup); check this with the engine agent.
- Re-creation, single / root / member: k=0 .074 / .078 / .101; k=2 .062 / .043 / .046; k=3 .022 / .021 / .023; rest .0117. Created .280 a point a tick.
- ff7.ts = ff6 with the tags' trade as keep_N of the excess (Field.ts keeps(), copied in, read off the rays' trade loop; keep_N 1, 1, .84, .65, .52, .43 for N = 0..5), not the full maxent. KEEPMODE=maxent is the old reading.
  - On Gnf (no folds): Q1 .042, Q2 0, Q3 .064, Q4 .008, ρ .0979, quiet .0096. Rays Gnf: .094, 0, .053, .019, ρ .1051, quiet .0113.
  - The 3-tick cycle now agrees. What is left is the plain vacuum, with no folds: the field is 7% low on ρ, Q1 is half the rays', and the rest is 10% too few. That is the product closure itself (the head-on correlation of rays that met, and the void running back along a point's lines). So step 3, the pair layer along lines, is needed even without hubs. It is the next job.
- ff7 on G with hubs has not been run.
- Order of work: (1) ff7 on G; (2) the pair layer along lines, first on Gnf against vs7's age table; (3) fold selection in the spill-over.
- Worktree: /tmp/claude-1000/s/682900924797/scratchpad/ffwt at 4f07dfe7, with Gnf.ray copied in. Remove it with `git worktree remove --force` when done.

## 27. Where the product loses the vacuum: ages, and a neighbour's age per way (2026-12-28, `fieldfold/` vs9-vs12, ff8)

Rays on twophase 4f07dfe7 (10³ wrapped, settle 200, seed 1); field = ff7/ff8, TAGS 4.

**ff7 on G with hubs** (t 250, the last 50 read; `ff7-G.out`), field against rays:
- ρ .0938 against .1010 (−7%);
- quiet .0121 against .0132;
- created .235 against .280;
- single / root / member .163 / .145 / .692 against .137 / .203 / .660;
- folds .0080 against .0088;
- φ .102 against .069;
- Q1 .043 against ~.08.
- So the 7% is the same as on Gnf: the hubs add little on ρ.

**What the product drops** (`vs9.ts`, Gnf rays, ρ .1050, quiet .0114):
- An edge's two ends lit together are 1.027× the product (head-on, small).
- A point's two out-ways at the start are 1.87× the product, on two lines or on a line's two ends alike.
- Neighbours are quiet together 1.11× the product.
- Given its near point is quiet, an edge at the start is 00 .826, 01 0, 10 .156, 11 .018. The product gives .801, .094, .094, .011.

**By creation age, most of it goes** (`vs10.ts`). Within one age bucket a point's pairs are 1.0-1.09× the product, against 1.87× overall: the overdispersion is the age mixture, which the tags already carry. What is left is in the 93% of points that made nothing in 8+ ticks:
- P(no arrival) .104 against the product .090;
- P(no block) .086 against .074;
- quiet .0098 against .0067, i.e. 1.47×.
- At age 0: P(no block) .088 against .048.
- A diagnostic (`ff8.ts CORR=`, the rays' factors put on the field's quiet, NOT a closure) gives ρ .1039 against .1050. So ages plus a point's own 48 cells (24 arrivals, 24 block cells) are nearly all that is missing.

**The pairs in those 48 cells** (`vs11.ts`, rest bucket):
- The second-order cumulant sum reproduces P(no arrival)/product (1.1619 against 1.1615) and P(no block) (1.184 against 1.172).
- It does not reproduce all 48 together (1.71 against 1.46).
- The big pair is a way's own arrival with its block cell (dot 2): 1.80×. The ways at 60° (dot 1) are 1.11-1.12× in every class.

**A way's arrival and block cell are one neighbour's two line ends** (`vs12.ts`). By m's own age, the pair is fully explained: at age 0, blk 1.00 and arr .90; within an age the pair is ~1.0. The per-way joint^24 is 1.2756 and the mixture over m's age gives 1.2742. Cross-way (different neighbours) is the remaining 1.46/1.28 = 1.15.

**PAIRW (ff8.ts), derived, nothing measured.** Each way's (arrival, block) pair is read off the neighbour's own tags as a mixture over its ages. On Gnf (no hubs, t 150):
- PAIRW=1 (the rest only): ρ .1009, quiet .0102;
- PAIRW=2 (the tags too): ρ .1012;
- against ff7's .0979 and the rays' .1050.
- That closes about half the gap (7% → 3.6%).
- Left over:
  - adjacent neighbours' ages go together (60° ways 1.11×; neighbours quiet together 1.11×);
  - the age-0 tag's block (Q1 .040 against .088).
- The point's own out-count is not overdispersed within the rest bucket: E[1.105^N] is 1.275 on the rays against 1.276 for the binomial.

## 28. A pair layer on creation ages (ff9 PAIRJ), and what it cannot reach (2026-12-28, vs13-vs15)

**PAIRJ** (ff9.ts):
- Per pair of neighbouring points, the joint of their creation ages J[a][b] (a, b over the tags' ages 0..KM−1, then the rest).
- A point's quiet at age a reads each neighbour's two cells (PAIRW's) by the neighbour's age given its own: F_nm(a) = Σ_b J(b|a) d_nm(b).
- PAIRJ=2 adds the adjacent neighbours' age covariance: a second-order cumulant over the pairs of n's neighbours, through their own J.
- J moves as the two points make rays:
  - each makes at (a, b) with its quiet at a and the factor from the other read at b;
  - the two make together with the extra kap = Π over the common neighbours k of E_k[d_kn d_km] / (E_k[d_kn] E_k[d_km]), over k's ages (COMMON; kap ≈ 1.07);
  - J is held to the points' own age weights by one pass of proportional fitting.
- Everything is derived; nothing is measured.

**Gnf** (no hubs, t 150), ρ against the rays' .1050:

| layer | ρ |
|---|---|
| ff7 | .0979 |
| PAIRW=2 | .1012 |
| PAIRJ=1 | .1022 |
| PAIRJ=2 | .1022 |
| PAIRJ=2 + COMMON | .1022 |

- Quiet .0104 against .0114. The pair layer gains .001 over PAIRW, and the neighbour-pair cumulant adds nothing: the field's J carries almost no correlation (both at age 0 over the product: .926 without COMMON, .997 with it).
- The rays carry much more:
  - neighbours that both made nothing in 8 ticks are quiet together 1.23× the product (`vs15.ts`);
  - with all neighbours' actual ages taken jointly, P(all 48 dark) is .00922 against .00851 for independent ages (`vs14.ts`).
- So the neighbours' correlation in the rays is not made by the pair itself (shared edge, common neighbours). It is carried in from wider clusters.

**Spatial pair function of a point's out-count** (`vs15.ts`, Gnf 10³):
- C_N(r)/var is .019 at d² 1, .012 at 2, .009 at 3, and under the noise (±.004) from d² 4 out.
- At 10³ there is no tail above noise. The critic's algebraic-tail check (W52) needs 16³-20³ on the GPU rays.
- The out-count variance is 7.49 against the binomial's 2.26 (the age mixture).

**Age 0** (`vs13.ts`, Gnf rays):
- A point quiet at t is unblocked at t+1 with .19 / .15 / .08 / .03 for 0 / 1 / 2 / 3 ways whose ray crossed (10) at t.
- It is .084 overall, against the field's Q1 .046.
- The field's newborn tag spreads its 10s per way independently. On the rays they cluster.

**G with hubs, ff9** (t 250, the last 50 read), against the rays at 4f07dfe7:

| | rays | PAIRW=2 (ff8) | PAIRJ=2 | PAIRJ=2 FSEL=1 |
|---|---|---|---|---|
| ρ | .1010 | .0980 | .0993 | .0996 |
| quiet | .0132 | .0131 | .0135 | .0131 |
| created | .280 | .257 | .263 | .262 |
| folds | .0088 | .0087 | .0089 | .0084 |
| single / root / member | .137 / .203 / .660 | .165 / .143 / .692 | .166 / .142 / .691 | .195 / .111 / .694 |
| new edges a fold, rr / one-hop / mm | 1.31 / .65 / .14 | – | 1.42 / 1.12 / .29 | 1.42 / .85 / .22 |

- **FSEL** (fold selection, ff9) works by Bayes on the fold:
  - a member x of n touching m is there only if no edge x–m carried;
  - a hub's offers are all its points' (offH), and a member's offers make this fold less likely (the small-hub pick).
  - It moves the spill-over two-thirds of the way to the rays.
  - The roles get worse: roots .111 against .203. Members per root are 6.3 against the rays' 3.3 (.660/.203).
- So the fold layer's error is in the roles' bookkeeping, not in the spill-over: single = Π(1 − φ) and root = 1 − mem − single take a point's inner edges as independent. The next fold-layer job is a hub-size (or root-count) variable carried per point, not read off φ.

## 29. The held profile round a fixed body, rays (2026-12-28, `fieldfold/vs16.ts`, `vs16-G.out`)

G, 12³ joined, a fixed one-point body at b .1, settle 200, read 200 ticks, seed 1, against the same box with no body.

Held (1 − single), by shell r:

| r | 1 | 2 | 3 | 4-9 |
|---|---|---|---|---|
| body | .824 | .884 | .865 | .857-.873 |
| empty | .852 | .867 | .884 | .862-.875 |

- ρ: r 1 .104 against .103, and .0996-.1014 against .1003-.1016 from r 2 out.
- Quiet: from r 2 out, .0115-.0133 against .0125-.0138.
- So on one seed of 200 ticks there is no held profile beyond the first shell above the noise (±.01 on held). The body's influence is not seen past about one hop, as main found.
- A field comparison needs bodies in the prototype, which the ff* files do not have yet (Field.two() throws on sources as well). Small profiles need many seeds; the GPU rays are the level for that.

**State for a successor** (where the field stands, the order of work):
- Best prototype: `fieldfold/ff9.ts`, run as `HERE=<twophase worktree>/physics.orbitmines.com TH=G T=250 PAIRJ=2 [FSEL=1] node ff9.ts`.
  - Its layers are: tags (creation age), the hub layer by edge kind, PAIRJ (pair-of-points age table, with the per-way neighbour mixture and the adjacent-neighbour cumulant, COMMON coupling), and FSEL.
  - It takes about 5 minutes per 50 ticks at 10³ on one thread.
- Against the rays (G 10³): ρ −1.4 to −1.7%, quiet ±2%, folds ±4%, created −6%.
  - Single / root / member are off by +20-40% / −30-45% / +5%.
  - Members per root are 4.9-6.3 against 3.3.
- Next:
  1. Carry the root share per point as its own variable (folds of two singles add a root, folds of two hubs remove one, the last member handed back removes one), not as 1 − mem − Π(1 − φ).
  2. The rest of ρ comes from wider clusters: neighbours both quiet 1.23× on the rays, against the pair table's 1.00.
  3. Bodies in the prototype, then the held profile against the rays with enough seeds.
  4. Port into Field.ts only once (1) to (3) are within the rays' noise.
- Worktree /tmp/claude-1000/s/682900924797/scratchpad/ffwt (twophase 4f07dfe7, Gnf.ray copied in) is still there for these runs.

## 30. Roles carried per point, and bodies in the field: the first held profile (2026-12-29, `fieldfold/ff10.ts`)

**ROOTS** (ff10). Each point carries its role as its own variable: P(single) and P(root holding k members), k = 1..24 (24 = 24 or more).
- A fold of hubs sized a and b makes one root holding a + b + 1. The other end becomes a member; which end is the edge's flip, half each.
- A hand-back thins a root's members binomially, by its adjacent members' own chance of being handed back alone. The root's own event (root alone, or hub quiet) then takes one more member.
- A root left with no members stands alone. single = P(size 0), root = the rest of the standing share.
- **ROOTA.** A quiet root hands back its newest member with no ray that is not quiet, out of all its hub's members (nqnew in Tick.ts), not only the adjacent ones. With k members that is 1 − (1 − p)^k, where p is the chance for one member (the mean over its adjacent members).
- **RSEL.** The sizes are taken given the fold, by the no-carry veto: P(a | fold) ∝ P(a) · V^(a/ā), where V is the members' veto factor at that end.
- **PICK=0.** Offers are written only between standing points (Kernel.ts `folds: 'standing points'`), so a hub's offers are its root's alone. FSEL's members'-offers term (offH) was mis-derived and is off under PICK=0.

G 10³, t 250, the last 50 read; rays at 4f07dfe7:

| | rays | ff9 FSEL | ROOTS | ROOTS RSEL PICK=0 | + ROOTA |
|---|---|---|---|---|---|
| ρ | .1010 | .0996 | .0996 | .0996 | .0996 |
| quiet | .0132 | .0131 | .0131 | .0131 | .0131 |
| folds | .0088 | .0084 | .0084 | .0085 | .0087 |
| single / root / member | .137 / .203 / .660 | .195 / .111 / .694 | .165 / .141 / .694 | .149 / .154 / .697 | .150 / .157 / .693 |
| root-alone hand-backs | .0008 | .0004 | .0004 | .0004 | .0006 |
| members a root | 3.3 | 6.3 | 4.9 | 4.5 | 4.4 |

- Σ k·P(root, k) tracks the members to within 0.4%, so the bookkeeping is consistent.
- Still open: members are +5%, and a member's hand-back chance is .0123 a tick against the rays' .0138.

**Bodies** (ff10 BODY=b, a fixed one-point body at 0,0,0):
- /S.1: after routing, the body lights each way that leads out of its hub and is dark, on a coin of b. A fixed body always stands (stand 1024).
- The body is never folded into another hub ('is pushed': free = 0). So half the fold flips with a body end fail, and when it does fold the body is the root.
- The body makes no creation and is never quiet. BODY=0 is a dark body.

Held (1 − single) by shell (Euclidean torus distance rounded, as vs16), 12³, t 250, the last 50 read, minus the far shells' .8498, in %pt:

| b | r1 | r2 | r3 | r4 | r5-10 |
|---|---|---|---|---|---|
| .1 | +1.97 | −.27 | +.11 | +.02 | ±.03 |
| .04 | +.88 | −.14 | +.03 | 0 | ±.01 |
| 0 (dark) | +.12 | −.04 | −.03 | 0 | 0 |

- Members at r1: +6.3 (b .1), +4.0 (b .04), +2.4 (dark). The body is always a root.
- Quiet at r1: .0109, .0122 and .0131, against .0131 far.
- Past r2 the profile is a damped oscillation that falls faster than a power law, with no 1/r or 1/r² tail at the 1e-4 level.
- Against the rays: at b .04, d1 is +1.9 ± 1.2 (main's GPU pilot) against the field's +.9. At b .1, 12³, main quotes +12 and vs16 gave −2.8 (one seed). The definitions are to be checked.
- 16³ at b .1 is running.

**§30 continued: held share by hop shell, and the unfold permutation on the field (2026-12-29).** The observable is the test-builder's held share (a member, into ≥ 0) by hop shell, against a dark-body twin under the same reading. Hop 1 is the same 18 points as r1. 12³, t 250, the last 50 read; each point's values are in `ff10-G-*-12.json`.

| reading | b | shell 1 | shell 2 | shell 3 |
|---|---|---|---|---|
| (a) adopted | .04 | +1.65 | | |
| (a) | .1 | +3.90 | | |
| (a) | .4 | +13.6 | | |
| (b) roots hand back nothing | .1 | +3.87 | −.07 | +.07 |
| (b) | .4 | +13.79 | −.23 | +.23 |
| hub /t off (TW=single) | .1 | +3.24 | −.05 | +.06 |
| hub /t off | .4 | +11.14 | −.14 | +.21 |

- Rays: 3.4 ± 1.3 (b .1), 1.9 ± 1.2 (b .04), 14-16 (b .4). The field agrees at shell 1 under every reading.
- Shell 2 is about −2% of shell 1 and shell 3 about +2%. The field, like the rays, carries nothing past one hop.
- (a) and (b) hardly differ, because roots' hand-backs are ~9% of all of them.

**§30 state (2026-12-29, for a successor).**
- **ff10 switches:**
  - ROOTS, ROOTA, RSEL and PICK=0 (the standard set);
  - BODY=b, with DUMP=json and hop shells;
  - UNFOLD=a|b|m1 (m1 = W62 M1, whole-hub unfold);
  - OCC=line (W62 M2, a ray through a hub occupies its line's members);
  - TW=single (hub /t off);
  - BEAT=1 (logs annihilated and created each tick).
- **Runs:** `scratchpad/adark.sh` runs the (a) dark twin and b .1 by hop shell. Then `q2.sh` runs vs17 (the rays' aggregate beat: G 10³ × 3 seeds, XOR, G 12³ body .1/.4 × 2), then `m12.sh` (field M1 vacuum for 300 ticks, then the M2 ladder 0/.1/.4).
- **vs17** (W63): period-2 power by region size (∝ N incoherent, ∝ N² locked), lags 1-8, C2(r) at periods 2 and 3 by windowed demodulation out to half the box's hop, and ⟨z²⟩ by shell round a body.
- **Pre-registered (W63):** (i) ξ ≫ 1 hop with no source; (ii) the body's phase shift ∝ 1/d against 1/d²; (iii) a phase front at about c.
- **M1 on the rays** waits on the engine's `unfolds: 'whole hub'` commit. Run it at G 10³ for 300 ticks (ρ, members, hub size, quiet against t), and reject M1 if it freezes.
- **Beat test (rays, 6³, the exact beat with one ray flipped):** both meets readings give the same series and settle to ρ ~.11 by tick 9. The user's ruling: the beat is aggregate.

**§30: M1 on the rays** (`vs18.ts`, joint 1c491fc8, `unfolds: 'whole hub'`).
- **Vacuum, G 10³, 300 ticks.** ρ stays ~.097 and quiet ~.013, so the rays don't freeze. Members climb from .76 (t 40) to .88 (t 300), and hub size from 4.6 to 8.6, still rising. The default holds at .65 members and hub size 4.2.
- **Body at 12³**, held share by hop, the last 100 ticks, 2 seeds:
  - hop 1 is saturated (.89-1.0) with or without light;
  - hop 2 is .82-.86 with a body, against .86-.87 for the dark twin;
  - hop 3+ is flat at ~.87.
- No body-centred region. M1 is rejected as a source of reach. The field's M1 over-froze (ρ .079 at 6³, t 30).

**§30: why held stops at one hop, and what 1/d needs (2026-12-29).**
- **The excess.** held excess(d) = h(1 − h)·[δF/F + δτ/τ], with h(1 − h) ≈ .21.
  - τ: a member returns when it is quiet, so δτ/τ = −δq/q.
  - δq/q ≈ −Φ(d)/(1 − ρ), with Φ = 24·b·e^{−(d−1)/ℓ}/N(d), ℓ 5.3, N = 18, 74, 170.
- **Shell 1:** predicted −.148 against the field's −.17, so +3.7 against +3.9.
- **Shell 2:** predicted −.030 against the field's −.009. That is screening: /2's arrival veto removes shell 1's creation, about .4 of the body's flux at b .1.
- **Why it can't travel.** Held moves only by folds: D ≈ .009 hop² a tick, and with τ ≈ 180, λ = √(Dτ) ≈ 1.3 hops. 1/d out to d 6 needs Dτ ≥ 36, about 20×.
- **Prediction for the head:** quiet's shell-2 to shell-1 ratio ≈ .06; held's ≈ −.02.
- **Readings proposed:**
  1. folds 'all it holds' (/1's vertex = the hub; the held region moves);
  2. M3 (/t at held points only; the user decides);
  3. M2 (occupancy along the hub's line);
  4. lights 'all it holds'.
- **M6 in ff10:** fold-in per standing point and member lifetime by hop, queued at 12³ for b 0, .1 and .4.
- **Hop-shell references** (`shellR.ts`, EVEN24, the same at 12³-20³). Shell means over shell 1's: 1/R gives .544, .362, .270, .215 at hops 2-5; 1/R² gives .293, .128, .071, .045.
- **folds 'all it holds'** (test-builder, 16 seeds, 16³, t 2000-2400): h(2)/h(1) −.100 ± .041 and h(3)/h(1) .028 ± .030. It does not spread.

**§30 wind-down (2026-12-29, researcher stopped at main's request).** All background runs are killed. The (a) b .1 hop-shell run, the vs17 CPU pilots and the field M6, M1 and M2 runs did not finish. The GPU vs17 and the rays' M6 (test-builder) supersede them.
- **Field state:** ff10 = ff9 + ROOTS/ROOTA/RSEL/PICK=0 + BODY + UNFOLD a|b|m1 + OCC=line + TW=single + BEAT + M6 by hop + DUMP.
  - Roles at 10³ are single/root/member .150/.157/.693, against the rays' .137/.203/.660. ρ is −1.4%.
  - Held at shell 1 matches the rays: +3.9 at b .1, +1.65 at b .04, +13.6 at b .4.
- **Readings tried, none reaching past shell 1:**
  - rays: (a), (b), /t off, M1 (coarsens everywhere), folds 'all it holds' (h2/h1 −.10 ± .04);
  - field: (a), (b) and /t off.
- **Open readings:**
  - M2 (occupancy along the hub's line; engine, after the landing);
  - M3 (/t at held points only; needs the user's OK on the word `vacuum`);
  - M4 (which member is handed back);
  - lights 'all it holds'.
  - The bar from §30's derivation is Dτ ≥ 36 hop² (now ~1.6).
- **Registered predictions:**
  1. Quiet's shell-2 to shell-1 ratio ≈ .06 on the current head (field .053 at b .1, .072 at b .4), and held's ≈ −.02 (rays' M6, test-builder).
  2. hubTrades 'no' ladder: the field gives d1 26 %pt per unit b against the test-builder's ~11, and h2/h1 ≈ −.01, h3/h1 ≈ +.02.
  3. W63 beat (GPU vs17), unchanged from the critic's registration: (i) ξ ≫ 1 hop with no source; (ii) the body's phase shift ∝ 1/d against 1/d²; (iii) a phase front at about c.
  4. folds 'all it holds', registered after the run (late): λ 2-3.5 hops, h2/h1 .2-.4. The run gave −.10, so it failed.
- **References:** hop-shell 1/R .544/.362/.270 and 1/R² .293/.128/.071 at hops 2-4 (shellR.ts).
- **Worktrees to remove:** scratchpad/ffwt (4f07dfe7), scratchpad/m1wt (1c491fc8).
