# The rotation-curve root from the dark vacuum: what the rules give (2026-12-26)

The task: derive the galaxy root from the rules, with nothing hand-coded. In the user's settled picture, the dark vacuum (the
vacuum with no rays on it) expands into a pulled body's boundary, and that gives the closing q² = x(1 − q) and so √(g_N a0)
far out. The hand-coded hold (Kernel.ts `holding`, Field.ts `_pushed`: ν = √(¼ + a0 m/|h|) − ½, MOND's simple μ₁) is to be
replaced by the rules' own mechanism.

**Result: G as written does not produce the root, on either level.** The dark vacuum at a pulled body's boundary, and its
expansion into the body, respond linearly to the source at small brightness: the slope is 1.00–1.07 in brightness at every
distance from 6 to 12. Above b ≈ .3 the response is steeper still, never square-root. The rays and the field agree on this.
The closing needs a quantity with zero level in the empty vacuum and loss only in pairs. The dark vacuum has a level (1.6–1.8%
of points) and is relit linearly, so it can't be that quantity. A root would need a rule change, which is for the user to
decide (section 5).

Setup throughout:
- Editor main 9e34039a, in my worktree `scratchpad/rot-wt`. G as is, with `keeps: 'nothing'` so the hand hold is off and every
  pull is the rules' own.
- EVEN24, ends ['vacuum'×3], start lit .197869.
- Source: a ball of radius 2 at the middle.
- Dim test bodies: one point each, b .02, six of them on the axes at distance R, all held (not moving), at least 5 points from
  the faces.
- Each quantity is the run minus the same run with the source dark (same seed).
- Plateau check: the pull's drift between the first and last two blocks is under 1e-6 in every field run (column `drift`).
- Scripts: `js/dark.ts` (test bodies, rays or field), `js/shell.ts` (shells round the source), `js/an.py`, `js/shan.py`,
  `js/sparc.ts`, `js/film.ts` + `js/film.py`. Data: `data/`.

## 1. What was measured

At each test body B, read at the start of /2 (Creation) and right after it, every tick:
- **dark**: B's neighbours with no lit ray on any way, as a share of B's ways. This is the dark vacuum at B's boundary.
- **inN**: rays on B that /2 lit this tick, i.e. the vacuum expanding into B.
- **inR**: the radial part of inN, positive toward the source. This is the expansion's asymmetry, the push a "blocked expansion"
  reading would give.
- **held**: B's neighbours folded away and not handed back (rays: `into ≥ 0`; field: `away`).
- **pull**: B's momentum change a tick toward the source, under G's own /S.v (field: momentum + push).

Round the source, shell by shell (integer distance), on 28³ boxes, the same was read for every vacuum point:
- **dark** and **lit** shares;
- **made** (rays lit by /2 at a point);
- **inR**;
- **fromDark**: the part of made that came from a wholly dark point.

## 2. The numbers

### 2a. Field, test bodies, box 36, ticks 100–200 (source − source dark)

Small-brightness slopes, d ln Δ / d ln b between b .01 and .03:

| R | dark | held | inN | inR | pull |
|---|---|---|---|---|---|
| 5 | 1.06 | 0.92 | (sign change) | 0.87 | 1.02 |
| 6 | 1.03 | 0.99 | 1.07 | 1.02 | 1.05 |
| 8 | 1.05 | 1.03 | 1.07 | 0.96 | 1.04 |
| 10 | 1.04 | 1.04 | 1.05 | 1.00 | 1.04 |
| 12 | 1.04 | 1.04 | 1.04 | 1.02 | 1.04 |

Bright end, b .3 → 1:
- dark goes as b^1.3–1.9;
- inN as b^1.7–2.4;
- inR as b^2.5–3.1 where it has one sign;
- the pull as b^0.9–1.15.

Every response starts linear and steepens. None has the slope ½ that q ∝ √x would need at the weak end.

Sizes at b .01:
- dark: −5.1e-6, −4.2e-6, −3.1e-6, −3.0e-6 at R 5, 6, 8, 10. This is nearly flat from 8 to 10, which is the vacuum end's known
  flat raise, not a tail.
- held: +3e-6 to +2.5e-5.
- inR: −3.8e-5, +1.3e-5, −2.2e-6, −1.7e-6. It changes sign: near the ball the vacuum expands away from the source, from 8 out
  very weakly so.
- G's own pull (g_N = pull / weighs, weighs .48): 5.3e-5, 2.1e-5, 1.3e-5, 7.2e-6, 3.6e-6 at R 5–12.
- dark, held and inN at R 12 (−3.2e-6, +1.3e-5, −2.2e-5) equal those at 8 and 10: a box-wide raise, not a tail.

### 2b. Rays against field, shells round the source, box 28 (rays ticks 60–660, field 60–160)

| shell R | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|
| dark, empty (rays) | .0177 | .0183 | .0181 | .0183 | .0185 | .0183 | .0180 | .0180 |
| dark, empty (field) | .0158 | (same at every shell) | | | | | | |
| Δdark b 1, rays ×1e-3 | −16.9 | −8.7 | −3.2 | −2.3 | −1.8 | −1.8 | −1.1 | −0.6 (±.1–.5) |
| Δdark b 1, field ×1e-3 | −12.4 | −4.3 | −2.9 | −1.9 | −1.5 | −1.3 | −1.0 | −0.56 |
| Δdark b .3, rays ×1e-3 | −5.9 | −1.0 | −.84 | −.47 | −.48 | −.40 | −.19 | −.12 (±.1–.6) |
| Δdark b .3, field ×1e-3 | −4.8 | −1.1 | −.44 | −.35 | −.33 | −.30 | −.24 | −.13 |
| inR b 1, rays ×1e-3 | 30 | 49 | 20 | 10 | 3 | 1 | 2 | 2 (±1–4) |
| inR b 1, field ×1e-3 | 50 | 57 | 23 | 8.2 | 3.3 | 2.4 | 2.5 | 1.8 |
| made b 1, rays | −.367 | −.174 | −.080 | −.036 | −.016 | −.007 | −.005 | −.001 |
| made b 1, field | −.428 | −.190 | −.078 | −.034 | −.019 | −.011 | −.006 | −.002 |

**Agreement:**
- From R 4 out, the rays and the field agree to about 20% and within the rays' noise on Δdark, inR and made.
- Nearer the ball (R 2–3) the rays lose more dark vacuum than the field (up to 2×).
- The empty vacuum holds 14% more wholly dark points on the rays (.018) than on the field (.0158). The field's dark is the
  product Π(1 − ρ_d) and has no correlation between a point's ways; on the rays, dark points cluster.
- fromDark can't be compared: the field gives only the product of means (.0148), not the share made by a dark point, and the
  rays give .006.
- None of these differences changes a verdict below. So I did not carry them as a measured correlation the way Dynamics.ts does.

**What the profiles show:**
- The expansion's asymmetry inR falls by about 2× a step from R 3 to 6 on both levels: it is screened.
- The dark deficit's tail (R 5–9) is about b-linear (b 1 / b .3 = 4–6, against 3.3 for b) and sits on the vacuum end's flat raise.

### 2c. Rays, test bodies

See 2e for the numbers. With a body's kicks at rms ≈ .45 a tick, G's own pull
(field: 1.7e-4 at b 1, R 5) is far below what 1,500 ticks × 6 bodies can resolve (±.004). So on the rays only dark, inN and inR
can be checked. This is the known lattice blocker (holding-on-the-lattice), not a defect of this run.

### 2d. The film

`pics/dark-vacuum_b.webm` and `pics/dark-vacuum-strip.png` (ticks 0, 4, 16, 60, 239):
- on the rays, every tick from the first, a slab z = −1..1 through a b 1 source and a dim held body at 6;
- the wholly dark points, light blue, with up to 40 ticks of memory.

The dark vacuum keeps away from the source within about 2 steps. Nothing visible reaches the dim body.
`pics/dark-vacuum_a.webm` shows the raw speckle, tick by tick (one dark point in 55).

### 2e. Rays against field at the test bodies (box 28, R 5, b 1 − dark source)

Rays: ticks 60–1560, 6 bodies, block errors. Field: ticks 60–160.

| quantity | rays | field |
|---|---|---|
| Δdark | −3.84e-3 ± .47e-3 | −3.58e-3 |
| ΔinN | −.131 ± .016 | −.134 |
| ΔinR | +.034 ± .008 | +.048 |
| Δheld | +.003 ± .006 | +.004 |
| Δpull | +.008 ± .008 (unresolved) | −8e-5 |

The empty levels: dark .0179 against .0157, inN .953 against .936, held .658 against .658. On the dark vacuum at a test body the
two levels agree within the rays' errors.

## 3. Verdicts

1. **Measure the dark vacuum: done on both levels.**
   - The empty vacuum holds .0158 (field) / .018 (rays) of its points wholly dark.
   - About .94 rays a tick are lit onto a point by its neighbours' creation, which is the vacuum expanding into it.
   - A source lowers both, and the lowering ends within about 4 steps (screened), apart from the box's flat raise.

2. **The closing q² = x(1 − q) at the pulled body's boundary: does not stand.**
   - Every boundary quantity responds linearly at small brightness, at R 5–10: the dark share, its expansion into the body, the
     expansion's asymmetry, and the held share. The slopes are 0.87–1.07, mostly 1.00–1.05.
   - A closing would need slope ½ at the weak end, where x = g_N/a0 ≪ 1 (every pull here is 1e-5–1e-3 against a0 = .0156).
   - Why it can't hold, read off the rules:
     - q ∝ √x is not analytic at x = 0. A settled vacuum with one stationary state and a finite screening length (here ~2–4
       steps) answers any weak source analytically, starting linear.
     - That holds for every local quantity at B, so for every reading built from them.
     - The closing needs a quantity whose own level in the empty vacuum is zero and which is lost only in pairs (q²), with no
       linear loss.
     - The dark vacuum is not such a quantity. It has a level (1.6–1.8%), and /2 relights a dark point at a linear rate ("an
       empty place creates the most").
   - This is flat-curves-need-no-draws, now measured on the dark vacuum itself, at the pulled body's boundary, on both levels,
     with vacuum ends.

3. **The field agrees with the rays where it matters.**
   - Agreement is within about 20% from R 4 out on Δdark, inR and made.
   - Defects found:
     - the empty dark share is 12% low (no correlation between a point's ways);
     - the field loses half as much dark vacuum as the rays at R 2–3.
   - Neither turns a linear response into a root, so neither was fixed.

4. **Solar System residual: the shut-off is in the rules, the store is not.**
   - G's /2 already has the shut-off: creation is blocked where a ray a step on is lit. So the pull's own rays stop the dark
     vacuum expanding into the body. Measured: inN falls by 14% at b 1, R 5, linear when dim, b^2 bright.
   - Read into the closing, the push the dark expansion gives is a0 q (1 − q) instead of a0 q: it acts only where the boundary
     is not lit.
   - As algebra on SPARC (`js/sparc.ts`, SPARC's own freedoms, zero fitted numbers, a0 = 1.03e-10):

   | law | SPARC rms (dex) | outer 3 points | residual at g_N = 6e5 a0 |
   |---|---|---|---|
   | Newton | .262 | .325 | 0 |
   | closing, g = g_N + a0 q (the hand hold, MOND simple) | .088 | .072 | 1.0 a0 (fails Saturn) |
   | blocked, g = g_N + a0 q(1 − q) | .100 | .079 | 1.7e-6 a0 (passes the 1e-4 bound) |
   | blocked, g = g_N + a0 q(1 − q)² | .119 | .101 | ~0 |
   | McGaugh RAR (comparison only) | .088 | .072 | 0 |

   - At the a0 the current G numbers give (Sky.ts LAW, .054 c H0 = 3.7e-11) the first two lines read .113 and .149.
   - The blocked closing removes the Saturn hole (residual a0²/g_N) for +.012 dex. But it still needs a store q, which no
     reading of G has (verdict 2).

5. **Checks.**
   - **Momentum and the third law.** With the hold off, G's own pull is what was measured: linear in the source, with the
     third-law imbalance of round 5 (dim bodies balance). Any per-body closing, hand-coded or blocked, breaks the third law:
     F on B ∝ m_B √(m_A), F on A ∝ m_A √(m_B). A store that conserves momentum has to live in the vacuum's places (the phantom
     density ∇·[(ν − 1) g_N], as Carry.ts `heldField` does for the films), not on the body. Not run, since there is no store.
   - **Newton.** G's own pull (box 36) is linear in b with slope 1.02–1.05 at every R. R 6 → 8 → 10 falls by 1.58 and 1.82,
     against Newton's 1.78 and 1.56: within the box's error. R 10 → 12 falls by 2.0 against 1.44, because R 12 is 6 points from
     the face. Settled to R 20 it is 1/R² (read-pulls-settled, slope 2.03). Not re-run to 20 here.
   - **SPARC.** See the table in verdict 4.

## 4. Why this is a blocker, not a missing reading

- Four things are needed together:
  1. a store at the pulled body;
  2. filled only by the pull (the arriving net heading, since rays have no owners);
  3. with no level of its own in the empty vacuum;
  4. let go only in pairs, paced by the dark vacuum's expansion into the body (a0.empty, .01558).
- Then (2)–(4) give q² = x(1 − q), and /2's blocking clause gives the push a0 q(1 − q).
- G has (2): the net heading is its one unscreened flux, the Newton carrier. It has (4)'s pace: the dark expansion into a body
  reads .0156 on the field. It has the shut-off.
- It has no (1) with (3). Every count G keeps at a point (lit, dark, held, folds, room made) has a level in the empty vacuum
  and relaxes linearly. That is exactly what the measurement shows.
- On the rays such a store has a second problem: the net heading at one body is noise (rms .45 a tick against a mean ≤ 1e-2).
  A store reading its size would hold noise unless it averages the signed heading over ≳ (.45/.01)² ≈ 2,000 ticks. The hand
  hold's HOLD = 256 is too short.

## 5. Proposed wording (not in the rules; for the user to decide)

Proposed for /S.v, in prose. Ray spelling is to confirm: no confirmed construct keeps a per-body count, and I have invented
none.

> /S.v (to confirm): a body holds what it is pushed by, at the places of its boundary that hold nothing yet; two of what it holds
> are let go together each time the dark vacuum expands into it there; and it is pushed on by what it holds where no ray lights
> that way (where a ray does, the expansion is blocked, as /2 has it).

What it would fix and cost:
- **Fixes:**
  - the shape follows from fill × pairs (q² = x(1 − q)), with no √ written in;
  - a0 is read off the dark vacuum's expansion into the body (.0156), not given;
  - the Saturn residual drops from a0 to a0²/g_N (verdict 4).
- **Costs:**
  - it is a new kept quantity (a store), which the user has so far declined ("Dont really want a store, want a dynamical way");
  - SPARC goes from .088 to .100 dex;
  - momentum needs the store moved into the vacuum's places;
  - on the rays the store needs ~2,000 ticks of averaging.
- **Not prototyped in the engine.** Every lattice pull is 1e-5–1e-3 against a0 = .0156, so on any box the store would sit in
  its deep regime, where it equals the present hold to the digit. A prototype would measure nothing the algebra above doesn't
  already show.

## 6. Article

[TODO] paragraph in `article.md`.
