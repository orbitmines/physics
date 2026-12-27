# Critic round 9: both bodies have failed. What the literature does instead

Date: 2026-12-27. Inputs:
- research §10.31 and §10.33–10.36 (74938e2e, 101cc8bd, 139b9293);
- hyd §36.4–38 (a3f96e0a, de733695, d6b2dac0, 6f95cb36);
- critic rounds 7–8;
- spec/answers.md.

No code was run. "Checked" means looked up online this round, and "from memory" means not.

## 0. The scorecard

| | label body (held points, a momentum book, the edge kick) | closed space (3-sphere joined to the lattice) |
|---|---|---|
| sources gravity | yes (1/R², dim limit) | heading flux 1/r² on the rays; on the field it pushes under G, pulls ~R⁻³ under XOR+XOR via hand-back (polarity-blind) |
| falls | yes (Newton in the dim limit) | no: the 24-cell and 600-cell go opposite ways; no rule moves a join; the hand-back pull vanishes once it is mobile |
| coasts | no: frenetic push to β\*, Fatio ratio 29·(R/6)², sign(v) law | under ghost, no velocity force; but sending falls by 4.3β at any stagger, and join carry tears it or runs off at c |
| what it is | not made of rays; momentum is a separate ledger | made of rays, but its rays circulate on closed ways with **no ambient direction**: its internal motion has no ambient momentum |

The last row is the diagnosis. Neither body's momentum is the heading of its own rays in the space it moves through.
- The label's momentum is a book, so the vacuum can write to it without conserving anything: frenetic friction.
- The closed space's rays carry heading only in its own coordinates. Its mouth has no momentum to move by, so every join rule has to invent one, and the inventions tear it apart (local) or bias it (global).

The user's picture (momentum as motion; a body as a region of turning) asks for a third kind: **a body whose momentum is literally the summed heading of ambient rays.** Neither engine has built one.

## 1. How known discrete models get inertia and gravity together

### 1.1 Lattice-Boltzmann suspensions: the label body done right, with no emergent gravity
- **The scheme:** Ladd's bounce-back on links. A fluid population hitting a solid is reflected along its link, and the solid takes exactly the momentum the reflection changes (2× the population's momentum, with a correction for the wall's speed).
- **Uncovered nodes:** Aidun and co-workers keep the solid free of fluid. Nodes the solid covers or uncovers give an impulse term that is counted in the force. An uncovered node is refilled from its neighbours or at the local equilibrium.
- **What it gives:** in an equilibrium medium, correct Stokes drag and, with fluctuating LB, Brownian motion with fluctuation–dissipation. Gravity is an *external* body force; the medium gives none.
- **What it tells us:**
  1. The label body's frenetic push comes from its coupling not conserving momentum. The edge kick gives a whole unit towards a fold whose two rays sum to zero heading. A bounce-back coupling would conserve momentum, and in a driven medium could still have either sign (Pei & Maes).
  2. Our "uncovered points" choice (§10.32) is the LB covering/uncovering problem, and LB answers it with "refill at the local equilibrium, moving with the body". That is "vac" with the body's velocity, an option §10.32 didn't permute.
  3. **A momentum-conserving coupling gives no Le Sage pull.** Elastic Le Sage has no shadow force, and the shadow needs absorption. So gravity cannot come from a conserving label body, and the label route is closed in principle, not only in practice.
- Sources (checked): arXiv:1407.4524 (momentum exchange on submerged bodies), arXiv:1808.08921 (covered and uncovered nodes), arXiv:cond-mat/0601527 (self-propelling colloids in LB).

### 1.2 Le Sage, and Poynting–Robertson: absorption always brings a velocity force
- A body that absorbs an isotropic flux and re-emits isotropically in its own frame feels the Poynting–Robertson drag, ≈ (absorbed power / c²)·v (from memory; standard). Le Sage's shadow pull needs the same absorption.
- So in any vacuum with a rest frame, the pull and the velocity force come from one exchange, as rounds 7–8 found.
- **The only vacuum in which an absorber feels no velocity force is a frame-blind one, the ω³ spectrum** (Einstein–Hopf, Boyer; checked in round 7).
- That spectrum is what you get when **each mode's energy is proportional to its frequency** (½ħω per mode times the ω² density of modes). A classical vacuum with equipartition (the same energy per mode) has ρ ∝ ω² instead and drags.
- **This is the user's "energy is frequency" principle,** stated as a property the vacuum's fluctuations would have to have for Le Sage-type gravity to come without a velocity force. That is test V4.

### 1.3 Quantum walks and QCA: no body; mass and gravity are both in the turning rule
- Bialynicki-Birula's Weyl and Dirac automata (1994, from memory) and the massive Dirac walk: mass is the coin's mixing of left- and right-movers (the checkerboard's turning rate).
- **Gravity is a coin that depends on position.** Di Molfetta, Brachet & Debbasch, PRA 88, 042301 (2013), checked: walks with angles θ(t, x) that vary in space and time have the Dirac equation in curved spacetime as their continuum limit, and in 1+1 one angle field encodes any metric. Arrighi, Di Molfetta & Facchini (2017–18, checked) tune the propagation speed with finite coin sets. Inhomogeneities act as artificial electric and gravitational fields (Di Molfetta & Debbasch, Physica A 2014, checked).
- So in these models inertia and gravity are **the same local rule**: how a mover turns. The metric is how the turning rate (or the hop) varies in space. Nothing is a body: a "particle" is a packet whose group velocity is below c because its components mix.
- **Why this doesn't port directly.** The walk coasts because it is unitary: interference keeps the group velocity. The classical stochastic checkerboard (Kac's telegraph process; Gaveau–Jacobson–Kac–Schulman 1984, checked in round 7) diffuses at long times. That is exactly B3(b)'s result: G's heading packets spread diffusively, independent of width. **A random-coin turning rule gives Kac, not Dirac.**

### 1.4 The Wolfram model (Gorard 2020): matter is update flux, and gravity is the space's own response
Gorard, "Some relativistic and gravitational properties of the Wolfram model", Complex Systems 29(2) 2020, arXiv:2004.14810 (checked):
- The discrete energy–momentum tensor is the **flux of causal edges** through a discrete hypersurface. Energy is flux through spacelike surfaces and momentum through timelike ones. Edges from persistent *non-planar tangles* (particles, i.e. topological) are matter, and the background's edges are vacuum energy.
- Under stated assumptions, Einstein's equations follow in the continuum limit because **the space's own connections are rewritten at a rate set by the update density.**
- What this says for G:
  1. "Everything is motion" has a precise model: mass = rate of internal updates, and momentum = flux of updates across a timelike cut.
  2. Particles there are topological, as T3 forces here.
  3. **Gravity there is not a force on a body; it is the space's connectivity bending under update density, and the particle follows because it is part of the space.** G's space is a fixed lattice plus fixed joins, so neither of our bodies can fall by geometry. The label falls by a non-conserving kick. The closed space can't fall because nothing rewires the space.

### 1.5 Causal sets: the allowed first-law violation has a known form
- Dowker, Henson & Sorkin, gr-qc/0311055, and Dowker, Philpott & Sorkin, PRD 79, 124047 (2009), arXiv:0810.5591 (both checked).
- A massive particle on Lorentz-invariant discreteness "swerves". At large scales this is a **Lorentz-invariant diffusion in energy–momentum with one parameter**, and any Lorentz-invariant model with small random momentum kicks reduces to it.
- That is the principled form of the user's 12-26 remark: "it should be incredibly slow … Perhaps the first law is violated partially like this".
- The criterion it gives is sharp. A body's momentum may diffuse, but not drift: no mean force along the velocity. Both of our bodies fail on the drift, not on the diffusion.

### 1.6 Kelvin's vortex atom: the user's picture, already in the record
- Thomson (1867) proposed atoms as vortex rings in the aether, after Helmholtz (1858). The history is Kragh, "The vortex atom: a Victorian theory of everything", Centaurus 44 (2002) (from memory).
- A vortex ring is "a region of turning" with no molecule completing a circuit; Trajectory.ts:255 uses the same image.
- **It moves by itself along its axis at a speed set by its own circulation and size, carries a conserved impulse, and coasts, decaying only through viscosity.** Its momentum is literally the medium's own momentum, organised.
- It was abandoned for want of a reason why rings would be stable and discrete (in a viscous medium they decay; in an ideal one they can't be made). Those are questions this repo can now measure.

## 2. Is "a region of turning" testable with no body object? Why T3 found nothing

**Inertia is free; binding is what is missing.**
- In the dark, a set of N rays under /c moves its centroid by exactly Σheading/N a tick, and /t keeps Σheading exactly (T3: kept in all 3150 runs). While N is constant, the centroid coasts exactly.
- So a ray pattern's first law is automatic, and its invariant mass m² = N² − |Σh|² is relativistic by construction (a box of light weighs E/c²).
- T3 found no slow recurrence because **G has no rule that changes a ray's direction depending on other rays**. Trades are on their own coins, rare, and blind to where the other rays are. A pattern of free straight rays can only separate. Nothing in G can hold rays together.

**In the vacuum, momentum is a conserved fluid quantity.**
- B3(b) kept Σ excess heading to 4 figures, and the packet's centre moved at .23–.32 c, carried by the sound. So G's vacuum is a momentum-conserving fluid: sound (§10.34), no shear wave, viscous decay of transverse heading.
- **The structure a momentum-conserving viscous fluid has that coasts by its own motion is the vortex ring** (§1.6). No new rule is needed to ask whether G's vacuum supports one. That is V1.

**XOR+XOR has the turning rules G lacks.**
- R1 (in main) turns a ray back when opposite polarities with non-cancelling charges meet.
- The `pulled` prototype (scratch, not adopted) steers a charged ray towards opposite polarity.
- T3 ran with G's /1, /c and /t only. The steered or reflected version of T3 has not been run. That is V3.

**So the answer to the coordinator's question is yes on both counts.**
- The user's picture is testable with no body object, as V1 (no new rule) and V3 (a prototype rule).
- T3 found nothing because the picture needs a ray-dependent turning rule. G has none; XOR+XOR has R1, and `pulled` is pending.

**And the fall of such a body is the fall of light.**
- A body made of ambient rays (a vortex ring, a steered bound set) falls exactly as its rays bend. The equivalence principle is then automatic: every system of rays falls alike.
- So **light deflection is now the single decisive gravity test for the user's body.** Memory note metric-from-rules recorded that light bends away, but that read predates the audit lessons (density reads, settling, units). It has to be redone by heading flux. That is V2.

## 3. Tests (ranked; ⚑ = needs a rule wording the user must approve before adoption; scratch prototypes are fine)

### V1. A vortex ring of heading in G's vacuum (no new rule)
- **Setup:**
  - Field first (the ensemble mean, as in B3(b)), then rays with many seeds.
  - EVEN24, own-ways and as written, periodic box ≥ 48.
  - Inject excess heading in a torus (radius R₀ = 4, 6, 10, core a = 1.5–2) with the azimuthal circulation of a ring, against an unraised twin.
- **First measure ν:** the transverse heading's decay Γ_T(k) = νk² from §10.34's transverse data (already recorded).
- **Read:**
  - does the ring's centre self-propel along its axis (the sign and speed against Kelvin's U ≈ (Γ/4πR₀)(ln(8R₀/a) − ¼));
  - Σ excess heading and its impulse;
  - the decay of the circulation against the ring Reynolds number Re = Γ/ν.
- **Pass:** it self-propels and coasts for ≫ R₀/U ticks at large R₀. That would be a body with no body object, momentum = the medium's heading, and a lifetime set by size.
- **Fail:** the circulation is gone in a few ticks at every size. Then the vacuum is too viscous for any coherent structure, and the article says so.

### V2. Light deflection, redone with the audit's reads (no new rule)
- **Setup:** a held dim source (b .01–.05) and a held intact closed space (XOR+XOR, field). A narrow dense ray train or a heading packet passes at impact parameters b_imp = 6–16, box ≥ 52, sources on grid points.
- **Read:** the packet's transverse heading at exit (flux through a plane, against the no-source twin), and the deflection against b_imp.
- **Compare with GR:** 2r_s/b_imp, i.e. toward the source and ∝ 1/b_imp.
- **Outcomes:**
  - Pass: toward the source and ∝ 1/b. That is the first evidence that ray-made bodies could fall.
  - Fail: away from the source (as recorded) or zero. Then every pattern body falls the wrong way or not at all, and the only remaining route is a rule by which the space's own connections respond to update density (§1.4 ⚑).
- V1 and V2 together decide the pattern route without any new wording.

### V3. Bound rays under XOR+XOR's turning (R1 in main; `pulled` ⚑ prototype)
- **Setup:** T3's harness (dark box, 2–8 rays, aimed and random) with XOR+XOR's rules: R1 + landing (main), and separately + `pulled` steering (scratch). Charged and polar mixes, e.g. a + polar core with − charged rays.
- **Read:**
  - displaced recurrences with v < c, and bounded patterns (rms radius bounded over 500 ticks) whether or not they recur exactly;
  - Σheading (does steering keep it? If `pulled` turns a ray without recoil on the steering rays, Σheading isn't kept, and the pattern will self-propel: a frenetic push again);
  - m² = N² − |Σh|² against the centroid speed.
- **Then in the settled vacuum:** lifetime against hits.
- **Pass:** a bounded, slow pattern with Σheading kept. That is the user's region of turning, and its mass is its invariant mass.
- ⚑ `pulled` is a prototype the user asked for ("Prototype it"). Adoption would need their approval, and the steering would need a recoil wording to keep Σheading.

### V4. Is the vacuum frame-blind? The per-mode power along the sound branch (no new rule; a fix would be ⚑)
- **Setup:** §10.23 and §10.34 data. The power in the longitudinal heading current per mode against ω_n = c_s k_n, on both creation readings.
- **Read:**
  - flat per mode (equipartition, ρ(ω) ∝ ω² in 3D), which means every absorbing body feels a Poynting–Robertson/Le Sage velocity force;
  - ∝ ω per mode (ρ ∝ ω³), which means frame-blind: absorbers feel no velocity force, and the label body's push would have to be its coupling alone.
- **Expected:** flat (§10.23's white spectrum).
- ⚑ If flat, the only vacuum fix is a creation wording under which a mode's share of the vacuum's churn grows with its frequency: the user's "energy as frequency, closer rays are more energetic" applied to the vacuum itself. Bring it to the user as a choice, with this test as the reason.

### V5. Cheap closures (no new rule)
- **LB-style uncovering for T5a:** refill uncovered points at the local vacuum moving with the body (a heading bias equal to the body's β), the option §10.32 didn't permute. One run at β .1 and .2. It closes T5a's open drag column.
- **Signalling in G1:** the 1.6σ far-setting dependence with 4× seeds at K 9–12. Signalling through a join is allowed (graph-local), but if real it voids the Bell reading after K ≈ 3, and the article should say so.

## 4. QM and element queue, ordered by what can still be learned

1. **Sorkin I₃ with overlapping slits** (running). This is the highest: it decides whether the rays interfere at all, and whether the interference is Born-like (I₂ ≠ 0, I₃ ≈ 0) or something else (I₃ ≠ 0, a new prediction). Compare I₃ against the slit geometry's own expected near-field size (arXiv:1103.0121 caveat).
2. **The dispersion of any V1/V3 object.** Its energy against momentum. A massive branch ω² = c²k² + m² is what Schrödinger's equation needs at low k. The ring cavity's sound is linear (§10.34), so without a massive object there is no route to bound-state levels. This gates all of hydrogen.
3. **A parity selection rule on the nucleus.** §36.3's hint is that x-even modes (9, 25) settle higher than odd ones (4, 16, 36). With 8+ seeds: is the collapse parity-ordered? A Laporte-like rule is a real QM structure, cheap to test.
4. **Bell/G1.** Bounded by Bell's theorem for these rules (§36.2's argument is right). Only the signalling check (V5) remains.
5. **Elements:** the shape counts but doesn't weigh (B5). Moseley's (Z − σ)² and Hund both need interacting electrons in a 1/r well. That is blocked on item 2 and on a binding force, so park it, with one line in the article saying why.
6. **Packet spreading.** Done: classical diffusion. Revisit only for a V1/V3 object, whose spreading against width is the QM test proper.

## 5. What to tell the user (when the coordinator next asks)
"As the rules stand there are two kinds of body, and neither will do.
- The one that falls is pushed forward by the vacuum, because the vacuum can write to its momentum without keeping it.
- The one that isn't pushed can't fall, because its momentum isn't in the space it moves through.

Physics' working models put a body's momentum in the medium's own motion: a vortex ring, light in a box, a quantum walker. There, gravity is how rays bend, or how the space's connections bend. The next two tests (a vortex ring in the vacuum, and light bending, redone properly) need no new rule and decide whether your 'region of turning' can be a body here. If light bends the wrong way, what's left is a rule by which the space's own connections respond to how much is happening in them, which would be yours to word."
