# The nucleus: how it should work, what the literature offers, and what was tested

Hydrogen and nucleus work, 2026-12-25/26. This report collects why.md sections 9–21, adds a literature sweep, gives a list of my own ideas, and reports the tests run for section 22. Field level is Field.ts (probabilities per way); rays level is World/Kernel.ts (whole rays, coins). Unless said, the rules are G^XOR+XOR as written (with hand-back set A from section 19), and /t is off on edited spaces (the user: "No trade there").

## 1. How a nucleus works in the rules, as measured

### 1.1 What it is
- A **nucleus is a small closed space**: 120 lattice points at the middle of the box lose their lattice ways among themselves and are joined as the 600-cell (a 3-sphere, S³). Straight-on follows the 600-cell's great circles, which are closed decagons. The points keep their lattice ways to the outside (§9–10).
- It has **no source and no source rule**. It is lit + once, and from then on only the rules act.
- **Put in:** the space (S³, its size, and how it is glued), and the one lighting. Everything after that is the rules.

### 1.2 What holds it
- **Only the closed space holds it** (§11.1, §14.3). A + ray on a great circle goes round for ever unless something removes it. Bounce (alike rays meeting) keeps alike rays on their circles.
- **The stability is neutral, not restoring.** Whatever is left after about 20 ticks stays: 1440, 462, 216, 98 and 37 all hold (§14.3). There is no preferred charge the nucleus returns to.
- Not the vacuum's pressure (the vacuum has no net sign), and not charge steering (it is a leak: 37 held with charge 1, 231 with charge 0).

### 1.3 What moves it down
- **An electron** (a − shell lit at r = 2.7) takes + off the nucleus where its rays meet the nucleus's rays (/M.1 fold).
- **The cut** (§12–13): a link of the nucleus space whose ways fold in a tick is parted (CUT=one: "one fold cuts", the user's choice). This is what makes the steps discrete: each electron cuts some links, and the nucleus settles one level lower and stays there.
- Without the cut the nucleus either vanishes or flickers; with a hand-set threshold it also gave levels, but that threshold was a free number, so the survivor is "one fold cuts" (§13.2).

### 1.4 What moves it up
- **Hand-back** (§16, §19.2; the user: "Yes, try it in the rules"). Where a point makes rays (/M.2 creation) and it has joined ways, it puts + on its dark joined ways and as many − on its dark lattice ways. Written in Ray as set A, with the new words `r.joined`, `list.drawn(k)` and `a.min(b)` (the user's spellings).
- Hand-back refills a closed space **only up to its own level** (about 530–640 for the 600-cell): an empty closed space fills itself to that level, and a nucleus below it climbs back to it (§18.4).
- **Above that level nothing refills.** Room back (giving cut links back) does not lift it higher.
- **What does lift it past its level** (§19.1): + put on the nucleus's own ways, with the room to hold it. From below it lifts to 1279–1290 and holds 1177–1213 at t600; from above it lifts to 1440 and holds there. + put on the lattice ways lifts less and holds less (992–1021, then 760–810). Nothing sent from outside (+, −, light, at any time or strength) changes it by more than 1–3%.
- Hand-back's rays carry charge 0. Every charged variant collapses the nucleus within one or two electrons (§19.3), so charge 0 is the single survivor.

### 1.5 The ladder
- **Rays (CUT=one, hand-back own ways, EK 3 electrons at t24, 60, 100, 140, 180):** 1440 → 1380 → 1271 → 1054 → 710 → about 630. Each electron steps it down a rung and the rung holds. Without the cut: about 1400 → about 890.
- **Two kinds of rung:** above hand-back's level (about 630) a rung holds because nothing refills past it. At hand-back's level the nucleus is refilled from below. So the ladder has a floor (hand-back's level) and a ceiling (full, 1440), and every rung between holds.
- The two-mouth test (§4, T1): an electron at one mouth lowers both mouths alike, so the rungs belong to the whole closed space, not to where the electron hit.

### 1.6 Rays against the field
- **The field does not yet reproduce the rays' ladder** (§15–18). With the old expected-B kernel: no cut, it holds to t110 and then falls to about 640; with the cut it stays flat at about 1333.
- Where they part (§18.1, per pass): in /c the field loses 4–8 more closed-way + per tick than the rays. The pairing state and the neighbour correlation were measured and are inert (K = 1.00–1.10).
- **Section 21 found three faults in the noisy steering kernel** (the one main uses on plain spaces), and fixed them (see why.md §21). From whole rays, on the joined test space, its error against the rays' 24-seed mean went from 2390 to 56, which is at least as good as the old kernel (59). Plain fine-way spaces stay at about 2100–2200 on both kernels, from a different, shared cause (§21).
- **The ladder gate on the fixed kernel (why.md §21.4) is not passed.**
  - With the cut the field now steps (1440 → 1325 → about 480 → 352), but its second step is far too deep, and it sinks below hand-back's floor. The rays hold at about 630.
  - Without the cut it holds to t90 and falls to 635. The rays end at about 890.
  - A lift on the closed ways is held on the field (1315, flat), but lower than on the rays (1440).

### 1.7 What is derived, and what is put in

| | status |
|---|---|
| that a closed space holds whatever is on it | derived (rules + space) |
| discrete rungs, each holding | derived, given the cut |
| the cut ("one fold cuts") | a reading of the rules, the user's pick; not in the .ray |
| hand-back | in the rules (set A), the user's pick |
| hand-back's level (530–640) | derived from hand-back and the space |
| the space (S³, 120 points, its gluing) | put in |
| charge 0 on hand-back's rays | permuted; single survivor |
| the factor 2 per state (spin) | put in (the user: "Keep 2 as input") |
| the shell-filling order | from the twin 3-sphere's shape plus one pole sign; the rays don't reproduce it (elements agent) |

## 2. The literature, scoured for ideas not yet tried

Ideas already used in why.md (§14.3 and the references) are not repeated: Earnshaw, Poincaré stresses, the liquid drop, Bohr–Wheeler fissility, the shell model's magic numbers, Skyrmions, Q-balls (as a holding picture), Penning/Paul traps, the Bennett pinch, Wheeler's geons, Fock's S³, Couder walkers (as a memory picture), Bjerknes (as a phase picture), SED (as a balance picture), fibre bundles, Wolfram/Quantum Graphity (as dynamic graphs).

Priority: **A** = test now, cheap and decisive; **B** = testable with moderate work; **C** = a picture, no clean test here.

### 2.1 Nuclear and atomic structure
1. **Spin–orbit coupling in the shell model** (Mayer 1949, Phys. Rev. 75, 1969; Haxel, Jensen & Suess 1949, Phys. Rev. 75, 1766). A strong l·s term splits each l into j = l ± ½, and that moves the magic numbers from the oscillator's 2, 8, 20, 40, 70 to the real 2, 8, 20, 28, 50, 82, 126.
   - **Analogue:** a ray's charge sign against the circulation sense of its great circle. Steering (c = q d × B) already couples charge to direction. A split by "charge along or against the circle's sense" would be a j = l ± ½ analogue.
   - **Testable:** yes. Light the nucleus with + rays circulating one way on the Hopf fibres and compare the electron steps for charge +1 against −1. **Priority B.** (Spin itself is now an input; this tests only whether the rules split levels by charge-against-circulation.)
2. **The interacting boson model** (Arima & Iachello 1975, Phys. Rev. Lett. 35, 1069; Ann. Phys. 99, 253, 1976). Low-lying collective nuclear states come from pairs of nucleons treated as bosons (s and d), with dynamical symmetries U(5), SU(3) and O(6).
   - **Analogue:** a pair is a + on a joined way together with its hand-back − on a lattice way. Hand-back already makes pairs.
   - **Testable:** partly. Count the nucleus's states as numbers of hand-back pairs; check whether the rungs are spaced like a U(5) vibrator (equal steps) or an O(6) γ-soft band. **Priority B.**
3. **Alpha-cluster models** (Wheeler 1937, Phys. Rev. 52, 1083; Hafstad & Teller 1938, Phys. Rev. 54, 681; review Freer et al. 2018, Rev. Mod. Phys. 90, 035004). Light nuclei behave as arrangements of α particles (⁸Be as 2α, ¹²C as 3α, the Hoyle state).
   - **Analogue:** a nucleus made of several small closed spaces (24-cells), each holding its own +, glued by a few links.
   - **Testable:** yes. Glue two or three 24-cells by k links; check whether the cluster holds better or worse than one 600-cell of the same size. **Priority B.**
4. **The Madelung (n + l) rule from a potential** (Demkov & Ostrovsky 1972, Sov. Phys. JETP 35, 66; Klechkowski 1962). The filling order n + l, then n, follows exactly from a potential, the Maxwell fish-eye in its conformal form, whose spectrum is degenerate in n + l.
   - **Analogue:** the elements agent's "space shape" route. The fish-eye is S³ seen through a stereographic map, so a twin 3-sphere with a stereographic density on the lattice side is the analogue.
   - **Testable:** shape level yes (spectrum); rays level hard. **Priority A for the elements agent** (it is a published derivation of the very order the twin S³ needed a pole sign for).

### 2.2 Solitons and topological matter
5. **The Skyrme model's rational maps** (Houghton, Manton & Sutcliffe 1998, Nucl. Phys. B 510, 507). Skyrmions of baryon number B are well approximated by rational maps of degree B from S² to S². Their shapes are platonic (B = 3 tetrahedron, B = 4 cube, B = 7 dodecahedron).
   - **Analogue:** the 600-cell's symmetry (the binary icosahedral group, 2I) is the same group as the B = 7 Skyrmion's. The nucleus's held patterns could be read by their symmetry group.
   - **Testable:** yes, at shape level. Project the held polarity onto the 2I irreducible blocks (the elements agent already uses 2I blocks). **Priority B.**
6. **Hopfions and Faddeev–Niemi knots** (Faddeev & Niemi 1997, Nature 387, 58; Battye & Sutcliffe 1998, Phys. Rev. Lett. 81, 4798). Stable knotted solitons classified by the Hopf invariant; the energy grows as Q^(3/4) (Vakulenko & Kapitanskii 1979, Sov. Phys. Dokl. 24, 433).
   - **Analogue:** the 600-cell's great circles are Hopf fibres: any two are linked once. The nucleus is a bundle of linked closed rays, so it already is a discrete Hopfion. A sub-linear cost Q^(3/4) would mean bigger nuclei hold their charge better per unit.
   - **Testable:** yes. Hold fraction against nucleus size: 24-cell, 600-cell, 120-cell. **Priority A: tested in §4 (T2).**
7. **Q-balls and oscillons** (Coleman 1985, Nucl. Phys. B 262, 263; oscillons: Bogolyubsky & Makhankov 1976, JETP Lett. 24, 12; Gleiser 1994, Phys. Rev. D 49, 2978). A Q-ball is stable because losing charge costs more than holding it, and thick- and thin-wall Q-balls differ in how the energy per charge falls with Q. Oscillons are long-lived breathing lumps that leak slowly.
   - **Analogue:** "holding cheaper than leaving" is what hand-back provides up to its level. An oscillon is a nucleus whose content breathes with a period.
   - **Testable:** yes. Thin-wall: retention per electron against size (T2). Oscillon: the period in the nucleus's net content after an electron (from existing runs' rows). **Priority A (size) / B (period).**
8. **Kelvin's vortex atoms and Helmholtz's vortex theorems** (Helmholtz 1858, J. reine angew. Math. 55, 25; Kelvin 1867, Phil. Mag. 34, 15; helicity: Moffatt 1969, J. Fluid Mech. 35, 117; Kelvin–Helmholtz instability: Kelvin 1871, Phil. Mag. 42, 362). In an ideal fluid, vortex lines move with the fluid and their circulation is conserved; their linking (helicity) is invariant. A shear layer rolls up into vortices.
   - **Analogue:** a closed great circle holding rays is a vortex line. "Circulation conserved" is "+ on a circle stays" (the neutral stability measured). Helicity is the linking of the circles that are lit. The Kelvin–Helmholtz analogue is a shear between the nucleus surface (rays turned out by charge) and the vacuum.
   - **Testable:** yes. Light only an unlinked set of circles against a linked set of the same size and compare their hold under an electron. **Priority B.**
9. **Bjerknes' pulsating spheres, in depth** (C. A. Bjerknes, 1870s; V. Bjerknes, Fields of Force, Columbia 1906). Two spheres pulsating in an ideal fluid attract if in phase and repel if out of phase, with an inverse-square force; spheres oscillating in translation show inverted, "magnetic-like" laws.
   - **Analogue:** two nuclei whose content breathes; their relative phase would set the sign of the pull between them.
   - **Testable:** not with fixed nuclei (the closed space does not move). Measurable only as a phase-dependent vacuum flux between two breathing nuclei. **Priority C.**
10. **Wheeler's charge without charge** (Misner & Wheeler 1957, Ann. Phys. 2, 525). Field lines that thread a wormhole make each mouth look like a charge, opposite in sign, with no charge anywhere.
    - **Analogue:** very close to ours. A closed space with two mouths far apart in the lattice: the 600-cell split into two halves, joined only by its own links.
    - **Testable:** yes. **Priority A: tested in §4 (T1).**
11. **Kaluza–Klein charge** (Kaluza 1921, Sitzungsber. Preuss. Akad. Wiss., 966; Klein 1926, Z. Phys. 37, 895). Charge is momentum round a closed fifth dimension, so it is quantized by the circle's length.
    - **Analogue:** a ray on a closed great circle of 10 steps has a winding. The nucleus's "charge" would be the net circulation, not the net polarity.
    - **Testable:** yes. Measure the net circulation (rays going one way round minus the other) on the held nucleus, and whether electrons change it in integer steps. **Priority B.**

### 2.3 Emergent quantization and stochastic mechanics
12. **Couder's walkers in confined geometries** (Harris, Moukhtar, Fort, Couder & Bush 2013, Phys. Rev. E 88, 011001, circular corral; Perrard, Labousse, Miskin, Fort & Couder 2014, Nature Commun. 5, 3219, quantized eigenstates in a harmonic well; Sáenz, Cristea-Platon & Bush 2018, Nature Phys. 14, 315, elliptical corral mirage). A walker in a corral shows the cavity's eigenmodes in its statistics. In a harmonic well its orbits are labelled by two integers (n, m), a double quantization from wave memory alone.
    - **Analogue:** the nucleus is a corral and its held pattern is a cavity eigenmode. The (n, m) double quantization is the closest published picture to "two numbers from dynamics alone".
    - **Testable:** yes. Long-run statistics of where the electron cloud's rays are, projected on the corral's modes. **Priority B.**
13. **SED's hydrogen** (Cole & Zou 2003, Phys. Lett. A 317, 14). A classical electron in the zero-point field reaches a steady distribution close to the quantum ground state, then (in later runs) self-ionizes.
    - **Analogue:** our vacuum is the zero-point field and the electron cloud is its steady state. Their self-ionization is our "no restoring mechanism".
    - **Testable:** already the setup of §1–8; nothing new except the long-time drift. **Priority C.**
14. **Nelson's stochastic mechanics** (Nelson 1966, Phys. Rev. 150, 1079). A diffusion with an osmotic velocity reproduces the Schrödinger equation; stationary states are where the forward and backward drifts balance.
    - **Analogue:** the field's per-way probabilities and the rays' coins. The osmotic velocity is the gradient of the log-density of lit ways.
    - **Testable:** yes. Measure forward and backward drifts of the cloud on the rays and check whether their balance picks the held levels. **Priority B.**
15. **'t Hooft's cellular automaton interpretation** (’t Hooft 2016, The Cellular Automaton Interpretation of Quantum Mechanics, Springer, Fund. Theor. Phys. 185). A deterministic automaton can have a basis in which its evolution looks quantum; the energy is the period of cyclic orbits.
    - **Analogue:** our rays are an automaton, and closed great circles are its cycles (period 10). Levels are cycle periods.
    - **Testable:** yes. Look for exact periods in the nucleus's state (rays level, CUT=off, no vacuum). **Priority B.**
16. **Wolfram-model particles** (Wolfram 2020, Complex Systems 29, 107; Gorard 2020, Complex Systems 29, 435). Particles are persistent local structures in a rewriting hypergraph.
    - **Analogue:** the cut and rejoin are graph rewrites; the nucleus is a persistent structure. The model gives no hydrogen spectrum, so it offers no specific test. **Priority C.**

### 2.4 Discrete geometry and graphs
17. **Spin networks and the LQG area and volume spectra** (Penrose 1971, "Angular momentum: an approach to combinatorial space-time", in Quantum Theory and Beyond, Cambridge; Rovelli & Smolin 1995, Nucl. Phys. B 442, 593; Ashtekar & Lewandowski 1997, Class. Quantum Grav. 14, A55). The edges of a graph carry SU(2) spins j, and area is quantized as Σ √(j(j+1)).
    - **Analogue:** a link carrying a count of rays, with the count as its "spin". The weighted links the elements agent uses are exactly that.
    - **Testable:** yes. Does a link's count after the ladder settle in steps of √(j(j+1))? **Priority B.** (Link-carried SU(2) was already ruled out as the source of spin.)
18. **Causal sets** (Bombelli, Lee, Meyer & Sorkin 1987, Phys. Rev. Lett. 59, 521). Spacetime as a partial order with "order + number = geometry".
    - **Analogue:** the rays' tick order. No nucleus-specific test. **Priority C.**
19. **Quantum graphs** (Kottos & Smilansky 1997, Phys. Rev. Lett. 79, 4794; Ann. Phys. 274, 76, 1999). Waves on metric graphs: spectral statistics follow random-matrix theory, except on graphs with symmetry, and the trace formula sums over periodic orbits.
    - **Analogue:** the nucleus graph's periodic orbits are its closed circles; the trace formula would give the level density from them.
    - **Testable:** yes, at shape level. Compare the nucleus's held levels with the graph's periodic-orbit sum. **Priority B.**
20. **Anderson localization on graphs** (Anderson 1958, Phys. Rev. 109, 1492; Abou-Chacra, Thouless & Anderson 1973, J. Phys. C 6, 1734). Disorder localizes waves; on tree-like graphs the threshold is computable.
    - **Analogue:** a cut nucleus is a disordered graph. Localization would explain why cut rungs hold: rays can no longer reach the surface.
    - **Testable:** yes. Measure how far a ray lit at one nucleus point spreads on the cut graph against the uncut one. **Priority A (cheap).**
21. **Discrete-time quantum walks and Feynman's checkerboard** (Aharonov, Davidovich & Zagury 1993, Phys. Rev. A 48, 1687; Meyer 1996, J. Stat. Phys. 85, 551; Feynman & Hibbs 1965, Quantum Mechanics and Path Integrals, problem 2-6; Bialynicki-Birula 1994, Phys. Rev. D 49, 6920). The Dirac equation comes from walks whose step direction is a "coin" internal state; in 1+1 dimensions spin is the direction of motion.
    - **Analogue:** a ray's way is its coin. Spin as the direction a ray goes round a circle was ruled out as the factor 2, but the walk picture also gives a mass from the rate of direction switching (the bounce).
    - **Testable:** yes. The bounce rate on the nucleus against the level spacing. **Priority B.**
22. **Penrose's twistors and spinors** (Penrose 1967, J. Math. Phys. 8, 345). Points of spacetime are derived from light rays; spinors come before vectors.
    - **Analogue:** "rays first, points derived" is the rules' own stance. No direct test. **Priority C.**
23. **E8 and Lisi** (Lisi 2007, arXiv:0711.0770; critique Distler & Garibaldi 2010, Commun. Math. Phys. 298, 419). One exceptional group for every particle. It fails to give three chiral generations.
    - **Analogue:** the 600-cell's vertices are half of an E8 root system (the icosians). That is a curiosity, not a test. **Priority C.**

### 2.5 Other relevant ideas
24. **The Hopf fibration and spinors** (Hopf 1931, Math. Ann. 104, 637; the 720° belt trick: Dirac's string, see Misner, Thorne & Wheeler 1973, Gravitation, §41.5). A rotation by 360° is not the identity for an object tied to its surroundings.
    - **Analogue:** a nucleus tied to the lattice by its lattice ways. Spin as the tie is a "picture of the electron's two kinds" not yet tried, but spin is now an input (the user), so this is only a note. **Priority C.**
25. **Schrödinger's Kepler problem on a sphere** (Schrödinger 1940, Proc. R. Irish Acad. A 46, 9; Higgs 1979, J. Phys. A 12, 309). Hydrogen on a curved S³ keeps its degeneracies, which gives a hydrogen whose space itself is closed.
    - **Analogue:** the cloud on the closed nucleus space, not around it.
    - **Testable:** shape level. **Priority B.**
26. **Ehrenfest's adiabatic invariants** (Ehrenfest 1916, Ann. Phys. 356, 327). Quantized quantities are those that do not change under slow changes.
    - **Analogue:** a rung that holds under a slow outside change (a slowly growing + source) is "adiabatic". §14.4 measured +0.15 a tick feeding; a rung of this kind would be invariant.
    - **Testable:** yes. **Priority B.**

## 3. My own ideas (each with its analogue in the rules and a one-line test)

| # | idea | analogue in the rules | one-line test |
|---|---|---|---|
| 1 | The nucleus's charge is its circulation, not its net polarity (Kaluza–Klein) | net rays going one way round the circles | does an electron change the circulation in integer steps of a circle's content (10)? |
| 2 | A nucleus with two mouths is one object (Wheeler) | the 600-cell split over two places | electron at one mouth: do both mouths drop alike? **(T1, done)** |
| 3 | Bigger nuclei hold their charge better per unit (thin-wall Q-ball, Hopfion Q^(3/4)) | 24-cell, 600-cell, 120-cell | retention after three electrons against size **(T2, done)** |
| 4 | Cut rungs hold because the cut graph localizes (Anderson) | rays on a cut 600-cell | spread of a single lit ray on cut against uncut nucleus |
| 5 | The floor (hand-back's level) is a breathing equilibrium (oscillon) | net content after an electron | period in the nucleus net's time series |
| 6 | The ladder's rungs are counts of hand-back pairs (IBM) | + joined / − lattice pairs | rung spacing in pairs: equal steps? |
| 7 | α-clusters hold differently from one lump | several 24-cells glued by k links | hold against one 600-cell of equal size |
| 8 | Linked circles hold better than unlinked (helicity) | light a Hopf-linked set against an unlinked set | retention under one electron |
| 9 | A rung is a cycle period of the automaton ('t Hooft) | CUT=off, no vacuum, rays only | exact recurrence time of the nucleus state |
| 10 | A cut link's two ways are a "dangling bond" that should rejoin only when both are dark and the vacuum is quiet | JOIN=pointsdark already tried; add "and no fold nearby for k ticks" | number of rejoins and whether rungs survive |
| 11 | The electron's step is set by its number of rays over the nucleus's surface ways | EK sweep (1, 2, 3, 6) | step size against electron rays / surface ways |
| 12 | Hand-back's level is set by the ratio of joined ways to lattice ways at a point | vary links per point (24-cell 8, 600-cell 12, 120-cell 4) | hand-back level against that ratio |
| 13 | A + source outside raises the floor by its flux (Ehrenfest) | + source at x = 3.2, various brightness | floor against brightness |
| 14 | The field's ladder fails because the cut is a whole-link event | field with the cut decided per link on a coin (EVENTS) against the rays | §21.4 gate |
| 15 | A nucleus whose links have a length (k lattice steps) holds by timing | joins made of chains of k points | rung spacing against k |
| 16 | The electron shell itself is a closed space (a 2-sphere of joins) | glue the r = 2.7 shell as a geodesic sphere | does the cloud then hold as the nucleus does? |
| 17 | Charge −1 nuclei (anti-nuclei) mirror the ladder | light the nucleus − with charge −1, electrons + | rung values mirror? |
| 18 | Two nuclei share their vacuum: a molecular bond is the links' room shared | two 600-cells side by side, one electron between | does either nucleus drop less than alone? |
| 19 | The order of filling is the order in which surface links are cut | record which links are cut first per electron | do the first-cut links sit at the poles (the elements agent's pole sign)? |
| 20 | Levels are the space's even patterns because rays go straight through opposite points; an odd twist in the gluing breaks that | glue the 600-cell with an antipodal twist on one ring | do odd patterns appear in the held state? |
| 21 | The settling time per rung is a lifetime (spontaneous emission) | time from electron to settled rung | lifetime against rung height: ∝ ω³-like? |
| 22 | Hand-back with a coin that favours the lowest point of a point's circle (gravity-like) | `drawn` with a rank by a way's direction | does the held + gather at one pole? |

## 4. Tests run

All runs are on the rays (World), G^XOR+XOR with hand-back set A, CUT=one, no rejoin, charge 1 on nucleus and electron, /t off, 2 seeds. These are fast and the rays are the reference.

### T1. Two mouths, one closed space (Wheeler's charge without charge; js/worm.mjs)
The 600-cell is split into two halves of 60 points (w > 0, and w < 0 with half the w = 0 circle). They are placed as two mouths at x = +5 and x = −5 in a 19³ box, joined only by the 600-cell's own links. Closed-way + per mouth (A / B):

| run | t10 | t30 | t60 | t100 | t140 | cuts |
|---|---|---|---|---|---|---|
| both lit, no electron | 720 / 720 | 720 / 720 | 720 / 720 | 720 / 720 | 720 / 720 | 0 |
| both lit, one electron at mouth A (t24) | 720 / 720 | 592–594 / 580–601 | 441–454 / 448–450 | 442–455 / 454–455 | 449–451 / 451–452 | 33–50 |
| only A lit, no electron | 106 / 72 (seed 2) | 39 / 33 | 30 / 12 | 34 / 15 | 34 / 24 | 157–181 |

- **An electron at one mouth lowers both mouths alike, within about 6 ticks.** The rung belongs to the whole closed space, not to the place it was hit. Together the two mouths settle at 885–910, close to one ball after one electron (956–970).
- **There is no Wheeler sign structure.** In Wheeler's picture the two mouths look like opposite charges, because field lines go in at one and out at the other. Here the lines are rays, and they carry their own sign through, so both mouths look like the same sign. The shell signals (net polarity at 2.2 < r < 4.2 round each mouth) are within the noise (±100–200).
- **A closed space with one dark half doesn't hold.** The vacuum gets in through the dark mouth, folds cut its links, and the content falls to 30–100. Two unlinked hemispheres decay the same way (control).

### T2. Size (Q-ball thin wall, Hopfion Q^(3/4); js/rsnap.mjs GRAPH=)
Three EK 3 electrons at t24, 60 and 100, on a shell 1.2 outside each ball. Closed-way + at t140, against full:

| nucleus | points, links each | full → t140 | kept | cuts |
|---|---|---|---|---|
| 24-cell | 24, 8 | 192 → 66–85 | 34–44% | 3–5 |
| 600-cell | 120, 12 | 1440 → 262–351 | 18–24% | 113–135 |
| 120-cell | 600, 4 | 2400 → 2035–2095 | 85–87% | 0 |

- **There is no "bigger holds better" law.** The 24-cell keeps a larger share than the 600-cell. The 120-cell keeps the most and takes no cuts at all. That is not monotone in size, and it doesn't support the thin-wall Q-ball or the Q^(3/4) Hopfion reading.
- **Links per point seems to matter more than size**, but this test is not matched: the electron's shell (and so its number of rays) grows with the ball. In §14.2 a stronger electron cascaded the 120-cell. **Not a law.**

### T3. Breathing (oscillons; from T2's 600-cell rows)
I took a periodogram of the nucleus's net content between electrons, detrended (t30–59 and t105–140), and with no electron (t30–160).
- No line at the great circles' period (10) or at any other.
- After an electron, the power goes to the window's own length, which is monotone settling. With no electron the residual is flat, and its largest share is 5–8%.
- **No breathing.** The oscillon reading is out.

### Not run
- **Anderson localization:** one ray goes straight round its circle, so it cannot localize. A test needs the field, or many rays and their spread. It is left for the field once the gate passes.
- The rest of the table in §3 needs new set-ups (several glued 24-cells, chains as links, a glued electron shell, two nuclei side by side). They are listed with their one-line tests for the next round.

### What the tests change in §1
- The rungs belong to the closed space as a whole (T1), so a "level" is a property of the space's content, not of a place.
- What holds best depends on the space's links per point more than on its size (T2, unmatched).
- Nothing in the rules makes a nucleus breathe (T3).

## References
All works are cited inline above with journal and year. Those already in why.md's references are not repeated there.
