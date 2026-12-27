# Loop 2, critic round 4 (2026-12-26): how to fix each failure, fewest assumptions first

The user wants the loop to work on **fixes**, spin's factor 2 included. N3's steepening past R 6 is under investigation as an error (the user: gravity works in many setups), so nothing below counts it as a failure.

**Order of preference within each area:**
- (1) readings of the existing rules not yet tried;
- (2) field defects;
- (3) wording changes to rules;
- (4) new rules, worded only in constructs that are in G.ray, XOR+XOR.ray or the confirmed list (`r.joined`, `list.drawn(k)`, `a.min(b)`, `x.was`). Anything else is marked "to confirm".

Each fix has a literature analogue, the exact test (rays first, the field to agree), and its cost.

Part 1 is the **single changes that could fix several areas at once**. Part 2 goes area by area and points back to Part 1 where it applies. Part 3 is the researcher's brief.

---

## Part 1. Single changes that cut across areas

### S1. The circle phase: a ray's (place along its line + tick) parity as a conserved Z₂ (a reading; no rule)
- **What is already measured.**
  - With /t off, a ray's phase (its position along its line plus the tick, mod 2) is kept, and two rays on one line meet only if their phases sum to odd. Created pairs never meet themselves (research 2.1, `local.ts`: lit partners 0.8% against ρ ≈ 20%).
  - **On edited spaces /t is off by the user's own answer** ("No trade there"). The 600-cell's great circles are decagons, even cycles. So **on the nucleus every ray carries a conserved phase class**, and two classes of alike rays coexist without ever meeting.
- **What it could fix.**
  - **(a) Spin's factor 2.** Every S³ state could be held once in each phase class, which doubles every level with no input. This is not one of the candidates already tried (way directions, circle orientations, the double cover, link SU(2), polarity, charge, a slot per charge, two copies). It is time parity × place parity, the lattice version of graphene's sublattice pseudospin and of staggered fermions' taste and spin.
  - **(b) Waves and phase.** The period-2 parity is a sign that alternates each tick. A real field ψ = (even-class content) + i·(odd-class content) is how leapfrog schemes turn real diffusion-like updates into unitary Schrödinger evolution. So the parity classes are the natural place for the missing factor i (#3).
  - **(c) Exclusion (Pauli).** "One ray a way", plus a phase class, gives at most two alike rays per way-pair per circle position: one per class.
- **Literature.**
  - Staggered fermions: Kogut & Susskind, PRD 11, 395 (1975); Susskind, PRD 16, 3031 (1977). Spin and taste come from the 2^d sublattice of the hypercube.
  - Graphene's pseudospin from two sublattices, and its Dirac cones: Wallace, Phys. Rev. 71, 622 (1947); Castro Neto et al., RMP 81, 109 (2009).
  - Fermion doubling as the price: Nielsen & Ninomiya, Nucl. Phys. B 185, 20 (1981).
  - Floquet π-pairing in period-2 driven systems, which gives two-fold degeneracies: Else, Bauer & Nayak, PRL 117, 090402 (2016).
  - The leapfrog Schrödinger scheme: Visscher, Computers in Physics 5, 596 (1991).
  - Feynman's checkerboard: Feynman & Hibbs (1965); Gaveau et al., PRL 53, 419 (1984).
- **Tests.**
  - **(i) Spin on the rays.** On the 600-cell nucleus (CUT=off and CUT=one, hand-back A, darkc, 8 seeds), tag every ray by its phase class.
    - Project each class's content onto the S³ families separately (elements/py/nlm.py's basis).
    - **Pass:** every family is held in both classes alike (to the noise), and an electron's step takes from both classes alike. That would be a factor 2 per state.
    - Then the elements counting with 1 × (k+1)² × 2 classes, against NIST's 88/108 with the input 2.
  - **(ii) Dirac points.** R1's twin dispersion at the **zone corner**: seed at k = (π, π, π) − q, and demodulate the signal by (−1)^t (the beat), for q = 2π/L·{1, 2, 4}.
    - A Dirac cone shows up as ω' = ±v|q| with Γ'/ω' → 0 as q → 0. R1 measured near k = 0 only, but saw ω ≈ π at λ 2.7, "lattice": that is this corner.
    - Do it on EVEN24 with /t on, and on the nucleus graph, where /t is off.
  - **(iii) Fringes.** If (ii) finds a cone: a two-slit run whose screen readout is the parity-signed content Σ(−1)^(x+y+z+t)·lit.
  - **The field must follow:** the field would need its shares split by phase class (research 2.1 already worked out the "phase-resolved field"). That is a field defect to fix, not a rule.
- **Cost.**
  - Doublers: staggered fields come in 2^d tastes, so the counting may come out too large (×4 or ×8 rather than ×2).
  - The class only exists where /t is off. In the open vacuum /t mixes phases each pass (round 2: partners 20.0% against ρ). So it would be spin for the nucleus only, and plain-space waves would still need /t's mixing to be absent or weak.
  - The settled vacuum has no global beat (critic r8 #5). The beat lives in the parity bookkeeping, not in the density.

### S2. darkc plus an open universe: polarity as a conserved diffusing scalar, so charge is an emission rate as mass is (readings; no rule)
- **What is measured.**
  - Under darkc polarity is conserved exactly on both levels, with pure diffusion (D ≈ .65) and Γ(0) = 0 (C2).
  - A sealed static charge has no field outside (N2).
  - An emitter in a *closed* box has no steady state (critic r3 H8).
  - So the only consistent Coulomb route is the one the theory already uses for mass: **charge is how often a body sends a sign**.
    - In an open universe (the user: "allocate at the beginning and cut off"), a steady sender's conserved, diffusing polarity solves D∇²φ = −Q δ(x), so φ = Q/(4πD r) **exactly** (Gauss plus diffusion).
    - Its gradient falls as 1/r².
- **What it could fix:** Coulomb's 1/r (#15); a static-looking field from a steady emitter; the shape of the hydrogen well (S8 uses it).
- **Literature.**
  - A steady point source of a conserved diffusing species gives the Laplace Green's function 1/(4πDr): Crank, *The Mathematics of Diffusion* (1975), §3.
  - Electrostatics as the steady state of a conserved current: Jackson, *Classical Electrodynamics*, §1.7.
  - Le Sage-type "emission" pictures of forces, and their thermal-equilibrium problem: Edwards (ed.), *Pushing Gravity* (2002).
- **Tests.**
  - Rays (8 seeds) and field (F64), XOR then XOR+XOR, darkc.
  - An absorbing far shell: a rayless region at r > R_max, as `ends:'vacuum'` does, or the twin-run vacuum end.
  - (a) The polarity profile around one + sender, r = 2…20, against Q/(4πDr) with the measured D. **Pass:** the slope is −1.00 ± .05.
  - (b) Two senders, like against unlike, R = 4…16. The odd part's slope must be −2, its sign EM's, and |odd| ≫ |even| eventually (S9).
  - (c) Under A and under c0, since A flipped the sign in C6(b).
- **Cost.**
  - Charge becomes an emission rate, so a charge "spends" its sign into the vacuum, which a conserved quantity then has to supply. Under darkc the vacuum only diffuses it away, so the universe slowly fills with each sign: with equal + and − senders that is neutral overall.
  - It changes what "nucleus" means for EM: the sealed nucleus is chargeless to the outside. Hand-back (+ in, − out), the user's pick, turns the nucleus into exactly such a sender, of −. That is worth measuring as (d).

### S3. B (creation in proportion to the space a point holds): constant H, and a restoring force on space (approved by the user on condition of verification; the gap is a field defect)
- **What is measured.**
  - impl1: B gives a constant H on the field (.2512) and a/cH = .062 at every age, but the rays run 1.4× higher (.28–.45), plus an int32 overflow at t ≈ 30 (a lowering bug).
  - R1: space is a **neutral zero mode**. Heading piles it up and nothing pushes back. B makes creation rise with the space a point holds, which **is** a pressure on space.
- **What it could fix:**
  - (a) cosmology's deceleration (#12): a constant H is de Sitter, q → −1, and with matter, q₀ between −1 and +½;
  - (b) a sound mode on space (#1, partly), with c_w² = c_s²·(dρ_eq/ds)·(the space carried per heading).
- **Literature.**
  - Constant creation per volume gives exponential expansion: Hoyle, MNRAS 108, 372 (1948); Bondi & Gold, MNRAS 108, 252 (1948). Here what is created is space, not matter, so it plays Λ's part.
  - Λ's measured share is Ω_Λ = 0.685 (Planck 2018).
  - Sound from a pressure on a conserved density: lattice gases (Frisch, Hasslacher & Pomeau 1986).
- **Tests.**
  - First the field defect: find the correlation between "a point holds more space" and "its ways are dark" that the field's B misses (the 1.4×). Measure it on the rays as Dynamics.ts does for ρ. Fix the int32 overflow (64-bit counts).
  - Then, with rays = field:
    - (a) H(t) over 10³ ticks, and with matter at three densities, q(t);
    - (b) R1's dispersion on the space channel: does ω ≠ 0 appear?
- **Cost.** H constant at every age makes a₀/cH constant (good for #11's ratio). It changes every vacuum number (ρ∞ unchanged per explore1, but the growth changes), so every theorem has to be re-derived.

### S4. The automaton reading (WAS) with creation lighting its own ways: a cone of 1 (the user's 12-21 answer; readings only)
- **What is measured.** WAS (creation reads the tick's start) gives a steady vacuum and a cone of ~1.5 a tick on both levels, but the field sits 10% under the rays (.176 against .195) (N4(b)).
  - The remaining 0.5 is /2's "a step on" (it lights the neighbour's onward way).
  - fixes1's "light the point's own ways" gave ρ = .94 *without* WAS, so it was never tried *with* WAS.
- **What it could fix:**
  - (a) the news speed (#7: the cone → 1, exactly the ray's);
  - (b) order-freedom (the user's "order shouldnt matter");
  - (c) part of the preferred-frame problem, since a cone of 1 is necessary, though not sufficient, for Lorentz.
- **Literature.**
  - Lieb–Robinson, CMP 28, 251 (1972): the cone is the rule's reach.
  - Synchronous cellular automata update from the previous state only: von Neumann, *Theory of Self-Reproducing Automata* (1966); Toffoli & Margolus, *Cellular Automata Machines* (1987).
- **Tests.** Permute {WAS} × {step-on (as now), own ways}. For each:
  - ρ settled, rays and field;
  - the mean cone (C3's field twin);
  - dynamics.attractor from three starts.
  - Then the WAS field defect: measure the missing correlation, which is (lit at the tick's start, the neighbour's onward way) against independence.
- **Cost.** "Own ways" changes what creation lights, so it is a wording change to /2's comment ("lights the rays a step on" → "lights its own dark ways"). A 10% field gap must be closed first.

### S5. The local vacuum as the frame: gravity as the vacuum's drift (the "river" picture; a reading of the clock)
- **The idea.**
  - The rules already have a vacuum frame (dynamics.wind) and a held clock read as "moving against the fall at β, β² = 2Φ" (gravity.metric).
  - In the river model of Schwarzschild, space flows past a held observer at v = √(2GM/r), and everything (redshift, Shapiro delay, bending, the horizon) follows from clocks and light moving relative to the local flow. That is Gullstrand–Painlevé.
  - The theory's clock rule reads the body's p against the *lattice*. Read it against the **local vacuum's drift** instead (the user, 12-03: "the increased velocity makes one interact with more rays from the outside"). Then a held clock in a drifting vacuum runs at √(1 − v²) = √A. If the vacuum's net heading round a body is v(r) = √(2Ḡm̄/r), the GR metric follows on the rays.
- **What it could fix:** the redshift, the Shapiro delay, the bending and the horizon (#4), and it turns the rest-frame bug (#7) into the local free-fall frame.
- **Literature.**
  - Painlevé, C. R. Acad. Sci. 173, 677 (1921); Gullstrand, Ark. Mat. Astron. Fys. 16, 1 (1922).
  - Hamilton & Lisle, "The river model of black holes", Am. J. Phys. 76, 519 (2008).
  - Unruh, PRL 46, 1351 (1981); Visser, CQG 15, 1767 (1998); Barceló, Liberati & Visser, Living Rev. Relativ. 14, 3 (2011).
- **Tests.**
  - (a) **Cheap and decisive:** the settled vacuum's net heading (mean drift) v(r) round a held dim body, r = 2…16, rays and field. River needs |v| ∝ r^(−1/2) with v² = 2Ḡm̄/r.
    - The outflow's flux falls as 1/r², which gives a drift ∝ r⁻². If that is what is seen, S5 fails here, and the reason is plain.
    - The space-flow (Δ density of points) is the other candidate carrier: measure both.
  - (b) If (a) passes: a held dim clock's sends, read against the local drift, and the first-arrival delay past the body.
- **Cost.** It needs a flow ∝ r^(−1/2), which is not divergence-free. Space must be made or unmade along the way, which the rules do (/1, /2). It is a bet on that.

### S6. "Hands back what it holds", with charge: charge stored at the fold and handed back by creation (a reading of an answered rule)
- **The idea.** /1 leaves "a single neutral spatial point", and /2 "hands back what it holds" (the user, 12-08: "yes good always hands back"). Read "what it holds" as including the **net charge** of the pair that folded there, when their charges didn't cancel. The next creation at that point puts that charge back on the rays it lights.
- **What it could fix:** charge conservation (#16) **without** Q4's bounce branch. /M.1's deletion becomes storage.
- **Literature.** Local conservation by storing a species on a site: reactive lattice gases with conserved species (Boon, Dab, Kapral & Lawniczak, Phys. Rep. 273, 55, 1996). Continuity ∂ρ + ∇·J = 0.
- **Test.** The per-pass Σ charge ledger, rays (XOR+XOR, darkc, two senders, box 12): must be 0 exactly. Then the vacuum's ρ and em.* unchanged within noise. Field: a per-point held-charge share.
- **Cost.**
  - Points carry a charge state. That contradicts XOR+XOR's header ("What the vacuum makes has no charge"), so it is a wording change of that comment.
  - If /2's lit rays carry the stored charge, a vacuum creation is no longer neutral wherever a charged pair folded.

### S7. A moving body trades places (a reading already found to coast; not on the current vacuum)
- **What is known.** 2026-12-20 (memory moving-body-as-the-rules, on the heading-keeping vacuum then): a body that sends nothing on a step and trades places with the point ahead (`Vertex.swap`, existing) made a dim body coast, with its self-push going to nought with brightness at 48 and 84 ways, though not at 24.
- **What it could fix:**
  - N1's step kick: the body's cloud is traded with it, not left behind;
  - coasting;
  - the dim orbit (#5).
- **Literature.** The polaron moves with its cloud, renormalising the mass, and has no drag below a threshold: Landau & Pekar (1948); Fröhlich, Adv. Phys. 3, 325 (1954).
- **Test.**
  - On the current G (with A), 48 ways fine 2 and EVEN24: the kick at a step (N1(b)'s Δv) and coasting dp/m, with and without the trade;
  - then the dim orbit (C1(c)'s set-up).
  - Field: the trade is a permutation, so it follows exactly.
- **Cost.** "/S.v … steps by trading places with the point ahead" is wording for /S.v's undefined `x.move` (Q6). It interacts with contact (322ac933).

### S8. The Feynman–Kac reading of hydrogen: a well is net creation of the electron's sign rising near the nucleus (a reading; measure it)
- **The idea.**
  - The rules' cloud obeys imaginary-time Schrödinger (hyd §1). In diffusion Monte Carlo the potential **is** the walkers' birth − death rate: V(r) = −(birth − death)(r).
  - hyd measured only the loss of a sending (a sink). The fix is to measure **both** creation and loss of − rays near a + emitter. Under S2's darkc and open universe the + cloud is 1/r. /M.2 lights opposite pairs on dark points, and alike rays bounce. So whether − rays have net growth ∝ 1/r near + is a measurable property of the existing rules.
- **What it could fix:** hydrogen's well (#18). With a 1/r net growth, the decaying shapes are hydrogen's, the sizes go as n², and the 1/n² rates follow (hyd §7's "the one missing term").
- **Literature.**
  - Feynman–Kac: Kac, Trans. AMS 65, 1 (1949).
  - Diffusion Monte Carlo: Anderson, J. Chem. Phys. 63, 1499 (1975).
  - Branching random walks as Schrödinger: Foulkes, Mitas, Needs & Rajagopal, RMP 73, 33 (2001).
- **Test.** Rays (16 seeds) and field, XOR, darkc, an open shell. A steady + sender of b .1; − probes seeded at r = 2…16.
  - Measure per tick, per − ray: births (− lit by /M.2 within 1 step) and deaths (− annihilated).
  - Fit (births − deaths)(r) = c₀ + g/r.
  - **Pass:** g > 0 over ≥ 10 steps. Then hyd §7's well, run with the measured g.
- **Cost.** None if it passes. If g < 0 (the sink again), hydrogen needs a new rule: a gain for the electron's sign near the nucleus.

### S9. Hierarchy from dimness or from ways (an observation to test, no change)
- If EM is an emission-rate force (S2), it goes as (b q)², and gravity goes as b²·Ḡ. Their ratio is ~1/Ḡ ≈ 2×10³, not 10³⁶.
- Two measurable routes to a large ratio:
  - (a) **Ḡ against ways.** Ḡ moved 2.4× between fine 2 and 3 (fixes3). If Ḡ ∝ DEG^(−p) while the polarity coupling doesn't fall, the ratio diverges as DEG grows (the user: "DEG is dynamic … only for the scale").
  - (b) **Charge as content and gravity as brightness.** If an elementary charge's field is set by an O(1) rate (e.g. hand-back's − outflow per surface way, which is fixed by the vacuum's creation and not by b), while gravity goes as b (dim, b_E ≲ 8×10⁻¹⁴), the ratio goes as 1/b².
- **Literature.** Sakharov induced gravity, G ∝ 1/(N Λ²), weak because of many species: Sakharov, Sov. Phys. Dokl. 12, 1040 (1968); Visser, Mod. Phys. Lett. A 17, 977 (2002). Dirac's large numbers (1937).
- **Test.**
  - (a) Ḡ and the odd force at DEG = 24, 48 and 96 ('ways' fine 2–4, the NOTAP field).
  - (b) Hand-back's − outflow per surface way of the 600-cell, against b. It should be independent of b.

---

## Part 2. Area by area (Part 1's items referenced by S#)

### Propagation and waves (#1, #14, #17)
1. **Reading:** S1(ii), Dirac points at the zone corner with the beat demodulated. It was never measured, it is cheap, and it is the only candidate for a real-frequency mode in the rules as written.
2. **Reading plus the approved B:** S3(b), a pressure on space giving sound on the space channel.
3. **Field defect:** research 2.1's phase-resolved field, needed for any S1 test.
4. **New rule** (Q1(b)): "a point that holds more space lights more of its dark lines". It is close to B, and should be tried only if S3 fails.
- **Literature:** Kogut–Susskind; Kac telegraph; FHP.
- **Cost:** none of these gives a *transverse* mode at c directly. Transverse light needs a two-component field (S1's classes) and shear rigidity, which the vacuum lacks (ν ≈ .14, C6(a)).

### Lorentz: the rest frame and the news speed (#7)
1. **Reading:** S4, WAS with own ways, for a cone of 1.
2. **Reading:** S5, the local vacuum as the frame. It makes the rest frame physical (free fall), as in the river model.
3. **Reading:** S1, emergent Lorentz invariance near Dirac points. It is isotropic only if the lattice is symmetric enough; on EVEN24 the two light speeds 1/√2 must average out.
4. **Field defect:** the WAS field's 10%.
- **Literature:** Volovik, *The Universe in a Helium Droplet* (2003), emergent Lorentz at Fermi points; Collins et al., PRL 93, 191301 (2004), why it needs protection.
- **Cost:** the frame bound (Δc/c < 10⁻¹⁷) applies to whatever mode is light. A diffusive vacuum can't be tested against it until that mode exists.

### Orbits and dim-body momentum (#5, #6, #8, #10)
1. **Reading:** S7, trade places (coasted before, at 48 ways).
2. **Wording:** Q6, momentum as a share of the body (the field already holds fractions), with real momentum at the lowering. This is not a rule.
3. **Reading:** the momentum ledger under A still breaks at /1 (0.71 a pass) and /S.1 (3.61). Q5 ("recoil only where it sends") closes /S.1's part. Measure what is left of /1's after S7.
4. **The extended-body deficit under A** (16–21%, N6). A reading where a body's own rays include those its inner points send and that leave through its surface: count "own" by the body, not by point. impl1 (b) pointed at 1 − (1 − sent)^depth.
   - **Test:** fall of N = 1/19/81 under "own = sent by any of its points".
- **Literature:** polaron self-trapping; Abraham–Lorentz self-force (a uniformly moving source feels none in a wave theory); Couder walkers, where self-propulsion by one's own wave field (Protière, Boudaoud & Couder, J. Fluid Mech. 554, 85, 2006) is exactly the rules' β*.
- **Cost.** S7 and Q6 are /S.v wording. The walker analogy says the self-push also *makes* quantised orbits (Fort et al., PNAS 107, 17515, 2010). Removing it for Newton might remove a route to hydrogen-like orbits: worth stating to the user.

### GR: the redshift, delay and bending (#4)
1. **Reading:** S5, the river. A held clock reads its motion against the local vacuum drift.
2. **Reading:** a delay at folds, from the user's own refraction story (G/c: "refracts on a previously annihilated point"). A ray standing a tick per fold it lands on gives n = 1 + n_f/DEG₀ (metric-from-rules). It needs a fold record ∝ 1/r, and that record is screened, so it is weak unless S3 makes space unscreened.
3. **Honesty:** Q9, mark the three theorems.
- **Literature:** Gullstrand–Painlevé; Eddington's optical index n = 1 + 2GM/(rc²) (Eddington, *Space, Time and Gravitation*, 1920); Cassini γ.
- **Cost.** S5 lives or dies on the drift's r^(−1/2) law, which is one measurement.

### Coulomb: the sign, the screening and the hierarchy (#13, #15)
1. **Reading:** S2, darkc + an open universe + emission-rate charge, for 1/r exactly.
2. **Reading:** the sign: measure S2(b) under c0 and A. A flipped the sign (C6(b)). If S2 gives EM's sign under c0 only, that is one more reason A can't be the default as it stands.
3. **Reading:** S9, the hierarchy from ways or from dimness.
4. **Charge's own force.** C6(b) showed a *held* body feels no charge force (r3 H12). Test charge on a **free charged cloud**: the drift of a cloud of charged rays in another's steered field.
- **Literature:** Crank (diffusion Green's function); Sakharov; Jackson.

### Charge conservation (#16)
1. **Reading:** S6, the fold holds the charge, and creation hands it back.
2. **New rule** (Q4): opposite polarities whose charges don't cancel turn back.
3. The landing under darkc already keeps polarity. Check that darkc keeps **charge** at landings too (one line of the ledger).

### Cosmology's deceleration (#12)
1. **Approved on condition:** S3 (B), after its field defect is fixed.
2. **Reading:** H measured on the space a body sees rather than per point: a0.measured's 1/t fade comes from reading growth as a share of the space there (critic r5 #1). Under B the share is constant.
- **Test** is S3(a). The numbers to compare: H₀t₀ ≈ 0.95 and q₀ ≈ −0.53 with matter; q → −1 empty.

### Bell, phase and interference (#2, #3)
1. **Reading:** S1, the phase classes as the factor i. It gives interference if S1(ii) finds a cone. It does **not** give Bell: the parity is local.
2. ~~Bell has no fix by reading or field.~~ **Withdrawn (user, 2026-12-26, "Bell and FTL with non-trivial space").** Bell's bound is for locality in the Euclidean sense. Here, local means local on the space's own connections, and joins may connect far points. So Bell is an open **test**: do joins made with a pair (like the two-mouth nucleus, which already shares one level across both mouths) give CHSH > 2 while staying no-signalling?
   - **The hard part is no-signalling, not CHSH > 2.** A join that carries rays is a direct channel, so the test must check that each wing's marginals don't depend on the other wing's setting.
   - **Literature.**
     - Non-local links on a graph: Markopoulou & Smolin, Class. Quant. Grav. 24, 3813 (2007), gr-qc/0702044.
     - Entanglement as a wormhole: Maldacena & Susskind, Fortschr. Phys. 61, 781 (2013), arXiv:1306.0533.
     - Wormholes in space: Misner & Wheeler, Ann. Phys. 2, 525 (1957).
   - **The constraint.** Such links in ordinary space must be rare enough not to spoil local physics; the bound comes from observed locality and Lorentz invariance (Prescod-Weinstein & Smolin, PRD 80, 063505, 2009, arXiv:0903.5303). That paper itself is about dark energy from such links.
- **Literature:** Wharton & Argaman, RMP 92, 021002 (2020) (all-at-once and retrocausal escapes); 't Hooft (2016).

### Hydrogen's energies: a well, not a sink (#18)
1. **Reading:** S8, the Feynman–Kac net-creation measurement. It is the one test that could turn the sink into a well with no change.
2. **Reading:** S2's 1/r cloud as the potential's shape.
3. **The nucleus's ladder field gate:** carry hyd §23.1's measured circle correlation in the field's /c. This is a field defect. S1's phase classes are probably what that correlation is: "whole circles stay lit together" is a conserved phase class on even cycles with /t off.
- **Test:** split hyd's PAIRLOG counts by phase class.
- **Literature:** Kac; Anderson DMC; Rogers et al. 1970 for the Yukawa sign test.

### Spin's factor 2
1. **Reading:** S1(i), the phase class on the nucleus's even circles. It is new, cheap, and could double every level from the dynamics.
2. **Reading:** Floquet π-pairing. Measure the nucleus's mode spectrum from the two-tick against the one-tick autocorrelation: every family should appear as a ±λ pair (the elements agent's `relax` reads one tick only).
3. If neither works, the 2 stays an input (the user's round six), and the loop says so.
- **Cost (S1):** doubling may overshoot (staggered tastes): check that it gives ×2 and not ×4.

---

## Part 3. The researcher's brief, round 5

Readings, field fixes and measurements only. Rays first, the field to agree, the dim limit, 8+ seeds, F64, worktree only, nothing committed.

### F1. The phase class: spin and Dirac points (S1)
- **(i) Spin, on the nucleus.** 600-cell, /t off, CUT=off then CUT=one, hand-back A, darkc, 8 seeds.
  - Tag each ray by (its position along its great circle + t) mod 2.
  - Per class: the content on each S³ family (nlm basis), at t 40/80/120 and under 0, 1 and 2 electrons.
  - **Pass:** both classes hold every family alike, and electrons take from both alike.
  - Then:
    - the counting with the class as the 2, against NIST (elements/py/counting.py);
    - hyd's PAIRLOG split by class (is "whole circles stay lit together" the class?);
    - the two-tick against the one-tick spectrum, for ±λ pairing.
- **(ii) Zone-corner dispersion.** EVEN24, box 64×8×8 and 32³. Seed δ ∝ cos((π − q)x) for the heading, the lit share and the polarity, and read the signal × (−1)^t for q = 2π/64·{1, 2, 4, 8}.
  - Fit ω'(q) and Γ'(q). Rays (8 seeds) and field.
  - Repeat on 'ways' 48 fine 2 with NOTAP.
  - **Pass:** ω' ∝ q with Γ'/ω' falling as q → 0.

### F2. Charge as a rate, Coulomb from diffusion, and the well (S2, S8, S9(b))
- XOR (then XOR+XOR), darkc, with an absorbing far shell (rayless beyond R_max).
- **(a)** One steady + sender (b .1, .03, .01): the polarity profile against Q/(4πDr), r 2…20.
- **(b)** Two senders, like against unlike, R 4/6/8/12/16, c0 and A: the odd part's slope, sign and size against the even part.
- **(c)** Births and deaths of − rays against r round the + sender: fit c₀ + g/r.
- **(d)** Hand-back's − outflow from the 600-cell per surface way, against b of nothing (it has no b), as the "content charge" of S9(b). Its profile outside should be 1/r if (a) is.

### F3. B with its field defect fixed: H(t) and sound on space (S3)
- **(a)** Fix the int32 overflow (64-bit counts).
- **(b)** Measure the rays' correlation between held space and darkness that the field's B lacks (the 1.4×), and put it in the field as a measured correlation.
- **(c)** Then H(t) to 10³ ticks, empty and with matter at three densities: q(t), H·t.
- **(d)** R1's dispersion on the space channel under B.

### F4. The automaton with own ways: a cone of 1 (S4)
- {WAS} × {step-on, own ways}: ρ, rays and field; the cone (C3's twin, field and rays); attractor from .02/.198/.6.
- Then the missing correlation behind WAS's 10% field gap: (lit at the tick's start) × (neighbour's onward way), against independence.

### F5. The vacuum's drift round a body (S5), and a body that trades places (S7)
- **(a)** The settled vacuum's mean heading drift v(r) and the point-density excess round a held dim body (b .004, .016), r 2…16, rays (16 seeds) and field. Fit power laws. River needs v ∝ r^(−1/2).
- **(b)** S7: on the current G with A, at 48 ways fine 2 (NOTAP) and EVEN24, a body that steps by `Vertex.swap` with the point ahead and sends nothing on that step. Read N1(b)'s step kick, coasting dp/m, then C1(c)'s dim orbit.

### F6. Charge stored at the fold (S6), and own rays by body (Part 2, orbits 4)
- **(a)** S6 as a worktree reading: the Σ charge ledger per pass (must be 0), the vacuum's ρ, and em.steer/em.cloud unchanged within noise.
- **(b)** A with "own = sent by any of the body's points": the fall of N = 1/19/81 at R 8 and 10 (N6(b)'s set-up). Pass: within 3%.

**Report each as pass or fail with the number. Where something passes, give the user-facing wording** (a reading's comment line in the .ray, or the /S.v wording for x.move) for the decision list.

---

## Part 4. What goes to the user if these pass (additions to critic-round3's list)
- **S1:** "a ray on a closed circle keeps the parity of its place and tick; two alike rays of opposite parity share a circle". This is a reading, no wording change, if it already holds with /t off. If it passes, it is the factor 2 from the rules.
- **S6:** XOR+XOR's header comment "What the vacuum makes has no charge" becomes "a point that folded a charged pair holds its charge, and creation hands it back".
- **S7:** /S.v: "a body goes a step by trading places with the point ahead; on that step it sends nothing ahead" (for x.move).
- **S4:** /2's comment: "lights its own dark ways, as the tick began".
- **S2:** no wording; the article states "charge is how often a body sends a sign, as mass is how often it sends".
