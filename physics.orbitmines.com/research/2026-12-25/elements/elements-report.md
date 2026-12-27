# Elements: what the nucleus's space says about the periodic table (report, 2026-12-25/26)

The full working notes are in why.md (§1–40, with references); this is the standalone summary. Every number here is in a
derived/*.json file named in why.md.

## 1. What was asked
- The user: "try constraining the predicted shapes to the actual, existing ones, for all elements in the periodic table, with the
  minimum free parameters", since "everything follows from the dynamics. And only the space determines the rest."
- So: find the smallest description of the nucleus's space that gives every element, with the targets taken from real data,
  at two levels:
  - **counting:** which space's states, filled in order, give the shell structure;
  - **dynamics:** what the rules themselves do with that space ("judged on the rays": the World of rays is the rule; a field that
    disagrees is a field to fix).
- Standing rules: no new rules, no chosen numbers where avoidable, permute readings when unsure, compare only with real data.

## 2. The data pipeline
- Four catalogues, declared in .ray as `data "<id>"` in Catalogue.ray (in a worktree; the `data "..."` form stays "to confirm",
  as the user said) and generated with `npx ray data`:
  - NIST ASD ground configurations, every atom and ion (6019 spectra);
  - NIST ionization energies, with their uncertainties and kinds;
  - Koga's Hartree–Fock orbitals for H–Lr (103 atoms, from BFit's files, pinned);
  - and their Slater expansions (12,699 terms).
- Checks in the .ray: electron counts equal Z − charge. Checks in Python: all 1106 orbitals normalised to 10⁻⁴; He 1s ⟨r⟩ 0.9273
  and Ne 2p ⟨r⟩ 0.965 bohr.
- Two format traps found and handled: the Cs–Lr files drop the nought before a decimal point and have no cusp line, and the Cs
  file ends exactly on a tar block.
- What the targets say:
  - noble gases at 2, 10, 18, 36, 54, 86 (118 is past NIST's neutral rows);
  - the Madelung (n + l, then n) order fills 88 of the 108 neutral ground states;
  - the 20 exceptions are Cr, Cu, Nb, Mo, Ru, Rh, Pd, Ag, La, Ce, Gd, Pt, Au, Ac, Th, Pa, U, Np, Cm, Lr.

## 3. The main result, in one paragraph
One fixed space gives the order of the whole table, with Z the only number per element: two 600-cells (two 3-spheres of 120
points), each point joined to its twin by one way, with the 3-sphere's poles slightly costlier than its equator (only that
sign is put in).
- Its levels, filled in order, are the Madelung order up to 7p: 88 of the 108 NIST configurations, the noble gases at 2, 10, 18,
  36, 54, 86 (118), and the 20 misses are exactly the known exceptions. Fock's single 3-sphere gets 27.
- The factor 2 per state (spin) is put in by hand.
- **But this is the space's shape.** Of the many readings of what the rays do on that space, only one comes close: how fast
  each state flickers in a steady state.
  - **Adopted (the user, 2026-12-26: "total + is the charge, its an aggregate effect it can still have - in there. Everything is
    aggregate effect"):** the nucleus's total + is read apart, as its charge, and it may hold − inside it. Read so, the flicker
    gets all 8 of the 8 shell ends the shape gets, with no wrong end, on every gluing tried (§5).
  - Counted as one of its states instead, it would get 6 of 8. That reading is set aside.
- Sizes: Z alone, with a Thomas–Fermi length scale (no fitted number), gives inner orbitals' ⟨r⟩ within 2% of Hartree–Fock,
  outer ones 27% too large, and first ionization energies 41% too small. On the rules no electron cloud settles at all (gone in
  about 15 ticks), so the rules give no shapes to compare yet.

## 4. Every model tried, in one table
"Free numbers": numbers chosen to make it work. "Rays": what the World of rays does on that space, against the shape. Twin
scores are Madelung shell ends hit (of 20) / wrong ends, up to 60 states; one-sheet scores are noble gases (of 7) / wrong.

### 4.1 Counting (the shape of a space)
| model | gives | free numbers | on the rays |
|---|---|---|---|
| one 3-sphere (Fock) | 27 of 108; right only to Ar | 0 | – |
| **twin 3-sphere + pole sign** | **88 of 108**, all noble gases, the 20 misses = the known exceptions | **0** (one sign) | not reproduced (§4.2) |
| space per element (lens spaces, Z written into the space, a space grown with Z) | none fixes the 20 exceptions without breaking more | ≥ 1 per element | – |
| RP³ (opposite points made one) | 2, 18, 50: only H and He right | 0 | its agreement was the field's; on the rays τ 0.00 / −0.56 |
| twisted twins (a point joined to a turned twin) | the twin's spectrum exactly | 0 | τ −0.25 to −0.09 |
| lens spaces L(3,1), L(4,1), quaternion space S³/Q₈ | none counts the table | 0 | at most 5 of 20 ends |
| joins by whole classes of the 3-sphere's group 2I (255 unions) | blocks 1, 4, 4, 9, 9, 16, 16 = the periods halved; best 5 of 7 noble gases | 0 | at most 2 of 7 (4 of 7 read the other way, not robust) |
| Hopf-fibre spaces (4095 unions of fibrations) | only the full 3-sphere counts cleanly | 0 | – |
| **weighted class joins** (a link built as several parallel ways) | **all 7 noble gases** on one 3-sphere; configurations within a period still wrong | **1** (a "2"), plus a chosen set of three classes; or a form read off the 600-cell (diameter + 1 − distance) on the same chosen three | at most 3 of 7. Kept as a shape-only result (user) |

### 4.2 The level order read from the rays (on the twin unless said; its shape gives 8/0)
| reading | twin result | other spaces | verdict |
|---|---|---|---|
| decay, slowest first | τ −0.32 to +0.10; −0.75 with hand-back | the uniform (lowest) state always goes first (254 of 255 spaces) | out |
| decay, fastest first | 4/0 to 5/3, depends on the gluing | – | out |
| what a lit nucleus holds after hand-back refills it | 0/4 to 1/3 | – | out |
| fill from empty (hand-back), most first | 3/2 to 4/0 | uniform state first everywhere; on one sheet even patterns before odd | out (blocks Ne on one sheet) |
| order of appearance while filling | 0/3 to 3/2 | – | out |
| what an electron removes / keeps | 2/5 to 3/3 | 4/7 on one sheet, one gluing only | out |
| peak fluctuation frequency, kick response peak, best drive period | all families tie (period 2) | same | no information |
| **mean fluctuation frequency / one-tick autocorrelation, steady state** | **6/2 on every gluing, counting the uniform states; 8/0 on every gluing with them read apart as the nucleus's charge (§5)**; τ +0.71 to +0.81 | τ +0.56 to +0.83 on every space | **adopted: read apart (§5)** |
| the two sheets' relative phase | 0/1 to 2/6 | – | out |
| aufbau on the cloud, one electron at a time | nothing settles (each electron gone in 2–3 ticks) | same with no nucleus | waits for a cloud that holds |

### 4.3 Spin (the factor 2)
| candidate | result |
|---|---|
| the two directions of a way | splits each state into two different ones (Ihara–Bass) |
| the two orientations of a great circle | that is ±m, already counted |
| the double cover (the 600-cell as SU(2)) / a twisted gluing (4π) | sorts states into even/odd degree; pairs only inside levels. On the rays the twisted sector mixes away in 3 ticks |
| a two-component state carried on the links (discrete Dirac) | right count with spin-orbit halves, but split far apart; would need a chosen small transport |
| polarity ± | the two annihilate |
| charge ±1 | two equal kinds (measured to 1–2%), but they share one place per way |
| a slot per charge | dropped by the user (would break one ray per way) |
| two copies of the space | split at 1s and 2s on the rays in every gluing, mirror included |
| left/right Hopf fibres; the cloud's turning sense | the same circles under two names; the only handedness in the rules is the charge |
| Kramers, π₁(SO(3)), Feynman's checkerboard, fermion doubling, S³'s flat parallelism | each reduces to one of the above |
| **decision** | the factor 2 is an input (user, round six) |

## 5. The uniform state, read two ways (§40)
The one reading that comes close (mean fluctuation frequency `cent`, or one-tick autocorrelation `relax`, in a steady state held
by hand-back) puts the two "uniform" families late: the patterns with one value on each sheet, which carry the nucleus's total
+, the charge hand-back keeps topping up. Two ways to count them. **The user adopted "apart" on 2026-12-26** ("total + is the
charge, its an aggregate effect it can still have - in there. Everything is aggregate effect"):
- **as a state:** ordered by the reading like every other family;
- **apart:** taken as the nucleus's charge and set first (in the shape's order), with only the other families ordered by the
  reading.

Uncertainty: the two halves of the world seeds, and 400 bootstrap resamples of the seeds (the share of resamples giving each
count; the most common three are shown). Scores: twin, shell ends hit (of 20) / wrong ends (the shape gets 8/0); one sheet,
noble gases (of 7) / wrong.

| space (seeds) | reading | as a state | apart |
|---|---|---|---|
| twin, radial (24) | cent | 6/2; halves 6/2, 6/2; bootstrap 6/2 86%, 7/1 12%, 8/0 2% | **8/0**; halves 8/0, 8/0; bootstrap 8/0 100% |
| twin, radial (24) | relax | 6/2; halves 6/2, 6/2; 6/2 90%, 7/1 10% | **8/0**; 8/0, 8/0; 8/0 99.5% |
| twin, shuffled (24) | cent | 6/2; halves 4/4, 6/2; 6/2 65%, 4/4 19%, 5/3 16% | **8/0**; 8/0, 8/0; 100% |
| twin, shuffled (24) | relax | 6/2; 6/2, 6/2; 6/2 99.8% | **8/0**; 8/0, 8/0; 100% |
| twin, main16 hand-back (8) | cent | 6/2; 6/2, 6/2; 6/2 90% | **8/0**; 8/0, 8/0; 100% |
| twin, main16 hand-back (8) | relax | 6/2; 6/2, 6/2; 6/2 90% | **8/0**; 8/0, 8/0; 100% |
| one sheet, radial (24) | cent | 1/4; 1/4, 1/4; 1/4 89% | 2/3 (its shape: 2/3); 100% |
| one sheet, radial (24) | relax | 1/4; 1/4, 2/4; 1/4 75%, 2/4 23% | 2/3; 2/3, 3/3; 2/3 80%, 3/3 20% |
| one sheet, shuffled (8) | cent | 1/5; 0/5, 1/5 | 3/3; 2/3, 3/3; 3/3 63%, 2/3 37% |
| one sheet, shuffled (8) | relax | 2/4; 2/4, 2/4 | 3/3; 3/3, 3/3; 3/3 90% |
| cls44 (8; shape 5/0) | cent / relax | 2/1 / 2/1 | 2/1 / 2/1 |
| w122 (8; shape 7/0) | cent / relax | 3/1 / 3/1 | 3/1 / 3/1 |

- **Read apart, the twin's steady-state flicker gives exactly its shape's 8 of 8 ends, with no wrong end, on every gluing, both
  readings, both halves, and in 99.5–100% of bootstrap resamples.**
  - So, apart from the uniform states, the motion orders the twin's states as its shape does.
  - In Madelung's terms that is the n + l grouping (1s | 2s | 2p 3s | 3p 4s | 3d 4p 5s | …). The order inside a group still needs
    the pole sign, as before.
- **As a state**, the same reading puts 1s and 2s after 2p/3s: 6 of 8.
- On one sheet and on the class joins, reading the uniform state apart changes little: they stay at 2–3 of 7.
- **What "apart" says (adopted):** the nucleus's total + is not one of its states but its charge, an aggregate held at
  hand-back's level, which may hold − inside it. With it the twin's order from the motion is 8/8, with no wrong end.

## 6. What is derived and what is put in
- **Derived (from the space, no number):** the levels' sizes and their order, the Madelung rule, the noble gases, which atoms are
  exceptions (as the places the order is fragile), and that one space serves every element.
- **Put in:**
  - the choice of the twin 3-sphere;
  - the sign of the pole cost (poles costlier than equator; the rules give either sign depending on the reading);
  - the factor 2 per state;
  - Z per element.
- **Not given at all by the rules yet:** any shape or size of a cloud. The order of the states from the motion is given only if
  the uniform state is read apart (§5).

## 7. What is open
1. **A cloud that holds.** On the rays (and the field) Z electrons' worth of − is gone from outside the nucleus in 2–15 ticks,
   with or without a nucleus. Until something holds a cloud, no shape, size or "two per state" can be tested on the rules. This
   overlaps with the hydrogen agent's work.
2. **The order from the motion.** With the uniform state read as the nucleus's charge (adopted, §5), the steady-state flicker
   gets the twin's order, 8/8 with no wrong end. The order inside an n + l group still needs the pole sign.
3. **The pole sign** has no source in the rules: it depends on the reading.
4. **The field disagrees with the rays** in several places (the copies' split sign, RP³'s agreement): fields to fix, the hydrogen
   agent's §17–19.
5. **Spin** is an input.
6. The `data "..."` catalogue form is still "to confirm" Ray syntax.

## 8. The user's decisions (spec/answers.md)
- Round 1: one space or one per element, "Permute both"; spin, "Permute"; the pole cost, "Find it in the rules"; `data "..."`,
  "Not yet".
- Round 2: poles, "Premute, but nothing specific to identify them, its just dynamics"; spin, "Permute further"; the self-made
  field as a size target, "No, compare only to real data".
- Round 3: levels from shape or dynamics, "Permute"; spin slot or space, "Permute".
- Round 4: factor 2, build both (slot, copies), "Both"; agreement, "Permute further".
- Spin slot and copies: slot, "Drop it"; copies, "Permute gluings"; and the rays are the rule.
- Round 5: factor 2, "Another picture"; order, "Keep searching".
- Round 6: weighted links, "Yes, try it"; readings, "Permute readings"; spin, "Keep 2 as input".
- Round 7: weighted joins, "Keep as a shape result"; counting, "Another reading".
- Round 8 (decided by the coordinator by "permute when unsure", the user being away): the uniform state reported both ways;
  aufbau waits for a cloud that holds.

## 9. Visuals (pics/; films are counted look, every tick from the first with a picture)
| file | what it shows |
|---|---|
| rules_vs_actual.jpg | round 1: the rules' atom against the real one |
| atom_Z10_rules.webm, atom_Z3_twin_rules.webm | round 1: an atom on the rules; the − cloud leaves within ~15 ticks |
| shells_hf_vs_tfl.jpg, valence_hf_vs_tfl.jpg | sizes from Z alone (Thomas–Fermi) against Hartree–Fock |
| shells_hf_vs_ks.jpg | side note only: a self-made field against Hartree–Fock |
| poles_b4_S3x2_bounce_q1.webm (+ strip) | round 2: poles against equator on the doubled space |
| modes_cost_by_gluing.jpg | round 2: the space's states' cost by gluing, from the dynamics |
| slot_same_vs_opposite.webm (+ strip) | round 3: a slot per charge (dropped since) |
| fill_handback_twin.webm (+ strip) | round 4: an empty nucleus filling itself under hand-back; rough states fullest |
| copies_mirror.webm (+ strip) | round 5: two mirror-placed copies coming apart |
| twist_sector.webm (+ strip) | round 6: the twisted (4π) sector mixing away in 3 ticks |
| fill_sheet_parity.webm (+ strip) | round 7: what the rays fill is the same at opposite points |
| steady_smooth_vs_rough.webm (+ strip) | round 8: smooth patterns drift, rough ones flicker every tick |
