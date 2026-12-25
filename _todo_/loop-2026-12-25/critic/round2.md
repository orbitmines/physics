# Critic, round 2 (2026-12-25)

Worktree: /tmp/claude-1000/s/682900924797/scratchpad/critic2-wt (editor HEAD 9f0f1403, detached). The atom.tones runs read the
theorem worktree /tmp/claude-1000/s/682900924797/scratchpad/thm-wt. Scripts and logs: /tmp/claude-1000/s/682900924797/scratchpad/critic2/s/.
CPU only. Every number below was run, unless it is marked "read off" (quoted from G.md or the code).

None of these repeat round 1. Ranked by severity.

---

## 1. FATAL: nothing propagates. Light, gravity swings and every signal diffuse, so there are no waves of any kind

**Claim.**
- spec/answers.md (11-26): "Light would always move at c."
- G.md dynamics.wave says "What lasts is the heading, which no rule changes, and it only spreads."
- G.md gravity.waves says "Nothing a source does in time is sent on as a wave", with ℓ(P) ≈ P/4.

The theory admits that pull swings die out. It never states the consequence: the rules have no propagating mode at all. That covers light, not only gravity.

**Tests.**
- (a) `pulse.ts .8`, field, box 32×8×8. A slab |x| ≤ 2 of vacuum going +x (ρ∞(1 + 0.8 ûₓ)) is a light pulse in the only sense the rules allow. Its total heading is kept to 1e-4, as heading.kept says. But where that heading sits barely moves:

  | t | 0 | 2 | 4 | 6 | 8 | 12 |
  |---|---|---|---|---|---|---|
  | centroid of heading | 0 | 0.09 | 0.22 | 0.31 | 0.39 | 0.50 |
  | rms width | 1.41 | 2.17 | 2.89 | 3.46 | 3.96 | 4.80 |

  The centroid moves at about **0.04 c**, and slows down. The width grows as √t (D ≈ 0.9 steps²/tick). Only a 1e-3 tail front goes at about c.
- (b) gravity.waves, reproduced exactly (`surv.ts pulse 28 6|10 16`): swing 0.394 at R=6 and 0.145 at R=10, so ℓ(16) = 4.0. A swing of period P survives only about P/4 steps.

**Why it is fatal.**
- This needs no SI link. Any oscillation that reaches a distance L must have period P ≳ 4L/c, so a detector can never be more than about a quarter wavelength from the source.
- LIGO sees about 1e24 gravitational wavelengths between source and detector.
- Every image of a distant object needs light that keeps its direction over ≫ 1e20 wavelengths.
- Interference, diffraction and the double slit all need a phase-carrying mode, and the rules have none (Γ(2k)/Γ(k) = 5.1, i.e. diffusion).
- "Light moves at c" holds only for the 1e-3 front, which round 1 #5 also shows going faster than c in its first ticks.

**What a fix must do.** Find a mode that is kept and moves rather than spreads: a ray whose heading survives /t, or a /t that does not trade an isolated ray. Then show a pulse whose centroid moves at c with bounded width over ≥ 20 steps, on both levels.

---

## 2. FATAL: Newton's first law fails and there is no inertial frame. Free bodies run away to β* ≈ 0.8 c

**Claim.** G.md dynamics.selfpush states this itself ("a body left alone is driven to β*... Newton's first law holds only at rest"), and the registry marks it as **standing**. dynamics.wind adds that "a vacuum at rest is the one with the least lit, and so a frame of its own".

**Tests.** `surv.ts coast 20 .25 ...`, field, every rule on, settled vacuum, b=.25, M=2000 (given by hand, as in Survey.ts):

| β | 0.050 | 0.100 | 0.196 | 0.447 |
|---|---|---|---|---|
| dp/dt a tick | −0.0023 | +0.0010 | +0.0057 | +0.0077 |

β=0.447 reproduces the theorem's 0.007697 to 4 digits. Rest is stable only below β ≈ 0.07. Above that, every free body gains momentum along its motion until β* ≈ 0.71–0.89.

**Consequences.**
- No Galilean or Lorentz invariance. An absolute rest frame is detectable both by the self-push and by ρ(wind) (dynamics.wind: 0.2014 against 0.1979).
- No thermal equilibrium of bodies with the vacuum. Equipartition would need ⟨p²⟩ ∝ M·T. Here every body is driven to the same *speed* β*, whatever its mass. Round 1 #6 found m=1 bodies on the rays at 0.95–0.99 c.
- The gas, the orbits and the galaxies all need bodies that keep their velocity.

**What a fix must do.** dp/dt(β) ≡ 0 to the noise on both levels, for every β and every mass. That probably needs emission or the fold push to be symmetric in the body's own frame, not the lattice's. Then show the same with an M that the rules give, not M=2000.

---

## 3. SERIOUS: atom.tones fits any smooth curve. It says nothing about hydrogen, and "nothing about hydrogen is put in" is false

**Where.**
- gen/orbitals.ts design(): the target is `R(n, l, r/scale)`, i.e. R_nl itself.
- `scale = INNER/firstNode` (INNER = 1.8), or PEAK/(2n) when there is no node.
- The fit is made on F/E, with E the rules' own fall-off divided out.
- physics/Atom.ts: `stands: twoMost - freeMost < .05 && two - free < .03`. This is relative only; it never checks how well R_nl is fitted.

**Tests** (`atomtest.ts`, the theorem's own fitter on its own response data; the 12 baseline numbers reproduce G.md exactly).

(a) **Non-hydrogen targets fit as well as hydrogen** (hydrogen median two-tone 0.074, worst 0.153). l=0 response, same radii:

| target | two-tone error |
|---|---|
| node at 4 only | 0.043 |
| nodes 2.5, 5.5 | 0.081 |
| nodes 3, 6, 8.5 | 0.091 |
| 1/r² | 0.133 |
| r·e^(−r/8) | 0.005 |

Only targets with node spacing below about 3.5 steps fail (cos(πr/2.4)e^(−r/6) gives 0.57). Those are exactly the ones that need more than the response's ~5 singular values. So the theorem measures the field's low-pass bandwidth, and "fundamental and octave" is just the first five basis functions of a smooth 20-tick vector.

(b) **No single Bohr radius.** The per-state scale implies a0 = 2·scale/n = **3.0 (1s), 0.90 (2s), 0.75 (2p), 0.95 (3s), 0.30 (3p), 0.33 (3d), 0.96 (4s), 0.33 (4p), 0.15 (4d), 0.19 (4f) steps**, a 20× spread. Every node-free state (1s, 2p, 3d, 4f) is put with its peak at r = 3, so the atom does not grow as n². The first node of every noded state is pinned at 1.8. With one common a0 (0.5–1.2) the fits stay just as good, because the fit range r < 9.5 cannot tell them apart. That is the same insensitivity as (a). The third 4s node (14.9) lies outside the response's reach (RM = 10) and is never tested.

(c) **The "exact" step is not exact.** G.md step 4 is "**exact** · what adds: F = Σ G·S". The generator's own header says "twice the sending gives 1.86 times the field", so it is 7% non-linear at amplitude 2. Opposite signs annihilate (/M.1), so superposition fails most precisely where S changes sign, and that is what makes the nodes.

(c′) **Real non-linear runs** (`h2.ts n,0,0 25 100`): the presets' own solved sendings, XOR+XOR, field, 48 ways, fine 2, open ends. The box is 25 rather than 41 (CPU cost: 13–20 s a tick). The Y_00-projected polarity's sign changes, read over the last period:
- **2s**: prediction 1.75. Run: 1.88 at mod 19, 2.38 at mod 0.
- **3s**: prediction 1.75, 6.65. Run: 1.88 and 6.38 at mod 19; 2.88 and 6.88 at mod 0.
- **4s**: prediction 1.75, 6.35. Run: only **one** node at every phase near the strobe (7.38 at mod 19, 8.13 at mod 0), and 1.88 with 9.13 at mod 1. **4s is not reproduced at any tick.**

More important, the "nodes" are **travelling**. Within each period the 2s sign change sweeps outward from 1.9 to 9.1 steps, about 0.4 steps a tick (log: h2_2,0,0.log), and a new one is born at the nucleus every period. A hydrogen stationary state has a time-independent density. Here the orbital is a travelling sign wave that matches R_nl at one tick in 20, so the stroboscope makes the "state". A reading one tick off moves the 2s node by 0.5 steps (28%).

(d) **What is drawn is not what is there.** E(r)/E(1.05) is 0.057 at r=5 and 0.0061 at r=9.45 for l=0, and 6e-4 for l=3. The fit and the films (Orbital.ts `against`) divide this out, multiplying the outer cloud by up to 160× (l=0) and 1600× (l=3). The outer nodes are features of a signal 1e-3 of the inner one. On the rays that is below the noise, so the atom exists only on the deterministic field.

(e) The response data were "measured on the card (gen/orbitals/measure.mjs)", and that script is in neither worktree, so the theorem's input cannot be reproduced.

**What a fix must do.**
- Fix one a0 for all states.
- Make the theorem fail for non-hydrogen targets. A null test like (a) should be part of it.
- Label superposition "computed", with its error.
- Show the nodes in a full non-linear run, not in Σ G·S, at every tick and not only at the strobe. A stationary state must not need a stroboscope.

---

## 4. SERIOUS: "hydrogen" has no energies, transitions, lines, ground state or electron. n is only a label

**Where.**
- session/OrbitalSending.ts: P = 20 for every state.
- session/Orbitals.ts: `bright = .5·|Y_lm|·|S|`, `polarity = sign(Y_lm)·sign(S)`.
- A grep of the editor and physics repos finds no energy, Rydberg, transition or spectral-line quantity anywhere.

**Holes (read off and exact).**
- **Nothing differs between n.** All states share one period, one brightness scale and (by item 3b) one size. No quantity goes as 1/n², so there are no Lyman or Balmer lines, no transition and no emission line. The 1/n² spectrum is the single most precise fact about hydrogen (Rydberg to 1e-12), and the theory has nothing to compare with it.
- **Y_lm is imposed by direction.** The angular nodes are the source's brightness pattern, carried by a field that is a low-pass filter. 2l+1 degeneracy, the selection rules Δl = ±1 and L² eigenvalues have no counterpart.
- **No electron.**
  - ∫Y_lm dΩ = 0 for l > 0, so every p, d and f "electron cloud" carries net polarity **zero**, while s states carry one sign. The charge of "the electron" depends on its state.
  - The sign of ψ is drawn as observable polarity, while in QM it is unobservable and only |ψ|² is a density.
  - The cloud is screened (em.cloud ℓ = 4.2) and polarity is not conserved (round 1 #3). If the nucleus stops sending, the "atom" is gone in a few ℓ/c.
- **No stability or ground state.** The state is whatever schedule the nucleus is given. Nothing makes 1s preferred, nothing decays to it, and nothing stops a 2p from being sent forever.

**What a fix must do.** Give the states something conserved that the rules pick out (a period, a count or a winding) and that orders them as −1/n². Then show a transition between two of them that emits something with frequency ∝ (1/n₁² − 1/n₂²).

---

## 5. SERIOUS: gravity depends on the bodies' sending phase and on the parity of their distance

**Claim.** G.md gravity.phase, rerun here and reproduced to 3 digits (`surv.ts phase 4 5`, box 20):
- R=4: same ticks −0.172, opposite +0.688 (of F_on).
- R=5: same ticks +0.549, opposite −0.032.

**Holes.**
- Two identical bodies with period-2 clocks **repel** at R=4 when in phase, and the sign flips with each step of distance.
- Composite bodies are clocks (the hydrogen nucleus has P = 20; every body made of sub-parts that send on schedules is one). So the gravitational coupling depends on internal clock phase and on R mod 2. That is a composition-dependent force beyond round 1's brightness WEP failure, and a lattice-parity artefact at macroscopic R.
- The theorem's headline "F_in + F_out = ½F_on" is printed as a result, but the run gives 0.516 and 0.517. That is 3.2% off, and the runs are deterministic (no error bar), so the equality is false as stated.

**What a fix must do.** The pull must depend only on the time-averaged sending, not on relative phase or on R parity. Alternatively, show why every physical body's phase averages out, and print 0.516, not ½.

---

## 6. SERIOUS (registry integrity): "standing" means "the run said what the text says", including failures; one theorem is a tautology

- **All 65 of 65 G theorems are `standing: true`** (languages/physics.ts/theorems.ts). That includes:
  - dynamics.selfpush (a failure of Newton's first law);
  - gravity.waves (no waves);
  - dynamics.outflow (it stands because the rays' error is huge: rays 6.45 ± 2.8 against field 2.95, and 6.29 ± 3.9 against 2.41; at every radius the rays are 1.5–2.6× the field);
  - atom.tones (a relative criterion, item 3).

  A reader of the generated article cannot tell a confirmed failure from a confirmed law.
- **dynamics.correlation is an accounting identity.** c⁺ and c⁻ are *defined* as the rays' measured S⁺ and S⁻ minus the field's at ρ_rays. At steady state S⁺_rays = S⁻_rays, so F(ρ_rays) − ρ_rays = c⁻ − c⁺ holds by construction. The "to 0.1%" (0.000993 against 0.000994) only tests that F is linear over 0.001. It explains nothing.
- **The rays' ρ∞ is not known to the precision quoted.** `rho.ts`, box 12, rays, 6 seeds, ticks 40–80:

  | start | ρ (mean ± err) | range over seeds |
  |---|---|---|
  | .02 | 0.19844 ± 0.00021 | 0.1977–0.1991 |
  | .35 | 0.19905 ± 0.00017 | |
  | .9 | 0.19925 ± 0.00023 | |

  The theorem has 0.1996 ± 0.0002 at .02. My result is 4σ from it, and the only change is the RNG that lays the start. The start dependence (0.0008, ~3σ) means "within a few ticks" is not true at this precision either. Seed-to-seed scatter at a fixed start is 0.0006 (seed 1: 0.19881; seed 2: 0.19941), against a claimed ±0.0002. The whole correlation offset that dynamics.correlation "explains" is 0.00099, the same size as this scatter.
- Reproduced cleanly, so not holes:
  - gravity.phase (item 5);
  - gravity.waves (0.394 and 0.145 against 0.39 and 0.15);
  - dynamics.selfpush at β=.447 (0.0076969 against 0.007697);
  - atom.tones' 12 fits (exact from stored data);
  - a0.empty's arithmetic ((1 − .938)·.7537/.2839 = .1646).

**What a fix must do.**
- Split "standing" into *law confirmed* and *failure confirmed*.
- Give rays numbers from independent seeds and starts, with the start RNG varied, and with tick autocorrelation in the error.
- Recast dynamics.correlation as a bookkeeping identity, or predict c± from the rules before measuring them.

---

## 7. MINOR (reproducibility): the field level is deterministic and seedless, the rays depend on two RNGs, and the card path is not cross-checked

- Same seeds twice gives bit-identical rays (good).
- But the World seed and the start-lighting RNG each move ρ by ~3σ of the quoted errors (item 6).
- Theorems that rest on card measurements (atom.tones' G(r,τ)) have no CPU cross-check in the registry, and the script that made them is missing (item 3e).
- No theorem is run on a second geometry (round 1 #9 named this for Ḡ; it holds for ρ∞, ℓ, β* and the tones too).

**Fix.** Add a CPU check of one card measurement, commit measure.mjs, and vary the RNG family in the rays' error bars.

---

## Looked at and not raised

- **Quantum claims (double slit, uncertainty, spin).** Neither G.md nor spec/answers.md claims them, so the only hole is item 1: no phase-carrying mode exists to make them.
- **Thermodynamics.**
  - The vacuum is an attractor from every start (dynamics.attractor), which is a many-to-one map, so an arrow of time is built in.
  - The settled vacuum has no temperature parameter: one fixed point, and nothing to tune it with.
  - Thermal equilibrium of bodies fails, through item 2.
- **Cosmology.**
  - H(matter) in a0.measured goes as (H/H_e)² − 1 ≈ 0.54–0.62·x. That is roughly Friedmann-like, so it is not a new hole beyond round 1 #4 and #9 (H's size, the Ω_Λ import).
  - There is no a(t), no matter era and no CMB claim.

