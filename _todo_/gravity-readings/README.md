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
- Pull. Body's point creating: once the walls have met, the distance between two bodies stays as it was, and the folds of a body's
  point (Transport) come to nought either way, at every emission and gap run, within the spread. Not creating: the room between them
  GROWS at a rate that does not go with the mass.
- What stands at a body behind the wall is about a half plus half the rate sent: it hardly knows the mass.
- A square root. On lines that do not touch each other what a body gets is the sum over its lines, so in proportion to the mass.

So the two readings of Creation close: per axis, lines are apart and the pull is nought; whole point, the pulse does not last (averaged), the
vacuum settles, and a settled vacuum answers in proportion. Neither gives a_0.
Left open: folding on one axis changes the point's other axes too, which would tie the lines together. The rules do not say what a neutral point
becomes in more than one dimension (how many points, joined how), so it has not been run.
