## 24. The pair correlation across the nucleus's links, carried in the field

Scratch worktree (hyd-wt) unless marked main. Gate setup as in §23: the 24-cell (S3_24) nucleus in a 9³ box, electrons at t24 and t40, and the 600-cell in a 13³ box, electrons at t24, t60 and t100. Rays: 24 seeds per run (§23 used 6). Cut: CUT=one on the rays, and the per-link coin with chance p_r + p_o on the field (snap.mjs EVENTS=1 without PHALF).

### 24.1 What the field gets wrong: the pairs, not the rules

- **From one sharp ray state the field follows the rays.** I ran the rays to t30, gave that state to the field, and ran both on for 4 ticks (24 ray seeds). They agree to 0.5 rays per pass (J+ 140 → 124.7 → 140.9 → … → 132.2 on the field against 132.3 on the rays). So no rule is misread.
- **From the rays' mean at t30 it does not.** I gave the field the 16-seed mean. In the first /c it loses 26 closed-way + against the rays' 12.4. After 4 ticks it holds 57 against the rays' 128.
- **The rays from independent samples of that mean do what the field does.** I drew each way on its own coin from the mean and ran the rays. They lose 27 in /c (122.9 against the field's 124.2). So the field is exact for independent ways. What it misses is a correlation in the rays' states.
- **That correlation is between points.** Shuffling whole points across seeds keeps each point's own configuration but breaks the links between points. It gives 123.7, the same as the field. Within a point, the pair correlations of lit ways are 1.00 ± 0.03.
- **It sits on the links: a link's two ends are lit together.** Measured per link against that link's own independence, then pooled (py/kpmeas.py):

| t | P(++) rays | P(++) independent | K |
|---|---|---|---|
| 28 | 78.5 | 78.2 | 1.00 |
| 30 | 67.5 | 58.7 | 1.15 |
| 34 | 63.5 | 51.9 | 1.22 |
| 40 | 60.0 | 46.0 | 1.30 |
| 44 | 49.0 | 37.8 | 1.30 |

- **Split by charge it is almost complete.** A charged + (charge +1) almost never faces a dark way: 1.5 links on the rays at t38, against 31.5 if the ends were independent. The links that hand-back fills with neutral + (charge 0) pair with dark ones instead. As correlation coefficients (φ, the Pearson coefficient of the two ends' indicators), t32–60: φ(+1, +1) = 0.86–0.95, φ(0, 0) = 0.13–0.25, φ(0, +1) = −0.21 to −0.29.
- **What it does.** Alike rays facing each other bounce at /M.1, and a bounced ray goes back along its own link, so it stays in the nucleus. A + facing a dark way is steered at /c, and most steered rays leave by a lattice way. Because the field takes the two ends as independent, it has too few bounces (121 against 136 from the t30 mean) and too many rays leaving. That is the whole gap. Merges are not part of it: 5.6 extra alike arrivals a tick on the rays against 7.0 on the field (counted with a scratch counter in Kernel.ts, `x_cnt`).
- §23's "pooled 20–25% above independence" was this same correlation, measured across links. My first per-point pass (opposite ways at one point, 1.00) measured the wrong pairs.

### 24.2 Carried in the field (Field.ts, the meet table)

The meet kernel's joint of a ray r and the ray facing it is a product, x_i·y_j. With the measured coefficient given per charge pair (a, b ∈ {−1, 0, +1} for + rays), the joint becomes the product plus the covariance cov_ab = φ_ab · √(A_a(1 − A_a) B_b(1 − B_b)). A_a and B_b are the summed + of charge a on r and of charge b on the far end, and each species takes its share of the covariance.

The marginals are kept:
- what a row gains is taken from its +-with-dark term;
- what a column gains is taken from its dark-with-+ term;
- dark with dark gets the total back.

One factor, `lam`, scales the whole correction back where a term would fall below nought. With nothing given (φ = 0) the table is the product to the bit.

φ is measured on the rays for each tick and given to the field at the next tick's /M.1 (snap.mjs PAIRK=phi PAIRKF). This is what Dynamics.ts does: the field is given the rays' measured correlation. It is a measured input, not derived and not fitted: nothing was tuned to the gate. It is only given on the nucleus's closed ways.

- **From the rays' t30 mean, with φ:** bounces 136.7 against the rays' 136.0. J+ after one tick 142.3 against 142.1, and after 4 ticks 127.1 against 134.5.
- A single pooled ratio K (P(++)/P+P+, not split by charge) closed only 2/3 of the first tick, because of the clamp: a highly lit link cannot take a pooled K. The coefficient form scales with each link.
- **A bug on the way:** I first wrote `root(…)` in the field kernel, where the field's language has `sqrt`. The field read it as nothing at all: no error, and no effect (the runs came out bit-identical to the baseline). That silent acceptance of an unknown word is worth a look in the reader.

### 24.3 The gate

**24-cell** (closed-way + on the nucleus; field XSOLD, scratch landing LAND=dark against the rays' darkc, as in §23):

| t | 24 | 28 | 30 | 32 | 34 | 36 | 38 | 40 | 42 | 45 | 50 | 55 | 60 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| rays, no cut | 192 | 172.9 | 147.4 | 139.6 | 137.6 | 133.8 | 131.3 | 129.7 | 127.4 | 109.4 | 93.4 | 86.2 | 86.9 |
| field, no cut, before | 192 | 177.3 | 151.4 | 103.0 | 57.3 | 38.6 | 39.8 | 46.5 | 52.2 | 54.7 | 60.8 | 64.0 | 65.8 |
| field, no cut, φ | 192 | 177.3 | 156.0 | 145.1 | 138.2 | 132.3 | 127.7 | 123.5 | 119.4 | 102.0 | 85.0 | 79.4 | 78.2 |
| rays, cut | 192 | 172.3 | 145.9 | 137.3 | 134.1 | 128.5 | 126.0 | 123.7 | 121.7 | 99.0 | 76.6 | 68.8 | 64.9 |
| field, cut p_r + p_o, before | 192 | 177.3 | 151.4 | 101.6 | 55.5 | 35.4 | 34.2 | 35.0 | 32.2 | 24.9 | 23.7 | 21.5 | 17.7 |
| field, cut p_r + p_o, φ | 192 | 177.3 | 156.9 | 143.2 | 134.5 | 130.0 | 124.3 | 112.9 | 107.9 | 87.1 | 71.6 | 64.0 | 51.1 |

- With φ the field follows the rays' ladder: a step at each electron and a hold between.
- Without the cut it stays within 10% to t60.
- With the cut it is within 9% to t50 and 21% under at t60. The field's cut runs ahead of the rays' after the second electron.

**600-cell** (24 ray seeds; φ measured on these rays):

| t | 24 | 40 | 50 | 60 | 62 | 66 | 70 | 80 | 90 | 100 | 102 | 106 | 110 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| rays, cut | 1440 | 1370.8 | 1359.3 | 1357.9 | 1355.5 | 1300.6 | 1272.4 | 1246.5 | 1236.5 | 1236.8 | 1227.2 | 1144.3 | 1098.0 |
| field, cut, φ | 1440 | 1389.4 | 1361.5 | 1348.9 | 1341.4 | 1317.5 | 1319.0 | 1319.5 | 1318.1 | 1316.9 | 1314.2 | 1303.9 | 1309.5 |
| rays, no cut | 1440 | 1394.6 | 1391.4 | 1390.1 | 1387.3 | 1353.1 | 1336.0 | 1325.0 | 1325.6 | 1326.6 | 1320.1 | 1261.3 | 1236.4 |
| field, no cut, φ | 1440 | 1381.4 | 1387.2 | 1395.4 | 1394.2 | 1378.5 | 1381.9 | 1373.7 | 1367.0 | 1367.6 | 1365.7 | 1356.6 | 1365.0 |

- Before φ the field fell through the rungs: §23's union-cut gate went 1222 (t60) → 452 (t80) → 372 (t110).
- With φ it holds at each rung, as the rays do, and the first step matches.
- **It does not follow the later steps.** At the second electron the field drops 30 where the rays drop 86. At the third it drops 8 where the rays drop 139 (to t110). With φ the field holds too well.
- The first electron's step and the holds are right. The size of the later steps is not.

### 24.4 The candidate (main)

hyd-main = main20 + noisyfix21 + the sweep memo + `pairs`, uncommitted. `pairs` is a Field option: `new Field(world, sent, { pairs: true })` adds the lists pair_mm … pair_pp, which the caller fills. Off by default, so every theory, G and EM included, runs the field as before.

- **Tests:** two new ones in test/field.test.ts, both pass.
  - "given no pairs …, to the bit": the field with `pairs` and nothing given equals the field without it, every species, 12 ticks, on the ring.
  - "links lit whole bounce whole": on the ring, the rays with each closed link lit at both ends or neither on one coin bounce every lit ray. The field given φ = 1 bounces all of them, and the field taken as independent bounces half.
- **The gate on the candidate itself** (main: merge landing, exact steering at own rows; rays and φ measured on main, 24 seeds):

| t | 24 | 28 | 30 | 32 | 34 | 36 | 38 | 40 | 42 | 45 | 50 | 55 | 60 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| rays, no cut | 192 | 179.0 | 162.4 | 157.7 | 157.6 | 158.3 | 157.2 | 156.4 | 154.2 | 133.4 | 123.0 | 123.0 | 122.3 |
| field, no cut, before | 192 | 180.8 | 161.6 | 122.3 | 79.8 | 56.7 | 48.6 | 46.8 | 50.2 | 54.9 | 61.5 | 65.1 | 66.9 |
| field, no cut, φ | 192 | 180.7 | 165.5 | 156.6 | 150.9 | 146.4 | 140.3 | 134.5 | 128.4 | 108.9 | 95.2 | 90.8 | 88.9 |
| rays, cut | 192 | 178.8 | 161.9 | 156.8 | 156.0 | 155.1 | 153.8 | 153.0 | 150.5 | 128.8 | 117.3 | 114.4 | 114.3 |
| field, cut p_r + p_o, before | 192 | 180.8 | 161.6 | 120.6 | 78.7 | 55.1 | 44.3 | 39.2 | 37.6 | 35.0 | 34.7 | 31.5 | 26.9 |
| field, cut p_r + p_o, φ | 192 | 180.7 | 165.8 | 153.5 | 146.2 | 142.2 | 135.9 | 126.7 | 120.8 | 98.3 | 84.0 | 76.1 | 68.8 |

  With main's merge landing the rays hold flat between electrons (157 over t32–40). The field with φ has both steps, but it leaks between them, 3 a tick, and ends 27% (no cut) and 40% (cut) under at t60. Before φ it was 45% and 76% under. So the candidate is better, but it does not follow the ladder.
- G and EM: with `pairs` off, the field's kernel text is unchanged character for character (pairT returns the product and the prelude is empty), so the em.* theorems and G are unchanged by construction. The "to the bit" test checks it on XOR+XOR. I did not rerun em21.mts.
- **Editor tests** (`node --test test/*.test.ts` in hyd-main): 167 pass, against 165 in §21, the two new ones being the difference. The 16 that fail are the same names as in §21's run (drawings, presets, server and session tests, which also fail on pristine main).

### 24.5 What is still missing

1. **φ is measured, not derived.** The field now needs the rays' coefficient tick by tick. A closure needs a rule for φ: a link lit whole stays whole, because both its rays bounce back along it together. That looks like a two-state (link lit / link dark) process, which a pair (Bethe / Kikuchi) closure would carry (Matsuda et al. 1992; Kardar 2007, ch. 4).
2. **The 600-cell's later steps.** With φ the field under-steps at the second and third electrons. The likely gaps:
   - φ is given only between + rays, but the electrons' − rays arriving on a lit link are correlated too;
   - the cut on the field still takes the two ends' strikes as independent (the rays: never both, §23).
3. **The holds leak on the candidate's merge landing.** On main I gave the field the rays' t33 mean, with φ, and ran both on. The bounces start right but decay: 148.7 → 144.8 → 141.6 over three ticks, while the rays stay at 150. Hand-back refills a little less, +4.7 a tick against +6.6. So J+ falls about 3 a tick, as in the gate. A pooled φ cannot keep links whole once the field's two ends drift apart, because whole links are not a state the field has. This is item 1 again: the field needs the link (both ends) as its variable, not a coefficient on two independent ends.
4. **The landing.** The scratch dark landing (LAND=dark / darkc) follows the rays better than main's merge, but it is not in main20.

**Verdict.** With the measured pair correlation, the field follows the rays' ladder on the 24-cell in the scratch landing (within 10% without the cut, 21% with it, to t60). On the 600-cell it holds the rungs and gets the first step, but under-steps the second and third electrons. On the candidate (main's merge landing) it gets each step but leaks between them, ending 27–40% under at t60. So it does not pass the gate as asked. The candidate is written, `pairs` off by default and nothing changes in G or EM. What is missing is a pair closure: a link variable that the rules update, in place of a measured φ.

### 24.6 Files
- hyd: js/snap.mjs (SHARP, MEANH, INDEP=point|nuc|1, PAIRK=phi, PAIRKF, M1PROBE, CPROBE, TAPPROBE), js/rsnap.mjs (PAIRLOG's pairlog2 by species, PTLOG, TURNLOG, opplog), js/common.mjs (APP), py/kpmeas.py (K and φ by charge pair), py/gate24.py, patch24pairs.py.
- Data: ph_*.json / kp_*.json (measured series: off, one, big_off, big_one, M_off, M_one), rsnap_R24sp60*.json, rsnap_R24big*.json, rsnap_M24sp60*.json, snap_*.json, s24/*.log, mh*.txt (handoff runs).
- Scratch engine: hyd-wt Field.ts with the PAIR block (kp and φ forms, a DUMPK print) and Kernel.ts with the `x_cnt` / `x_put` counters (backups nf/*.pre24.ts).
- Candidate: hyd-main (main20 + noisyfix21 + memo + `pairs`), main24.diff (whole) and pairs24.diff (Field.ts, this section only).
