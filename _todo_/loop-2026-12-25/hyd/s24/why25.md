## 25. The pair closure: a link pair cannot close; the nucleus's variable is the whole even sub-cycle

Scratch rays (hyd-wt), 24 seeds on the 24-cell (S3_24, 9³ box, electrons t24 and t40) and 8 seeds on the 600-cell (13³ box, electrons t24, t60, t100). Both landings: darkc (the researcher's survivor, loop2 Round 3 C2) and merge (main's). The field's darkc form in the scratch worktree is identical to the one in res-wt-round3.diff (I compared the kernel text line for line).

### 25.1 What a link's next state reads

The closure I was asked for (Matsuda 1992) would keep each closed link's two-end joint and update it from the rules read for the pair. Before building it, I checked on the rays what a link's next state actually depends on.

- **A link's two ends at t+1 come from two other links, not from itself.**
  - From the rules: a bounced ray goes `behind.steps`, back along its own circle, onto the next link but one. A ray that is not bounced is steered, and it always turns (|B| ≈ 3.7 × 256, so the turn chance is 1). The turn never keeps the ray's own way (`e2 != d`), so it mostly leaves the circle.
  - So the new end at one side of link A is the bounced ray of the link two steps along the circle on that side, and the same on the other side.
- **Measured** (rays, py/trip25.py): a link is whole (both ends +) at t+1 with probability 0.99–1.00 when both its even neighbours (circle distance 2) were whole at t. With one whole neighbour it is 0.13–0.44, with none 0.01–0.09. This holds for both landings and both nuclei.
- **Same-tick wholeness along a circle** (py/circ25.py, 24-cell, darkc): K_d = P(both whole)/independence.

| t | d 1 | d 2 | d 3 | d 4 | lag-1, d 0 | lag-1, d 2 |
|---|---|---|---|---|---|---|
| 30 | 1.00 | 1.30 | 1.00 | 1.30 | 1.31 | 1.32 |
| 44 | 0.94 | 1.53 | 0.97 | 1.53 | 1.56 | 1.64 |
| 56 | 0.80 | 2.03 | 0.88 | 2.03 | 2.00 | 2.07 |

  Links at even distance are strongly correlated; at odd distance they are independent or slightly anti-correlated. That is the "whole circles lit together" from §23–24. The circles are the great hexagons on the 24-cell and the great decagons on the 600-cell. They are not whole, though: only every other link of a circle is correlated.

### 25.2 Why the link pair cannot close

A link's update reads the joint of its two even neighbours. A link-pair closure takes those as independent, because it keeps no correlation between different links. Feeding the rays' own state at t, one tick ahead, the two give (whole links, 24-cell, darkc):

| t | rays at t+1 | from the neighbours' joint | neighbours taken independent (the link-pair closure) |
|---|---|---|---|
| 30 | 65.7 | 65.7 | 54.7 |
| 38 | 60.2 | 60.2 | 49.0 |
| 50 | 37.5 | 37.5 | 27.3 |
| 56 | 34.7 | 34.7 | 25.8 |

- The link-pair closure loses 15–30% of the whole links every tick, which is the collapse of §23–24.
- With the cut: 64.7 / 53.1 (t30) and 26.6 / 15.8 (t56).
- On the 600-cell the per-tick error is smaller while most links are whole (690.8 / 689.4 at t30, 678.5 / 670.7 at t38), but it compounds over the 80 ticks between electrons.
- Merge (24-cell): 74.7 / 64.1 (t30), 57.5 / 49.0 (t56).

The link pair is therefore not a closed variable under these rules. Any closure at the link level, measured or derived, must either be given the even-neighbour correlation or lose it. §24's measured φ was standing in for exactly that.

### 25.3 The variable that closes: the whole even sub-cycle

Following every other link round a great circle gives closed sub-cycles:
- 24-cell: 32 sub-cycles of 3 links (6 ways), two per hexagon, together covering all 96 links;
- 600-cell: 144 sub-cycles of 5 links (10 ways), two per decagon, covering all 720.

A sub-cycle is whole when every one of its links is whole. Then all its rays bounce together and land back on its own ways: under /M.1 and /c it maps onto itself, read for its 6 (or 10) ways at once.

| | t | whole sub-cycles | P(stays whole, a tick) | P(becomes whole) | share of whole links in whole sub-cycles |
|---|---|---|---|---|---|
| 24-cell darkc | 32 / 40 / 48 / 56 | 20.7 / 19.1 / 11.6 / 9.9 of 32 | 0.976–0.987 | 0–0.4% | 0.83–0.96 |
| 24-cell merge | 32 / 40 / 48 / 56 | 24.3 / 23.9 / 18.5 / 18.1 | 0.991–0.998 | 0–1.3% | 0.88–0.98 |
| 24-cell darkc, cut | 36 / 44 / 56 | 19.1 / 12.2 / 7.8 | 0.93–0.99 | 0 | 0.81–0.97 |
| 600-cell darkc, cut | 20 / 36 / 52 / 76 / 100 / 108 | 144 / 131.5 / 131.6 / 111.6 / 111.6 / 86.4 of 144 | 0.986–1.000 | 0–12% (just after an electron) | 0.87–0.98 |

**The ladder is a count of whole sub-cycles.**
- Each electron breaks some of them: on the 600-cell, 144 → 131 → 112 → 86.
- Between electrons the whole ones stay whole (0.995–1.000 a tick on the 600-cell, 0.98–0.998 on the 24-cell).
- New ones hardly form, except in the few ticks after an electron, where hand-back refills a broken sub-cycle (600-cell: 5–12%).
- 85–98% of the nucleus's closed-way + sits in whole sub-cycles.

### 25.4 What the closure would be (not built)

The closure keeps, per sub-cycle c, the chance T_c that c is whole, with its rays held on its ways. The free rays stay on the ordinary field, which is exact for independent ways (§24.1). The rules read for the sub-cycle's ways at once:
- **Holding.** A whole c maps onto itself under /M.1 and /c: all its links meet alike, bounce, and go `behind.steps` onto its own next links.
- **Breaking.** It breaks when a ray from outside reaches one of its ways:
  - an opposite ray landing or facing at /c and /M.1, or a fold that cuts one of its links;
  - with darkc, also an alike arrival that the landing moves onto another way of the point.
  - Then all of its rays become free mass.
  - The chance comes from the free field's arrivals on its ways: 1 − Π over its ways (1 − p_break). The free arrivals are independent of the sub-cycle, which is what the field gets right.
- **Forming.** It forms when the free rays happen to make every one of its links whole in one tick: the product over its ways of the free field's chances, mostly from hand-back filling dark closed ways.
- **Coupling.** The free field sees T_c on c's ways for its own meetings, steering B and landings, but does not move it.

Nothing is measured: every chance comes from the rule text applied to the sub-cycle's ways and the free field's state.

It is a two-population field, and its coupling touches /M.1, /c (steering, landing, merge), /M.2 (hand-back) and the cut. I stopped here as you asked: it is now clear that the link-pair closure cannot close, and the variable that does is known and measured. Building it is the next step. Its cost is small: 32 or 144 numbers, plus one product over 6 or 10 ways each per pass.

### 25.5 The `root(…)` flaw (separate small bug)

- **What it is.** It is not an unknown word. `root` is a Ray word, the whole part of a square root (languages/JavaScript.ts:9–10, `function root(x)`), used by the world's whole-number kernels (Kernel.ts 343, 824, 836, …).
  - The field runs those kernels too (its `begin` and `carry` passes), so Field.ts:514 defines `root(x)` as `Math.floor(Math.sqrt(x))` for them.
  - A field kernel that writes `root` on reals in [0, 1) silently gets 0. That is what made §24's first φ runs identical to the baseline.
- **Fix** (hyd-main, rootfix25.diff, 3 lines in Field.ts before the kernels are read): every field kernel text is checked for `root(`, and one that has it is refused with "`root` is the whole part of a square root, for whole numbers; on the field's reals write `sqrt`". The world's own whole-number kernels are not checked, since they rightly use it.
- **Checked:**
  - G, XOR and XOR+XOR fields build and run as before (none of the field's own kernels uses `root`);
  - a copy of Field.ts with `root` put back into the pair kernel is refused with that message.
- The general hazard is that a real kernel can call a whole-number word. A typed check in the reader (`root`, `quotient`, `rnd` on reals) would catch the whole class. I only guarded `root`.

### 25.6 Files
- hyd: js/rsnap.mjs (`lnext`: each link's neighbour links round its circle), py/circ25.py, py/trip25.py, py/cyc25.py, js/rootchk.mts, js/rootchk2.mts, rootfix25.diff.
- Data: rsnap_C25darkc.json, rsnap_C25merge.json, rsnap_C25cut.json, rsnap_C25big.json, s24/C25*.log.
