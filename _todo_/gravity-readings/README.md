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

Not checked yet: an actual orbit; light bending with no turning (the held clock needs only the summed pull, but S.v's 1 - 2u has
no local source); whether straight movement locks an exact, unaveraged vacuum into a cycle, as it did on 8 December on 10-wide
eight ways; the a_0 chain, which reads the turn.
