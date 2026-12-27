# Loop 2, critic round 1 (2026-12-26): what the theory is missing, measured against the literature

**Scope.** I checked the rules as they stand against the tests any physical theory has to pass:
- the rules: editor `physics/theories/G.ray`, `XOR.ray`, `XOR+XOR.ray`, on editor main fd835af8 (322ac933 and 637f4656 included);
- the theorems: `derivations/G.md` (37, of which equivalence, a0.measured and rotation.curve "do not stand");
- the article: `orbitmines.com/src/routes/Physics.tsx`;
- the research reports: hyd/why.md §1–19 and hyd/article.md, elements/elements-report.md, impl1/report.md;
- critic rounds 1–9 and fixes 1–8.

**How I judged.**
- I read every law in the dim limit (spec/dim-bodies.md), and I list bright-body effects as predictions, not failures.
- I don't re-open settled decisions (spec/answers.md):
  - the factor 2 for spin is an input;
  - the rotation-curve root comes from the dark vacuum expanding into the boundary;
  - the hydrogen sending is the input by design;
  - there is no SI link, and the tick's length is undefined;
  - sources are free;
  - weighted joins are a result about shape only.
- The standing rule is that rays are the rule and the field must follow. So every "what would settle it" below names a test on the rays first, with the field to agree.

**Severity.**
- **Fatal:** any competing theory would be ruled out on this point by data it already has to meet.
- **Important:** needed before the claim in question can be made.
- **Nice to have:** sharpens or completes a claim.

**Status words.** derived / put in / contradicted / untested / claimed but unverified.

The list is ranked. Fundamental and fatal items come first, then by how much else rests on them.

---

## 1. Nothing propagates: the vacuum's only linear mode is diffusion (light, gravitational waves, sharp images)

- **Claim or gap.** The article says "(G/c) A ray propagates always at c̄" and "a discrepancy in the vacuum spreads at c̄, which we could call gravity" (fact 3). The theorems say the opposite of a wave:
  - gravity.waves: the swing is lost, ∝ e^{−R/ℓ(P)}, with ℓ(64) = 16;
  - dynamics.wave: a lit-share swing "spreads (as k²) rather than travels";
  - Physics.tsx l.583: the pull is "only half there after about 3R";
  - Physics.tsx l.623: beams fill the box's cross-section within 12 steps, and their flux falls as e^{−d/18};
  - critic round 7: the vacuum is "linearly stable, diffusion only (no sound)";
  - metric-from-rules: a tagged ray keeps 0.29 of its heading a tick.
- **Literature.**
  - **Gravitational waves.** GW170817 and its gamma-ray burst arrived 1.7 s apart after ~130 Mly, so −3×10⁻¹⁵ < (v_g − c)/c < 7×10⁻¹⁶ (Abbott et al., ApJL 848, L13, 2017). GW150914 was a coherent waveform after ~1.3 Gly (Abbott et al., PRL 116, 061102, 2016).
  - **Light.** Light goes straight and doesn't disperse: Fermi saw a 31 GeV photon of GRB 090510 within 0.86 s of the low-energy photons, after 7.3 Gly (Abdo et al., Nature 462, 331, 2009). Hubble-deep-field images are diffraction-limited.
  - **The equation.** Maxwell and linearised GR are wave equations, □φ = 0, with ω = c|k| and no damping.
- **Status: contradicted.** This is on both levels. The causal front moves, but no amplitude moves with it. A diffusive kernel has ω = −iDk², with no real part.
- **What would settle it.** Measure the vacuum's linear-response dispersion relation on the rays:
  - seed a plane-wave bias in the heading (not the lit share) at wave numbers k = 2π/L for L = 8…64, in a wrapped box with every rule on;
  - fit δ(t) ∝ e^{(−Γ + iω)t};
  - a wave needs ω ≈ c̄k with Γ/ω → 0 as k → 0;
  - diffusion gives ω = 0 and Γ ∝ k².
  - Then check that the field gives the same ω(k), Γ(k).
  - **Number to compare:** v_phase = v_group = 1 step a tick to better than 10⁻³ at the largest L (the far-off target is 10⁻¹⁵).
- **Severity: fatal.** Light bending (#4), Shapiro delay, interference (#3), radiation (#15) and gravitational waves all need a propagating mode first.

## 2. Bell: a local stochastic automaton cannot violate CHSH

- **Claim or gap.** The user's standing requirement is "Fully local, an automaton … no dependence on other things" (answers §1). The coins are local: impl1 keyed them "by first point". The article doesn't mention entanglement at all.
- **Literature.**
  - **The theorem.** Any theory in which the outcome at each wing depends only on local hidden variables in its past light cone, plus independent local randomness, obeys |S| ≤ 2 (Bell, Physics 1, 195, 1964; CHSH, PRL 23, 880, 1969; Fine, PRL 48, 291, 1982).
  - **Experiments.** Loophole-free tests measure S = 2.42 ± 0.20 (Hensen et al., Nature 526, 682, 2015), and see Giustina et al., PRL 115, 250401 and Shalm et al., PRL 115, 250402 (2015). Storz et al. (Nature 617, 265, 2023) measured S = 2.0747 ± 0.0033 with space-like separation.
  - **Ways out.** The only known escapes for a local deterministic or stochastic automaton are superdeterminism ('t Hooft, *The Cellular Automaton Interpretation of Quantum Mechanics*, Springer 2016) or non-local links in the graph (ER = EPR, Maldacena & Susskind, Fortsch. Phys. 61, 781, 2013).
- **Status: contradicted by structure.** No run is needed: if the rules are local in the graph and the coins are independent, the bound holds as a theorem.
- **What would settle it.**
  - (a) Write down the theorem in the rules' own terms: for two regions whose past light cones overlap only before the preparation, show that the joint statistics factorise given the overlap. Use the cone of 3 steps a tick (#7), not 1.
  - (b) Then decide which escape the theory takes. The candidate it already has is the nucleus-as-space work: joins and cuts edit the graph (answers 12-25, "both cut and rejoin"). A join between two distant points is a non-local link in the graph. Test whether a pair of points joined by one way, then carried apart (ways stretched, not cut), gives correlated outcomes with S > 2 under a measurement rule. That needs a measurement rule, which the theory doesn't have yet either.
- **Severity: fatal** for any claim to cover quantum mechanics. It doesn't touch the gravity sections.

## 3. No phase, so no interference: the rules give the Schrödinger equation in imaginary time

- **Claim or gap.** hyd/why.md §1 measured ∂φ/∂t = D∇²φ − kφ + source, and wrote "That is the Schrödinger equation in imaginary time with a flat potential." Physics.tsx l.676: "run in time that only decays instead of turning".
- **Literature.**
  - **The data.** Single-electron double-slit build-up (Tonomura et al., Am. J. Phys. 57, 117, 1989). C₆₀ interference (Arndt et al., Nature 401, 680, 1999). Molecules over 25,000 u (Fein et al., Nat. Phys. 15, 1242, 2019).
  - **What it needs.** Interference needs complex amplitudes evolving unitarily, i∂ψ/∂t = Hψ. Real diffusion has no fringes.
  - **The nearest known route.** A persistent random walk, which is what rays with a kept heading are, gives Kac's telegraph equation (Kac, Rocky Mountain J. Math. 4, 497, 1974). Its analytic continuation is the 1+1 Dirac equation: Feynman's checkerboard, an amplitude of iε per turn (Feynman & Hibbs 1965; Gaveau, Jacobson, Kac & Schulman, PRL 53, 419, 1984).
- **Status: contradicted** (as measured), and the route is untested.
- **What would settle it.**
  - (a) A two-slit run on the rays: a source behind a dark wall (a held body of many points) with two gaps; read the lit share, or the source's polarity, on a screen 20–40 steps away. Diffusion gives one smooth hump. Fringes need a spacing of λL/d.
  - (b) Look in the rules for a sign or phase per turn. The candidate already there is the vacuum's period-2 beat (fact 1) and the bipartite parity of the lattices ("fcc-12 is two decoupled sublattices"). A ray that changes sublattice at each turn carries a factor (−1)^turns, the discrete analogue of the checkerboard's i. Test whether counting the polarity of the rays reaching a screen point, weighted by the sublattice parity of their arrival, gives fringes.
- **Severity: fatal** for quantum claims.

## 4. Gravitational redshift is zero, the ruler is not derived, and light bends away (the GR theorems stand on identities)

- **Claim or gap.**
  - gravity.metric "stands" with A = 1 − r_s/r and B = 1/A. B = 1/A is taken, not derived (gravity-critique-audit #5; critic r9 audit: stands on `true`).
  - gravity.deflection "stands" with α = 2r_s/b, "as measured in 1919". gravity.horizon gives b_c = 2.6 r_s.
  - The article itself says (l.439) "refraction (G/t) turns light slightly away from a body … the bending is not derived". At l.617 it says "Two held clocks counting each other's rays would, as the rules stand, see no shift between them."
  - metric-from-rules: the rules give B = A (γ = −1, no bending), and the fold record gives B = 1 (γ = 0).
- **Literature.**
  - γ − 1 = (2.1 ± 2.3)×10⁻⁵ from the Cassini Shapiro delay (Bertotti, Iess & Tortora, Nature 425, 374, 2003).
  - VLBI deflection gives γ = 0.99992 ± 0.00012 (Lambert & Le Poncin-Lafitte, A&A 499, 331, 2009).
  - Gravitational redshift: Pound & Rebka (PRL 4, 337, 1960) and Pound & Snider (1965, 1%); Gravity Probe A to 1.4×10⁻⁴ (Vessot et al., PRL 45, 2081, 1980); Galileo 5 and 6 to (0.19 ± 2.48)×10⁻⁵ (Delva et al., PRL 121, 231101, 2018).
  - Optical clocks see the redshift over 33 cm (Chou et al., Science 329, 1630, 2010).
- **Status.**
  - The held clock A is derived, as a Doppler reading against a falling clock.
  - The redshift between held clocks is contradicted (0).
  - B is put in.
  - Light bending is contradicted: it is away from the body.
  - Shapiro delay is untested.
  - Three theorems stand on identities.
- **What would settle it.** These tests are cheap, and they are the right level: light is a first-arrival front on the rays.
  - (a) **Shapiro test.** In a wrapped box with a dim held body (b → 0, three brightnesses to check convergence), launch a front from a point at r₁ and record the first-arrival time at r₂ on the far side, at impact parameters b = 4…16. Then do the same with the body dark. The delay must be Δt = (1+γ)·r_s·ln(4r₁r₂/b²) (in ticks, r_s = 2Ḡm̄). That reads γ directly, and the first target is its sign.
  - (b) **Redshift test.** Two held bodies at radii r₁ and r₂ from a third, each counting the other's rays per tick (no Doppler reading). GR needs Δν/ν = Φ₁ − Φ₂ = Ḡm̄(1/r₂ − 1/r₁).
  - Until both are positive, mark gravity.metric, deflection and horizon "do not stand", and remove the 1919 and EHT comparisons from the article's theorem lines.
- **Severity: fatal** for the "General relativity" section. It is not fatal for the Newtonian sections.

## 5. No bound orbit exists, so Kepler, the perihelion, energy and orbital decay are all untested (and the retarded pull grows orbits)

- **Claim or gap.**
  - gravity.newton and rotation.curve: "not run: no orbit in the code … B falls in and sticks, or goes at most half round and spirals out gaining speed".
  - The article puts Mercury's perihelion under "follow from it the way they do in general relativity, but they're not run off the rules yet" (l.449).
  - Critic r3 #4: the force has a curl (−0.25 of the loop work).
  - Gravity-critique-audit #3: the field's pull lags behind the retarded place by 2–3.6×, so orbits grow on τ = d·c/(4v²), 35 days for Hulse–Taylor.
- **Literature.**
  - Kepler's laws, and Mercury's anomalous perihelion 42.98 ± 0.04″/cy = 6πGM/(c²a(1−e²)) per orbit (Will, Living Rev. Relativ. 17, 4, 2014).
  - β − 1 = (−2.7 ± 3.9)×10⁻⁵ from MESSENGER (Park et al., AJ 153, 121, 2017).
  - Hulse–Taylor's orbital decay agrees with GR quadrupole radiation at Ṗ_b,obs/Ṗ_b,GR = 0.9983 ± 0.0016 (Weisberg & Huang, ApJ 829, 55, 2016).
  - The double pulsar agrees to 1.3×10⁻⁴ (Kramer et al., PRX 11, 041050, 2021).
  - With aberration taken in, a retarded field that points at the present position (Liénard–Wiechert, or GR's cancellation, Carlip, Phys. Lett. A 267, 81, 2000) gives no O(v/c) growth.
- **Status: untested.** Orbits were never run. The curl and the growth are contradictions measured on the field.
- **What would settle it.**
  - Run a two-body orbit on the field and then the rays: a held dim source, and a test body of hand-free mass (dim, b ≤ .02, as dim-bodies.md asks), launched tangentially at v = √(Ḡm̄/R) with R = 8…16 in a box of at least 6R.
  - Measure:
    - (i) the relative drift of the energy-like integral ½v² − Ḡm̄/r per orbit;
    - (ii) the angular momentum;
    - (iii) the precession per orbit.
  - **Numbers to compare:** Newtonian closure (precession 0 at O(1)), with GR's 3π r_s/(a(1−e²)) per orbit as the far target. The drift of a should be −(64/5)(Ḡ³m₁m₂M/a³) in GR's units, and certainly not positive.
  - If the orbit is unbound under every reading, Kepler is not derived, and rotation.curve's "v²/R = g" cannot be cited at all.
- **Severity: fatal.** Every orbital claim, and the galaxy films, rest on this.

## 6. Momentum and the third law are not conserved for dim bodies, and heading.kept fails once a body exists

- **Claim or gap.**
  - heading.kept is the article's one exact conservation (l.373–375).
  - With bodies, /1's fold push and /S.1's recoil onto a lit way break it: max |Δ| 1.41 and 2.83 a pass (critic r9 #4). G.ray /S.1 says "it is pushed back by every send, onto a lit way as well", so 322ac933's dark-way-only send didn't remove that.
  - Critic r3 #2: 41–93% unbalanced for unequal pairs.
  - gravity.newton's note: "not pulled alike once held … momentum is not kept; Newton's alike holds only for the pull as sent".
  - The user (12-25): "Momentum might not be conserved if the energy comes from the vacuum … test this idea out more."
- **Literature.**
  - Active = passive gravitational mass, which is the third law for gravity:
    - Kreuzer: 5×10⁻⁵ (Phys. Rev. 169, 1007, 1968);
    - lunar Fe/Al offset: 4×10⁻¹² (Bartlett & van Buren, PRL 57, 21, 1986);
    - 3.9×10⁻¹⁴ (Singh et al., PRL 131, 021401, 2023).
  - A self-accelerating system has PPN α₃ ≠ 0. Binary pulsars give |α₃| < 4×10⁻²⁰ (Will 2014, Table 4).
- **Status: contradicted** for unequal pairs under the hold, and claimed but unverified for the sent pull (the γ term is equal "to 0.1%" in gravity.newton step 7, on two distances).
- **What would settle it.**
  - Two dim bodies of unequal brightness (b_A/b_B = 1, 3, 10, all ≤ .02), held, at R = 6, 8, 12. Read F_A + F_B on the rays and on the field, hold on and off.
  - The dim-limit requirement is (F_A + F_B)/|F_A| → 0 as b → 0, to better than 10⁻³ at the smallest b the noise allows.
  - Then rerun heading.kept with bodies, counting Σ(ray offsets) + Σp, and attribute every pass's Δ to a rule.
  - If the balance only fails at O(b²), that is a bright-body prediction (dim-bodies.md), not a failure, and it should be stated as such.
- **Severity: fatal** if it fails at O(b), and a prediction if it only fails at higher order.

## 7. Lorentz invariance and isotropy of c: a preferred frame, two light speeds, and a causal cone of 3 steps a tick

- **Claim or gap.**
  - dynamics.wind: "the vacuum at rest is a frame of its own".
  - The moving pair pulls 0.27× at β = .45 (relativity: 1×; the clocks alone: 0.8).
  - dynamics.selfpush drives bodies to β* ≈ 0.7–0.9.
  - EVEN24 carries light at 1 and 1.414 (critic r5 #3; the user, 12-25: "not physical … should be fixed"). EVEN30 was tried and fails without a 1/ℓ hop (impl1).
  - fixes1 hole 5: the causal cone is exactly 3 steps a tick (/c gives 1, /2's stencil of radius 2 gives 2), "NOT UNDER THE CURRENT RULES". So a disturbance outruns a ray. This was never fixed; I am re-flagging it.
- **Literature.**
  - Isotropy of c: Δc/c < 10⁻¹⁷ (Herrmann et al., PRD 80, 105011, 2009); (9.2 ± 10.7)×10⁻¹⁹ (Nagel et al., Nat. Commun. 6, 8174, 2015).
  - Time dilation (Ives–Stilwell type) to 2×10⁻⁸ (Botermann et al., PRL 113, 120405, 2014).
  - Preferred-frame PPN: α₁ ≲ 4×10⁻⁵ (LLR) and |α₂| < 1.6×10⁻⁹ (Shao & Wex, CQG 30, 165020, 2013).
  - Linear photon dispersion: E_QG,1 > 1.2 E_Planck (GRB 090510).
  - A discrete regulator with a preferred frame feeds large Lorentz violation into low energies through loops unless something protects it (Collins, Perez, Sudarsky, Urrutia & Vucetich, PRL 93, 191301, 2004).
  - Causal sets keep Lorentz invariance by random sprinkling (Bombelli, Lee, Meyer & Sorkin, PRL 59, 521, 1987).
  - Lieb–Robinson bounds the speed of any signal in a local system (CMP 28, 251, 1972). Here it is 3, not 1.
- **Status: contradicted** on all three: frame, isotropy and cone.
- **What would settle it.**
  - (a) **Boost test.** Run the settled vacuum with a uniform drift (dynamics.wind's setup) and two dim bodies co-moving with it at β = .1, .3, .45. Measure their mutual pull, their clocks (sends per tick) and the vacuum's ρ, against the same in a vacuum at rest. Invariance needs all three equal to the noise.
  - (b) **Cone test.** Repeat fixes1's twin-seed front test (frontr2.ts) to ask whether any observable a body can read (its push, its sends) is reached faster than 1 a tick. If only the hidden lit share is, state that. If the push is too, gravity outruns light, against GW170817's 10⁻¹⁵.
  - (c) The 'ways' space with an isotropic fourth moment (fixes3: 48 ways at fine 3) is the only lattice-free candidate. Measure front speed by direction there.
- **Severity: fatal.**

## 8. Newton's first law: a free dim body pushes itself to β*

- **Claim or gap.** dynamics.selfpush stands as a "proved" finding: a body going is driven to 0.71 < β* < 0.89. The article (l.593): "Bodies in the sky don't do that, so something here isn't right yet."
  - The levels differ: rays .0296 ± .011 against field .0348 on the committed tree (impl1 (a)). Critic r9 #5 had 28σ, which came from the hand-mass part.
  - fixes2: the real vacuum push is ≈0.043β a tick, "from meeting more rays ahead".
  - Reading A (pushed by its own folds) makes coasting fine (4.2×10⁻⁴ → 3.9×10⁻⁸), but it costs a 16% weak-equivalence deficit for extended bodies (impl1 (b)), so it isn't in.
- **Literature.** Galileo and Newton I. Any self-acceleration of an isolated system is bounded by α₃ < 4×10⁻²⁰ (item 6). Pulsar spin-down is fully accounted for by magnetic braking and Shklovskii.
- **Status: contradicted** (as written).
- **What would settle it.** Free dim bodies (b = .001, .004, .016), the hold off and on, rays with 8+ seeds, field. Report dp/dt / b at β = .02, .1, .3.
  - The law needs dp/dt / b → 0 as b → 0. A drag or push that scales as b at fixed β is a law, not a bright-body effect.
  - Separate the parts: the fold push, the lit-way recoil (r9 #4) and the stand coin.
- **Severity: fatal.**

## 9. Newton's 1/R²: only on one space, from two distances, with G not converged

- **Claim or gap.**
  - gravity.newton: Ḡ = 0.000446 "the same at 6 and 8 to 7.5%" (0.000462 and 0.00043), after an Ewald correction (images 0.85, 0.596).
  - Critic r3 #1: CUBIC6 gives ~1/R, FCC12 ~R⁻⁵, CUBIC18 R⁻²·⁶⁵, and 24/48-way spaces ~R⁻²·⁵. Only EVEN24, and 48 ways at fine 3, give an exponent of 2.
  - Ḡ changes 2.4× between fine 2 and fine 3 (fixes3).
  - Critic r1 #7: the exponent moves 2.11–3.4 with the box correction.
  - Isotropy ±15% (article survey item 13).
  - The memory notes: the unscreened Gauss flux exists, r²·flux constant to 1% for R = 3–12 (heading flux).
- **Literature.**
  - The inverse-square law holds from 52 μm (Lee et al., PRL 124, 101101, 2020) to planetary scales, with a Yukawa strength below ~10⁻⁹ at λ ~ 1 AU (Talmadge et al., PRL 61, 1159, 1988; Adelberger et al., Prog. Part. Nucl. Phys. 62, 102, 2009).
  - Kepler's third law holds across the planets to ~10⁻⁹.
- **Status.** The flux is derived. The force law is claimed but unverified: two distances, one space, a box correction.
- **What would settle it.**
  - The γ(R) pull between two dim held bodies at R = 4, 6, 8, 12, 16, 24, 32, in a box of at least 4R, with two box sizes so the image correction is checked and not just applied.
  - On EVEN24 and on 48 ways at fine 2, 3 and 4.
  - Fit the local log-slope. **Target:** 2.00 ± 0.02 over a decade of R, and Ḡ converging in fine.
  - Isotropy across axis, face and body diagonals to < 1%.
  - Rays at R ≤ 8 at least, to check the field.
- **Severity: important** (fatal if no space gives 2).

## 10. Equivalence: dim-body universality "to a few percent", where the data reach 10⁻¹⁵

- **Claim or gap.**
  - gravity.equivalence (does not stand): m_g/m_i = 0.277 for every body up to b = 0.02, and 1.34× at b = 0.4. The article (l.409): "a feather and a hammer fall together to a few percent".
  - There is a leftover "0.004/b of the fall" from the source's outflow pushing a body's points.
  - Extended bodies under reading A: 19 points 14%, 81 points 17% short (impl1 (b)).
  - Critic r8 #2: 1.96× from b .02 to 1.
- **Literature.**
  - MICROSCOPE: η(Ti, Pt) = [−1.5 ± 2.3(stat) ± 1.5(syst)]×10⁻¹⁵ (Touboul et al., PRL 129, 121102, 2022).
  - Eöt-Wash: η(Be, Ti) = (0.3 ± 1.8)×10⁻¹³ (Schlamminger et al., PRL 100, 041101, 2008).
  - The strong equivalence principle, for bodies with self-gravity:
    - LLR Earth–Moon: Δ(m_g/m_i) = (−3 ± 5)×10⁻¹⁴ (Hofmann & Müller, CQG 35, 035015, 2018);
    - the triple pulsar PSR J0337+1715: Δ = (0.5 ± 1.8)×10⁻⁶ (Voisin et al., A&A 638, A24, 2020) for a neutron star, a compact, "bright" body.
- **Status.** Derived in the dim limit to a few percent. The bright-body excess is a prediction. The 0.004/b term is contradicted: it grows as b → 0.
- **What would settle it.**
  - (a) Fall of bodies of 1, 19 and 81 points, and of one point at b = .001, .004, .016, toward a dim source, on the field and then the rays.
  - Show that the spread of a/(Ḡm̄/R²) goes to 0 as b → 0, with a stated rate.
  - The 0.004/b term has to go. If it doesn't, the dimmest bodies, which ordinary matter is, fall worst.
  - (b) The prediction: turn "1.34× at b .4" into Δ against the body's compactness (r_s/R_body in the theory's units). Check whether a neutron star's compactness of ~0.2 implies a Δ above 2×10⁻⁶. That is how a bright-body prediction is confronted without calling it a failure.
- **Severity: important** (fatal if the 1/b term survives).

## 11. Rotation curves and a0: the root is deduced, not derived; the Solar System residual; a0 versus cH₀

- **Claim or gap.**
  - The settled picture (answers 12-25, rotation-curves-from-dark-vacuum): the root comes from the dark vacuum expanding into the boundary, q² = x(1−q) at the pulled body's boundary (root-as-a-store).
  - Status in the theorems: rotation.curve does not stand ("no orbit in the code"), and a0.measured does not stand.
  - The hold's ν = √(¼ + a₀m/|h|) − ½ is MOND's simple μ₁, coded by hand in Kernel/Field (gravity-critique-audit #1), while G.ray says only `x.move`.
  - The article (l.470): a residual of a₀ at every distance moves Saturn's perihelion by ~7″/cy.
  - Physics.tsx l.488: SPARC is 0.088–0.092 dex for any a₀ in .136–.2 cH₀, so the test is of the law's form, not of a₀.
  - a0.empty gives a₀/c̄H(t) = .062(1 + .754t), which grows with the age in ticks.
- **Literature.**
  - The radial acceleration relation: g† = 1.20 ± 0.02 (stat) ± 0.24 (sys) ×10⁻¹⁰ m s⁻², observed scatter 0.13 dex over 2693 points (McGaugh, Lelli & Schombert, PRL 117, 201101, 2016; SPARC, Lelli et al., AJ 152, 157, 2016).
  - Saturn's anomalous perihelion is −0.32 ± 0.47 mas/cy (Pitjeva & Pitjev, MNRAS 432, 3431, 2013). 7″/cy is ~10⁴ times the bound.
  - Cassini bounds MOND's external-field quadrupole (Hees et al., PRD 89, 102002, 2014).
  - Wide binaries: Banik et al. (MNRAS 527, 4573, 2024) exclude MOND at 16σ; Chae (ApJ 952, 128, 2023) claims MOND-like. This is disputed and should be tracked.
  - The Bullet Cluster's lensing offset (Clowe et al., ApJL 648, L109, 2006) and the CMB's third peak (Planck 2018) are what MOND-like laws without dark matter struggle with (Skordis & Złośnik, PRL 127, 161302, 2021).
  - Weak lensing follows the RAR to ~1 Mpc (Brouwer et al., A&A 650, A113, 2021).
- **Status.**
  - The root's form is deduced; its mechanism is not derived on the rays.
  - ν is put in, in code.
  - The Solar System residual is contradicted, by ~10⁴.
  - a₀ is untested against SPARC, which is insensitive to it.
- **What would settle it.**
  - (a) On the rays, measure the dark (unlit) share at a pulled dim body's boundary, against the pull g_N at R = 4…16. The user's mechanism needs the extra push δg to satisfy δg² = a₀(g_N − δg)-like closing with no ν in code: q² = x(1−q), x = a₀/g_N.
  - (b) The residual at strong fields has to fall off. Target: δg/g_N < 10⁻⁴ at g_N/a₀ ≈ 5×10⁵ (Saturn); MOND's simple μ gives δg ≈ a₀ there, which fails.
  - (c) Lensing: does the extra pull bend light? It can't until #4 is settled.
- **Severity: important** (the a₀ residual is fatal as it stands).

## 12. Cosmology: the rules' world decelerates (L ∝ t^{1/3}, q = +2)

- **Claim or gap.**
  - Physics.tsx l.484: "These rules make a world that slows as it grows (L ∝ t^{1/3}, q = +2, a third of 1/H₀ old), where what's measured accelerates." It also says the code's growth "adds no distance between bodies" (fixer round 1).
  - B, creation in proportion to held space, gives a constant H on the field (.2512), but the rays give .28–.45, plus an int32 overflow at t ≈ 30 (impl1). So it's not in.
- **Literature.**
  - Acceleration: Riess et al., AJ 116, 1009 (1998); Perlmutter et al., ApJ 517, 565 (1999). q₀ ≈ −0.53.
  - Planck 2018: H₀ = 67.4 ± 0.5 km/s/Mpc, Ω_Λ = 0.685, age 13.787 ± 0.020 Gyr, so H₀t₀ ≈ 0.95 (A&A 641, A6, 2020).
  - SH0ES: 73.04 ± 1.04 (Riess et al., ApJL 934, L7, 2022).
  - Supernova light curves are dilated by (1+z) (DES: White et al., MNRAS 533, 3365, 2024).
  - The CMB is a blackbody at 2.72548 ± 0.00057 K (Fixsen, ApJ 707, 916, 2009).
  - DESI BAO hints at evolving dark energy (DESI 2024 VI, arXiv:2404.03002).
- **Status: contradicted** (as written).
- **What would settle it.**
  - B on the rays, with the rays and the field brought into agreement (the 1.4× gap: find the correlation the field's closure misses, as dynamics.correlation does for ρ).
  - Then H(t) over 10³ ticks.
  - **Numbers to compare:** H(t)·t → 0.95 now, q₀ ≈ −0.5, with deceleration earlier if matter is present.
  - Also test that a growing world puts distance between two dim bodies, which is the code issue.
- **Severity: fatal.**

## 13. One tick, O(1) rates: no source for the 10⁴⁰ hierarchies (Dirac's large numbers)

- **Claim or gap.**
  - Every rate in the settled vacuum is O(1) a tick: ρ∞ ≈ 0.2, settling in 0.75 tick, screening ℓ ≈ 3–9 steps, Ḡ = 4.5×10⁻⁴.
  - a₀ = .0156 steps a tick² forces a tick of ~1 Gyr if a₀ ≈ .15cH₀, while Newton is measured at 6–8 steps (gravity-critique-audit #4; critic r1 #10: LLR needs c/H ≥ 1.8×10²² steps, the theory gives 10.6).
  - The user: no SI link and the tick is undefined. That still leaves the dimensionless ratios, which the theory must produce.
- **Literature.**
  - e²/(4πε₀Gm_p²) ≈ 1.24×10³⁶; the Hubble radius over the classical electron radius ≈ 10⁴⁰ (Dirac, Nature 139, 323, 1937).
  - α = 1/137.035999; m_p/m_e = 1836.15.
  - Dirac's own way out, numbers that grow with the age, implies Ġ/G ~ −H₀ ≈ −7×10⁻¹¹/yr. LLR finds Ġ/G = (7.1 ± 7.6)×10⁻¹⁴/yr (Hofmann & Müller 2018).
  - a0.empty's (1 + .754t) is that same kind of age-dependence, so a₀ would drift by ~H₀ a year, which is testable against high-z rotation curves (Genzel et al., Nature 543, 397, 2017).
- **Status: untested.** No ratio has been asked of the rules.
- **What would settle it.** A table of the dimensionless ratios the rules make: the gravitational to polarity coupling between two dim nuclei, the screening length over the cloud size, a₀/(Ḡm̄/ℓ²). For each, decide whether it is O(1) or carries t^p. If every ratio is O(1), the hierarchy has no source, and the article should say so.
- **Severity: important** (fatal in the long run).

## 14. Gravitational waves and radiation reaction

- **Claim or gap.** gravity.waves "stands", with the finding that no wave is sent. The article's survey lists it as "proved", and the prose (l.585) calls it "a real problem".
- **Literature.** GW150914, GW170817 (#1), and Hulse–Taylor's decay (#5). The quadrupole formula's dE/dt = −(32/5)G⁴m₁²m₂²(m₁+m₂)/(c⁵a⁵) is matched to 0.2% in 1913+16.
- **Status: contradicted.**
- **What would settle it.** This follows #1, which is the prerequisite. Then: a dim binary on the field (once #5 gives an orbit), the far-zone flux at R ≥ 4a, and the 1/R falloff of the oscillating part. The target is quadrupole radiation ∝ ω⁶.
- **Severity: fatal.** It is listed apart from #1 because it needs the orbit too.

## 15. Coulomb's law: the polarity field is screened (a massive photon), and the force is even in the charges

- **Claim or gap.**
  - em.cloud: e^{−R/ℓ}/R with ℓ ≈ 8.7 (XOR) and 4.2 (XOR+XOR). The article (l.645): "A field with a range is what a photon with mass would give."
  - Critic r1 #2 and r3 #3: like and unlike both attract; the charge sign changes the force by < 0.7%; like charges repel only at R = 2.
  - fixes1: "Charge force is even in q, because charge only picks the turn direction."
  - hydrogen-scale-is-screening: 100% of the polarity loss is Movement's ++ → + merge, ℓ = √(D/k).
  - hyd §12.1/13.1: the bounce landing keeps polarity but "keeps it screened". So the screening is not only the merge; it is also the vacuum's own ± pairs.
- **Literature.**
  - Coulomb's law: deviation in r^{−2+q} with q < (2.7 ± 3.1)×10⁻¹⁶ (Williams, Faller & Hill, PRL 26, 721, 1971).
  - Photon mass < 10⁻¹⁸ eV (PDG; Ryutov, PPCF 49, B429, 2007), a Compton length over 10⁸ m.
  - Like charges repel and unlike attract, with F ∝ q₁q₂.
  - The physics of the gap:
    - a vacuum of free ± carriers is a plasma and screens at the Debye length (Debye & Hückel, Phys. Z. 24, 185, 1923);
    - the QED vacuum does not screen at long range, because its pairs are virtual and bound: it renormalises the charge (Uehling, Phys. Rev. 48, 55, 1935) but stays a dielectric;
    - the 2D Coulomb gas shows the same split as two phases, screened (unbound pairs) and dielectric (bound pairs) (Kosterlitz & Thouless, J. Phys. C 6, 1181, 1973).
- **Status: contradicted.**
- **What would settle it.**
  - (a) Measure the vacuum's static dielectric function ε(k) on the rays. Apply a weak, held, sinusoidal polarity bias at k = 2π/L, L = 8…48, read the induced polarity, and compare with the field.
    - A conductor (what we have) has ε(k) ≈ 1 + k_D²/k², which diverges.
    - Coulomb needs ε(0) finite.
    - The rule-level question it answers: are created ± pairs (/M.2 "lights an opposite pair") free carriers or bound dipoles? If a correlation that keeps a created pair together were the rules' own, the vacuum would be a dielectric.
  - (b) The sign test: two held nuclei, alike against opposite, R = 3…12, rays. The required ratio is F_like/F_unlike = −1.
- **Severity: fatal** for electromagnetism and hydrogen.

## 16. Charge conservation: the landing merge and /M.1 delete charge; the bounce fix is unverified on the rays

- **Claim or gap.**
  - Critic r1 #3: polarity decays with τ ≈ 37 after the source goes dark.
  - fixes1: "Polarity is lost at landing under holds:'one'. Charge is deleted by /M.1 (the rule as written)", since opposite polarities annihilate whatever their charges.
  - hyd §12.1: the bounce landing is the survivor, but "Not checked: the discrete rays. Kernel.ts keeps one by min(arriving, 1)". The user, 12-25: "it should be only ever one ray". The landing is a lowering, not a .ray word.
- **Literature.**
  - ∂ρ/∂t + ∇·J = 0 is the consistency condition of Maxwell's equations.
  - Electron lifetime > 6.6×10²⁸ yr (Borexino, PRL 115, 231802, 2015).
  - Neutrality of matter: |q_e + q_p| < 10⁻²¹ e (Bressi et al., PRA 83, 052101, 2011).
- **Status: contradicted** for charge under /M.1; claimed but unverified for polarity under bounce.
- **What would settle it.** An exact per-pass ledger on the rays of Σpolarity and Σcharge, with bodies, for every rule. As heading.kept does: any non-zero Δ is attributed to a rule. Both have to be 0 exactly, or the rule says where they go.
- **Severity: fatal.**

## 17. Maxwell beyond statics: no magnetism, no induction, no radiation from an accelerated charge

- **Claim or gap.**
  - fixes3: "No magnetism at all: the force is even in each charge for any setup in one plane."
  - The β-dependent force is the same for like and unlike charges (r3 #3).
  - Charge steering is called "the rules' qv × B" (hyd §14.3), but em.steer says it diffuses charges (98% are turned a pass).
- **Literature.**
  - The Lorentz force F = q(E + v×B), Ampère's force between currents, and Faraday induction.
  - Larmor radiation P = q²a²/(6πε₀c³), transverse with a 1/R far field (Hertz 1888).
  - Synchrotron spectra.
- **Status: contradicted** (statics) and untested (dynamics).
- **What would settle it.**
  - Two parallel "currents" (lines of + nuclei moving at β), the force odd in the product of their signs and ∝ β₁β₂.
  - An oscillating charge: the far-zone polarity flux ∝ 1/R, with a transverse pattern sin²θ.
  - Both need #1 and #15 first.
- **Severity: fatal** (for EM).

## 18. Hydrogen: no well, no energies, no 1/n², no transitions, and no cloud that holds

- **Claim or gap.**
  - The design (answers 12-25): the nucleus's sending puts the form in, and the open question is what makes a nucleus send that pattern.
  - What the research found (hyd §7, article.md):
    - there is "no well, only a sink": the loss near a nucleus is .0614–.0675 against .0610 far away, for either sign;
    - the radial nodes are evenly spaced;
    - the sizes are picked;
    - 4f/1s ≈ 2 where hydrogen's is 16.
  - elements §7: on the rays "Z electrons' worth of − is gone from outside the nucleus in 2–15 ticks".
  - The nucleus ladder (hyd §16–19): it steps down a level per electron and holds there. It climbs only to hand-back's level (~2/5 of full), and its stability is neutral, not restoring.
  - The article (l.672): "So the rules can hold a hydrogen atom". That contradicts both findings above (#23).
- **Literature.**
  - Hydrogen's spectrum: R∞ = 10 973 731.568 160(21) m⁻¹ (CODATA 2018); the 1S–2S frequency 2 466 061 413 187 035(10) Hz (Parthey et al., PRL 107, 203001, 2011); Lamb shift 1057.8 MHz.
  - The Bohr radius, and 2s and 2p degenerate apart from the Lamb shift.
  - Screened (Yukawa) potentials hold only finitely many states, and lose 1s at λ < 0.84 a₀. They also split 2s below 2p (Rogers, Graboske & Harwood, PRA 1, 1577, 1970). This is a sharp, testable sign of screening: if the rules ever bind, they will put 2s below 2p.
- **Status.**
  - The angular part is derived (isotropy).
  - The radial part, the energies and the size are untested or contradicted.
  - The cloud's holding is contradicted.
- **What would settle it.**
  - (a) The effective potential: the loss rate k(r) of an opposite-sign probe near a held nucleus, on the rays, r = 1…20. Hydrogen needs k(r) = k∞ − g/r over ≥ 20 steps.
  - (b) If any bound cloud appears, check the level order 2s against 2p (degenerate for Coulomb, 2s lower for Yukawa) and the size ratio ⟨r⟩₂ₛ/⟨r⟩₁ₛ = 4 (Coulomb: 6 a₀ against 1.5 a₀).
  - (c) The nucleus's levels need a notion of energy to give spectral lines (#21).
- **Severity: important.** The design accepts the sending as input, but "hydrogen" can't be claimed without (a).

## 19. Spin and the exclusion principle: input by decision, but exclusion is a second input

- **Claim or gap.** The factor 2 is an input (user, round six; not re-opened here). The elements counting also puts in that each state holds at most that many: the filling capacity, which is exclusion itself, not only spin's 2.
- **Literature.**
  - Stern & Gerlach (Z. Phys. 9, 349, 1922).
  - The electron's g/2 = 1.00115965218059(13) (Fan et al., PRL 130, 071801, 2023).
  - Spin-statistics (Pauli, Phys. Rev. 58, 716, 1940).
  - Pauli-violation bounds: β²/2 ≤ 6.8×10⁻⁴² (VIP-2: Napolitano et al., Symmetry 14, 893, 2022). Borexino reaches ~10⁻⁶⁰ for nucleons.
- **Status: put in** (both).
- **What would settle it.** No re-asking. One cheap check: the rules already have a hard-core exclusion, "only ever one ray per way" (user, 12-25). Once a cloud holds (#18), test whether two electron-clouds of the same pattern on the same nucleus can coexist on the rays, or whether one way's single occupancy forces them apart. If it does, exclusion is derived and only the 2 stays an input. In 1D, hard-core particles are fermions by Jordan–Wigner (Jordan & Wigner, Z. Phys. 47, 631, 1928). That is a literature pointer, not a claim.
- **Severity: nice to have** (it is a decision, so it is honest as long as the article says it is put in).

## 20. The periodic table: a shape result with close prior art, and no dynamics yet

- **Claim or gap.**
  - elements-report §3: one twin 600-cell plus a pole sign gives 88 of the 108 NIST configurations, all the noble gases, and the 20 misses are the known exceptions.
  - Put in: the twin, the pole sign, the factor 2, Z.
  - On the rays the order is right (8/0) only if the uniform state is "read apart", which is a reading for the user to pick. No cloud holds.
- **Literature.**
  - The n + l (Madelung) order from an effective potential: Demkov & Ostrovsky (Sov. Phys. JETP 35, 66, 1972), already used in elements/why.md (the derivation near l.183) (and criticised by Kitagawara & Barut, J. Phys. B 16, 3305, 1983, and 17, 4251, 1984).
  - **Prior art the report doesn't cite:** the "period doubling" of the table (2, 8, 8, 18, 18, 32, 32) is explained group-theoretically by SO(4,2) ⊗ SU(2), with an extra SU(2) whose doublet is the doubling (Rumer & Fet, Theor. Math. Phys. 9, 1081, 1971; Konopel'chenko 1972; Fet, *Group Theory of Chemical Elements*, de Gruyter 2016; review: Kibler, arXiv quant-ph/0503039, and quant-ph/0408104 on Madelung and SO(4,2)⊗SU(2)). The twin 3-sphere (two S³ ≅ SU(2) sheets with SO(4) harmonics) looks like a discrete version of that structure.
  - A recent "double SO(4,2) tower" (arXiv:2607.08105) should also be checked.
  - The real exceptions come from near-degeneracy, correlation and relativity (Pyykkö, Chem. Rev. 112, 371, 2012).
- **Status.** The shape is derived given the space. The space is put in. The dynamics agree only under one reading.
- **What would settle it.**
  - (a) Map the twin's spectrum onto the Rumer–Fet labels (n, l, m, and the doublet t = ±½), and check that the multiplicities and the order are identical. Then the result is "the rules' space realises Rumer–Fet", which is honest and citable.
  - (b) Test whether the 20 "fragile places" match the measured gaps: for each exception, the NIST energy difference between the Madelung and the actual configuration should be small where the twin's level spacing is small. Report the rank correlation.
- **Severity: important** for novelty and framing.

## 21. Energy, and Noether: there is no conserved energy, and no symmetry has been tied to a conservation law

- **Claim or gap.**
  - The theory defines mass (sends per tick), but no energy.
  - Critic r3 #4: "Emitting costs a body nothing (mass is set at setup)", and the force has a curl.
  - The rules are stochastic and irreversible (coins, merges), so Noether's theorem, which needs a variational or at least reversible dynamics, doesn't apply directly.
  - heading.kept is the one exact law, and it is not tied to a symmetry.
- **Literature.**
  - Noether (Nachr. Ges. Wiss. Göttingen 1918, 235): time translation gives energy, space translation momentum, rotation angular momentum.
  - On a lattice, translation gives only quasi-momentum, conserved modulo reciprocal vectors (umklapp).
  - Reversible cellular automata have exact conservation laws tied to their invertibility (Pomeau, J. Phys. A 17, L415, 1984; Margolus, Physica D 10, 81, 1984). Irreversible ones generally have none.
- **Status: untested.** Energy is undefined, and angular momentum is "conserved on the rays" (critic r1, checked fine).
- **What would settle it.**
  - (a) Name the candidate energy: sends per tick plus kinetic stand-loss, √(1−β²). Measure it for an isolated pair (#5) over 10³ ticks.
  - (b) For each exact invariant of the rules (heading, ray offsets, any parity), name the symmetry of the rules that gives it, and prove it in Derivation.ts with bodies present.
  - (c) Check whether the vacuum is reversible in distribution (#22).
- **Severity: important.**

## 22. The vacuum's statistics: no temperature, no detailed balance, no blackbody; Casimir has the wrong law

- **Claim or gap.**
  - The vacuum is a driven stochastic automaton with one attractor, ρ∞ ≈ .199 (dynamics.attractor).
  - There is no temperature or entropy anywhere in the theory.
  - Plates: attract at 1, repel at 2, attract at 3…, each ~8× weaker. "Casimir's plates attract as 1/g⁴, and this isn't that" (l.619).
- **Literature.**
  - Planck's law. The CMB is a blackbody to 50 ppm (FIRAS; Fixsen 2009).
  - Fluctuation–dissipation (Kubo, Rep. Prog. Phys. 29, 255, 1966).
  - Casimir pressure −π²ħc/(240 d⁴) (Casimir 1948), measured to 5% (Lamoreaux, PRL 78, 5, 1997) and 15% for parallel plates (Bressi et al., PRL 88, 041804, 2002).
  - The cosmological-constant problem (Weinberg, Rev. Mod. Phys. 61, 1, 1989) is the standard test of what a vacuum's energy may do.
- **Status.** Casimir is contradicted. Thermodynamics is untested.
- **What would settle it.**
  - (a) Detailed balance: in a small wrapped box (e.g. 4³ EVEN24), estimate the stationary probability currents between configurations (Kolmogorov's loop criterion), or simply the entropy production rate from forward and backward transition counts. Zero means an equilibrium vacuum with a temperature; non-zero means a driven, non-equilibrium steady state.
  - (b) The plates test as a function of plate size and box, to check whether the period-2 oscillation is a lattice-parity artefact (fcc-style bipartite traps, AGENTS.md). Average over gaps g and g+1 and fit the envelope's power. The target is g⁻⁴.
- **Severity: important.**

## 23. Article claims not backed by a standing theorem (honesty)

These are not literature failures, but they misstate what the theory has. Each is a `[TODO]` paragraph, so it can be replaced, and the user allows that. I list them so the researcher or fixer can file them in `_todo_/article-edits.md` where they aren't `[TODO]`.
1. **l.672** "So the rules can hold a hydrogen atom." Contradicted: no cloud holds (elements §7), and the sending is the input.
2. **The survey list marks failures "proved"** (waves, selfpush, phase). selfpush still quotes "53σ … 4.4 times the field's" (stale since fixes7: rays .0296 ± .011, field .0348). gravity.phase says "The pull is in the beat", against critic r8 #5: no beat in the settled vacuum.
3. **The electron-cloud numbers contradict each other.** The survey's item 22 has "5–7 times … an alike one 0.7 times". The prose at l.647 has "2 to 3.3 times … alike in both it sticks the most". Critic r8 #4 found that neither reproduces.
4. **`<Eq theorem="gravity.metric" | "gravity.deflection" | "gravity.horizon">` are shown as derived**, with α = 2r_s/b "as measured in 1919", while l.439 says "the bending is not derived" (#4).
5. **`<Eq theorem="rotation.curve">` and `<Eq theorem="a0.measured">` are displayed** though neither stands. The galaxy films use a₀ = .054cH₀, "a pick".
6. **l.409** "a feather and a hammer fall together to a few percent". True as measured, but it reads as support for the equivalence principle while the data are at 10⁻¹⁵ (#10). The 0.004/b term is hidden in the same sentence.
7. **l.427–437, GR from move-or-emit.** gravity.fall's β² = 2Φ uses g = Ḡm̄/R², while the theory's own law has the (1 + a₀/recur) factor (critic r1 #8).
8. **G.ray's /S.v is `x.move`.** The hold, ν (MOND μ₁), the mass and the pace live only in Kernel/Field (critic r8 #6; fixer9's wording proposal not applied). The article says the rules are "a few local rules". The hold is a whole law, not in the .ray.
9. **The films** gravity.rain, pull, pass, shadow, solar.inner are the old setup's, which l.424 does admit.
- **Severity: important** (credibility).

## 24. Gravitational shielding: turn the prediction into a bound

- **Claim or gap.** gravity.shielding: s ≈ 0.52·b_C while C is dim; 32% at b = 1. The article (l.569) says the comparison waits for SI units.
- **Literature.** Majorana-type absorption is bounded by LLR at h ≲ 10⁻²¹–10⁻²² m²/kg (Eckhardt, PRD 42, 2144, 1990; Williams et al.). That is Earth's shielding of the Sun's pull on the Moon below ~10⁻¹¹ of the pull.
- **Status.** Derived on the field; unconfronted.
- **What would settle it.** No SI is needed. Earth's fractional shielding is a pure number. With s ≈ 0.52 b, LLR implies b_Earth ≲ 10⁻¹¹ per way. Then check that this is consistent with Earth's mass being sends per tick: Ḡ·(points)·b must reproduce GM_Earth/(c²R_Earth) ≈ 7×10⁻¹⁰. That gives the number of points per Earth radius, which is a scale the theory then fixes.
- **Severity: nice to have.** Cheap, and it gives the first anchor of b to real matter.

## 25. Items claimed fixed: re-checked status

| item | claimed | status now |
|---|---|---|
| faster-than-c (r1 #5) | fixes1: "NOT UNDER THE CURRENT RULES (but no chaining)" | **open.** The cone is 3 a tick; see #7 |
| lone-charge self-drive (r1 #2b) | fixes1, tie-break, < 1e-9 | believed fixed; not re-run here |
| mass rounding / WEP (r1 #1) | fixes1, MASS 256 → 1/65536 (322ac933) | fixed for the unit; the 0.004/b term remains (#10) |
| /S.1 onto a lit way breaks heading.kept (r9 #4) | 322ac933 "send only onto a dark way, recoil kept" | **open.** The recoil still lands on a lit way (G.ray wording); heading.kept still runs with no bodies |
| em.pass tie (r4) | 91fe9ab7 | fixed (37/37 then; 34/37 stand after 322ac933) |
| contact freeze (r4 #4, r5 #7) | 322ac933 | fixed (impl1 table) |
| ν per body breaks the third law (r8 #1) | fixes7: ν reads `weighs` | **open.** Each body's ν is its own; gravity.newton's note says so (#6) |
| polarity not conserved (r1 #3) | hyd §12.1: bounce landing | **unverified on the rays** (#16) |

---

## For the researcher: the top 8, with briefs ready to run

Order: what everything else waits on first. All work is in the editor (`~/Desktop/orbitmines/physics.orbitmines.com/physics.orbitmines.com/physics/`: Kernel.ts is the rays, Field.ts is the field, Dynamics.ts, Derivation.ts). Put scripts in the scratchpad and save results under `_todo_/loop-2026-12-25/loop2/`.

Standing constraints for every brief:
- rays are the rule and the field must follow;
- measure in the dim limit (b → 0, three b's to show convergence);
- no new rules; readings get permuted, and any rule change is proposed as exact .ray wording for the user;
- RMS for signed quantities, and no open boxes for the vacuum;
- 8+ seeds on the rays (seeds give no error bars on the field: G is deterministic);
- don't commit to the editor.

### R1. The vacuum's dispersion relation: is there any propagating mode? (#1, #3, #14, #17)
- **Setup.**
  - EVEN24 and 'ways' 48/fine 3, wrapped, L = 64 (EVEN24) or as large as fits; settle 200 ticks with every rule on.
  - Imprint a small plane-wave bias of amplitude 0.02 in (a) the lit share, (b) the heading (bias ways with d·x̂ > 0 by cos(kx)), (c) polarity (XOR), at k = 2π/L·{1, 2, 4, 8}.
  - Record the Fourier amplitude every tick for 200 ticks.
- **Read out.** Fit A(t) = Σ c_j e^{(−Γ_j + iω_j)t}, and plot ω(k) and Γ(k) for each channel, rays (8 seeds) against field.
- **Pass.** Some channel with ω ≈ k (to 10⁻²) and Γ/ω → 0 as k → 0.
- **Fail (expected).** ω = 0 and Γ ∝ k². In that case, report D and identify which rule kills the real part: rerun with /2 off, /1 off and /t off, as a probe only. Then report the heading-persistence Kac picture: the probability a ray keeps its heading per tick, 0.29 as measured, and the telegraph equation's predicted crossover k* = (1 − p)/c. If the rays are a persistent walk, there is a ballistic regime for k > k*. Measure whether it exists.

### R2. A Shapiro-delay and redshift test on the rays (#4)
- **Setup.**
  - One held dim body (b = .004, .008, .016; 1 point and 19 points) at the centre of a wrapped box, L ≥ 48, settled.
  - Use twin-seed runs (as fixes1's frontr2.ts): the same seed with and without a one-tick flash at emitter E.
  - The first tick at which the twin runs differ at receiver P is the arrival time.
  - E and P sit on opposite sides at impact parameters b = 4, 6, 8, 12.
  - The control is the same with the body dark.
- **Read out.** Δt(b) against (1+γ)·r_s·ln(4r_Er_P/b²) with r_s = 2Ḡm̄ (Ḡ from gravity.newton), and γ from a fit. Also the transverse offset of the arrival point, which is the deflection.
- **Redshift.** Two held dim clocks at r = 4 and r = 12 from the body. Count rays arriving from the other per tick over 2000 ticks, against the same with the body dark. Target: Δν/ν = Ḡm̄(1/4 − 1/12).
- **Deliverable.** The sign and size of γ, and whether gravity.metric, deflection and horizon can stand. If γ ≠ 1, give the exact wording for marking them "does not stand".

### R3. A two-body orbit, dim (#5, #11's prerequisite)
- **Setup.** Field first, then rays.
  - Held source b = .02 at the centre, box 6R wrapped, R = 8, 12, 16.
  - Test body b = .001 with no hand mass (dim-bodies.md: no MOVING = 4000), given p for v_c = √(Ḡm̄/R) tangentially.
  - Cases: the hold off (the sent pull only) and the hold on. Reading A as a third case, as a reading only.
- **Read out.**
  - The orbit for 5+ revolutions (or until it falls or escapes);
  - the per-orbit drift of a, e and L_z;
  - ε = ½v² − Ḡm̄/r;
  - the precession per orbit.
- **Pass.** Bound, with ε and L_z drift below 1% an orbit, and precession consistent with 0 at this order.
- **If it fails.** Decompose the failure: retardation lag (compare to the light-retarded direction), drag (fit ∝ v), curl (loop work). Gravity-critique-audit suggests the field points behind the retarded place. Report by how much.

### R4. The vacuum's dielectric function, and the sign of the Coulomb force (#15, #16)
- **Setup.**
  - XOR+XOR on EVEN24, wrapped, L = 48, settled.
  - Hold a weak sinusoidal polarity bias in a thin slab, or as a per-point source term at amplitude .01 and k = 2π/L·{1, 2, 3, 6}.
  - Read the induced polarity profile once steady.
  - Landing readings: merge (as is) and bounce (hyd §12.1's survivor). For bounce, the rays need it implemented in Kernel.ts as a reading. Field.ts has it.
- **Read out.** χ(k) = induced/applied, and ε(k) = 1/(1 − χ(k)) or the screening form. A conductor gives ε(k)·k² → const (k_D²); a dielectric gives ε(0) finite.
- **Also.**
  - An exact per-pass ledger of Σpolarity and Σcharge with two held nuclei and a free electron. Name each rule's Δ.
  - Two held nuclei, alike against opposite, R = 3, 4, 6, 8, 12, rays 8 seeds. Report F_like/F_unlike.
- **Deliverable.** Whether the vacuum is a plasma or a dielectric, and which rule-level correlation (created pairs staying together, or not) decides it. Propose any rule change only as .ray wording.

### R5. Momentum balance and Newton I in the dim limit (#6, #8)
- **Setup.**
  - Field and rays, EVEN24 wrapped L = 24, settled.
  - (a) Two held dim bodies b_A/b_B ∈ {1, 3, 10} at R = 6, 8, 12 with b_B = .001, .004. Read F_A + F_B.
  - (b) A free single body at b = .001, .004, .016, with p set for β = .02, .1, .3. Read dp/dt over 500 ticks.
  - (c) heading.kept rerun with these bodies: Σ(way offsets) + Σp, per pass.
- **Read out.** (F_A + F_B)/|F_A| and (dp/dt)/b against b, and the per-rule Δ table.
- **Pass.** Both → 0 as b → 0, at the rate stated. Anything at O(b) is a law violation. Anything at O(b²) is a bright-body prediction; write it as such.
- **Also.** Split the self-push into the fold push, the lit-way recoil (G.ray /S.1: "pushed back by every send, onto a lit way as well") and the stand coin. Give .ray wording for "recoil only on a dark way" as a candidate, since 322ac933 already sends only onto a dark way.

### R6. Lorentz: a boost test and the causal cone (#7)
- **Setup.**
  - (a) dynamics.wind's drifting vacuum at β_v = .1, .3, .45, with two dim held bodies co-moving with the vacuum (or with the vacuum drifting past held bodies, both checked) at R = 8. Measure the pull, each body's sends per tick and ρ, against the vacuum at rest.
  - (b) fixes1's frontr2.ts twin-seed test, extended: record when each observable a second body can read first differs (its fold push, its arrivals, its sends). Compare with when the lit share first differs.
  - (c) Front speed by direction on 'ways' 48/fine 3 and on EVEN24.
- **Pass.** (a) equal to the noise; (b) every body-readable observable within the R/1 cone; (c) isotropic to 10⁻².
- **Deliverable.** A table. If (b) shows the push at 3 a tick, gravity outruns light. Then propose wording to bound /2's reach (fixes1's "light the point's own ways", ρ .94, was one reading; permute others).

### R7. Bell in the rules' own terms (#2)
- **Analytic first.** Write a short proof in the style of Derivation.ts prose. For two regions A and B whose past cones, at the rules' 3-a-tick reach, meet only before the preparation, and with local coins keyed by point, the joint distribution of any A-observable and B-observable factorises given the shared past. Hence CHSH ≤ 2.
- **Then the escape that fits the theory.** A graph join (nucleus spaces: `r.joined`, cut and rejoin, already in hand-back) between two distant points makes them neighbours. Build two 600-cell nuclei joined by one way, with the rest of the space between them ordinary.
  - Measure whether a disturbance at one reaches the other in 1 tick (a signal).
  - Measure whether correlations of their polarity flips exceed what the ordinary path allows.
  - Report whether joins give signalling (forbidden) or only correlation.
- **Deliverable.** The theorem, plus the join test, plus one paragraph for the article on where the theory stands on Bell. No rule change.

### R8. Prior art and a falsifiable sign for the elements and hydrogen work (#18, #20)
- **Elements.** Map the twin 600-cell's spectrum (elements/derived/*.json) onto the Rumer–Fet labels of SO(4,2)⊗SU(2) (Kibler, arXiv quant-ph/0503039 §3; Fet 2016). Check whether the multiplicities and the order are identical, and whether the "pole sign" corresponds to their splitting of the doublet.
  - Then a rank correlation between the twin's level gaps at the 20 exception sites and the NIST energy differences between the Madelung and the actual configuration (NIST ASD levels, already in the pipeline).
- **Hydrogen.** Measure the effective loss k(r) for an opposite-sign probe near a held nucleus on the rays, at r = 1…20, 8 seeds. Fit k∞ − g/r against k∞ + A·e^{−r/ℓ}/r. The prediction to record: if the rules ever bind, a screened pull puts 2s below 2p (Rogers et al. 1970), against hydrogen's degeneracy. That is a sharp, early discriminator.
- **Deliverable.** A short prior-art note for the elements article (what is new beyond Rumer–Fet, Demkov–Ostrovsky and Barut), the exception correlation, and k(r) with its fit.

---

**Not in the top 8, but cheap.**
- #24: shielding to a bound on Earth's b.
- #22(b): the plates' envelope.
- #13: the table of dimensionless ratios.
- #23: the article honesty list, for the fixer, not the researcher.
