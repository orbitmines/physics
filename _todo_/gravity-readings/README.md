# Gravity off one kind of ray: candidate readings of G

Open work, nothing here is in the rules yet. Every number is mean field (ways and points taken as independent), run by the
scripts beside this file (`deno run -A <script> ...`). "Share" s is the chance a source lights a way on a tick; mass is s x DEG.

Why this exists: the 1/r^(D-1) proof says what a source sends out is never made or taken, and Field/Medium let source rays cross
the vacuum untouched. Neither follows from G's rules. Vacuum and source rays have to be one kind of thing, with nothing added.

## A. Mass as creation held back - MARKED, NOT ACCEPTED (`held-back.mjs`)
A body is a point the vacuum makes nothing on; it sends no rays. Attractive, near 1/R^2, equal bodies pull equally.
Against it: unequal bodies' forces differ by ~37%, a body pushes itself along, the pull spreads by diffusion (not at c-bar), and
mass stops meaning "how often it emits".

## B. Mass as emission, rays going straight - THE ONE THAT WORKS SO FAR (`ways-pull.mjs`, `ways-coast-pair.mjs`, `line.mjs`)
Readings:
1. /c: a ray goes in one side of a point and out the opposite side, always. No turn onto folded ways.
2. S.1: a source lights its OWN point's ways, as Creation does (now: the neighbour's).
3. /2 as written: a point with a source on it is never neutral, so the vacuum makes nothing there.
4. S.v before S.1: a body that steps this tick does not emit this tick.
5. S.v: momentum gained = the folds of its own point, NOT times the mass: its own rays make those folds, so the mass is in already.
6. Many ways (DEG). Eight ways only make beams. DEG sets the scale, not the shape.

Why it is 1/R^2: /1 takes one ray from a way and one from its opposite, /2 gives one to each. So on every line the difference
between the two ways is never made or taken, only carried. Settled, way + opposite across an edge is the vacuum's own, so
creation has nothing to answer away from the source and does not screen it.

Measured:
- Pull x R^2 / both masses, 96 ways, R 1-6 c-bar: 3.70 3.98 3.90 3.95 3.99 4.02 e-4 (box edge continued as the settled line).
- The front arrives at c-bar; beyond ~1/(2 rho) steps the rest fills in more slowly, by diffusion.
- Force follows (share - ~0.0235) at 30 ways for the source and for the body alike: what counts is emission above the vacuum's own.
- Self-push / mass / v, mass kept at 4.8, 30 / 48 / 96 / 144 ways:
  v 0.1: -2.4e-3 -4.2e-4 +3.8e-5 +6.7e-5;  v 0.05: -3.6e-3 -6.0e-4 +6e-6 +7.6e-5. A standing body: exactly 0.
Limits found:
- A strong share (0.3 a way at 30 ways) does not settle and the pull collapses: a heavy body has to be many ways or many points.
- An open box edge screens by itself (about 1/(1 + 2 rho X)); an even box puts the body off centre and fakes a push.
- `ways-pull.mjs` continues the edge for a settled field only; it is wrong for a moving body.

## B on the Field's flat box (`flat-box.mjs`, a prototype beside the Field; G's rules and Field.ray are unchanged)
Headings 32, 3 cells a c-bar, pull should fall as 1/R here. `job=net|coast|ring|path|orbit`, see the script's arguments.
- Pull, less the same body run alone at the same spot, x R / both masses, 96 ways, shares .02/.02, R 2-6: 4.7 3.8 4.6 4.0 4.9 e-4,
  the same on both. At share .4 it fails: 5.5 falls to 1.2 e-4 on the strong one. At 8 ways the sign is wrong (repels).
- Ring: every part pulled in, net push 0.
- Orbit, share .1 heavy (held), .005 light, start 4 c-bar, in 3000 ticks: 96 ways (light one .05) no lap; 1000 ways 2 laps, the
  second out to 28 c-bar; 10000 ways 6 laps, distance 4.0-4.5 growing to 4.8-6.8; 30000 ways 7 laps, 4.0-4.5 to 4.5-5.2.
  Both free, 10000 ways, 151 box: 3 laps in 1800 ticks, heavy one wandered 6.9 c-bar.
Two things drive an orbit outward:
1. Self-push: a moving body pushes itself on, per mass and speed 2.3e-3 a tick at 96 ways, 9.8e-5 at 10000 (light one 1.92 heavy).
   At a fixed mass the pull shrinks with it, so more ways help only with the share per way kept.
2. Standing behind: a body that waits and then jumps a whole c-bar stands half a step behind its motion, which tilts the pull
   forward by about 1/(2R). Gone with the averaged step (`glide=1`: moves v a tick, emits 1 - v of them).
Trap: the open box edge throws an off-centre heavy body out; hold it (`hold=1`) or use a bigger box.

Not checked yet: light bending with no turning (the held clock needs only the summed pull, but S.v's 1 - 2u has no local source);
whether straight movement locks an exact, unaveraged vacuum into a cycle, as it did on 8 December on 10-wide eight ways; the a_0
chain, which reads the turn and the density at 8 ways.

## The pipeline: every reading against every requirement (`pipeline.mjs`)
`xargs -P 10 -L1 deno run -A pipeline.mjs < sweep.txt`, then `python3 show.py <output>`. Mean field, flat box. A reading goes into
the rules only when nothing fails. `sweep.results.jsonl` came from an earlier form of the script, with stricter gates on 1/R (one
direction, 32 headings) and no orbit; `final.results.jsonl` is this script's: 1/R averaged over three directions, 64 headings, and
an orbit passes when laps 2 to 6 repeat within 7%, circle or not.

Swept, 128: straight/turning x lights next/own point x creates on a body's point or not x whole step/averaged step x momentum
times mass or not x 8/96/1000/10000 ways. Then share per way .01-.1 at 10^4-10^6 ways.
- Turning onto folds: fails at every setting. Lighting the next point: fails. Momentum times the mass: fails.
- Creating on a body's point or not makes no difference from ~1000 ways.
- All box requirements met by ONE run: straight, own point, averaged step, not times mass, 10^6 ways, share .01. Orbit 4.0-4.6, six
  laps the same. Share .02 or 10^5 ways miss only the orbit gate, by a slow widening.

What the box cannot show:
1. AT c-bar, AT ANY DISTANCE (`far-front.mjs`). What a source sends survives as the difference of a way and its opposite, but the sum
   is damped, so past the free path 1/(2 rho) it diffuses. Passed by the time light would, at 1, 2, 4 free paths: .61, .38, .15, the
   same at 96 and 1000 ways. So the free path has to be longer than any distance gravity is seen to cross.
   Growth and free path hang on the same rho. Prove.ray (~2040) calls sigma F rho^2 "meetings a point a tick" with F = 1, which is one
   pair of ways; Reading.ray:728 counts DEG/2 edges a point. With a tick at the Planck time and H_Lambda as measured:
   - one pair of ways: free path 2e-5 m. Fails.
   - every way of the point: ~3e65 ways, free path ~48 c/H. Passes.
   If the second is right, epsilon and H_Lambda in the theorems are short by DEG/2 (4 at eight ways). Not changed.
2. a_0: does not come out, and cannot in this family. See below.
3. Light bending: not blocked. The held clock and ruler (Prove.ray, relativity_of) need only the pull summed in from far off, never a
   ray's turn. The step "the potential is the record" has to be reworded; not done.
4. An unaveraged vacuum: not tested.
5. Three dimensions (`three-d.mjs`), 10^6 ways, share .01/.002, 128 headings: pull x R^2 / both masses x ways at R 2-6:
   .0214 .0254 .0236 .0267 .0234, equal both ways within about 1%, no trend with R. Coasting: 3.9e-6 and 2.1e-6 of its speed a tick at .1 and .3.

## Why there is no a_0 (`a0.mjs`)
What makes the pull 1/R^2 - a way less its opposite is never made or taken - makes it proportional to the source's mass at EVERY
strength. A flat rotation curve needs the root of the mass where the pull is weak. Run, flat box:
- Pull over both masses x R, source's share 1e-5 to 1e-1: 10^6 ways .0862 .0862 .0862 .0862 .0860; 10^4 ways .0728 .0818 .0834 .0844
  .0808. The second crosses the edge of the source's region, where its rays stop holding creation back: weaker there, not stronger.
- A body speeding up, against one going steadily at the same speed and place, g 1e-4 to 3e-3 a tick: at most .7% apart.
- The same with the box growing at epsilon/D, every way counted (5.9e-3 a tick at 10^4 ways, 1.5e-4 at 10^6): no gain; 5% weaker at 10^4.
  The closing g = g_N(1 + a_0/g) asks for a factor of 2 to 60 there at 10^4 ways (a_0 = H_Lambda).
Not only here: in Field.ray the pull is `lit` times a rate (sinks_at), in proportion to the source as well. The (1 + a_0/g) is written in
by the closing (Inferences.closing, Prove scale_of); no rule run on any level here shows it.

Reading the closing's factor other ways with v = 1 gives 1/3, 1/6, 1/9 of cH_Lambda, against .22 measured. None is forced by the
rules, so none is taken.

The growth count (item 1) was settled earlier as "per meeting"; left as it is.

So not every requirement is met, and G's rules and Field.ray are unchanged.

## The search for Newton and a_0 together (`answer.mjs`, `per-axis.mjs`): not found
Why most readings cannot: a vacuum that settles at a stable density answers a weak source in proportion to it, however the body reads
its pull. Flat curves need the root at the WEAK end. `answer.mjs`: Creation asking the whole point, straight/turning x own/next point
x creating on a body's point or not x 8/96/10^4 ways, read as folds, share of the body's folds, arrivals, slope of the record.
With creation also on the body's point, the weak-end power is 1 (.96-1.00) in all; with none there, the body's own hole hides the
weak end at 8 and 96 ways, and it is 1 at 10^4. None has the root there.

The exception is a vacuum on a tipping point. There is one in the article's words, "on all axis, a neutral point expands": Creation asked
PER AXIS of a point instead of the whole point. Then 1 - rho + rho^2 = rho, (1 - rho)^2 = 0: a double root at rho = 1, whatever DEG is;
nudged, it comes back as 1/(2t) and not exponentially. G.ray asks the whole point.
**WRONG, see "The measures checked" below: the numbers in this list are the box's own smearing, not the rules.**
What it does (flat box, a source of fixed size, the share of its points that are there varied 1e-4 to 1):
- Straight rays, weightless test body, settled (5000 ticks): folds go as mass^.46-.55 up to a share of .1. A real square root.
- But it bends the wrong way: .43 then .25 as the source gets stronger, never 1. There is no Newton end.
- It pushes a light body away (test share 1e-7, 1e-3) and pulls a heavier one in (.01, .1): bodies do not fall alike.
- The vacuum is full (rho = 1), so epsilon = 2 rho^2 (1 - rho) = 0: no growth, so no H_Lambda for a_0 to be tied to.
- With turning: mass^.49 falling to .09, and distance^-2.6 to -4.8.

What a reading that gives both has to have: a vacuum on a tipping point; the same pull for every body; proportional at the strong end.

Not every requirement is met; G's rules and Field.ray are unchanged.

## The vacuum as it pulses, with points really folding (`line-folding/`)
Asked per axis, with straight rays, a line is a world of its own and runs exactly: no averaging. Create reads the tick as it opened, a
ray on a point stops it creating; a run of meetings folds into one point, a neutral point becomes two. Mirror-symmetric, nothing drawn
but the emission where a chance is given.
Comes out of the rules, nothing added:
- The empty line pulses (20 <-> 40 points between two marks) and grows only at its two ends.
- A pair let go on one parity of tick does nothing; on the other it puts the vacuum round the body out of phase with the rest, and the
  wall between the two spreads. Article fact (1), as a phase and not as a ray slipping through.
- With the body's point not creating, a wall goes at one speed, 4 ticks a point, whatever the emission and however far (lighting every
  tick excepted). With it creating, the speed goes with the emission: 1 to 2 ticks a point (`arrival.mjs` is set to this one).
- Emission takes space away either side of a body, in proportion to how often it sends (~.75 a point a side for a pair, body's point not creating).
Does not come out:
- **WRONG for a settled vacuum, see "A pull, not averaged": this was run from the perfect pulse.** Pull. Body's point creating: once the walls have met, the distance between two bodies stays as it was, and the folds of a body's
  point (Transport) come to nought either way, at every emission and gap run, within the spread. Not creating: the room between them
  GROWS at a rate that does not go with the mass.
- What stands at a body behind the wall is about a half plus half the rate sent: it hardly knows the mass.
- A square root. (The reason first given here, that separate lines only add up, is not enough: rays following each other on one line do
  affect each other. Measured instead below.)

So the two readings of Creation close: per axis, lines are apart and the pull is nought; whole point, the pulse does not last (averaged), the
vacuum settles, and a settled vacuum answers in proportion. Neither gives a_0.
Left open: folding on one axis changes the point's other axes too, which would tie the lines together. The rules do not say what a neutral point
becomes in more than one dimension (how many points, joined how), so it has not been run.

## The measures checked (`line-folding/response.mjs`, `conserve*.mjs`, `turning.mjs`, `settled.mjs`, `axis-check.mjs`)
Wrong before:
- The per-axis square root (`per-axis.mjs`). With fixed points and exact steps a disturbance never leaves its own point (`axis-check.mjs`);
  the flat box spread it by interpolating between cells, and it had not settled. That list is void, both ways.
- The flat box has no made or folded space in it, so a pull out of space was never counted there.
New measure, no box, walls or bodies: closed lines with points really folding and a fixed density n of surplus rays going one way (what is
far from a source). How much space is there, made, folded, against n?

An exact law. On a line a creation adds a right ray, a left ray and a point; an annihilation takes one of each. So POINTS LESS RIGHT RAYS,
and POINTS LESS LEFT RAYS, never change. Checked: moved by 0 from the pulsing start, with 1, 2 or 4 axes having to be neutral together; with two
bodies sending, 0 after counting the pairs sent, the pairs made on a body's own point, and the open ends. Hence:
- Each pair a body sends takes one point of space from the vacuum, and that is never made or lost after, only carried. Mass = emission, and a
  conserved flux, with no separate kind of ray.
- A settled vacuum has no net growth: made = folded. (Article: "not actual growth on net".)
- It slips only where k > 1 pairs meet on one edge: 2k rays go, one point does. That is a real net growth.
That it pulls: see "A pull, not averaged" below.

Response to n:
- Pulse kept (per axis, one way, n up to .03): made = .5 - n.
- Pulse lost (opposite strays collide; or 2, 4 axes neutral together, where one stray ends it): settled. Space falls by ~.7 n, n .001 to .1.
  Made does not settle to a trend at one axis: it differs more between seeds than with n below .03.
- 3 and 8 axes were run from the pulse only: settled too, space in proportion to n there.
- Whole point, averaged, 8 to 10^6 ways (`settled.mjs`): creation lost goes as n^2 while n is under the vacuum's own density, then up to n^1.
- Unmet rays turning onto a random line at .003 to 1 a tick (`turning.mjs`, 3 seeds): net growth 0, 8.4e-5, .018, .134 a tick by turning rate,
  and NOT changed by n beyond a percent or two. A first run (line picked whatever its length) piled rays up and is void.
No power of 1/2 at the weak end in any of them, so no a_0. This is every reading run, not a proof for all readings.

Why the response is proportional: points less rays is fixed, so 2 P - rays = C - n, and a settled vacuum holds f rays a point, so P = (C - n)/(2 - f).
With f ~ .66 that is -.75 n; measured -.70 to -.74. A root could only come from f itself going as the root of n. None does.

## Folding on one axis tying the others (`line-folding/merging.mjs`)
A fold makes its two points one, with the axes of both (DEG changes by folding). Creation asks the whole point, then: two points / as many
points as were folded in / stays one. Lines wired to points at random, 2 to 4 axes a point; not yet a wiring with neighbours in a real plane or space.
- One point takes most of the vacuum in all of them: .66-.89 of all places, the same at 1, 4 and 16 times the size. Not a stable vacuum.
- "Two" and "one": creation all but stops. "Handed back" goes on (made = folded = .04 a tick at 2 axes), still with the one big point.
- Handed back, against n, 4 seeds: space 1.1278 1.1261 1.1214 1.1069 1.0566 .9040 at n 0 .003 .01 .03 .1 .3. In proportion (-.7 n). No root.
- On a sphere of random great circles (real neighbours, no lattice, `merging-sphere.mjs`, 40 to 160 circles) the same: one point holds .72-.87.
- One fold a point a tick instead of a whole run (extra meetings cancel without a fold, or wait): same swallowing, same proportional answer.

## A pull, not averaged (`line-folding/pull.mjs`, `two-bodies.mjs`)
Closed folding lines, vacuum settled from disorder, W axes having to be neutral together (the other axes drawn from other lines at random),
a body's point creating as any other, rays straight, a body lighting its own point. Pull = folds on its two edges, one side less the other.
A stream n with its source to the left, a body sending at s:
- Toward the source, and turned round with the stream (n = -.2, .2: -.045, +.045 at W 1). Nought, within scatter, without a stream or for a silent body.
- Weak end, power of the stream: W 1, n .0025-.02: .98 (.87-1.09), root misfit 27 on 3. W 4, n .01-.08: .91 +- .07.
  Own sending, s .0125-.05: 1.17 +- .08 (W 1), .85 +- .08 (W 4). Both level off when strong.
- Body's point NOT creating: a silent or light body is pushed away at W 2-8, a heavier one pulled. Bodies do not fall alike; out.
Two bodies on a line, 300 points apart, W 1 (late mean on b / on a): sending .1,.2: .0316/.0317; .2,.1: .0318/.0312; .1,.1: .0205/.0219; .2,.2:
.0475/.0511; silent: 0/0. Equal and opposite. At these strengths doubling one gives x1.5: levelling off and a line filling up, not the weak end.
- At W 2 and 4 the two sides agree less well (W 4, .2,.1: .0084/.0030, each +-.0013): the arrival is late there and the window catches it. Not settled.
- The space between them goes too: 293 to 157 points in 1000 ticks (.1,.1), against 298 to 259 silent. At W 2, 4 a silent pair also closes
  (299 to 196, 247): a creating body's point makes rays without making a point.
Not tested here: more than one dimension of real distance (1/R^2 is read off the conserved flux), motion, orbits, arrival at c-bar (the front takes
longer with more axes: on b by ~450 ticks at W 1, ~550-650 at W 2 and 4, 300 points).

## a_0 against the pull itself
Power of the stream, n .01-.08, 8 seeds, misfit on 3 at power 1 and at 1/2:
W1 extra cancels .85, 10.6, 56.6; W1 extra waits .83, 12.8, 69.0; W2 .88, 25, 260; W3 .93, 2.6, 123; W4 extra cancels 1.02, .3, 101; W4 extra waits
1.14, 12.5, 165; W8 1.28, 6.5, 48. A root is out in each. Those off 1 were not followed down to weaker streams, as W 1 was (.81 there became .98).
Everything in the rules a pull could come through is now covered: what rays carry and what space goes missing are fixed by the exact law, in proportion
to what is sent; the folds are measured, in proportion. So in these readings a_0 is not there to be derived; it needs something that is not in them.

## How it travels, and the two sides again (`front.mjs`, `two-bodies.mjs`)
- W 1: what a source sends moves as a block with a sharp edge at ~.3 points a tick, the same shape from tick 100 to 1600. No spreading.
- W 2, 4, 8: it stays near the source and piles up slower than it is sent (diffuses).
- Pull taken while apart, sending .2 and .1, 16 runs: W 2 5.79 +- .47 / 6.51 +- .50 (equal); W 4 1.19 +- .29 / 3.17 +- .42 (NOT equal). W 4 is out.
- Best reading so far: Creation asked per axis, vacuum settled (not the pulse), body's point creates, rays straight, body lights its own point.

## Coasting, Creation per axis (`coast.mjs`, `coast2.runs.txt`, `coast2.results.jsonl`): FAILS, so per axis is out
A lone body moving at v = .05 or .1 on settled lines, 4 seeds. Folds behind less folds ahead (+ = held back):
- Body's point creates as before (rays, no new point), steps onto the next point, no sending on a step: sending 0: -.062 -.084; .05: -.031 -.047;
  .1: -.011 -.020; .2: +.023 +.035. Light bodies are pushed on, heavy ones held back.
- Same turn of sign, or a push at every strength, in all 8: body's point creating as before / splitting in two like any other; stepping onto the
  next point / the next point passing behind it; sending on a step or not.
- Splitting like any other also pushes a light standing body away from a source (-.031 at sending 0, +.023 at .2, stream .1). Out by itself.
Why it cannot be saved by more lines: the push is there on every line through the body, a far source is on few of them.

## The whole-point reading B, now without averaging (`coast.mjs`, `two-bodies.mjs`, `front.mjs`; `many.*`, `whole.*`, `thin.*`, `*-show.py`)
Creation asks the whole point, W axes (2 W ways), settled, rays straight, body lights its own point, its point creates as any other. 64 lines, the
other axes of a point drawn from them at random. This is reading B above, which passed the averaged box; here exact on the lines.
- Coasting, v = .1, folds behind less ahead: W 64 +.00018 +- .00013 silent, +.00009 +- .00004 sending .05, against a pull of .00103 +- .00005 at
  stream .05. W 16: -.00016 +- .00026, +.00040 +- .00016. W 4: nought within .0007. Passes to within these errors, which at W 16 are a
  fifth of the pull; the last of them (2 to 2.5 errors) is in line with the small self-push of the averaged runs.
- A silent body feels no pull when its point creates (W 64 -.00009 +- .00004). When it does not create it is pushed away at W 4 and 16. So: creates.
- Two bodies, W 64, sending s and s/2, difference over mean: s .05: gap 3 +.11 +- .10, gap 8 -.12 +- .13. s .1: gap 3 -.14 +- .04, gap 8
  -.19 +- .05, gap 20 -.51 +- .04. Equal once the rays are thin; on one shared line thick streams use each other up on the way.
- Pull over both strengths, s .05 and .1: gap 3 .82 .78, gap 8 .73 .66. In proportion to both, nearly.
- Travels at ONE POINT A TICK (W 256: edge at distance = t at 100, 200, 400), weakening with distance; less so at 256 axes than at 64. The limit by
  the free path (item 1 under "What the box cannot show") stands.
- Stream below the vacuum's own density: the pull per unit of stream is 2 to 4 times SMALLER than above it. a_0 needs it larger there.

## Where it stands
Reading B meets everything tested but a_0: averaged (1/R and 1/R^2, orbit, ring, coasting, all fall alike) and exact on lines (above). Conditions: very many
ways, the count of ways in the free path (one pair or DEG/2), and light bending by the held clock with one step of the proof reworded.
Exact runs in two or three dimensions, with orbits: not done.
a_0: not in any reading run, and the weak end goes the wrong way. Not in the rules yet, as not every requirement is met; G's rules and Field.ray are unchanged.

## The root, as the past sessions had it, run (`root/`)
What was found in the sessions, article and history: the root was never derived. It stands on two arguments. (1) Phase: the vacuum pulses every other tick, a
body moves or sends, so speeding up makes the beats pile up; since 3 December in the form "the vacuum's growth over an accelerating heading's
life v/g", a_0 = v H_Lambda. (2) The user, 25 November: space made at the edge of the region of influence pulls by itself ("probably 2, verify").
Needed to run either: OPPOSITE RAYS LANDING ON ONE POINT MEET TOO (`vac.mjs`, `pm`): "grow", the point stays; "keep", it goes with them. Raised on
8 December (user: "that change is good"), built as the World switch `meets_at_points` with nothing folding (= "grow"), off. It was left off on mean density in
a small box; its effect on the pulse and on growth was not looked at then.
- With it the whole-point pulse lasts (2 and 4 axes, thin streams); without it one stray ends it. At 16 axes it ends either way.
- "grow", settled: the vacuum grows by itself, a tick: .038 (4 axes), .0109 (16), .0018 (64). Every reading before gave 0.
(1) run, `accel.mjs`. FAILS.
- In the pulse: a steady body is held back too, even stepping irregularly (-.020), and what speeding up adds falls with g (2 axes, even steps: -.041 at
  g .002, -.029 at .0005) where a_0/g has to rise. Pull on a standing body weak and levelling off. (Control runs 180 of 576, cut by time.)
- In the growing vacuum, 4 axes (8 ways), g .002: the closing asks for ~3-4 times the steady pull; .00102 +- .00025 against .00122 +- .00023.
  64 axes: .00021 +- .00006 (g .0005), .00027 +- .00006 (g .002), steady .00024 +- .00006. No gain.
(2) run, `made.mjs`: space made against rays a point.
- Pulse: .66 a ray (2 axes), 2.0 (4 axes): power 1.00.
- Growing vacuum: rays hold the growth back, power 1.4 to 1.8 at the thin end; at 64 axes it is OFF from .2 rays a point up.
So there is a region round a mass where the vacuum does not grow, its edge at a fixed ray density: by the 1/R^2 of the rays its radius goes as the ROOT of the
mass and the pull there is the same for every mass - a scale like a_0. Read off the local runs, not run in three dimensions. What is NOT there is a pull
beyond the edge falling as 1/R: made space does not go as the root, and the pull a ray gives is smaller out there, not larger.
Theorems: the closing g = g_N (1 + a_0/g) is therefore contradicted by these runs, not only underived. Nothing in the rules changed.
With "grow" on, reading B keeps what was checked at 64 axes: a lone moving body coasts (-.00007 +- .00007) and a standing one is pulled (.00029 +- .00006, the stream
thinned by the growth). Orbits, 1/R^2 and equal pulls were not rerun with it.

## The recursion: accelerating meets more of the outside, which accelerates more (`root/recursion.py`, output in `recursion.txt`)
Source: session 891d8707, 3 December 10:37-10:48 (with 25 November 11:32 and 15:53, creation at the edge of a mass's field). It is what
Inferences.closing / Prover.outside, and so g = g_N (1 + a_0/g), rest on now. Checked:
1. THE WINDOW. The 1/g comes only from adding the excess up over a heading's life v/g. A tick, the excess is the same at every g (.004444, v = .2).
   g_N acts through that same life, so against it the 1/g cancels and a constant factor is left: a changed G, not a root. The excess is
   a count of rays, not a push; the net push is against the motion (already seen on 3 December).
2. THE SIDE RAYS. The excess is for a ball. By the rules' steps a body is one point: from the side .20 a tick at every speed, ahead gains what
   behind loses, total .30 at b 0 to .8 (independent rays counted, not the exact vacuum). So for a point body there is no excess.
3. COMPOUNDING. Extra pull per unit of acceleration, off the exact whole-point runs: k = -.027 +- .036 (points go: no), +.021 +- .040 (grow). Any
   constant k compounds to g = g_N/(1-k), in proportion at every strength. For the root the extra has to be g_N a_0/g: MORE the slower it accelerates.
4. THE EDGE. Growth held back near a mass, measured growth law put round a mass in 3D, rays thinned by the inflow they cause: an inflow
   falling as 1/R^2 outside the edge, and v^2 up 71-94 times for 100 times the mass at the same r/edge, where flat curves as measured need 10.
   Not an exact 3D run: local runs at 16 and 64 axes, weak end continued by its power. v^2 read as r H u.
Also `stray.mjs`: in the pulse, rays knocked loose by a stream go as its square (2.0-2.8) until the pulse breaks. They do compound, the wrong way for a root.
So the recursion is real as an argument but closes on a factor, not a root. G's rules and the theorems are unchanged; the closing is not derived.

## Eighteen reasons for a root, each checked (`root/reasons.py`, `every.mjs`, `every-show.py`, `two-survivors.py`, `four-show.py`; outputs `*.txt`)
Needed where the pull is weak: root of the mass, 1/R (v^4 ~ M). Each reason solved for its two powers; twelve go there:
- The ball held clear of growth: volume M^1.5/R^2, surface M/R^2, radius M^.5/R^2 (the root, but 1/R^2). Surface of the body at fixed stuff: M^.67/R^2.
- Growth held back in proportion to rays: 1/R but M, so v^2 ~ M; as measured (rays^1.64): M^1.5/R^2. Fall speed x growth: M^.5 R^-.5, 140 times too small.
- Growth through the body's own turning time: 1/R, M^.67, so v^3 = GMH, and a third of the size. The rest: M/R^2 or R^-1.5.
Six have the powers. Their size (about 2) is no support: c H_Lambda was put in as the scale. Against the rules:
1. Level of what diffuses out of the ball: a level has no direction, its slope is 1/R^2.
2. Rays spreading over one dimension less beyond the ball: right minus left is kept exactly, nothing confines rays; new space out there spreads them more.
3. Growth over the ball c^2/g (and the heading life v/g the theorems use): at a_0 that takes 79 (16) Gyr; the universe has 13.8, an orbit .2.
   Runs: no gain from accelerating (`accel.mjs`; they do not last c/g, so the times are the argument here).
4. Chance, the spread in the count of arriving rays: the vacuum's own spread covers it (64 axes: .0093 with no stream, .0094 with .04), and it has no
   direction; which side wins goes with the mean pull, no root.
5. Share of source rays over pairs they make: 1/2 only with no pairs in the vacuum. With any, power 1 at the weak end; measured .98-1.00 there.
6. Loose rays begetting loose rays at exact break-even: 1/2 only with the vacuum making none; with any, power 1.
Pull itself at the weak end, standing body: 64 axes 1.4-1.55. 2 axes pulsing 1.06, but AWAY. 4 axes growing looked like .57+-.19 at first (a fit leaving out
weak points); 2057 new runs, every point in: .90 (.80-1.00) over the weakest four, misfit 3.1 at 1, 22.6 at 1/2. Levels off when strong. Not a root.
Common to 5 and 6, the two local ones: the root needs an outside that is EMPTY. A vacuum with its own rays makes any small push answer in proportion.
Star by star a root would be 3e5 times too much for 1e11 stars: whatever does it has to act on the summed pull.

### The ball again, as acceleration and not as speed (`root/ball-acceleration.py`)
Asked: is the ball radius's sqrt(M)/R^2 really 1/R once read as acceleration? No. By /S.v a pull is ADDED to the momentum each tick, so it is an
acceleration already: sqrt(M)/R^2, v falling as R^-1/2. Read as a flow (a speed) that carries the body, its acceleration is u u', steeper: M/R^5; with growth
acting on the speed, sqrt(M)/R^2. The only way to 1/R is summing it over the crossing time R/c, and that gives a speed, the other way round.
The table's flow rows were mixed kinds: volume and "fall speed x growth" were already multiplied by H, so accelerations; none changes to a fit.
One reading does fit: the ball's LEVEL c r_e/R taken as the speed of an inflow that growth keeps up, a = H c r_e/R. Right powers, right size (c H
put in). It fails: the inflow would be .17 c at 30 kpc for 1e11 suns, and its own change pulls ~1e5 times too hard (M/R^3). No rule makes that flow either.

## G as it is, small scale, discrete and continuous (`small/`: world.ts, show.py, levels.ts, free.ts; *.results.jsonl, world.txt)
Rules untouched. The factor 1 + a_0/g that Medium.recur_at holds is OFF (own = 0, its default), so nothing is put in.
- Medium (3D): held body, mass .01 to 8 (per unit equal within .5%), R 2-6: pull goes as mass^1.000, R^-2.01. Circle speed falls .0090 to .0051. Newton, no root, although
  a_0 there is .0120 and the weakest pull read is 4e-6: the closing asks for 35 times more at R 4, mass .01.
- Medium, a light body let go: what it gains a tick over the held pull at its place is 1.0000 (mass .01), 1.0002 at most (mass 1), where the closing asks
  35 and 4. Accelerating adds nothing: /S.v adds `sinks` and no more.
- Medium with the factor switched on (own = 2): mass^.54, R^-1.03 to -1.17, near flat. So the flat curves come from that typed line, not from the rules run.
- Field (a flat box): mass^1.000, R^-.93. Its circle speed is level because Newton in two dimensions is 1/R; v goes as M^1/2, not M^1/4. Not evidence.
- World (BCC8, wrapped, 16 wide, 1024 points, 10 seeds x 500 ticks, a way lit at chance 0, 1/16, 1/4, 1): what the body sends is gone in two steps: net rays
  outward .49, .047, -.002 +- .001 at R 1, 2, 3. Pull beyond R 2 is nought within .0014 at every strength, so no root AND no Newton there. Cause consistent
  with the rules' own turn: straight on has weight 1 against 2 n_f = 8.8 folded, 1 in 9.8 a step. Field and Medium let source rays go straight and whole; the World
  has no such thing. The levels do not agree on this. (A body that sends nothing has points beside it lean in at R 1 only: nothing is made on its point.)
Not shown: longer ranges, or a moving body in the World (its own noise a tick is far above such a pull).

## Fixing the levels (`small/fast.mjs`, `vac-show.py`, `pair-world.ts`, `free-world.ts`)
CORRECTION to the section above: world.ts read the pull off EMPTY points; /S.v acts on the point a body stands on. Its "no pull beyond R 2" is therefore not a
measurement of the pull on a body. The loss of the current in two steps stands.
CORRECTION to reading B (straight rays, whole-point creation), called the best so far: it fails in three dimensions, run exactly. The line runs drew a point's other axes
at random and so hid it.
- Straight, creation as written: a point that fires fires again next tick, .98 to 1.00 of the time (its own rays meet everything that comes in). The vacuum freezes:
  rho .57 or .87 at 8 ways by how it started, derived .354; .30/.73 against .167 at 24; .18/.74 against .101 at 48; .09/.54 against .060 at 96.
- Opposite rays landing on one point meeting too (`meets_at_points`): the same, .56/.85.
- Creation lighting the NEIGHBOUR's ray, as /S.1 does: no freezing (0 to .29), but rho is still 1.3 to 2.6 times the derived and the body's current is gone after one step, or
  fades over five, at 8 ways.
Why they pull against each other: what reaches far is right less left along a line, and only straight motion keeps it; turning mixes the lines, which is
what makes the vacuum settle at the derived density, and loses it (straight on 1 in 1 + 2 n_f). The continuum takes both at once - a turning vacuum and a body's rays "straight and
whole" - and the discrete rules do not give both. No permutation run does, so /c, /2 and /S.1 are NOT changed and the levels still differ here.
FIXED in the source (discrete World only; no theorem changed):
- `Geometry.steps` was in cells, not c-bar: on BCC8 a step is 1.73 cells, so a body thrown at .5 went at .29. Now a step is 1 c-bar.
- `Vertex.drift` counted a landing's shift a second time and turned the heading: a lone body did not coast (heading kept -.19 to .29 of 1 after 300 ticks). Now nought, as Field.drift_from
  is. After both (`coast-world.ts`): thrown at .5 and .9, goes at .497 and .900, heading and size kept; at rest it stays.
TRIED AND TAKEN OUT: the World never gives a body momentum for being carried: World.commit moves it to the hub before /S.v reads `sinks`, which is then nought. Keeping the
carry (`Vertex.took`) gives it momentum, but at 8 ways one fold is a whole step: a body lighting every way, at rest before (0 steps in 600 ticks, 3 seeds), is past half c-bar within 9 ticks
and steps on nearly every tick (`free-world.ts`; its count of mismatches was never settled, do not use it). It breaks "a standing body stays still". OPEN.
STILL OPEN between the levels: (a) a body's rays, straight and whole in the continuum, scattered in the World; (b) the pull becomes motion in the continuum and not in
the World. So there is no gravity on a body in the discrete World.
ROTATION CURVES rechecked after the fixes, factor off: Medium mass^1.000, R^-2.01, circle speed .0090 at R 2 to .0051 at R 6 (mass .01). Not flat; same as before.

## A turn that keeps the heading (`small/keep.c`, `keep256.c`, `keepbox.c`, `keepbox-*.py`)
One kind of ray, no mark. G's turn trades the ways of rays at one point and so keeps their number, not their net heading; the heading is what a pull far off rests on. Here a trade is open only where it
keeps both: two lit ways for two dark ones with the same sum. Crossed with every local creation (own or the neighbour's ray; whole point or line by line; what a lit way does). Exact, 8 ways, NO HUBS
(rays do not land in folded points): a model of the rules, not the World.
The one that holds up: that turn; a point lights the neighbours' rays along every line dark at it, all of them or - where one is taken - none; a body lights its own rays, and its point creates as any other does.
This CHANGES three rules of G (/c turn, /2 creation, /S.1 which ray is lit). None of it is in the source.
- Vacuum: one density from any start, .3599; the same rules with correlations shuffled out, .382 (6% off). Nothing freezes.
- A body of brightness nought is vacuum: flux 0.0 at every distance. Net flux .4, 1.0, 4.2 at brightness .25, .5, 1, about even over distance.
- Pull on a body's own point (the one fold a tick): nought on or from a body that lights nothing; equal and opposite to 5% but where one of two unequal bodies is fully lit (.019 against .027).
  It goes as the product of the two fluxes when dim, less when bright (8 ways fill up).
- Controls, same runs: G's turn, no pull; straight rays, frozen at .43.
Caught on the way: a box with a border drives a current of its own (keep.c, keep256.c: do not read their flux without taking the empty box off); with a body's point barred from creating, a body
of brightness .25 weighs nothing and a dark one pushes.
NOTE for /S.v: the fold here already goes as BOTH masses. /S.v multiplies by the body's mass again, which would make heavy bodies fall faster; it would have to go.

### More ways (`keepways.c`, `keepways-net.py`, `keepways-fin.py`)
8 ways do NOT give Newton: the shells look right, but the pull hangs on direction - strong along a way, ~1/R along (1,1,0), none or a slight push along (1,0,0) and (20,8,4). Shell means hid it.
- 24 ways (2,1,0): flux even over shells, but every step goes from an even place to an odd one, so the pull is there on odd places and gone on even ones. 48 ways (3,2,1): splits too.
- 12 ways (1,1,0): no split, R^-2.02±.01 (from R 9: -1.96±.02), still next to nothing along (1,0,0).
- What carries heading evenly every way: sum x^4 = 3 sum x^2 y^2 over the ways. The 12 ways (1,1,0) with the 6 ways (1,0,0) twice have it. Those 24:
  vacuum .1910 from both starts; a lone body's field R^-2.02±.01 (from R 9: -2.04±.02), 4 seeds; place to place 141% at R 5 down to 22% at R 17, 15% of it noise.
  Two bodies at R 7.5 to 8.1, six directions, even and odd places: all attract, the two pulls equal within noise; size still .05 to .27 of Newton's by direction, as the field there is.
NOT MET: (a) arrival: half of it at tick 3, 6, 10, 16, 21, 29, 34 for R 3 to 15 - slower than c-bar and slowing; lit 60 ticks, far shells not settled. Fewer trades (8 ways): steady arrival, but the pull
falls too fast. (b) the mass law at 24 ways: under the noise (.0004±.0002 on and from dim bodies, and the same with a dark one). (c) flat curves: the pull is 1/R^2 all the way, no root, no a0 in it.
NOT TRIED: hubs (folded space), moving bodies, an orbit, light bending, the continuum equations of this turn, shuffled density at 24 ways. So it is a reading that gives Newton's field from local rules, not a theory yet.

### Can it travel, can it give a root, does a body coast? (`travel.py`, `wave.c`, `wave-show.py`, `mean.c`, `root-law.py`; outputs `travel.txt`, `wave.txt`, `mean.results.jsonl`, `root-law.txt`)
The continuous level of this turn: the same rules with correlations shuffled out (chances in place of rays). It agrees with the exact runs: density .1979 against .1990 (24 ways), .0828 / .0829 (72),
.0471 / .0472 (144); waves of heading followed tick by tick, within .02 of the starting wave at 24 ways and .06 at worst (72); a pull of .00127 against .00121+-.00012 and .00109+-.00013 (24 ways, brightness 1, R 8).
All with every trade tried each tick; with 1 in 20 the density is 6% off.
1. TRAVEL. What the vacuum keeps is the heading and nothing else (3 modes at infinite wavelength, 8 sets of ways from 8 to 144, two trade rates). Rays are made good to one density within ticks, so no
   pressure can build up to push a wave on: a long wave has speed 0 and only spreads, g = .5 to 1.5 k^2. So a pull that arrives at a steady speed at ANY distance is excluded for a vacuum
   that settles and keeps only heading; by mirror symmetry the flow of heading cannot hold a term in the heading itself. It needs a second kept thing.
   Short waves do travel at many ways (about .5 of a step a tick, 48 ways up; exact runs show the swing back at 72 and 144). Reach about c/gam: 2 steps at 144 ways, 29 at 1e4, 1100 at 1e6, 2e8 at 1e12 (extrapolated from
   the shuffled density, not run).
   Folded space was argued, not run: rays a point stay at one density whatever the number of points, so points less rays, the other kept count, gives no pressure either.
2. ROOT. Heading against brightness: power 1.000 from 1e-6 to 1e-3 at every distance, vacuum making rays or empty. Brighter it goes ABOVE 1, not to 1/2. With an empty outside the NUMBER of rays goes as a root (.49-.51),
   the heading still as 1. A settled vacuum answers a weak push in proportion, so no flat curves and no a_0 from this, at any size. (A layer, not a ball.)
3. MASS, noise-free, 24 ways: a dark body feels and gives nothing (under 1e-5 of brightness 1 on it). Dim bodies: pull as the product. Bright points: NOT equal and opposite when unequal (.1 and .5: 1.8e-4 on the dim one, 6.9e-5
   on the bright one; .1 and 1: 7 times). Equal ones are equal. The earlier "within noise" had hidden it.
4. DIRECTION: with every trade tried, pull x R^2 is .15 to .21 in all directions from R 4 to R 8 (the box bends it down further out). The .05 to .27 above was at 48 trades a tick.
5. COASTING FAILS. A lone body stepping along x every h ticks pushes itself FORWARD, .0145 x speed at brightness .2, in proportion to brightness: it would run away. Standing: 7e-7, nought. Read off the folds at its own
   point; not turned into motion.
So this version meets: one kind of ray, settled vacuum, 1/R^2, attraction in all directions, both masses when dim, standing body still, discrete = continuous. It cannot meet steady arrival or flat curves, and does not meet coasting.

### The vacuum as it moves: growing and pulsing (`horizon.py`, `growth-law.py`, `keeppulse.c`; `horizon.txt`, `growth-law.txt`, `pulse.txt`; runs with more ways added to `mean.results.jsonl`)
Asked: the vacuum is always dynamic, so the no-go above may miss something. It had left out that a point which creates and holds no fold makes a NEW point (Space.ray `unfold`).
CORRECTION to 1 above: "points less rays" is kept on a line only. In 3D a creation gives 1 point and all its ways, a meeting takes 1 point and 2 rays; what is kept is points + folds, but for that growth.
All in the shuffled rules except the pulse, which is exact (256 worlds, 24 wide).
- REACH AGAINST HORIZON. Growth H falls far faster with the number of ways than gam: gam/H 13 (8 ways), 1e4 (144), 6e7 (1e4), 5e11 (1e6). So the distance a pull travels at a steady speed is an ever smaller share of c/H,
  not a fixed one. More ways do not give steady arrival out to the horizon.
- GROWTH AROUND A BODY: what a body takes away from it goes as brightness^1.00 at every distance, 8 and 24 ways, s 1e-5 to 1e-2. No root. (The room of the new points is counted, not put back into the box.)
- COASTING with more ways: push on itself over brightness x speed .078 (24 ways), -.007 (48), .0055-.0084 (84), .0057-.0076 (120). Ten times less, then it stays; the sign differs between sets. Still not nought.
- PULSE (creation also asks the tick as it opened: lit, dark, lit, dark). An empty one lasts for ever. With a body:
  heading-keeping turn: the pulse is gone within 100 ticks at 24 ways, 200 at 8, from brightness .02 up, and the vacuum settles - the case above;
  straight rays: it lasts (swing .99), but the body alters only the few lines through it, and ends up altering them the same at brightness .02 and .3. No mass in it, nothing off the lines.
So settled, growing and pulsing vacua are each run, and none gives a root. Root, steady arrival and coasting stay unmet. Not a proof for every rule one could write.

### What a source's boundary has to be, worked back from the root (`boundary-law.py`, `cloud.c`, `cloud-show.py`, `keeppulse.c` GATE/PM; outputs `boundary-law.txt`, `cloud.txt`, `pulse-gates.txt`, `pulse-field.txt`)
Asked (2026-12-20): a source has to be defined by what happens at its boundary with the vacuum, so that the root falls out. Deduced, step by step:
1. NOT AT THE SENDING BODY ALONE. Heading is kept, so past any closed surface round the source the pull spreads over 4 pi R^2. An edge can make M into root M, never 1/R^2 into 1/R. One root taken where the flux
   becomes motion gives both, root M / R. So it sits at the boundary of the body that is PULLED.
2. NOT FROM ITS HISTORY. A vacuum ray arriving knows the body's place and speed, not that it speeds up; only its own rays do. It leaves its own cloud after 2c/g, which would give the 1/g unasked. Run (24 ways, noise-free, g .01 to
   .00125 cells/tick^2): what a stream does to a body speeding up over a steady one at the same speeds is 1.000 +- .002 at the smallest. No growth in that run, but 2c/g is 158 Gyr at a_0 and 1583 at a tenth of it, against 13.8.
   The heading life v/g in Prover.scale_of has the same trouble (2/9 of half of that: 18 Gyr at a_0, 176 at a tenth).
3. WHAT IT IS. Put g = g_N + a_0 q. Then g = g_N (1 + a_0/g) IS q^2 = x (1 - q), x = g_N/a_0 (exact). Read: a store at the boundary, q full. Filled by what arrives, only where it is empty (1 - q); emptied only
   two at a time (q^2), at the vacuum's own rate a_0. The shapes are the rules' own: lighting takes a dark way, a meeting takes two.
   SPARC, 2804 radii, e_V/V < .1, nothing fitted, a_0 = 2/9 c H_Lambda = 1.204e-10: rms .144 dex (Newton .517; g^2 = g_N^2 + a_0 g_N .149).
4. ITS CONDITIONS, against the same data: the vacuum's own rays may fill it at .001 a_0 (rms .146), not at .01 (.178); it may lose one at a time at .1 a_0 (.149), not at .3 (.193).
   So it stands still (a ray leaves every tick) and the vacuum does not feed it: it is out of the vacuum's phase, fact (1) of the article.
5. WHY RAYS CANNOT BE IT in a settled vacuum. Count them with their direction: then pairs undo nothing, as heading is kept. Count them without: then the vacuum's rays fill it. Both run before: power 1.
6. SO THE PULSE HAS TO LAST. 96 runs: six local questions creation can ask, opposite rays on one point meeting or not, 1 or all turns, whole point or by line, 8 and 24 ways, brightness .1. At 8 ways it lasts 500 ticks
   (swing .993) when opposite rays landing on one point meet, creation goes line by line and asks the line. Those two, longer: field off the body's own lines exactly nought, pull between bodies off a line nought; on a line one pushes apart, the
   other attracts and stops at brightness .3. It lasts because nothing turns there. 24 ways: the last survivor loses it by 3600 ticks. So no field in 3D.
THE LAST CANDIDATE IN G AS WRITTEN, the POINT LEFT BEHIND (worked out, not run). ANNIHILATE leaves a point where the way behind the ray is dark: filled at x (1 - q), it stands still, a fold takes two: the right shapes.
In a settled vacuum the vacuum leaves such points too, epsilon a point a tick, and a_0 = v epsilon/D is made of that same epsilon: so it feeds the store at D/v = 13.5 a_0 (8 ways), where .001 is allowed. Power 1.00, no root, whatever
the size of epsilon. In a perfect pulse it feeds nothing ("behind a vacuum ray stands the vacuum's own ray"), but there no pulse with a field in 3D was found (6). Taking its feed as epsilon is the chain's own count.
The root is therefore NOT derived. What is: what it has to be.

### The moving body as the rules have it (`mover.c`, `keeppulse.c` VEL/SW; output `pulse-moving.txt`)
CORRECTION to "COASTING FAILS" above: that body went on sending on the ticks it stepped. By `Source.spare` (= !stepped) and the article it sends nothing then. Recoil (/S.1) is taken for every ray sent, so an even sender has none.
- Settled vacuum, 24 ways, noise-free, brightness .2, along (1,0,0), push on itself over speed (.05 to .4): as before .0145; sending nothing on a step .0137-.0152; trading places with the point ahead as well .0002-.0005.
  Sending only not-ahead on a step leaves a large recoil (.3 to .7): out. The trade is `Vertex.swap`, which is in Space.ray but which a body's step does NOT use: using it is a change.
- Pulse, straight rays, exact, 24 wide, brightness .1: the pulse outlasts a moving body (swing .96-.99 at 24 ways, .94-.97 at 8, 3000 ticks). No variant of the 8 coasts at both .1 and .3 in both directions within the noise.
  Nearest: creation asks the line as opened, no meeting on points, trade: -.0004+-.0003 at .3 but .0053+-.0004 at .1.
- MORE WAYS AND DIMMER (`mover.results.jsonl`; here over brightness AND speed, so .0145 above is .0725): sends nothing on a step, trades places, settled, along (1,0,0):
  48 ways .0034-.0039 at brightness .5, .0024 at .2, .0007 at .05, .00001 at .0125; 84 ways .0022, .0009, .0003 at .2, .05, .0125. It goes to nought with the brightness, the same at v .1 and .3: a dim body coasts.
  24 ways does not: it changes sign and stays (-.007 at .0125). That set has one kind of way twice. One direction only, and not turned into motion.
- TWO BODIES IN THE PULSE (`pulse-pairs.txt`, 24 ways, straight rays, exact, gates 0 and 1, opposite rays on one point meeting or not): one attracts, equal and opposite, with nothing on a dark body: the line as opened, meeting on points.
  At brightness .1 each: .061, .0060, .0027 at R 4, 7.1, 8. But nothing at .02 each, unequal at .1 and .02, and it is among the ones that do not coast (.007 to .017). The other three push apart, pull unevenly, or pull on a dark body.
- THAT PULSE (creation asks the line as opened, opposite rays meet on a point, straight rays) FURTHER (`pulse-48.txt`, `pulse-front.txt`, exact):
  Arrival: steady. The edge goes one place in two ticks from R 8 to 20, at brightness .05 and .1 alike, and what arrives hardly weakens along a way (.0816 to .0790). First time arrival does not slow down here. Half the late value moves 16 places in 18 to 26 ticks,
  after a build-up at the source of 40 to 80 ticks.
  Coasting at 48 ways: -.0011+-.0007, +.0001+-.0004 along (1,0,0) at .1 and .3, -.0017+-.0004 along (1,1,0) (four errors off nought). At 24 it was up to .017.
  Pull at 48 ways on a way: .0143/.0136 at two steps, .0257/.0252 at four; off a way nought. Equal and opposite at equal brightness.
  Mass law: NO. 24 ways, four steps: .015, .061, .121 at .05, .1, .2 each: as the product, then only as its root. A body lit every tick gives no field at all. At 48 ways a DARK body two steps off is pushed away by .26.
  1/R^2 is not measured: with straight rays it has to come from many ways, and only single ways were run.
- So the two vacua each hold half: settled has 1/R^2, both masses, coasting (dim, 48 ways up), no steady arrival; the pulse has steady arrival and nearly coasts, no mass law. Neither has the root.

### Ideas for the rotation curves, permuted (`ideas.py`, `ideas.txt`, `ideas.results.json`)
537 ideas = what is made near a mass (9) x how long it lasts (6) x how it pulls (5) x by what arrives or by what is felt, those that came out finite. In the model's own units (c, H, the step), no free constant. Asked of each: weak end root of the mass and 1/R,
Newton when strong, size within 10, no memory longer than the world's age. Root 29, 1/R 20, both 5, all: NONE. The two that come nearest:
- The closing as it is in Prover (growth through a life v/g, by what is felt): mass^.52 R^-1.02, size 2.2. Memory 270 Gyr.
- NEW: growth H only where a ray is, lost when two meet, g = root(g_N c H): mass^.53 R^-1.03, strong end Newton, size 2.2, no recursion needed. Memory 280 Gyr; and rays it makes would make more (one kind of ray), and it has no direction of its own.
WHY MEMORY: a fold or a ray a tick hands a place about one c-bar, so a pull g is about one event a place every c/g, 79 Gyr at a_0. And a_0 ~ c H compares that with growth, once a place in 1/H. Nothing that happens at one place can tell g from a_0 sooner.
So a root with a_0 ~ c H cannot come from a place's own history. It needs something that is the same over many places at once, or the field's SHAPE.
THE SHAPE: a field that spreads in all directions up to r_e = root(GM/a_0) and beyond it only within a slab r_e thick gives M/(R r_e) = root(M a_0)/R: root and 1/R at once, heading kept, no memory. It is the way round step 1 of the section before
(which took the field to be round). Against it: it is for discs; round galaxies and lensing (from memory, not looked up: flat to about a Mpc round single galaxies) ask the same of a round field.
THE TICK: the rules give a_0 as a pure number, .0120 c-bar a tick in Medium. Set to 1.2e-10 m/s^2 a tick is .95 Gyr and a step .95 billion light years; 30 kpc is 1e-4 of a step. The RATIO a_0/cH agrees with what is measured, the scale does not leave room for a galaxy. OPEN, in the source as it is.
  Read off the chain (`tick.ts`): 8 ways a_0 .01199, H_Lambda .0540 a tick: .949 Gyr a tick from a_0, .946 from H_Lambda. More ways make the tick shorter (.08 Gyr from a_0 at 26, .003 at 100) but then the two no longer agree (.24, .04),
  and a_0/cH_Lambda = 2/(1 + DEG) leaves what is measured. So 8 ways fits the ratio only with a tick of about a Gyr.
THE SHAPE, in the settled vacuum: OUT (`shape.py`, `shape.txt`; 24 ways, layers). Two sources together against the sum of each: off by 2e-5 of the field at brightness 1e-5, 2e-2 at 1e-2. A field acts on itself in proportion to its strength, so a weak one
does not confine itself, and it is the weak one that would have to.
CORRECTION, the pulse (`line-pulse.py`, `line-pulse.txt`: a line alone is exact, 1600 places, nothing comes round): bodies there push each other APART or do nothing steady, for all four variants; only the one asking the line opened and landed, no meeting on points,
attracts, and only when dim (.003 to .01), not by mass. The attraction at brightness .1 above was in closed boxes 24 and 32 wide, where a line comes round. A pair lit together is not seen at all when creation asks the line as opened. The pulse is out as gravity as it stands.

### "There is more vacuum near mass" (the user's picture, the tick left open)
WHAT THE CURVES ASK (`extra-vacuum.py`, `extra-vacuum.txt`; 2804 radii): extra vacuum ~ (what arrives)^a / R^c that pulls by how much of it lies inside R, one constant for all galaxies.
Best a .25 to .5 with c 1: .150 and .154 dex, against .149 for the root as a pull and .517 for Newton. So the picture fits as well as the closing. Round one mass that is root(M)/R^2: most near the mass, thinning outward.
Flat alone is easy: as many as arrive (a 1, c 0) is M/R^2 and flat too, but v^2 goes as M, and it is out at .354. The hard part is the root of the mass, not the flatness.
It is the closing again by Gauss: root(M)/R^2 is what a pull root(M)/R has for a source. So it does not replace the root, it says what the root would be made of.
WHAT THE RULES PUT THERE (`around.c`, `around-show.py`, `around.txt`, `around.raw.txt`; settled vacuum, heading-keeping turn, noise-free, empty run taken off):
- Extra rays a way: 7e-4 one step off, 5e-5 at 3, nothing past ~5. What is left further out is the same everywhere and goes as 1/box^3 (2.87e-6 at 32, 8.50e-7 at 48): the box, zero in open space.
- All of it goes as the brightness to the first power (.05 to .4), no root.
- More folds than creations next to the body (R 1 and 2), not more creations: less space made there, not more.
- Only the heading reaches far: 1/R^2, x R^2 = .095 at R 4 to 10 in box 48.
- 48 ways: box 20 and 500 ticks only, uneven from step to step; not leaned on.
So in the settled vacuum a body has no far-reaching extra vacuum; the few steps of it count as part of the body. The pulse: next section.
ONE ROUTE, reasoned only: vacuum made at a mass at a rate k M and drifting out at u stands as k M/(R^2 u). u = v^2/c gives v^4 = G k M c, the right law, with a_0 = k c. But crossing R then takes R/u = c/g, 79 Gyr at a_0 again, whatever the tick.

### Extra vacuum round a body in the PULSE (`around-pulse.c`, `around-pulse-show.py`; `around-pulse.txt`, `around-pulse.raw.txt`)
24 ways, boxes 24 and 48, 1000 ticks let go and 1000 read, one seed, empty run taken off. Runs are named box_GATE_PM_brightness_turns.
- Creation asks the line opened and landed, opposite landing rays meet, straight rays: FAR-REACHING. Fewer rays, x R^2 = -.018 to -.025 from R 3 to 18, the same in both boxes; more creations than folds, also about 1/R^2 but uneven (.004 to .014 at brightness .4, R 4 to 18).
  That is the profile flat curves ask for. But the rays go as brightness to the power 0 (-.08 to +.03 from R 3 on): the body is there or not, how bright does not count. Not root, not mass. One body only: how many bodies add is not measured; if they just add it is M, which SPARC refuses (.354).
- Creation asks the line as opened, landing rays pass: more creations than folds, flat x R^2 from R 4 to 18, power .7 to .95 between .1 and .4. But half as much in box 48 as in 24, so it is at least partly the box.
- Creation asks the line as opened, landing rays meet: small, changes with the box, no clean power.
- Creation asks opened and landed, landing rays pass: no extra rays at all, folds changed only one step off.
- With 48 turns a tick, all four: the body puts out the pulse in the whole box (nearly the same everywhere, not 1/R^2).
Whether more creations than folds pulls a body is NOT measured; and on long lines bodies in the first of these pushed each other apart (`line-pulse.txt`).
So: the shape exists in the pulse, the root of the mass does not. Several bodies: next section.

### Many bodies in the pulse (`many-pulse.c`, `many-pulse-show.py`, `covered-area.py`; `many-pulse.txt`, `many-pulse.raw.txt`, `covered-area.txt`)
The variant with the far-reaching 1/R^2 change (GATE 0, PM 1, straight rays). 1 to 256 bodies of brightness .2 in a ball of radius 4, box 40, 300 ticks let go and 300 read, 3 placings.
- The far change stays 1/R^2 and goes as (1 - exp(-n/57.5)), within 2%. Few bodies: power 1 in their number. All lines covered: power 0. Near 1/2 only in passing, between 64 and 128.
- A ball of radius 4 has about 50 lines through it each way. So it counts COVERED LINES: the mass while see-through, the area once full (the user's surface area of the body). No root of the mass.
- Against SPARC, as extra vacuum S/R^2 with S the covered area, two free constants: .270 at best (closing .149, as many as arrive .301). Out. Matter there is taken as if round, rough for discs.

### Does the pulse's extra vacuum pull? No, it pushes (`test-pulse.c`, `test-pulse-show.py`; `test-pulse.txt`, `test-pulse.raw.txt`)
Open space (the outer layer held as the empty pulse has it), 24 ways, straight rays, box 32, ball of radius 4 with 4, 16, 64 bodies, test bodies of brightness .2 at R 6, 9, 12, two placings, the same test bodies with no ball taken off.
GATE 0 to 5, PM 0 and 1, blk 1 and 2: 24 variants, but blk changes nothing here, so 12 different ones.
- 10 of 12: PUSHED AWAY at 64 bodies at R 6 and 9, past 3 spreads. GATE 0 PM 0: nothing beyond the noise. GATE 1 PM 1: toward it at R 6 only (+.034 +- .007), nothing at 9 and 12.
- None attracts at a distance, so the pulse with straight rays is out as gravity, whatever its extra vacuum looks like.

### What can go as the root of the mass (`radius.py`, `ball.py`; `radius.txt`, `ball.txt`)
Reasoned, with the numbers worked out:
- Rays in flight cannot thin each other: at pull g one meets g R/c^2 = (v/c)^2 others on its way to R, 1e-8 to 1e-6 in galaxies.
- The root of the mass is the RADIUS r_e of the ball whose edge gets a fixed pull a_0. Covered lines go as r_e^2, the mass again; volume as r_e^3. What goes as r_e: a level held at the edge that evens out beyond it, r_e/R.
- Read as a pull, that level is a_0 r_e/R = root(M a_0)/R: root and 1/R at once, and it belongs to the whole ball, not to each star.
- SPARC: g_N + a_0 inside, + a_0 r_e/R outside: .144 at a fitted a_0 of 7.9e-11, .159 at the chain's 1.204e-10 (the closing has .144 there). Other ways of joining them .149 to .185. The galaxy's own half-mass radius instead of r_e: .274, out.
WHAT IT NEEDS, none of it derived: (a) an amount that is KEPT, or it does not reach (the settled vacuum keeps only heading, its extra rays end in 5 steps); (b) that the level pulls, not its slope, which is Newton's 1/R^2 again;
(c) an edge held at one level; (d) to get there at about c: by plain spreading, 20 kpc within the world's age needs steps of .3 light year or more.
For (a) the user's own line of 2026-11-25: "this isnt actual growth on net, its just what keeps evertything from collapsing". If every folded point is made again next to it, points are kept. The rules as they are do not do that.

### If an amount is kept: what it has to do (`kept.py`, `kept.txt`)
Kept means the flow through a sphere round the mass is M/R^2, always. 576 ways for it to move (n^m slope^p) and to pull (n^i slope^j), solved on a grid: root of the mass and 1/R in 8, and in all 8 THE PULL IS THE ROOT OF WHAT FLOWS.
- Keeping the points is needed for reach but not enough: with plain spreading the level is M/R, power 1 in the mass, and its slope is Newton. This also corrects (c) of the section before: a ball fed only by the mass grows as M, not root M.
- Moves two together, pulls one by one (n^2, n): the right law, but at step l it takes R/(n c), n = g l/c^2, to stand: 5e15 yr over 20 kpc even at a step of a light year, and longer for smaller steps. Out.
- Left: flow as the SLOPE SQUARED, pull as the slope, on top of a vacuum that is already full, so that it need not fill first. An ordinary settled vacuum gives a flow as the slope to the first power; the first power has to be exactly absent. Nothing in the rules shown to do that. Open.

### A source that spans what it has folded in (`spans.c`, `spans-show.py`, `reach.py`; `spans.txt`, `spans.results.jsonl`, `reach.txt`)
The user: the boundary with a source is not right, a source may span several kinds of connection of nodes. In the source as it is: `Vertex.fold` says the hub takes the other point's edges over ("its ways are its hub's"),
and `commit` hands a body on to the point that took it in, but `Source.emits` lights only the body's own point's exits, never the ways of the points it holds. Every run above had a body of ONE point that held nothing.
Here the body folds in one point a tick where its rays meet others (highest coin both sides) and a held point is handed back. Settled vacuum, heading-keeping turn, 24 ways; folds between vacuum points are left out, the body stays put.
Permuted: folds over its own point's edges or every edge it holds; lights its own ways, every way it holds, or one point's worth spread over them; handed back where it creates, or only where dark all over.
- Own edges only: 6 to 19 points, all next to it. Outflow the same at every R: 1/R^2, as before.
- Every edge, its own ways lit: 14 points out to ~4 steps; 1/R^2, as before.
- One point's worth spread: less flow than one point, no gain.
- Handed back only where dark all over: with every edge it was still growing when the run ended (~900 points, at most one a tick for 1450 ticks). Not settled, so neither in nor out.
- EVERY EDGE IT HOLDS, EVERY WAY IT HOLDS LIT, HANDED BACK WHERE IT CREATES: THE OUTFLOW GROWS WITH R. Box 40, brightness .2: 16.2, 31.2, 44.7, 54.0 at R 3, 5, 7, 9, then level at ~61 from R 13. So the pull goes as about 1/R from R 3 to 7: the first
  flat stretch from the rules' own moves in any run here. The span settles (41 points, root mean square 6.3 steps) and the reach is not the box's. From brightness ~.3 up it nearly runs away (84 points), at .4 it fills box 24.
- But the far outflow goes as brightness^1.1 to ^3.5, not ^1/2, and past ~10 steps it is 1/R^2 again.
WHAT THE GALAXIES ASK of it: outflow growing as R from a distance L: free fit gives L as mass^.50, .149 dex. One L for all, with an end to the growth: .278. So the onset has to move out as the root of the mass.

### Many spanning bodies (`spans-many.c`, `spans-many-show.py`, `span-edge.py`, `edge.py`; `spans-many.txt`, `spans-many.results.jsonl`, `span-edge.txt`, `edge.txt`)
1 to 110 of the last kind above in a ball of radius 2 (up to 32) or 3, brightness .05 and .0125, boxes 40 and 48, each folding in one point a tick, no point held twice.
- Far out: near the number of bodies (power .8 to 1). Further in, R 3 to 9, from 8 to 110 bodies: power .38 to .58 (one .65-.75 stretch at 8), and it does not fall to 0 as the covered lines of the pulse did. Looks like the root, and is not:
- the outflow there goes as R^1.2 to ^1.7, not R^1, and the edge moves as the number^.35 to ^.36 (three sets laid on one curve; 1/2 is far off). That is a BALL FILLED UP: every body holds 15 to 18 points whatever the number, so the volume goes as the number, the edge as its cube root.
- Against the galaxies with K and L free: edge as mass^1/3 .185 to .188, as mass^1/2 .144 to .149. So the cube root is out, by this much only.
- The flat stretch may end: from 5 r_e on (.152), 10 r_e loses nothing (.149).
- The reach is in STEPS, about 10 for one body; bodies far apart in steps do not touch and then only add up. Nothing here makes it reach a galaxy.
WHAT WOULD DO IT: what a source holds has to go as the AREA of its span (number ~ edge^2), not its volume: a skin, or points held as 1/R. Open.

### Does a spanning source attract? Yes (`spans-pull.c`, `spans-pull-show.py`; `spans-pull.txt`, `spans-pull.raw.txt`)
Test bodies of ONE point, brightness .2, 24 at each of R 6, 10, 14, two placings; box 40; the same with a dark ball taken off. Folds a tick toward the ball.
- Attracted at all nine, 3 spreads at the weakest (8 bodies, R 14), 11 to 56 at the others.
- 32 bodies: pull x R = .0391, .0402, .0356 at R 6, 10, 14: A FLAT CURVE, read off bodies and not off the outflow. 8 bodies: falls off past 10. 110 bodies: .063, .073, .084, still rising.
- Power in the number: .56, .71, 1.09 from 8 to 32 and .38, .48, .70 from 32 to 110 (R 6, 10, 14). Around the root, not the root: it drifts with R and number, as the filled ball has it.
Not measured: the pull ON a spanning body, equal and opposite, coasting, arrival with the span, folds between vacuum points, more ways.

### Handed back only where NEUTRAL, as /2 has it (`spans-many.c` BACK 3, `spans-neutral-show.py`; `spans-neutral.txt`)
The two hand-backs above were not the rule: "any line creates" and "every line creates" both ask about creation, /2 asks the point to be neutral, nothing landed on it. With that:
- Dim (.05): as before, held as the number (1.01, 1.01), the edge hardly moves.
- Bright (.2, .4): a lit core forms that is never handed back, and points go only at its SKIN, where the vacuum can still create. Held as the number^1.2 to ^2.8 while it grows; it had NOT settled by tick 1600 from 8 bodies up.
- Points come in one a body a tick; from the growth between ticks 500 and 1000 the skin hands back .017, .015, .019 a place a tick for 8, 16, 32 bodies: about one rate. One rate means the edge settles where 4 pi r^2 (rate) = number:
  r ~ root of the number. Predicted edges 6.2, 9.2, 11.6.
- SETTLED (`spans-settle.txt`, `spans-settle.results.jsonl`; box 48, 3600 ticks, the share of each shell held at the end, edge where it falls through 1/2): edges 2.45, 5.89, 9.15, 12.74 for 4, 8, 16, 32 bodies.
  Power of the edge in the number 1.26, .63, .48; of what is held 2.23, 1.70, 1.39. While the core forms it is steeper; once it stands, THE EDGE GOES AS THE ROOT OF THE MASS (.48 from 16 to 32, held near 1.5).
  32 was still creeping (8005 at tick 2000, ~8600 at the end), so its edge may be a little short of settled.
- Far out the outflow goes as the number (1.01 from 16 to 32): the mass, as Newton has it.
WHAT THIS IS: the ball whose radius goes as root(M) (`radius.py`) comes out of the rules' own moves: a body lights every way it holds, a lit point is never neutral, so the span is handed back only at its skin
at the vacuum's one rate. That rate plays the part of a_0. NOT YET: a pull a_0 r_e/R outside r_e; what the runs show outside is Newton's. And the reach is in steps.
- Inside the core the outflow is nought (full, no heading); far out it goes as the skin. What this gives OUTSIDE the edge is the next thing to read: so far the flat stretch was inside the span.

### Outside a settled span: Newton (`spans-pull.c`, `spans-outside-show.py`; `spans-outside.txt`, `spans-outside.raw.txt`)
Hand-back where neutral, brightness .2; 16 test bodies of one point (brightness .2) at each distance, a dark span taken off. 8 bodies (edge 5.9): 1200 ticks let go, two placings; 16 bodies (edge 9.2): 2000 let go, one.
- 8 bodies at R 8, 12, 16: pull x R^2 = 5.25, 5.80, 5.08. 16 bodies at R 11, 15, 20: 13.7, 15.5, 13.4. Power in R -1.6 to -2.5 between them. Attraction 20 to 90 spreads.
- So outside the span it is Newton, with the span's outflow as the mass. The flat stretch measured earlier lay INSIDE dim, see-through spans.
WHERE THIS LEAVES IT: the rules now give a ball with r_e ~ root(M) (the skin), Newton outside it, and flat stretches inside dim spans. The galaxies need the flat stretch OUTSIDE r_e (a_0 r_e/R). Missing still.
Left out in every span run: folds between vacuum points (hubs out in the vacuum), the span's own motion, more ways. The vacuum's own hubs are the first thing to put in: they are what the source's skin would hand on outward.

### AUDIT: which of the span runs' choices fall out of the rules (user: none may be a new rule)
Checked line by line against the source:
- Handed back only where NEUTRAL: falls out. /2 matches Vertex{neutral}, busy = a source or an active ray; `unfold` hands back the point folded away itself (`back := this.alive ? this.held.last : this`).
- One swallow a pass, highest coin both ways: falls out (World.settle, Vertex.choice).
- Folding over EVERY EDGE IT HOLDS: DOES NOT. `Vertex.fold` returns `if !this.alive | !b.alive` (Space.ray:216), "a point folded away neither swallows nor is swallowed again". A meeting on a held point's edge only adds to the record.
- Lighting EVERY WAY IT HOLDS: DOES NOT. `Vertex.emits` asks `this.source != None`; a held point has none, so /S.1 never matches its boundaries. The source also says a point folded away's ways are its hub's
  (Theory.ray:184, Space.ray:59, Theory.ray:330), which would have it lit with the hub: the source says both. Not settled here.
- The vacuum under every span run (heading-keeping turn, creation lighting the neighbours' rays, a body lighting its own): NOT IN THE SOURCE, the proposed change to /c, /2, /S.1 from earlier sections.
So the flat stretch, the edge as root(M) and the attraction of spans all rest on two additions and on the proposed vacuum. They are not derived.
AS THE SOURCE HAS IT (`spans-asis.results.jsonl`; EDGE 0, LIT 0, BACK 3, still in the proposed vacuum; box 32, 1 and 8 bodies, brightness .05, .2, .4): each body holds only its own neighbours, 12 to 15 points,
edge 1.2 steps; outflow the same at every shell (1/R^2), power in the number .99 to 1.30. No root, nothing flat. And under G's own turn there is no field at all (earlier sections).

### The user's answer to the contradiction: "whichever one yields the flat rotation curves" (`small/edge.py`, `edge.txt`)
- `emits`/`fold` as they stand: a span holds its 12 to 15 neighbours, Newton only. Yields nothing.
- "Its ways are its hub's" (lit and swallowed over with the hub): the edge as root(M), Newton outside it, flat stretches only INSIDE dim spans.
- The galaxies need the flat stretch to run on past the edge: flat up to E r_e and Newton beyond gives .296 at E = 1, .206 at 2, .170 at 3, .152 at 5, .149 from 10 on
  (radii measured reach 2.2 r_e in the middle, 6.4 for 95%). A flat stretch that ends at the span's edge is out.
So NEITHER yields flat curves yet. The hub reading is the only one that gives any part (the root edge), so it is the one to keep if either; no change to the source until something yields them.

### Folds between vacuum points, read as "its ways are its hub's" (`small/hubs.c`; `small/hubs.txt`, `small/hubs.results.jsonl`)
What the span runs left out, now in: every meeting on an edge offers a fold between the HUBS of its two ends; each hub goes with the offer of highest coin on all the edges it holds;
two hubs fold where each went with the other (Theory.ray settle, Space.ray fold/hold/unfold, commit's "its ways are the hub's"). A neutral held point is handed back itself, a neutral live one its last held.
The body lights every way under it and is held in place. Box 24 and 32, 24 ways, brightness .2 (and 0), 1 and 8 bodies.
- The vacuum folds 82% of its points into hubs (81.5 to 82.3%, steady from tick 100 on). Without the body the same.
- One body: what it holds is spread EVENLY over the whole box, 1.1% of every shell at box 32 (3% at 24), from the body to the edge. Its outflow sinks into the noise (1.5 to 5 against 18 to 46 without vacuum folds).
- Eight bodies: they take in 66% of the box and are still growing at the end (held 17,500 of ~33,000); rays rise to .33 a way. Runaway.
So with the hub reading carried through to the vacuum there is no field at all: no ball, no Newton, nothing flat. Without it (vacuum folds left out) the hub reading gives the root edge but Newton outside.
NEITHER READING, NOR THE HUB READING WITH THE VACUUM'S OWN FOLDS, YIELDS FLAT CURVES.

### The probe was wrong: spanning test bodies (`small/spans-pull2.c`; `small/spans-pull2-bright.raw.txt`, `spans-pull2-dim.raw.txt`)
The root sits at the PULLED body's boundary; every span pull before used one-point test bodies that held nothing, so "Newton outside a span" did not test it.
Here the test bodies span, light and are handed back by the same rules (hub reading). Full account in `spec/gravity-and-rotation-curves.md`, section 6.
- Bright probes (.2) swamp the galaxy and sit inside its span: void.
- Dim probes (.02), box 40: 8 bodies R^-1.5 +- .3 between R 12 and 16; 16 bodies (4 seeds) push at R 8, .090 +- .016 at 12, .116 +- .007 at 16, rising: the box's
  wrapped copy and the span's thin tail, not a flat curve. One-point reading 50-100 times smaller. A probe holds extra as R^-2.8, mass^~2.
- Box 56 running.

### The continuous level of a span, derived from the discrete one (`small/spans-mean.c`, `spans-mean2.c`, `spans-mean3.c`, `spans-age.c`; `small/spans-levels.txt`)
Every span run before was discrete only. Same steps, same order, each random event replaced by its chance (as mean.c is to keepways.c):
- Correlations dropped (spans-mean.c): one body holds 75 points against 31 discrete. Wrong: a held point is lit in exactly the worlds it is held in.
- Held and free carried apart (Ah, Af), neighbours nested: 349 and growing. Wrong the other way.
- Measured in the discrete run (spans-age.c): a held point is neutral .033 a tick at every age, a vacuum point .018 (continuum .016): lighting a point DARKENS it after the
  move (its rays meet what comes in). A held point's neighbour is held in the same world .183 of the time; independent would be .045.
- So the PAIR is carried (spans-mean3.c): a fold makes a held pair over the edge it came by, a hand-back breaks its pairs. Held 33.8 against 30.7; shells .137 .063 .037 .023
  against .166 .075 .040 .022; outflow 13.8 26.4 36.3 42.1 44.8 against 17.6 31.6 39.8 44.9 46.5 (R 3 to 11). Within 4-8% far out, 20% next to the body. Not yet total.

### G's OWN discrete World against its continuum (`small/hub-world.ts`, `beat-world.ts`, `beat-field.ts`; generated package, rules patched at run time only)
My C runs were not G (heading-keeping vacuum, no vacuum folds). Here G's World itself, BCC8, wrapped, one sublattice.
- Hub reading in G's World (emits and fold through the hub): outflow .50 .11 .02 .007 at R 1-4 against .46 .05 0 0 as written. Both gone by ~4 steps; 43-52% of the vacuum folded.
- AN EMPTY WORLD BEATS PERFECTLY: every tick all 1728 edges meet and all 432 points are made again; every way lit at the tick's end.
- ONE BODY, EVEN DARK, MELTS THE BEAT EVERYWHERE in ~10 ticks (N 12): lit 1 -> .36, 41% folded. The cause, by switching each part off:
  as written .81/.38/.35 at t 4/12/36; swallows off .81/.75/.74; rays straight .998 throughout; the record weighing nothing .998; the turn keeping the ray's heading .998 (bright body too).
  /1 writes a fold on every edge that met, /c moves rays through that fresh record, /2 clears it: a ray out of the beat is turned 8 times in 9 and scrambles the box.
- With the beat kept (heading-keeping turn) THE BODY IS INVISIBLE: after /4 nothing is lit in any shell, brightness .25 and 1 identical. /S.1 runs right after /2,
  when the beat has lit every way, and a way of the World holds ONE ray (Ray.active a boolean; `untangle` lets neither of two land): the body's light is lost.
- THE CONTINUUM DIFFERS EXACTLY THERE: Field.ray reads a way as a COUNT ("a body's rays land beside the ray the beat made, survive the meeting that takes one pair, and move
  on every tick"), and Field.straight declares source rays "straight and whole". That is where the continuum's Newton comes from; the World has neither.
So discrete and continuous disagree at the root, before rotation curves: on whether a way holds one ray or many, and on whether a turned ray keeps its heading.

### G as an AUTOMATON (user 2026-12-21: "local and decided based on the state of the current world, as if an automaton"; `small/automaton.c`, `automaton2.c`; `small/automaton.results.txt`)
Every rule reads the tick's state; a way is lit next tick if anything lights it (one ray a way, no counts). BCC8, wrapped, N 24, one body lit at 1, a dark body as control.
- THE MELT WAS THE PASS ORDER. The vacuum beats over two ticks (all lit; all meet, 26.7% of points folded away; all neutral, all made again) and no body breaks it, either turn.
- Rays only (automaton.c): the body's rays stand out of phase at its neighbours (lit .5 on both ticks) and nowhere else: a ray lit on the dark tick steps on onto the lit tick,
  where the next point's creation lights the same way; one ray, so it joins the beat. A dark body does nothing past itself.
- With the swallow as written (automaton2.c): standing at R 1 .885 against .740 (dark body), the fold there pointing AWAY (-.082 against -.019), R 2 -.0046 against +.0021
  (sd .0013), nothing from R 3. The turn's reading changes nothing (almost no ray crosses a folded way).
- XOR (looked at only; user: the reading with actual dynamics, not the one for now): vacuum .26 lit, 94.5% standing. Turn onto the way's heading: standing .92-.93 against .944
  out to R 11 (the whole box), pull mixed in sign past R 2. Turn keeping the heading: the change ends by R 3.
So under the automaton reading, the body disturbs the vacuum only within two steps, and pushes there.

### The facts of the dynamics, in the automaton (user 2026-11-20, "out of these dynamics fall a few important facts"; `small/automaton2.c`)
(1) the vacuum beats, created all / annihilated all, and a source's rays fall in between; (2) a ray on a point stops its creation, so annihilated space stays
annihilated and rays refract there; (3) together, a discrepancy in the vacuum spreads at c: gravity. In the automaton, (2) is `ARR=1`: /2 fires where no ray
stood on the point as the tick opened AND none arrives (as G orders /c, /4 before /2). Turn onto the folded way's heading (Ray.turns as written). Wrapped BCC8.
- The perfect beat is UNSTABLE: any ray out of phase (a body, or 2% noise) melts it into a DYNAMIC vacuum, settled by ~4000 ticks: .318 of ways lit, every
  point standing. That is the vacuum (user, 12-21: "the presence of those rays will disturb that perfect vacuum").
- A body holds a HOLE of annihilated space: folded share .78 at R1, .23 at R3, .02 at R7, 0 by R11 (one point); the hole's edge sits ~7-10 steps past the
  body's surface, growing slowly with its size. Inside, folds point toward the body (R3-R9, all brightnesses, box 40 = box 56).
- Past the hole, a steady INFLOW of rays toward the body: flow x 4 pi R^2 constant from R7 to R16 (the box's face), i.e. a conserved current, 1/R^2.
  Inflow (R8-15, box 56): 1 point p 1: 53.3+-1.0, p .25: 33.2, dark: 3.8. Balls (p 1): 9 pts 111, 59 pts ~197, 169 pts ~288 (p .25: ~249, dark 24).
  Packed, inflow ~ points^(1/3) (the radius: inner points shaded). Spread 2.3-3.5 steps apart, 81 points draw ~9.5 each against 53 alone: holes overlap.
- CORRECTION, same day: "a conserved current, 1/R^2" was too strong. The +- above are the spread BETWEEN SHELLS of one run, not errors. Box 56, one point, seeds 4, 5, 6 and
  25,000 ticks of warm-up: 46-56 (p 1), 26-35 (p .25), flat R8-R16: holds. Box 96 after 5000 ticks: NOT flat, p 1 falls 68 -> 34 over R8-R26, p .25 rises 47 -> 75, so the
  order in brightness flips far out. Unsettled or a box effect: rerun after 20,000 ticks. The box is closed and the ways lit are depleted at the point opposite the body
  (.22 against .34), which may be what feeds the inflow; an open space has no such point.
- Not shown: that an inflow of rays moves a body. The pull through folds (what /S.v reads) ends with the hole, by ~R11.
- Not derived: the continuum of this automaton. Facts (1)-(3) are the user's; that /2 reads arrivals is a mix of the tick's state and the pass before it, not "the tick's state alone".

### THE INFLOW WAS AN ARTEFACT, and two bodies feel no force in this automaton (2026-12-21; `small/automaton3.c`, `automaton3.results.txt`)
Supersedes the inflow above. automaton2.c departed from the source in two ways, found by reading Space.ray / G.ray against it:
- THE TURN IS AN EXCHANGE (Ray.exchange: "every way is arrived at by exactly one ray"). automaton2 let two rays land on one way as one, so rays were destroyed in movement.
  With the exchange the inflow drops from 25-31 to ~1-3 (R4-R14; box 40 and 56, seeds 2 and 3; per-shell noise about 1). (automaton3 divides the flow by a further sqrt(3).)
  What is left standing falls to .63-.72, against .99 with merging.
- Box 96 after 20,000 ticks (merging turn) failed anyway: at p .25 one seed rises 38 -> 62 over R6-R28, the other falls 42 -> 15.
- A BODY IS MOVED ONLY BY THE SWALLOWING OF ITS OWN POINT (/S.v reads `sinks`; /S.1's comment: what arrives "moves nothing"). automaton2 pinned the body, and an inflow of rays
  is no force by itself. Counting swallows of each body's point, positions fixed, box 32, 50,000-100,000 ticks:
  p 1: at most 1e-4 swallows a tick: the body lights its neighbours every tick, so they stay folded and never stand to swallow it (fact (2) applied to the body itself).
  p .3, .1, .02 at R 2.3 and 4.6: 0-4e-4 swallows a tick, net pull toward the other within +-1e-4 steps a tick, signs mixed; across the line it is as large.
- Left in its hub, a lone body's point stayed folded for good (a source never creates). What World.commit does, moving the source into the hub, is not run here.
STATE: distance, mass and motion all fail in this automaton, so nothing goes into .ray. automaton3 has not been checked against G's own World.

### G's own World, copied in C and checked: the rules as written give no pull at a distance (2026-12-21; `small/automaton4.c`, `world-check.ts`, `automaton4.results.txt`)
- CHECKED: automaton4 in G's pass order against the generated package's World (box 12, one body, p 0/.25/1, two seeds; World 100 ticks, C 20,000): lit .360-.365 / .363-.364,
  folded .426-.443 / .431-.433, met .126-.130 / .129-.130, created .126-.129 / .128-.129, body carried .09-.13 / .107-.119 a tick. automaton3's null holds in it.
- FORCE, places held (box 24, 250,000 ticks): p 1 at R 2.3 +.0011+-.0004 and +.0013+-.0004 steps a tick toward the other; at R 4.6 -.0004 and -.0002 (+-.0005). Free bodies
  (box 16, 600,000 ticks) stand 4.478, 4.475 apart (p 1) and 4.455, 4.444 (p 0); two points at random 4.455.
- EVERY POINT around one body at p 1, mean swallow step by shell (box 28, 6 seeds x 60,000 ticks): R1 -60 (away), R2 +.1, R3 +.9+-.2, R4-R8 none (x1e-4);
  a 1/R^2 fitted over R4-R8 is -2.7+-1.2e-4: no attraction.
- PERMUTED, the timings left open with one ray a way: the turn reads the opening record or this tick's; a point creates where nothing arrives, or also nothing stood; a source
  lights before or after creation. All 8: nothing past R3.
- TWO MORE FAULTS in the rules as written: a lone body is carried a random step ~.11 a tick, so it wanders; and World.commit moves a swallowed body to its hub before /S.v reads
  `sinks`, which is then always nought, so a carry never becomes momentum.
- WHY (argued, not proven): the turn onto a way's heading and the meetings leave no heading conserved, so what a body does to the vacuum is forgotten within a few steps. A 1/R^2 needs
  something conserved to carry it. The continuum has it only because Field reads ways as counts and `Field.straight` declares a source's rays straight.

### HELD SPACE, measured as the user states it (2026-11-20 facts (2), (3); found again 2026-12-21; `small/automaton4.c` SHELL/RAW, `held-space.py`, `held-space.results.txt`)
Rays standing on folded points stop them being handed back, so the space stays annihilated, and that discrepancy is what spreads (the reply that day: "what propagates further is the
record the rays leave, not the rays"). All the swallow counts above miss this: they count a fold once, when it happens. The pull is `sinks` on EVERY tick a point is folded.
- AUTOMATON, from the perfect beat, one body the only disturbance (box 48, 6 seeds): the held space SPREADS from the body. Half height near R3 at tick 15, R7 at 27, R13 at 45: about a
  third to a half of a step a tick, under c. A dark body does it too, at about the same speed.
- Behind the front the vacuum settles to the same folded share everywhere (~.37-.38, still falling slowly) but near the body: p 1 .92 at R1, .74 at R2, .53 at R3, level from R4;
  dark body .43, .36, .38. So brightness holds space, within ~3 steps.
- PULL from held space (box 44, ticks 900-1800, 40 seeds a brightness, x1e-4): p 1 R1 -2386, R2 -1235 (away), R3 +514+-63, R4 +115+-34, R5 +10+-37, then none. p .3 R3 +270+-49,
  R4 +48+-32, then none (R10-R12 slightly away, ~3 sigma). Dark: R4 +66+-29 only. R^2 x pull over R7-R9 at p 1: -.10+-.10. NOT 1/R^2.
  Six seeds had looked like a level R^2 x pull out to R11; forty did not bear it out.
- G's pass order: held space differs from no body within R2 only (one seed, box 28). A body PINNED in that order from the perfect beat never nucleates a held point in 1800 ticks (lit .75,
  folded 0), where one carried into its hub melts it: pinned pass-order runs from the perfect beat say nothing.

### The held region is a skin; a turn that keeps the heading by TRADING LANES gives a 1/R^2 stream with one ray a way (2026-12-21; `small/automaton4.c` BR/SG/KEEP, `keep-lane.results.txt`)
- EDGE AGAINST MASS (automaton, source's turn, 6 seeds, p 1): the held region ends 3.3, 3.4, 3.5, 3.9, 3.9 steps past the surface for 1, 9, 59, 259, 701 points; sparse bodies 2.5, 2.8.
  Set by the body's size, not its mass: no 1/R^2, no sqrt(M).
- KEEP=1, NOT the source's turn: a ray drawn onto folded way e steps along e and keeps its own heading, trading lanes with the parallel ray that would have landed there. One ray a way,
  none merged, none waits, no counts; movement conserves the net heading of all rays exactly. (Lanes are traded in point order, one trade a ray a tick; the order is not yet shown not to matter.)
- G'S OWN PASS ORDER with KEEP (box 44, ticks 800-1600, body pinned): net outward heading x R^2, 1 point p 1, 20 seeds: .48 .48 .43 .41 .42 .39 .38 .37 .34 .31 over R1-R10 (+-.01 to .08);
  dark: 0 to -.07, within ~1.5 sigma past R4. 9 points: 2.46+-.04 over R4-R9 and level 2.2-2.7 out to R12: 1/R^2. 59 points: 7.5, but RISING 7 -> 12 over R7-R12 (box face at 12.7).
  Not linear in brightness: p .25 .06+-.04, p .5 .09+-.05, p 1 .38+-.05. In points: 9 give 6.4 times one, 59 about 20.
  In the automaton timing the stream does not form (it is inward and small past R3).
- NO PULL FROM IT YET: held-space pull x R^2 in G's order R4-R6 +.003+-.007, R7-R9 -.010+-.014. Two bodies at p 1 (box 24, 6 seeds x 60,000 ticks): R 2.3 +9.1+-2.1e-4 steps a tick toward
  each other (dark +3.7+-3.0), R 4.6 +1.3+-2.2e-4 (dark +1.1+-2.0): nothing. The stream is OUTWARD, and /S.v moves a body only by swallows, which it does not bias measurably here.

### The Physics page reread in full (orbitmines.com Physics.tsx, 2026-12-21), and the model run as it describes it (`small/automaton4.c` TRANSP/MEETPT/KEEP, `record-law*.py`, `record-law.results.txt`)
What the page says that the runs above did NOT follow:
- "a source is locally steered towards where local space around it is most annihilated", and remembers its momentum; it has free rein to stand still. The pull is the SLOPE OF THE RECORD, not
  swallows of the body's own point (/S.v's `sinks`), and a lone body need not wander.
- G/S.2: the default source is transparent, "its inner body works the exact same as the vacuum": its point creates. G.ray's `neutral` excludes a source. (The compiled lower half of the
  page, marked for audit, says the opposite: "a body sitting there stops that firing".)
- "When two rays meet": also on a point (World.meets_at_points, off in G). - No lattice is run: the rules are discrete, the model is their continuous extrapolation.
Results, automaton timing (every rule reads the tick's state), perfect beat at the start, KEEP=1 (heading kept by trading lanes, NOT the source's turn), TRANSP=1:
- A dark body is exactly invisible and the beat is exact. Fact (1). Bright, the record rises toward the body at every shell; with the source's turn it is flat past R6 (box 96, 3 seeds).
- THE RECORD FALLS AS 1/R, so its slope as 1/R^2 (box 80, 18 seeds a body): over R8-21 n = .75 (95% .35-1.45) for 1 point, .75 (.20-1.20) for 9; 1/R fits best in 95-98% of resamples
  against 1/R^2, 1/R^3, exp(-R/3), exp(-R/6); slope x R^2 level R6-R17. Steady from tick 400 to 2000 (1 point, box 68). From R6 the 1-point fit prefers exp(-R/6) (85%).
- BUT IT IS NOT THE BODY'S MASS: slope x R^2 over R6-9, 9-13, 13-18: 1 point 23, 28, 29; 9 points 26, 24, 25; 9 points at a tenth the brightness 12, 15, 25 (each +-4-5).
  Started from a vacuum already disturbed (2% of ways lit), 9 bright points: 12+-4, 6+-4, -4+-4; dark -2, -4, +6. So the long 1/R is left by the first disturbance crossing a PERFECT
  vacuum, whatever made it; in a disturbed vacuum the body's own slope is seen to ~R9 only. Not Newton.
- MEETPT=1: the extra record ends by R4-R5 (either turn).

### Moved into the editor (physics.orbitmines.com, 2026-12-22), each test a project there
Editor commits 26d579c9, 05dd17d6: two new words for rules, on rays AND field, and `open` (the watcher's page follows the model's project).
- `was`: as it stood when the tick began (`x.was.neutral`, `r.was.active`). The automaton's creation is then a rule: `(x: Vertex{neutral & was.neutral})`,
  transparent: `(x: Vertex) => if x.rays.every(r => !r.active & !r.was.active) {...}`. Field: creation also times Π(1-ρ) as the tick began.
- `keeps`: automaton4's KEEP turn, made order-free (a lane in at most one trade, the highest draw wins). Field: a lane passes rays to the lane beside it,
  ρ(x,d) -= Σe q(x)/W ρ(x,d)(1-ρ(x+e-d,d)), += Σe q(x-e+d)/W ρ(x-e+d,d)(1-ρ(x,d)).
- Projects: Gravity 1 (79e6fdd6b4) G as written, rays .363 = C, field .354, nothing past R5. Gravity 2 (0292d08c38) transparent + automaton creation:
  dark body exact beat on both levels. Gravity 3 (1ca85bf2d6) + keeps: rays reproduce C (slope x R^2 ~20 to R12). Gravity 4 (89fbe2abf3) disturbed start:
  pull ends ~R8, not proportional to brightness.
- NEW: DISCRETE AND CONTINUOUS DISAGREE for the automaton reading with a bright body: lit .30-.31 (rays) vs .21 (field); the field's record is flat past
  R4-R5 (no 1/R tail). They agree exactly for a dark body. In G's pass order (Gravity 1) they agree to 2.5%. The field averages each way on its own and so
  loses the beat's timing, which is what the rays carry here: the 1/R record is a correlation effect, out of reach of a one-way mean field.

### Why the levels disagreed: the `was` reading orders the vacuum (2026-12-22 night, editor project Gravity 5 = 481845790d)
Not a correlation the field misses in general: the automaton creation (`!r.active & !r.was.active`) has a second, dead state, and the rays fall into it.
- Rays, empty box, start 2% lit: lit .20 (= field .202) to tick ~100, then lit .33: every ray on ONE of the two interleaved halves of BCC8, the halves
  swapping each tick, almost no folds, no creation, no annihilation (a streaming gas). Same in boxes 24, 32, 40. The field from an even start stays on
  the balanced state; it is unstable there (a start tilted between the halves grows, slowly), and started ordered both levels hold lit .330.
- With G's own creation (`every(r => !r.active)`, the beat) from 2% lit, both levels settle in G's dynamic vacuum and stay: rays lit .363, folds 4.3,
  folded .43; field .353, 3.5. From all lit: the perfect beat, .75 on both.
- In that vacuum a body's net outward flow is conserved, out x R^2 flat from R3 to R16: field 1.12 / .30 / .062 at brightness 1 / .25 / .05, rays the
  same within noise. Linear in brightness, from the rules alone: /1 takes one ray each way, /2 lights every way, so neither changes the net flow.
- Everything else the body leaves is not linear: held folds and lit change ~brightness^1.6-2.1 and fall faster than 1/R^2; the annihilation rate drops
  near the body. The annihilation dipole round a second body B points AWAY from A, ~bright_A^2, the same for B at .1 and .25, ~D^-4.5 (D 8, 12, 16).
  So "steered toward the most annihilated space" repels and does not see B's mass. The only 1/R^2, mass-linear thing is the flow itself.
- The field's remaining fault: in a streaming vacuum it keeps creating at Π(1-ρ) per point (independent ways), while the rays fill every empty point once
  and for all; a small fold floor (.35 a point by tick 500, box 48) the rays do not have.
- CORRECTION, same night: round an EMITTING body the outward ways are brighter, so its meetings do see another body's flow at first order.
  Field, linear regime, steady: the dipole part needing both bodies points toward A, linear in each, x D^2 = .0088/.0083/.0088 at D 8/12/16
  (image-corrected): M_A M_B / D^2. The part from A alone (B dark) pushes away, ~D^-4. See spec section 6c.
- CORRECTED AGAIN: the rays do not have that cross term (144 seeds a case, .4/.4 at D 8: rays +.36 +- .28 where the field says +1.82, in
  units of the shell rate x 1000). It is the field's mean-field product, not the rules. Both levels push a dark body away from a bright one
  (rays 1.6x). Spec 6c.
