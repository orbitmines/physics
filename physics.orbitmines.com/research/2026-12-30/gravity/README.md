# Gravity on the two-phase tick, 2026-12-30

Engine work is on branch `joint` (ff11 at 0481a6f8). Landing waits on gravity.

## Verdict: recoil alone gives no gravity

The pull is read × R² over Ewald, toward the body, as body world minus a twin with the body dark.
Newton would give 1.

Lattice (rays), 16 seeds:

| reading | box | R4 early | R4 late | R6 early | R6 late | drift |
|---|---|---|---|---|---|---|
| default | 20³ | 1.01±.30 | .35±.47 | cut | cut | grows 4× |
| own sends past | 20³ | .21±.27 | .27±.21 | −.23±.58 | .21±.31 | flat |
| past the hub | 20³ | .75±.30 | .38±.26 | −.13±.45 | −.42±.47 | flat |
| past the hub | 28³ | .42 | .42 | ~0 | .54±.62 | flat |

No reading gives a far pull above 3σ without drift. A weak pull of about .3 isn't excluded.

Field (ff11, full, noise-free, 12³, b 1, four test bodies b .25 at R4, t 125-250):

| | own sends past | past the hub |
|---|---|---|
| pull | +.008 | +.011 |
| swallow | −.006 | −.006 |
| recoil | +.014 | +.016 |
| held | −.04 | −.04 |

The field follows the rays:
- vacuum raised 3.9% against 3%;
- held space about 4.5 members on both;
- every rays Δ is within 1.5σ of the field.

Open gaps, 1-2.4σ: the rays' Δheld is +.3±.3 and their late swallow .056±.023.

So porting to the card and running 64³ is only worth it once a mechanism predicts a pull big enough to resolve.
Screen candidates on the field at 12³ first.

Outputs: `pull12-*.out`, plus `ff11-vac12-j*.out` (JOINT vacuum; the excess of points standing alone, ~11%, is unexplained).

## Next: candidate screen (started, stopped before any result)

spec/answers.md: "The way S interacts is fully open to interpretation with what works". Any S momentum rule is a free reading; only fold/unfold changes are rule changes.

| | candidate | reading or change | test |
|---|---|---|---|
| a | unfold hands what's held to a neighbour | change to /2 `x.unfold` (= `passes` 'a coin' / 'straight on' on joint) | rays, card, 12³ pullm |
| b | record moves to the hub root | S reading (/1 `a.behind.leaving.grow` at the root) | lever mleave |
| c | unfold only on arrival | change to /2 (user's rule): members hand back when a ray comes in | ff11 UNFOLD=arr |
| d | pairwise pay-back across the fold edge | S reading: T takes a head-on meet's incoming momentum | lever ann |
| e | accelerating meets more rays | S reading; compounds a seed pull only | lever arr, judged as a multiplier |
| f | held space + rays annihilating | S reading: rays annihilating in T's hub push T | levers marr, mann |

Pass: Δpull ≥ .3 with the right sign, then confirm on rays at 20³, 16 seeds.
To resume: run ff11 with the levers on joint for both bodies and twins, then c, then a.
