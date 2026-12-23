# TODO

## 2D agreement (rays and field on the plane)

On SQUARE8 (8 ways a point) the rays' empty vacuum settles at ρ .351 a way, the field's at .380 (−7.6%). In 3D (EVEN24) they
agree: .200 against .1979 wrapped, .1994 against .1996 with open ends. So the gravity films (gravity.rain, .rest, .pass, .pull)
run in a 3D cube now (session/Pictures.ts, `cube(81, 'open')`, one cell to the old c-bar); the inner solar system is still on
the plane (a cube wide enough for Mars is 121³, 42M rays) and is off by the same 7.6% until this is done.

What is found (2026-12-23, scratchpad runs, rule by rule on the settled rays):
- /1 Annihilation, /c Movement and /t Refraction agree with the field: after /1 the rays hold .2308 against ρ(1 − ρ) = .2287,
  and how many rays a point holds is binomial. Refraction mixes fully: 1, 2, 4, 8 or 16 trades a tick all give ρ .353.
- /2 Creation fires at .258 of points on the rays against .303 on the field. Its reading takes the rays it would light, at
  x ± d heading ±d, as independent of x's own line. They are not: where x's line d is dark, the ray at x + d heading d is lit
  .267 of the time against .231 on the mean, so "both it would light are dark" is 9% rarer (P(T|D) .537 against .592).
- Likely why: creation lights a line's two rays together, going opposite ways, and the pairs stay correlated as they move. With
  24 ways a point (3D) it washes out to under 1%; with 8 it does not.

What to do: a second-order field, derived from the rules as the first is (physics/Reading.ts): carry, beside ρ(x, d), the
joint chance of a ray at x heading d and the rays along the same line at x ± d, and read /2's T_d off it. Not a measured
correction: the 16% must come out of the rules. The patches the rays show in the vacuum (lit and dark regions many cells
wide) are the same correlations, which a field of means cannot show.

## Holding on the rays

S holds what it meets on both levels (physics/Kernel.ts `holding`, Field.ts `_pushed`, HOLD ticks). On the rays a body's kicks
from folds are ±0.45 a tick against a pull of ~1e-4, so what it holds is noise unless the body is large (noise ~√points, pull
~points). The local a0 on the rays reads .0175-.0195 against the field's .0156.
