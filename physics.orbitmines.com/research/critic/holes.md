# Critic: holes, and the smallest local changes that could close them (2026-12-28)

Each hole has four parts: the evidence, the reason it is a hole on the theory's own terms, and the smallest reading or
rule change that could close it. Where it fits, the change uses non-trivial space: joins, folds, two-mouth nuclei and
arbitrary connections. Then come the literature and a test that decides.

Nothing here is adopted. Any wording of a rule needs the user's OK (AGENTS.md). Ranked by how much each would recover.

## H1. There is no light: the vacuum is a fluid, its sound overdamped at long wavelengths, and nothing is transverse

**Evidence:**
- Heading is kept exactly but spreads diffusively, D ≈ 0.9–1.1 (§10.1). A dense beam drifts at .18–.26 c, a sparse train
  at .02 c.
- The heading current has a damped longitudinal branch, c_s ≈ .93, with no transverse branch (§10.28, §10.34).
- In the ring cavity, Q *rises* with k: lines are resolved only for k ≳ .8, and the lowest modes of a big cavity are
  overdamped (§10.34).
- Polarity is relaxational: Γ = κ + D_p k² (R4).

**Why it is a hole, even for aggregate light.** The packets-with-vacuum-between picture needs the packets' envelope to go
at c. A diffusing envelope has no speed, and no long-wave mode carries a pattern.

**Two structural facts to check first (measurement before rules):**
1. **Q rising with k is a telegraph signature**: ω² = c_s²k² − Γ₀²/4, with a k-independent damping Γ₀ ≈ 1–1.5 a tick.
   - Exact Σheading forbids Γ₀ > 0 at k → 0 for the heading density itself. Momentum can only leave a long-wave mode
     through a flux ∝ k.
   - So one of two things is true: the observable (the heading current per plane on a graph whose points fold and
     unfold) is not the conserved density, or some pass moves heading between modes non-locally.
   - **Test:** Γ(k) of the conserved heading density on the field, periodic L 32, 64 and 128, k down to 2π/128. Then a
     per-pass ledger of the k = 2π/L Fourier mode, alongside A8's total.
   - If Γ → 0 as k → 0, long-wave sound exists, and "light at c_s ≈ .93 c, longitudinal" is the theory's light. Then
     em.light becomes "partial", with its speed and polarisation as the open part.
2. **The polarity current is destroyed at every opposite-polarity meeting.** Take + heading u and − heading −u:
   - they carry polarity current 2u;
   - /M.1 annihilates them to 0, or under R1 bounces them to −2u;
   - an alike meeting of identical rays is the same state as passing through, so it keeps the current.
   - So the polarity channel *must* be relaxational at the rate of opposite meetings. **No wave can live in polarity
     without a change to /M.1.**
   - Verify with a per-rule ledger of Σ polarity × u.

**Smallest changes that could give propagation (permute):**
- **(a) A reversible /t.**
  - /t's coin is "at random". The user allows rewording /t: "the point of it was to spread from a discrete setting at
    1/R² ... if that can be achieved locally in a different way which would recover QM you can change it" (12-27).
  - Replace the coin with a deterministic, invertible choice from the point's own state: a fixed cyclic order of the
    matching pairs, or one chosen by the XOR of the polarities there.
  - This is a quantum-walk coin. Walks with a unitary coin spread ballistically (σ ∝ t) and have Weyl, Dirac and Maxwell
    continuum limits:
    - Bialynicki-Birula 1994, doi:10.1103/PhysRevD.49.6920;
    - Meyer 1996, arXiv:quant-ph/9604003;
    - Bisio, D'Ariano, Perinotti 2016, "Quantum cellular automaton theory of light", arXiv:1407.6928;
    - Arrighi, Facchini, Forets 2014, arXiv:1404.4499, for discrete Lorentz covariance.
  - It also helps quantum.unitarity and conservation.time-reversal (§10.21, §10.29). Gauss keeps, because straight rays
    already give 1/R² (the flux calibration's /c + /S.1 case).
  - Check: quantum.ballistic-spread (missing-tests A12), Gauss, Newton at R ≥ 12, and the vacuum's ρ.
- **(b) A rigid vacuum from joins.**
  - Transverse waves need shear rigidity. MacCullagh's rotationally elastic ether (1839) gives Maxwell's equations
    exactly. The modern duality between elasticity and gauge fields:
    - Kleinert, *Multivalued Fields* (World Scientific 2008);
    - Beekman et al. 2017, Phys. Rep. 683, 1, arXiv:1603.04254.
  - In this theory, rigidity would be a vacuum whose connections keep a local frame: angular momentum kept, vortices that
    persist.
  - Today a vortex dies in about 7 ticks (§39). First settle whether L is kept (test-accuracy.md W6).
  - A sparse random set of joins (missing-tests A11) is the cheapest way to probe whether non-trivial space adds rigidity
    or only localises.
- **(c) Do not** stop creation or impose a field to make a beam propagate. AGENTS.md forbids it.

**What it would recover:** em.light, quantum.dispersion, quantum.interference, gravity.bending's observable,
em.nondispersion and relativity.source-independence.

## H2. A rest frame bodies can detect: the anti-drag, and news faster than a ray

**Evidence:**
- A body in the vacuum is pushed *forward*. F rises from 0 at rest, and every body runs to β\* ≈ .48–.57 (reading A) or
  > .8 (c0) (§10.19, §10.20).
- All of it is /1, the fold push on the body's edges, and it is there at b 0. So it is the hole's lag, not the body's
  sending.
- Sized: 1.7–2.5e-3 a tick at β .1–.2 (hand mass 2000), against a pull of ~3e-7 at R 10. That is 10³–10⁴×, not
  negligible by the "judge by size" rule.
- As written, news runs at ~1.9 a tick (§10.18).

**Why it is a hole in the theory's terms.** A global tick and a vacuum frame are allowed. Relativity holds if no internal
experiment can find the frame (the Lorentz–Poincaré view: Bell 1976; Mansouri & Sexl 1977, doi:10.1007/BF00762634). Here
every free body finds it by accelerating to β\*. That is also gravity.first-law's fail, and matter.brownian's runaway.

**Smallest changes (both proposed before, not run to the end):**
- **(a) "A body also meets what it crosses on a step"** (§10.20 candidate a). The head-on crossings run ∝ β (.036, .122,
  .237 a tick at β .1, .3, .6), giving an Einstein–Hopf drag of ≈ 0.2·β, about 100× the thrust.
  - Risk: a drag also picks out the frame. A Lorentz-invariant vacuum gives *no* net force at any β.
  - The test is therefore not "does it cancel at one β" but "is F(β) = 0 for all β to within the noise". If (a)
    over-cancels, look for a reading where crossing and lag balance identically: the same events seen from ahead and
    behind.
- **(b) Own-ways creation** ("both, was, own", held: "Fix first"). It brings news to 1 hop a tick (§10.18) and cuts the
  thrust to 53–70%.
  - Its open items are listed in §8.3. Once fixed, it should go in for causality alone.
- **(c) A vacuum whose frame is a random graph.** No regular lattice with a global tick is Lorentz invariant at the lattice
  level. Random (Poisson) discreteness can be:
  - Bombelli, Henson, Sorkin 2009, arXiv:gr-qc/0605006;
  - Dowker, Henson, Sorkin 2004, arXiv:gr-qc/0311055.
  - The user's "DEG is dynamic" and "arbitrary connections" allow a vacuum whose connections are themselves drawn by the
    dynamics.
  - The question to test: does a vacuum with random joins at density f lower the anti-drag?

## H3. The electron cloud's polarity: no − is ever held round a nucleus

**Evidence:**
- An intact 600-cell has no polarity cloud, only a long-range heading flux (§29.1).
- A broken one holds hand-back's + inside and pours its − out as a current to the box end (§29.2, §30.2).
- No arriving charge is ever held (§30.6, §31.5).
- The `pulled` prototype drifts − inward ∝ 1/r but gives no levels (§31).
- The Feynman–Kac growth of − round a + *point sender* has the wrong sign. It is a sink, because births would have to rise
  near + (§32.1).

**On the theory's terms.** The electron is the cloud: "the structure of the space around the nucleus, much larger than
it". So the cloud's polarity should be held by *space*, not by captured rays.

**Smallest changes and readings (permute; none needs a new rule word):**
- **(a) Charge without charge** (Misner & Wheeler 1957, doi:10.1016/0003-4916(57)90049-0).
  - Give the nucleus's joins outer endpoints spread over a shell of radius a, instead of a compact two-sided closed space.
  - Polarity that leaves the core through ordinary space comes back through the shell's joined ways. The − is then where
    the joins open, at r ≈ a, and the atom is neutral outside: Q_enc(r > a) → 0 with no captured ray.
  - This is static structure. The cut stays out ("Leave cut out", 12-27).
  - Levels are then the allowed shapes of that shell on the 3-sphere, which already gives n² and Madelung (§4, elements).
  - **Test:** Q_enc(r) and the − profile against a no-join twin, on field and rays, a ∈ {4, 6, 8}, R0 and R1.
- **(b) Feynman–Kac on the proper configuration.**
  - §32.1 used a + *point sender*. The nucleus's hand-back is exactly "creation near + keeping its − half": it lights −
    on the lattice ways beside joined ones. That is the A > 0 §32.1 says is missing.
  - **Test:** §32.1's per-shell births − deaths of − round the intact 600-cell with hand-back, trades on, against the
    no-join twin. Fit A/r + C.
  - If A > 0 and the profile is 1/r, the imaginary-time route gives 1/n² for the decay rates of − modes. Diffusion in a
    1/r well has hydrogen's eigenfunctions, with E_n ∝ −1/n² as growth rates.
  - A diffusive vacuum is then not a dead end for the spectrum: lines would be the *differences of relaxation rates*,
    which light as packet spacing could carry (Nelson 1966, doi:10.1103/PhysRev.150.1079, for the real-time version).
- **(c) The user's 12-26 guess:** "something turning/steering releases a ray of some polarity in the opposite direction of
  motion ... thus yielding the emission pattern". Among the five pattern readings, this one should be run on the closed
  space's own circulating rays, not on a point sender.

## H4. Bound states and lines: rungs evenly spaced, cavities ring linearly

**Evidence:**
- The nucleus's rungs are evenly spaced (§30.4).
- The ring cavity's lines are ω_n = c_s k_n, a box of sound (§10.34).
- A broken nucleus has no rung-dependent period (§36.1).

**Reading.** A bound spectrum needs a confining potential acting on a mode equation: Schrödinger, or the Feynman–Kac form
in H3(b). With the present rules, the only mode equation found is sound. So the order is:
1. H3(b), to find a 1/r well in the − births;
2. then the relaxation spectrum of − modes in it. Read the decay rates of the l = 0, 1, 2 patterns and compare their
   ratios with 1 : ¼ : ⅑;
3. only then emission.

The 600-cell's mode counts (1, 4, 9, 16 …) are already right, so the degeneracy needs no change. Only the energy ordering
inside it is missing.

## H5. Charged bodies make charge without limit

**Evidence.** The researcher, 2026-12-28 (`research/2026-12-28/charge/pump.mjs` in its worktree): one held XOR+XOR source
(b .1, charge 1) in a wrapped 12³ box takes Σ ray charge 0 → 239 in 120 ticks, about +2 a tick. With no source it is
exactly 0. Only /S.1 makes charge (`out.charge = s.choose("charge")`, nothing debited).

**On the theory's terms.** "Total + is the charge, its an aggregate effect" (12-26). A body's charge is the + it sends. But
then the world's charge grows with the age of every charged body, and a charge read by Gauss on a shell grows with time
in a closed box.

**Smallest readings (all are about how a source behaves, which the user allows: 12-25 "they're all changes to how a
source behaves right so that's allowed"):**
- **(a) A source sends charge in pairs**, + onto a dark way out and − onto its own inside, or onto the way opposite. Its
  charge is then the *asymmetry* of where it sends, Gauss's flux, while Σ is kept.
  - This is the nucleus's hand-back pattern (+ closed, − lattice), applied to point sources.
- **(b) A body holds a stock that its sends spend.** That is a store, and the user doesn't want stores ("Dont really want a
  store, want a dynamical way", 12-26). So (a) first.
- It is a decision for the user. The researcher will write it up.

## H6. Bell across joins: the joins signal before they violate

**Evidence.** On the two-mouth nucleus, A|b shifts by 3.1σ by K 16, so CHSH is valid only for K ≤ 2–3, where |S| ≤ 1.52
(§10.39).

**On the theory's terms.** Graph-local over joins makes Bell not a contradiction in itself. But signalling across a join
is: a join that carries a setting is a channel. Also, nothing in the rules caps S at 2√2. A join that passes the XOR of its
two mouths' inputs is a Popescu–Rohrlich box (S = 4).

**Smallest structures (static joins, permute):**
- **(a) A non-traversable throat** (Fuller & Wheeler 1962, doi:10.1103/PhysRev.128.919; ER=EPR, Maldacena & Susskind
  2013, arXiv:1306.0533).
  - Rays arriving at a mouth from outside do not cross. Only what creation lights *at the throat* appears at both mouths.
  - This removes signalling by construction. It gives shared randomness, so S ≤ 2.
- **(b) A throat that passes only the relative sign.**
  - Each mouth hands on what crosses with its polarity flipped by a coin, and the coin is the join's own, shared by both
    mouths because they are graph-neighbours.
  - The marginal at each side is then uniform whatever the far setting (no signalling), while the joint correlations can
    depend on both settings. S is then set by geometry, and must be measured against 2 and 2√2.
- **Test:** quantum.tsirelson (missing-tests A1). Report S and all four marginal shifts.
- Literature: Popescu & Rohrlich 1994 (doi:10.1007/BF02058098); Pawłowski et al. 2009, information causality
  (arXiv:0905.2292); 't Hooft 2016, the superdeterministic reading for a deterministic automaton (arXiv:1405.1548,
  doi:10.1007/978-3-319-41285-6).

## H7. The short-range push

**Evidence.** The derive's force.short: −2.89e-7 at R 6, −5.16e-9 at R 8. At R ≤ 4–6, the pull's sign depends on direction
(kit finding 5).

**Reading.** First rule out the near-zone lattice pattern: ≥ 3 directions, plus ways 48. If it is isotropic and its range
stays a few steps for every b and body size, it is a step-scale effect. Without an SI link it predicts nothing at 52 μm.

It may be useful. Nucleons repel below ~0.5 fm, a hard core (Jastrow 1951, doi:10.1103/PhysRev.81.165), with an attraction
beyond it: nuclear.range is "~R⁻³, polarity-blind" (§37). Test whether push plus pull between two *closed spaces* gives a
minimum, the deuteron-like well that nuclear.deuteron needs. §10.33 saw nothing at 1% for two held closed spaces. Rerun it
with trades on (hyd-TR), at separations 2–8 beyond their surfaces.

## H8. The hierarchy: EM against gravity

**Evidence.** No measured ratio exists: em.hierarchy's .06–.1 divides by the box term (test-accuracy W3).

**On the theory's terms.** "Mass is polarity made by turning. Most of it cancels against opposite polarity." So gravity
couples to the *net* that survives, and charge to the *gross* polarity flux. That is a natural source of a large ratio,
(gross/net)². 10³⁶ needs gross/net ~ 10¹⁸.

**Test.** For closed spaces of growing size (24-cell, 120-cell, 600-cell, and 600-cells joined in a chain), read gross
polarity turned a tick against net. Check whether the ratio grows with size, and how. Then measure the odd charge force
against the pull, between the same two bodies at the same R.

## H9. Rotation curves (for completeness: the user's mechanism is fixed)

The user fixed it: the dark vacuum expanding into the boundary ("never-settling room", no count). One piece of literature
is worth adding to the article. Markopoulou & Smolin's disordered locality (arXiv:gr-qc/0702044) and Prescod-Weinstein &
Smolin (arXiv:0903.5303) get an acceleration scale tied to H₀ from a small density of non-local links. That is a concrete
form of "arbitrary connections" producing an a₀ ~ cH₀ without a count. **Test:** the a₀ harness with a sparse random set of
joins at density f. Does a constant-acceleration tail appear, and does it scale with f?

## H10. Le Sage's three classic failures: one mechanism

G's gravity is withheld creation, a shadow in the vacuum's churn. That is Le Sage's pushing gravity in automaton form.
Le Sage theories have three textbook problems:
- shielding (Majorana);
- drag or aberration on moving bodies (Laplace, Poincaré 1908);
- heating of bodies by what they absorb (Maxwell 1875, "Atom", *Encyclopaedia Britannica*, 9th ed.).

This theory has all three:
- **gravity.no-shielding:** s ≈ .52·b;
- **a velocity-dependent force:** here an anti-drag (§10.19);
- **matter.brownian / thermo.equipartition:** bodies heat without bound (§10.15).

They should be treated as one problem with one cause: the body's interaction with the churn is not reciprocal between
what arrives and what it takes in. Literature: Edwards (ed.), *Pushing Gravity* (Apeiron 2002), which collects the modern
attempts. Poincaré's estimate is the standard sizing argument.

A fix for any one of the three should be checked against the other two in the same run.

## H11. The proton wears down under its own electron

See test-accuracy.md W18. The intact closed space is the only stable state, and an arriving − steps it down and it stays.

Smallest reading to permute: the nucleus's level change is *reversible*. "Hand-back refills" already exists (quantum.lines:
"hand-back refills; nothing from outside lifts it"). The fix is not a new rule. It is to find whether some arriving +
pattern, light as a packet of + polarity, lifts it back. That is the line process run backwards: absorption. Test it with
the bombardment harness in W18, alternating − regions and + trains, and count intact time.

## H12. In the proper hydrogen configuration, charge is either absent or it annihilates the nucleus (2026-12-28, with the researcher)

- **Configuration:** the user's nucleus (closed space, no source rules) and electron (− polarity, added once). Hand-back and creation give charge 0, so nothing in the atom carries charge.
  - XOR+XOR's only attraction mechanism, /c's steering, acts on charge, so it is inert.
  - The − leaves through the open ends. The researcher's run (L 32) lost ~270 by t 20.
- **With charged hand-back** (hyd §34, wording 3), the electron (polarity −, charge −1) meets closed rays (polarity +, charge +1). They are opposite polarities with cancelling charges, so R1 annihilates them. The hits eat the nucleus: jw goes 1433 → 201.
  - §34.1's "charge made at a broken nucleus" contradicts /M.2's balanced k = min(closed, lattice). Check whether the scratch engine's landing merged −. If it did, that fail is a lowering artefact.
- **The conflict:** with these sign assignments, R1 lets no charge assignment give "nucleus + charged, electron held, nucleus intact".
- **Options (user decision):**
  1. Carry the nucleus's charge on rays of the electron's polarity.
  2. Reword R1 so that charged opposite-polarity rays bounce, and only uncharged pairs annihilate. This is a rule change. It also stops e⁺e⁻ annihilation, which physics has.
  3. The nucleus's charge is not on rays: it is the asymmetry of what it sends (holes.md H5's pair-sending applied to the closed space).
- **Literature:** positronium and the e⁺e⁻ → γγ annihilation pin what (2) would lose (Deutsch 1951, doi:10.1103/PhysRev.82.455). (3) is Wheeler's charge as flux (H3a).
