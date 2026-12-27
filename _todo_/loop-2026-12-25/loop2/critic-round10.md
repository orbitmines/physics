# Critic round 10: light falls the wrong way, and why it must in G

Date: 2026-12-27. Inputs:
- research §10.37–10.42 (b61688eb, 61cdba03);
- hyd §39–40 (ea6bfee8, 0946848c);
- critic rounds 7–9.

No code was run. "Checked" means looked up online this round; "from memory" means not.

## 0. What round 9's tests settled

| test | verdict | what it removes |
|---|---|---|
| V1 vortex ring | dies in ~7 ticks at every size; ν = .15, Re ≈ 7 capped by shares ≤ 1 | bodies made of the vacuum's own heading (Kelvin's route) |
| V3 bound rays | 0 of 1680 survive; charge steering breaks Σheading | ray-made bodies under the present turning rules |
| V5a refill | the velocity force is whatever the refill puts behind it | the closed space has no velocity physics of its own |
| V5b | signalling at 3.1σ | the two-mouth nucleus as a Bell pair; it is a channel |
| B4 field | I₂ +13%, I₃ ≈ I₂²/P | interference; G's slits are a weakly nonlinear classical medium |
| V4 | equipartition as written; ω^0.8 under own-ways | (gives decision D2 its baseline, §3) |
| V2 / V2b | away from a G source; toward an XOR+XOR closed space (twin pending) | (the subject of this round) |

## 1. Why light can't fall toward an ordinary source in G (a structural argument)

**Claim.** In G, attraction toward a source exists only for **emitters**. Any test object that exchanges heading conservatively, and sends nothing, is pushed away.

**Argument.**
1. A G source's mass is its emission, and its net heading flux through every shell is outward (hyd §29.1: constant outward heading flux; the dim-mass audit).
2. A test object that only exchanges heading with the rays it meets, keeping the total, gains on average the heading of what it meets. Near a source the local heading is outward. So its mean force is outward: radiation pressure. This is the Le Sage-without-absorption case: an elastic medium gives no shadow pull, only its net flux.
3. The label body's attraction is something else. It is "the recoil that blocked sends don't give" (decision 5, research): the body's own sends toward the source land on lit ways more often, so it is pushed away from the source less. That needs the body to send. With mass ∝ b and pull ∝ b, it is universal among emitters (the dim-limit WEP).
4. Light sends nothing, and neither do a closed space under G, a vortex or a packet of heading. So each is pushed away.
   - V2 (beam: away);
   - E2 under G (the closed space pushes a held body, hyd §37.2);
   - B2 (the 24-cell and 600-cell disagree, both through the proxy of heading leaving their joins).

   These are three faces of one fact.

**Consequence.** **The equivalence principle between matter and light fails in G by construction.** Matter falls because it emits; light doesn't fall because it doesn't. No measurement refinement can rescue light bending under G as written. It needs a decision (§3).

**The exception points the way.** Under XOR+XOR an intact closed space attracts a held body (polarity-blind, from hand-back, ~R⁻³) and turns a beam toward itself. Hand-back takes rays from the surroundings and puts them back on closed ways. That is a sink of the surroundings' rays: a net inflow. A net inflow gives a pull for conserving test objects. That is the river model of GR.

## 2. Literature: how media bend light, and what G would need

### 2.1 Gordon's optical metric and analogue gravity
- A medium with index n moving at u acts on light as the metric g = η + (1 − 1/n²) u⊗u (Gordon 1923, from memory). Light bends toward higher n (slower phase speed) and is dragged along the flow (Fresnel drag).
- Sound in a moving fluid sees the acoustic metric, set by c_s(x) and the flow v(x), and follows its null geodesics. Every excitation of that sound obeys the same metric, so the analogue has an equivalence principle for free.
- (Barceló, Liberati & Visser, "Analogue Gravity", Living Rev. Relativ. 8 (2005), rev. 14 (2011) 3, arXiv:gr-qc/0505065, checked.)

**What G's "light" is.** A single ray meets an opposite ray across its edge with chance ~ρ ≈ .2 a tick, so it survives ~5 steps (§10.18 and §10.36). A beam reaching 20 planes per e-fold, and a field beam whose heading creeps at .23–.4 c, are **relays: heading handed on through the medium**. In §10.34's terms that is the heading sound (c_s ≈ .93 under own-ways) plus diffusion.

So in G, **light bending is the acoustic metric's bending of heading sound**, and Gordon/BLV apply directly:
- **away from a source** means either c_s is higher near the source (lower "index"), or the medium flows outward there and carries the sound out.
- G's source by definition has an outward heading flow, so the second is guaranteed and points away.

### 2.2 The river model (Hamilton & Lisle)
- Schwarzschild spacetime can be pictured as flat space flowing *inward* at the Newtonian escape speed, v = −√(2GM/r), with light and matter moving through the flow at their local speeds. The flow reaches c at the horizon. (Hamilton & Lisle, "The river model of black holes", Am. J. Phys. 76, 519 (2008), arXiv:gr-qc/0411060, checked.)
- In that picture the *same inflow* bends light (by the factor 2 once the flow's spatial part is counted) and accelerates matter.
- G has the opposite river: a source's sends flow outward. The article's GR section records that "the river" (a flow reading) was tried and not useful. That attempt was before the audit, and as a heading flow it would have had this outward sign.
- **The one inward flow in the user's own picture is "the rayless vacuum expanding into the boundary"** (memory rotation-curves-from-dark-vacuum: the user's route to the a₀ root). That is a flow of *room*, not of heading, toward mass. Whether G as written already has a net inward room flux round a source, and whether its speed goes as r^(−1/2), is a measurement with no new rule (L3 below).
- If it does, the river and the rotation-curve picture would be one mechanism. That is speculation until L3.

### 2.3 Wolfram/Gorard geometric gravity
- Matter is the flux of updates. Einstein's equations come from the space's connections being rewritten at a rate set by update density (Gorard, Complex Systems 29(2) 2020, arXiv:2004.14810, checked last round).
- Then everything follows the rewritten graph's straight lines, light and matter alike, with no force and no emitter condition. That is the cleanest escape from §1. It is decision D1.
- Its prerequisite is measurable now: the **update-density profile** round a source, i.e. events per point per tick (folds, creations, trades) as a function of r. For Newton it must be a 1/r excess with an amplitude ∝ the source's mass (test D1-pre).

### 2.4 Energy ∝ frequency in lattice models
There are three known routes:
1. **Quantisation.** Each mode holds an integer number of quanta of ħω. The ground state's ½ħω per mode gives ρ ∝ ω³, the only Lorentz-invariant spectrum (Boyer derives it from that invariance alone; checked in round 7). That is "the same number of packets in every mode, each packet worth its frequency": **equal occupation, not equal energy.**
2. **A Lorentz-invariant random field** imposed classically (stochastic electrodynamics). It is not derivable from a lattice gas's own dynamics.
3. **A driven cascade.** In a non-equilibrium steady state the spectrum is set by where energy is injected and removed: the Kolmogorov–Zakharov spectra of wave turbulence are power laws fixed by the fluxes, not by equipartition (Zakharov, L'vov & Falkovich, "Kolmogorov Spectra of Turbulence I", Springer 1992, from memory). T2 showed G's vacuum is driven, so a power law other than equipartition is allowed in principle. Own-ways' ω^0.8 is such a law.

**The occupation reading of V4.** Take P(k)/ω_k as "packets per mode":
- as written, it falls as ω⁻¹ (energy equipartition, the classical gas);
- under own-ways, as ω^(−0.2), close to **equal packets per mode**, which is the user's picture and route 1's structure.

So "energy as frequency" applied to the vacuum has a concrete target: occupation flat across the sound band, with no lattice turnover past λ 4. Own-ways is 80% of the way there.

## 3. The four user decisions, ranked by what each would unlock

Each comes with the most decisive scratch test that can be run *before* the user decides.

### D1 (rank 1): connections that respond to update density (geometric gravity) ⚑
- **What it unlocks:** light, closed spaces and any conserving object fall alike, so the equivalence principle holds by construction. Gravity stops depending on the non-conserving emitter recoil, so the label body's frenetic push could go with it. A closed space would fall because the space under it is rewritten (no join rule needed). The light-bending factor 2 is reachable, since space and time both respond.
- **Decisive pre-test, D1-pre (no new rule):** the update-density field round a held dim source (b .01–.05) and round an intact closed space, on the field and the rays:
  - events per point per tick, split by /1, /2, /t and /S.1, through shells r 4–20, in a box ≥ 52, at the plateau;
  - against the no-source twin.
- **Pass:** a 1/r excess (or deficit) with an amplitude ∝ b. Then some wording of D1 can give Newton. Report the sign: more events near mass would mean slower clocks if a clock is internal update.
- **Fail:** short range (e.g. the ~5-step held zone). Then no wording sourced by update density reaches Newton's range, and D1 needs a different source.

### D2 (rank 2): energy as frequency for the vacuum (occupation flat across modes) ⚑
- **What it unlocks:** a frame-blind vacuum, with Einstein–Hopf and Poynting–Robertson drag zero. Absorbers (Le Sage-type, so the label body) then feel no velocity force from the spectrum. Combined with any conserving coupling, coasting.
  - It doesn't fix §1 (light still doesn't fall without D1).
- **Decisive pre-test, D2-pre (scratch, a dose–response):**
  - Use the two existing creation readings (spectral slope −0.06 as written, +0.5 own-ways), plus one or two scratch creation variants that tilt the spectrum further (e.g. own-ways plus a lattice-turnover correction). Measure the label body's self-push at β .1 and the dim Newton pull, against the per-mode slope.
  - Already known: the push falls to 53–70% from as written to own-ways.
  - **Pass:** the push extrapolates to ~0 at slope 1 (occupation flat) while Newton holds. Then D2 is the vacuum-side fix, and its wording is "creation fills modes by count".
  - **Fail:** the push is not ordered by the slope. Then it is coupling only (frenetic), and D2 buys nothing for motion.

### D3 (rank 3): a recoil wording for steering ⚑
- **What it unlocks:** momentum conservation for charge forces (Newton's third law in EM). Without it, any bound charged pattern self-propels (§10.40), and the Coulomb like/unlike test mixes in a non-conserving term.
  - V3 found no survivors with or without heading kept, so D3 does not by itself give bodies.
- **Decisive pre-test, D3-pre (scratch):**
  - Give the steering ray's hop change, reversed, to the steering polarity ray that decided the turn: the nearest one on the side turned toward, which keeps it local.
  - Rerun V3's Σheading audit (it must close exactly), §10.25's like/unlike odd part at R 10 and 14, and V3's survival.
  - **Pass:** Σheading exact with Coulomb's sign intact. **Fail:** the recoil cancels the steering's net effect (as recoil variants did for gravity, decision 5).

### D4 (rank 4): adopting `pulled` ⚑
- **What it unlocks:** a held − atmosphere round a nucleus (classical Boltzmann, right sign). No levels.
- **Precondition:** D3, otherwise it breaks heading.
- **Decisive pre-test, D4-pre:** `pulled` + D3-pre's recoil. Does the atmosphere survive, and does its ℓ scale with the nucleus's charge? If the recoil kills the atmosphere, D4 is moot.

**Order of asking:** D1-pre and D2-pre first. They need no new rule, and their outcomes decide whether D1 or D2 is even worth wording. D3 and D4 matter only once something is bound.

## 4. The light test proposed: single light trains on the rays, at c, past a dim source (L1–L3)

**V2's caveats, which this test must remove:**
- **(i) Bend or thinning.** V2 read the centroid of the heading that crossed a plane. If the near side of the beam is thinned more (V2 saw ~1/b² fewer arrivals), the centroid moves away with no ray turning.
  - Rough size: with a beam half-width σ ≈ 2–3 and a transmission gradient ∂lnT/∂y ≈ 2·(4.3e-4)/6, the shift σ²·∂lnT/∂y ≈ 0.6–1.3e-3.
  - That is a third of the observed −.0038 at b 6. So thinning may be a large part of V2's sign.
- **(ii) Not at c.** On the field the beam's heading creeps; only rays move at c.

### L1. Tagged trains on the rays (no new rule; tags are passive markers)
- **Setup:**
  - G on the rays, EVEN24 and ways-48, open box ≥ 64 × 48 × 48, settled 60 ticks.
  - A held dim source (b .05; also b .2 and .5, bright, labelled as a black-hole-side check per spec/dim-bodies.md) on a grid point at the origin.
  - Launch a train: the +x way of one point at (x₀, ±b_imp, 0) lit every tick, with x₀ = −8 (survival over ~16 steps is the limit: ~e^(−16ρ) unless the train's own density protects it; measure first, as below).
  - Mirror trains at +b_imp and −b_imp run in the same box at the same time, so the box's own asymmetry cancels in their difference. Use z as the floor.
- **Tags (measurement only, coins untouched):**
  - each ray lit by the train carries a tag that follows it through /c;
  - at /1 the tag dies (record where);
  - at /t two readings are permuted: (a) the tag dies; (b) it passes to the outgoing ray whose hop is nearest its own.
- **Read, per b_imp = 3, 4, 6, 8:**
  1. **Survival** to the read plane x = +8, near side against far side. That is the extinction gradient, the term that fakes a bend.
  2. **The deflection of survivors that never traded (reading a).** It must be exactly 0, since rays go straight. This is a control on the harness.
  3. **The deflection of traded survivors (reading b):** the mean y-component of the exit hop, toward (+) or away, in the mirror difference. That is the only true turning on the rays.
  4. **Arrival time** at the plane, with and without the source. A delay means the region is "slow", i.e. attractive in Gordon's sense; an advance means "fast", i.e. repulsive.
- **Expected size (rough; mass units to verify):**
  - With natural mass (24·b a point), the dim pull at R 6 from b .1 is ≈ 1.75e-5 / 2.4 ≈ 7e-6 a tick (§10.30's force). That gives GM ≈ 1.3e-4 for b .05 and a GR deflection 4GM/b_imp ≈ 9e-5 at b 6.
  - V2's −.0038 over ~15 steps is ~2.5e-4: the same order as GR's size, with the opposite sign. So the V2 effect is not negligible next to gravity. It may be gravity's anti-lensing or the thinning artefact, and L1 tells which.
- **Statistics:**
  - Per tag, a trade changes the hop by O(1). If a tag trades ~1–3 times over 16 steps, the per-tag σ ≈ 1. Resolving 1e-4 at 2σ then needs ~4e8 tags, which is not feasible on the rays.
  - So L1 cannot measure GR-sized turning. It **can** measure:
    - the extinction gradient (item 1), which needs only ~1e4–1e5 tags;
    - whether the turning of traded rays has a sign at all at b 3–4, where it is largest (item 3);
    - the arrival-time sign (item 4).
  - Say so up front.

### L2. Shapiro timing of a heading pulse (no new rule; field, then rays)
- **Why:** a deflection needs transverse resolution, but a delay is a scalar integrated along the path, and it is first order in the potential.
- **Setup:** a short heading pulse (B3(b)'s seed, σ₀ 1) launched along a chord at impact b past the held source, against the twin. Read the arrival time of the pulse's peak at a plane on the far side, for b = 4, 6, 8, 12, 16.
- **GR:** Δt = (2GM/c³)·ln(4x₁x₂/b²) > 0, a delay that grows as b shrinks.
- **Pass:** a delay ∝ ln(1/b²). **Fail:** an advance (a fast region), which would confirm §1's outward anti-river.
- The field is exact for the mean, so it gives the sign cleanly. Then check one b on the rays with many seeds.

### L3. Which way does room flow round a source? (no new rule)
- **Setup:** the net flux of *room* (G's room count: dark ways that are free to be lit) and of heading through shells r 4–20 round a held dim source, at the plateau, against the twin. Field and rays.
- **Read:** the sign of each flux, and the room flux's speed as a function of r.
- **The river test:** inward room flow with v ∝ r^(−1/2) (v² ∝ M/r) would be Hamilton–Lisle's river, already in the rules. It would also be the user's dark-vacuum-into-the-boundary mechanism. Then the D1 wording might just be "rays are carried by the room's flow" (still ⚑).
- **Outcomes:** outward or zero room flow rules this route out cheaply.

## 5. Queue (QM and elements, by what can still be learned)
1. **L2 and L3** (above), cheap and decisive for the light/WEP question.
2. **D1-pre** (the update-density profile): the prerequisite for any geometric-gravity wording.
3. **D2-pre** (push against spectral slope): the prerequisite for the vacuum-spectrum wording.
4. **V2b's no-nucleus twin** (running): confirms that the closed space's inflow attracts heading.
5. **Parity ordering of the nucleus's collapse** (§36.3 hint, 8+ seeds): the one cheap QM-structure test left.
6. **QM interference:** closed on the field (classical nonlinear, B4). The rays can't be resolved affordably. Don't spend more until a body or a phase-carrying rule exists.
7. **Elements:** parked (no interacting electrons, no well), as round 9 said.
8. **Bell:** closed (a channel, 3.1σ signalling).

## 6. For the user (when asked)
"Light bends away from an ordinary mass here, and the rules say it has to. Matter is pulled because it sends: its sends toward the mass are blocked more, so it is pushed away less. Light sends nothing, so all it feels is the mass's outflow, which pushes it. To make light fall like matter, one of two things would have to hold:
- the space's own connections respond to how much is happening in them;
- the room in the vacuum flows into mass, as in the river picture of black holes, which might be your dark-vacuum-flowing-into-the-boundary.

Both can be checked before you word anything, and the checks are queued. Separately, the vacuum's 'energy as frequency' is 80% there with creation reading the tick's start (each wave holds about the same number of packets). Going all the way is the one vacuum change that would stop moving bodies from being pushed or braked."
