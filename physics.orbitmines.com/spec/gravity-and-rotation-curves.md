# Gravity and rotation curves from G's rules: what has been tried, what holds, what is ruled out

One document for every line of argument explored in session 891d8707 (2026-12-01 to 2026-12-21), so a later session does not
walk the same steps again. The numbers, scripts and raw outputs are in `_todo_/gravity-readings/` (README.md there is the
running record, section by section; the `small/` folder holds the C and Python runs). Nothing here is in G's rules unless it
says so: **G's rules (`implementation/physics.ray/theories/G/G.ray`, `Space.ray`, `Theory.ray`) are unchanged by all of it.**

---

## 0. The standing requirements and working rules

What a reading has to meet before it may go into the rules (the user's list, repeated over the session):

1. **One kind of ray.** Vacuum rays and source rays are the same thing, intrinsically linked; no mark, no second kind, no added rule.
2. **Newton.** Attraction in proportion to both masses and 1/R^(D-1), equal and opposite; every body falls alike.
3. **Arrival** at c-bar at any distance.
4. **Inertia.** A lone body coasts at any speed; a standing body stays still.
5. **A ring pulls itself; orbits close; the vacuum is stable** (settles to one density from any start).
6. **GR.** Light bending through the held clock (`Prove.ray`, held metric A = 1 - r_s/r, A B = 1).
7. **a_0 and flat rotation curves.** The root of the mass where the pull is weak, Newton where it is strong (v^4 ~ M), a_0 tied to H_Lambda.
8. **The levels agree**: discrete (World) and continuous (Field, Medium, derivation).

Working rules that came with them:

- Fully derived from the rules, nothing assumed. **An alteration has to fall out of the existing rules, not be a new rule** (2026-12-21).
- Dynamics totally local: no ray owners; a body may be affected by its own rays (a torus, a ring).
- When unsure, permute every reading and keep the single survivor; ask only if more than one survives or the choice is the user's.
  A change to G's rules is proposed to the user first, not made.
- The tick's length is undefined ("can be much smaller, dunno"): do not ask about it.
- Never offer "pick a lattice"; DEG (the number of ways) is a dynamic count.
- Answers the user already gave (do not re-ask): GR is the held metric from the move-or-emit trade; a_0's rate is per meeting,
  epsilon = 2 sigma F (1 - rho) rho^2, H_Lambda = epsilon/D, a_0 = v H_Lambda; sqrt(Omega_Lambda) is the vacuum's growth had the mass not
  been there; "rotation curves: creation at the edges of mass fields, made space, solved over the field, never pointwise".

**Always check the measure itself.** Four results in this session were overturned only because the way of measuring was wrong (see 9).

---

## 1. G's rules as they stand, and what they give

Order: /1 Annihilation (two rays meeting on an edge; the two points fold into one), /c Movement, /4 Arrival, /2 Creation (a NEUTRAL
point, nothing standing on it, is handed back a point and lights every exit), /S.1 Emission (a source lights the NEIGHBOUR's ray),
/S.v Transport.

Run unchanged on every level (`small/world.ts`, `levels.ts`, `free.ts`):

- **Medium** (3D, held body, mass .01 to 8): pull ~ mass^1.000 R^-2.01. Newton, no root. A body let go gains exactly the held pull
  (1.0000), where the closing g = g_N (1 + a_0/g) asks 35 times more. The flat curves Medium showed before came only from the typed
  factor `Medium.recur_at` (own = 2), which writes the closing in. **Never cite Medium or the galaxy films as evidence while that is on.**
- **Field** (flat box): mass^1.000, R^-.93 - Newton in two dimensions is 1/R, so a level circle speed there is not evidence.
- **World** (BCC8): a body's rays are scattered within two steps (straight on has weight 1 against 2 n_f = 8.8 folded), so there is
  no long-range pull on a body in the World at all. Field and Medium let source rays go "straight and whole"; the World does not.
  The levels disagree here, and no permutation of /c, /2, /S.1 run gives both a settling vacuum and a far-reaching current.
- Fixed in the source on the way (discrete World only): `Geometry.steps` in c-bar not cells; `Vertex.drift` nought (World bodies coast).

**Why a settled vacuum cannot give a root (the core no-go, met again and again):** a vacuum that settles to a stable density
answers a weak push in proportion to it. On a line points less right rays (and less left rays) is exactly conserved, so what a
body sends is carried, never made or lost: mass = emission and a conserved flux, Newton. A root at the weak end would need the
vacuum's response coefficient itself to go as the root of the push; in every reading run it is a constant.

---

## 2. Readings that give Newton (each changes G, none adopted)

- **Reading B: straight rays, whole-point creation, a source lights its own point, many ways.** Passed every averaged box test
  (1/R^2, both masses, ring, coasting, orbit at 10^6 ways). **Fails in 3D run exactly**: a point that fires refires every tick and
  the vacuum freezes (the line runs drew other axes at random and hid it).
- **Heading-keeping turn** (`small/keep*.c`): a trade at a point is open only where it keeps BOTH the number and the net heading
  (two lit ways for two dark with the same sum); creation lights the neighbours' rays along every dark line; a body lights its own
  rays. This changes /c, /2 and /S.1. It meets: one kind of ray, a settled vacuum (one density from any start, discrete = continuous
  within 6%), a 1/R^2 field, attraction in every direction, both masses when dim, a standing body still. 24 ways (12 of (1,1,0) and 6
  of (1,0,0) twice, sum x^4 = 3 sum x^2 y^2) is the smallest even set. It does NOT meet: steady arrival (a vacuum that keeps only
  heading has no pressure: a long wave has speed 0 and only spreads), the root (power 1.000 at every distance), coasting (a stepping
  body pushes itself; at 48+ ways and dim it coasts when it sends nothing on a step and trades places, `Vertex.swap`).
- **The pulse** (creation asks the line as the tick opened; opposite rays landing on one point meet; straight rays): steady arrival
  (one place in two ticks, R 8 to 20) and nearly coasts, but no mass law, and in open space bodies PUSH apart (10 of 12 variants).
  The attraction seen once was a small closed box a line could go round. Out.

So the two vacua each hold half: settled (heading-keeping) has 1/R^2, both masses, dim coasting; the pulse has steady arrival.
Neither has the root.

---

## 3. What a flat rotation curve needs (deduced, data-checked)

SPARC, 2804 radii (e_V/V < .1), rms in dex of log g_obs/g_model:

| Model | rms |
|---|---|
| Newton | .517 |
| The closing g = g_N (1 + a_0/g), a_0 = 2/9 c H_Lambda = 1.204e-10, nothing fitted | .144 |
| g^2 = g_N^2 + a_0 g_N | .149 |
| Extra vacuum ~ root(arriving)/R, pulling by what it encloses | .150 to .154 |
| Extra vacuum ~ arriving (power 1) | .301 to .354 |
| Covered lines / area | .270 |
| Ball level a_0 r_e/R outside r_e = root(M/a_0), a_0 fitted 7.9e-11 / the chain's | .144 / .159 |
| Onset of the flat stretch L ~ M^q, q free | .149 at q = .50 |
| Edge ~ M^(1/3) (a filled ball) / M^(1/2) | .185 / .144 |
| Flat up to E r_e, Newton beyond: E = 1, 2, 3, 5, 10+ | .296, .206, .170, .152, .149 |

Half the measured radii lie beyond 2.2 r_e, 95% within 6.4 r_e. So:

- The extra has to go as the **root of the mass** and as **1/R** (an acceleration, v^4 ~ M), and it has to reach **past** the radius
  r_e = root(M/a_0) by at least about 5 r_e. A flat stretch that ends at r_e is ruled out (.296).
- Star by star a root would be 3e5 times too large for 1e11 stars: whatever does it acts on the **summed** pull.
- **Exactly what the closing is** (`boundary-law.py`): write g = g_N + a_0 q, x = g_N/a_0. Then g = g_N (1 + a_0/g) is **q^2 = x (1 - q)**:
  a store at the boundary of the PULLED body, filled by what arrives only where it is empty (1 - q, as lighting takes a dark way) and
  emptied two at a time (q^2, as a meeting takes two rays). The shapes are the rules' own (/1 and lighting). Its conditions from the
  data: the vacuum's own rays may feed it at most at .001 a_0, and it may lose single rays at most at .1 a_0. So the store must be out
  of the vacuum's phase - in a settled vacuum the vacuum feeds it at D/v = 13.5 a_0 and the root is gone (power 1).
- The root cannot sit at the SENDING body: heading is kept, so past any closed surface the pull spreads over 4 pi R^2; an edge can
  turn M into root M but never 1/R^2 into 1/R. One root where the flux becomes motion gives both. So it sits at the pulled body.
- Kept amounts (`kept.py`, 576 combinations of how an amount moves and pulls): root(M)/R appears in 8, and in all 8 the pull is the
  root of what flows. The one not excluded: flow as the slope squared, pull as the slope, in an already full vacuum.

---

## 4. Ideas for the root that were run and failed (do not rerun)

- **Phase / acceleration** ("the vacuum pulses, a body moves or sends, accelerating piles beats up"; since 3 Dec "the vacuum's growth over
  an accelerating heading's life v/g", the c0810ca closing): 15 counted permutations of the parity argument, none bounded when steady and
  growing when accelerating. Run exactly: accelerating bodies feel no extra pull (1.000 +- .002). Per tick the excess is the same at every g;
  the 1/g comes only from summing over the window v/g, and g_N acts over the same window, so it cancels: a changed G, not a root.
- **Memory windows**: v/g, c/g, 2c/g at a_0 are 16, 79, 158 Gyr (universe 13.8, an orbit .2). Any root from a place's or body's own
  history is excluded by time alone.
- **Recursion** ("accelerating meets more of the outside, which accelerates more"): any constant feedback k compounds to g_N/(1 - k),
  in proportion. The extra must be larger at SMALLER g. Measured k is nought within errors.
- **Made space at the edge pulls by itself** (user, 25 Nov): made space goes as rays^1 (pulse) or rays^1.4-1.8 (growing vacuum); no root.
  But it showed a region round a mass where the vacuum does not grow, edge at a fixed ray density, so **its radius goes as root(M)**.
- **Eighteen reasons** (`root/reasons.py`): ball volume, surface, radius; body surface; growth; flows; chance; shares; break-even.
  Six have the right powers; none survives the rules. The local ones need an EMPTY outside; a vacuum with its own rays answers in proportion.
- **The ball as acceleration**: by /S.v a pull is already an acceleration; root(M)/R^2 stays 1/R^2. A level c r_e/R as an inflow speed
  kept up by growth has the right powers but needs an inflow of .17 c at 30 kpc and its own change pulls 1e5 times too hard.
- **537 permuted ideas** (`small/ideas.py`): none passes. Nearest: growth only where a ray is, lost in pairs, gives root(g_N c H) at the
  right size but needs 280 Gyr of memory.
- **More vacuum near mass** (user's picture, 2026-12-20): fits SPARC as root(M)/R^2 of extra vacuum (.150), but the settled vacuum holds
  extra rays only within about 5 steps of a body, in proportion to brightness, with more folds than creations next to it. Weak fields add.
- **The pulse's extra vacuum**: a far-reaching 1/R^2 change, but the same at every brightness (power 0); many bodies go as
  1 - exp(-n/57.5): it counts lines covered. In open space it pushes.
- **Splitting creation per axis**: the "per-axis square root" was the flat box's own interpolation smearing (void); per axis, lines are
  apart and the pull is nought; coasting fails on every variant.
- **Folding tying the axes together** (random wiring, sphere of great circles): one point swallows .66 to .89 of all places; not stable.

Rays in flight cannot thin each other enough to matter: at pull g a ray meets g R/c^2 = (v/c)^2, 1e-8 to 1e-6, others on its way.
And the rules' a_0 (.0120 c-bar a tick at 8 ways) makes one tick about .95 Gyr off the chain; H_Lambda agrees only at 8 ways.

---

## 5. A source that spans what it has folded in (2026-12-20/21)

User: "the way it interacts at the boundary with a source isn't right; perhaps a source spans more than a single kind of connection of nodes".
Every earlier run had a body of ONE point that held nothing. In the heading-keeping vacuum, 24 ways (`small/spans*.c`):

- A body folds in one point a tick (highest coin both sides, `World.settle`), and a held point is handed back.
- Permuted: swallowing over its own point's edges or every edge it holds (EDGE 0/1); lighting its own ways, every way it holds, or one
  point's worth spread (LIT 0/1/2); handed back where it creates, where every line creates, or where NEUTRAL (BACK 1/2/3).
- **Hand-back where neutral (BACK 3) is /2 itself**, and with every way it holds lit, a lit point is never neutral, so the span is handed
  back only at its SKIN, at one rate (~.015-.019 a place a tick). One rate means 4 pi r^2 (rate) = number: **r_e ~ root(mass)**.
  Settled (box 48, 3600 ticks): edges 2.45, 5.89, 9.15, 12.74 for 4, 8, 16, 32 bodies; power .48 from 16 to 32. Far out the outflow
  goes as the number (1.01): Newton's mass.
- Inside dim, see-through spans pull x R is constant (32 bodies, R 6-14: .039, .040, .036): a flat stretch, but INSIDE.
- **Outside a settled span the pull on one-point test bodies is Newton**: pull x R^2 = 5.25, 5.80, 5.08 (8 bodies, R 8-16); 13.7, 15.5, 13.4 (16).
- Dim spans fill a ball: held ~ number, edge ~ number^.35 (a cube root, .185 dex, out).

### The audit (the user: none of these may be a new rule)

Line by line against the source:

| Choice | Falls out of the rules? |
|---|---|
| Handed back only where neutral | Yes: /2 is `Vertex{neutral}`, busy = a source or an active ray; `unfold` hands back the folded-away point itself (`back := this.alive ? this.held.last : this`) |
| One swallow a pass, highest coin both ways | Yes: `World.settle`, `Vertex.choice` (Theory.ray ~285-310) |
| Swallowing over every edge it holds | **No** as `fold` is written: `return if !this.alive \| !b.alive` (Space.ray ~216) |
| Lighting every way it holds | **No** as `emits` is written: `this.source != None & ...`, a held point has no source |
| The vacuum under it all | **No**: the heading-keeping turn is the proposed change to /c, /2, /S.1 |

**The source contradicts itself here**: Theory.ray ~184, Space.ray ~59, ~330 and `World.commit` say a folded-away point's ways are its
hub's ("the rays on a point folded away stay where they are: its ways are the hub's now"), while `emits` and `fold` treat it as separate.
As `emits`/`fold` stand (EDGE 0, LIT 0, BACK 3): a body holds its 12-15 neighbours, edge 1.2 steps, outflow 1/R^2, power in the number
.99-1.30. Nothing new.

**The user's answer: "whichever one yields the flat rotation curves."** The hub reading is the only one that yields any part (the root
edge), so it is the candidate. Neither yields flat curves yet; the source is not changed until one does.

### Vacuum folds under the hub reading (`small/hubs.c`)

The span runs left folds between vacuum points out. /1 makes them, and under the hub reading a meeting on a held edge belongs to the two
HUBS (root of the folded_into chain), so whole clusters merge on mutual highest-coin choice. Result (box 24 and 32, 1 and 8 bodies):
the vacuum folds 82% of its points into hubs (steady from tick 100); a body's span spreads evenly over the whole box (1.1% of every shell)
and its outflow sinks into the noise; eight bodies run away (66% of the box, still growing). **No field at all.** Simplifications: body
held in place (on an edge to it the body takes in); a ray moves on from where it stands, not through its hub (`outward`).

---

## 6. The probe was wrong: spanning test bodies (2026-12-21)

The root, by section 3, is at the PULLED body's boundary. Every span pull was read on test bodies of one point that held nothing,
lighting their own point: the very boundary the root needs was missing from the probe. So "Newton outside the span" was not a test of it.
`small/spans-pull2.c`: the same spans (EDGE 1, LIT 1, BACK 3), and 48 test bodies at R 8, 12, 16 that span, light and are handed back by
the same rules, brightness .2; galaxy of 8 and 16 bodies; controls with the galaxy dark. Pull = every meeting on an edge from a point a test
body holds to one it does not, weighted as before (heading toward the middle over meetings there less one); also the old one-point reading
and what each holds.

### 6a. Results so far (`small/spans-pull2-bright.raw.txt`, `spans-pull2-dim.raw.txt`; columns: run, R, span pull, one-point pull, held)

- **Bright probes (s = .2) are not probes.** 48 of them outweigh a galaxy of 8 or 16; their spans merge with it and the held region fills
  the box to ~16 steps, so the probes at 8 and 12 sit INSIDE it. Void as a test.
- **Dim probes (s = .02), box 40, galaxy edge (half its shell held) ~4.5 steps for 8 bodies, ~8 for 16:**
  - 8 bodies, one seed: R 12 .068 +- .004, R 16 .044 +- .003 (lit less dark): R^-1.5 +- .3.
  - 16 bodies, four seeds: R 8 -.145 +- .018 (a PUSH), R 12 .090 +- .016, R 16 .116 +- .007 (pull x R 1.08, 1.86): it RISES with R.
  - The one-point reading in the same runs is 50 to 100 times smaller and changes sign: the old probe sees almost nothing.
  - What a probe holds grows in the galaxy's field: extra held 51, 23, 10 at R 8, 12, 16 (16 bodies), R^-2.8; from 8 to 16 bodies it rises as
    the mass^~2. Not a root.
- **Why the box-40 runs cannot settle it**: R 16 is near half the box, where the galaxy's wrapped copy is; the span has a long thin tail
  (20% of the shell held at R 12, 7% at 16), so the probes are in the tail, not outside it; and the galaxy's held count still drifts at the end
  (1882 at tick 500, 1673 at 1000). A pull rising with distance is the sign of that, not of a flat curve.
- Running: box 56, probes at 12, 18, 24, warm 2000, 1500 ticks measured, three seeds, lit and dark (6b).

---

## 6b. The levels part at the root, before rotation curves (2026-12-21)

My C runs (sections 2, 5, 6) are not G: heading-keeping vacuum, no vacuum folds, swallow approximated. G's OWN World (generated package, rules
patched at run time only; `small/hub-world.ts`, `beat-world.ts`, `beat-field.ts`):

- The hub reading in G's World reaches .50, .11, .02, .007 at R 1-4 against .46, .05, 0, 0 as written. No field either way.
- An empty World beats perfectly (all edges meet, all points made again, every tick). ONE body, even a dark one, melts the beat over the whole box in
  ~10 ticks (lit 1 -> .36, 41% folded). Cause, switched off one at a time: the TURN. /1 writes a fold on every edge that met, /c moves rays through that
  fresh record, /2 clears it: a ray out of the beat is turned 8 times in 9. Rays straight, the record weighing nothing, or the turn keeping the ray's
  heading: the beat holds (.998), bright body too.
- With the beat kept, the body is INVISIBLE (after /4 nothing lit anywhere; brightness .25 and 1 identical): /S.1 lights ways right after /2 has lit all of
  them, and a World way holds ONE ray (`Ray.active` a boolean, `untangle` lets neither of two land).
- The continuum (Field.ray) reads a way as a COUNT: a body's ray lands beside the beat's, survives the meeting that takes one pair, and moves at c-bar; and
  `Field.straight` declares source rays straight and whole. Newton in the continuum comes from exactly these two; the World has neither.

So the first disagreement between the levels is not about rotation curves: it is (1) whether a way holds one ray or many, and (2) whether a ray turned
onto a folded way keeps its heading. Until the World and the continuum agree there, nothing about a_0 can be checked on both.

---

## 6c. The levels agree again; what a body leaves, and what can read it (2026-12-22 night, editor projects)

Run in the editor (physics.orbitmines.com), both levels from one theory; project "Gravity 5" (481845790d).

- **The automaton reading of creation (`was`) is wrong for the vacuum.** With `every(r => !r.active & !r.was.active)` the rays' vacuum
  orders after ~100 ticks: all rays on one of BCC8's two interleaved halves, swapping each tick, lit .33, no creation, no annihilation.
  The field from an even start stays balanced (unstable). That was the whole rays/field disagreement of projects 2-4.
- **G's own creation (a point with no ray creates) keeps G's dynamic vacuum** on both levels: rays lit .363, folds 4.3; field .353, 3.5.
- **A body's net outward flow is conserved and linear**: out x R^2 flat from R3 to R16, 1.12 / .30 / .062 at brightness 1 / .25 / .05,
  rays = field. From the rules alone: /1 removes one ray each way, /2 lights every way, so neither changes the net flow.
- **In a bare vacuum, nothing that counts meetings sees the flow at first order**: a pure flow is +d on a way and -d on its opposite at
  the same density, and meetings go as rho_d rho_-d, which changes by -d^2. At brightness ~1 everything is second order: the record and
  the annihilation rate go ~brightness^1.6-2 and the annihilation dipole round a second body points away, ~bright_A^2.
- **But round an emitting body the outward ways are brighter, so its meetings ARE first order in another body's flow**: on the side facing
  A, B's outward excess meets A's flow (+), on the far side the opposite (-). Measured on the field in the linear regime (bodies at .1 and
  .05, box 48, dipole of annihilations in a shell 1.8-3 round B, `scratchpad dipole.ts`): the part that needs both bodies is linear in each
  (halving A or B gives .52, .55) and, steady (ticks 450-550) and corrected for A's image across the wrapped box, x D^2 = .0088, .0083,
  .0088 at D 8, 12, 16 (shell 3-4.5: .0070, .0062, .0058). **Toward A, proportional to M_A M_B / D^2: Newton, from "steered toward the
  most annihilated space" as the page has it.** A second part needs A only (B dark too): away from A, linear in A, ~D^-4 (x D^3 = -.105,
  -.075, -.055), so per unit of B's mass it breaks equivalence for dim bodies at short range and vanishes far out.
  Not yet checked on the rays (the term is ~1e-4 of the meeting rate at these brightnesses), nor a moving body, nor the sign of S.v's use.

- **CORRECTED (same night): the rays do NOT have that cross term.** 144 seeds a case, bodies at .4, D 8, box 32 closed, ticks 200-1200,
  dipole over the shell's own mean rate x 1000 (`scratchpad dipr.ts`, `agg.mjs`). Field / rays:
  B dark beside A: -1.99 / -3.1 +- .3 (shell 1.8-3), -3.47 / -5.6 +- .2 (3-4.5). Cross term: **+2.07 / +.14 +- .45**, **+1.82 / +.36 +- .28**.
  The push away from a bright body is on both levels (1.6x stronger on the rays); the attraction that needs both bodies is the field's
  mean-field product of occupations (meetings as rho_d rho_-d of means), not the rules. Whatever the rays correlate between a ray and the
  ray it meets cancels it. **Newton from meetings is not derived.**
- **The carry, as G/S.v has it, made whole-body (editor bcd07844, reading `carried: 'is pushed'`)**: a body whose point is folded keeps
  the point and is handed the step to where it sank (the repo's `sinks`). Without it, "goes along" moves points one by one and a body of 9
  points falls apart in 50 ticks. On the field the mean is fold rate x 1/2 (which of the two holds the other) x the way, derived from the
  same meeting table. Field, held bodies 6 apart at brightness 1: +.019 a tick toward each other, a dark body beside a bright one -.010.
  Moving (mass 2000) on the field they fall together in ~900 ticks; on the rays the single kicks (~sqrt(N)) are as large as the pull.

- **Three readings of "carried where its point sinks", rays against field (2026-12-22 night, many seeds, D 6, brightness 1, box 32)**:
  | reading | dark body by a bright one: field / rays | two bright bodies, each: field / rays |
  |---|---|---|
  | annihilation dipole in a shell (bright .4, D 8, x1000 of rate) | -3.47 / -5.6 +- .2 | cross term +1.82 / +.36 +- .28 |
  | `is pushed`: a fold of a body point hands the body the step (event) | -.010 / -.0102 +- .0026 | +.019 / +.0031 +- .0016 |
  | held state: each tick a folded body point pulls toward its holder (G/S.v `sinks` as written, a state) | -.070 / -.068 +- .026 | +.41 / +.011 +- .027 |
  What a single bright body does to another is the same on both levels in every reading: it pushes it AWAY (fewer meetings near a
  source, since rays on a point stop it creating: the page's own (2)). What two bright bodies do to each other is attraction on the field
  and ~nothing on the rays: the field's mean-field product of occupations makes it. **On the rays no local reading of the carry gives
  attraction.** (Scripts in the scratchpad: dipr.ts, push.ts/push2.ts, held.ts, pagg.mjs; editor project Gravity 6, 713ce50716.)
- **The page's vacuum (create all one tick, annihilate all the next) is G's own with the automaton creation (`was`), started all lit**:
  it holds forever on both levels (rays and field, period 2). But one ray breaks it: a source of brightness .05 or .2 alike leaves, behind
  a front moving at c, a vacuum that departs from the beat by .5 on both phases, in all 24 readings (holds one/many/xor x folds x lights
  x grows; `scratchpad bsweep.ts`). A ray on a dark tick keeps its point from creating, its neighbours' rays find no partner and step
  in, and so on at c. Behind the front it is the dynamic vacuum again. So "(3) a discrepancy spreads at c" holds literally, but what
  spreads is the end of the beat, not something proportional to mass. Editor project Gravity 7 (ef741b7cc3).

- **Space was counted wrongly on the rays**: a point coming back left a copy of itself in every holder further up its chain, so space
  grew exponentially. Fixed (editor eefad4a2): space made 0.53 a point a tick, linear, and the ledger balances exactly. The field counted
  a fold as lost space; fixed (64afdfb0). It now grows 0.77 against the rays' 0.53: it makes room at every creation (the rays mostly hand
  back a held point, room only .026) and takes the way behind a meeting as dark at 1 - rho = .65 (rays .48). Both are closures the
  field cannot derive without knowing what a point holds and how a meeting ray relates to the one behind it.

## 7. What is derived, combined

Pieces that DO come out of the rules (or of the hub reading, which the source itself states):

1. Mass = emission, a conserved flux (points less rays on a line), Newton's 1/R^2 in a vacuum that keeps heading.
2. **An edge at root(M)** - found three independent ways: rays shut the vacuum's growth off inside a fixed ray density
   (44c9a12); a span handed back only where neutral settles where its skin rate balances what is folded in (b6da4a3); the ball whose
   edge feels a fixed pull (`radius.py`). The vacuum's single rate plays the part of a_0.
3. **The root's shape**: removal in pairs (/1) against filling of empty places (lighting) gives q^2 = x (1 - q), the closing exactly.

What is NOT derived, and is the whole gap:

- A pull beyond the edge falling as a_0 r_e / R (flat out to 5+ r_e). Every rule-reading run gives Newton outside the edge.
- The store of item 3 kept out of the vacuum's phase in 3D (no pulse with a 3D field was found; in a settled vacuum the vacuum feeds it 13.5 a_0).
- Steady arrival together with the settled vacuum; coasting for bright bodies; light bending off the record (the held clock needs only the
  summed pull - `Prove.ray` step "the potential is the record" would need rewording).

---

## 8. Other work in the session (not gravity's root)

- **Films** (`visuals/rule.annihilation`, `rule.creation`): G/1 keeps equal spacing, folds happen in the middle and are drawn as ONE point,
  dual lines only where duals exist (none in 1D), smooth curves; G/2 starts from two points with no separate movement step between. The
  explain films were removed (7d72bfe keeps them for later). Six rendered files await the user's approval, uncommitted.
- **Levels audit**: one settled vacuum on derivation/Field/Medium/GPU; carry made local (no ray owners). Open: Aggregate.pull is an old
  reading; Medium `crowd` underived; World record ~25% high; World `density` ledger grew without bound (fixed 2026-12-22, see 6c); the pull never becomes motion in the World.

---

## 9. Measurement traps found (check these first)

- The flat box's interpolation smears a disturbance and faked a root (per-axis reading).
- A box a line can go round turned a push into a pull (pulse).
- world.ts read the pull off EMPTY points; /S.v acts on the point a body stands on.
- Shell means hid a direction-dependent pull at 8 ways (strong along a way, none along (1,0,0)).
- Test bodies of one point cannot show a root that lives at the pulled body's boundary (section 6).
- Seed-averaging under deterministic G gives no error bars.
- A box with a border drives a current of its own; an even box puts the body off centre.
- Output files whose names begin with "." are skipped by glob.
