# Critic round 6: quantum mechanics and the elements, against the literature, with tests

This round follows ideas-ledger.md (part A). Every test below uses the audit's rules:
- read by **flux or heading**, not by a share;
- **big boxes** (52+, or 41 on ways 48), sources far from the ends;
- read at the **plateau**;
- sources **on grid points** (check the units on ways 48);
- the **charge package** (main f8ef4153) and, where said, own-ways creation.

I checked the citations online where marked ✓. The rest are standard references.

**Where QM stands:** what the rules give is a stochastic, diffusive, local automaton. The literature splits the routes to QM by what they add to that:
- (a) **unitarity:** complex amplitudes, quantum walks;
- (b) **time-symmetric diffusion:** Nelson;
- (c) **a deterministic, reversible automaton:** 't Hooft;
- (d) **branching histories:** Wolfram's multiway, causal-set quantum measures;
- (e) **classical pilot waves:** walking droplets;
- (f) **a classical random background:** stochastic electrodynamics.

Each test below says which route it tries.

---

## QM-1. Interference of packet trains (double slit)

- **Literature:**
  - single-electron build-up: Tonomura et al., Am. J. Phys. 57, 117 (1989);
  - walking droplets were first reported to show single-particle diffraction and interference (Couder & Fort, PRL 97, 154101, 2006);
  - a careful repeat found no interference: the slit-passage times are long and variable ✓ (Andersen et al., PRE 92, 013006, 2015; Pucci et al., J. Fluid Mech. 835, 1136, 2018).
- **The lesson:** an aggregate wave that carries a particle is not enough. The pattern needs phase coherence across both slits.
- **Analogue in the rules:**
  - a dense train (F3: heading kept, drifts at up to 0.26 c);
  - under own-ways creation, short waves ring at λ 4–8 (Q ≤ 5.5). Those are the only phase-carrying modes.
- **Test:**
  - a dark absorbing sheet with two slits (width 2, separation d = 6, 8, 12), and a dense beam of fill 1 every tick;
  - a screen plane at L = 30–60;
  - read the forward heading flux per screen point at the plateau, against one slit open and the sum of two single slits.
  - Rays and field, under own-ways and as written.
- **Compare:**
  - fringes with spacing λL/d, with λ the ring's 4–8;
  - visibility (I_max − I_min)/(I_max + I_min) against the single-slit sum's.
- **Likelihood: unlikely** (heading diffuses as √t; the ring dies in ~5 periods). It is still the most informative test. If own-ways' ring gives any fringe, there is a phase.

## QM-2. Uncertainty as a trade-off between a body's internal update and its motion

- **Literature:**
  - de Broglie's internal clock, ν₀ = mc²/h, whose phase seen in motion gives λ = h/p (1924);
  - its claimed observation in electron channelling ✓: an 8% transmission dip at 80.874 MeV (Catillon et al., Found. Phys. 38, 659, 2008), contested as indirect;
  - zitterbewegung (Hestenes, Found. Phys. 20, 1213, 1990);
  - Nelson: a free particle's diffusion constant is ħ/2m (Nelson, Phys. Rev. 150, 1079, 1966).
- **Analogue in the rules:**
  - move-or-emit: a body's clock is its internal update, at √(1−β²) of the tick (the user's 12-26 reading);
  - momentum comes in whole rays, so there is a natural unit of action: one ray·step;
  - a free dim body diffuses (em.steer; vacuum kicks).
- **Test (Nelson's number):**
  - free bodies of 1, 7, 19 and 81 points, each b .01–.1, released at β 0, rays (64 seeds) and field;
  - read the position variance against t at 20–400 ticks;
  - so measure D_x (diffusive) or a t² regime (QM's free spreading at late times).
- **Compare:** D_x·m constant across bodies is Nelson's ħ/2 identification. Its value in rule units, ħ_rule = 2mD_x, is the first candidate for ħ.
  - The self-push (F6) will add a drift. Report D_x from the spread about the mean (reading A does not remove the push; §10.14).
  - **Result (§10.15): fails.** Free bodies on the rays heat without bound (0.8–1 c in 300 ticks), so there is no stationary D_x and no Nelson ħ until a vacuum drag exists.
- **Likelihood:** that D·m is constant: **possible** (kicks per point ∝ N and m ∝ N give D_v ∝ 1/N). QM's ballistic spreading: unlikely.
- **Note:** Nelson's theory needs time-symmetric diffusion and a quantisation condition (Wallstrom ✓, PRA 49, 1613, 1994). Real diffusion gives imaginary-time Schrödinger, as the rules already do.

## QM-3. Tunnelling through a wall by dense beams

- **Literature:**
  - WKB: T ∝ exp(−2∫κ dx), κ = √(2m(V−E))/ħ;
  - walking droplets tunnel with a probability falling exponentially in the barrier's width ✓ (Eddi et al., PRL 102, 240401, 2009);
  - the Hartman effect: traversal time saturating with width (Hartman, J. Appl. Phys. 33, 3427, 1962) is QM's signature beyond the exponential.
- **Analogue in the rules:** only dense beams pass a body (round 6: a tenth past a b .3 slab).
- **Test:**
  - a slab of held dim bodies, thickness w = 1–8 and brightness b .05–.3, across a periodic plane;
  - beams of fill .1–1 (heading flux); transmission = heading flux past the slab against a slab-free twin, at the plateau;
  - also the arrival time of a beam's front and of its heading centroid against w.
- **Compare:**
  - ln T against w: linear, with slope α(b, fill);
  - α ∝ √b (QM's √(V−E) with b as V), or ∝ b (absorption);
  - how α falls with fill (energy);
  - whether traversal time saturates with w (Hartman).
- **Likelihood:**
  - an exponential in w: **likely**, but diffusion through an absorber gives that too (α = √(k/D));
  - Hartman saturation: unlikely.
  - The discriminator is the energy dependence: QM's T → 1 as E → V, a threshold.

## QM-4. Discrete spectra and the Rydberg formula

- **Literature:**
  - Fock's S³ (Z. Phys. 98, 145, 1935);
  - SO(4) and n² degeneracy (Bander & Itzykson, Rev. Mod. Phys. 38, 330, 1966);
  - in imaginary time the hydrogen Hamiltonian's states decay at rates E_n = −Ry/n². This is diffusion Monte Carlo's ground-state projection: the Feynman–Kac formula (Kac 1949; Foulkes et al., Rev. Mod. Phys. 73, 33, 2001).
- **The one route the rules offer:** they give imaginary-time Schrödinger (diffusion with a loss). With a 1/r potential there, the shapes that last are hydrogen's, with decay rates Ry/n². This is the article's "missing term" paragraph. **F1 now provides the 1/r** (polarity unscreened).
- **What decides it:** the sign and form of the − density's local growth rate. Write ∂ψ/∂t = D∇²ψ + g(r)ψ for the − density ψ round a steady + sender.
  - Hydrogen needs g(r) = κ/r − g_∞: a well, more growth near +.
  - Mass action (− annihilating with +) gives g(r) = −κ'/r: a sink, with no bound state. The critic's prior verdict.
  - A drift towards + (charge steering) gives, after ψ = ρe^{−φ/2D}, an effective potential ∝ |∇φ|² ~ 1/r⁴: no Rydberg.
- **Test (hydrogen agent):**
  - on a steady + sender (charge as a rate, b .1), box 52, plateau, under the package;
  - per shell r = 2–14, measure births of − and deaths of − per − ray per tick, both levels;
  - fit g(r) = A/r + C.
- **Compare:** A > 0 means a well. Then the predicted 1s size is a = 2D/A in steps, and the ladder is the decay rates of l = 0, 1, 2 shapes in the ratio 1 : 1/4 : 1/9.
- **Likelihood: unlikely as written** (mass action makes A < 0). It is the single sharpest test. If A > 0 under any reading (e.g. creation's ± pairs near + being kept −, R1's turn-backs), hydrogen's shapes and 1/n² follow.

## QM-5. Spin: circulation on closed loops, and SU(2)'s two-valuedness

- **Literature:**
  - S³ is SU(2). A 2π rotation is −1 in SU(2), which is the antipodal map on S³ (Penrose & Rindler, *Spinors and Space-Time* I, 1984);
  - the 600-cell's 120 vertices are the unit quaternions of the binary icosahedral group 2I (Coxeter, *Regular Polytopes*, 1973; Conway & Smith, *On Quaternions and Octonions*, 2003).
- **The 600-cell graph's spectrum** ✓ (MathWorld, after Buekenhout & Parker 1998): eigenvalue multiplicities, from the top, 1, 4, 9, 16, 25, 36, then 9, 16, 4.
  - These are d² over 2I's irreducible representations, d = 1, 2, 3, 4, 5, 6, 3′, 4′, 2′. (That this follows from 2I's irreps is my inference: the 600-cell graph is a Cayley graph of 2I.)
  - So the space's own levels are Fock's n² for n = 1–6.
  - The even-d levels (4, 16, 36) are 2I's **spinorial** representations, odd under −1, the antipode. The odd-d levels are tensorial.
- **What that gives, and doesn't:**
  - The two-valuedness is in the space: half the levels are antipodally odd.
  - The factor 2 per state is not. Fock's n² already uses all of S³, and spin is an extra doublet in every model (Rumer–Fet put it in as an external SU(2)). Every in-rules candidate failed (ledger).
- **Test:**
  - on the twin 600-cell, does the dynamics treat antipodally odd and even modes differently? Measure each level's decay or flicker by flux, sorted by d's parity.
  - Then try "the twin = S³ and its antipodal partner": glue the two copies by the antipodal map rather than identically, so that a mode odd on one is even on the other. That is the double cover read as two sheets.
  - This gluing was not among the "every gluing tried"; check elements §4.3.
- **Compare:** two degenerate copies per level, giving 2n², with no chosen number.
- **Likelihood: possible but low.** It is the one geometric doublet not yet tried, and it comes from the literature, not from a rule.

## QM-6. Pauli exclusion as one ray per way

- **Literature:**
  - hard-core exclusion processes have occupancy ≤ 1 per site and Fermi-like equilibrium statistics (Spitzer, Adv. Math. 5, 246, 1970; Derrida, Phys. Rep. 301, 65, 1998);
  - but Pauli's principle is antisymmetry under exchange, which exclusion alone doesn't give (exchange phases need amplitudes).
- **Analogue in the rules:** "only ever one ray a way" (12-25) and the landing that keeps the fewest rays that carry what came.
- **Test:**
  - occupancy statistics of the vacuum's ways against an energy-like label: way length on EVEN24 (1 against √2), or heading relative to a drift;
  - is n(ε) = 1/(e^{(ε−μ)/T} + 1)? Fit μ and T on rays.
- **Compare:** a Fermi–Dirac fit against Boltzmann. A "temperature" for the vacuum would be new.
- **Likelihood: possible** (the capacity part), **unlikely** (antisymmetry). The test also says whether the vacuum is in equilibrium (critic round 1 #22).

## QM-7. The Born rule from ray counts

- **Literature:**
  - envariance (Zurek, PRA 71, 052105, 2005);
  - decision theory (Deutsch, Proc. R. Soc. A 455, 3129, 1999);
  - in a deterministic automaton the Born rule is ensemble counting ('t Hooft, *The Cellular Automaton Interpretation of Quantum Mechanics*, Springer 2016, arXiv:1405.1548).
- **Analogue:** a detector's click rate ∝ the heading flux it receives. That is "probability = density", trivially true for any classical aggregate.
- **Content:** the Born rule only says something once there are amplitudes that interfere (QM-1).
- **Test:** none on its own. It is folded into QM-1: are the screen's counts |a₁ + a₂|² or |a₁|² + |a₂|²?
- **Likelihood:** tied to QM-1.

## QM-8. Measurement and decoherence

- **Literature:** decoherence by the environment (Joos & Zeh, Z. Phys. B 59, 223, 1985; Zurek, Rev. Mod. Phys. 75, 715, 2003). Coherence decays at a rate set by how much the environment learns.
- **Analogue:** the vacuum's churn: 21–24% of ways change a tick on ways 48 (research §10.11). A two-path state (two packets) loses its relative structure to the churn.
- **Test:** only after QM-1 shows a coherence. Then fringe visibility against path length and vacuum density (box start lit share .1–.3).
- **Likelihood:** conditional on QM-1.

## QM-9. Zero-point energy as the vacuum's churn

- **Literature:** stochastic electrodynamics. Classical radiation with a Lorentz-invariant ω³ spectrum gives van der Waals and Casimir forces at all distances ✓ (Boyer, PRA 7, 1832, 1973; Boyer, PRD 11, 790, 1975; de la Peña, Cetto & Valdés-Hernández, *The Emerging Quantum*, Springer 2015).
- **Analogue:** the settled vacuum is a classical random background of rays at ρ ≈ .2, remade every tick: SED's random field, made of rays.
- **Test:**
  - the vacuum's fluctuation spectrum S(ω, k) of heading, on the rays, big box, own-ways and as written;
  - is S ∝ ω³ at small k (Lorentz-invariant), or flat or diffusive (S ∝ Dk²/(ω² + D²k⁴))?
- **Compare:** SED's ω³. Its absence means the vacuum has a rest frame, which dynamics.wind already says.
- **Likelihood: unlikely** (the vacuum is diffusive with a rest frame). But it says exactly why zero-point forces would differ.

## QM-10. The Casimir oscillation against lattice Casimir results

- **Ours** (F7):
  - from g 5 on, plates obey Gauss's law: a constant attraction, a sheet's gravity;
  - at g ≤ 4 there is a short-range term alternating in sign with the gap's parity: together at 1, apart at 2, together at 3.
- **Literature** ✓: for naive lattice fermions the Casimir energy oscillates between odd and even lattice sizes. The oscillation comes from the ultraviolet doubler modes, and is absent for Wilson fermions (Ishikawa, Nakayama & Suzuki, Phys. Lett. B 809, 135713, 2020, arXiv:2005.10758; "Lattice-fermionic Casimir effect and topological insulators", Phys. Rev. Research, 2021, arXiv:2012.11398). The period is set by the distance between the doublers' momenta.
- **Reading:** our period-2 term is the lattice's own doubler: the vacuum's period-2 beat, two decoupled sublattices (memory "rendering the lattice"). It is a known lattice artefact, not a physical Casimir force.
- **Test:**
  - the same plates on ways 48 (no bipartite sublattice; the fourth moment isotropic);
  - if the alternation vanishes there, it is the doubler;
  - then the remaining short-range part's g-power.
- **Compare:** with the doubler removed, a smooth power law. Lifshitz for absorbing sheets (Lifshitz, JETP 2, 73, 1956); 1/g⁴ for perfect reflectors.
- **Likelihood:** that the alternation is a doubler: **likely**. That a 1/g⁴ remains: unlikely.

## QM-11. Borrowed models: what each says the rules lack

- **Quantum walks and the Dirac equation:**
  - discrete hops with a two-component amplitude converge to Dirac ✓ (Bialynicki-Birula, PRD 49, 6920, 1994; Meyer, J. Stat. Phys. 85, 551, 1996; Arrighi, Forets & Nesme, arXiv:1307.3524);
  - the checkerboard (Feynman & Hibbs 1965; Jacobson & Schulman, J. Phys. A 17, 375, 1984).
  - **What the rules lack:** the walk is unitary; the rules are Markov. The difference is exactly a factor i per turn.
  - Test: none until a phase exists (S1 failed as spin; its use as i was never run: F1(ii)–(iii)).
- **'t Hooft's cellular automaton interpretation:**
  - a deterministic, *reversible* automaton is a permutation of states, hence a unitary operator, so QM is a description of it.
  - The rules are deterministic given the hash (memory), but folds merge points and creation/annihilation are many-to-one.
  - **Test:** are G's tick maps injective? Count the preimages of states in a 3³ box exhaustively, or check information loss by twin divergence and convergence. If not injective, 't Hooft's route needs the lost information kept somewhere (a "where it came from" record, which the user resists).
  - **Likelihood that it is reversible: unlikely.**
- **The Wolfram model:**
  - QM comes from multiway branching (all update orders), which gives a discrete Schrödinger equation and CHSH violation in the multiway system ✓ (Gorard, Complex Systems 29, 537, 2020; Wolfram, Complex Systems 29, 107, 2020).
  - **What the rules lack:** they have one history, since every rule applies every tick in a fixed pass order. Coins replace branching.
  - **Test, conceptual:** treat the coin draws as branches and ask whether path sums over coins (with a sign or phase per branch) give interference. That is the step from a stochastic to a quantum measure (Sorkin's quantum measure, Mod. Phys. Lett. A 9, 3119, 1994).
- **Causal sets:**
  - a Feynman propagator on a causal set from discrete paths ✓ (Johnston, arXiv:0909.0944);
  - Lorentz invariance from random sprinkling (Bombelli, Lee, Meyer & Sorkin, PRL 59, 521, 1987).
  - **What the rules lack:** the lattice has a rest frame. Random sprinkling (a random graph of joins, allowed by graph-locality) is the literature's cure.
  - **Test:** the vacuum on a randomly sprinkled graph. Does dynamics.wind's rest frame vanish? Large, but the cleanest Lorentz test.
- **Nelson:** see QM-2. Our trains spreading as √t is the diffusion. What is missing is time-symmetry.

---

## Elements

**EL-1. Capacities 2, 8, 18, 32 from closed spaces.**
- Literature: S³'s degree-(n−1) harmonics have dimension n² (Bander & Itzykson 1966). The capacity is 2n² with spin. ✓ The 600-cell graph's top multiplicities 1, 4, 9, 16, 25, 36 reproduce n² to n = 6 (QM-5).
- So **the 600-cell itself carries the shell sizes**, with the 2 still an input.
- Test: confirm on the dynamics. Prepare a single nucleus in each graph eigenmode (the + pattern ∝ the eigenvector's sign), and measure each mode's lifetime or flicker by outward flux in a big box.
- Compare: are modes of one multiplicity degenerate under the dynamics (lifetimes within noise)? Is the lifetime order n = 1, 2, …, 6?
- **Likelihood: likely** for degeneracy within a level (symmetry). The order is open: the old rays reversed it, but on suspect reads.

**EL-2. Madelung (n + l) ordering.**
- Literature:
  - the rule's theoretical basis is open (Löwdin's challenge; Allen & Knight, Int. J. Quantum Chem. 90, 80, 2002);
  - Demkov & Ostrovsky's focusing potential gives n + l degeneracy ✓ (JETP 35, 66, 1972). Kitagawara & Barut, and Thyssen & Ceulemans, found flaws in its derivation.
  - The twin 600-cell + pole sign gives Madelung to 7p (elements report), which equals Rumer–Fet's SO(4,2) + doublet.
- Test: EL-1's mode lifetimes on the **twin** with the pole sign, by flux.
- Compare: the lifetime order against Madelung's within a period (the old rays read it reversed; the Demkov–Ostrovsky τ test gave −0.55/−0.81). Kendall τ > 0.7 means the dynamics agrees with the shape.
- **Likelihood: possible.** The old reversal was read on flicker in boxes that are now suspect.

**EL-3. Ionisation-energy trends.**
- Literature: first ionisation energies (NIST ASD, Kramida et al.) show a sawtooth with maxima at the noble gases and dips after them (Li, Na, K), and the 2p/3p half-filled kinks (N > O).
- The elements report's Thomas–Fermi scale gave IEs 41% too small.
- **On the rules:** an IE would be the work to take the last electron region off a nucleus filled to Z. That needs binding (QM-4), which isn't there.
- Proxy test, on the shape only: the gap between the last filled and the first empty level of the twin + pole spectrum, against Z. Does it peak at Z = 2, 10, 18, 36, 54, 86, and kink at N/O?
- **Likelihood:** the peaks are likely, since they come from the shell structure; the N > O kink is unlikely without exchange (QM-6).

**EL-4. The table's structure against the elements report.**
- Report: 88/108, with the 20 misses being the known exceptions (Cr, Cu, Nb–Ag, the lanthanides and actinides).
- Literature: those exceptions come from near-degenerate (n−1)d/ns and (n−2)f/(n−1)d levels with exchange stabilisation (half-filled and filled d shells; Scerri, *The Periodic Table*, OUP 2019).
- Test: on the twin + pole, the gap sizes at exactly the exception boundaries (4d/5s, 3d/4s, 4f/5d, 5f/6d). The critic's earlier prediction is that the fragile boundaries are where the exceptions crowd.
- Compare: Spearman's correlation of small gaps with the exceptions' positions.
- **Likelihood: possible.** Cheap, on the shape alone.

---

## For the researcher and the hydrogen agent (ordered by promise, merged with the ledger's list)

**Researcher:**
1. Reading A re-priced on the package (ledger A10).
2. A free body on the rays, to see whether the self-push is real (D2).
3. The field-level clock z(r) (A11).
4. **QM-10:** plates on ways 48, to see whether the period-2 term vanishes (the doubler test).
5. **QM-2:** a free body's D_x against mass (Nelson's ħ_rule = 2mD).
6. **QM-3:** slab transmission against width, brightness and fill (tunnelling form), plus front/centroid time against width (Hartman).
7. Coulomb odd/even with the drift removed; then R1 against R2 against the steering prototype (C4, C2).
8. Front speed by direction on ways 48 (B4).
9. Where the cosmos grows (A8); a0.empty under coasting (A7).
10. **QM-1:** the double slit with a dense beam, under own-ways (fringes at λL/d?).
11. **QM-9:** the vacuum's S(ω, k) (ω³ or diffusive).
12. **QM-11 ('t Hooft):** injectivity of G's tick map in a 3³ box.
13. **QM-6:** Fermi–Dirac statistics of ways by length on EVEN24.

**Hydrogen agent:**
1. **QM-4:** g(r) for − round a steady + sender, the Feynman–Kac sign (A > 0 means hydrogen's shapes and 1/n² follow).
2. The intact nucleus as a mass: Ḡ per closed way, and the pull on a test body (E2).
3. Gauss on the nucleus: flux against exposed charge (C1).
4. **EL-1/EL-2:** 600-cell eigenmodes as nucleus states. Degeneracy and lifetime order by flux; then on the twin with the pole, Kendall τ against Madelung.
5. **QM-5:** the twin glued by the antipodal map, and odd against even modes' dynamics.
6. **EL-4/EL-3:** gap sizes at the exception boundaries and IE-proxy peaks, on the shape.
7. Emission spectrum by flux of a persisting broken nucleus (B3).
8. Bell on the two-mouth nucleus with local settings (G1).
