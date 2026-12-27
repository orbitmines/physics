# Critic round 7: the hole that propels itself

Date: 2026-12-27. Inputs:
- research §10.19–10.27;
- spec/answers.md: 12-20, 12-23 (the blocked zone moves with the body), 12-26 (momentum as motion, the clock), 12-27 (news at 1: "nothing should overlap or be dependent, local fully", which excludes the swap);
- memory: vacuum-must-produce-the-field, moving-body-as-the-rules, mass-is-polarity-made-by-turning, clock-is-internal-update;
- `_todo_/gravity-readings/small/mover.c`.

No code was run, and no file other than this one, the ledger and state.md was changed.

## 0. The blocker in one paragraph

In every engine of the current G (field and rays), a body is a **held label**: a set of points with a momentum book, moved whole by `/S.v x.move` (still undefined in Ray). The vacuum moves it only through two terms:
- the whole-unit kick toward every fold on its edges (/1's sinks);
- the recoil of its sends (/S.1).

The /S.1 recoil cancels on the mean (§10.20). So everything the vacuum does to the body is the /1 edge kick. §10.20–10.27 show that this one term is **both** the attraction (a neighbour's shadow means fewer folds on the near side) **and** the thrust (a moving hole leaves a lagging wake, so it gets more folds on one side).

Every route tried that leaves Movement alone fails in one of two ways:
- it removes the thrust by changing the kick, which removes gravity with it (FOLDP repels ×14, the recoil variants of decision 5);
- it brakes the thrust with a crossing drag, which brakes orbits too (γ ≈ 0.006/tick, ~100× too fast even at a 1 Gyr tick).

**Claim of this round:** this is not a missing fix inside the label body. It is the textbook failure of a **Le Sage-type mechanism** (§2.1): a pull made from a shadow in a medium that has a rest frame always comes with a velocity-dependent force on moving bodies. The way out that physics took, and that the user's own statements point to, is to change **what a body is**.

## 1. What a body is: the engine's against the user's

### 1.1 The engine's body
- A held point set with a label (hand mass or emission mass 24·b a point) and its own momentum book p.
- It steps whole points when p/m has earned a step.
- It is a hole: it withholds creation round itself, even at b 0.
- Its momentum is not the heading of any rays. It is a separate ledger that /1 and /S.1 write into.
- The books (bodies + rays) close only up to /1's and /S.1's known terms (§10.24: −1 to −2 over 100 ticks). So the label is where momentum leaks.

### 1.2 The user's body, from their own statements
1. "A body is a region persistently full of turning … the same way a vortex is a real thing without any one molecule completing a circuit" (Trajectory.ts:255; memory vacuum-must-produce-the-field).
2. "Mass is polarity made by turning", and what survives the cancelling is what a particle weighs (memory mass-is-polarity-made-by-turning).
3. Momentum, verbatim: "some way of dynamically phrasing what momentum is … when one is actually moving/internally updating … in a kind of 'everything is motion' kind of way" (answers 12-26, decision 6).
4. The clock: "a global tick, but … that internal update or clock of a source, seen as aggregate behavior of when does it move or update where update means internal movement likely" (12-26). The old chain's move-or-emit beat, √(1−β²), is this mass/velocity trade (answers ~934).
5. "What must hold: a coasting body's own blocked zone moves with it" (12-23, the read after "Whichever makes sense physically. Bodies are sources?").
6. "Everything is aggregate effect" (12-26). Ordinary bodies are dim (spec/dim-bodies.md).
7. Locality (12-27): "nothing should overlap or be dependent, local fully". Every ray steps once on its own, and nothing is carried along with another's move.

Read together, items 1–6 describe a body that is **a pattern made of the same rays as everything else**:
- its mass is its internal turning;
- its clock is its internal motion;
- its momentum is the net heading of its rays;
- its motion is the pattern's motion, not a label's step.

Item 5 says its zone must go with it. Item 7 says nothing may carry that zone except the rays themselves.

**The engine's body satisfies none of 1–5.** It isn't made of rays, it has no internal motion, its momentum isn't a heading, and its zone is left behind because only the label steps.

### 1.3 Why moving-body-as-the-rules "coasted" and §10.20 doesn't
They are **different engines and different bodies**. `mover.c` (2026-12-20) differs from the current engines in three ways:
1. **A different vacuum.** It is a mean-field (field-level) solver of the older heading-keeping vacuum: its own creation formula and pair trades, no own-ways, no charge package. It is not the current Field/Kernel.
2. **A driven body.** The body's position is prescribed (`v0`, `ac`) and the code only *measures* the fold pull and recoil on it. "Coasts" there means "the measured push on a body moved at steady speed averages to ~0 at 48 and 84 ways (not at 24)". No body was ever integrated freely.
3. **Two moves that G doesn't have:**
   - `Source.spare` (send nothing on a step), which §10.20 found to be a rocket, 10–60× worse in the current engine when used without the swap;
   - `SW=1`, `Vertex.swap`: on a step, the body's point and the point ahead **exchange their whole ray states**. That is exactly "the blocked zone moves with the body": the hole's surroundings are carried along, so there is no lag to push it.

So the 12-20 result was coasting bought by the swap, and the swap is what the user excluded on 12-27 (one point's rays carried with another's move). Under the current rules, the thrust is **the lag of the zone the swap used to carry**: §10.20 found the lit share 1.5% higher ahead than behind at β .45, and the edge two-point state carries the rest.

The two results don't conflict. Together they say: **the zone has to move with the body, and with the swap gone, only the rays themselves can move it.** That is item 5 plus item 7, and it leads straight to a pattern body.

## 2. Literature: what makes a pattern coast, drag or self-propel

### 2.1 Le Sage, the closest historical twin of G's gravity
- Fatio and Le Sage got 1/r² attraction from shadowing of a corpuscle flux.
- It was abandoned because the same exchange gives moving bodies a **velocity-dependent force**:
  - Newton's own objection: drag would make orbital deviations that were never seen;
  - Maxwell and Poincaré: heating and drag;
  - Feynman's lectures drop it because it predicts drag.
- Fatio's own escape was to make the drag as small as wanted by thinning the medium and speeding it up. That needs a carrier far faster than the bodies, i.e. β → 0.
- (Wikipedia, "Le Sage's theory of gravitation" and "Mechanical explanations of gravitation"; Mathpages, "Historical assessments of the Fatio–Lesage theory"; Aronson's history is the cited primary source.)

**G is a Le Sage mechanism with the sign of the velocity term reversed.** The pull is the kick toward folds, i.e. toward where the vacuum is absent, so a moving body's lagging wake gives thrust rather than drag. Le Sage's verdict carries over: in a medium with a rest frame, *the gravity carrier and the velocity force come from the same exchange*, and you cannot keep one and kill the other by rewording the exchange. §10.27 rediscovered exactly this.

### 2.2 When a medium with a rest frame gives no drag on uniform motion
- **Einstein–Hopf and the ω³ spectrum.**
  - A polarizable particle moving through a fluctuating field feels a drag ∝ v·[ρ(ω) − (ω/3) dρ/dω], which vanishes only when ρ ∝ ω³.
  - That is the Lorentz-invariant zero-point spectrum (Boyer's stochastic electrodynamics). It looks the same in every inertial frame, so there is no velocity force.
  - (Wikipedia "Einstein–Hopf drag"; Boyer's SED; the 2017 history arXiv:1711.04179; Einstein–Hopf friction, arXiv:2006.15375; caveat on self-consistency, physics/0105054.)
  - **QM-9 (§10.23) measured that our vacuum has no ω³ branch:** a damped conserved heading current and a white density spectrum. So the vacuum is not frame-blind. **Any body that exchanges heading with it must feel a velocity force.** The thrust is that force with the wrong sign, and the crossing drag is that force with the right sign but no size control.
- **The Landau criterion.**
  - A body moving through a medium can lose momentum only by creating excitations with ε(p) < p·v. So v_c = min ε(p)/p.
  - Superfluids coast below v_c because the phonon and roton branch has min ε/p > 0. A normal fluid, whose overdamped diffusive modes have ω ~ −iDk², has v_c = 0.
  - **Our vacuum has no gap.** §10.23: heading is a conserved *diffusing* current, and the lit share relaxes in a tick. Its modes are hydrodynamic and overdamped. So **v_c = 0: no pattern coasts drag-free by a Landau mechanism.**
  - A gap would need a propagating branch with min ω/k > 0 (e.g. a sound mode at c_s and no slower excitations). That is a measurable vacuum property (test T1). As measured, the answer is no.
- **d'Alembert's paradox and Stokes.**
  - In an ideal (inviscid) fluid a uniformly moving body feels no drag but has an added mass. In a viscous one it feels Stokes drag 6πηRv.
  - The drag per mass then falls as **1/R²**: big bodies coast, and small ones are Brownian.
  - Our vacuum transports heading diffusively, so it is viscous. The useful consequence for a *pattern* body is that its drag per mass would fall with its size (surface exchange against volume mass). That is the opposite of the label body, whose thrust per mass is the same at every size (§10.19).

### 2.3 Patterns that move: CA gliders, discrete kinks, dislocations
- **Life's glider** moves at c/4 diagonally. Its momentum is pure pattern motion: no cell moves, the pattern is re-made displaced. Gliders are fragile in noise: random debris destroys them. That is the general fate of non-topological CA particles in a churning background (from memory; standard).
- **Frenkel–Kontorova and discrete sine-Gordon kinks** (Peyrard & Kruskal, Physica D 14, 88–102, 1984, DOI 10.1016/0167-2789(84)90006-x, as reported by later citing works).
  - In the strongly discrete regime, moving kinks **radiate, lose memory of their initial velocity and approach preferred velocities**.
  - In the near-continuum regime the Peierls–Nabarro barrier, and the radiation it drives, are exponentially small in (kink width / lattice spacing). Wide kinks coast almost perfectly and obey continuum Lorentz kinematics.
  - This is our situation exactly: one-point bodies on a lattice "lose memory of their velocity" and run to a preferred speed (β\* ≈ .2–.8).
- **Dislocations** (Frank 1949; Eshelby 1949).
  - A moving screw dislocation is Lorentz-contracted, with the transverse sound speed as "c", and its energy grows as E₀/√(1−v²/c_s²). It can't be pushed past c_s.
  - Relativistic kinematics, the mass/velocity trade, emerges for a *defect of a medium* with a rest frame, provided the medium's own wave equation is Lorentz-like at that scale.
  - (gr-qc/0011064, gr-qc/9612061, hep-th/0104237; caveats in 0904.4578 and 2009.00167.)

**Lesson.** The two known ways a pattern in a medium with a rest frame gets inertia and a √(1−β²) law both need the body to be **a defect or soliton of the medium's own field** (kink, dislocation), and drag-free motion needs it to be **wide against the lattice**. A label stepped by edge kicks has neither.

### 2.4 Motion as internal turning: checkerboard, telegraph, quantum walks
- **Feynman's checkerboard** (Feynman & Hibbs 1965) and **Kac's random flight**: a particle that always moves at c and flips direction at rate a obeys the telegraph equation. It is ballistic at short times, diffusive at long ones, and its analytic continuation is the 1+1 Dirac equation. (Gaveau, Jacobson, Kac & Schulman, "Relativistic extension of the analogy between quantum mechanics and Brownian motion", PRL 53, 419–422, 1984; the 3+1 extension is harder, as later Oron & Horwitz note.)
  - **Mass = turning rate.** At rest, the motion is all internal (zitterbewegung). Velocity is the bias between the two directions, and proper time is the number of turns, which goes as √(1−β²).
  - This is items 1–4 of §1.2 almost word for word: everything moves at c, mass is turning, the clock is the internal turning, and a moving body turns less (move-or-emit).
- **Quantum walks and QCA** (Bialynicki-Birula 1994; Meyer 1996; Bisio, D'Ariano & Perinotti 2015–17, from memory): Dirac and Weyl automata on a lattice give exact light cones and deformed Lorentz symmetry. A massive walker's group velocity is < c, from internal coin mixing.
- **Consequence for us.** "Rays always at c (heading kept) + something that turns a pair of rays while keeping their total heading" is a checkerboard body. G's /t trade (a pair a+q → e+f with o_a + o_q = o_e + o_f) **conserves heading exactly**. A closed set of rays whose only internal interaction is /t has a net heading that no internal process changes. That is the first law, exactly, for the isolated pattern, with v = |Σ heading| / (number of rays) < c. Its mass would be the share of its motion spent turning.

### 2.5 Holes in driven media, and the arrow
- **ASEP and TASEP second-class particles** (a marked defect). The defect rides the medium's characteristic velocity 1 − 2ρ. In a rarefaction fan its speed is random, uniform on [1−2λ, 1−2ρ] (Ferrari & Kipnis 1995; Mountford & Guiol, math/0505216; Ghosal, Saenz & Zell, arXiv:1903.09615).
  - Lesson: **a hole in a medium with a current does not stay put. It moves at a speed set by the medium.**
  - Our β\* (a speed fixed by brightness and the vacuum, not by the start) has that signature, which suggests the moving body's wake is acting as a local current.
- **Active Brownian particles** (Romanczuk et al., EPJ ST 202, 1, 2012).
  - A self-propelled particle with an energy depot has *negative friction* at low speed and a stable cruising speed. It has a stable rest only below a pumping threshold.
  - **Negative friction is impossible for a passive object in an equilibrium bath** (fluctuation–dissipation). So a thrust on a b 0 hole means the bath is not in detailed balance (G's vacuum is driven: /2 creates, /1 annihilates, with no reverse pairing), or the hole's update rule isn't a passive coupling (the label is moved by a non-ray rule).
  - This is testable (T2).

## 3. What this means

1. **Inside "body = label stepped by edge kicks", the first law can't be saved without losing gravity.** This is now shown empirically (§10.20–10.27) and matches Le Sage's two-century record. Further rewordings of /1 at the edge, or of /S.1, or added crossing drags, are **not worth running**. I recommend marking the family "not useful" with this reason.
2. **The vacuum is not frame-blind** (no ω³, §10.23) **and has no gap** (diffusive heading). So *any* body that exchanges heading with it feels a velocity force. Coasting can only come from:
   - (a) **size**: a pattern body wide against the lattice, whose velocity force per mass is suppressed by surface/volume (Stokes) or exponentially (Peierls–Nabarro);
   - (b) **topology**: a body that exchanges heading with the vacuum only through a few joins (the closed space), so its exchange is small and symmetric;
   - (c) **the vacuum**: change the vacuum so its fluctuation spectrum is frame-blind (ω³). That is a rule change to G's creation, and much larger than a body change.

   (a) and (b) need no rule change, only a different body.
3. **Gravity on a pattern body has to be re-derived, not inherited.** With no label there is no edge kick. A pattern of rays falls only if the vacuum's asymmetry near a source turns its rays' net heading toward the source, through meetings and trades. In heading-keeping G that is what /t and /1 do to ordinary rays near a source. Whether the result is attraction, and whether it is universal (WEP: the same for every pattern), is **the open question this reframing creates**.
   - A pattern body that coasts but doesn't fall is no better than the label.
   - One hopeful sign: the intact nucleus (a closed space) already shows a 1/r² heading field outside it (hyd §29.1: +2400 to +2600 outward heading flux per shell, constant from r 2 to 11), so a closed-space body *sources* gravity without a label. Whether it *responds* to gravity is untested. Hyd §35.3 (E2) is undecided: the rays' noise floor is about 0.01 a tick, and the field needs the S³ join, which isn't checked yet.
   - **A caution against the user's picture:** the intact nucleus "does not change at all": 1440 closed ways lit every tick, with 0 changes and 0 advances (hyd §28.4). So it is a mass with **no internal motion**. That means no clock (it can't redshift by its own rate) and no turning. It satisfies item 2 (polarity held) but not items 1, 3 or 4.
     - Only a broken nucleus ticks (20–42 closed ways change a tick).
     - A body that is "a region of turning" with an internal clock would have to be a closed space that is **not** frozen, e.g. one with a steady internal circulation that keeps every loop whole.
     - T5 should be run on both the frozen intact nucleus and the best ticking (circulating) closed space available. Only the second is the user's body.
4. **The user's statements in §1.2 fix the target.** Momentum is the net heading of the body's rays; the clock is its turning count; mass is the share of motion spent turning; the zone moves because the rays that make it move. This is checkable without new syntax: every quantity is a sum over rays.

## 4. Concrete tests (as harnesses, not rules)

All are scratch only, on both levels where the level exists, read at the plateau, in big boxes, with sources on grid points.

- **T1. Does the vacuum have a Landau gap?**
  - From §10.23's S(k, ω) data, extended to the transverse and longitudinal heading currents: fit each branch as ω(k) = c_s·k − iΓk² against pure diffusion −iDk².
  - Report min Re ω/k over k, and Γ.
  - Expected from §10.23: no propagating branch, so v_c = 0. This settles route 2(c) against 2(a)/(b) on data.
- **T2. Is the vacuum in detailed balance?**
  - Measure the time-reversal asymmetry of cross-correlations, C_AB(τ) − C_BA(τ) for A = lit share and B = heading on neighbouring points; or the entropy production of a small box by the Kolmogorov loop test on its state graph (box 4, QM-11's harness already enumerates next states).
  - Nonzero means negative friction on passive objects is allowed, and the thrust is then the vacuum's own drive, not a coding error.
- **T3. The isolated pattern: does G's own /t give a checkerboard body?**
  - In a **dark box** (no creation, or creation off as a pure control; this is not the physics claim, it isolates the pattern's own law), search small ray sets on EVEN24 and ways-48 for configurations that recur displaced (period P, shift d, |d|/P < 1) under /c + /t + /1.
  - Report: does any exist? Its v, its Σ heading (it must be conserved exactly), and its "turning share" (trades per ray per tick).
  - Check the checkerboard prediction that the trade count over a period falls as √(1−v²) for patterns of different v but the same ray count.
  - This is the clean test of "mass = turning, clock = internal update" with G as written.
- **T4. The same patterns in the settled vacuum.**
  - Lifetime against vacuum hits, the glider-in-soup question.
  - If they die in ~1/ρ ticks, non-topological patterns are not bodies here, and the body must be topological (T5).
- **T5. A moving closed space (the main test).** The intact nucleus (twin 600-cell joined to the ambient space) is already a mass with a 1/r² heading field.
  - **Minimal engine support (test harness only):** the joins as an explicit list of edges (ambient point x_j, interior point y_j). The harness may **re-point the ambient end** of every join from x_j to x_j + e at chosen ticks.
    - Rays that sit *on the join edges* move with them, because they belong to the edge.
    - No ambient ray is moved and no point's state is swapped. The 12-27 locality rule holds, because only the joins (the space's own connections) change.
    - Graph-local, as the user allows for arbitrary joins.
  - **T5a, driven.** Re-point the joins every k ticks (β = 1/k, 1/2k …). Measure the heading flux through the joins (heading entering the closed space − heading leaving, per tick). That is the velocity force on a closed-space body, and its sign (drag or thrust) and size per mass. Compare with the label body's thrust at the same β and mass.
    - Expected from §2.2: a drag (positive friction) if T2 shows near-equilibrium, and its per-mass size should fall with the closed space's size (try 120 and 600 points per twin; a smaller polytope if available).
  - **T5b, held pair.** Two closed spaces at R 8–20, held. Measure the heading flux through each one's joins against R. Is it attractive, ∝ R⁻², and the same per mass for closed spaces of different size or brightness (WEP)? This is the "does a pattern body fall" question of §3.3. Without it T5a is moot.
  - **T5c, free (candidate join-motion readings, to show the user, not to adopt).** Let the joins move by a local reading of their own rays, permuted:
    - (i) a join's ambient end steps one point along the heading of a ray that passes through it from inside to outside (a recoil-free hand-off of position, not momentum);
    - (ii) the joins step together when the interior's net heading, counted from its rays, reaches a whole step's worth, with that heading's rays re-entering on the new side.

    Report coasting (does a given interior heading keep a steady speed?), the first law's error per tick, and whether (i) or (ii) needs any count beyond the rays themselves. The user has asked for dynamics without stores, so (i) is preferred if it works.
- **T6. Le Sage bookkeeping on the label body (one run, to close the family).** Integrate the label body's thrust-per-mass γ₋ and gravity's pull-per-mass g at the same b and R, and report the "Fatio ratio" γ₋·v/g at orbital speeds v² = gR.
  - Under A both scale with b, so the ratio is b-free. That gives the number the article can state: how much faster than orbits the vacuum would need to be for the label body to work.

## 5. What would settle it
- **T1 + T2** decide whether any drag-free route through the vacuum exists (no gap and no detailed balance closes 2(c)).
- **T3–T4** decide whether a ray pattern can be a body at all in G.
- **T5a + T5b** decide whether the closed-space body:
  - coasts better than the label (drag, not thrust; per-mass drag falling with size);
  - and still falls (1/R², the same per mass).

  If both hold, the label body and /S.v `x.move` can be retired in favour of "a body is a closed space whose joins move with its rays". That would close dynamics.selfpush, a free body and drag together. If T5b fails, the pattern route has the inverse problem to Le Sage (coasting without gravity), and the honest article line is that G's gravity needs a carrier frame-blind to the body's motion (2(c)).

## For the researcher: the brief (ranked)

1. **T5a and T5b on the intact nucleus** (frozen) and on a ticking closed space if one can be held whole, rays and field. The field needs the S³ join in Field checked first (hyd §35.3). On the rays, use enough seeds to beat the 0.01-a-tick floor.
   - Add an explicit join list, and a harness hook that re-points the ambient end of every join (rays on join edges go with them; nothing else moves).
   - Driven at β = 1/20, 1/10, 1/5: the heading flux through the joins per tick, against the label body at equal mass and β.
   - Held pair at R 8, 12, 16, 20 in box ≥ 52, read at the plateau (§10.25's lesson: R 20 needs ≥ 700 ticks): the flux toward the other against R, for two twin sizes if possible.
2. **T1**: fit ω(k) of the heading-current branches from S(k, ω) (box 32 periodic, 256 ticks). Is there a propagating branch, what is min ω/k, and how do its damping and diffusion compare?
3. **T2**: the time-reversal asymmetry C_AB(τ) − C_BA(τ) in the settled vacuum, or the Kolmogorov loop test on box 4's state graph (QM-11's harness). Nonzero means the vacuum is driven, which explains the negative friction.
4. **T3**: in a dark box, search ray sets of 2–8 rays on EVEN24 and ways-48 for displaced recurrences under /c + /t + /1. Report v, the conservation of Σ heading, and the trade count per period against √(1−v²).
5. **T4**: the best T3 patterns in the settled vacuum, and their lifetime.
6. **T6**: one number, the Fatio ratio of the label body at orbital speed under A.
7. **T5c**, only if T5a and T5b come out right: the two join-motion readings (i) and (ii), free coasting. Show the user before anything goes near the rules.

**Not worth running:** further /1-edge or /S.1 rewordings, or crossing drags, on the label body (§3.1).

**Ask the user** (when T5 has data): is "a body is a closed space whose joins move with its own rays" their body, given item 1 (a region of turning) and the 12-27 locality rule? If yes, `/S.v x.move` would be replaced by a join rule, which needs Ray spelling for join edges ("part a link" / "a link struck by a fold" were already offered for the cut, and the user said spellings are fine if they stay local).
