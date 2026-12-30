# What the user has already answered (read this before asking anything)

Every answer the user has given about how the model works, taken from all sessions in this project (2026-11-20 to 2026-12-22)
and from the Physics page they wrote (`orbitmines.com/src/routes/Physics.tsx`, section Gravity). Quotes are verbatim, with dates.
Under each answer: how it is applied, and where it was run. **If a question is answered here, do not ask it again.** If something
seems not to work, the reading of these answers is wrong, not the answers: permute readings (below) until one works.

Companion documents: `spec/gravity-and-rotation-curves.md` (what was run and what failed, in full), `_todo_/gravity-readings/README.md`
(every reading with scripts), the editor's projects Gravity 1-7 (physics.orbitmines.com).

## 1. How to work

- **Derive, never state.** "DERIVE from the rules, not assert them" (11-20). "I dont care WHAT it is it needs to be properly derived from
  the rules ... stop stating/hardcoding stuff" (12-01). "Literally nothing [assumed], fix it all" (12-01). "make sure they're all
  computations" (12-02). Every theorem through the prover (Prove.ray / Inferences.ray), from the rules.
- **No new rules; everything falls out.** "All these alterations need to not be new rules but fall out" (12-20). "No vacuum and sources
  rays should be intrinsically linked ... no new assumptions" (12-18).
- **Fully local, an automaton.** "order shouldnt matter right, it should be fully local" (12-10). "Is this an ordering issue of which
  rule comes first? The whole point is that it's local and it's decided based on the state of the current world. As if an automaton.
  Fully local, no dependence on other things" (12-21). "Whichever one is local ... each point separately does something" (12-10, U1).
  "No needs to be totally local ... [a body] should allow to be affected by its own rays for instance a torus" (12-18): no ray owners.
- **All levels agree.** "everything needs to agree discrete, continuous & derivations/theorems everything" (12-08). "the continuous one
  should agree with it totally and should also be tested. But it needs to be properly derived from that discrete setup" (12-21).
  Earlier "Dont test on the discrete world it doesnt work" (11-25) is superseded by "Fix the discrete dynamics properly such that it
  agrees with the continuous medium" (12-08).
- **Permute when unsure.** "whenever you dont know which one run a permutation only if both work come back to me" (12-02). "Run
  permutations see what works, make a full pipeline, work only when all my requirements are met" (12-19).
- **Check the measure.** "check whether your measures are even correct" (12-19). "always check the way in which youre checking it" (12-21).
- **Never a lattice model** to choose between: "we NEVER actually run a lattice model" (11-30). DEG is dynamic and local: "AXES would
  be localized too ... DEG is dynamic" (11-20, 11-26); "DEG shouldnt matter for the shape right? only for the scale ... keep it in such
  a way that 8 falls out for now" (11-26). Folding changes DEG (11-24).
- **Sizes:** "It will always grow incredibly fast just allocate at the beginning and cut off" (12-08). The tick's length: "Can be much
  smaller, dunno. It's undefined" (12-20). Do not ask either again.
- **Repo habits:** commit each step, short message, no Co-Authored-By (11-20, 11-25). `[TODO]` before paragraphs written into
  Physics.tsx (12-01). Visuals: pictures not graphs, no text, three variants for the user to pick (12-03).
- **Scope (12-22):** "XOR shouldnt be your concern now, youre dealing with full gravity only." Work on G. After an edit the world
  always plays from tick 0 (12-22).
- **Follow along:** tests run visibly in the editor, each its own project; the user's page follows (12-21, 12-22).
- **When asked to work on:** keep going until every requirement is met (12-19 .. 12-22): Newton, GR, flat rotation curves, coasting,
  discrete = continuous, derived through the prover, put into .ray once everything works (12-21).

## 2. The rules, as the user describes them (Physics page)

- G/1 Annihilation: "When two rays meet, they annihilate, leaving a single neutral spatial point behind." The two points fold into one.
- G/c Movement: "A ray propagates always at c-bar. And refracts on a previously annihilated (G/1) point" - a folded point has more ways
  out. Refraction is real: "the direction comes from a specific place, which connects to a specific ray and opposite side, nothing should
  need to be jammed or count. Everything should be able to move freely" (12-08). Light bending is that refraction (11-26).
- G/2 Creation: a point with nothing on it creates on all its ways, and hands back what it holds: "yes good always hands back" (12-08).
  "Shouldnt it be whenever anything is lit on the current loc [it] is not [creating]?" (11-20).
- G/S.1 Emission and G/S.v Transport. "Ok this waiting to move bit isnt right it should always move" (11-20). Mass "is simply how many
  of these rays we're able to emit from a source ... how often per tick we would emit a ray" (page; "emission is just l.m", 11-20).
- G/S.2: "The default (inaccurate) setting is that a source is totally transparent, and its inner body works the exact same as the
  vacuum" (page): a body's points create like any other.
- A source "is locally steered towards where local space around it is most annihilated" and "remembers its momentum" (page). In G.ray
  "/S.v carries it where the folds of its own point lead" (page, compiled part).

## 3. Why there is gravity (the page's three facts, repeated by the user)

1. "An empty vacuum is out of phase with the emitted rays by a source. On a tick, the vacuum is either creating (G/2) all its points. Or
   then the next tick annihilating (G/1) all of them. Rays sent out by a source, fall in between that dynamics."
2. "Rays occupying spatial points, prevent them from handing back annihilated (G/1) space back to the vacuum ... This interaction ensures
   the space stays annihilated, which causes rays to refract (this refraction is necessary to achieve a spherical gravitational pull in
   a discrete setting)."
3. "Taking those two facts together, a discrepancy in the vacuum spreads at c, which we could call gravity."

The user on these, repeatedly:
- "it is the fact that there are rays on folded points which prevent folding back and the disturbance traveling through the vacuum dont
  let me repeat myself again" (12-21).
- "This follows out of the dynamics of the rules" (12-21) - do not ask for another mechanism.
- "In the XOR reading there will be actual dynamics there, but for now that's the right reading [every rule reads the tick's state,
  the automaton] except for the fact that the presence of those rays will disturb that perfect vacuum" (12-21).
- "the vacuum is always dynamic, all of it should follow from the dynamics" (12-20).
- "Ingest properly my descriptions ... reread the physics projects description in orbitmines.com" (12-21).

Applied: creation read as an automaton is the editor's word `was` (`x.rays.every(r => !r.active & !r.was.active)`); started all lit it
is exactly fact (1)'s beat, on rays and field (Gravity 7). Measure HELD space (a point folded, tick by tick), not swallow events.

## 4. Sources

- Linked to the vacuum, no separate kind of source ray (12-18). A body may feel its own rays (torus, 12-18).
- "I mean it literally is how a source, needs to be defined, something happens to its boundary when it interacts with the vacuum such
  that this falls out as per the square root. Just deduce what that should be" (12-20).
- "It's probably the way it interacts at the boundary with a source that isn't right. Perhaps a source that spans more than just a
  single kind of connection of nodes perhaps multiple" (12-20).
- "It's the vacuum at the boundary with the source if it would expand if it was at an actual boundary, but not that additional
  interaction is acceleration, and that compounds recursively ... this is why there would be a recursive term in the newton equation"
  (12-19). Check reasons: "the size of the ball of vacuum ... or the surface area of the body, or any number of things check them all".

## 5. Motion, inertia, GR

- "GR can be achieved by considering the movement/emitting tradeoff - Whenever one moves, one cannot emit (at least in the direction of
  movement) therefore standing still on a tick allows one to emit" (11-25). "S.v should by the tradeoff of moving vs stopping give GR"
  (11-26). Light: "Light would always move at c. The bending is the refraction" (11-26). Built: the HELD metric, A = 1 - r_s/r, A·B = 1.
- "in acceleration right the increased velocity makes one interact with more rays from the outside right, try that idea" (12-03).
- "my guess would be the relative movement just placing/removing stuff in front behind see other sessions for more detail" (12-03).
- "You need to think in acceleration not velocity right so the 1/R^2 for that one solution is actually 1/R maybe, verify that" (12-19).
- "Shadow is black holes?" (11-26); "the shadow mismatch might be intentional" (11-30).

## 6. Rotation curves, a0, the cosmological side

- "At the boundary of matter ... or the region of influence annihilation happens so space is created. hence the root influence as we
  already should have in the repo. thus rotation curves -> extra gravity. but this isnt actual growth on net, its just what keeps
  everything from collapsing" (11-25).
- "creation at the edges of the fields of mass is what does it: potential expansion resulting into annihilation: creating space ...
  continuously solve over it, not stake proofs" (11-25). "Like I said solved over a field properly" (11-25).
- "rotation curves should fall out if you consider that there's more vacuum there, so the closer to mass the more this effect applies
  which is why rotation curves are flat" (12-20).
- a0 is "per meeting": the vacuum's potential growth had no mass been there (gross, not net); sqrt(Omega_L) is that potential growth
  (Nov; built into Prove.ray, see memory gr-and-a0-answers).
- "Empty vacuum grows at the boundaries right that should already be the case and thus yield e?" (11-25).
- Time: "infinite past assumption is the explicit where explicit for mass. this assumption is fine but we need to have theorems like the
  local mass equation m(R) which allows you to put in the time" (12-03). Gravity takes time to propagate: m with R infinite and finite (12-01).

## 7. Decisions already taken (do not re-ask)

- A fold: "A is good" (12-08): the hub takes over the folded point's edges; edges never cut.
- Unfold: U1, each point separately (12-10).
- Turns: spread record (B) won the permutation (12-08).
- Literal rules are the authority; the derivation is wrong where it doesn't count them (12-08).
- Source exits: "It has freedom to decide" (12-03).
- The mass/gravity equation is one equation, spelled mASS, no counts, Newton's structure for Fg (12-01).
- Physics page edits never committed by sessions; G's rule changes are proposed with exact .ray wording first ("Dont change them
  immediately conver with me", 12-19).

## 8. What has been run against these answers (2026-12-22, see gravity-and-rotation-curves.md 6c for numbers)

- The page's beat vacuum = G with `was` creation, started all lit: exact on rays and field. One ray ends it behind a front at c, in all
  24 readings, at any brightness; behind it is the dynamic vacuum. (Gravity 7, ef741b7cc3.)
- In the dynamic vacuum, three readings of "carried where its point sinks" (shell dipole; fold events = `carried: 'is pushed'`; held
  state = S.v's `sinks` as a state): a bright body pushes others away, rays = field; two bright bodies attract on the field only.
  (Gravity 6, 713ce50716.)
- Earlier sessions: straight rays + many ways gives Newton with drag (reading B), freezes in 3D; KEEP lane-trading turn gives a 1/R^2
  stream, no pull on a second body; the record from a perfect vacuum is 1/R but not mass. All in `_todo_/gravity-readings/README.md`.
- XOR with the automaton creation, started all lit (2026-12-22): no beat (alike rays turn back), a dynamic vacuum on which the levels
  agree best of all (lit rays .21-.22, field .213). Field, held-state carry, D 6: a dark body by a bright one -.028 (pushed away), two
  bright bodies -.0007 (polarities 1/1 and 1/-1 identical - unchecked why), -.0025 (mixed sign(z)). No attraction.
- Not yet run: the XOR reading on the rays (the field shows none, above) ("there will be actual dynamics there") with the automaton timing and a perfect start; held space
  under `keeps` with moving bodies; a body whose boundary spans several kinds of connection.

### 2026-12-22, later ("every rule applies every tick"; "recover all gravity things properly derived")
- The beat is not in the rules: it is what an all-lit start does. From an ordinary start G as it runs (keeps, creation on a dark point,
  meetings across an edge) agrees across levels in the vacuum: lit .366 rays / .354 field, meetings .52 / .50 a point a tick.
- Two rays landing on one point from opposite sides (`meets_at_points`, off in G) were added as an editor reading: it splits the
  levels (lit .363 / .384), straight rays split them more (.61 / .35). Not adopted.
- The field over-turned: a keeping turn is a trade made only where the bidder's coin is the highest on both lanes, which the field
  left out. Derived as a win chance (1 - e^-λ)/λ, λ = 3 (W-1)/W · turn · ρ̄ (editor 8d1df629). Then a body's emission spreads alike on
  both levels (flow along a diagonal at 8-12: rays .315, field .327; was .236), and the two-body pushes agree
  (D 6: dark body -.0116±.003 rays / -.0125 field; two bright +.003..+.004±.0035 / +.0059).
- Distance (field, box 64, two bodies lit on every way): along x, between BCC8's diagonals, the pull is SCREENED (.0058, .0026,
  .00085, .00004 at 6, 10, 14, 20). Along a diagonal it is 1/R^2 (.0056, .0038, .0014 at 10.4, 13.9, 20.8: halving R x4.0).
  A dark body is pushed away, screened (-.066 at 7, -.0023 at 13.9). Cause: `keeps` never changes a heading, so a body's rays stay
  in eight beams; G.ray's MOVE as written uses `turns` (a ray handed onto a folded way takes its heading).
- (user: "the sources' points don't stick together in the discrete setting") A body's points scattered on the rays because each
  stepped into the hub its target was folded into (G.ray `Source.ahead` -> `Space.outward`); the field has no hubs, so there it
  moved whole. Editor 3cf9b429: a body steps as one, every point onto the point across, a folded one handed back (as G/2 `unfold`).
  G.ray wording still to be proposed.
- Two bright bodies along a diagonal, D 10.4, box 40: rays +.0012±.0014 (162 seeds x 1500 ticks), field +.0057 - they disagree.
  Cause: a meeting folds only if both points stand and its coin wins at both ends (World.settle). On the rays, vacuum: meetings
  .517 a point a tick, offers .233 (both standing: .451 of meetings, against sigma^2 = .32 if independent), taken .099 (.425 of
  offers, against ~.65 if independent). At a body's edge .14 (dark) / .21 (bright) of meetings push it; the field uses .25. The
  fold contest is correlated (meetings and offers cluster on the same points), so no closure that treats points as independent
  reproduces it: the field needs what correlates, not a factor.
- The fold contest is derived on the field (editor de238075): each point read as a mixture of "created last tick" (stands, every way
  lit, share = what creation lit) and the rest, contest taken exactly (Gauss), standing share carried (lost to folds, handed back by
  creation). Vacuum: standing .594 / .577 rays, folds .1035 / .099. Pushes now agree: dark body, diagonal D10.4 -.055 / -.063±.006;
  x D6 -.005 / -.012±.003; two bright, diagonal D10.4 -.0013 / +.0012±.0014. With the levels agreeing: G's fold push gives NO gravity -
  a bright body pushes others away; the field's earlier pull was the independence closure.
  (2026-12-28, superseded numbers: after the folds were made local and settled at pass end, both levels settle lower - G cube 12 closed: field 1-away .4204, rays .416 +- .008 from t 30; critic W33, 23025211.)
- The page's reading ("steered towards where local space around it is most annihilated", held space): around a bright body the folded
  share falls with distance along a diagonal (field .88, .53, .46, .45, .43 at 5, 7, 8, 10, 12; rays .68, .58, .47, .43, .47; vacuum
  .41/.43) - steering toward it ATTRACTS, along the beams; along an axis it is lower near the body (.25), so there it repels.
- `turns` (G.ray as written; refraction, the page's G/c) instead of `keeps`: the excess is gone by ~7 steps on both levels (screened);
  `keeps` keeps each heading's net count (n_d - n_-d), so it reaches far but only along the eight headings. Neither gives a pull that
  is both long-range and round: refraction that mixes headings loses the net count that carries the reach.

### 2026-12-22 — the heading-keeping trade, in an editor project (user: "put it in a project for now, once you figure out everything replace G.ray")
- Asked which refraction worked before: the README's "turn that keeps the heading" (_todo_/gravity-readings, keepways.c): two lit
  ways traded for two dark ones with the same sum, creation lighting the rays around a point (all or none), a body lighting its own
  rays, on 24 ways (the 12 of (1,1,0) and the 6 of (1,0,0) twice, Σx⁴ = 3Σx²y²: heading carried alike in every direction).
  In the editor (7e94d5ff) as words `trade`, `lights_around`, own-ray emission; project "Gravity 11" (@f89394f282), G.ray untouched.
- One fixed order of trades is not its own mirror image: a lone body pushed itself (.0004 a tick). The rays draw the order anew at
  every point every tick (start, stride, direction); the field reads the trades as what is left once they have all been tried — the
  count and the heading kept, all else spread alike: ρ_d = N/W + o_d·M⁻¹P. Lone body: no self-push on either level.
- Vacuum: lit .1979 field / .195-.200 rays (from .02 and .6), standing .42 / .41. A body's outward flow x R²: field 8.8 → 5.8 over
  R 2-9, rays 8.1 → 6.0 (5 seeds), round to ±12% (axis / (1,1,0) / diagonal).
- Pull on the field, two single-point bright bodies, box 32: .00103 along x at 8, .00108 along (1,1,0) at 8.5, .00081 along the
  diagonal at 8.7, .00033 along x at 12 (x R² .066 / .078 / .061 / .048); a dark body feels nothing; bright .5 + 1: .00063 / .00038.
  Round to ~20%, falls a bit faster than R⁻² by 12 in a box of 32. Rays: being measured on the graphics card (σ .02 a 1000 ticks).
- Found on the way: the editor's graphics card applied only one ray's recoil per body a tick (`(m + 0) - o` hid the add from the
  atomic) — fixed (b72f1712), the card test now checks momentum.
- Coasting (trade model, one bright single-point body, mass 24 from emission, given p = 20 along x): it coasts on both levels at the
  same speed (.6 a tick, the earned-step rule); rays p stays 19-20 over 60 ticks, field p creeps +.023 a tick (0.1%, a slight
  forward self-push, under the rays' noise). At rest the rays body random-walks (p 0 -> 4 over 60 ticks), the field one stays.
- Rays pull, trade model, on the graphics card (200,000 ticks each): two bright bodies along (1,1,0) at 8.5 -.0003±.0007, along the
  diagonal at 8.7 -.0012±.0006 (field +.0011, +.0008) - the rays lean to REPEL, the levels disagree in sign.
- Why not the closure G needed: the field's correlated fold contest keys on `dark` (share created last tick), which G's creation
  writes; `lights_around` does not, so the field ran the independence closure. Feeding it the created share does not help (vacuum
  folds .0575, standing .436 vs rays .049/.41): a point created here lights its neighbours' rays, not its own ways.
- The contest on the rays, vacuum, kernel by kernel: meetings .477 a point a tick (field .470), offers .080 (.083), offers per
  meeting .168 = standing² (independent), folds landed per offer .687 = what one coin beating every rival offer at both ends predicts
  (.683, rivals .86 an offer); ~10% of folds are undone by creation's unfold in the same tick. Field: taken per offer .70. A point's
  ray count is only 10% wider than independent (var 4.18 vs 3.81). So the vacuum closure is 2-6% off, and the sign of the pull
  (~.001 against ~.05 folds a point a tick) rests on that error at a body's edge: to be measured there next.
- Correction (final, 200,000 ticks): two bright bodies along x at 8 on the rays +.0001±.0006 (the -.0025 at 60,000 was noise); bright
  and dark along x at 8: -.0004±.0009 / dark B 0±.0006. So the rays show NO attraction in any direction (x +.0001±.0006, (1,1,0)
  -.0003±.0007, diagonal -.0012±.0006) where the field predicts ~+.001: disagreement 1.5-3σ, not a demonstrated repulsion.

### 2026-12-22 — the trade project's rays DO attract, at a third of the field; G's own `sinks` is noise here; no reading gives flat curves
- The trade project's rays never read the fold state: /c, /4, /t, /2 and /S.1 read and write only `active` (the editor's lowered
  kernels), so the rays are keepways.c's chain exactly and every pull is a reading of that chain at the pulled body's edge. Copied in
  C with 256 worlds in the bits and the fold contest per world as the kernels have it (scratchpad `opus/tm6.c`). Checked against the
  editor: vacuum lit .2006 / .195-.200, standing .413 / .41, offers .0798 / .080, folds .0554 / .055; at a bright body's point (the
  editor's own rays on the card, box 24) meetings 2.85 / 2.83-2.86 a tick, incoming rays .119 / .120 a way, neighbours standing .25 / .257.
- Pull with `carried: 'is pushed'`, two bright single points, ~10^6 world-ticks a seed, errors across independent worlds. The number is
  the contest's own expectation (each offer at the body: 1/(1 + rival offers at both ends), half of it the body sinking), same mean as
  the events, less noise. Along x at 6: +.00061±.00012 (2 seeds; events +.00093±.00018); diagonal 6.9: +.00039±.00017; x at 8:
  +.00026±.00008 (4 seeds); x at 10 (box 28): +.00011±.00011 (3 seeds). FIELD .00188, .00131, .00088, .00052. Same sign, same fall
  (6 to 8: rays x2.3, field x2.1), rays .3 of the field. A dark body by a bright one: 0 on both (rays -.00004±.00013). The editor's
  own rays on the card, box 32, 200,000 ticks, other seeds: diagonal 8.7 +.00064±.00065, x at 8 +.00029±.00061 - a run that long
  can't settle the sign (the -.0012±.0006 above is 2σ off this one). So the rays do not repel: they attract, at a third of the field.
- Where the two thirds go (x at 6, toward the other body / all, a tick): meetings at the body's edges +.0111±.0006 of 2.85 (0.39%),
  offers with both points standing +.0019±.0004 of .71 (0.27%), folds taken +.0012±.0002 of .425 (0.28%). The neighbours toward the
  other body stand less (-.0063±.002, folded into the body more), which takes ~30% of the meeting excess; the coin takes nothing
  more. The field: 1.26%, 1.13%, 1.12%. So the levels part where the other body's rays reach the edge (3x too many on the field), not
  in the contest. Open: at 8 and 10 the standing takes a larger share (offers excess .0008±.0003 against meetings .0060±.0005 at 8,
  .0004±.0004 against .0044±.0007 at 10), so whether the rays still attract far out is not settled by these runs.
- Masses at 6 (rays, 4 seeds): a body of .5 beside one of 1 is pulled +.00063±.00011, the bright one +.00018±.00012; equal ones
  +.00061. Field: .00117 on the dim one, .00071 on the bright one. Not equal and opposite on either level. Field: pull on B goes as
  bA^1.04 (.1 to .01), x5 from .3 to 1 (faster when bright), and as bB^1.0.
- G/S.v as written (`sinks`: the body's point folds like any point, the body handed the way to its hub every tick it is held), on
  these rays: held .982 of the time, ~240 ticks each time (its hub creates .040 a tick, field .039, but holds newer points), so a body
  at rest is kicked a whole way a tick, one direction, for hundreds of ticks. The pull in it, +.0004±.011 at 6 (a dark partner
  .001±.008), is under that noise; the field's estimate ~.008 can be neither seen nor ruled out. (A block estimate, +.027±.005, was
  one long hold: block errors are wrong for this reading.)
- Flat curves: none, in any reading. All of them read a settled chain with one vacuum, so a weak source is answered in proportion
  (field bA^1.04; rays: a dark body 0). A root needs a store with no vacuum level, filled only from the source and emptied in pairs
  (q^2 = x). At a body's edge everything has a vacuum level (lit .20, standing .41, meetings .48, creation .062 a point a tick), and
  nothing is catalysed: folds never act back on rays (trade, creation and movement don't read `into`), and a held point is handed
  back one per creation, not in pairs. So the y^2 = x(1 + y) closing has nowhere to live in these rules; it would need the page's
  out-of-phase vacuum (fact 1), which no reading has kept once a ray is in it.

### 2026-12-22 — the field's trade derived exactly: the levels agree on the pull
- The field read the trade as "count and heading kept, all else spread alike" to first order (ρ_d = N/W + o·M⁻¹P). At a body's
  neighbour the rays have more along the body's line both ways (.36 out / .12 in) and fewer across (.18-.19 vs the even .208):
  second order. The trades keep only N and P (180 of the 531 change which kinds of ways are lit), and tried every tick in no
  one's order they shuffle a point's rays over every way of holding N with heading P: each way then holds a ray at
  1/(1 + e^(a + b·o_d)) (Fermi-Dirac), a and b fixed by N and P (editor commit after 7e94d5ff; card = CPU to 1.5e-7).
- Pull, rays (C copy, trade-tm6.c) / field: x 6 .00061±.00012 / .00044; x 8 .00026±.00008 / .00023; diagonal 6.9 .00039±.00017 /
  .00034; brightness .5 beside 1: .00063±.00011 / .00071 and .00018±.00012 / .00017; incoming dipole at the edge .0098 / .0096
  (was .0210); lit dipole .0134±.002 / .0189. Vacuum unchanged (.1979), no self-push. The trade model attracts on both levels.
- Still open: unequal bodies are not pulled equal and opposite (on both levels), the reach beyond ~10, flat curves (none).
- Mass law (field, trade model, Fermi-Dirac trade). Single points, x 6: the pull FACTORISES, f(pulled, source) = g(b_p) h(b_s)
  (f(.25,.25) f(1,1) = f(.25,1) f(1,.25) = 3.9e-8); h is close to linear (b_s^1.1-1.35), g saturates by .25 and falls (.1 .00031,
  .25 .00057, .5 .00071, 1 .00044; dark 0). Dim bodies of 1/7/19 points (b .1, derived mass 2/12/24), equal pairs at 9: .000006 /
  .000185 / .000918 = 1 : 31 : 153 against m² 1 : 36 : 144. Unequal dim pairs are NOT equal and opposite: the lighter is pulled
  1.5x (12/24), 1.9x (6/24), 2.1x (24/48) harder; fit dp ∝ m_pulled^0.5 m_source^1.1. Cause (Opus report): a body folds its own
  neighbours, so the more it emits the fewer stand to fold with the other's rays. Readings permuted on the field: folds 'all it
  holds' 1.4x, lights 'all it holds' unchanged - neither fixes it.
- Why: self-shadowing. B's incoming dipole at A's edge falls as A brightens (A 0/.1/.25/.5/1: .0229/.0209/.0184/.0150/.0093): A's own
  rays annihilate B's incoming (/1). It vanishes for weak sources, and the field then gives Newton (19-point bodies at 9): .01/.01
  1.45e-5 each; .02/.02 5.53e-5 (x3.8, m² x4); .01/.02 2.91e-5 / 2.73e-5 (x2, product law, A/B 1.07); .005/.01 7.2e-6 / 7.4e-6
  (.97). Equal and opposite and a = G m_other / R² in the dim limit; the departure at higher brightness (A/B 1.27 at .01/.04,
  1.5-2.1 at .05-.2) is self-shadowing, a nonlinear correction from the rules. Rays not yet checked in the dim limit (tiny pull).

### 2026-12-22 — "Switch everything to it": G is the trade model (main, physics.orbitmines.com 93d73e62, 06e5420d, 717e2307)
- The user: "Do all that like I said full derivations. Meeting all requirements except rotation curves. Switch everything to it.
  Make sure they work without regenerating the full galaxy simulations. EVERYTHING in this new setup I expect the old setup to
  just be part of this editor properly."
- G.ray, as written now: /1 `x.ANNIHILATE` (unchanged); /c `MOVE = { leaving.grow if steps == None; hand(steps) }`; /t
  `x.trade`; /2 `CREATE = { if lights_around { unfold } }`; /S.1 `out := x.ray` (the body's own ray); /S.v `x.move`. /4 is gone:
  a pass that hands lands when it is over (World.land). `World.pushes`: a body's point is pushed toward what would swallow it,
  never swallowed. Lattice EVEN24. New words (Space.ray, Source.ray, Geometry.ray; README §4): `trade`, `lights_around`,
  `behind`, `Source.move`, `Geometry.trades`. The editor's G.ray has the same rules in its words (`x.unfold if x.lights_around`),
  its as-written reading is `is pushed`, its G presets are EVEN24 and start a fiftieth lit.
- From a perfectly empty box the beat never melts, on every level (all lit, all meet, all relit: nothing breaks the symmetry);
  any random start melts it.
- Agreement, the vacuum's lit share: Reading.ray closed form .19787 (per point DEG (1-ρ)^4 (1-D(1-T))^(DEG/2-1), D = T = (1-ρ)²,
  ρ after /1), editor field .1979, editor rays .1992±.0012, the interpreted Ray reference .2011±.0024 (5³ box). Pass by pass
  the field is exact only before the first meeting: after /2 from a random start rays .368, field .389 (independent closure)
  or .337 (facing pairs never both lit) - the trades partly undo /1's pairing; the settled vacuum agrees (test).
- Films: rule.movement, annihilation, emission, transport and space.expansion are the editor's world frame by frame; rule.creation
  lights the same rays every tick but the editor draws a point made at the line's growing end one lane later (open). The six
  films are re-rendered on main, uncommitted, for approval. The panel films (gravity.rain/rest/pass/pull, solar.inner) and the
  galaxy films are drawn from the old recursive aggregate law and cannot be regenerated from these rules; their editor presets
  run the same scenes live on the trade model.
- Theorems: the prover runs (its premise checks now follow what the rules call - a fold is a way, and a heading leans, only
  where a step draws a turn). 2 of 77 answers unchanged, vacuum.equation/rays/space/recession re-read with the new creation,
  71 have no law: the chain (vacuum.occupancy … gravity.full, rotation.curve, galaxy.*) is built on `turns` and the fold record
  refracting rays, and the trade refracts by a shuffle the prover's algebra does not carry yet. The measured law in its place:
  F_A = G m_A m_B / R² · S(m_A), G ≈ 2.1e-4 per tick (lattice units), m = emission, S → 1 for dim bodies (self-shadowing) -
  not recursive, no flat curves. Deriving it in the prover is the next step.

### 2026-12-22 (night) — flat rotation curves searched on the continuous level: none, and why no rule of this kind can give them (scratch `curves/`; editor projects Rotation 1-3)
- Asked (user): "figure out flat rotation curves based on all my comments, search and permute and observe the dynamics of the continuous version in the
  editor". Model: the trade project as it stands (Gravity 11/12 rules, /4 gone, Fermi-Dirac field), nothing changed. Field on the graphics card, box 28 with
  its ends joined; every pull divided by Newton's own factor for that box (its images pull back: .95 at 6, .73 at 10, .48 at 12, Ewald sum), so "flat" in
  the numbers below means Newton.
- ONE BODY (mass 24) and one test point (brightness .25) held at each radius, pull a tick toward the body x R^2 / box factor: along x .0222 .0218 .0217
  .0216 .0215 .0212 .0210 .0207 (R 6-13); diagonal .0201 .0199 .0193 .0200 .0202 .0204 (5.2-13.9); (1,1,0) falls from .038 at 4.2 to .023 at 12.7 (near
  field). Newton to 5% in every direction from ~8 on: v^2 = gR falls as 1/R (Kepler). Steady from tick 100 to 3000: nothing builds up slowly.
  Five test points together (Rotation 1, @79c28c9f4a): within ~10-20% of one at a time (they pull each other). Rays (C copy, two bright points,
  earlier runs): pull x R^2 .022+-.004 at 6, .017+-.005 at 8; 12 is out of reach for the rays at this precision, so the rays check is the outflow below.
- A DISC (81 points, radius 5, brightness .05, mass 56; Rotation 2, @fbccb92807), in its plane: .044 .046 .044 .043 .042 at R 9-13 (3 steps from its edge
  .066, the near field); on its axis it rises .026 -> .053 from 4 to 12 as a uniform disc's Newton does. Kepler outside the disc.
  Inside a disc there is no curve to read: a test point within ~3 steps of a lit point is pushed away (the short-range repulsion).
- WEAK END, pull per unit brightness of the body at R 6: .00026 .00028 .00030 .00032 .00034 .00038 .00048 .00059 for b .01 .02 .04 .08 .16 .32 .64 1;
  at R 10: .000078 throughout to b .32, .00016 at 1. Proportional at the weak end (v^2 ~ M), a little more than proportional bright. No root.
- WHAT CARRIES IT: a body's outward heading a point x R^2 is flat beyond R 3 (b 1, field / rays: 1.03 / .97, .99 / .90, .97 / .89, .95 / .93, .93 / .90, .89 / .92 over R 4-9, rays
  60,000 ticks on the card, +-.005 R; b .25: field .15, rays .16+-.015 over R 4-8), proportional at the weak end
  (b .0625 .25 1: .034 .154 .99 at R 5); the lit excess x R^2 is 0 from R 4 on and the standing share is back to the vacuum's .420 by R 3. Permuted on
  the field: the 16 of lights x folds x meets x grows (pull at 4, 8, 11) and five rewordings of /2, /t, /S.1 (a point with nothing on it lights all its ways;
  the same with `was`; no unfold; no trade; emission a step on): none makes the outflow x R^2 or the pull x R^2 rise with R.
- Started all lit with a body in it (b 1, .5, even 0: its point starts dark), the beat melts to the dynamic vacuum (.198) within ~8 ticks (rays, box 10).
- WHY none can (argument, with the numbers above as its checks):
  1. Every rule here draws (coins, the trade's order) and the vacuum settles to one state from any start (lit .198 from .02, .6 or 1). A body's brightness
     b enters each tick's chances as a polynomial, so the settled world, and every pull read off it, is a smooth function of b: pull = b K(R) + O(b^2)
     where the body is weakest. So a root of the mass where the pull is weakest is excluded for ANY rule that draws and settles to one vacuum, not only
     the ones run (the old "a vacuum with its own rays answers in proportion", made general: the vacuum's own noise smooths any root a mean would have).
     A root could only hold over a middle range, far above that noise and below a0, which needs something at the pulled body that keeps count without
     leaking for a long time; none shows in the range measured (pull/b flat to 30% from b .01 to .16).
  2. That leaves flat curves with v^2 ~ M (not the measured v^4 ~ M) from the distance law alone: a pull falling as 1/R needs the outflow through a sphere
     to grow as R, i.e. the vacuum making rays (creation above meetings) in proportion to M/R^2 all round a body. Heading is kept by every rule (creation
     lights both ways of a dark line, a meeting takes two opposite headings, a trade keeps the sum), so the outflow changes only where rays are made or
     taken, and how many are follows the lit density, which a body changes within ~4 steps only. Beyond, the outflow is kept: Newton.
  3. What could escape 1: a vacuum with no draws (the page's out-of-phase beat; in these rules any body melts it, above), a vacuum that never
     settles (grows with the world's age, a0 ~ cH), or one at a critical point (a density not screened). None is in the rules as written. A rule change
     to put one in is the user's to choose; no wording is proposed, as none was found that also keeps Newton, the vacuum and the levels' agreement.

### 2026-12-22 — "I want the whole old setup gone" (main, physics.orbitmines.com 66794718, 39d76efe)
- The user: "Derive everything fix everything let the other session handle the rotation curves. I want the whole old setup gone,
  only this new setup will remain. Still with a pipeline to generate all the code for the different languages, but through the
  editor's setup." Then: "All old visualizations ofc still need to be accessible as preset right", and "They need to 1-1
  reproduce the original films".
- Asked how the 32 films the old recursive law made (gravity panels, solar system, galaxies, Milky Way, Andromeda, collision)
  should reproduce, since these rules cannot make the same frames. The user chose: **same scene, current rules** - each film's
  look, camera and layout ported natively into the editor, run on the trade-model rules (moving differently where the physics
  differs). The six rule films reproduce 1-1 already (native painter, same coins, 0 differences).
- Derivations now in the editor (physics/Derivation.ts, `npm run derive`, derivations/G.md): vacuum ρ = .197869 (field = closed
  form); every rule keeps the total heading, exactly on the rays; a body changes the count only within 3 steps (beyond, a 1/volume
  offset); the outflow obeys Gauss in a wrapped box, Φ(R) = Φ₀(1 − (2R+1)³/N³), Φ₀ constant to 0.37%, linear in brightness
  (×2.014); two dark bodies repel only up close (−2.9e-7 at 6, −5.5e-9 at 8); the mixed term γ(R) gives Newton once the box's
  images are taken out (Ewald): G = 1.24e-4 a tick (m = rays sent a tick), the same at 6 and 8 to 7%; bright bodies fall below
  Newton (0.77× at .25, 0.24× at 1: self-shadowing); rotation curves Kepler.
- Languages: `npm run gen` writes every theory in TS, WebGPU, Python, C, C++, Rust, JS (generated/); `--check` ran them all to
  the editor's hash.

### 2026-12-22 (late night) — "one root was found with a wrong sign": each candidate re-measured on the current rules (scratch `root2/`)
- The user: "there was one root discovered with a wrong sign, any of these might be the candidate but the analysis might be
  incorrect." Candidates from the record: (A) the trade model's "pulled as its root" (09f65ca2); (B) creation per axis, a double
  root at ρ = 1, folds as mass^.5 with light bodies pushed away (12-19, voided as the flat box's smearing); (C) the pulse, a
  far 1/R^2 change that pushes; (D) the 12-01 closing's negative root (algebra); (G) less space made next to mass, where the
  user's picture wants more. All on G.ray as it is now (trade model), CPU field unless said.
- Found on the way: the editor's graphics-card FIELD adds a body's push from all its points without atomics (Field.ts kernel
  `_sinks`, `push[b * 3] = push[b * 3] + …` over points), so a body of many points pushes itself at random: a lone bright ball of
  19 points .002-.006 a tick on the card, 3.5e-7 on the CPU. Single-point bodies and dim bodies are unaffected (19-point dim
  pairs at 9, CPU: 1.4414e-5 / 1.4416e-5 at .01/.01, 2.904e-5 / 2.729e-5 at .01/.02 - the same as before). Bright many-point
  bodies must be measured on the CPU until it is fixed (not touched: editor code).
- (A) Bright bodies of many points, field, box 24, at 8. Pulled: a ball lit on every way, pulled by a point of .1 (the dark-source
  run taken off): dp 1.14e-5 (1 point, mass 24), 5.9e-6 (7 points, 120), 2.7e-6 (19, 240), 1.7e-6 (33, 360), -2.7e-6 (57, 624).
  The more a bright body has, the LESS it is pulled in total: acceleration falls as mass^-1.5 to -2, so "pulled as its root" is a
  single point's saturation and does not carry over to bodies. Against the source's brightness a bright 19-point ball is pulled
  .31, .90, 2.59, 5.27, 13.3 (x1e-6) for .01, .03, .1, .3, 1: power 1 at the weak end. Source side (test point .1, its dark run
  taken off, at 6): pull per unit of emission 4.7e-3, 5.1e-3, 1.1e-2, 9.1e-3, 1.44e-2 for 1/7/19/33/57 points: as mass^1.34,
  above 1. A dark point next to a bright ball is pushed away (-1.1e-3 at 6 by 19 points; grows as about the source's mass
  squared, -1.5e-6 by one point). No root on either side; the weak end is linear. (A) is out.
- (B) Read on the current words as `x.rays.filter(r => !(r.active) & !(r.behind.active)).each.activate` on vacuum points (a dark
  line relights its own two ways). Mean field: ρ' = ρ₁ + (1 - ρ₁)², slope exactly 1 at ρ = 1 - the double root, a marginal vacuum
  (G as written: ρ .1979, slope .26; lighting the rays a step on per line: .705, .36). Rays (editor World, box 16-24): from a
  random start the vacuum fills to the beat and FREEZES (deficit .0668 from .5, .018 from .02, unchanged from tick 80 to 400);
  started full it is the beat exactly. A dark point, a dark 19-point ball, a point of .5, a bright ball: the deficit at R >= 2 is
  the same with and without the body to 1e-4 and its push is 0. Trades cannot act at a full point. So the double root is real,
  but nothing leaves a body: the old mass^.5 was the flat box's interpolation, confirmed on the current rays. (B) is out.
- (C) The pulse: in the current rules the beat melts from any random start (above); in reading (B) it lasts but is frozen with no
  field. Out. (D) is algebra in the old closing. Out.
- (G) Space made and lost (field, box 24, a tick, against the empty box): a point of 1 makes more space within 3 steps (net
  +.0042 at 2, +.0011 at 3, nothing beyond but the box's even +7.5e-6); a bright 19-point ball makes LESS from 2 to 8 (net
  -.0016, -.0015, -.0008, -.0002 at 4-7). Both screened. Out.
- (B) longer and the other way: from .7 lit, 2,900 ticks on the card, the holes at R >= 4 are the same holes, to 4 decimals, with a
  bright ball, a dark point or nothing at the centre: they never move (a hole's partner hops onto the line's other way and meets
  there next tick, for ever). Lighting the rays a step on per line instead (`.for(r => r.steps.activate)`): rays .705 = mean field
  .7047, settled, slope .36 - dynamic but not marginal, so linear. Marginal and dynamic do not come together in either wording.
- Also out on the current rules: the ray NUMBER as a root in an empty outside (G has no empty outside: a dark region is relit in
  one tick) and stray rays as the stream squared (needs the pulse).
- So no candidate, read either way round, gives a root on the current rules. Next: the record's other roots - the ray NUMBER
  round a source in an empty outside (.49-.51, heading-keeping turn) and stray rays as the stream squared (2.0-2.8, pulse) - and
  whether any quantity with no vacuum level (made by the source, lost in pairs) exists in G as written.
- (B) once more, with the step BEFORE the meeting (scratch reading, G.ray untouched: /c, /1, /t, /2 as `if x.vacuum { x.unfold if
  x.rays.some(r => !(r.active) & !(r.behind.active)); x.rays.filter(r => !(r.active) & !(r.behind.active)).each.activate }`, i.e.
  a dark line relights its own two ways, which then step before they meet). Now the holes move: from .5 lit the deficit falls .061,
  .012 at ticks 6, 60 (mean field 1/(2t): .008), the marginal vacuum is dynamic. With a body that does not light (dark), holes are
  made and lost in pairs, and in a closed box their level is EXACTLY a root: q = √(s / 2V), s the holes a body makes a tick -
  a dark point gives s = 5.47, 5.36, 5.36 in boxes 24, 32, 36 (level 2.87e-3, 1.84e-3, 1.55e-3: total held ∝ V^1/2); a dark
  19-point ball s ≈ 300. Against the body's darkness (1 - b) at box 32: level as (1 - b)^.5-.7 from .1 to 1. That is q^2 = x,
  with the root in what a body does NOT light (in a full vacuum, emission is invisible: a body is seen only by the rays it withholds
  - the sign of the mass turned round).
  But the holes do not spread: they run along the 12 (1,1,0) lines undiminished (deficit .045 -> .035 from 2 to 16 on that line,
  .012-.016 off it = the box's level), because a single hole never trades (a trade needs two dark ways at a point) and holes going
  the same way never meet. So in open space a body's holes are 12 beams, linear in s; the root is the closed box's alone. Pull on
  a test point at 6 (box 24, 8 seeds x 3000 ticks): +.0081±.0021 toward a dark 19-point ball (dark test point +.0091±.0025), a
  dark single point 0±.0025; box 32 at 4/8/11: +.0034±.0039/+.0024±.0031/+.0003±.0038 - unresolved, and on beams. Not a round
  field, so not the root of rotation curves either. (Both changes - step before meeting, own-way relighting - would be rule
  changes; not proposed.)

### 2026-12-23 — the withheld-ray root, with bodies of many points (scratch reading of 12-22 late night; `root2/mf.py`, `rprof2.ts`)
- Same scratch reading (step before meeting, a dark line relights its own ways). Open space is copied by lighting the box's faces on
  every way (a lit point fills every hole that reaches it: the rules' own sink). A mean field of my own (`mf.py`: ways independent,
  /1 across an edge, every trade at its coin in random order, /2 per line, /S.1) against the rays (editor World on the card), box 32:
  holes held 192 / 192 (one dark point), 20640 / 20688 (a dark ball of 257 points), 9027 / 9024 (67 points scattered in it),
  3626 / 3632 (22): the levels agree to 0.2%. Without the lit faces holes pile up in the box (the root of the 12-22 entry).
- (a) Not round. A body's holes run out along the 12 (1,1,0) lines and stay there: deficit on such a line 41.67e-3 = 1/24 from 5 to
  14 (one way of 24 dark all along the line), the same for one dark point and for 257, on both levels. Off the lines: the (1,0,0)
  lines get holes only where two beams cross and trade into them (the ball: .026-.023 from 8 to 12, rays; mean field .032-.028),
  (2,1,0) falls to 0 within 8. A single hole cannot trade (a trade takes two dark ways at a point), and holes running apart never meet.
- (b) No root near the body, no 1/R outside. On a beam the deficit does not fall with R at all (R^0) and does not depend on how many
  points the body has (power 0): it counts lines through the body that are dark, as the pulse did (memory: covered lines).
  Holes made: 192, 3626, 9027, 20640 for 1, 22, 67, 257 points: as the lines covered, not the root of anything.
- Brightness: the body's points lit at b. Deficit on a beam (mean field) .0417 / .0208 for a point at b 0 / .5; .0386 / .0218 /
  .0047 for the 67-point ball at b 0 / .5 / .9; holes 9027 / 4789 / 1036: all in proportion to (1 - b). So in this reading the
  effect is what a body withholds, and emitting more makes it LESS: it cannot be read as the page's "mass = emission".
- A disc (mean field, lit faces): 41 or 149 dark points in a disc of radius 7: in its plane the (1,1,0) beams are .0254-.0265 /
  .0417 flat from 7 to 14 (power 0, R^0 again); along x the crossing-beam spill falls as about 1/R^2 from 10 on (x R^2 4.9, 4.5,
  4.9, 4.7 at 11-14 for the full disc). No flat stretch, no root.
- Pull (c), rays, the dark ball of 257 points, lit faces, 6 seeds x 3000 ticks, bright test points (toward the ball +): on the x
  axis at 7 -.0118±.0014 (pushed away), at 10 -.0041±.0020; on a (1,1,0) beam at 7.1 +.0010±.0013, at 9.9 +.0162±.0027; on
  (2,1,0) at 6.7 +.0140±.0015; on the z axis at 9 +.0085±.0015. The same tests with the ball lit (b 1, invisible): all within 2σ of
  0 (largest +.0027±.0013). So the withheld-ray field pushes or pulls by direction and by the point's parity, about .01 a tick:
  no round attraction, so no mass or distance law to fit.
- WHY NOT, in one line: the only root these rules can make is holes in the full (beat) vacuum lost in pairs, and a hole can neither
  turn alone (a trade needs two dark ways) nor meet another hole going its way, so outside a body holes never spread and never
  pair up - the root needs holes to meet, which they do only in a closed box (q = √(s/2V)) or inside the body. Read either way
  round, no candidate in the record gives g = √(g_N a_0).

### 2026-12-23 — a crowd wider than the beams, then G as written (`root2/mkgal.py`, `galan.py`, `prof.ts`)
- Crowd, same scratch reading (step first, own-way relighting, lit faces), box 32: points placed at chance A/(1 + (r/3)^2) out to 12
  (a cored halo, density falling as 1/r^2): 50 dark points (A .05) and 273 dim ones at b .9 (A .3). Levels agree again: hole
  level in shells, mean field / rays, dark .0508/.0487 at 2, .0254/.0250 at 8, .0089/.0088 at 14; dim .0234/.0232, .0133/.0128,
  .0046/.0045. Against what is local, point by point outside the bodies: correlation with the lines covered (sum over the 24 ways of
  "a body point lies behind on that line", times 1 - b, over 24) .56/.52 dark, .85/.83 dim; with √(local production) (darkness in
  a 5-cube) .45/.44, .78/.69; with the production itself .44/.43, .76/.68. The level is .28 (dark) / .48 (dim) of the lines
  covered, and in shells H / lines is flat from 2 to 14 (.37-.45 dark, .48-.58 dim) while H / √prod climbs from .33 to 1.7: once
  bodies are spread the holes still count covered lines, not the root of what is made nearby.
- Pull inside and around the dim crowd (rays, 5 seeds x 3300 ticks, bright test points, toward the centre +): at 6 on +x -.0169±.0023,
  -x +.0085±.0019, +y -.0019±.0028, +z -.0062±.0038, (4,4,2) -.0040±.0024, (-4,-4,-2) -.0176±.0035; at 9.4-10 +.0027, +.0036,
  -.0001, +.0079±.0020, -.0086±.0029. Signs flip between opposite points at the same R: the pull follows the nearby points' beams,
  not the enclosed darkness. No round law, so no rotation curve, in a crowd either.
- G as written (no changes), the CPU field, a dim ball of radius √30 in box 20 at b .001, .01, .1, .5: every quantity the field
  carries (lit, out, held, taken, made, lost) moves from the vacuum by exactly b^1.00 between .001 and .01, inside the crowd (R 0
  and 3) and outside it (R 7): lit excess 7.54e-4, 7.54e-3 at the centre, 4.22e-5, 4.22e-4 at 7; held 2.33e-1, 2.33. Only above
  b .1 does it bend (power .9-1.2). So nowhere in G - around a lone body, inside a crowd, or between - is anything the root of what is
  made. The reason is in the rules: G's losses do go in pairs (/1), but against a vacuum that is lit everywhere at .198 (a dark
  body still holds .1986 inside), so the loss of an excess δ is 2ρδ + δ^2, linear first; and /1 takes the two headings equally,
  so it never removes a current at all. A root q^2 = x needs a species whose own level is zero where it is made, and G's vacuum
  gives none: not around a body in open space, not in a crowd. Its only zero-level species are the holes of the scratch reading,
  which need a full vacuum (not G's) and still never meet outside a closed box.
- Criticality check, G as written (CPU field, ball of radius 4 in box 28, b .01 / .3 / .6 / .9, ticks 150-200): outside the ball the lit
  excess falls with a decay length of 1.3-3 steps (x axis, from 4 to 7), and that length does not grow with brightness; on the
  diagonal it dips below the vacuum at 7 (-.0007 / -.0037 / -.0041). Beyond that the excess climbs again to a level shared by the
  whole box (5e-5, 2.2e-3, 5.3e-3, 9.6e-3 at the far wall), which is the closed box filling with what the ball emits, going as b^1.36
  from .3 to .9, not as its root. So a bright body does not push G's vacuum toward a marginal state: it stays screened in ~2 steps.

### 2026-12-23 — the flat push of a disc of stars on the SQUARE8 plane: real, but the plane's own law (`root2/gal2.ts`, `superpose.py`)
- Setup from main (`gal/pull.ts`): G as written, field on the card, SQUARE8 plane 256, 1500 one-point stars at b .2 in an exponential
  disc (scale 30, cut at 90), start lit .02, burn 600, 300 ticks measured. Reproduced: radial push -2.1e-3 to -3.6e-3 a tick from 25 to
  70, -1.6e-3 at 85-90; the centre (0-15) pushed OUT, +1.0e-2 to +5e-3. The plane's own vacuum is .384 (not 3D's .198); the disc
  raises it to .496 in the middle.
- Not an artefact of the ends or the start: wrapped ends give the same numbers (-1.9e-3 instead of -1.6e-3 at 85); burn 3000 gives
  -3.0e-3 to -3.7e-3 from 35 to 65 and -2.2e-3 at 85. With the stars dark (b 0) or at b .02: +1e-2 in the middle falling to 0 by 45, and
  0 (±5e-5) outside - crowding only: two stars 1-2 apart push each other apart by +4.5e-2. With no disc at all, lone test stars get
  pushed OUT near open ends (+3e-4 at 95, +6.4e-4 at 115); with wrapped ends that goes away. Measured minus the dark disc (star by
  star, same places): -3.6e-3 at 10-20, -3.1 to -3.6e-3 from 20 to 50, -3.0, -2.8, -2.4, -1.9e-3 at 50-90.
- Why it is flat: one point's pull on the plane (one star b .2 at the middle, one test star at d, wrapped, minus the same without the
  star) goes as 1/d^1.1-1.3 from 8 to 32 (diagonal -4.2e-4, -2.0e-4, -7.5e-5 at 8, 16, 32; along the axis 4x weaker, -1.0e-4,
  -4.1e-5, -1.4e-5), steepening to d^-2.1 by 64 as the box closes in. On a plane that is the rays' Gauss law (what crosses a circle is
  kept, so it goes as 1/d): the 2D form of Newton, under which any disc gives a nearly flat pull across itself (g ≈ M(<R)/R). The
  central ball (r 4, b .5) does the same: d^-1.15 from 8 to 16, d^-1.55 from 16 to 32, d^-2.1 from 32 to 64 - the "1/R^2" seen on main
  is the box's steepening. So the flat push is the plane's 1/R law, not the root: in 3D the same rules give 1/R^2 (Newton to 5%).
- What is new: pulls do not add. The pair pull is exactly linear in the source's brightness (b .05, .1, .2, .4: -1.10, -2.16, -4.24,
  -8.34e-4 at 8; .8 gives 1.1x more), but the disc's push is about 1/10 of the sum of its stars' pair pulls (sum -4.6e-2 at 10-20, -1.0e-2
  at 80-90; measured -3.6e-3, -1.9e-3), and the shortfall shrinks outward (measured/sum .08 at 10-20 to .19 at 80-90), so the measured
  curve is flatter than the summed one. Far pull on dim test stars (b .02, ring baseline 3e-6) against the number of stars, 750 / 1500 /
  3000: 95: -1.11, -1.86, -3.13e-4; 105: -.69, -1.17, -1.94e-4; 115: -.43, -.74, -1.21e-4 - as N^.75 at every radius, not N^.5 (the deep-MOND
  root) and not N. It follows the disc saturating its own vacuum: lit in the middle .443, .473, .496, .507 for 375-3000 stars. The test's
  response is linear in its own brightness (b .02 against .2 tests: 8x).
- So on the plane G gives flat-ish pulls for the plane's own reason (1/R pair law) plus a sublinear crowd (screening by saturation), and
  the mass scaling is N^.75 at every radius - no √M tail. A real test of the root needs the 3D lattice, where the card holds 36^3.
- Correction to the entry above. Two things changed under it: "wrapped" is not an end the editor knows (ends are open, closed,
  twisted), so those runs had half-open ends; and main committed a new push (editor 2b15082c, "a body is pushed toward any other
  body's point that would swallow its own") while they ran. Redone on 2b15082c with closed ends: the centre is no longer pushed out
  (b .2 disc: -1.9e-3, -2.2e-3, -5.4e-3, -5.1e-3 at 0, 5, 10, 15; then -4.0e-3 to -3.1e-3 from 20 to 65, -2.5e-3, -2.3e-3, -1.9e-3 at
  70-85); open ends give the same to 2 digits inside, -1.6e-3 instead of -1.9e-3 at 85. The b .02 disc (the crowding baseline now) gives
  -1.7e-3 at the centre, about -3e-4 from 20 to 60, and -5e-5 outside. The +4.5e-2 push between stars 1-2 apart was the old push and is
  dropped. Unchanged on 2b15082c: the pair law (identical to 3 digits), the ball (-1.58e-2, -7.09e-3, -2.42e-3, -5.72e-4 at 8, 16, 32,
  64), the dim-test mass scaling (N^.75), and the shortfall against the sum of pair pulls (measured minus the b .02 disc -4.1e-3 at 10-20,
  -1.8e-3 at 80-90; sum -4.6e-2, -1.0e-2). The same shortfall shows in a compact body: the r-4 ball (about 49 points at b .5) pulls 14.5x
  one point at b .5, not 49x - inner points shade each other, as in 3D.

### 2026-12-23 — the withheld-ray reading in a closed box, where the holes reach their root level (`root2/rprof2.ts`, `mf.py`)
- Pull, rays, box 32 closed (no lit faces), 6 seeds x 3300 ticks, bright test points, toward the body +, editor 2b15082c. Dark ball of 257
  points: on the x axis at 7 -.0117±.0026, -x -.0127±.0021, z -.0148±.0022 (pushed away); at 10 -.0037±.0030, -.0071±.0018,
  -.0052±.0031; on the (1,1,0) beam at 7.1 +.0016±.0015 / -.0003±.0017, at 9.9 +.0157±.0017 / +.0176±.0038; (7,4,0) +.0036±.0018.
  Dark single point: axis at 7 +.0036±.0024, -.0007±.0037, +.0010±.0018; beam at 7.1 +.0102±.0016 / +.0119±.0024, at 9.9 +.0086±.0031 /
  +.0103±.0036; axis at 10 -.0011 to -.0039 (±.003). With the faces lit (12-23) the ball gave x -.0118±.0014 and beam +.0162±.0027 at
  the same places: the box's background holes change nothing.
- Against what is withheld: the mean field holds 48946 holes for the ball and 1628 for the point (30x; the root would give 5.5x), and the
  beam pull at 9.9 is 1.75x - neither. On the beam the point's pull is the same at 7.1 and 9.9 (R^0). So no √s and no round field: the
  pull is still by direction, attraction on the beams and repulsion along the axes.
- How far beam holes reach through the background (mean field, closed, T 1500): background level q .0031 (box 24), .0020 (box 32, a
  dark point); along the (1,1,0) line the deficit falls from .047 at 4 to .033 at 10 (box 24) and from .044 at 4 to .028 at 12 (box 32):
  decay lengths 16 and 17.5. 1/q would be 320 and 500, and would differ by 1.5x between the boxes; they don't. What thins the beam is
  its own wrapped counter-beam (in a closed box the line comes back through the body from the other side, and a dark way meeting its
  opposite is relit - pairs again), not the background: the background holes are too few to cut a beam within a box. Off the beams at
  14 (box 32): x .018, (1,1,0) .028, (1,1,1) .016, (2,1,0) .017 - not round. With the 257-point ball the box fills (level .053) and the
  beam deficit grows outward (.045 at 5 to .10 at 14 on (1,1,0); x .033 to .045): the store of holes, still on the beams.
- So the closed box is where the root lives (q = √(s/2V)), but it is a level shared by the whole box: it neither rounds the field nor
  shows up in the pull, and it cuts beams only over ~1/q, hundreds of steps. It cannot make a per-galaxy g = √(g_N a_0).
- The same crowd test in 3D, G as written (EVEN24, box 28 closed - 32 no longer fits the card with crowds -, editor 1b81662d): N stars
  at b .2 placed at random in a ball of radius 5, 72 dim test stars (b .02) on shells at 8, 10, 12, minus the same tests with no stars.
  Push inward at 8 / 10 / 12: N 25 -1.24e-4, -5.0e-5, -4.5e-5; 50 -2.43e-4, -1.00e-4, -9.1e-5; 100 -4.67e-4, -1.96e-4, -1.86e-4; 200
  -9.10e-4, -3.88e-4, -3.78e-4; 400 -1.49e-3, -6.94e-4, -7.11e-4. Doubling N doubles the pull (1.92-2.04) up to 200, which is N^.98;
  only at 400, with the ball 78% full and lit .33 in the middle, does it drop to 1.64-1.88. So in 3D a crowd pulls in proportion to
  its stars, as Newton has it: the plane's N^.75 came from its crowded middle, and no √M appears in either dimension. (R is not
  readable here: 12 is two steps from the half box.)
- Against brightness, 3D, 100 stars in the radius-5 ball, the same tests: b .05 / .1 / .2 / .4 / .8 give at 8 -1.08, -2.22, -4.67, -9.85,
  -19.1e-4 and at 12 -.41, -.85, -1.86, -4.39, -11.2e-4: linear to a little more than linear (doubling b gives 2.05-2.1x at 8, 2.1-2.55x
  at 12, the source-side power ~1.2-1.35 seen 12-22), never the root's 1.41x. Packing the same 100 stars into radius 3.5 changes the pull
  by 4% (-4.88e-4 at 8).
- Dark crowds, 3D, G as written (same box, ball and dim tests as above): stars at b 0 leave the field exactly at the vacuum (lit .1979 in
  the middle for N 50 to 400) and pull the tests by nothing: at 10 and 12 under 1e-7 for every N (b .2 gives 1e-4), at 8 -8e-6 to -3e-5
  with no steady sign or N power. Near-dark stars (b .02): -.78, -1.58, -3.18, -6.37e-5 at 12 for N 50, 100, 200, 400 - doubling N
  gives 2.00-2.03x (N^1.0), and against b .2 at N 100 the pull is 1/11.8 for 1/10 the brightness. So in G as written mass is what a body
  emits: a body that withholds and emits nothing is not there for the others, and the pull is linear in N and in brightness at the
  weak end. The sign of "mass = withheld" does not turn round into an attraction; it is zero.

## 2026-12-23: how stars sit in the derived field

Asked: the galaxy films run on the Field level (the continuous model derived from any rule set), with the films' painters, cameras and scenes kept. Should stars sit inside cells (each with its own position and momentum, sending into the cell it is in and pushed by that cell's push, many sharing a point), or as one-point bodies?

> "Its fine to do that, but based on the power of the GPU. 1."

So: stars inside cells, and the field's box as large as the card can run.

### 2026-12-23 — g(R) outside a crowd out to 22, G as written, CPU field 48^3 (`root2/gal3c.ts`, `ewald.py`, `g6an.py`)
- 200 stars at b .2 at random in a ball of radius 5, 144 dim test stars (b .02) on shells at 8, 10, 13, 16, 19, 22 (24 directions each),
  burn 600 + 300 ticks, minus the same tests with no stars; editor 0534f3f1; open and closed ends. The crowd lifts lit to .260 in the
  middle and leaves .1977-.1981 (the vacuum) from 10 out.
- Closed box: inward push -9.80e-4, -5.81e-4, -3.61e-4, -2.29e-4, -1.44e-4, -8.6e-5 at 8 ... 22; g R^2 -.063, -.058, -.061, -.059, -.052,
  -.042. Newton with the Ewald sum for a 48-box (radial part over the same 24 test places; .98, .96, .92, .85, .74, .60 of plain Newton),
  fixed at 8: measured / Ewald 1.00, .95, 1.04, 1.08, 1.09, 1.09. Newton to within 9% out to 22.
- Open ends: -9.69e-4, -5.70e-4, -3.50e-4, -2.18e-4, -1.34e-4, -7.4e-5; g R^2 flat from 8 to 16 (-.062, -.057, -.059, -.056), then falling
  (.78, .58 of 1/R^2 at 19, 22): the open faces at 24 take from it, as the plane's open ends did.
- The spread over the 24 directions (±1e-4 at 13-19, ±7e-4 at 8-10) is the lattice's direction dependence, not noise (the field is
  deterministic). No rise of g R^2 outward anywhere: in the weak regime this box reaches (g down to 1/13 of its value at 8), G as written
  is Newton, with no √(g_N a_0) tail.

## 2026-12-23: the rotation search's questions

Asked: is the species a root needs (none in empty vacuum, made by a body, lost two at a time) the rays out of the vacuum's phase?

> "Something like that it's at the boundary. test the permutations. But it would be that at the boundary the ray would be pushed onto the vacuum therefore disallowing the vacuum to have dynamics there right for instance? Something like that."

Asked: the wrong-sign root needed two changes (step before meeting, a dark line relights its own ways). Are they how the rules read, or dropped?

> "Drop them"

Not re-asked, already answered above: mass is what a body emits (section 2); the root comes from creation at the boundary of a mass's field, a0 per meeting from the vacuum's potential growth (section 6).

### 2026-12-23 — "at the boundary the ray is pushed onto the vacuum, so the vacuum has no dynamics there": the readings permuted (`root3/edge.ts`, `edgew.ts`)
- What was measured: how much creation stops around a body (a ball of radius 3, closed box 28), against an empty box under the same
  reading - on the field the creation share per point a tick (`wdark`, deterministic), on the rays the creations a point makes a tick
  (`made`, 1200 ticks). Readings permuted: holds one / many / xor (the field is read only for one), meets across an edge / on a point
  too, lights its points / all it holds, folds standing points / all it holds, grows yes / no. On the field only `meets` changes
  anything; on the rays folds and grows change nothing.
- (1) A store of stopped creation forms, in every reading: inside the body and at its edge, as the picture has it. It does not reach out:
  per point it falls about e-fold every 1.5 steps past the edge (G as written, b .4: -.0167, -.0064, -.0024, -.0016, -.0009 at 4-8, from a
  vacuum .065). The rays and the field agree on it: summed inside the ball 2.60 / 2.35, 4.63 / 4.22, 6.87 / 6.56, 8.39 / 8.05 creations
  a tick for b .05, .1, .2, .4; outside at b .4 10.6 / 10.2.
- (2) It is not the root of anything. On the field, inside: b^1.00 from .001 to .01 (.052, .155, .509), then levelling off as the body's
  points run out of creation (powers .92, .84, .64, .29 up to .4) - a saturation, which mimics √b only on a stretch. Outside the edge it
  grows faster than b: b^1.1 to b^2.0 (meets across an edge), and with meets on a point too it is negative (more creation) at the weak end.
  The rays (b .05 to .4, all six holds x meets readings) give the same pattern; xor shrinks it by 20-30%; lights "all it holds" makes the
  body reach one or two steps further (b .4: 27.9 outside) but no slower fall.
- (3) and (4) not reached: with the store confined to the edge and linear at the weak end, no reading passes (2). The user's next answer
  (12-23, below) says what the stopped point must also do: not hand space back. That is being run overnight.
- User, 12-23, on this: "Effect is that that point then doesnt hand back space as well just keep reasoning about the rules. Properly
  consider what I said iin the context of all my other answers on the topic. We had a deduction before where we got the rotation curves
  out of it by this boundary condition with the other factors, perhaps several I've already given you. if you question something, run its
  permutation, run overnight". Read with sections 3, 4 and 6: the deduction is the closing q^2 = x(1 - q) at the PULLED body's boundary
  (memory root-as-a-store): q the share of its boundary points that hold space (folded, not handed back), filled where the source's rays
  land on points not yet held (x(1 - q)), emptied two at a time (q^2), a0 = v·H_Λ the growth those points would have handed back. For a
  root the vacuum's own rays must not fill it (fact 1: they are in phase, the source's fall in between).
- Running overnight (`root4/store.ts`, `night.py`): at test bodies 4, 6, 8 from a source of brightness 0 / .1 / .3 / 1, the share of
  their boundary points folded away (not handed back), holding others, and for how long; creation read three ways from the existing
  wording - as written (`x.unfold if x.lights_around`), the user's literal "a point with nothing on it creates on all its ways and hands
  back" (`Vertex{neutral}`, the editor's pre-trade G), and the same read at the tick's start (`x.was.neutral`, the automaton reading
  of 12-21) - times holds one / xor times meets across an edge / on a point too, two seeds. First look (G as written): 57% of
  boundary points are folded away in the empty vacuum, mostly for 5+ ticks, so the vacuum fills the store; a source changes it by
  a few percent.

## 2026-12-23: where the boundary store sits

Asked: in the deduction, is the store at the boundary of the pulled body (the old closing q² = x(1−q)), or at the vacuum's boundary with the source?

> "Both"

So both are probed: the pulled body's boundary and a shell round the source.
- 12-23, after the user's "Both" (where the boundary store sits): the overnight probe now reads both stores in the same runs - the
  rings round the test bodies (the pulled body's boundary) and every shell round the source out to 11 (the source's), the empty-vacuum
  run under the same reading subtracted from each. Restarted 02:24, same 96 cases.

### 2026-12-23 — the boundary store overnight: held space round the source and at the pulled bodies (`root4/store.ts`, `night.py`, `ann.py`)
- 96 runs on the rays (CPU, box 20 closed, 4000 ticks, 2 seeds): a source ball (radius 2) at brightness 0 / .1 / .3 / 1, dim test bodies
  (b .02, fixed) at 4, 6, 8 on the six axes. Held = a point folded into another and not handed back. Measured: the share held on the
  rings round the test bodies (the pulled body's store) and on every shell round the source (the source's store), minus the same run
  with no source. Creation read three ways from the existing wording - C0 as written (`x.unfold if x.lights_around`), C1 the user's
  literal "a point with nothing on it creates on all its ways and hands back" (`Vertex{neutral}`), C2 the same read at the tick's
  start (`x.was.neutral`, the beat) - times holds one / xor, times meets across an edge / on a point too.
- The empty vacuum already holds a large share everywhere: C0 .48-.59, C1 .16-.41 (and frozen: rings at 6 change by exactly 0 with any
  source - the ordered dead state of 12-19), C2 .13-.20 with holds one, .57-.68 with xor. So in every reading the vacuum fills the store.
- Source's store: in C0, C1 and C2 with holds one it is the source's own points (C0: -.08 to -.25 at R 2, fewer held) plus at most
  .005 past R 3 - noise level .001-.005. Only C2 with xor (the beat, a way holding two rays cancels them) has a store reaching out:
  b 1, meets across an edge, R 3-11: +.231, .076, .047, .031, .019, .015, .0093, .0075, .0053 (R^-2.3 from 4 to 8, steeper beyond, in a box
  of 20); on a point too much the same (.240, .082, .056, .033, .019, .0094, .0061, .0040, .0011). Against brightness it grows faster than
  b: at R 5 .0080 at b .3, .0466 at b 1 (b^1.5).
- Pulled body's store: rings at 4 under C2 xor: +.0077, +.0267, +.0949 (b .1, .3, 1; seed spread ±.001-.002) - b^1.1; at 6 and 8 under
  .02. Under C2 holds one: +.008, .017, .016 at 4 and .004, .010, .014 at 6 for b .1, .3, 1, with seed spreads ±.010, ±.004, ±.001 -
  flattening, but within its noise it cannot be told from linear-then-saturating. C0 and C1: under .01 everywhere.
- Do they combine? Where the source has a store, the ring reads about what the source's shell holds there (C2 xor, b 1: shell .076 /
  ring .095 at 4, .031 / .013 at 6, .015 / .011 at 8): the pulled body sits in the source's store and adds no store of its own on
  top, so no closing q^2 = x(1 - q) is formed there.
- So, of 12 readings: none gives δq ∝ √b, none falls as 1/R. The only far-reaching held space (beat + xor) falls as R^-2.3 or faster and
  grows as b^1.5. The vacuum filling the store (57% held with no body, as written) is still what kills the root.

## 2026-12-23: report 9's questions

Asked: in empty vacuum 15–68% of points stay folded and not handed back under every reading. Should a vacuum fold always be handed back at the next creation?

> "handed back IS THE CREATION RULE"

So a point is handed back whenever creation acts there (G/2, section 2: "yes good always hands back"). A point stays held only where creation cannot act, because rays are standing on it (section 3, fact 2). The 15–68% has to be read as exactly that, not as a store of its own.

Asked: what empties the boundary store, two held points meeting (q², a root) or a held point meeting a vacuum ray (in step with q, no root)?

> "Measure what the rules do"

Not re-asked: xor is not G's concern ("XOR shouldnt be your concern now, youre dealing with full gravity onlu").

## 2026-12-23: the shape to aim for

> "Also tell it rhe recursive form of acceleration was the right shape that must be s hint. I'm thinking it's a combination of factors that recursive acceleration + boundary interaction with the vacuum"

So the target is the old recursive law's shape: the acceleration compounds on itself (section 3: "interaction is acceleration, and that compounds recursively"), with the inference closure's recursive F_g, gravity.newton m m'/r² (...)(1 + a0/recur). Together with the boundary interaction with the vacuum, that should give the root.

### 2026-12-23 — everything redone on the derived field, no torus: what stands, what goes (scratch `root5/`, session 5da4e0b585)
- The user: discard every finding made on the rays (the lattice) alone unless it was shown to agree with the derived field; redo
  them on the field; "closed" ends are a torus, so test gravity without it; run the tests in the session they watch.
- Discarded (rays only, never checked on the field): the overnight boundary-store permutations (96 runs, `root4/store.ts`), the
  held-point classification (`root4/held.ts`), the closed-box holes and the withheld-ray halo (`root2/rprof2.ts`). The one rays
  number checked against the field stands: empty vacuum holds .583 of its points on the rays, .578 on the field.
- On a torus, to be redone with a proper boundary: the 48^3 g(R) (Newton with Ewald), the 3D crowds, the moving-body runs.
- The held store on the field, open ends, box 24, G as is (`fheld.ts`, `fan.py`): outside the source the held share rises in step
  with brightness (slope 1.08-1.10 from b .01 to .1), and by the same amount from 6 to 11 (a raise of the whole box, not a 1/R
  tail); rings at the pulled bodies read the same as the shells. No sqrt(b), no 1/R. Meets on a point too: the same, slope 1.1-1.5.
  Creation read at the tick start (C2): not monotone in brightness, superlinear between .03 and .1. Creation only on neutral
  points (C1): creation stops everywhere.
- Why it is linear, read off the field's own release (Field.ts `_back`): a held point is handed back by the creation that acts on
  it, one point a creation, at rate creation share x (a + (1-a)(1-e^(-a/(1-a)))): about 2a for small a, so it scales with the
  held share, not with its square, and there are no pairs. Also, empty vacuum already holds 58% of its points because its own
  rays block creation 94% of the time. A response round a full background is linear, so a root needs a store that empty vacuum
  holds none of.
- Recursion: a moving body on the field gets the same push as a fixed one at the same place: ratio 0.97-1.01 +- .01 for masses
  100-2500 (speeds .002-.011), so its own motion or acceleration does not feed back (torus 28; the ratio compares within one box).
- Open ends are not clean either: within about 3 points of an open face the vacuum differs (lit .23 / .17 against .197), and
  bodies near it are pushed by about 1e-3 a tick, as much as a bulge pulls at 9. A galaxy of 24 stars round a bulge in an open
  box of 28 (the session's setup, run on the card) had every star flung to the faces at .3-.99 c.
- The editor's galaxy engines: the films (Carry.ts) solve Poisson with a G fitted from the rules' runs, so Newton is in their form
  and they cannot show a root. Swarm.ts runs stars inside the derived field, which is the right engine, but its G is measured in an
  open box, where the faces' push dominates (G .042 in a box of 20, .055 in 28). A bright point changes the push its neighbours
  feel by less than 0.5% of what that G says: on the field a single point's light is back to the vacuum's .198 one step away.
- Open: a boundary where the vacuum goes on past the box (rays coming in at the vacuum's own state), so that neither images nor
  faces enter. Then galaxies of stars in the field (Swarm) are the rotation-curve test.

## 2026-12-23: report 10's questions

Asked: may the derived field get an end where the vacuum carries on past the box (rays coming in at the empty vacuum's own state), so neither torus images nor face pushes enter?

> "Yes, vacuum carries on"

Asked: empty vacuum already holds 58% of its points, so every response is linear. Is the root's store something empty vacuum holds none of, and which held points don't count?

> "I dont understand why this is relevant"

Asked: is g = g_N(1 + a0/g), read as g² = g_N·g + g_N·a0 (the store fills where the source's rays land, in proportion to what is already held plus the vacuum's growth a0, emptied two at a time), the intended reading?

> "I think so. I feel like youre not actually searching in a directed way. Do that now keeping all my notes in mind keep me up to date."

The user, 12-23, again on what yields the rotation curves:

> "He'res once again my suggestions on what yields the rotation curves, acceleration drives more acceleration recursively, and the effect is the boundary of the vacuum with the body trying to expand , unable to expand since there's a body in the way the interaction happens there and cascades -> more vacuum more of this effect."

Read: the vacuum at a body's boundary tries to expand (creation, handing space back); the body is in the way, so it cannot; that blocked expansion is the interaction, and it cascades: it makes more vacuum, which makes more of the effect. The recursion (acceleration driving more acceleration) is that cascade. The search follows this directly from here on.

### 2026-12-23 — directed search, steps A and B: blocked expansion at a body's boundary (scratch `root6/A.ts`, `anA.py`; session 5da4e0b585)
- The chain followed (the user's mechanism): the vacuum at a body's boundary tries to expand, the body is in the way, the blocked
  expansion is the interaction, and it cascades (more vacuum, more of the effect). G as is, field, vacuum ends (editor 84353ca2),
  box 24, CPU. Read off the kernels that run: creation (/2, Field `around`) at a point is attempted where a line is dark there
  (1 - none), made where every such line also has both rays a step on dark (all - none), and blocked otherwise (1 - all); the part
  of the blocking whose ray stands on a body's point is the body being in the way.
- A, the attempt. Empty vacuum: creation is attempted at every point every tick (1.0000), 95.6% of it blocked by the vacuum's
  own rays, 4.4% made; held .580. At the source (ball r 2): its rays block a further .048 / .038 / .020 of creation (b .1 / .3 /
  1) in the first shell outside it, .003-.004 in the next, nothing from 4 steps out; held there +.08 / +.10 / -.21. At a dim test
  body (b .02): its own rays block .012-.015 of the creation round it, and its boundary holds .604-.607 against .580: the blocked
  expansion is real at both boundaries. The source changes the test body's own-ray blocking by under .003 at R 6, with no trend
  in brightness.
- B, where the blocked expansion goes: nowhere. In the rules a creation is all or none at its point (G/2 `x.unfold if
  x.lights_around`; field `made := all - none`): blocked, it is skipped that tick, the point keeps what it holds, and nothing is
  passed to the next vacuum point. Measured: the source's blocking is gone 4 steps out, and creation next to it is lower, not
  higher (-6e-3 at shell 3, b .3). Between two sources in one box (b 1 minus b .1), creation at 6-7 changes by under 5e-4 and
  held and lit by a level with no slope (the box's raise). No outward cascade: the chain stops at B.
- The test bodies' push was dominated by their pushes on each other (±1.8e-3 a tick with no source at all): to be redone with one
  test body a run.

## 2026-12-23: report 11's questions

Asked: when a body blocks the vacuum's expansion, G/2 skips creation there that tick and nothing passes on. Where should the blocked expansion go (handed on outward, retried next door, or measure both)?

> "It would always be the edge of the vacuum and ofc real bodies dont emit every tick which is important for you to consider. But it could be the outward circle of the ball around a bodyy. But ofc we dont emit always so this would still be taken into account and a vacuum would still have its effect close to a body, and the more vacuum there is the more this might happen maybe?"

Asked: should handing on fall out of `x.unfold if x.lights_around` as written, or is G/2 read differently?

> "Properly read my previous message"

Read: no new rule and no handing on; it is the interaction as stated before ("the boundary of the vacuum with the body trying to expand, unable to expand since there's a body in the way the interaction happens there and cascades -> more vacuum more of this effect"). What the search left out: a real body does not emit every tick. In the ticks it is dark, the vacuum at the outward circle of the ball round the body expands; in the ticks it sends, that expansion is in its way. A steady brightness (the field's b, the same every tick) averages exactly that away. So: sources that send on some ticks only (`when`), read tick by tick at the outward circle, and whether more vacuum there gives more of the effect.

### 2026-12-23 — directed search A'-B': a source that does not send every tick (scratch `root6/Gt.ts`, `anG.py`; session 5da4e0b585)
- G as is, field, vacuum ends, box 24, ball r 2, no test body. Steady b .15 / .3 / .6 against gated sources with the same mean
  (.15): duty 1/2 (period 2, 8, 16), 1/3, 2/3, 1/4. Read at each phase of the cycle, shells 2-8, minus the empty box.
- A' (the outward circle, tick by tick): on sending ticks the ball's rays block creation in the first shell outside it (made
  -.029 below empty vacuum, period 16), and on dark ticks creation there comes back to the empty vacuum's rate within 2-3 ticks
  (-.0005) and never above it. Shell 3 follows at a fifth of that; shell 4 carries a ripple of +-.0015.
- B' (more vacuum than steady, and further out?): only at the first two shells. Mean creation deficit at shell 2: steady -.019,
  duty 2/3 -.018, 1/2 -.015/-.016, 1/3 -.013, 1/4 -.010, and held there +.094 steady against +.030-.084 gated. From shell 4 out
  the mean depends only on the mean sent: made +8.5e-5 +-5% and held +1.1e-3 at R 5-7 in every run. Gating leaves more vacuum
  only where the steady source already did, and no further out than the steady one's 4 steps. (The coordinator's blink run
  agrees: held from R 4 out the same to 4-5 digits on the field, and the same within +-.002 on the rays.)
- Where it stops, in the rules: on a dark tick, G/2 `x.unfold if x.lights_around` reads only that tick's lit rays, so creation at
  the circle cannot rise above the empty vacuum's rate. The space it makes is counted but read by no rule: the field's `space` is
  written by two kernels and read by none (World: `density`). What a creation makes cannot, as written, make more creation or
  more blocking, so "more vacuum, more of this effect" has nothing to act through in a box whose points are all there.

## 2026-12-23: report 12's question

Asked: for "more vacuum" to matter it must be something a rule reads: more points (space with room to grow), or more held space handed back?

> "THe inability to expand would interact with the body and thus accelerate it no? as it isd a ray going inside the boundary? that's the whole reasoning"

Read: the expansion a body is in the way of is a ray going into the body's boundary, so it pushes the body; the push is the interaction. First look (field, vacuum ends, box 24, ball r 2; at a probe point (R,0,0) the creation made at each neighbour times the direction a ray from there into the probe goes): the net push points TOWARD the source, from blocked expansion alone. b .3: -.163, -.029, -.0031, -.0014, -.0018 at R 3-7; b .1 and 1 in step; steeper than b near the ball. The tail is being read in a box of 36.
- Box 36 (field, vacuum ends, ticks 40-60): the blocked-expansion push still points toward the source but is short-ranged. b .3: -3.36e-3, -1.28e-3, -4.9e-4, -2.2e-4, -1.33e-4, -8.1e-5 at R 5-10 (a factor 2.6 a step at 5-7, 1.6 at 9-10; 1/R^2 would be 1.4); b 1: -.068, -.026, -.0087, -.0041, -.0023, -.0014. The flat stretch at 5-7 in the box of 24 was its edge. It follows the creation deficit at the probe's neighbours, which the vacuum refills within a few steps (made .06164, .06188, .06193, .06196 at R 5-8 against .06199 empty, b .3), so it is screened: neither Newton nor a root, on a fixed probe.

### 2026-12-23 — the push as blocked expansion, (1) a moving body: it drags, it does not compound (scratch `root7/M.ts`; session 848a180820)
- The push read as the user has it: G/2 lights "the rays a step on along every line dark at a point, both ways"; at a neighbour m
  of a body's point n, on the line m -> n, the ray a step on is the one that would go into the body. Push on the body = sum over
  its ways of the creation made at m (field `wdark`) times the way from m into n, one unit a ray. It replaces S.v's fold push on
  the test body (G as is otherwise), field, vacuum ends, one test body (b .02) a run.
- Held at 9 from a ball of b .3 (box 36): -1.42e-4 a tick toward the ball, against S.v's fold push -1.88e-4 at the same place:
  the same sign, three quarters of it.
- Let go there (mass 3): until it steps, its push is the held body's to four digits (-1.449e-4 ... -1.423e-4): the field does
  not see a body's speed, only the point it stands on.
- A lone body coasting with no source (box 28): each time it steps, the points ahead of it are vacuum its rays have not reached,
  so they make more creation into it than the points behind, which its rays still block: -7.8e-4 a tick against its motion in the
  ticks after a step. Over the run: momentum 1 -> .83 in 560 ticks at speed .02, 3 -> 2.84 in 200 at .057: a drag of about
  -0.015 x speed a tick (mass 50: slowed by e in some 3000 ticks). Motion is damped; acceleration does not drive more.
- The same lone body under S.v's fold push: a kick back of -2.8e-3 on stepping, won back at +3e-4 to +6e-4 a tick after it
  (momentum 1.00 -> .93 -> 1.007 in 380 ticks): no net gain either.
- Where it stops: the sign that makes the blocked expansion attract (a ray going into a body pushes it the way the ray goes)
  is the sign that makes it a drag on a moving body. With the other sign it would compound, and the source would push away.

## 2026-12-23: report 13's question

Asked: a ray of the vacuum's blocked expansion going into a body: does it push the body along its heading (attracts toward sources, drags a moving body), toward where it came from (motion compounds, sources repel), or along its heading with the body's own rays reaching the vacuum ahead before it steps there (no drag)?

> "Whichever makes sense physically. Bodies are sources?"

Read: yes, bodies are sources (mass is what a body sends, section 2). Physically a ray pushes what it goes into along its heading (momentum carried, the same as emission's recoil `s.momentum - x.ray.along`), so that sign stands: it attracts. A drag on uniform motion is not physical (a body coasting must keep its speed), so the drag found is the body's own near zone lagging behind it on the field (the creation it holds back round itself refills in 2-3 ticks, so on each step the points ahead are fresh). What must hold: a coasting body's own blocked zone moves with it. Then whatever is left of the lag goes with the acceleration, not the speed ("think in acceleration not velocity", earlier).
- Main session, driven body (scratch `coast/F.ts`; field, vacuum ends, box 20, lone body b .02, momentum set each tick to mass·(v + a t)): the blocked-expansion push comes only as a kick on the tick the body steps, and is ~0 between steps (at rest -8.7e-7). The kick is the same per step whether the body moves steadily or accelerates: -0.0156 a step at v .03 (5 steps), -0.0157 a step at a = .0003 (3 steps). So the "drag" is a fixed cost per step (the points ahead are fresh vacuum, the zone refills in 2-3 ticks), and nothing goes with the acceleration: at any speed under about a step per 3 ticks, the vacuum round a body has forgotten its last step before the next. A coasting body's zone moving with it would remove the kick and leave nothing. For acceleration to drive more acceleration, something in the vacuum round a body must remember for much longer than 2-3 ticks.

### 2026-12-23 — the push as blocked expansion, (2) the would-be ray carried on through the source (scratch `root8/C.ts`, pictures `root8/map.*.png`)
- Field, G as is, vacuum ends, box 36, ball r 2, ticks 40-60. At the ball's boundary, the creation blocked because the ray a
  step on (inside the ball) is lit is read as a ray going into the ball; it carries on along its line through the ball's points and
  comes out on the far side, heading on (added to that ray's lit share each tick): 78 rays a tick at b .3, 63 at b 1.
- Pull toward the source from blocked expansion at a probe, times R^2 (Newton flat), R 5-12:
  b .3, as is:      .084 .046 .024 .0145 .0108 .0081 .0039 .0067
  b .3, carried on: .31  .146 .075 .056  .041  .030  .018  .021
  b 1,  as is:      1.71 .94  .43  .27   .20   .14   .095  .082
  b 1,  carried on: 1.47 1.45 .80  .51   .34   .24   .16   .13
- Carrying the ray on multiplies the pull by about 3-4 (b .3) or 1.5-1.9 (b 1) at every R, but leaves its fall the same: g R^2
  still drops about tenfold from 5 to 12, so faster than Newton, and nowhere as 1/R. The rise at 13 is the vacuum end's band.

## 2026-12-23: what carries the memory

Asked: for acceleration to drive more acceleration something round a body must remember far longer than 2-3 ticks: held (folded) points, the grown space (read by no rule), or the body's own rays still travelling outward?

> "I think the latter part, but test it, and this vacuum not remember longer than 2-3 ticks just depends on what kind of pulse schedule the source has right?"

Read: the body's own rays, which carry its past outward at a step a tick, are the memory; and the 2-3 ticks was measured with sources sending the same chance every tick, so the memory time may be set by the body's pulse schedule. Both to be tested.
- Main session, near-zone memory against the pulse schedule (scratch `coast/G.ts`; driven lone body, v .05 = a step every 20 ticks, field, vacuum ends, box 20; push averaged over the 9 steps, aligned on the step): steady b .02: -.0092, -.0092 on the two ticks after the step, then +.0017, +.0012, then -1e-4, and ~1e-6 from the 6th tick on. Pulsed, same mean: 't % 8 < 4' (b .04) -.0111, -.0111, +.0021, +.0015, then ~0 from the 6th; 't % 16 < 8' -.0163, -.0186, +.0030, +.0025, then ~0 from the 6th. So the pulse schedule changes how big the kick is (-.0161, -.0145, -.0310 a step), not how long the vacuum next to the body remembers: about 4-5 ticks in all three, even with an 8-tick dark half.

### 2026-12-23 — pulsed sources, the far side: the pulse travels out, the law does not change (scratch `root9/D.ts`, `an.py`, `map.*.png`)
- Field, G as is, vacuum ends, box 36, ball r 2; steady b .3 against b .6 sending on 4 ticks of 8 and on 8 of 16 (same mean);
  ticks 40-72, probes on the four axes in the z = 0 plane. g R^2, toward the source positive, R 5-12:
  (i) blocked expansion next door: steady .084 .046 .024 .0144 .0108 .0081 .0040 .0071
                                   8 of 16 .143 .057 .029 .0176 .0127 .0095 .0048 .0080 (4 of 8 within 2% of it from 7 out)
  (ii) rays arriving (momentum carried in): steady -5.5 -5.6 -5.5 -5.3 -4.9 -4.5 -3.9 -3.1 (pushed away, flat 5-8 as 1/R^2,
       thinning past 9); pulsed -6.1 ... -3.4.
- The pulse travels out at a step a tick in both: the tick of the peak moves one later per step outward (8 of 16, reading (i):
  12 13 14 0 1 2 3 at R 6-12). In (i) the swing over a cycle is 11-24 times the mean at every R: the mean is a small remainder of
  large alternating pushes, and the swing falls with R as the mean does. In (ii) the swing fades outward (8 of 16: 1.23 of the
  mean at 5, .29 at 12).
- Time-averaged, pulsing raises (i) by about a fifth from 7 out and (ii) by about a tenth, at every R alike: the shape against R
  is the steady one. Pulses carry the source's past outward, but on the mean they leave the law as it was: (i) screened, (ii) a
  push away as 1/R^2.

## 2026-12-23: report 15 and the build-up

Asked: pulsing only scales the mean pull; the S.1 "sends only on a tick it did not step" loop is a few percent at orbital speeds and shrinks outward, so it can't make a tail. The missing part (the pull building on itself, let go two at a time): a far body locked to the arriving pulse, a response that outlasts the pulse and adds up, or held space at a body's edge let go in pairs?

> "permute which one works"
- Main session, (3) pair release (scratch `pair/FieldP.ts`, the field's release `_back` multiplied by the held share a: a held point is let go only with another held one; field, vacuum ends, box 28, ball r 2, ticks 40-60, six axis probes): empty vacuum then holds .654 instead of .580. Held excess over empty at R 6: as written b .1 +.0004, b 1 +.0028; pairs b .1 +.0002, b 1 +.0019 (b^0.9, no root). Creation made and the blocked-expansion pull are identical to every digit with and without pairs (g·R² at R 5-9, b 1: 1.73, .945, .422, .258, .308): on the field the held share feeds nothing that pulls. So (3) fails twice: the store is not a root, and the store does not act on the body.

### 2026-12-23 — permuted: (1) a far body locked to the arriving pulse, (2) a response that outlasts the pulse (scratch `root10/E.ts`, `an.py`, `phase.png`)
- Field, G as is, vacuum ends, box 36, ball r 2 sending b .6 on 8 ticks of 16 (and steady b .3); test bodies b .04 sending 8 of
  16 at phase 0, 4, 8, 12 or locked (phase = R, the arrival delay), or steady b .02; held at R 6, 8, 10; ticks 40-88.
- (1) g R^2 toward the source (G's fold push), R 6 / 8 / 10: phase 0 .0146 .0143 .0140; 4 .0225 .0173 .0133; 8 .0202 .0210
  .0167; 12 .0123 .0181 .0175; locked .0224 .0205 .0164; test steady .0179 .0183 .0163; steady source, steady test .0160 .0163
  .0138. The phase moves the pull by up to a third at one R, but the locked body's falls with R (no tail): locking to the pulse
  does not work. Blocked expansion next door: .057 .019 .010 for every phase alike (screened, as before).
- (2) The held share at a test body's edge rises with the arriving pulse and is halfway back 2-5 ticks after its peak, inside
  the 8-tick pulse: nothing builds up from pulse to pulse. In G's wording nothing keeps it: every creation made at a point hands
  a held point back (G/2 `ν (x: Vertex) => x.unfold if x.lights_around`), whether or not a body is sending next to it, and G as
  is reads no `x.was`.
- Seen on the way: on the field with vacuum ends, G's own fold push on a dim body is close to Newton from 6 to 10 (g R^2 flat
  within 15%), while the blocked-expansion reading falls fivefold over the same range.

## 2026-12-23: the whole thought pattern, step by step

Asked: should the vacuum actually be expanding in these tests (a0 is the vacuum's growth, /1 `grow`, but every box is full and grown space is only counted)?

> "Its the same kind of interaciton no? It should come from the rules"

Asked: which momentum change is the acceleration that drives more acceleration: S.1's recoil, S.v's push toward what would swallow its points, or both?

> "The way S interacts is fully open to interpretation with what works, whether to swallow, how to accelerate, you can play with that totally."

Asked: through what does a body's being pushed come back as more push: its own rays, the vacuum it meets, or the source's rays?

> "The vacuum it meets"

Asked: what is let go two at a time (the g² term): two rays meeting (G/1), two pushes cancelling, or not pairs?

> "IM not sure permute"

Read: a0 is the same kind of interaction as the source's (the vacuum's own expansion blocked by the vacuum's own rays, 95.6% of creation in empty vacuum), not a separate growth to switch on. How S (the body) takes up what it meets is free: S.v and S.1 may be read in whatever way works, as long as the vacuum's side stays G. The loop goes through the vacuum a body meets. The pairing is to be permuted.

## 2026-12-23: S takes up what it meets in a store (user: "gogogo")

The permutation, solved exactly (main session): with q what S holds and its push = q, fills F (the source's arriving rays) or F·(A + q) (arrivals coinciding with the vacuum's own blocked expansion A, or with what is held: "the vacuum it meets"), empties one at a time (μq), in pairs (q²) or opposite sides cancelling (q₊q₋): only F·(A + q) with pairs gives q² = F·q + F·A, Newton near, √(F·A) far. Every other pairing is Newton only, a root everywhere, or runs away.
- Step 1, does G give the fill (scratch `store/coin.ts`; field, vacuum ends, box 36, ticks 30-42, six axis probes): the coincidences C (a ray arriving along m -> n where creation at m is blocked; the missing ray leaves a push toward m) come out C = A·F to 2-6%, A = .938 the vacuum's blocked share, pointing toward the source. C·R² from R 4 to 8: b .1 1.45-1.51, b .3 5.05-5.46, b 1 20.2-21.9 (b^1.15). So the fill F·A is G's own. But the arriving flux thins past R 8 (C·R² at 9-13, b .3: 4.29, 3.83, 3.29, 2.65, 1.97), being checked in a box of 48 and at later ticks.
- The thinning past R 8 is mostly the box's end: C·R² at R 12 is 2.98 in a box of 36 and 3.86 in 48; from 8 to 12 it falls 41% in 36 and 23% in 48 (b .3, `store/c36late.json`, `c48far.json`).
- Step 2 offline (`store/curve.py`, picture `store/curve.png`): S holding q, filled by G's measured C (box 48, b .3) and by what it holds, emptied in pairs: g² = gN·g + gN·a0, gN = C/A, a0 = k·A with k S's pair rate. v(R) rises above Newton and flattens more as a0 grows (a0 = gN(8)·.25 / 1 / 4: v(16)/v(8) = .63, .71, .76 against Newton's .48). It is the recursive law by construction once S is read this way. What G gives is the fill; what S adds is holding and the pair rate k, which sets a0 = k·A and is not yet derived.

Asked: what sets S's pair rate k (a0 = k·A): the body's own rays, the vacuum's hand-back, or the vacuum's growth?

> "Permute"

- (a) The body's own rays: k follows the pulled body's brightness, so a0 would differ from body to body. Not universal: out.
- (b) The vacuum's hand-back: k ~ the creation made, .062 a tick, so a0 ~ .058 a tick. Every pull in a box (1e-4 at R 8) is far below it, so the root would hold everywhere, with no Newton near a body: out.
- (c) The vacuum's growth: a0 = c·H, the same for every body. It is small only if H is the vacuum's NET growth (made minus folded away), which in a settled vacuum is near nought. The field's counters give grown .754, lost .470, net .284 a point a tick (empty, box 12, `store/grow.ts`), which is churn and not settled: the field's growth bookkeeping has to be checked against the rays before H can be read. The only candidate left; next.
- (c) measured on the rays (`store/room.ts`; G as is, box 24, open, space there only within r < 3 or r < 5, the rest room): the vacuum fills all its room as a front at about a step a tick (93 -> 3210 -> 12421 -> 13824 points at ticks 0, 5, 10, 15 from r < 3), then stops; about half its points are folded away throughout (6900-7100 of 13824). So G's vacuum grows only at its edge, at c. Its growth rate is H = c / R_U, R_U the size grown so far: the same everywhere and small for a large vacuum, so a0 = c·H = c²/R_U would be universal and tiny, as it must be. But inside a settled vacuum nothing grows, so a body far from the edge has no local H to read. Open: how a body inside reads H.

Asked: how does a body deep inside read H?

> "Premute also think of the boundary with sources as things where it would expand but doesnt and has the opposite effect"

- Field, what /1 would grow (space) and fold away (lost) a point a tick, by shell round a source (`store/hgrow.ts`, box 28, vacuum ends): empty vacuum would grow .754 and folds .470, net .284 a point a tick, everywhere: the settled vacuum wants to grow at every point, so H is local (option "grows everywhere"), and large in tick units. Round a source it would grow less: b 1, net .270, .248, .221, .238, .267, .278 at R 2-7 (the source's edge as an edge where the vacuum would expand but doesn't), back to .284 by R 8; b .3 the same within 4 steps. So the opposite effect is there, and like everything else on the field it is gone within about 5 steps.
- Read with the store: a0 = k·A with k the vacuum's own net growth H (.284 a tick) gives a0 = .27 step/tick², the same everywhere. Every pull in a box is far below it, so a box of lattice size is deep in the root regime; Newton holds only where pulls exceed a0, which is below a step. If a tick is 1/H of the universe, a0 ~ .27 c/tick ~ A·c·H0, within a factor of a few of the observed a0 ~ cH0/2π.
- Built in (editor 4f3c7d40 or the latest commit): Derivation.ts `vacuum` reads A (.938, share of creation the vacuum blocks itself) and the vacuum's net would-be growth (.284 a point a tick) from the settled field; `law` gives a0 / c H0 = A (a tick read as the vacuum's growth time, H = growth / 3, room being volume). Carry.ts `held`: each pull taken from g_N to g, g² = g_N g + g_N a0. The galaxy films (Sky.ts, Discs.ts) use it with c and H0 as measured: a0 = 6.4e-10 m/s² (observed 1.2e-10, so 5.3 times high).
- The Milky Way as the film lays it, circular speed (km/s) at R 3-17 kpc: Newton 169, 174, 177, 179, 176, 175, 169, 162, 155, 152, 146, 143 (falling); held 240, 261, 276, 289, 295, 302, 304, 304, 301, 304, 304, 304 (flat from 9 kpc). Observed ~230 flat: the shape is right, the level is high because a0 is.
- The Milky Way meets Andromeda, as measured: with the held pull the two now fall together and are one body by the film's end (tick 1079); before, they passed each other.

## 2026-12-23: a0's factor, permuted

Asked: fix a0 (A c H0 came out 5.3x high). Answer: "fix 1 as well".

- Permuted a0 / c H0 = share x (store's growth / growth the tick is set by) x (sqrt(Omega_L) or 1), with share in {A, 1 - A, 1}
  and growths in {net .284, gross .754, lost .470} (G's settled field, derivations/G.json). Kept if in the measured band .13-.22
  (a0 1.0-1.3e-10, H0 67-73). Two survive, both (1 - A) x gross / net: .165 without sqrt(Omega_L), .136 with it.
- Implemented .165 (editor branch held-in-s, 52705c3c): a body can only keep the vacuum from growing by what the vacuum would make
  of itself (1 - A; the A it blocks is blocked with or without a body), at the gross growth ("per meeting, gross, not net"); the
  world as a whole grows at the net, which is the H0 measured. a0 = .165 c H0 = 1.12e-10 m/s^2 (H0 70).
- Milky Way as the film lays it, circular speed (km/s) at R 3-17 kpc, held: 191, 203, 212, 219, 220, 224, 223, 220, 216, 217,
  215, 214 (flat; observed ~230). Newton alone falls to 143.

Asked: holding should be part of the S rules, not a new rule; a0 read off the vacuum the body meets. Answer: "Shouldnt need a new
rule, should be apart of the S rules right?"; reading: "The vacuum it meets".

- Field level (editor dcc49c15): S.v's push. Each tick the body keeps half of what it held and takes in the
  push it met; let go in pairs, it is handed (nu - 1) times the held mean on top, nu = 1/2 + sqrt(1/4 + a0 m / held), a0 read at
  the points next to the body as wdark x fresh / 3 (the share of creation that vacuum leaves, at its gross growth, a third for a
  length). Read there: .0156 a tick squared, the same as the settled vacuum's (1 - A) grown / 3.
- Checked (box 24, vacuum ends, b .3 still, dim probe): pull a tick 6.4e-7 -> 1.0e-4 at 4 steps, 1.26e-7 -> 4.4e-5 at 6: exactly
  sqrt(g_N a0). Every lattice pull is far below a0, so the lattice is deep in the root everywhere. It holds whatever G pushes: a
  dark body's own push away (3.1e-7 at 6 steps) is held to 7e-5 too. CPU and graphics card agree (test/gpu.ts).
- Not yet: the rays level (World), where there is no wdark or fresh to read; G.ray's /S.v comment.

Asked: get everything working on the continuous derivation fully off the rules first; the lattice after. Answer: "Let's get first
everything to work on the continuous derivation fully off the rules."

- derivations/G.md `rotation.curve` (editor ca40dc39, a93b8328): g_N from gravity.newton (measured on what bodies are sent, the
  derivation's Field runs without S holding); S holds in pairs -> g^2 = g_N (g + a0); a0 / c H0 = (1 - A) grown / grows = .165
  from the settled vacuum; far out v^4 = G M a0.
- Every galaxy picture on that law (editor 86b2eb1f): SPARC 3166 radii at SPARC's own freedoms 0.089 dex off (Newton 0.262), the
  outskirts 3% high; the twelve curves 23% off, 14% fitted; the Milky Way film flat at ~220 km/s; the collision bound.
- Still on G's numbers only: the SPARC panels read G's law, not the session's edited rules (the films do work it out).

Asked: what is the difference between the a0 readings .165 and .136? Answer (2026-12-23): "Why not rephrase it like saying one is
the empty vacuum, the other is with matter measured. I expect a theorem which properly describes the difference between these. And
one which is dynamic, since this thing is actually dynamic right?"
- Done as derivations/G.md a0.empty (.165 c H, the empty vacuum) and a0.measured: the vacuum run with matter in it (an eighth of
  the points bodies, brightness .025-.3): H rises with matter, and a0 rises too but less; where H = H_empty/√Ω_Λ (Ω_Λ .685, the
  one measured input) a0 = .151 c H0 = 1.03e-10 m/s². Now the law everywhere (editor afa5bae5).

## 2026-12-23: the article's package, simulations, GR, old theorems

- Simulations to build (all four offered): vacuum settling (rays beside field), outflow through shells, held pull growing (a ring
  of test bodies settling at Newton near, √(g_N a0) far), vacuum with matter (beside the empty one).
- GR: "Derive it next, see the mass velocity tradeoff from which GR will follow, shouldve been done before somewhere perhaps in
  the old setup for inspiration." (old chain: Prove.ray ~1830-1960, move-or-emit beat √(1-β²) → fall β² = 2Φ → held clock
  A = 1 - r_s/r → ruler B = 1/A → light 2 r_s/b → shadow.)
- Old theorems the article cites but the editor doesn't derive: "Only if it makes sense to keep them story-wise".
- gravity.pull film (15,669 ticks on 81³): "Keep old webm".

## 2026-12-25: answers on the critic/fixer loop's open choices

- Contact (a body's step is onto another body): "For all current simulations we dont have this defined. So it should default to
  try to keep the two around but then just quickly rotate aroound eachother."
- Sending while stepping (Source `spare = !stepped` vs the coin): "It can only not send in the direction(s) of movement, since it
  would send it to the step on itself."
- Two light speeds on EVEN24 (axis 1, face diagonal √2): "THat's an issue which should be fixed, probably by moving to another
  lattice no? Because that''s not physical, also figure out how this would be fixed on the lattice"
- XOR emission onto an already-lit way: "Isnt this something that shouldnt be able to happen? on a lit way I mean"
- Motion-weighted fold (removes the hold's drag): "This should be case probably right to get proper movement/bending, for sources!"
- gen/orbitals/measure.mjs: "You can commit that yes." (committed, editor 321fd51a)
- Article: "You can always replace the AI generated things ([TODO]) anything that doesnt start with that dont edit it but mark it
  in a file somewhere for me to edit later." (non-[TODO] items: _todo_/article-edits.md)
- Momentum not conserved (a fold pushes a body but carries no net momentum): "But isnt this the vacuums energy being transfered?
  SHouldnt it be viewed as this, and isnt this self acceleration the whhole of the rotational curve effect?"
- Constant H (a point creates in proportion to what it holds): "Yes of course it tries to create more, because it expands on all
  its ways no?"
- Passive mass of extended bodies (pushed by folds over their surface): "It moves through space no? that is what is moves through?
  That should cause it to move appropriately, but suggfest how to fix this?"
- Third law with the hold: "Momentum might not be conserverd if the energy comes from the vacuum yes. But for different kinds of
  bodies this might be differently depending on how they move through the vacuum, but test this idea out more."
- a0 lower for bright bodies: "This would be a prediction of the theory maybe, BUt only for bodies which send a lot would this
  happen no? So black holes etc.. other bodies dont send that often (they dont have that much energy) that's the point you should
  really internalize that in your search also, write it down in the repo." (written down: spec/dim-bodies.md)
- Hydrogen: "the whole point of Hydrogen was to properly derive it. But IS THE ONLY THING THE SENDING PATTERN OF WHERE IT SENDS
  THE rays, if the dynamics comes from the vacuum properly, it is derived."
- The "pushed by its own rays" reading (/S.v: pushed toward the folds its own rays take part in) and creation in proportion to the
  space a point holds (/2, a constant H), after both were explained: "Verify everything still works only after verificatrion can
  you put them in"

- **Hydrogen, what the sending is for (2026-12-25):** "Yes that sending: the emission pattern is the thing which puts in the Hydrogen that was the point, the point was figuring out what produces that pattern." The sending carries hydrogen in by design; the open question is what in the rules makes a nucleus send that pattern.

- **Hydrogen, a nucleus with structure (2026-12-25):** asked what a nucleus is if an electron (a polarized region) changes the atom's state by its pressure, the user answered:
  - Nucleus: "I think the 3rd one [a small region of non-trivial space] but test all of them. Im thinking the rules are the same, just there is no "source rules" because there wouldnt be a source anymore".
  - Electron: one electron's worth of − polarity, added once; "always want a visual for this in the same way the hydrogen visuals look".
  - Pressure: only what the rules already do (opposite meet, alike turn back).
  - What proves it: a few distinct stable arrangements, an electron or light making it jump, states that look like hydrogen's, the emission pattern coming out: "each is a step in the right direction".
  - Reference the existing physics ideas used, in the notes, for future reference.

- **Pending changes, approval (2026-12-25):** "2. is no sending in the direction of motion WHEN IT IS MOVING, every tick it doesnt it can send. A body can be pushed by its own folds that's fine. Only if it actually fixes everything. isnt this how the rotation curves will fall out? Other than that the obvious fixes can go in. Theyre all changes to how a source behaves right so that's allowed, Just dont introduce assumptions in the code"
  - Approved to go in: contact, send only onto a dark way (recoil kept), motion-weighted fold off, the mass unit, the continuous floor, the speed cap only near c, the coins keyed by first point.
  - A (pushed by its own folds): allowed, only once it fixes everything.
  - Decision 2: the body can't send along its step only on the ticks it steps; on every other tick it sends every way. Test whether its self-acceleration is how the rotation curves fall out.
- **Rotation curves, where they come from (2026-12-25, restated):** "No the rotation curve effect would come from the vacuum without rays on it expanding into the boundary hence the root. Properly try to be consistent instead of forgetting stuff we previously handled." Not from a body's self-acceleration (decision 2) nor from the vacuum's energy transfer.

- **Nucleus polarity and the electron's action (2026-12-25):**
  - Should a nucleus keep its polarity? "Keep both when alike land" (the holds: 'many' reading, everywhere).
  - How does the electron act on the atom? "I think both, you can try to isolate each piece of the expected dynamics and see if you can figure out what needs to happen. Perhaps we need a rule for how that nontrivial space is shaped in this interaction in some sense. But see if you can figure something out like this."

- **Nucleus space, many rays, trade (2026-12-25):**
  - May the rules change the nucleus's space? "Yes, both cut and rejoin" (a fold on a link cuts it, a creation across a cut joins it back).
  - Several rays on one way? "Shouldnt need that right there shoulld be a better way to resolve that so its only ever one ray" — find a resolution where a way only ever holds one ray but alike landings don't lose polarity.
  - Trade on an edited space: "No trade there, fix the field" — the field skips the trade on edited spaces, as the rays do.

- **Nucleus cut, rejoin, bounce (2026-12-25):**
  - How should a cut be decided? "Run permutations but I think 1" (one fold cuts, on the rays, the field following).
  - What rejoins a cut? "Run permutations, perhaps that's not a bad thing." (that creation never rejoins inside matter may be right).
  - Bounce's 20% denser charge vacuum? "See if anything moves from it, run permutations."

- **Nucleus landing, going up, dark coin (2026-12-25):**
  - Bounce or merge for the nucleus? "Permute further".
  - Where does "up" come from? "Nucleus in this case is incredibly positively charged right? But still stable in some sense. That might be an hint, get inspired by literature for searching for it"
  - A coin for the dark landing? "Permute".
- **Nucleus way up (2026-12-25):** holding favoured, or a nucleus keeps only what it has and up comes from outside? "Permute both". (The field must follow the rays' nucleus levels: standing discrete = continuum rule.)

- **Elements (2026-12-25):** one twin 3-sphere for all elements, or a space per element? "Permute both". Spin (the factor 2)? "Permute". What makes the poles costlier? "Find it in the rules". Is `data "..."` confirmed Ray syntax? "Not yet" (stays "to confirm" in implementation/README.md).
- **Nucleus hand-back (2026-12-25):** may creation at a nucleus point put its + on the closed space and its − outside? "Yes, try it in the rules". Down by electrons and back to the top only, two levels: "Useful step, keep going".
- **Elements round two (2026-12-25):** pole cost: "Premute, but nothing specific to identify them, its just dynamics" (no special labelling of poles; whatever the dynamics does). Spin: "Permute further". The self-made (Kohn–Sham–Slater) field as a size target? "No, compare only to real data".
- **Elements round three (2026-12-25):** levels from the space's shape or from what the dynamics keeps (even k first)? "Permute". Spin: a second slot per way for the opposite charge, or two per state from the space? "Permute".
- **Hand-back in Ray, room back, noisy fix (2026-12-25):** add a closed-way word, a coin pick of k of n, and min to Ray? "Add them to Ray" (exact spellings still to be confirmed by the user before recording in implementation/README.md). Room back (rejoin)? "Permute". Apply the noisy-steering fix on its own now? "Wait".
- **Elements round four (2026-12-25):** factor 2: build both the slot per charge and two unjoined copies of the space further ("Both"). Shape against dynamics agreement: "Permute further".
- **Nucleus lift, Ray words (2026-12-25):** must something lift a nucleus past hand-back's own level? "Permute". Ray spellings for hand-back confirmed: `r.joined`, `list.drawn(k)`, `a.min(b)` (recorded in implementation/README.md).
- **Spin slot, two copies, hand-back form (2026-12-25):** slot per charge: "Drop it" (one ray per way stays). Two copies: "Permute gluings". `if x.lights_around { x.unfold … }`: "Yes". Hand-back's rays' charge: "Probably give them charge also? permute".
- **Elements round five (2026-12-25):** factor 2: "Another picture" (keep searching for the electron's two kinds). Order: "Keep searching" for a space whose rays give it.
- **Elements round six (2026-12-26):** weighted links (a link counting as several ways)? "Yes, try it". Read the rays' level order another way? "Permute readings". Spin: "Keep 2 as input" (no new ray property).
- **Elements round seven (2026-12-26):** weighted joins: "Keep as a shape result". Counting: "Another reading" of the rays.
- **After the full report (2026-12-26):** "The 6-step 1/R^2 cant be right, we've setup many things which gravity is working in so this cannot be right" (find the measurement error). "For the other ideas keep the loop going on how to fix them (including the 2 input)." Wants two dynamic films on the counted 3-sphere look: the nucleus bombarded by electron-like polarized regions jumping between levels, and what has to happen to let one go.
- **The 14 decisions (2026-12-26):** "go with your recommendations except":
  - **4 (charge at annihilation):** "Permute what makes more sense to say something like how reflection would happen, perhaps similar charge would need to still be steered in some way instead of just turning around."
  - **6 (momentum):** "some way of dynamically phrasing what momentum is, somehow that inside makes dynamically sense of when one is actually moving/internally updating etc.. in a kind of 'everything is motion' kind of way."
  - **9 (GR theorems):** "Yes, but try to fix them appropriately."
  - **12 (elements):** "Yes total + is the charge, its an aggregate effect it can still have - in there. Everything is aggregate effect."
  - **Energy:** "best phrased in frequency, how close together rays are, somehow closer together ones are more penetrating than if they arent and there's vacuum / alternating rays in between, so there would be a maximum energy given the space probably. See how far you can take that idea."
  - **Article:** "Always keep the dynamics, surveyed section up-to-date with all these visuals and explanations, rechecking after each round." Also "cover explored paths which weren't useful according to your tests and why (mark them appropriately) using the article to keep score."
  - **Recommendations so taken:**
    - 1: look for a wave reading first;
    - 2: creation reads the tick's start (`was`), then fix the field's 10%;
    - 3: darkc once the 600-cell closure passes;
    - 5: recoil only where it sends;
    - 7: reading A not default;
    - 8: article states local hidden variables honestly, test joins as wormholes;
    - 10/11: hand-back and the cut once the suite passes / written in Ray;
    - 13: not yet;
    - field-fixes package: yes.
- **Research round 5 (2026-12-26):**
  - **Decision 2** (`was` + lights its own ways): "Keep testing", permute more forms before adopting.
  - **Decision 5** (recoil only where it sends; it reverses gravity): "Keep looking" for a form that keeps both momentum and attraction.
  - **Decision 4:** "Permute landings first", find the landing that keeps charge, then rejudge R1 against R2.
  - **Energy as frequency:** "Yes, go further".
- **Hydrogen patterns and the cut (2026-12-26):**
  - **Patterns:** "Premute all, my guess also might be that something turning/steering releases a ray of some polarity in the oppsoite direction of motion maybe such that things moving in circles let circularly the surroundings know that it has mass thus yielding the emission pattern. That might also need a different kind of space, permute all 5."
  - **The cut's Ray words:** "you can its fine as long as they stat local" (propose spellings and use them, as long as they stay local).
  - **Hand-back** (layer 2) went in after the suite passed (editor 977485cb), per the approved recommendation.
- **Research round 6 (2026-12-26):**
  - **Creation at the tick's start,** the survivor "both, was, own": "Adopt, rework theorems". Put it in /2, rewrite the closed form, and investigate the 3 real failures.
  - **Recoil and momentum** (a debt on the way?): "Dont really want a store, want a dynamical way for it no?" No store; find a dynamical carrier for the unsent send's heading.
  - **Field speed fix** in (editor 9e34039a, bit-identical).
- **Research round 6b (2026-12-26):**
  - **Own-ways creation:** "Fix first" (hold it; make rays = field where it drifts, recheck 1/R² and superposition, study the oscillation as a possible wave).
  - **Recoil:** "Keep as written" (/S.1 doesn't conserve heading; that is what makes gravity).
  - **Charge:** "R1 + LANDQ" (package with tests and theorems; find the rays' 17% loss).
  - **Ray word `x.was.lights_around`:** "Confirm".
- **Light is an aggregate (2026-12-26):** "Need to account for the fact that light is likely an aggregate effect as well, it wouldnt be perfect occiliation because that's too much energy, you again need to heed my comment that only blackholes or somethign like them are probably those perfect emitters, every other would be much less so, as it would for light. there would be distance between packets or more vacuum between them based on how much energy they had right?"
- **Bell and FTL with non-trivial space (2026-12-26):** "Bell and ftl arent issues if you consider space can be nontrivial no? they mean non-local in a euclidian sense. If we allow arbitrary spatial connections, using local dynamics where local just means such an arbitrary spatial connection there is no inconsistency."
- **Self-push (2026-12-26):** "But it should be incredibly slow right? Perhaps other bodies interfering near it would make this effect nullable. Perhaps its only something in an empty vacuum, across a long time, this statement needs to be more concrete before it's useful. Perhaps the first law is violated partially like this."
- **Failing theorems re-read (2026-12-26):** on testing the clock by received packet spacing: "yes apply that line of thinking to all failing theorems as well, any others potentially move?" Re-examine every failing entry under the aggregate/packet reading (and dim bodies, non-trivial space).
- **Clock and redshift (2026-12-26):** "The clock part is easily recoverable if you consider once more how relativity works in this model. Like the mass/velocity trade-off, there is a global tick, but that depending on that inner dynamics of how a model of pure motion without a source will end up working, that internal update or clock of a source, seen as aggregate behavior of when does it move or update where update means internal movement likely. This doesn't necessarily rule out the perspective of the possibility of a global tick. Redshift in this sense means what?"
- **Rotation root (2026-12-26):** asked whether to look for the root in something that never settles, add a store at the boundary, or permute both: "Never-settling room".
- **Nothing dies in a few steps (2026-12-26):** "Fix this idea that everything quickly dies in a few steps. After that is fixed rerun all the things I told you I think this is an issue with your measurement."
- **Rotation root without a count (2026-12-26):** on the proposed room store (read, spread, pairs taken back): "There should be a local dynamical reason for it without a count that should be possible no look for that?"
- **Charge spelling (2026-12-26):** `a.charge + b.charge == 0` for R1: "spelling is fine".
- **Darkness cascades (2026-12-26):** on dark points lasting one tick: "I would much sooner suspect that its maybe then cascading between sure that one not being neutral but then on the next step where it came from would be which then leads the boundary to be empty again on the next step no? Need to reason a bit further."
- **Travelling darkness and full hydrogen (2026-12-26):** on searching Movement/trade variants where a point's ways move together: "For the dark travelling thing which yield the root yes you can search for it more sure.. And try to recover the full hydrogen"
- **News at 1, fully local (2026-12-27):** asked whether "news at 1 a tick" applies per ray or to everything a point holds (the swap reading, where a point's other rays are carried with a hole): "what does this mean everything travels at one tick aready no, nothing should overlap or be dependent, local fully no". So the swap is excluded: every ray steps once on its own, nothing is carried along with another's move.
- **Charge attraction (2026-12-27):** on the /c reading "a charged ray turns, of the ways round it, towards the side where the polarities beside it are opposite its charge": "Prototype it" (scratch, both levels; adopt only with the user's OK).
- **The cut (2026-12-27):** "Leave cut out": hydrogen doesn't need it; layer3 stays out of main.
- **Validate every idea, then loop (2026-12-27):** "Once they return try to validate all my previous ideas, seeing if you can make it all work with the new findings. Then continue the critic loop taking inspiration from existing literature properly. Thinking of certain things to test for elements and other things like quantum mechanics. Work autonomously from here."
- **Round 10 decisions (2026-12-27):** on the four ranked decisions (connections responding to update density; energy as frequency for the vacuum; a recoil wording for steering; `pulled`), answered shifted by one:
  - **Energy as frequency (to remove drag):** "Again drag might be so small an effect it and energy might be not hindered by it on the aggregate always keep that sort of thing in mind." Judge drag by its size on the aggregate; don't reword creation to remove a drag that may be negligible.
  - **Recoil for steering:** "why would this be needed and how would it work?"
  - **`pulled`:** "explain it to me."
  - **Connections responding to update density:** "HOw would that follow from local dynamics without a count or something."
- **What would recover the most (2026-12-27):** on the proposal (a phase on every ray, advancing with each turn, out-of-phase rays cancelling; possibly ways added and removed by events): "First. Gravity is also a property of space in the folds. Make sure to in the story keep references all these things you also mentioning to me here. WHat is this phase? Isnt it just another polarity which interacts in another way so XOR^3?"
  - Gravity is not only a shadow of emission: the folds are space, and gravity lives there too.
  - Every literature reference given to the user goes into the article (Physics.tsx).
- **Refraction's purpose (2026-12-27):** asked whether /t means every matching trade at a point within a tick (as the engine runs it, ~5.6 moves a ray a tick) or one trade a point a tick: "I mean the point of it was to spread from a discrete setting at 1/R^2 if that can be achieved locally in a different way which would recover QM you can change it. What else moves if it's changed." /t is there to spread a discrete source into 1/R²; any local rewording that keeps that and recovers QM may replace it. Audit what else changes first.
- **The clock as an aggregate tradeoff (2026-12-27):** on critic round 11's "with a global tick, moving clocks must slow by their own dynamics; T5a's sending falls linearly in β": "Again I hammer on the fact that the clock idea can be an aggregate effect like the mass/velocity tradeoff as youve been discovering. Just because there's a global tick doesnt mean that the clock of internal states because of things like this tradeoff isnt slower. Its not about dynamics being slower it's about the internal update which is just also dynamics always moving at c." Everything moves at c; what a moving body spends on translation it doesn't spend on internal motion, so its internal update (its clock) is slower as an aggregate. Time dilation is that tradeoff, not slower rules.
- **Plan approved, and everything moves to the editor (2026-12-27):** on the plan (a shared measurement kit, one engine branch with every switch, the GPU check, then the Refraction choice): "Yes execute the plan. Move everything to the physics.orbitmines.com main branch which isnt yet there. We're working there only now. The measurement tools are also the editor, they nede to be visually displayed, same for tests of a theory when viewing & editing a theory. If theres a way to visualize the measurements we want that as well."
- **All measurement tests in one list, checked in the background (2026-12-27):** on the design brief's "a theory's tests as rows": "I kind of meant literally all the tests of measurements for physics are in one big list all checked in the background, cached if no changes etc.." Then: "So that we have a big setup of what physics is supposed to do and what the theory actually supports"
- **Every law opens its own picture (2026-12-27):** "Clicking on a specific law/test/measurement, should open up a visualization in the session for that specific one which demonstrates the effect visually in some appropriate way. Always add that as a requirement for what is in there, by default hiding the right panel unless that test can be configured appropriately."
- **A law's picture must explain the law (2026-12-27):** "The visualziation actually needs to make sense with what the measurement is for. In the sense that sure the simulation can be part of the visualizatino but part of it must also be explaining what each law/measurement actually is/does visually showing its effect. It needs to be useful!" Also: clicking a law's row (not one result) opens its picture under the selected theory.
- **Cover all of physics, and a report for sessions (2026-12-27):** "What about things like the elemnts we mentioned and other tests for matter. I want you to cover all existing physics and see what is missing from these tests and introduce them. Also make something which gives a report of the entire theory, its result that a clade session can use in markdown form to start a session and reason from there."
- **Laws list: sorting, theorems, graphs, accurate tests (2026-12-27):** "they're not sorted properly on first load causing a reload when clicking on on a thoerem. Are there theorems in the theorem section that should also be a measurement thing like this. Also I want graphs, visuals things you would see in normal physics for these visualizations alongside the simulation that was used to test the things. I dont feel like youve properly explored yet what kind of visualizations would be useful for demonstrating each effect. Also make sure that each test is actually an accurate test or not as they are being executed." (So for the laws, physics-style graphs ARE wanted, beside the simulation; this overrides "pictures not graphs" there.) Also, earlier: laws apply to every theory that has what they need.
- **Momentum in whole kicks; slow bodies are aggregate (2026-12-27):** asked how a dim body (m ≈ .24) can coast at .1 c when /S.1's momentum is a sum of whole ray kicks (it rounds to 0): "Aggregate, keep whole kicks": a slow dim body moves now and then; its speed is the average over many ticks. Needs a reading of how /S.v moves a body with p < m.
- **100× faster, one backend (2026-12-27):** "Also put an agent on seeing if it can reach 100x speed on the simulations which need to be run. Everything is too slow. Im assuming everything still uses the same backend? It should Both the discrete and continuous versions CPU and GPU"
- **Rings and graph placement (2026-12-27):** "On all these visualizations theres these green rings which dont add a lot what is that? And its shown over the rendering of the simulation which doesnt add a lot. and the graph is sometimes overlayed in the wrong place on the screen"
- **A graph only where it helps (2026-12-27):** ""The graph" was meant to be, something useful for each visualization graph-like if useful for that particular thing, not a graph shown at every visulization."
  - **Correction (2026-12-27, test audit):** the premise of that question was a measurement artefact. Nothing in the body rounded to 0: the harness laid the starting velocity as round(m·v). The answer stands as the reading for slow bodies.
- **XOR lands like XOR+XOR (2026-12-27):** asked whether XOR's 'merge' landing (two alike rays on one way become one, losing polarity) is a misreading of XOR.ray, whose header keeps every ray's polarity: "Land XOR with darkc": merge is a lowering misreading; XOR keeps polarity exactly; no rule text changes; re-measure XOR.
- **A clicked law expands on the left (2026-12-27):** "the tab on the left when clicking on a specific test doesnt expand to be able to click on the references etc.."
- **Use the machine fully, keep it usable (2026-12-27):** "Yes it should always try to use most cores to do the test work if possible. Or the GPU. Just use as many resources as possible while having the pc be usable"
- **The law's simulation must be useful too (2026-12-27):** "the simulatino shown must be useful as well, right now it's not. Perhaps alterenate visualization of the simulation makes sense"
- **Law views (2026-12-27):** orbitals use the existing counted rendering; pull shells and doppler crests are the useful ones but must look better; "they need to not be so hazy" - crisp lines, no glow or blur.
- **Reference theories as colours (2026-12-28):** "Have a consistent color for GR/Newton in all the graphs instead of different patterns of the graph. They should be colors."
- **Autonomous from here (2026-12-28):** "work atonomously from here make sure the tests keep running" - performance agent (massive gains only), test-builder, critic+researcher pair (missing tests and data, minimal rule changes, non-trivial space, the electron cloud's polarity, XOR+XOR configurations).
- **`part` lowering reading (2026-12-28, ledger-v2 1e4b7cc1, not a user answer):** a parted link is gone on both sides (DEG dynamic); the orphaned ways at a parted point are re-paired "most opposite first", so intact lines survive, a re-paired way may bend a ray at a nucleus's edge, and a leftover way (a "line alone") reflects. Picked because it keeps polarity exactly (dangling ways leaked ~300 rays a tick); the user can flip it (critic W36).
- **A body's charge (2026-12-28):** "bodies create rays. Charge is an disproportinate region with a particular kind of charge polarity of a ray. So locally yes it might create that, but it gets annihiliated elksewhere." So a body sending charged rays is allowed; charge is a region's imbalance, not a conserved per-ray count; judge it on whether what is made locally is annihilated elsewhere (bounded, not pumped), not on exact Σq.
- **Alike-pass (2026-12-28):** "SHould be tested then."
- **Engine work is general (2026-12-28):** "these should be general fixes for any theory ... everything should be derived from the rules right? So the GPU/CPU implementation of the field and discrete setting should also be generally fixable." No per-theory code paths or per-theory routing; fixes and speed come from the rules' lowering. "I see barely any speed improvement."
- **Fix the tests (2026-12-28):** "I also dont see any actual proper fixes for all these tests yet. Generate and see if you can fix them all. Ask me constant questions to guide the search for useful abstractions or issues."
- **Creation on own ways (2026-12-28):** "1. And like I said everything should happen like an autonmaton rule order shouldnt matter such that these issues dont arise again" - /2 acts on the point's own ways only; the whole lowering must be an order-free automaton (each tick reads the old state, writes the new), so news can't hop more than once a tick.
- **Refraction (2026-12-28):** "State-chosen, reversible" - prototype /t choosing its way from the point's own state, no coin (quantum-walk-like).
- **Charge is the charge label, as an aggregate imbalance (2026-12-28):** "Charge label is accurate you're just confusing the two. When I mean a dispropritate region of a certain polarity. I mean of a certain polarity in CHARGE. polarity is the general word here. POLARITY is not necessarily relevant for this no? But either case both for POLARITY and CHARGE, only a disproprorinate region WHETHER IN TIME OR IN SPACE (so aggregate effects in time or in space) is what a charged or polarized region is." - "polarity" is the general word for a ray's sign (in charge or in polarity); a charged/polarized region is a disproportion of that sign over a region of space or a stretch of time (aggregate), not a per-ray conserved count. Bodies sending charged rays stays; the wind is a physics problem to solve, not a definition to change.
- **Expansion (2026-12-28):** "It might just be that the amount of matter there is there's just a lot of folded points. But that slowly over tiem these seem to be getting released and thus expansion happens. See how far that phrasing gets you" - expansion as folded points (matter) slowly unfolding/being released, adding points and so distance; pursue that reading.
- **Folds shorten paths (2026-12-28):** "THat's the whole point of a fold yes." - a ray at a hub may leave by any of the hub's ways continuing its line; folds shorten the way between bodies, release lengthens it (expansion, lensing, Shapiro follow from this). Supersedes the W32 reading that rays keep the lattice line through a hub.
- **Same-way annihilation is all of /M.1 (2026-12-28):** "1. All for M.1 Keep the three theories in sync like this of any other discrapancies, they should be extensions of each other if possible." - a +/- meeting on one way deactivates, grows `leaving` and folds, like /M.1; G, XOR, XOR+XOR should be extensions of each other, so any lowering discrepancy between them is to be removed.
- **Theories in sync (2026-12-28):** approved all three: unify rule ids across G/XOR/XOR+XOR (same rule, same id); write XOR's opposite-pair creation into its rule code (no hard-coded PAIRED in the lowering); the alike bounce grows both rays' `leaving` symmetrically (order-free).
- **Order-free tick (2026-12-28), to the choice "all rules read tick start + priorities" vs "collide then stream":** "Some other way which doesnt use extra memory, and is more convenient. THere shouldnt be conflict or need or priority." - neither; the rules themselves must be such that no two can touch the same thing in a tick (commuting / disjoint by construction), in place, no double buffer, no tie-break priorities.
- **Straight on at a hub (2026-12-28):** "Line identity kept" - a way's paired way (its line) is carried through the fold; the hub inherits the pairings and a ray leaves by its own line's partner. No coordinates, no choice.
- **Whole tick reversible (2026-12-28):** asked whether the whole tick should be reversible (folds remember what annihilated, unfolds return exactly that), only refraction, or all but bodies: "Whole tick reversible". Unitarity, interference and exact time reversal become targets; /1 and /2 to be reworded so the tick is a bijection, ideally with no extra memory.
- **Pair creation from signed fields (2026-12-28):** "Signed fields, general" - no new Ray word: any signed field (values summing to 0, like polarity or charge) is created in opposite pairs, so creation makes neutral; the lowering derives it from the field's values, not its name (replaces PAIRED = ['polarity']).
- **Two-phase tick adopted (2026-12-28):** asked "Adopt the two-phase tick?" (edges and points alternate, each owner applies one rule from its own state in place, 1-bit creation block per point, folds at phase end; fixes XOR's momentum loss), the user chose "Approve, adopt it": reword the .ray into the two phases and rebuild the engine (rays, field, card) deriving each owner from the rules' reads and writes; then re-measure the vacuum and Newton.
- **Reversibility as bookkeeping (2026-12-28):** asked whether it "shouldn't have an effect, more of a bookkeeping thing": "I mean of course do what makes sense physically. But I think unafffected is better. and we kind of want it not to cost extra memory, it shouldnt right?" - Note (mine): exactly unaffected AND no extra memory can't both hold (a bijection on a fixed state can't make every start settle to one ρ∞). Physical reading taken: microscopically reversible in the existing cells, macroscopically as today - the record hides in the vacuum's fine state, the density settles coarse-grained (as in reversible lattice gases), visible physics kept as close to today's as measured. Ledger-beside-the-world (extra memory) is rejected.
- **Two-phase details (2026-12-28):** asked four questions from research/2026-12-28/orderfree/two-phase-spec.md: (1) point phase guards: "Separate points" - /2 at Vertex{neutral}, /t at Vertex{busy & vacuum}; (2) a body's step /S.v: "Yes, at phase end", settled like a fold; (3) no-carry (no fold while another edge between the two hubs carries a ray): "Write it into /1"; (4) XOR+XOR steering: "Steer only if free" - a ray steers only into a line dark at both ends, else goes straight.
- **No-carry word (2026-12-28):** "New word carries" - a new Vertex word `a.vertex.carries(b.vertex)`: some other edge between the two points' hubs has a lit end; /1 ends `a.vertex.fold(b.vertex) unless a.vertex.carries(b.vertex)`. Record in implementation/README.md.
- **Steer-if-free syntax (2026-12-28):** asked whether a nested ternary and `s.behind` on a `:=`-bound way are valid Ray in `s := x.steered; x.hand(x.bounced == 1 ? x.behind.steps : (!(s.active) & !(s.behind.active) ? s.steps : x.steps))`: "Yes, valid as written". Record both in implementation/README.md.
- **Reversible tick = second-order (Fredkin) (2026-12-28):** after the fold-bath store failed (83-86% reversal, ρ follows start, percolates), asked which compromise (Fredkin 2x fixed memory / growing ledger / in the cells / drop reversibility): "Fixed 2× memory (Fredkin)" - each tick is today's rule combined (XOR) with the state two ticks back; exactly reversible at a fixed 2x memory; dynamics differ, so vacuum and every law get re-measured.
- **Reversibility settled (2026-12-28):** after Fredkin was measured (100% reversal at 2x memory, but ρ ~.55, flicker, start-dependent, momentum lost), asked ledger / Fredkin / irreversible: "See which one agrees with physiocs, but irreversibility is fine." - Decision (mine, by the numbers): keep the two-phase physics; annihilation and creation stay irreversible (the arrow of time), Fredkin dropped. Running back is done by replay from the start and seed (deterministic coins, checkpoints), no extra memory, physics unaffected. The reversible state-chosen /t stays (a bijection where it acts) for interference. Supersedes the second-order entry above.
- **How a join connects (2026-12-28):** asked carries-a-line-on / couples-via-refraction / inert pipe: "Permute which one is the local graph-local" - run all three readings, keep the one under which joins act as real graph-local connections (Bell/CHSH across joins with no-signalling, joins-local); ask only if more than one works.
- **Autonomous (2026-12-28):** "work autonomously from here" - agents keep going without waiting; questions only where a .ray wording or a genuine choice between working readings needs the user.
- **Charge gate in /1 (2026-12-28):** asked whether a charged ray meeting a neutral ray of opposite polarity should annihilate (the "charges cancel" gate only between two charged rays), with the prototype numbers (no jam, charge bounded): "Yes, reword /1".
- **G's uniform-start blink (2026-12-28):** an exactly uniform G start (all lit or all dark) blinks with period 2 forever; any uneven start settles to ρ ~.12 in 3-5 ticks. Asked whether it matters: "Fine, it's measure zero" - the law is "settles from every start that isn't exactly uniform"; no rule change.
- **Fewer questions (2026-12-28):** "I said work autonomosuly from here as much as possible" - decide by the rules, the recorded answers and permute-when-unsure (run every reading, adopt the single survivor; if several work, pick the one closest to the user's stated picture and record it as a dated reading the user can flip). Ask only when nothing in the answers settles it and a wrong pick would be costly to undo.
- **Gravity is in the vacuum, already settled (2026-12-28):** asked, after dim bodies showed no lit-share or heading profile past ~1 hop on either tick, how a body's influence reaches a distant body: "Weve had this discussion again and again, shouldve already settled this. The vacuum shoul,d show this. GO back in our conversations on what I said" - i.e. section 3: rays on folded points prevent them being handed back, the space stays annihilated (HELD), and that discrepancy in the vacuum spreads at c. Judge gravity on held space (a point folded, tick by tick) by shell and its spread, not on lit share; never re-ask where the pull lives. Also asked whether to land the two-phase rays before the field: "Wait, land together".
- **Join default (2026-12-28):** after the permutation (pipe fails; line and coupled both couple, news ≤1 hop a tick, no-signalling holds, |S| ≤ 2), asked line / coupled / keep both: "Keep both" - both stay as switchable readings (JOIN=line|coupled), no default chosen yet; decide later, e.g. by Bell correlations once light works.
- **What the field must be (2026-12-28):** asked how the field should follow folds (two species single/folded, singles' share only, or full hub sizes) after singles were found quiet 16x the independent estimate: "It needs to do anything the rays does but just faster." - the field is the rays' dynamics in expectation, with nothing left out: every structure the rays carry (folds, hubs, held space, bodies) it carries too; a closure that leaves a known gap is not acceptable, only the cost may differ. Judge it by rays = field on every observable.
- **Fast level = GPU rays first (2026-12-28):** after the expectation field stayed ~20% low on G (the rays' state carries correlations along lines over several ticks that a one-probability-per-cell field can't hold), asked keep-building-the-field / GPU rays are the field / both: "Both, GPU first" - land the two-phase tick with the GPU-run rays (seed- and box-averaged) as the fast level; keep building the noise-free field in the background and swap it in once it matches the rays on every observable. Laws judged on the GPU rays need enough seeds for their size.
- **Held space stops at shell 1: permute (2026-12-29):** after the brightness ladder on the two-phase tick (G 16³, 16 seeds) showed a body's extra held space only at its neighbours (shell 1 linear in b, ~40 %pt per unit b; shell 2/shell 1 .04 ± .04 against .5 for 1/R; the hub-/t fix cut shell 1 ~3x), asked permute the free readings / judge on the field / user explains: "Permute the free readings (Recommended)" - rerun the ladder under each reading the rule text leaves open (unfold a/b, steer-if-free, join reading, plus the modulated source) and keep whichever carries held space past shell 1; report it.
- **Held space stops at neighbours under every reading tried (2026-12-29):** default and 'members only' unfolds both give shell 2/shell 1 ~0 (1/R and 1/R² excluded >4σ), the modulated source sends no front; asked what next: "Find what the lowering misses (Recommended)" - compare section 3's wording line by line with what Tick.ts does (who can hand back, what a held point blocks, whether held neighbours change creation nearby), list every place they differ, permute those; no rule change without the user's approval. Also run the remaining Kernel switches (lights/folds 'all it holds', grows, keeps, trades) per the critic's W61 probe.
- **Fact 1's beat is aggregate (2026-12-29):** asked, after the beat was shown unstable as an exact state under every reading (one defect multiplies up to 24x every two ticks), whether to add a phase bit: "This is just an aggregate effect which AT LEAST happens in G. On aggreagate in G^XOR, and at least in a region where there isnt a lot of mass around. With mass youd have to see whether this holds or not." - no new state; the beat is a statistical property of the settled vacuum (create/annihilate alternating on aggregate, e.g. a period-2 component in regional counts), to be shown in G and G^XOR away from mass, and measured near mass to see whether it holds there.
- **Landing needs gravity (2026-12-29):** after the two-phase merge was reviewed and ready (gravity still only at shell 1): "Requirement for landing is gravity working". The two-phase tick stays on its branch (joint) until held space round a body carries a long-range law on it; then it lands with gravity.
- **Fewer agents (2026-12-29):** "4 agents is a bit too much focus on the Gravity thing with 2 agents." Run gravity with two agents: the engine (lowers readings) and the test-builder (runs and judges on the card against the critic's written gate). The critic and the researcher are stopped.
- **Gravity is held space AND annihilation (2026-12-29):** after held share alone showed no reach past shell 1: "Gravity would be both the effect of folded space being held as the rays themselves annihilating. I hope thats being taken into account properly". The gravity observable is the vacuum's deficit from both: points held folded, and rays annihilated (/1 meetings, a body's rays with the vacuum's), by shell against the dark twin and its spread. Held share alone is not the full measure; the pull on a test body is the judge.
- **The two-phase additions are changeable (2026-12-29):** after the engine listed how the two-phase tick changes the fold push's response to a source's flux (C1-C7): "These new ideas are changable, identify which they are and fix them". Changeable = what the two-phase design added on 12-28, not the user's own picture:
  (a) /1's no-carry veto (`unless a.vertex.carries(b.vertex)`);
  (b) /2's 1-bit creation block ahead of a lit ray and the `was.lights_around` gate;
  (c) the point-phase guards (/2 at Vertex{neutral}, /t at Vertex{busy & vacuum});
  (d) one fold offer per hub per tick (mutual-best contest of roots);
  (e) steer-only-if-free (XOR+XOR).
  Kept as the user's own: order-free local automaton with no extra memory; section 3 held space plus annihilation as gravity; creation on own ways; folds shorten paths with line identity at hubs; settling from any uneven start. Fix = permute (a)-(d) as reading switches, judge on the pull on a held test point (outflow x R^2, pull x R^2 flat, the W65 gate) with the vacuum still settling, card parity and order-freedom kept; adopt the survivor (closest to the user's picture if several) and reword the .ray to match.
- **Fix with the purposes in mind (2026-12-29):** "But also consider the wider physics ideas! Refraction for instance the rnaomd choose was an issue for some physics idea. Consider why those decisions were meant in the first place when fixing them without thought". Each changeable addition keeps its purpose (research/2026-12-29/purposes.md): the veto keeps polarity/charge exact and hubs from percolating; the block gives one vacuum and a travelling front; the guards make the tick order-free; mutual best stops space collapsing; steer-if-free and the state-chosen reversible /t keep bijections and interference (QM); /t's own purpose is the 1/R^2 spread, and the user's G/c refracts on annihilated points. A gravity fix passes gravity AND every purpose check it touches.
- **XOR+XOR hand-back order (2026-12-29):** on the two-phase tick the hand-back is inert as written (creation lights the point's own ways first). Asked, with the nucleus test (600 cells, 1440 closed ways, 8 seeds x 1000 ticks: as written -1+-8, reads tick start +59+-13, before its lines +61+-4, one-phase ~620): "Before its lines" - the hand-back acts before creation lights the point's ways (readings.handBack 'before its lines' becomes the default on joint; reword XOR+XOR's .ray to match). The nucleus's electrons at ~1/10 of the one-phase level remain open.
- **Batch worlds on the card, generally (2026-12-29):** after hearing that a two-body pull on the rays needs hundreds of seeds (a ~1e-3 bias a tick on ~0.1 random folds) and that the 100k-star pictures run the derived law, not the rays: "Yes do that, remember in a general way." - batch many worlds (seeds, twins, readings, positions) into one card dispatch, for any theory, reading and harness, bit-identical to single runs, exposed once in the engine's card API.
- **Test gravity far out on fields made from the dynamics, not trusted derivations (2026-12-29):** after the hand-derived field (ff10) matched the rays at the body's first shells but not past them: "That's why it should be tested on equations and fields produced from these dynamics. But I dont trust the current derivations. SO we can test it further out". Reading taken: build the far field from what the rays themselves do - the conserved quantities the rules keep (heading exactly) plus constitutive relations and transport coefficients MEASURED on the rays (equation of state, Green-Kubo), and the body's near field measured on the rays as the boundary condition; check it shell by shell against the card rays at 16^3-28^3 before using it far out (R 50-100+). No hand-derived factor is trusted without a rays check.
- **The block covers the whole point (2026-12-29):** asked which point and lines "none where a ray a step on was lit as the tick began" covers - the whole point a ray just left (as lowered, rho .100, nucleus net +6 at t 300), only that line (rho .19, +131), or the point the ray heads into (rho .15, +95) - all three passing the purposes, none restoring the one-phase nucleus (~+520) because circling - rays on closed ways are never cleared: "The whole point". The block stays as lowered; the gravity results stand; the nucleus fix has to come from what cleared the circling - on the one-phase tick.
- **Busy points hand back when unblocked (2026-12-30):** asked whether, besides empty points (Vertex{neutral}), a busy point should hand back after its refraction onto the ways it left dark - nucleus +61 as written, +364 when unblocked (cloud as today's, 14 seeds), +1264 at every busy point (cloud lost) - G and gravity unchanged in all: "Busy, when unblocked". Rule /2 must be reworded to carry it; the wording comes to the user for approval.
- **Rule /t wording and x.was.blocked approved (2026-12-30):** XOR+XOR's /t becomes `x.trade` then, `if !(x.was.blocked)`, the hand-back onto the point's dark joined (+) and as many dark lattice (−) ways; new word `x.was.blocked` = true where a ray a step on along one of x's lines was lit as the tick began (the "none where" clause of x.was.lights_around standing alone): "Approve x.was.blocked". The hand-back block stays written out in both /2 and /t (no Vertex += yet).
- **Derive the field and run it large (2026-12-30):** after the rays' test-body pull rode on a box-wide drift that never settled by t 9000: "Why not just derive the field from it and compute the large field? That's the point of the field setup no, that its equivalent and can run a large box." Taken as: field v2 = ff10 plus the point-state x way joint and test-body recoil, derived per engine word, validated against the card rays (takes, held, pull/recoil at R4-6, the drift), then on the card at 64^3+.
