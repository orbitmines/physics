# Critic round 5: every failing verdict, re-read as aggregates and packets

The user (2026-12-26, "Failing theorems re-read"): apply the received-packet line of thinking to every failing theorem. Which others could move?

**The principles used** (spec/answers.md, spec/dim-bodies.md, memory):
- (P1) everything is an aggregate;
- (P2) light is packets of rays with vacuum between them, spaced by their energy, and only black-hole-like emitters oscillate perfectly;
- (P3) ordinary bodies are dim;
- (P4) local means local on the space's own connections;
- (P5) energy is packet spacing, so how full a beam is sets how far it gets (round 6: reach follows filling, with a maximum of one ray a way a tick).

**State of the rules this is judged on:**
- the recoil as written;
- own-ways creation (`x.was.lights_around`; front exactly 1, short waves ring at .87–.94 c, adopted but held until the field is fixed);
- R1 plus the general landing;
- hand-back in the rules.

Units: c = 1 step a tick. Φ = −Ḡm̄/R.

---

## 0. One general fact that decides several entries: received spacing in a static set-up

The rules have one global tick. Take an emitter and a receiver both held in a static configuration, with the vacuum settled.

**The stationarity theorem.** If the emitter sends a packet every P ticks, every packet takes the same distribution of paths and times, because the set-up is the same at every emission up to the coin draws. So the mean received spacing is exactly P ticks, at any depth. This holds for any rules in which nothing depends on the absolute tick.
- So a gravitational redshift can only come from the emitter's own period: P_emit(r₁) ≠ P_ref(r₂), when both periods are set by the emitter's own dynamics.
- That is what Pound–Rebka actually compares. The received spacing is compared with the absorber's own resonance, which is another self-timed clock.
- Transport can delay each packet (Shapiro). It cannot stretch the spacing in a static set-up.

This splits the GR entries in two:
- **Transport observables** (bending, Shapiro) are packet questions, and could move.
- **Clock-rate observables** (redshift) are questions about whether a self-timed process runs slower deep in a potential. Packets don't change that.

---

## 1. The clock (gravitational redshift, Pound–Rebka)

- **Verdict so far:**
  - fails: a held clock's own sending rate carries no Φ beyond 2 steps (10⁻⁵ where −Φ is 10⁻⁴);
  - so two held clocks see no shift.
- **Could it move?** Only through §0's route: a clock whose period is set by its own dynamics, and which reads something that varies as Φ (a 1/r quantity).
  - **Candidates for such clocks:**
    - (a) the nucleus's loop flicker, the steady-state flicker rate read in elements §5;
    - (b) a body's move-or-emit cycle;
    - (c) the period of the vacuum's ring, own-ways creation's λ 4–8 mode, near the body.
  - **What each could read:**
    - the local lit share, which is screened within ~5 steps (memory "more vacuum near mass");
    - the heading flux, which is 1/R², so the pull g, not Φ;
    - the pull itself.
  - G has no conserved scalar density with a 1/r profile. The only 1/r field found is polarity from a steady sender under darkc (round 5 F2), and that works because polarity is conserved and diffuses.
  - So a clock reading g would give a shift ∝ g, not ∝ ΔΦ. Pound–Rebka at one height can't tell those apart. The tower's 22.5 m against the Earth's radius, and Gravity Probe A (Vessot 1980, to 1.4×10⁻⁴ across 10⁴ km), can.
- **Test (rays, field to agree):**
  - **(i) Sanity.** A fixed-period emitter (a packet every P = 8 ticks, 4 rays on one way) at r₁ = 4, beside a held b .1 body, and a receiver plane at r₂ = 20. The received mean spacing should be exactly P, by §0. Any deviation is a bug or a non-stationary vacuum.
  - **(ii) A self-timed clock.** Run (a) the nucleus flicker, or (c) the ring period, at r = 4, 6, 8, 12 and 16 from a held body, at b .01–.1. Fit the shift against Φ(r) and against g(r).
  - **Compare:** z = Ḡm̄(1/r₁ − 1/r₂) to 10%. The real data: Pound & Snider 1965, (0.9990 ± 0.0076) of GR; GP-A, 1.4×10⁻⁴.
- **Judgement: unlikely.** The theorem in §0 rules out the packet route outright. The clock route needs a 1/r scalar that G doesn't make. **Mark it open, to re-test as a self-timed clock,** since it was measured only as an emitter's sending rate.

## 2. The ruler, γ, the Shapiro delay

- **Verdict so far:** fails. A held ruler shrinks by the clock's factor (γ = −1), against Cassini's γ − 1 = (2.1 ± 2.3)×10⁻⁵.
- **The point that changes it:** γ_PPN is never measured with rulers. Cassini measured the Shapiro delay of radio packets, and VLBI measures bending. Both are packet transport, §0's first kind. So the ruler result is a statement about a reading nobody observes, and the verdict should rest on packet transport.
- **Could the Shapiro delay move?**
  - **Mechanism:** each ray goes a step a tick, but a packet's centroid, its aggregate, is carried by a relay: rays fold, points are lit again, trades turn rays. So the centroid's speed v(env) < 1 can depend on the environment.
  - **Near a body the environment differs in two ways:**
    - the lit share, screened within ~5 steps;
    - the body's outflow, a heading flux ∝ 1/R² crossing the packet's path.
  - **A delay ∝ ∫ 1/r² dl gives ∝ 1/b, not GR's (1 + γ) Ḡm̄ ln(4r₁r₂/b²).** The log needs a 1/r quantity along the path, which G doesn't have (§1).
- **Test:**
  - Send a sparse train (4-ray packets every 8 ticks, on one way, across a box of 64) past a held body at impact b = 4, 6, 8, 12 and 16, at b_body .01–.1.
  - Measure each packet's arrival centroid time against a body-less twin.
  - Fit Δt against b: ln b (GR-like) or 1/b.
  - **Compare:** Δt = (1 + γ) Ḡm̄ ln(4r₁r₂/b²), with γ = 1 to 2×10⁻⁵ (Bertotti, Iess & Tortora 2003).
- **Judgement:**
  - **a delay of some kind: possible;**
  - **GR's log form: unlikely.**
- **Article:** mark it open, to re-test as packets. The ruler stays as a measured fact.

## 3. Light bending (rays turned slightly away from a body)

- **Verdict so far:** refraction turns light slightly away, and a pulse spreads. That was measured on single rays and a diffusing pulse.
- **Could it move?** Yes, in aggregate.
  - **Mechanism:**
    - A packet crossing the body's 1/R² outflow loses rays to folds on the side facing the body. After the fold, creation relights there.
    - The packet's centroid moves by the net of the two.
    - Separately, if a packet of rays is pulled as a dim body is (P1: it is an aggregate of rays, and G's pull is the recoil a blocked send doesn't give), then its rays' blocked continuations play the role of blocked sends.
  - **The form works out:** a transverse kick ∝ the local 1/R² flux, integrated along a straight path, gives α ∝ m̄/b. That is exactly the form of light bending.
  - So the shape is right by construction. The sign and the factor are the open questions:
    - away (as single rays do);
    - Newtonian, 2Ḡm̄/b;
    - GR, 4Ḡm̄/b.
- **Test:** the same runs as §2. Measure each packet's transverse centroid displacement downstream, against a twin. Do it at two packet densities, sparse and dense (P5), since how full a packet is changes how it trades with the vacuum.
  - **Compare:**
    - α against b: a 1/b slope;
    - α·b/Ḡm̄: 2 for Newton, 4 for GR;
    - VLBI gives γ to ~10⁻⁴ (Lambert & Le Poncin-Lafitte 2009).
- **Judgement: possible.** The form is free, and the sign and factor are a real measurement. **The highest-value GR test.** Open, to re-test as packets.

## 4. Plates (Casimir)

- **Verdict so far:** fails. Two dark sheets alternate between attracting and repelling with the gap, each step about 8× weaker: an exponential with a parity, not 1/g⁴.
  - It was measured under the old creation, at one plate size, and without averaging over parity.
- **Could it move?** Possibly, through a mechanism that is new since own-ways creation.
  - Under own-ways creation short waves ring at ~c (λ 4–8, Q ≤ 5.5; round 7 §8.3). A vacuum that rings has modes, and plates restrict which modes (packet spacings) fit between them. That is Casimir's own mechanism, as P5 reads it: plates restrict the spacings.
  - Under the old creation there was no mode to restrict, so the 8×-a-step exponential is what a screened, non-ringing vacuum gives.
  - Casimir's 1/g⁴ is for perfect reflectors. Dark, dim sheets aren't (P3). Lifshitz's theory gives weaker forces for imperfect plates, and van der Waals-like 1/g³ at short gaps. So the target is a power law whose strength grows with how reflective the plates are, not 1/g⁴ itself.
- **Test:**
  - Plates of 16×16 points (and 24×24, to check the edges), at gaps g = 1…16, under own-ways creation, rays and field.
  - Average gap g with gap g + 1 to remove the period-2 parity.
  - Fit the envelope: exponential or power, and what power.
  - Repeat with reflecting plates: sheets that bounce rays (the R1/alike turn-back) rather than absorb them.
  - **Compare:** the shape against the Lifshitz curve for the plates' measured reflectivity; ~1/g⁴ in the perfect-reflector limit (Bressi et al. 2002, parallel plates to 15%; Lamoreaux 1997).
- **Judgement: possible.** It is the only failing entry where a rule change already made (own-ways creation) gives the missing ingredient, modes. Open, to re-test under own-ways creation.

## 5. Like and unlike (both attract; the inverted hierarchy; falls as R^−3.8)

- **Verdict so far:**
  - The odd part has the right sign under the charge package, but the even part dominates.
  - The force falls as R^−3.8.
  - Its ratio to gravity is ≲ 1, where nature has e²/(4πε₀Gm_p²) ≈ 1.2×10³⁶.
- **Could it move?** In part.
  - **(a) The falloff.** The force is read on the source point (its sends and recoil). By P1 a charge is an aggregate, the body plus its cloud, and the force on it is the force on that aggregate: the body's p plus its cloud's heading. With polarity's 1/r cloud round each sender (round 5 F2), the force on B's whole cloud is q_B·∇φ_A integrated, which gives 1/R².
    - The force on B's point alone may instead be a cloud–cloud overlap, which falls faster: R^−4 is what two overlapping 1/r clouds with screened couplings give.
    - **Possible.**
  - **(b) The hierarchy.** Both parts come from sends (charge as a rate, mass as a rate), so in the dim limit both scale as b_A b_B. A ratio of 10³⁶ needs the odd coupling per send to dwarf the even one.
    - Not from packets.
    - Only if the odd part is carried by a conserved, diffusing quantity (polarity: 1/r, long-range) while the even part is the screened, blocked-send deficit. Then at large R the odd part wins by a growing factor, (R/ℓ)-like.
    - The R^−3.8 makes that worse today. So (b) hangs on (a).
    - **Unlikely as a factor of 10³⁶, possible as "odd beats even past some R".**
- **Test:**
  - Under the charge package: two senders at b .01, .03 and .1, R 6–20, box 45 and 64, at the plateau.
  - Measure the force on B as its point's momentum, then as the point's momentum plus its cloud's heading within R_d = 3, 5 and 8.
  - **Compare:**
    - the odd part's slope: target 2;
    - odd/even against R and b.
- **Judgement:** (a) possible; (b) unlikely. Keep it as fails, but update it: charge is no longer lost at annihilation under R1.

## 6. A dim body moving (whole-ray momentum, the 0.011 kick a step)

- **Verdict so far:** fails. The kick is the same for N = 1 to 81 points, and T-M4 showed it is real, not held in the cloud.
- **Could it move?** By P1, yes, in part.
  - The N = 81 body was moved as a rigid block: all its points step together, which is why the kick doesn't average down.
  - An ordinary body is an aggregate whose points step on different ticks. The centroid then moves in fractions of a step, and kicks that are independent per point average as 1/√N in the centroid's velocity, or cancel if the kick is a reaction to the point's own displacement.
  - This is M1 without the engine change: a cloud body, not a closed space.
- **Test:**
  - A body of N = 19, 81 and 343 points, each point stepping on its own coin with chance β.
  - Measure the centroid's velocity noise and its mean drift against N.
  - Then a circular-orbit launch round a held body.
  - **Compare:**
    - kick ∝ N^−1/2 or smaller;
    - an orbit bound for 3 periods.
- **Judgement: possible.** It may also settle the self-push's size (the user's "incredibly slow" point).

## 7. A sealed charge (no field outside)

- **Verdict so far:** fails. It is superseded by charge as a rate, which gives a 1/r polarity field.
- **Could it move?** It doesn't need to. By P1 the charge is the total + of the aggregate. A sealed space is one whose rays only meet their own, so it can't be seen, as a closed universe can't.
- **Judgement: unlikely to move, and not a failure any more.** Re-label it "superseded: charge as a rate".

## 8. Cosmology: deceleration (L ∝ t^{1/3}, q = +2) and the Hubble tension

- **Verdict so far:** fails. It was derived by counting points under the old creation.
- **Could it move? Two ways, both strong:**
  - **(a) The rule changed.**
    - L ∝ t^{1/3} came from G/2 lighting the rays a step on. Own-ways creation lights a point's own ways.
    - Whether the space still grows at its edge, and how fast, has not been run since. That is the "space.expansion" film's mechanism.
    - This could change q and the growth law outright, and with them a₀'s story (rotation curves come from the dark vacuum expanding into the boundary).
    - **Likely to move** (in which direction is unknown).
  - **(b) What is observed is packets, not point counts.**
    - q₀ ≈ −0.55 is inferred from supernova luminosity distances. If light is packets that lose rays along the way (round 6 beams: reach is set by filling, and sparse packets reach least), distant sources dim faster than 1/d². They look further away, which mimics acceleration in a decelerating world.
    - That is the tired-light/opacity family: grey dust (Aguirre 1999); photon–axion dimming (Csáki, Kaloper & Terning, PRL 88, 161302, 2002).
    - It has a sharp test: opacity breaks distance duality, d_L = (1+z)² d_A. Current bounds are a few per cent (Avgoustidis et al., JCAP 2010; BAO against SNe).
    - Mimicking acceleration needs ~0.2–0.25 mag at z ≈ 0.5, so an opacity per length ~0.1/Gpc. It must be achromatic: dimming independent of packet spacing, which round 6 says it is not (dense packets reach further).
    - **Possible, but strongly constrained.** Packet loss that depends on spacing would show as colour-dependent dimming.
  - **The Hubble tension** (local H higher where denser; ours is underdense, the wrong sign): it is measured with nearby packets (Cepheids, SNe) against the CMB's far ones. Under (b) the far measure has the opacity bias and the near one doesn't.
    - Possible in principle. Unlikely at the 8% level without spoiling distance duality.
- **Test:**
  - (a) the box growth under own-ways creation, from one point and from a small seed, rays only first: L(t), H(t) = L̇/L, q.
  - (b) after round 8's packet test: the extinction per step of a sparse packet train against its spacing. From that, the distance-duality violation η(z) the rules predict.
- **Judgement:** (a) **likely to move**; (b) possible, constrained. Open: re-run under own-ways creation, and as packets.

## 9. gravity.waves

- **Verdict so far:** open (round 7 already re-framed it). A dim source swung smoothly loses its swing.
- **Could it move?**
  - LIGO's sources are black-hole binaries: bright, the one kind that can swing nearly perfectly (P2, P3). Their emission is a train whose spacing is set by the orbit.
  - Own-ways creation's front is exactly 1 a tick. So the train's front arrives at c by construction. What matters is whether the modulation, the spacing, survives with R.
  - The target is an amplitude ∝ 1/R (energy flux ∝ 1/R²). The heading flux already keeps 1/R² (Gauss), so a train that keeps its spacing would give it.
- **Test:**
  - A source at b .3–.6 (bright) whose sending is modulated with period P = 8, 16 and 32, sending packets, not a smooth swing.
  - At R = 8–40, measure the modulation depth of the heading flux and of the pull on a dim test body.
  - **Compare:**
    - the modulation's R²-scaled depth constant (no exponential loss);
    - arrival delay = R ticks to within the train's spacing;
    - GW170817's |v − c|/c < 7×10⁻¹⁶ (Abbott et al. 2017, ApJL 848, L13) is met by construction if the modulation keeps.
- **Judgement: possible.** It depends on the same thing as light (§10).

## 10. Propagation / light itself (open; round 8 is measuring it)

- This is the test every other packet entry hangs on: does a sparse packet train keep its spacing and speed over distances ≫ the spacing?
- Known so far:
  - the own-ways front is exactly 1;
  - short waves ring at ~c;
  - dense beams reach twice as far as gapped ones.
- **Judgement: possible.** The front is now causal and the short-wave ring is new. A packet is a short-λ object, so the ring is what it rides on.

## 11. Others that could move

- **The moving pair** (side by side, the pull drops as β rises; the vacuum's frame shows):
  - It was measured on the old creation. Under own-ways creation the vacuum's response at short λ is ballistic-like (Q up to 5.5), which may change the β-dependence.
  - **Possible, low.** Re-run at β .45 and .71.
- **The self-push:** already being made concrete. §6's cloud body is the same test.
- **The beams' e^(−d/18) on the field:** that is §10.
- **The equivalence principle above b ≈ .02, the third-law imbalance, a₀ near bright bodies:** predictions for bright bodies (P3). Not re-read.
- **The cone:** not affected. It is a front speed on ordinary connections, and own-ways creation fixed it. Joins are allowed shortcuts (P4).
- **Bell:** already a test on joins (P4).
- **a₀ / Saturn's ~7″/cy residual:** this rests on the hold's law (a field-level μ₁), not on a single-ray reading. Not affected by packets.
  - The user's principle is that rotation curves come from the dark vacuum expanding into the boundary. §8(a)'s growth under own-ways creation feeds directly into it.

---

## Ranking

| # | entry | mechanism | judgement |
|---|---|---|---|
| 1 | cosmology (a) | own-ways creation changes the growth law | **likely to move** |
| 2 | light bending | aggregate deflection ∝ ∫ flux; form 1/b free, sign and factor open | **possible** (high value) |
| 3 | plates | own-ways ringing gives modes; plates restrict spacings | **possible** |
| 4 | dim body moving | non-rigid aggregate; kicks average | **possible** |
| 5 | propagation and gravity.waves | sparse trains keep spacing (round 8) | **possible** |
| 6 | like and unlike, falloff | force on the aggregate (body + cloud) | **possible** |
| 7 | cosmology (b), Hubble | packet opacity mimics acceleration; distance duality | possible, constrained |
| 8 | Shapiro | relay delay ∝ 1/b; GR's log unlikely | some delay possible, the log unlikely |
| 9 | moving pair | short-λ ballistic response | possible, low |
| 10 | clock | §0: packets can't stretch a static spacing; needs a 1/r scalar | **unlikely** |
| 11 | hierarchy 10³⁶ | odd long-range against even screened | unlikely |
| 12 | sealed charge | superseded | not a failure |

## For the researcher (ordered by likelihood)

1. **Growth under own-ways creation** (rays first, then field):
   - set-up: from one point, and from a 3³ seed, in an open box;
   - measure: L(t), H = L̇/L and q over t 20–400, against the old creation's t^{1/3};
   - report: the new growth law, and whether q < 0 anywhere.
2. **Packet bending and delay:**
   - set-up: sparse trains (4-ray packets every 8 ticks, one way) and dense trains (every tick, full plane), crossing a box of 64 past a held body (b .01, .03, .1) at impact b = 4, 6, 8, 12, 16;
   - measure, per packet against a body-less twin, on rays and field: the transverse centroid displacement downstream, and the arrival-centroid delay;
   - report: α·b/Ḡm̄ (2 is Newton, 4 is GR; negative means away), and Δt against b (ln against 1/b).
3. **Plates under own-ways creation:**
   - set-up: 16² and 24² plates, g = 1…16, averaged over g and g+1; absorbing and reflecting sheets;
   - report: the envelope's form and power, against the Lifshitz/Casimir shape.
4. **A cloud body:**
   - set-up: N = 19, 81 and 343 points, each stepping on its own coin;
   - measure: the centroid's kick against N, the self-push rate, and a 3-period orbit test;
   - report: the kick's scaling with N.
5. **Packet-train keeping** (round 8, as briefed), plus a bright modulated source for gravity.waves: the modulation's depth × R² against R = 8–40, at P = 8, 16 and 32.
6. **Charge on the aggregate:**
   - set-up: two senders, b .01–.1, R 6–20, box 45 and 64;
   - measure: the force on B's point, then on the point plus its cloud within R_d = 3, 5 and 8;
   - report: the odd part's slope, and odd/even against R.
7. **Opacity** (after 5): extinction per step against packet spacing, then the predicted distance-duality η(z) and the colour dependence.
8. **The clock, as a sanity check and one self-timed test:**
   - set-up: a fixed-period emitter (expect exactly P received), then the nucleus flicker or the ring period at r = 4–16 from a held body;
   - report: the shift against Φ and against g.
9. **The moving pair under own-ways creation:** β .45 and .71.
