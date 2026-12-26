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

## 7. Audit: does the response really die within a few steps? (user, "Nothing dies in a few steps")

Re-measured far out: field, box 52³, ends ['vacuum'×3], ball r 2 at b .03 / .1 / .3 against b 0. Read over ticks 150–190, past
the R 20 settling time of about 140 ticks. Each shell is averaged over all its points. Script `js/shell.ts` with the heading
added (`headR`: Σ_d lit_d · d̂·r̂, positive inward), analysis `js/faran.py`, data `data/far_field_b*.json`.

- **The noise floor is not the issue.** The field is deterministic, so a twin subtraction has float-level noise only. Every Δ
  below is 10–1000× its drift over the last 40 ticks: the plateau holds.
- **The box ends are an issue.** The calm shell starts at |coord| 22. Every profile bends from about R 15, 6–7 steps inside
  it. Readings past 15 are the end's, not the source's.

| R | 5 | 6 | 8 | 10 | 12 | 14 | 15 |
|---|---|---|---|---|---|---|---|
| **heading** R²·Δ (b .1, outward) | −.85 | −.83 | −.79 | −.73 | −.63 | −.51 | −.44 |
| dark Δ ×1e-6 (b .1) | −16.3 | −13.5 | −11.7 | −10.8 | −10.2 | −9.8 | −9.5 |
| lit Δ ×1e-6 (b .1) | +32.4 | +28.3 | +25.4 | +23.9 | +22.7 | +21.7 | +21.1 |
| made Δ ×1e-6 (b .1) | −273 | −142 | −96 | −80 | −73 | −68 | −64 |
| dark expansion inR R²·Δ ×1e-4 (b .1) | 18.7 | 4.9 | 2.6 | 1.6 | 1.2 | 1.0 | (end) |

**The user is right that the earlier summary was wrong.** The response does not die within a few steps:
- **The outward heading** (the flux, the Newton carrier) goes as 1/R² from 3 to about 10: R²Δ holds to 15%. It then falls,
  following the ends and the finite time.
- **The scalars do not end at 4 steps.** The dark, lit and made shares carry a raise that falls only slowly from 6 out (dark:
  −13.5 → −9.5 ×1e-6 from 6 to 15) and stops only at the box's ends.
- **What was short.** The "screened in ~4 steps" I wrote in §§1–3 was the near-field part only: the steep fall from 3 to 5.
  The box-28 runs could not show the slow part: in them it ended at R 8–9, against the ends 4–5 steps away. I had called it
  the vacuum end's "flat raise". In box 52 it is not flat: it falls with R and its level depends on the box, so it is the
  source's long-range answer held by the ends.
- **The expansion's asymmetry** (inR) is the one quantity that falls faster than 1/R² (R²Δ drops 10× from 5 to 14).

**The √b test redone on the far response.** Slope in brightness, d ln Δ / d ln b, at R 6–15:

| quantity | b .03 → .1 | b .1 → .3 |
|---|---|---|
| heading | 1.11–1.12 | 1.18–1.19 |
| dark, lit, made | 1.12–1.20 | 1.19–1.47 |
| inR | 1.3–3.6 | 1.7–2.5 |

- Every far quantity is at least linear in b. The extra 0.1 over 1 is the known brightness → emission rise (what a body sends
  goes as b^1.1 here).
- None goes as √b, and none goes as √M/R² per tick.
- **The linear verdict stands, now measured on the far field and the flux, not only near the body.**
- What changes is the reason. It is not "screened in a few steps", but "every far response, unscreened or not, is proportional
  to the source". The analyticity argument in verdict 2 does not need screening anyway: a vacuum with one settled state answers
  a weak source in proportion at any distance.

For the researcher (research.md §10):
- Box ≤ 36 with vacuum ends hides the slow part of every profile. The ends sit 4–6 steps behind the last clean shell, so any
  "falls within 4 steps" read in such boxes is near-field only.
- Read profiles in box ≥ 52 to R 15. Use the heading (flux) for range, not shares.

## 8. The never-settling room (user's choice, "Never-settling room")

Measured with `js/room.ts`, `js/rooman.py`, data `data/room_*.json`, box 28. On the field: room per point (`space`) and room made
a tick (`fresh`), ticks 50–300, b 0 / .03 / .1 / .3 / 1. On the rays: room held per point (`density`), ticks 50–400, b 0 / .3 / 1.

**Field.**
- The empty vacuum makes .754 room a point a tick, the same at every point and every tick. Room per point grows without bound:
  38 at t 50, 227 at t 300. It has no level and nothing takes it back: it is the one never-settling count G keeps.
- A source changes the rate. Room is made faster round a dim source: Δrate +4e-4 at R 4–7 for b .03, flat-ish to the ends.
  Round a bright one it is made slower within 4 steps: −.30 at R 2 for b 1.
- The change in room is exactly t × Δrate(R). From R 6 out, Δroom/t is the same at t 100, 200 and 300 to 1–3%. Nearer in, the first ticks still show (R 4: −20%), while Δrate itself is constant from t 50. So the room
  change grows forever, but its shape never changes: the field's room does not move.
- In brightness, Δroom goes as b^1.04–1.18 at R 4–9. Not √b.

**Rays.**
- Room is held in fold hubs (`density` piles up along `into` chains) and moves in jumps when hubs are handed back. A shell's
  mean room jumps by hundreds between ticks (shell 7, t 400: 45 against 630 next door).
- So shell averages of room on the rays are unusable. A clean reading needs the total room in a ball (it is conserved by fold
  and hand-back, so only growth changes it). Not run here.
- On the rays, room does travel, by hub chains. That is the one place it could spread out; whether it does at long range is open.

**Verdicts.**
1. **No never-settling quantity in G as written goes as √b or √M/R².** The cumulative room is the closest: it has no level
   and grows forever. But its change round a source is t × (a rate change ∝ b).
2. **No rule reads room** (G.md a0.empty: "nothing reads `density` as length"). So even its unbounded growth pulls nothing.
3. **So no a0, no Saturn check and no SPARC test on it.** Nothing exists to test.

**What minimal local wording would make room carry the root.** Proposal only, Ray spelling to confirm, nothing adopted. It needs
three things, each local:
- **(a) Room is read.** A body (and a ray) is pushed toward the way with less room, by the difference across its edge. That is
  /S.v reading `density` across one edge, a reading S is free to take (user, 12-23).
- **(b) Room spreads.** When a point is handed back, it takes its room along the way it is handed back, not into a fixed hub.
  Then extra room diffuses instead of standing where it was made.
- **(c) Extra room is taken back in pairs.** Where two points that each hold more room than the vacuum makes meet in a fold, one
  share of extra room is taken back.
  - Then the extra room Q next to a body obeys dQ/dt = s − kQ², with s ∝ the outflow through there ∝ M/R². It settles at
    Q = √(s/k) ∝ √M/R. That is the "more vacuum near mass" shape (root(M)/R², which fitted SPARC at .150–.154).
  - Read by (a), the extra pull has the closing's form q² = x(1 − q), with a0 set by k and the vacuum's growth.
  - It has no level of its own: an empty vacuum has no extra room.
  - Because it lives in the vacuum's places, not on the body, the third law can hold.

**What it costs.**
- (c) is a new taking-back. G.md says "nothing takes that room back", so this changes /1 or /2.
- It is still a count kept per point, though in the vacuum and not on the body.
- Whether the rays' room diffuses at long range under (b) has to be measured first.
- (a) alone (room read by S, no (b) or (c)) gives a pull ∝ t·b: linear, and growing with the world's age.

## 9. Corrections to sections 1–5

- "Screened within about 4 steps" (§§1, 2b, 3.1, 4) is the near field. The far response is long-range (§7). The verdicts (no
  √b, field = rays) stand.
- Verdict 2's reason is analyticity in b at any distance, not screening.

## 10. A local dynamical root with no count? (user, "Rotation root without a count")

The user asked for a mechanism made only of what rays and points already do: no store, no counter. Every way a root can form
dynamically (a linear supply balanced by a loss in pairs, or the √N of fluctuations) only shows when the source's part beats the
vacuum's own part at the place where it forms. Otherwise the vacuum's own share turns the loss linear. This section checks that
condition with the numbers already measured (box 52, field, §7) and the rules' own formulas.

### 10a. Pair losses already in G

- **/1 Annihilation.** Two rays facing across an edge: loss ∝ ρ_a ρ_b.
  - With the vacuum at ρ and a source excess δ, the loss of the excess is 2ρδ + δ². It is linear until δ ≈ 2ρ.
  - G's vacuum has ρ ≈ .16 per way (lit share).
  - The source's excess far out: δ = 2.1–2.8e-5 at R 6–15 for b .1. So δ/2ρ ≈ 1e-4, and the pair (root) part is a ten-thousandth
    of the linear part.
  - Even next to the brightest source run (b 1, R 2), δ = .043 against 2ρ = .32.
  - So nowhere, for any b ≤ 1, is a source's excess pair-limited. It is always lost against the vacuum's own rays: linear.
- **/2 Creation, blocked by a ray a step on.** All or none: blocked if any of the rays a step on is lit, so it is a threshold
  on a count.
  - For a small added count n the chance of a block moves as 1 − e^(−n) ≈ n: linear.
  - Measured: the far made-deficit goes as b^1.12 (§7).
- **/t Refraction.** A trade needs two lit and two dark ways at one point, so it is a pair process too. But it keeps the number
  of rays and their summed heading exactly (heading-flux note), so it loses nothing and can't balance a supply.

### 10b. Fluctuations instead of the mean

- **On the field:** no fluctuations exist (one mean state). Nothing to read.
- **On the rays:** the heading a body meets has rms σ ≈ .45 a tick (σ² ≈ .2) from the vacuum alone. Of n extra rays a tick
  from the source, the size of the sum goes as σ√(2/π)·(1 + n/2σ²) while n ≪ σ², and as √n only once n ≫ σ².
  - n at a dim body is far below .2 (a b .02 body at 6 from a b 1 ball gets a mean push of ~1e-4).
  - So the fluctuation route is linear too, for the same reason: the vacuum's own share is larger.

### 10c. The pull read over a moving body's crossing

Already run (spec/answers.md 12-23, `root7`, `coast`):
- A moving body's push on the field equals a held body's at the same place (ratio .97–1.01).
- The push comes as a fixed kick per step, which the vacuum next to the body forgets within 4–5 ticks.
- No growth with speed or acceleration, so no root from crossing.

That forgetting is a near-field reading of the zone next to the body. §7's lesson applies: the far heading is long-range, but it
is linear in b, so a crossing reading of it is linear as well.

### 10d. Fold hubs on the rays

- Room travels only along hub chains, and a hub takes in what folds into it.
- A hub's growth is a pair process: a fold needs two rays to meet. But it is against the vacuum's rays again, so it is linear
  in a weak source by 10a.
- Not measured directly: the rays' room is too noisy shell by shell (§8).

### 10e. Verdict

**No part of G as written goes as b^½: near, far, mean, fluctuation or crossing.** Every pair or threshold process in the rules
sees a weak source only as a small addition to the vacuum's own share, so it answers linearly.

The one place where the vacuum's own share is zero is the dark vacuum: points with no rays. There, a source's rays would meet
only each other, so their loss would be pairwise and their level would go as the root of the supply. That is the user's picture
in dynamical form. But in G a dark point does not stay dark:
- about 24 × .16 ≈ 3.8 vacuum rays land on a point every tick;
- the chance none do, (1 − .16)^24 ≈ .015, is about the dark share itself (.0157);
- so a dark point lasts about a tick and holds no rays to pair.

### 10f. The closest mechanism, and the smallest change that would make it pair-limited

- **The mechanism.** A source's rays, arriving where the vacuum is dark, are lost only by meeting each other (/1). The supply goes
  as M/R², the pair loss sets the level at √(M)/R, and the pull read off it has the closing's shape. There is no count: it is
  the rays' own level in dark places.
- **What blocks it.** The vacuum's own rays refill dark places in about a tick, so the source's rays always meet vacuum rays
  first.
- **The smallest change in wording, no new state.** It has to keep the vacuum's own rays out of a dark region while letting a
  body's rays in, and the rays carry no owner (levels audit: no ray owners). Candidates, each to be permuted, nothing adopted,
  spelling to confirm:
  1. **/c Movement:** "a ray stepping onto a point that has no ray on it at the tick's start (`x.was.neutral`) and no other ray
     landing does not land: it goes back along its way". Dark points then stay dark against single strays. Pairs, from two
     sides at once, still land.
     - **Gives:** a dark region filled only by rays that arrive together, so a pairwise fill.
     - **Risk:** it also stops the source's single rays, so the source would have to send in coincident pairs. That is
       brightness squared, the wrong way round.
  2. **/2 Creation:** "a wholly dark point lights nothing" (only points with a lit way create). Dark places then are not relit
     from inside, only from outside.
     - **Gives:** longer dark lifetimes.
     - **Risk:** the settled vacuum moves (creation in an empty vacuum is started by dark points). It must be re-measured for
       a vacuum and for 1/R².
  3. **/1 Annihilation:** "two rays meet on a point too (`meets: 'on a point too'`) where it was dark at the tick's start". This
     is an existing reading, restricted to dark points.
     - **Gives:** the pair loss acts exactly in the dark vacuum, against arrivals there.
     - **Risk:** dark points are still relit by vacuum rays within a tick, so alone it does not remove the vacuum's share.
- **Which needs testing first.** Only (1) and (2) change how long a place stays dark. That is the quantity that decides whether
  the root can form: the dark lifetime must exceed the time a source's rays take to pair there (∝ 1/√supply).
- **Plan.** Permute (1), (2), (1+2) on the field and the rays in box 52. Read the far heading slope in b and the dark lifetime,
  and check the vacuum and 1/R² survive. Not run: each changes a rule, so it needs the user's go-ahead.

## 11. The three dark-keeping wordings, permuted (prototypes in my worktree only; nothing adopted)

**What was changed, in `scratchpad/rot-wt`, behind switches** (`RVK` for the rays' kernels, `RV` for the field):
- **1, /c Movement.** A lone ray landing on a point that had no lit way as the tick began goes back along its way: it lands on
  the opposite way of the point it came from. Rays landing two or more at once land as usual. Body points are exempt.
  - Rays: Kernel.ts `_bounce` / `_back` kernels before landing; `came` is cleared every tick.
  - Field: Field.ts `_bounce`. A ray onto r bounces at chance Π(1 − ρ) at its point (dark at the start) × Π over the other ways
    of (1 − arriving).
- **2, /2 Creation.** A wholly dark point lights nothing.
  - Rays: `litn > 0` added to the firing condition.
  - Field: the chance that every line is dark and free, Π_lines L·T, is taken off `made` and off each line's gain.
- **1+2.** Both.

Setup as §7 (vacuum ends, ball r 2, `keeps: 'nothing'`). Scripts: `js/shell.ts`, `js/life.ts`, `js/farv.py`. Data: `data/v/`.

### 11a. The settled vacuum (box 20, ticks 80–140, shell 4)

| | dark (field) | lit (field) | made (field) | dark (rays) | lit (rays) | made (rays) |
|---|---|---|---|---|---|---|
| G | .0158 | .1587 | .940 | .0179 | .1592 | .974 |
| 1 | .0158 | .1587 | .940 | .0192 | .1586 | .960 |
| 2 | .0159 | .1585 | .936 | .0188 | .1598 | .967 |
| 1+2 | .0159 | .1585 | .937 | .0187 | .1587 | .944 |

- The vacuum survives every wording, almost unchanged: lit within 0.4%, dark within 7%.
- On the field, wording 1 changes nothing to four digits. A lone arrival onto a dark point is very rare in the mean (Π(1 − ρ) ×
  Π(1 − arriving) ≈ .016 × .018 ≈ 3e-4).
- On the rays wording 1 is about 4× more frequent: a dark point gets exactly one arrival with chance 24·.16·.84²³ ≈ .07.
  That is still a 0.1% effect per point per tick.

### 11b. The dark lifetime (rays, box 20, ticks 60–260, read at tick ends)

| | dark share | stays dark a tick later | lifetime (ticks) |
|---|---|---|---|
| G | .0067 | .0013 | 1.001 |
| 1 | .0067 | .0143 | 1.014 |
| 2 | .0067 | .0017 | 1.002 |
| 1+2 | .0069 | .0151 | 1.015 |

- Wording 1 makes a dark point 11× likelier to stay dark, but from .13% to 1.4%.
- Wording 2 hardly matters: a dark point is filled by arrivals, not by its own creation.
- The lifetime stays at one tick in every wording. The dark vacuum is still refilled by the vacuum's own arrivals (3.8 a point a
  tick) before a source's rays could pair in it.

### 11c. The far response and its slope in brightness (field, box 52, ticks 150–190, b .03 / .1 / .3)

Heading R²·Δ at b .1 (the flux, i.e. Newton), and slopes (.03→.1 / .1→.3):

| | R 6 | R 8 | R 10 | R 12 | R 15 |
|---|---|---|---|---|---|
| G | −.828, 1.11/1.18 | −.793, 1.11/1.19 | −.726, 1.11/1.19 | −.634, 1.12/1.19 | −.443, 1.12/1.19 |
| 1+2 | −.822, 1.11/1.18 | −.781, 1.11/1.18 | −.709, 1.11/1.19 | −.616, 1.11/1.19 | −.427, 1.11/1.19 |
| 2 | −.836, 1.11/1.18 | −.801, 1.11/1.18 | −.734, 1.11/1.18 | −.642, 1.11/1.19 | −.449, 1.11/1.19 |

- dark and made under 1+2 match G's within 2–12% at every R, with the same slopes: dark 1.11–1.19 from R 8, made 1.12–1.87.
- The 1/R² flux survives, with the same Newton factor to 2–3%.
- No part goes as b^½.

**Rays, 1+2, box 36** (ticks 80–280, b .3 and 1):
- The heading R²·Δ at b 1 is −12.0, −12.7, −12.7, −11.9 at R 3–6. That is the field's G value (−.83 at b .1, rising as
  b^1.1–1.2).
- Heading slope b .3→1: 1.13–1.5 at R 3–10, with an error of ±.2 in the slope.
- dark and inR are noise-bound on the rays.

**Wording 1's risk, the source's supply going as b².**
- Not seen on the field: the slopes equal G's.
- On the rays the heading slope (1.1–1.5) sits above the field's 1.19 at R 6–10, but within about 2σ. It could be a small b²
  part from the source's lone rays bouncing off dark points.
- That runs the wrong way for a root (it raises the slope, not lowers it).

### 11d. Verdict

- **No wording survives as a root.** All three keep the settled vacuum and Newton's 1/R² flux. But none changes the dark lifetime
  beyond a tick, and none moves any far slope toward ½: every slope stays 1.1–1.2, as in G.
- So there is nothing to put through SPARC or the Saturn residual. The algebra table in verdict 4 still applies only to a law
  written in by hand.
- **Why.** The vacuum's own rays reach a dark point about 3.8 times a tick, from every side. Keeping a point dark against a
  lone stray (1), or stopping it lighting itself (2), leaves that refill untouched.
- **What a dark-vacuum root would need instead.** Dark regions whose surroundings stop sending into them. In G's words that is a
  dark point's neighbours withholding along the line toward it: the vacuum's own rays would have to avoid dark places, which
  /c (straight on, always) forbids.
- Any such wording changes Movement for every ray. It is a much larger change than 1–3 and should be the user's call before
  it is tried.

### 11e. Wording 2 alone, box 52, field

- The vacuum: dark .01589, lit .15851, made .9364.
- The heading (11c table): within 1% of G's.
- dark and made: within 1–4% of G's at every R, with the same slopes (dark 1.11–1.20 / 1.19–1.47; made 1.12–1.49 / 1.21–1.94).
- Same verdict as 1+2.

## 12. Does darkness cascade? Holes as moving things (user, "Darkness cascades"; G as written, no rule changes)

### 12a. On paper, from /c, /1 and /2

**One way at a time.**
- /c moves every ray straight on, onto the same way of the next point. Movement is a permutation of each way's line, so the
  absence of a ray on a way (a way-hole) is carried along that line exactly as a ray is: at c, straight on.
- /1 makes way-holes in pairs: two rays meet, and both ways go dark.
- /2 fills them in pairs: a line lights both rays a step on.
- So way-holes are entities, made and lost two at a time, as the user pictures. But 84% of ways are dark in the settled vacuum
  (lit .16). A source changes their number by a small fraction of that level, so the pair balance is linear (§10a with ρ and
  1 − ρ swapped).

**A whole point (dark = all 24 ways empty at once).**
- A wholly dark point is a coincidence of 24 way-holes, arriving from 24 directions.
- A tick later each way-hole has moved on along its own way, to 24 different points, so the coincidence comes apart.
- The ray that refills n along d leaves m = n − d empty on way d. But m is wholly dark only if its other 23 ways are empty too.
  Those are fed by m's own neighbours, independent of n.
- **Expected:** P(m dark next tick | n refilled from m) ≈ the base dark share. Darkness as a point-hole is not handed on; it
  dissolves into 24 way-holes.

### 12b. Measured on the rays (`js/hole.ts`, box 20, vacuum ends, calm shell left out, 300 ticks)

For each wholly dark point n at tick t, and each way d lit at n at t+1, m = n − d is where the lighting ray came from (by /c, and
by /2 alike). Hole chains link a dark n to n itself and to every dark m at t+1.

| reading | base dark | m dark at t+1 (hand-on) | m − d dark | n still dark | any link | chain life, mean (ticks) | lives ≥ 2 ticks | merges a dark point |
|---|---|---|---|---|---|---|---|---|
| tick end, empty | .0068 | .0066 (0.97×) | .0050 | .0009 | 3.1% | 1.03 | 3.1% | .002 |
| creation-pass start, empty | .0185 | .0222 (1.20×) | .0174 | .0090 | 8.7% | 1.09 | 8.6% | .007 |
| tick end, ball b 1 | .0043 | .0050 (1.16×) | .0033 | .0014 | 2.6% | 1.02 | 2.5% | .002 |

- **Darkness is handed on only weakly.** At the tick end it isn't handed on at all (0.97× base). At the creation-pass start, the
  moment the user's picture is about (after the rays have stepped, before creation fills), it is 1.2× base. One step further
  back it is at or below base.
- **Hole chains are not long-lived.** They last 1.03–1.09 ticks on average. Of about 8,700 chains in the empty run, 698 lived 2
  ticks, 51 lived 3, and 2 lived 4.
- **How they move.** Mean square displacement: 0.66 at age 2 and 1.4 at age 3 (steps²). That is less than one step a tick, with
  no straight run along the incoming line: neither c nor a sustained walk.
- **Pairs.** About 92–97% of dark points are new holes (births per dark point .92–.97). Two chains merge at .2–.7% of dark
  points. Holes are neither made nor lost in pairs to any measurable degree.

### 12c. Root check

- The point-hole is not a lasting entity: life ~1 tick, hand-on 1.0–1.2× base, merges under 1%. So no hole excess can build up
  and be lost in pairs.
- The way-holes that are entities, made and lost in pairs, sit on a background of 84%, so their response is linear.
- The hole density round a source has already been measured as the dark share: box 52, field, R 6–15, slope 1.11–1.20 in b
  (§7); rays, box 28, about linear (§2b).
- **No part has slope ½.** On G as written the cascade is real but faint, and it is not the dark-vacuum root.

### 12d. The field

- The field is a product of per-way means, so it carries no two-time, two-point link between dark places. It predicts a hand-on
  of exactly base.
- The rays measure 1.0× (tick end) to 1.2× (creation-pass start). A Dynamics.ts-style measured factor, P(m dark | n refilled from
  m) / base = 1.2, read at the creation-pass start, would carry it.
- Together with the field's 12–14% shortfall in equal-time dark points (§2b), that is the whole correlation the field lacks for
  holes. Neither factor changes any slope.

### 12e. What would make darkness cascade

For the point-hole to be handed back along the line, m's other ways would have to be empty because n was. That needs the 24 ways
of a point to move together, not each straight on. G's /t trade (two lit for two dark, heading kept) is the only rule that couples
a point's ways, and it acts within a point, not along a line. So on G as written a dark place is a coincidence, not a thing.
Turning it into a thing that travels needs a rule coupling neighbouring points' ways along a line. That is a change to Movement or
the trade, which the user has ruled out for now ("Don't touch Movement").

## 13. Searching for travelling darkness: Movement and trade readings where a point's ways move together (prototypes only, nothing adopted)

### 13a. Which readings can exist at all, on paper

The requirements: exact conservation (ray count and summed heading), news at 1 a tick, no new state, local. Under them, a whole
dark point (24 empty ways at once) can last or move only if rays are kept from entering it. Its 24 way-holes otherwise fly apart
along 24 lines (§12a). Each suggested reading:
- **Darkness handed back along the incoming line, by swapping states.** When a lone ray refills dark n from m, n and m exchange
  everything else, so m goes dark. But m's other rays then reach n in the same tick as their own step: two steps a tick. That
  breaks news at 1 a tick, so it is excluded without a run.
- **Darkness handed back by turning the ray around** (it does not enter). This is §11's wording 1. Dark points stay dark 1.4%
  instead of 0.13%; lifetime 1.015 ticks.
- **A point's opposite ways (d, −d) stepping together.** A d/−d pair moving as a block to one side keeps the summed heading (0)
  and the count. But one of the two rays then travels against its own way, which breaks /c's "straight on" for single rays and
  makes headings meaningless. Excluded.
- **Movement keeping a line's state across a point.** This needs a line to remember it was dark: new state. Excluded.
- **The trade moving rays off ways that lead into darkness ("VT").** /t already trades two lit ways for two dark ones with the
  same sum at a point, heading kept exactly. Read with a preference, a point trades away a lit way that would step onto a wholly
  dark point, onto ways that don't, wherever such a trade exists.
  - It conserves count and heading exactly, keeps news at 1 a tick, needs no new state, and reads only one step on.
  - **It is the one reading that survives on paper.**
  - Prototype: `js/hole.ts` and `js/shell.ts`, switch `VT=1`, applied after /t each tick. On the rays only: the field would need
    a two-point correlation (where the dark points are), which its mean does not carry.

### 13b. Chain statistics (rays, box 20, read at the creation-pass start, 200 ticks)

| reading | base dark | stays dark a tick | hand-on to m | any link | chain life, mean | longest chain | mean square displacement, ages 2/3/4 | merges a dark point |
|---|---|---|---|---|---|---|---|---|
| G | .0185 | .009 | .022 | 8.7% | 1.09 | 4 | 0.66 / 1.36 / 3.5 | .007 |
| §11 wording 2 | .0182 | .010 | .022 | 8.8% | 1.09 | 4 | 0.64 / 1.19 / .67 | .006 |
| §11 wording 1+2 | .0191 | .028 | .022 | 10.6% | 1.11 | 4 | 0.54 / 0.97 / 2.6 | .009 |
| **VT** | .0241 | **.295** | .021 | 31.9% | **1.45** | 9 | **0.05 / 0.11 / 0.19** | .008 |
| VT + wording 2 | .0237 | .286 | .027 | 31.5% | 1.44 | 7 | 0.06 / 0.13 / 0.24 | .010 |

About 535 trades a tick are redirected in box 20 (8,000 points).

- **VT does make darkness last.** A dark point stays dark 29% of the time, against 0.9%. Chains live 1.45 ticks on average, with
  a tail to 7–9 ticks. The vacuum's dark share rises 30%.
- **But the darkness does not travel.** Its displacement stays under half a step over 6 ticks. These are voids sitting in place
  while the rays go round them, not holes moving through.
- **And it does not pair.** Merges stay at 0.8–1% of dark points, and 69% of dark points are still new. Voids end singly when a
  ray gets in (the trade can't always find a pair of free ways), not two at a time.
- So VT has persistence, but neither of the two things the root needs: travelling and loss in pairs.

### 13c. Far response under VT (rays, box 28, ticks 60–660, b 0 / .3 / 1)

Box 52 on the rays with the VT pass is too slow for this round. Box 28 is a screen only: its ends bend the profiles from R 5–6
(§7). VT can't be put on the field without a new correlation.

**Empty vacuum:**

| | dark | lit | made |
|---|---|---|---|
| VT | .0250 | .1580 | .997 |
| G | .0183 | .1587 | .962 |

The vacuum survives: lit within 0.5%, made +4%, dark +37%.

**The source's change:**

| R | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|
| heading R²·Δ, b 1 | −12.0 | −12.2 | −11.2 | −9.8 | −7.9 | −5.7 | −3.1 |
| heading slope .3→1 | 1.15 | 1.25 | 1.35 | 1.43 | 1.40 | 1.36 | 1.23 |
| dark Δ ×1e-3, b 1 (G) | −12.0 (−8.7) | −5.9 (−3.2) | −3.3 (−2.3) | −2.1 (−1.8) | −2.1 (−1.8) | −0.9 (−1.1) | −0.9 (−0.6) |
| dark slope .3→1 | 3.1 | 1.6 | 1.2 | 1.5 | 1.6 | 1.2 | 1.0 (±~.3) |
| lit slope .3→1 | 0.8 | 1.1 | 1.0 | 1.3 | 1.35 | 1.3 | 1.1 |

- **Newton's flux survives.** R²·Δ is −12.0 to −12.2 at R 3–4 (G: −12.0 to −12.7 at R 3–6, box 36), then it bends with the box's
  ends as G's does.
- **Exact conservation and news at 1 a tick hold by construction:** a trade keeps count and heading, and rays still step once.
- **The source clears dark voids near it more strongly than G does**: −5.9e-3 against −3.2e-3 at R 4.
- **No slope is ½.** The single value under 1 (dark at R 9, 0.96, and lit at R 3, 0.8) is within the noise of ±0.3 and of the
  rest's 1.1–1.5.

### 13d. Verdict

- **No travelling dark thing comes out of any reading that keeps conservation, news at 1, and no new state.**
- The one reading that survives on paper, the dark-avoiding trade (VT), makes voids that last (29% stay a tick, chains to 9
  ticks). But they stand still (under half a step in 6 ticks) and end singly, not in pairs.
- Its far response stays linear-to-superlinear in b, with Newton's flux intact.
- So there is nothing to put through SPARC or the Saturn check.

**Why travelling fails.** A dark point's darkness can move only if its neighbour on one side empties completely as it fills.
- Under straight steps that means all 24 of the neighbour's ways emptying in the same tick. Each is fed from a different
  direction.
- The only ways to correlate them are a trade (within one point: VT makes it stay, not move) or a jump (breaks news at 1).

**What is left, to propose only:** a hole that moves at c needs a ray to move its whole point's state one step against its own
way, which is the swap reading. That is excluded unless news at 1 a tick is read per ray (each ray still moves one step, but the
point's other rays are carried with the hole). Whether that counts as news faster than 1 is the user's call. It is the only
candidate left for a travelling dark thing. It would also need a Field form for the hole current, which the field's mean does not
have.
