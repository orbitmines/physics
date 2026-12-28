# Critic: tests missing from the laws registry (2026-12-28)

I compared the 188 laws in `session/Laws.ts` (and `research/catalogue.md`) against established physics. Below are the laws
it does not cover, ranked by how central they are and how testable on this engine. Each entry gives the observable, the
reference value with its citation, and a test design. The designs follow the theory's own terms: the dim limit,
aggregates, a global tick with clocks as internal update, graph-local over joins, and no SI link. So most are read as
**dimensionless ratios measured inside the world**, never against a calibration to metres.

Part B ranks the existing laws that most need a measured test (13 of 188 have one).

## A. Laws not in the registry

### Tier 1: central, and testable now with the existing kit

1. **quantum.tsirelson: correlations across joins stay at or below 2√2.**
   - Why it is needed: joins are arbitrary connections, and no-signalling alone allows S up to 4 (Popescu & Rohrlich 1994,
     doi:10.1007/BF02058098).
   - The risk: a join that hands both mouths the XOR of the local inputs is a Popescu–Rohrlich box, which is exactly this
     theory's polarity arithmetic. So joins risk *super-quantum* correlations, not only too few.
   - Reference: quantum S ≤ 2√2 (Cirel'son 1980, doi:10.1007/BF00417500). Hensen et al. 2015 measured 2.42 ± 0.20
     (arXiv:1508.05949). Information causality is a candidate principle for the cap (Pawłowski et al. 2009,
     arXiv:0905.2292).
   - Test: hyd §36.2's two-mouth harness. Report S together with the four marginal shifts A|b and B|a.
     - Holds when 2 < |S| ≤ 2√2 and every shift is under 3σ.
     - Partial when S ≤ 2 and nothing signals.
     - Fails when it signals (§10.39 already does at K ≥ 3) or exceeds 2√2.

2. **conservation.charge-continuity: charge is kept locally, and by bodies.**
   - Physics: ∂ρ_q/∂t + ∇·J_q = 0 in every cell, not only Σ over the box. Reference: Maxwell 1865; Borexino 2015
     (arXiv:1509.01223).
   - Test: XOR+XOR with **one charged source in a closed box**, and the nucleus (600-cell) setup. Read per 3-cell per tick
     the change in Σ charge against the charge carried across its faces by /c. The residual must be 0, and Σ over the box
     must stay flat.
   - The researcher has confirmed this on the rays, 2026-12-28: Σ ray charge goes 0 → 239 by t 120 with one held source
     (b .1, charge 1), about +2 a tick. With no source it stays exactly 0. /S.1 is the only rule that makes charge; the
     body is a reservoir that is never debited. What a body's charge is, is a user decision. See holes.md H5.

3. **gravity.redshift-fall: the clock's slowing matches the fall.**
   - Physics: local position invariance. z = ΔΦ/c², with the same Φ that gives g = −∇Φ.
   - Reference: Gravity Probe A, 1.4×10⁻⁴ (Vessot et al. 1980, doi:10.1103/PhysRevLett.45.2081). Review: Will 2014,
     arXiv:1403.7377.
   - Test: one held dim source (b .01, .02, .04), open box ≥ 52. Read two things on test points at R 8 to 20:
     - (i) the clock's internal update rate, Δrate/rate. Use the §10.43 event-rate observable, or the closed-space clock
       (§10.13).
     - (ii) the fall acceleration of a free dim body: Δp a tick over its inertial mass, read by a known kick.
   - The dimensionless ratio (−Δrate/rate) / ∫ g dR, in c = 1 step a tick, must be 1.
   - Mass definitions cancel. That takes away the ambiguity in "≈ 5% of GR's size" (§10.43), which depends on the m̄ used.

4. **gravity.ppn-gamma: light bends by (1+γ) of Newton's, on the same body.**
   - Reference: γ − 1 = (2.1 ± 2.3)×10⁻⁵ (Bertotti, Iess, Tortora 2003, doi:10.1038/nature01997).
   - Test: in one world and against one twin, at the same impact parameter b, send:
     - (a) a wide heading packet (light), §10.1's plane wave cut to a y extent of 6;
     - (b) a dim test body at β .3, .5 and .7.
   - γ = α_light / lim_{β→1} α_body − 1, with no mass definition used.
   - Present evidence points to γ < 0: light bends away (§10.3), Shapiro is an advance (§42), and the rules' metric has
     B = A (memory metric-from-rules). See test-accuracy.md W2.

5. **relativity.internal-clock: a moving closed space updates √(1−β²) as often.**
   - Physics: Ives–Stilwell and muon lifetimes. Reference: Botermann et al. 2014 (doi:10.1103/PhysRevLett.113.120405);
     Bailey et al. 1977 (doi:10.1038/268301a0).
   - Test: the driven 600-cell (T5a, §10.32) at β 0, .05, .1, .2 and .3. Read its internal update: closed-way changes a
     tick (§10.13's ch). Compare with √(1−β²) and with 1−β.
   - This is the user's own reading ("internal update ... seen as aggregate behaviour", 12-26, 12-27). The present
     `massEnergyTest` reads `stand`, which the lowering defines (test-accuracy.md W1).

6. **relativity.mansouri-sexl: the vacuum's frame can't be detected from inside.**
   - Physics: the Mansouri–Sexl α, β and δ are 0 for special relativity. Reference: Mansouri & Sexl 1977
     (doi:10.1007/BF00762634); Kostelecký & Russell (arXiv:0801.0287).
   - Test: an apparatus made of the rules (a rigid set of joins) moved at β. Light packets are sent along and across it,
     and the in-world round-trip update counts compared (Michelson–Morley).
   - This poses relativity.lorentz on detectability, not on whether a frame exists. That is the right question for a
     global-tick, ether-like theory (Bell 1976, "How to teach special relativity", in *Speakable and Unspeakable*, CUP 1987).

7. **gravity.btfr: the baryonic Tully–Fisher relation, M_b ∝ v_f⁴.**
   - Reference: slope 3.85 ± 0.09 (McGaugh et al. 2000, arXiv:astro-ph/0003001; Lelli et al. 2019, arXiv:1901.05966).
   - `data/sparc-btfr` already exists, but no law uses it. Once a root candidate exists, fit log M against log v_f across b.
     The slope is dimensionless.

8. **gravity.efe: the external field effect.**
   - Physics: in an a₀ theory a system's internal dynamics depend on the external field it sits in.
   - Reference: Chae et al. 2020 (arXiv:2009.11525). Wide-binary tests disagree: Chae 2023 (arXiv:2305.04613) against
     Banik et al. 2024 (arXiv:2311.03436).
   - Test: the a₀ harness for a pair, with and without a uniform external pull.

9. **cosmology.time-dilation: distant events run (1+z) slower.**
   - Reference: b consistent with 1 out to z ≈ 1.2, from about 1500 SNe Ia, and no-dilation (b = 0) excluded at high significance (White et al. 2024, DES, arXiv:2406.05050). Also
     Goldhaber et al. 2001 (arXiv:astro-ph/0104382) and Blondin et al. 2008 (arXiv:0804.3595).
   - Why it matters here: it separates expansion from tired light. A theory where redshift is the emitter's internal rate
     against the receiver's must stretch *durations* by the same factor as frequencies.
   - Test: a pulsed train (S = 4) in the growing vacuum (§10.26). Read the received packet spacing against the emitted
     spacing, and against the received frequency shift. They must give one 1+z.

10. **em.vacuum-screening: a vacuum full of charged rays must not screen.**
    - Physics: a plasma screens as e^{−r/λ_D}. The real vacuum only runs α, from 1/137.036 to 1/127.95 at M_Z.
    - Reference: Debye & Hückel 1923; Uehling 1935 (doi:10.1103/PhysRev.48.55); PDG 2024 (doi:10.1103/PhysRevD.110.030001).
    - Test: XOR+XOR with a charged population, then a dim charged source. Read Q_enclosed(r) through shells.
      - Flat: holds.
      - Exponential: a plasma, fails.
      - Logarithmic: QED's running.
    - §10.4 has polarity unscreened under XOR. Charge under XOR+XOR is not measured.

11. **matter.anderson: waves localise on a disordered graph.**
    - Reference: Anderson 1958 (doi:10.1103/PhysRev.109.1492); light localised by Wiersma et al. 1997 (doi:10.1038/37757).
    - Test: G with a fraction f of random joins (consistency.joins-local's tooling). Read a heading packet's ⟨r²⟩(t) against
      f: ballistic, diffusive or localised.
    - It says directly whether more non-trivial space helps light or hurts it (holes.md H1).

12. **quantum.ballistic-spread: a free packet's width grows ∝ t.**
    - Physics: a free Schrödinger or Dirac packet spreads linearly at late times, and so do lattice quantum walks
      (Aharonov, Davidovich, Zagury 1993, doi:10.1103/PhysRevA.48.1687).
    - Test: the §10.36 packet. Fit σ² = σ₀² + v²t² against σ₀² + 2Dt. It is the cleanest single number for "is there a
      wave at all".

13. **gravity.photon-sphere: the shadow is √27 GM/c².**
    - Reference: EHT 2019, M87* (arXiv:1906.11238); EHT 2022, Sgr A* (doi:10.3847/2041-8213/ac6674).
    - Test: read b_c over r_s from the measured pull and the measured light, not from the held metric. It is a bright-body
      prediction, which is what the theory says black holes are.

14. **gravity.area-theorem: a merged horizon is not smaller.**
    - Reference: Hawking 1971 (doi:10.1103/PhysRevLett.26.1344); Isi et al. 2021 (arXiv:2012.04486).
    - Test: two bright closed spaces merged. Compare the dark region's surface before and after (P2).

### Tier 2: central, needing a new harness

15. **thermo.ideal-gas: PV = NkT.**
    - The registry has equipartition and Maxwell–Boltzmann but no equation of state.
    - Test: N dim bodies in a closed box; read the momentum flux they give a held wall, against N/V and their mean kinetic
      share. It can't settle yet, because bodies heat without bound (matter.brownian). Listing it puts that failure where
      people look.

16. **thermo.kirchhoff: emissivity = absorptivity, then Stefan–Boltzmann.**
    - Kirchhoff can be tested before Planck: a body that sends more trains of one spacing must absorb more of that spacing.

17. **optics.rayleigh: small bodies scatter ∝ λ⁻⁴.**
    - Reference: Strutt 1871. In this theory λ is the packet spacing.
    - It is a direct test of "energy as frequency", which the user said to push ("Yes, go further", 12-26).

18. **optics.cherenkov: a body faster than light in a medium radiates on a cone, cos θ = 1/(nβ).**
    - Reference: Cherenkov 1934; Frank & Tamm 1937.
    - Why here: the vacuum's sound runs at c_s ≈ .93 (§10.34), and bodies run to β\* ≈ .8 (§10.19). A body faster than the
      vacuum's own signal speed should shed a cone. Read the heading wake's angle round a driven body at β .95.

19. **em.fizeau: light in a moving medium goes at c/n + v(1 − 1/n²).**
    - Reference: Fizeau 1851. It is the testable form of relativity.velocity-addition, using the refraction medium in
      `_todo_/loop-2026-12-25/refraction/`.

20. **quantum.leggett-garg: macrorealism is violated in time.**
    - Reference: Leggett & Garg 1985 (doi:10.1103/PhysRevLett.54.857).
    - Why it matters: unlike Bell, it can't be rescued by graph-locality. A deterministic automaton read non-invasively has
      K₃ ≤ 1, so 't Hooft's picture (arXiv:1405.1548) says no violation unless measurement disturbs. The list should say
      which way the theory goes.

21. **quantum.teleportation and no-cloning.** These are P3, listed beside quantum.bell for the joins story. ER=EPR
    (Maldacena & Susskind 2013, arXiv:1306.0533) and traversable wormholes (Gao, Jafferis, Wall 2017, arXiv:1608.05687)
    are the direct literature.

22. **atoms.isotope-shift: hydrogen against deuterium, from the reduced mass.**
    - Reference: Hα shifts by 0.179 nm (Urey, Brickwedde, Murphy 1932, doi:10.1103/PhysRev.39.164); Kramida 2010
      (doi:10.1016/j.adt.2010.05.001).
    - It is a ratio. Listed for when lines exist.

23. **atoms.quantum-defects: alkalis follow E = −R/(n − δ_l)², with δ_l falling in l.** Data: NIST ASD.

24. **chemistry.vibration-rotation: H₂'s ω_e/B_e ≈ 72.4.** Reference: Huber & Herzberg 1979, in the NIST Chemistry
    WebBook. It is the next dimensionless ratio after chemistry.h2's binding.

25. **chemistry.stoichiometry: atoms combine in whole-number ratios.** Reference: Dalton 1808. It is the cheapest
    emergent-chemistry test: closed spaces sharing joins in integer counts.

26. **nuclear.pairing: the odd–even staggering of binding, Δ ≈ 12/√A MeV.**
    - Reference: AME2020 (doi:10.1088/1674-1137/abddaf).
    - The 600-cell's antipodal-parity ordering (§41, §45: 11–16σ) is the nearest result. Compare it with this law.

27. **nuclear.hard-core: the nucleon–nucleon force turns repulsive below ~0.5 fm.**
    - Reference: Jastrow 1951 (doi:10.1103/PhysRev.81.165); Reid 1968.
    - gravity.no-short-push's push (−2.9e-7 at R 6) may belong here. See holes.md H7.

28. **particles.annihilation-quanta: e⁺e⁻ at rest goes to two back-to-back equal quanta.**
    - In XOR+XOR an unlike pair meeting is literally /M.1. Read whether what leaves is two opposite heading packets of
      equal size.

29. **particles.generations: m_μ/m_e = 206.768, m_τ/m_e = 3477.2.** Reference: PDG 2024. Mass is surviving polarity, so
    these are closed-space ratios.

### Tier 3: listed for completeness (P3 now)

- Unruh: an accelerated detector sees a thermal bath.
- Bekenstein and Hawking: entropy ∝ area. Jacobson 1995 (arXiv:gr-qc/9504004) derives Einstein's equation from it, the
  natural route for a vacuum-thermodynamics theory.
- Thomas precession.
- Relativity of simultaneity.
- Tolman's (1+z)⁻⁴ (Lubin & Sandage 2001, arXiv:astro-ph/0106566).
- Etherington duality.
- Olbers.
- H₀t₀ ≈ 0.95.
- Two tensor GW polarisations (GW170814, arXiv:1709.09660).
- The 3D Ising critical exponents (β = 0.3265; Pelissetto & Vicari 2002, arXiv:cond-mat/0012164).
- Percolation thresholds of the vacuum's graph.
- Josephson.
- Wiedemann–Franz.
- Plasmons.
- Ohm's law.

## B. Existing laws, ranked for the test builder

All follow the audit's rules: calibrated, settled, edges, dim and twin.

1. **gravity.inverse-square, a working run.**
   - Every stored run is "stopped without verdict", on all three theories. Pull@R v2 is designed, and its calibrations
     are in test-audit.md: linearity at b .025, a diagonal body, and the derive's Ḡ.
   - It is the P1 law everything else is judged against.
2. **em.signs and em.coulomb, judged on the odd part.**
   - The odd part is (like − unlike)/2 with A's polarity held. Dim (b .01–.04), with a linearity calibration: odd ∝ q_A,
     and odd ∝ b_A b_B.
   - Two configurations, both needed:
     - (i) point emitters with `charge` chosen;
     - (ii) the proper XOR+XOR one: the intact 600-cell nucleus against a − region "added once" (the user's electron,
       2026-12-25). Nucleus against nucleus is §10.33 (nothing at 1%).
3. **relativity.c on the rules as written.**
   - The single-flipped-ray front (§10.18's harness) on G and XOR+XOR, on ways 48 and EVEN24. Calibration: /c alone gives
     exactly 1 hop a tick.
   - As written it is ~1.9 units a tick. Own-ways creation gives 1.0, but it is held ("Fix first", 12-26) and **not** in
     G.ray or XOR+XOR.ray. Report both.
4. **conservation.angular as a ledger.** Total L = Σ r × u over lit rays, per pass, on the rays, in an open box with a
   margin. A8 has it exact under /t and /1. /c, /2 and folds are unreported. See test-accuracy.md W6.
5. **The heading mode's Q(k) down to small k.**
   - Field, periodic L 32, 64 and 128. This decides quantum.dispersion, em.light and quantum.discrete-spectrum together.
   - The ring cavity's Q *rises* with k, and the lowest modes are overdamped (§10.34). See holes.md H1.
6. **gravity.first-law on a closed-space body.** The anti-drag (§10.19) was measured on a label body of hand mass. Measure
   it on the body the user calls matter.
7. **quantum.bunching from a thermal source.** Many independent dim emitters, with the detector integrating about one
   packet spacing. See test-accuracy.md W4.
8. **atoms.bohr-radius as the − cloud's size round the intact nucleus.** This is the researcher's current thread:
   Q_enclosed(r) against a twin with no joins.
9. **em.hierarchy, properly posed.**
   - The odd (charge) force over the *measured pull* between the same two bodies at the same R. Today the denominator is
     the box term.
   - Also the ratio of gross polarity turned to net surviving, for the 600-cell against its size: "mass is polarity made
     by turning, most of it cancels" is the theory's own route to a large number.
