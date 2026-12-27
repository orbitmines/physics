# Every element from the nucleus's space: what the smallest description is

The question (user, 2026-12-25): "try constraining the predicted shapes to the actual, existing ones, for all elements in the
periodic table, with the minimum free parameters", since "everything follows from the dynamics. And only the space determines
the rest." The rules stay the same everywhere. An atom is a nucleus of non-trivial space plus Z electrons' worth of − polarity.
What is the least that has to be said, per element, about that space?

**Short answer**
- **Counting and order: one fixed space and the number Z are enough, with no fitted number.** The space is two 600-cells
  (two 3-spheres), each point joined to its twin by one way, with the 3-sphere's two poles slightly costlier than its equator.
  Its spectrum, filled by Z in order, is the Madelung (n + l, then n) order, exactly, up to 7p (Z = 120).
  - It gets **88 of NIST's 108 ground configurations** exactly, and the noble gases at 2, 10, 18, 36, 54, 86 (118).
  - The other 20 (Cr, Cu, Nb, Mo, Ru, Rh, Pd, Ag, La, Ce, Gd, Pt, Au, Ac, Th, Pa, U, Np, Cm, Lr) are the known exceptions.
    In each, one or two electrons sit in the subshell next to it in the order (or the one after that).
  - Fock's single 3-sphere gets 27 of 108 (it is right only up to Ar).
- **Sizes and energies: not from that space.** It has no length in it. Z as the only input does give sizes once a length scale
  is attached the Thomas-Fermi way (b = 0.885 Z^(−1/3) bohr, no fitted number):
  - inner orbitals' ⟨r⟩ are within 2% of Hartree-Fock (median);
  - outer orbitals come out 27% too large, and first ionization energies 41% too small;
  - and that same field gets only 57 of 108 configurations, because it brings in 3d and 4f too late.
- **On the rules (field level, CPU): no cloud settles at all.** Nothing can be compared with the real shapes.
  - In 54 runs (two nucleus spaces and plain space, both landings, the electron with and without charge, Z = 1, 3, 10, 18,
    plus checks), Z electrons' worth of − is gone 10–15 ticks after it is lit.
  - It stays at the radius it was put at, and does the same with no nucleus at all.
  - So in the rules as they stand, the nucleus's space, whatever it is, cannot set the shape of the cloud: the cloud never feels it.

**Second round (§6–11, the user's answers permuted):**
- **Element-specific spaces** (lens spaces, Z written into the twin space, a space grown with Z): none fixes the 20 exceptions
  without breaking more (§7). A Kohn–Sham–Slater side calculation is kept only as a labelled side note. It is not a target:
  the user, round two: "compare only to real data", so the rules are compared with NIST and Koga's HF tables only.
- **Spin:** the only source that gives two at one energy and doesn't clash is the ray's charge ±1, measured equal to 1–2%.
  "At most two" is untested. The link-carried two-component state counts right, but splits far apart (§8).
- **The pole cost:** the rules make poles and equator differ only through how the sphere is glued in. The sign depends on
  reading cost as the loss rate (costlier, 8 of 8) or as what is held (cheaper, 7 of 8). Not found, so not implemented (§9).

**Round two (§12–15):**
- **From the dynamics alone** (nothing named, 5 gluings × 2 landings × 16 coin starts), the space's states are not ordered by k.
  With bounce, every gluing keeps even k first. Where an axis emerges from the gluing, its poles come out cheaper under the
  clearer reading (the wrong sign). The right sign appears only in the held reading of the radial gluing. No gluing gives the
  Madelung order robustly.
- **Spin:** Dirac's split from rule-given transports reorders from 2p on; it would need s ≲ .03. The charge shares one slot per
  way (/M.1 and the field read only polarity). No candidate survives.
- **Sizes:** compared only with the catalogues; the Kohn–Sham–Slater numbers are a side note.

**Round three (§16–19):**
- **Levels.** RP³ (antipodes identified) is where the dynamics' order follows the shape (τ up to 0.8), but it counts 2, 18, 50.
  The twin S³ counts the table, but its dynamics disagree. No space does both.
- **Spin.** A slot per charge (field-only reading) gives opposite charges 8–84% more room than same charges, at the cost of
  "one ray per way". Two unjoined copies of the space count exactly two per state, but only at the counting level. Both stand;
  none adopted.

**Round four (§20–23):**
- **Slot per charge:** it cannot run on the rays without an engine change of every kernel (one ray per way is built into
  Kernel.ts), so rays and field can't be compared.
- **Two copies:** glued into one lattice, the lowest pairs (1s, 2s) split beyond noise on both levels.
- **Filling with hand-back:** smooth states fill least, rough most. No state fills up, so exclusion has nothing to test.
- **Agreement:** no join (twists keep the shape exactly), quotient or reading makes the dynamics give the counting. The rays
  even keep the reverse order (τ to −0.75), unlike the field.

**Round five (§24–26):**
- **Slot per charge:** dropped by the user.
- **Two copies:** with four gluings (including an exact mirror placement), the 1s and 2s pairs split on the rays every time. The
  split is the copies' coupling through the lattice, not their placement.
- **Factor 2:** stays put in.
- **Agreement, judged on the rays:** no space agrees with its shape. RP³'s agreement was the field's.

**Round six (§27–30):**
- **Spin, other pictures:** none gives exactly two from the rules.
  - A twisted gluing (4π) cannot be built: the editor's `twisted` mirrors space and leaves polarity alone, and S³ has no twisted
    quotient. Its stand-in, the 600-cell lit antisymmetric, keeps pairs only inside levels, and on the rays it mixes into the
    rest within three ticks.
  - Left and right Hopf fibres are the same circles (every decagon is both), so they give no second kind.
  - The cloud's turning sense is its charge, by the steering rule (q v × B).
  - Kramers, π₁, the checkerboard, fermion doubling and S³'s flat parallelism each reduce to a candidate already out.
  - The factor 2 stays put in.
- **Order:** the 600-cell's group 2I cuts its states into blocks of 1, 4, 4, 9, 9, 16, 16, 25, 36, the first seven being the
  periods halved.
  - No unweighted join along other great circles orders them right (best 5 of 7 noble gases). Eight chosen weights would.
  - On the rays, over all 255 joins, the lens spaces, the quaternion space and the twins: at most 2 of 7 (slowest first) or 4
    of 7 (fastest first, not robust).
  - The rays always lose the uniform state first.
  - The order still comes from the twin's shape plus the pole sign.

**The uniform state, read two ways (§40):** reading the nucleus's total + apart, as its charge, the steady-state flicker gives
the twin's shape order exactly (8 of 8 ends, no wrong end) on every gluing, in 99.5–100% of bootstrap resamples. Counted as a
state, it gives 6 of 8. **Adopted, read apart** (the user, 2026-12-26: "total + is the charge, its an aggregate effect it can still
have - in there. Everything is aggregate effect"). The nucleus's total + is its charge, an aggregate that may hold − inside it,
and the twin's flicker order is then 8/8.

**Round eight (§35–39):**
- Readings from frequencies:
  - **Every reading by a peak was a tie.** All families peak at period 2 (the tick-to-tick flicker), and all absorb a drive best
    at period 2.
  - **The spectrum's mean frequency, or the one-tick autocorrelation** (a nucleus held in steady state by hand-back), is the
    first reading that agrees with the shape on every space and gluing: τ +0.56 to +0.81.
  - On the twin, over 24 world seeds, it gives 4, 4, 1, 1, 9, 9, 16, 16, 25: the shape's order except that the two uniform
    families come after the k = 1 pair. That is 6 of 8 shell ends with 2 wrong, against the shape's 8/0. So 1s and 2s are
    wrong.
- **The sheets' relative phase:** no order (τ −0.32).
- **Aufbau on the cloud:** one electron's − is gone from outside the nucleus within 2–3 ticks, with or without a nucleus. No
  shape settles to be read.

**Round seven (§31–34):**
- **Weighted links** (k parallel ways per link): the fewest chosen numbers for all seven noble gases on one 3-sphere is one
  (classes .809 ×1, .5 ×2, −.309 ×2).
  - A form read off the 600-cell (diameter + 1 − distance) does it too, but only on a chosen set of three classes.
  - On the rays these spaces give at most 3 of 7 under any reading.
- **Readings permuted:** decay either way, held after hand-back, fill from empty either way, order of appearance either way, and
  what an electron removes or keeps.
  - None reaches the shape's count on any space.
  - Fill puts the uniform state first everywhere (He right), but on one sheet it fills even patterns before odd ones. That blocks
    the periods' odd second block.
- **Spin:** the factor 2 is an input (user); the search is stopped.

So the minimal parameterization for the counting has **zero free numbers**: one space for every element, and Z only counts what
is put in. It is not a different space per element. For the shapes, the rules supply nothing yet to constrain.

Everything below reads the data through the repo's pipeline. Scripts: py/ and js/. Numbers: derived/.

---

## 1. The targets, borrowed through the data pipeline

Four catalogues, written in .ray as `data "<id>"` declarations on `Borrowed` in implementation/physics.ray/Catalogue.ray, in my
worktree of the physics repo (diff: `Catalogue.ray.diff`). They are generated with `npx ray data <ids>`; the raw downloads are
cached in data/.raw/. The generated folders are copied to `data/` here. Every analysis script reads them with py/data.py, which
reads meta.json and field.f32 exactly as `Catalogue.write` lays them out.

| id | what | source | rows |
|---|---|---|---|
| elements-configurations | electrons in each subshell 1s … 7p, for every atom and ion | NIST ASD ionization-energies form (format=3), "Ground Shells"; the `[Ar]`-style cores expanded from the table's own notes | 6019 spectra, H I to Ds CX |
| elements-ionization | ionization energy (eV), uncertainty, and NIST's kind (measured / parentheses = ab initio / brackets = semi-empirical) | same fetch | 6019 |
| elements-hf-orbitals | each neutral atom's Hartree-Fock orbitals: n, l, electrons, orbital energy (hartree) | Koga et al. 1999 (He–Xe) and 2000 (Cs–Lr), the files in BFit's data.tar, pinned at commit ea6e979e | 103 atoms, H–Lr |
| elements-hf-basis | those orbitals' Slater expansions (m, ζ, coefficient) | same | 12699 terms |

Checks, done in the .ray:
- Every configuration's electron count equals Z − charge (it fails otherwise).
- The Koga files' electron counts equal Z.

Done in Python (py/targets.py):
- All 1106 orbitals are normalised to 10⁻⁴.
- He 1s ⟨r⟩ = 0.9273 and Ne 2p ⟨r⟩ = 0.965 bohr, the textbook Hartree-Fock values.

Two format traps were found and handled in the .ray:
- The Cs–Lr files have no cusp line, and drop the nought before a decimal point.
- One file (Cs) ends exactly on a tar block, so the next header's path is glued to its text.

What the targets say (py/targets.py → derived/targets.json, derived/hf_density.json):
- Noble gases at 2, 10, 18, 36, 54, 86: periods 2, 8, 8, 18, 18, 32 (118 is past NIST's neutral rows, which end at Hs, 108).
- The Madelung order fills 88 of the 108 neutral ground states exactly; the 20 exceptions are listed above.
- First l = 1, 2, 3 at Z = 5 (B), 21 (Sc), 58 (Ce).
- Outermost ⟨r⟩ (bohr): H 1.50, He 0.93, Li 3.87, C 1.71, Ne 0.97, Na 4.21, Ar 1.66, K 5.24, Fe 3.26 (4s), Kr 1.95, Xe 2.34,
  Cs 6.31, Rn 2.54.

## 2. The counting level: which space gives the order of the states

Each model gives an order of (n, l). Z electrons fill it, 2(2l+1) per subshell. py/counting.py, py/twin.py, py/polytopes.py.

| space (Z only counts) | per-level multiplicities | right ground configurations (of 108) | first l = 1, 2, 3 | noble gases |
|---|---|---|---|---|
| one 3-sphere (Fock): level n holds l = 0 … n−1 | 1, 4, 9, 16 | 27 (wrong from K) | 5, 19, 47 | 2, 10, 28, 60 |
| **two 3-spheres, twin-joined, poles raised** | 1, 1, 4, 4, 9, 9, 16, 16 | **88** | **5, 21, 57** | **2, 10, 18, 36, 54, 86, 118** |
| Thomas-Fermi-Latter field of Z (no space put in) | (Z-dependent) | 57 | 5, 27, 67 | – |
| real (NIST) | | 108 | 5, 21, 58 | 2, 10, 18, 36, 54, 86 |

### 2.1 The regular 3-spheres as graphs
These are the adjacency spectra of the six regular 4-polytopes (derived/polytopes.json), read from the top:
- 5-cell 1, 4;
- 16-cell 1, 4, 3;
- tesseract 1, 4, 6, 4, 1;
- 24-cell 1, 4, 9, 8, 2;
- **600-cell 1, 4, 9, 16, 25, 36**, then 9, 16, 4;
- 120-cell 1, 4, 9, 16, 25, 36, 24, ….

Fock's (k+1)² holds for the 600-cell up to k = 5, which is 182 electrons' room. The hydrogen agent saw it up to 25 (k = 4).
The 600-cell is the smallest regular 3-sphere that has room for the whole table, so it is the natural nucleus space. The smaller
ones give out after k = 1 or 2, so a "space that grows with Z" through this family would only change how much room there is,
not the order.

### 2.2 Why one 3-sphere is not enough, and what the doubling is
Degree k on S³ holds l = 0 … k once each, (k+1)² states. Hydrogen fills them with n = k + 1 (Fock). The real table instead
fills **each degree twice**: n + l = 2k + 1 and 2k + 2 both hold l = 0 … k, giving 2, 2, 8, 8, 18, 18, 32, 32. These are
Janet's left-step periods, closing at the alkaline earths 2, 4, 12, 20, 38, 56, 88, 120.

Derivation (the Demkov–Ostrovsky potential, read through Pöschl–Teller; mine, from the cited papers' idea):
- At zero energy, write the radial equation with x = ln(r/R) and u = r^(1/2) g. Then g'' = [(l+½)² + 2r²U] g.
- With U = −λ(λ+1) R / (2 r (r+R)²), this is a Pöschl–Teller well −λ(λ+1)/(4 cosh²(x/2)) in x. Its bound states sit at
  l + ½ = (λ − j)/2, j = 0, 1, … the radial node count.
- So every (n, l) with n + l = λ is at zero energy together.
- The well is even under x → −x, that is under the inversion r → R²/r through the sphere of radius R. So j even and j odd are
  the two parities of that inversion. **The doubling is that parity: the twin sheet is "even or odd radial node count".**
- U behaves as 1/r inside R (Coulomb) and as 1/r³ outside (screened). That is an atom's shape.

On graphs: two 600-cells, each point joined to its twin by one way (the graph's own unit, no number chosen). The spectrum is
the 600-cell's a_k ± 1. Measured: 13, 11, 10.71, 8.71, 7.47, 5.47, 4, 2 with multiplicities 1, 1, 4, 4, 9, 9, 16, 16. The ±1
is smaller than every gap up to k = 4, so the levels come out in Madelung's grouping without tuning.

### 2.3 What decides l inside a level (Madelung's second rule)
Within a doubled level, the order must be high l first: 3d, then 4p, then 5s. These are the states with fewer radial nodes.
- On the twin 600-cell, I added δ·w² at every point (w is the axis the nucleus sits on), so both poles cost a little more than
  the equator.
- Then each level splits as l = k, k−1, …, 0 (multiplets 7 = 4+3 under the icosahedral group, 5, 3, 1).
- The order read off the spectrum is 1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p, identical to Madelung for all
  19 subshells (derived/twin_order.json).
- **δ only has to be positive.** The order is the same for δ = .05, .3 and .9. Lowered poles (δ < 0) give
  1s 2s 3s 2p 4s 3p 5s 4p 3d …, which is wrong.

### 2.4 What is put in, counted honestly
- **Continuous free numbers: none.** The twin link is 1 (one way), and δ is a sign.
- **Discrete choices:** the space is S³ (600-cell), it is doubled, and the poles are costlier.
- **The factor 2 per state ("spin") is not in the space.** It is put in. The twin sheets cannot also be the spin: they are
  already used for the n + l doubling.
- **Per element: Z, as a count.** The space is the same for every element. Contrary to the starting hypothesis, no
  element-specific space is needed or useful for the counting. All the elements' differences are in how far it is filled.
- What it does not give: the 20 exceptions, any size, any energy. The exceptions are about which configuration of the atom has
  the lower total energy (exchange between the d or f electrons), not about orbital order (Schwarz 2010). Neither a fixed space's
  spectrum nor an orbital order can carry that.

## 3. Sizes and energies with Z as the only number (py/tfl.py, py/run_tfl.py, py/sizes.py)

The doubled 3-sphere has no length. The smallest way to give every atom a size from Z alone is the Thomas-Fermi field:
- one universal function φ(x), φ'' = φ^(3/2)/√x;
- the length b = 0.88534 Z^(−1/3);
- Latter's tail, −(ion + 1)/r where Zφ falls below 1.

It has no fitted number. My φ: φ'(0) = −1.5880710, φ(1) = 0.42401 (the textbook values). The one-electron states in it come
from a Numerov solver on r = eˣ (H: −0.5000, −0.1250, … exactly).

| outermost orbital | ⟨r⟩ HF | ⟨r⟩ TFL | IE1 NIST | −ε HF | −ε TFL |
|---|---|---|---|---|---|
| H 1s | 1.50 | 1.50 | 13.60 | 13.61 | 13.61 |
| He 1s | 0.93 | 1.21 | 24.59 | 24.98 | 16.99 |
| Li 2s | 3.87 | 4.20 | 5.39 | 5.34 | 4.90 |
| C 2p | 1.71 | 4.25 | 11.26 | 11.79 | 3.79 |
| Ne 2p | 0.97 | 1.05 | 21.56 | 23.14 | 16.95 |
| Na 3s | 4.21 | 4.33 | 5.14 | 4.96 | 4.80 |
| Ar 3p | 1.66 | 2.65 | 15.76 | 16.08 | 5.77 |
| Fe 4s | 3.26 | 3.92 | 7.90 | 7.03 | 5.30 |
| Xe 5p | 2.34 | 3.79 | 12.13 | 12.44 | 4.37 |
| Cs 6s | 6.31 | 7.57 | 3.89 | 3.36 | 2.78 |

(bohr, eV)

- **Inner orbitals:** TFL ⟨r⟩ / HF ⟨r⟩ has median 1.018 (10–90%: 1.00–1.13, 1003 orbitals).
- **Outermost orbitals:** median 1.27 (1.07–1.65). Across Z, the outermost size correlates with HF at 0.89.
- **IE1:** TFL is 41% off (median); Hartree-Fock's own Koopmans value is 15% off.
- **The order:** TFL's field brings 3d in at Z = 27 (Sc–Ni wrong) and 4f at 67. This is the orbital collapse of
  Goeppert Mayer 1941, coming too late in a field with no shell structure of its own.
- **So with Z alone, the core is right and the valence is not.** Getting the valence takes the cloud's own field fed back
  (Hartree-Fock-Slater, Herman & Skillman 1963: still no fitted number, but self-consistent). Not run here; it is the known
  answer.

## 4. The dynamics: an atom of element Z on the rules (js/atom.mjs, py/dyn.py)

### 4.1 Setup
Field level, CPU, 13³ box (one run 17³), 48 ways fine 2, G^XOR+XOR, start lit .2, no sources, the unlit twin subtracted. It is
built on hyd/js/snap.mjs, with the hydrogen agent's Field patch (hyd/Field.s12.diff: holds 'many', LAND bounce) applied in my
editor worktree, and /t off on edited spaces ("No trade there").

**Nucleus spaces:**
- **S3:** the 600-cell glued at the middle (120 points), straight on along its great circles.
- **S3x2:** two 600-cells, inner and outer 120 points, joined twin to twin. This is §2's space, 61 ways at each of its points.
- **plain:** no space; the Z points nearest the middle.

**Nucleus of element Z:**
- On S3 and S3x2: Z of the 120 points, a cap from the pole w = 1, every way lit + at tick 4 (charge 1, as the hydrogen agent
  found it must be, or the S³ is sealed).
- On plain: the Z points nearest the middle, lit the same way.

**Electrons:** the same number of rays, 60 Z, lit − at tick 6 on round(1.25 Z) points of the r = 2.7 shell, spread evenly
(golden-angle order). Charge 1 or 0.

**Permutations:** {S3, S3x2, plain} × {merge, bounce} × {electron charge 1, 0} × Z ∈ {1, 3, 10, 18}, 60 ticks (48 runs). Then
Z = 10 with no nucleus at all, with the electrons at r = 1.8, in a 17³ box, with the cut prototype (θ = .1), and two filmed runs.

### 4.2 Result (derived/dyn_summary_b1.json, dyn_summary_b2.json)

| run | lit − | net − outside the nucleus, t 7 / 10 / 20 / 40 | nucleus net + t 20 → 60 | the cloud's ⟨r⟩ t 7 / 10 / 20 |
|---|---|---|---|---|
| S3 bounce q1 Z1 | 60 | −38 / −14 / −.2 / −.006 | 14.5 → 14.4 | 2.44 / 2.50 / 2.36 |
| S3 bounce q1 Z10 | 600 | −427 / −155 / +.9 / +.03 | 81 → 79 | 2.42 / 2.45 / – |
| S3 bounce q1 Z18 | 1080 | −717 / −282 / −.8 / −.09 | 112 → 109 | 2.45 / 2.53 / – |
| S3x2 bounce q1 Z10 | 600 | −460 / −141 / +2.0 / +.10 | 148 → 144 | 2.50 / 2.62 / – |
| S3 merge q1 Z10 | 600 | −402 / −128 / +.06 / .001 | 26 → 3.6 | 2.39 / 2.44 / 2.31 |
| plain bounce q1 Z10 | 600 | −234 / −138 / +3.5 / +.22 | 2.9 → 0 | 2.41 / 2.44 / 2.69 |
| **no nucleus**, Z10 | 600 | −509 / −181 / −.9 / −.01 | – | 2.41 / 2.41 / 2.32 |
| S3, electrons at r 1.8, Z10 | 600 | −340 / −158 / −.5 / .003 | 53 | 2.25 / 2.31 / 2.24 |
| S3 17³ box, Z10 | 600 | −416 / −254 / −4.2 / −.009 | 81 | 2.83 / 3.00 / 3.02 |
| S3 cut θ .1, Z10 | 600 | −429 / −171 / −.7 / .000 | 5.6 → 4.4 (96 links cut) | 2.43 / 2.43 / 2.37 |

All 48 permutation runs are in derived/dyn_summary_b1.json. Every one behaves the same way:
- **The − cloud is gone within about 15 ticks**, falling by about e every 2 ticks after the first 4. By tick 20 less than 1%
  of it is left; by tick 40, 10⁻⁴.
- **It never moves in.** Its mean radius stays where it was lit (2.3–2.7). With the electrons put at 1.8, it stays at 1.8–2.3.
- **It does the same with no nucleus.** −181 against −155 at tick 10. So the nucleus does not hold it.
- **No Z dependence**, beyond being proportional to what was lit. Z = 1 and Z = 18 lose the same fraction at the same ticks.
- **What is left is the nucleus.** With bounce, the S³ nucleus keeps its + on its own ways: 14.5 for Z = 1 (12 a point,
  sealed, as the hydrogen agent found), 144 for Z = 10 on the doubled space. With merge it leaks away (3.6 by tick 60).
  The atom ends **charged, with no cloud**.
- The cut prototype: the electron parts 96 of the 720 links and the nucleus drops to 4.4. That is the hydrogen agent's
  downward step, with no cloud kept.

So the comparison "do the settled clouds match the targets' shapes and shell sizes?" has an answer before any shape is drawn.
There is no settled cloud, for any nucleus space, so no space can be fitted. This is the hydrogen agent's §6 finding (the
nucleus is a sink, not a well; the medium is screened diffusion with no 1/r term), now for Z electrons and two nucleus spaces.

### 4.3 What the rules would need, in the terms of §2–3
- **A binding term.** For hydrogen the missing term was g/r (hyd §7). For element Z it is Z φ(r/b)/r, Thomas-Fermi's: the
  same universal shape, scaled by Z^(1/3). Written as a space, it is a conformal factor, n(r)² = 2(E − V(r)). This is the
  optical-mechanical reading, in which rays at energy E move on the metric n² δ. The Maxwell fish-eye is the case that makes
  that space a 3-sphere.
- **Transport on the nucleus space that is diffusive, not ballistic.** A diffusing medium on the twin 600-cell would lose its
  modes slowest-first in exactly §2.3's order. Each mode decays at a rate set by its graph-Laplacian eigenvalue, which is the
  adjacency spectrum above, since the graph is regular. But on the glued S³ the rules carry rays round great circles and bounce
  them (hyd §9: one lap for every n, families split by parity). So the spectrum is in the space but not in what the rules do
  with it.
- Neither is in the rules now. Neither is added here.

## 5. Visuals (pics/)

All are in the counted look (port of planeOf, counted and RAMP in py/counted.py, the same as hyd/py/counted.py). Each frame is
scaled to its own maximum. There is no text in the pictures; the layout is described here.

- `valence_hf_vs_tfl.jpg`: H, He, Li, C, Ne, Na, Ar, Fe, left to right.
  - What is drawn: each atom's outermost occupied orbital, ψ = R_nl(r)·Y_l0, on the plane through its axis, drawn as the
    hydrogen states are.
  - Top row: Hartree-Fock (actual). Bottom row: Thomas-Fermi-Latter (Z only).
  - What it shows: Li, Na and Fe (s) match; C and Ar (p) and He come out too wide.
- `shells_hf_vs_tfl.jpg`: the same atoms, the whole cloud as rings, ψ = √(D(r)/4π).
  - One scale for all, 7 bohr either side, so the sizes compare.
  - Top: HF. Bottom: TFL.
  - The ^¼ counting washes the inner shells into the core, so the shell gaps show only faintly (Na, Fe).
- `rules_vs_actual.jpg`: H, Li, Ne, Ar.
  - Row 1: the actual shells (HF, 4 bohr either side).
  - Row 2: the rules 4 ticks after the electrons were lit. The + nucleus sits inside, with the dark node ring where the
    electrons' − meets it.
  - Row 3: the rules at tick 40. Only the nucleus's own held + is left, the same blob for every Z (S3, bounce, charge 1).
- `atom_Z10_rules.webm` (S3, Z = 10) and `atom_Z3_twin_rules.webm` (the doubled S³, Z = 3): counted, every tick from tick 4 (the
  first with a picture) to 40, no blank frames.
  - They show: the lit nucleus, the electrons' shell arriving, the annihilation ring, the − fading, the nucleus left.
  - Frames: ~/Desktop/orbitmines/scratch-elements-pics/b2_film_*/.

## 6. The user's answers, permuted (2026-12-25)
The user answered the four questions of the first round (spec/answers.md, "Elements (2026-12-25)"):
- one space or one per element: "Permute both";
- spin: "Permute";
- the pole cost: "Find it in the rules";
- `data "..."`: "Not yet". So the catalogues stay as proposals, and implementation/README.md is not touched.

Scripts: py/perelement.py, py/ks.py with c/ks.c, py/ks_report.py, py/spin.py, py/poles.py, py/poles_order.py, js/atom.mjs
(PERV, FRAC), js/batch3.sh to js/batch5.sh. Numbers: derived/perelement.json, ks_*.json, spin.json, poles.json, poles_order.json.

## 7. One space or one per element
What one twin space misses: the 20 exceptions, and any size. Each candidate below was asked whether it fixes either, and what
it costs in free numbers.

| space | free numbers | configurations right (of 108) | exceptions fixed (of 20) | sizes |
|---|---|---|---|---|
| **one twin 600-cell, Z a count (§2)** | 0 (a sign) | **88** | 0 | none (no length) |
| lens spaces L(p,1) = 600-cell / cyclic group of order p | p, per element | – (the (k+1)² levels break) | – | none |
| the twin 600-cell with element Z's nucleus written in (Z cap points get ε more) | ε | 88 at ε = 0 and −.3; 85 at +.3; ≤ 57 for \|ε\| ≥ 1 | 0 (1, Np, at ε = +3, losing 31 others) | none |
| **the space the cloud makes itself** (self-consistent field, Kohn–Sham with Slater exchange, Z only) | 0 | 57 | 8 (Cr, Cu, Nb, Mo, Ru, Pd, Ag, Au) | **inner ⟨r⟩ 1.00, outer 0.95 of HF**; IE1 15% off |
| Thomas-Fermi-Latter (§3, for comparison) | 0 | 57 | 0 | inner 1.02, outer 1.27; IE1 41% off |

**Lens spaces** (py/perelement.py). The 600-cell is the group 2I, so its cyclic subgroups of order 2, 3, 4, 5, 6 and 10 act
freely and give L(p,1) graphs of 60, 40, 30, 24, 20 and 12 points. Their level multiplicities:
- L(2,1) (RP³): 1, 9, 25, … only the even degrees survive. No p shell at all.
- L(3,1): 1, 3, 8, 5, 12, …; L(10,1): 1, 3, 5, 3. The (k+1)² structure is broken.
- So no lens space keeps the periodic table's counting, and none can be an element's space. Out.

**Z-dependent writing on the twin 600-cell** (the "600-cell with Z-dependent gluing"). Element Z's nucleus occupies the Z
points nearest the pole, and those points cost ε more. Each state is named by the plain space's subshell it overlaps most.
- At small ε it changes nothing (88). At large ε it breaks the order for many elements.
- It never moves an electron the way the exceptions do: 0 of 20 at every ε, except Np at ε = +3, where 31 others go wrong.
- So writing the element into the space only costs a number. Out.

**A space grown with Z: the field the cloud makes itself** (c/ks.c, py/ks.py). This is the Herman–Skillman step named as
"not done" in the first round.
- The method: a spherical, spin-polarized Kohn–Sham atom with Slater's exchange (α = 2/3, Kohn & Sham's value), no
  correlation, Numerov on a log grid, self-consistent. Hund's rule inside each open subshell.
- Z is the only input. It is not the rules: it imports Coulomb, Schrödinger and exchange, exactly as Thomas-Fermi did.
- **Sizes** (103 atoms, every occupied orbital at NIST's configuration, against Koga's Hartree-Fock): inner orbitals' ⟨r⟩
  median 1.002 (10–90%: 0.99–1.01); outer orbitals median 0.95 (0.94–1.03).
- **Energies:** first ionization energies (the cation's energy minus the atom's, 107 atoms) are 15% off NIST (median), the same
  as Hartree-Fock's Koopmans value, and against Thomas-Fermi-Latter's 41%.
- **Configurations:** for each element, the Madelung configuration and every move of one or two electrons between the four
  subshells round the last one were compared by total energy.
  - 57 of 108 are right, including 8 of the 20 exceptions (Cr, Cu, Nb, Mo, Ru, Pd, Ag, Au).
  - But 39 regular elements go wrong: Ti, V, Mn, Co, Ni, Zr, Tc, most lanthanides and actinides, Hf–Ir. The spherical
    spin-polarized field favours half-filled and filled d and f too much, which is the same bias that gets Cr and Cu right.
  - The same without spin polarisation: also 57 (§7.1).
- So the self-made field fixes the sizes and the energies, but not the configurations. **Side note only, not a target** (user,
  round two: "No, compare only to real data"). It is ordinary atomic physics, not the rules; the rules are compared only with
  the catalogues (NIST, Koga HF).
- Picture: pics/shells_hf_vs_ks.jpg. The top row is Hartree-Fock (the actual) for H, He, Li, C, Ne, Na, Ar, Fe, on one scale;
  the bottom row is the self-made field. Compare pics/shells_hf_vs_tfl.jpg, where Li's and Na's outer shells come out too large.

**Survivor: one space.**
- One fixed space with Z as a count gives the order (88 of 108, zero numbers).
- Sizes: nothing from the rules yet. They are compared only with the catalogues (NIST, Koga HF); the Kohn–Sham–Slater numbers
  above are a side note, not a target.
- Neither, nor any element-specific space tried, gives the 20 exceptions without breaking more than it fixes. That agrees with
  Schwarz (2010) and Meek & Allen (2002): which configuration wins is decided by small total-energy differences between
  configurations (exchange and correlation among the d and f electrons), at a scale the spectrum of a space does not carry.
- In the terms of the user's sentence "only the space determines the rest": the space determines the order. The rest (the
  sizes, and the configuration fine print) needs the cloud's own field, which in this theory has to come from the rules'
  dynamics. On the rules it does not settle yet (§4).

### 7.1 The self-made field without spin polarisation (POL=0, derived/ks_report_pol0.json)
- Each subshell is half up, half down, so Hund's rule is not put in.
- Again 57 of 108. 5 of the exceptions are right (Cu, Mo, Pd, Ag, Au), and 36 regular elements are wrong (Sc–Ni except V and
  Cr, Tc, Cs, Ba, most of the f block, W–Ir).
- So whether or not spin is polarised, the spherical self-made field decides configurations worse than the fixed space's order
  (88). The two choices only trade which elements go wrong.

## 8. Spin: where two per state could come from
Requirement: every state takes exactly two, at one energy, and the source must not be the twin sheets (they are the n + l
doubling). py/spin.py; runs js/batch5.sh.

| candidate | two per state? | clash? | verdict |
|---|---|---|---|
| the two directions of a way (the rays' own space, non-backtracking) | splits | – | out |
| the two orientations of a great circle | that is ±m | clashes with m | out |
| the 600-cell as SU(2) (the double cover 2I → I) | splits even and odd degrees | clashes with k | out |
| a two-component state carried along each link by the link's own SU(2) element | 2(k+1)² in total, but split far apart | – | out as it stands |
| the ray's polarity ± | – | annihilation | out |
| **the ray's charge ±1** (what steers it; the vacuum's rays have 0) | **two, measured equal** | none | **survivor, for the "two kinds"** |

- **Directions of a way.** By Ihara–Bass, each level a of the space gives two levels of the directed (non-backtracking) walk,
  the roots of μ² − aμ + q = 0 with q = 12. For the low levels, the bound ones (a > 2√q = 6.93), the two roots differ: 12 and 1
  for the lowest, 9.77 and 1.23 for the next. So the directions split each state into two different ones. They don't double it.
- **Great-circle orientations.** On the 600-cell a great circle is a closed line of 10 ways; its two orientations are a state's
  ±m. They are already counted.
- **The double cover.** The 600-cell's 120 points are the group 2I, the double cover of the icosahedral rotations. Dividing by
  −1 gives RP³ (§7: 1, 9, 25 …). So the double cover sorts the levels into even and odd degree, rather than doubling each.
- **Spinor on the links.** A two-component state, carried along each link by U(a⁻¹b), the link's own SU(2) element, is the
  discrete Dirac operator on S³. Its levels hold 2, 6, 12, 20, 30 and then 2, 6, …: the 2(k+1)² states of degree k come as
  j = l ± ½ halves of (k+1)(k+2) and k(k+1). That is exactly spin with its spin-orbit splitting (Camporesi & Higuchi 1996).
  But on the graph the two halves are far apart (9.71 against 3.71 for the 2p pair), more than the gap between levels. So it
  reorders the table. Making the split small needs a transport closer to the identity, which would be a chosen number. Out as it
  stands; recorded as the one candidate that gives the right count with a reason.
- **Polarity.** The electron is − polarity. A + partner at the same state would meet it and annihilate under /M.1. Out.
- **Charge** (XOR+XOR.ray: `charge: -1 | 0 | 1`, "what the vacuum makes has no charge", so a lit ray has ±1). Measured
  (derived/dyn_b5_*.json): an electron cloud lit with charge +1 against −1, Z = 10 on the 3-sphere nucleus, bounce:
  - the cloud: −427.3 against −426.4 at t 7, −154.5 against −152.8 at t 10, 0.19 against 0.18 at t 30;
  - the nucleus: 85.7 against 84.2 at t 14, 79.0 against 77.7 at t 30;
  - with no nucleus: −181.0 against −179.1 at t 10.
  - So the two charges are equal to 1–2%, and they are a label on the ray, not on the space, so there is no clash with the twin
    sheets. In a field of polarities they turn opposite ways (the charge's job), just as spin only shows in a magnetic field.
  - **What it does not give: "at most two".** The exclusion would have to come from the one-ray-per-way landing (merge or
    bounce: one ray of each kind per way), and no run here holds a cloud long enough to test it (§4).
- **Survivor: the charge ±1 as the two kinds of electron**, with the twin sheets left as the n + l doubling. It adds no rule.
  It is a reading, and the "at most two per state" half is untested.

## 9. The pole cost, looked for in the rules
§2.3 needs the 3-sphere's poles (|w| → 1) costlier than its equator (w → 0); only the sign matters. The user: "Find it in
the rules". So it was measured, not set.

**Setup** (js/atom.mjs, PERV=1; js/batch3.sh and batch4.sh). Every point of the nucleus space lit + (Z = 120), no electron,
no trade on the edited space.
- Per 600-cell point, on its own ways, every tick: net +, the vacuum's lit share and the vacuum's folds (unlit twin).
- 16 runs: one 3-sphere and two (S3x2) × merge and bounce × charge 1 and 0, with every way lit (b3) and one way in four (b4).

**What the gluing does.** The S³ is glued into the lattice by direction (xyz), so both poles (xyz → 0) are placed at its centre.
- They meet the lattice on 2.5 ways (one sphere) or 0 (two), against 30 or 18 at the equator.
- **So the rules' only built-in pole/equator difference is the gluing itself.** In every run the vacuum's activity follows it:
  on one sphere, more lit and more folds at the poles (correlation with w² +0.8 and +0.3); on two spheres, slightly less (−0.3).

**Every way lit (b3):** nothing moves on the sphere's own ways (a lit way takes nothing more). There is no cost to read.

**One way in four (b4):** + moves along the sphere. Two readings of "cost" give opposite signs:

| reading of cost | runs where the poles are costlier | Madelung order through 7p, with the measured profile put in |
|---|---|---|
| **loss rate** from t 10 to t 30 (a costly point loses faster) | 8 of 8 | 3 of 8 (S3 merge q1, S3x2 merge q1, S3x2 bounce q1); the q0 runs fail at 4f or earlier, and S3 bounce q0 at 3d |
| **what is held** at t 40 against what was lit, read as the ground state of −A + V (a costly point holds less) | 1 of 8 (S3 merge q0) | 1 of 8; the other 7 give 1s 2s 3s 2p … (the wrong order of §2.3) |

What happens (per shell of |w|, S3x2 bounce charge 1, share held against what was lit):
- t 5–20: the equator loses first and the poles gain (2.2× at t 10, against 1.2× at the equator). The + flows towards the poles.
- t 20–40: the poles give some back, faster than the equator loses (loss rate 0.037 against 0.018 a tick), but at t 40 they still
  hold more (1.00 against 0.84).
- So the poles end up holding more and losing faster. Whether that is "costlier" depends on which you call cost.
- Lattice ways and w² are 93% correlated here, so the run cannot say whether it is the axis or the gluing that does it.

Picture: pics/poles_b4_S3x2_bounce_q1.webm and pics/poles_b4_S3x2_bounce_q1_strip.jpg (t 6, 20, 40).
- The nucleus sphere is seen side-on, axis upright: poles top and bottom, equator across the middle.
- Each point is drawn by the share of its + it has lost (the deficit). Counted look, every tick from the first that has a
  picture, no blank frames.
- Early, a bright band across the equator is the equator emptying first. Late, the deficit is nearly even, and slightly
  stronger at the poles, as they give back what flowed in.

**Result: not found.** The rules do make the poles differ from the equator, through the gluing. But the sign depends on the
reading: the loss rate says costlier, what is held says cheaper, and only three of the 16 runs give the full order under even
the favourable reading. Nothing is to be implemented. What is needed is a reading of "the cost of a point of the nucleus space"
from the rules: is it how fast a point loses, or how much it holds once settled? This is a question for the user.

## 10. What is put in now, counted again
- **Order:** one space (twin 600-cell), Z as a count, the pole sign. That sign is still put in (§9), and the factor 2 is a
  reading (charge ±1, §8) whose "at most two" half is untested.
- **Sizes and energies:** nothing from the rules yet; compared only with NIST and Koga HF (the Kohn–Sham–Slater side note is not a target).
- **Exceptions:** nothing tried fixes them without breaking more.
- **Per element:** still only Z. No element-specific space survived.

## 11. Questions only the user can answer
(Answered in round two, see §12.)
1. **The pole cost.** For the nucleus space, is a point's cost how fast it loses polarity (the loss rate: poles costlier, the
   right sign in 8 of 8 runs) or how much it holds once settled (what is held: poles cheaper, wrong sign in 7 of 8)? And should
   the nucleus sphere be glued with its axis along the lattice's radius (poles at the centre, as now), or some other way? Both
   change the sign.
2. **Spin as the charge.** Is "an electron's two kinds are its charge ±1 (which way it turns in a field), and at most one of
   each lands on a state" an acceptable reading? Or must the two come from the space, where the only candidate that counts right
   (the link-carried two-component state) needs a chosen size for its spin-orbit split?
3. **Sizes from a field the rules don't yet make.** Answered in round two: "No, compare only to real data" (§12).

## 12. Round two: the level order from the dynamics alone, with no pole or axis named
The user, round two (spec/answers.md, "Elements round two"):
- poles: "Premute, but nothing specific to identify them, its just dynamics";
- spin: "Permute further";
- size target: "No, compare only to real data" (applied in §7 and §10: the Kohn–Sham–Slater numbers are now a side note).

**Setup** (js/modes.mjs, js/batch6.sh; 160 runs). Nothing is labelled.
- The twin 600-cell (240 points) is glued in five ways:
  - `radial`: as before, by |xyz| and then direction;
  - `rot1`, `rot2`: the same after a random 4D rotation, so whatever ends up at the middle is no particular point;
  - `shuffle`: points onto the ball at random;
  - `shell`: onto a spherical shell of lattice points, at random, with nothing at the middle.
- Every point is lit + (one way in four) by a fair coin. That gives 16 different starts per gluing, with no point named.
- Both landings (merge, bounce). No electron, no trade on the edited space. 40 ticks.
- The net + on each point's own ways is recorded every tick, on both sheets.

**Readings** (py/modes.py → derived/modes.json; py/modes_null.py → derived/modes_null.json):
- **families.** The polarity is split into the 600-cell's own harmonic families: degree k = 0…4 (the eigenspaces of its graph,
  so no point is needed) times the twin parity (sheets alike +, opposite −). For each family: its decay rate (t 8–38) and what
  it holds at t 40.
- **local.** Every tick's step is fitted by v′ = a v + b A v + g T v − V∘v, with one V per point. V is the dynamics' own cost of
  each point, in units of the link term b. Fit R² 0.91–0.95 (shell 0.63–0.79).
- **held.** V_held = −log(held at t 40 / held at t 5), pooled over the starts.
- For V (local and held): its degree-2 part x^T Q x. Q's most separate eigen-direction is the axis the data picks, and the sign
  says whether its poles are costlier. The order of −A_twin + diag(V) is then read about that axis, as in §2.3. The structure is
  tested against 300 shuffles of V over the points.

**Families: the dynamics does not order the states by k.**

| gluing | landing | families, slowest decay first |
|---|---|---|
| radial | bounce | 0+ 0− 2+ 4+ 4− 1+ 2− 1− 3+ 3− |
| radial | merge | 3+ 1+ 4+ 0+ 2+ 2− 4− 0− 1− 3− |
| rot1 | bounce | 0− 0+ 2+ 4+ 2− 4− 3+ 1− 1+ 3− |
| rot2 | bounce | 0− 0+ 2+ 4+ 4− 2− 3+ 1+ 1− 3− |
| shuffle | bounce | 0− 0+ 2+ 4+ 4− 2− 3− 3+ 1+ 1− |
| shell | bounce | 0− 0+ 2+ 4+ 2− 4− 1+ 3− 3+ 1− |

The twin space needs 0± 1± 2± 3± 4±, each k before k + 1.
- With bounce, every gluing instead keeps **even k (0, 2, 4) before odd k (1, 3)**. Even k are the patterns alike at
  antipodal points, the functions on RP³, the 600-cell divided by −1 (§7, §8). Rays go straight along great circles, which
  join antipodes, so even patterns survive.
- With merge, the twin parity comes first (all + families before the − ones, except radial's 0−), and k is mixed.
- So the k order, the part of the counting that §2 takes from the space's spectrum, is not what the rules' dynamics does with
  the space. Rough patterns do not decay faster: transport here is not diffusive (as §4.3 said).

**The pole/equator split, from the data's own axis:**

| gluing | landing | local: sign, p(structure) | held: sign, p(structure) | Madelung (local / held) |
|---|---|---|---|---|
| radial | bounce | − , 0.00 | + , 0.05 | 2 / 19 |
| radial | merge | − , 0.00 | + , 0.04 (split p 0.02) | 2 / 19 |
| rot1 | bounce | − , 0.00 | + , 0.91 | 2 / (19, noise) |
| rot1 | merge | − , 0.07 | − , 0.60 | 2 / 2 |
| rot2 | bounce | − , 0.00 | − , 0.11 | 2 / 2 |
| rot2 | merge | − , 0.29 | − , 0.01 | 2 / 2 |
| shell | bounce / merge | − , 0.87 / 0.96 | + , 0.86 / 0.84 | (noise) |
| shuffle | bounce / merge | + , 0.48 / − , 0.99 | + , 0.81 / 0.83 | (noise) |

- **Where the gluing has a structure (radial, rot), the local cost has a real degree-2 part** (p ≈ 0 in 4 of 6, against
  shuffled V). Its axis is the one the gluing makes: |w| 0.99 for radial, a tilted one for rot. Its sign is **always −:
  the found poles are cheaper**, which gives the wrong order (1s 2s 3s 2p …).
- The held cost is weaker: beyond noise only for radial (sign +, the Madelung order) and rot2 merge (sign −, wrong).
- Shell and shuffle gluings have no structure in either reading. That is as it should be: with nothing at the middle, nothing
  picks an axis.
- (A per-start held sign, also in modes_null.json, is not usable: with half the points unlit at t 5, it mostly measures the
  coin.)
- Picture: pics/modes_cost_by_gluing.jpg. Rows: bounce, merge. Columns: radial, rot1, rot2, shuffle, shell. Each is the held
  cost on the nucleus sphere, side-on about the axis the data picks (vertical), in the counted look; bright = costly.
  - Radial shows bright poles and a dark equator band: the one case where the right sign is beyond noise.
  - The others show patches with no axis.

**Result.** From the dynamics alone, with nothing named:
- the space's states are not ordered by k (even k survive longest);
- where an axis emerges (from the gluing), its sign is the wrong one under the reading with the clearer structure, the local
  generator;
- the right sign appears only in the held reading of the radial gluing (p 0.02–0.05).
- No gluing gives the Madelung order robustly. The order still comes from the space's graph spectrum, plus a sign put in.

## 13. Spin, further
**The discrete Dirac candidate: can its split come from the rules?** (py/spin_split.py → derived/spin_split.json)
- The two-component state is carried along each link by U(a⁻¹b)^s, with s = 1 the link's own SU(2) element and s = 0 no
  carrying, on the twin space with the §2.3 pole split δ.
- Each eigenstate is named by the s = 0 subshell it overlaps most. Madelung holds while the names come in order and each
  subshell is whole (2(2l+1)).

| δ | s = 0 | s = .05 | s = .1 | s = .2 … 1 |
|---|---|---|---|---|
| .05 | 19 | 2 | 2 | 1 |
| .3 | 19 | 2 | 2 | 1 |
| .9 | 19 | 6 | 6 | 1 |

- The split is already too big at s = .05: 2p's j = 3/2 and 1/2 halves straddle 3s. Only s ≲ .03 keeps the order.
- The rule-given values tried both fail at 1s or 2p: s = 1 (the link's whole element) and s = .881 (the charge's steering turn
  on the nucleus, one way round at a 600-cell point, 63.4° against the link's 72°).
- So nothing in the rules gives a small enough split. **Out.**

**Charge ±1: "at most one of each per state", read from the rules.**
- /M.1 (XOR+XOR.ray) compares only polarity: `if a.polarity == b.polarity` → both bounce (or merge, by landing), whatever the
  charge.
- A way holds one ray (`holds: 'one'`). Field.ts caps the sum over all kinds on a way at 1, and its landing room is
  1 − (all kinds).
- So two − rays of charge +1 and −1 compete for the same room on every way, exactly as two of the same charge do. The charge
  gives no second slot.
- **"At most one of each" is false in the rules as written; the rules give "at most one" (per way).** No run is needed for
  this, since the meeting and the room never read the charge. It was not run (nothing holds a cloud yet, §4, and hyd/ §16 had
  not landed).
- So charge ±1 is two equal kinds (measured, §8), but not two places. **Out as the source of the factor 2.**

**Result: no source of spin survives.** Every candidate either splits the state (way directions, Dirac with a rule-given
transport), is already counted (circle orientation = m; double cover = even/odd k), annihilates (polarity), or shares one slot
(charge). The factor 2 stays put in.

## 14. What is put in now, after round two
- **Order:** the space's graph spectrum (twin 600-cell; the k order is not what its dynamics does, §12) plus the pole sign.
  The dynamics gives the right sign only under one reading and one gluing (§12).
- **Factor 2:** put in. No candidate survives (§13).
- **Sizes, energies:** nothing from the rules. Compared only with NIST and the Koga HF tables (the user, round two).
- **Per element:** Z only.

## 15. Questions only the user can answer
1. **Rays go straight, so the space's even patterns outlive its odd ones** (§12). Should the twin 600-cell's levels be read from
   the space's graph (which gives the Madelung counting), or from what the dynamics keeps (which gives even k first, like RP³,
   and no shell counting)?
2. **The factor 2.** The rules give one ray per way whatever the charge. Is a second slot per way for the opposite charge
   (a `holds` reading by charge) something to try, or must two per state come from the space?

## 16. Round three: shape against dynamics, looking for where they agree
The user, round three (spec/answers.md, "Elements round three"): levels from the shape or from the dynamics, "Permute"; spin
from a slot per charge or from the space, "Permute".

**Why the two disagree.** Rays go straight along the nucleus space's great circles, and on S³ a great circle joins antipodes.
So what a ray carries round comes back alike at opposite points, and the patterns even under x → −x (degree k even) outlive
the odd ones (§12). The shape orders by k; the dynamics sorts by parity first.

**Permuted spaces** (js/modes.mjs GRAPH=rp3, js/batch8.sh, 120 runs; py/rp3.py, py/modes2.py → derived/modes2.json).
- The setup is the same as §12: coin-lit, nothing named, radial and shuffled gluings, both landings, 10 starts each.
- Agreement is τ, Kendall's rank correlation between the dynamics' order (slowest decay first) and the shape's (highest graph
  level first): 1 means the same order, 0 unrelated.

| space | its levels (shape) | τ shape against dynamics | the real periodic table from it |
|---|---|---|---|
| one 600-cell (S³) | 1, 4, 9, 16, 25 | +0.20 to +0.40 (even k first: 1, 25, 9, 4, 16) | Fock: 27 of 108 (§2) |
| twin 600-cell (§2, §12) | 1, 1, 4, 4, 9, 9, … | (§12: even k first with bounce; + sheet first with merge) | 88 of 108 with the sign |
| **RP³ = S³/±1** (60 points; antipodes are one point, so a great circle closes in half) | 1, 9, 25 (k = 0, 2, 4), then k = 6 as 9 + 16 | **+0.40 to +0.80** (radial bounce: 1, 9, [9 of k 6], 25, 16) | periods 2, 18, 50: only H, He |
| twin RP³ (120 points) | 1, 1, 9, 9, 25, 25 | −0.07 to +0.69 | noble gases at 2, 4, 22, 40 (real: 2, 10, 18, 36): only He |

- **On RP³ the dynamics and the shape agree best**: with nothing to sort by parity, the order follows the level. But RP³ has
  only even k, so it counts 1, 9, 25 and the table comes out wrong from lithium on.
- **The twin 600-cell counts right, and the dynamics disagrees.**
- **The twin parity as Demkov–Ostrovsky's r → R²/r.** With merge, the dynamics on the twin space sorts by that parity before k
  (§12). A space where the parity dominates (a twin link stronger than the gaps) gives all of one sheet before the other:
  1, 4, 9 … then 1, 4, 9 …, not the interleaved 1, 1, 4, 4. Out.
- **Levels from what is kept across several electrons** (hyd §13–16, levels_by_graph.json). The ladder is of the nucleus's
  held charge: three or four rungs, stepped down one per electron, and back to the top with hand-back (hyd §16.3). It counts
  rungs of one quantity, not states with their multiplicities, so it cannot give 2, 8, 8, 18. Out as a source of the counting.
- **Free numbers:** none were added in any of these. All the spaces are regular graphs with no chosen length.

**Result: no space found where shape and dynamics agree and the table comes out.**
- RP³ makes them agree but counts wrong.
- The twin S³ counts right but its dynamics disagrees.
- The two requirements pull opposite ways for the same reason: straight lines close at antipodes.
- Kept as is: the order from the twin 600-cell's shape plus the sign (§14).

## 17. Spin: a slot per charge, and two per state from the space
**A. A slot per charge (rule reading; field level, scratch).**
- What the rules do now. Read from the rules' own landing table (Reading.ts, which builds the field's table from the rays'
  World): same polarity merges and **charges add**, e.g. (−, −1) + (−, +1) → (−, 0); opposite polarity annihilates. So two
  electrons of opposite charge on one way leave one ray of charge 0.
- The reading, `SLOT=charge`, in my editor worktree only (physics.orbitmines.com/physics/Field.ts; the clean copy before it
  is at /tmp/claude-1000/s/682900924797/scratchpad/Field.pre_slot.ts):
  - a way holds one ray of each charge (−1, 0, +1), and the landing table acts only within a charge;
  - every other rule reads a way as one ray of its mix, the existing `holds: 'many'` wrapper.
  - The rays level (World.ts) keeps one ray per way in single per-way arrays, so the reading exists only on the field.
- Runs (js/batch7.sh, derived/dyn_s7_*.json; 13³ box, on edited spaces so both runs steer the same way):

| test | rules as written | slot per charge |
|---|---|---|
| vacuum, lit share at t 10 / 20 / 40 | .1289 / .1319 / .1336 | identical (the vacuum's rays all have charge 0) |
| two crossing − shells, **same** charge (+1, +1): − left at t 9 / 10 / 12 | 2597 / 1682 / 752 | 3432 / 2393 / 1221 |
| two crossing − shells, **opposite** charge (+1, −1): − left at t 9 / 10 / 12 | 2545 / 1619 / 741 | **3562 / 2576 / 1566** |
| opposite over same | 0.98 / 0.96 / 0.99 | **1.04 / 1.08 / 1.28** (t 15: 1.84) |
| Z = 10 cloud on the 3-sphere nucleus (merge landing), cloud at t 10 / 14 | −128 / −5.0 | −136 / −5.9 |
| nucleus at t 14 / 40 | 37.0 / 9.5 | 45.0 / 12.4 |

- **It does what was asked.** Opposite charges keep 8–84% more than same charges once their rays cross. In the rules as
  written, the two are equal or opposite is slightly less, since the merge cancels their charge.
- **What it costs and changes:**
  - **The user's "only ever one ray per way" (spec 2026-12-25)** becomes "one ray of each charge per way": up to three.
  - **Charge on landing:** conserved, where the rules as written cancel it (critic round 1 found "charge not conserved"; this is
    one place it is lost).
  - **Charged rays against the vacuum:** they no longer merge with the vacuum's same-polarity rays on landing, so a single shell
    keeps more as well (t 8: 3110 against 2693).
  - **Vacuum:** unchanged.
  - **The cloud still does not hold** on a nucleus (gone by t 14 either way), so "at most one of each per state" can only be
    tested per way, as here. No state of a held cloud exists yet. hyd §16's hand-back nucleus holds its + but no cloud.
  - **Rays against field:** the rays cannot run it. Rays = field would need World.ts to keep a second (and third) ray per way,
    and Reading.ts's one-hot landing table to allow two results.
- Film: pics/slot_same_vs_opposite.webm, every tick from t 7 (14 frames), and pics/slot_same_vs_opposite_strip.jpg (t 8, 10,
  12). Both show, in the counted look on the middle plane, the − the opposite-charge run keeps beyond the same-charge run: the
  room the second slot gives. It is spread over the whole box rather than sharp.

**B. Two per state from the space** (py/spin_space.py → derived/spin_space.json).

| candidate | count | verdict |
|---|---|---|
| two ways on every link (the space's links doubled) | points: adjacency 2A, same levels, no second state. Ways (non-backtracking): levels 23, 18.1 (4), 10.8 (9)… once each; the layer-opposite modes only reverse (±1, 1320 each) | out |
| the twin sheets | already the n + l doubling | out (§8) |
| orientations, double cover, link-carried SU(2) | §8, §13 | out |
| **two unjoined copies of the twin space** | every level exactly twice: 2, 2, 8, 8, 18, 18, 32, 32 | counts right, no number |

- The copies count right only because nothing joins them. Glued into one lattice, they are joined through it, and whatever
  splits each pair would come from the gluing. That was not run, so it is a counting-level candidate only. It is also a second
  doubling of the space with no reason in the rules beyond "two".

**Survivor.**
- **Measured on the rules: only the slot per charge.** It gives opposite charges room together where same charges don't,
  but it departs from one ray per way and exists only on the field.
- **At the counting level: only two unjoined copies,** untested in a run.
- So more than one candidate is still standing, at different levels, and nothing was implemented: a question for the user (§19).

## 18. What is put in now, after round three
- **Order:** the twin 600-cell's shape plus the pole sign. No space found where the dynamics agrees and the table comes out.
- **Factor 2:** either a slot per charge (a rule reading, field only, measured to give room for opposite charges) or two
  unjoined copies of the space (counting only). Neither is adopted.
- **Comparison:** only with NIST and Koga's HF tables.
- **Free numbers:** none added this round.

## 19. Questions only the user can answer
1. **The factor 2.** Two candidates stand:
   - (a) a slot per charge: up to one ray of each charge per way. It conserves charge on landing and gives opposite charges
     room together, but it breaks "only ever one ray per way" and the rays can't run it yet;
   - (b) two unjoined copies of the nucleus space: it counts exactly two per state, from the space, but the copies have no
     reason beyond "two", and it is untested in a run.

   Which (or neither) should be built further?
2. **Agreement against counting.** RP³ is where shape and dynamics agree, but it counts 2, 18, 50. The twin S³ counts the
   table, but its dynamics disagree. Should the level order be allowed to come from the shape alone (as now), or is
   agreement required, which no space tried gives?

## 20. Round four: the factor 2, both candidates built further
The user, round four (spec/answers.md, "Elements round four"): the factor 2 "Both", agreement "Permute further". Raw runs are
in ~/Desktop/orbitmines/scratch-elements-pics/derived/modes/ (r_*, rH_*, rC_*, rCH_*, rP_*, fH_*, fC_*, hF_*). Summaries are in
derived/modes3.json and copies.json.

Two engine states were used. Both are worktrees, not committed:
- **elem-wt:** editor fd835af8 + hyd's Field.s12 diff + my SLOT reading.
- **elem-wt16:** fd835af8 + hyd/main16.diff: hand-back, plus the noisy steering on joined ways.

js/modes.mjs now takes:
- LEVEL=rays: runs the World itself, reading each way's ray as ±1;
- EDITOR_WT: which engine;
- kind S3x4: two unjoined copies of the twin space;
- TWIST: other joins between the sheets;
- WSEED: the world seed;
- ABS: the world's own net, not lit minus unlit.

### 20.1 (a) A slot per charge, on the rays: not built
- **The rays engine has one ray per way, structurally.** Kernel.ts compiles the rules into kernels over per-way lists
  (`active`, `polarity`, `charge`, `arriving`, `arriving_charge`), each one number per way. Landing writes
  `active[r] = min(arriving[r], 1)` and each carried field from the summed arrivals (Kernel.ts line 247).
  - A slot per charge needs three of each of those lists per way.
  - It also needs every rule's kernels (meeting, steering, creation, hand-back) to say which slot they read and write.
  - And Reading.ts would need a landing table that allows two results, since the field's tables are read off the rays.
  - That is an engine change of every kernel, not a reading.
- **Emulating the slots with the space was considered and rejected.** The idea: three parallel ways per link, one layer per
  charge. It fails on the rules themselves:
  - creation lights every dark way round a point, so it would light all three layers with charge 0;
  - steering picks the next way round by direction, and parallel ways have the same direction, so a ray would hop layers;
  - meeting would then never cross charges, which is not the field reading.
- **So rays and field cannot be compared for (a).** It stays field only (§17). Its cost against one ray per way stands as
  measured there:
  - up to three rays per way;
  - charge conserved on landing where the rules cancel it;
  - charged rays no longer merge with the vacuum's;
  - vacuum unchanged;
  - rays ≠ field until the engine change is made.

### 20.2 (b) Two unjoined copies of the twin space, glued into one lattice
- Both copies (4 sheets, 480 points) are glued into the same lattice. Each twin pair is joined within itself, and nothing joins
  the copies except the lattice.
- Copy A takes the inner two shells of the ball and B the outer two, under both gluings (radial; shuffled within each shell).
  **So A and B are never placed alike.**
- Coin-lit, 40 ticks. Rays: 16 starts, without and with hand-back. Field: 8 starts.
- For each of the twin's lowest families, compare the decay rate of the copies' sum (A+B) and difference (A−B). The noise is
  read from two halves of the starts (py/copies.py).

| run | family 0 (1 state): split / noise | family 1 (1): split / noise | family 2 (4) | family 3 (4) |
|---|---|---|---|---|
| rays, radial | −0.045 / 0.003 | +0.077 / 0.028 | +0.019 / 0.014 | −0.019 / 0.013 |
| rays, shuffled | −0.053 / 0.007 | +0.135 / 0.016 | +0.009 / 0.006 | +0.015 / 0.005 |
| rays + hand-back, radial | +0.127 / 0.005 | +0.041 / 0.029 | −0.001 / 0.010 | −0.002 / 0.009 |
| rays + hand-back, shuffled | +0.046 / 0.022 | +0.001 / 0.013 | +0.015 / 0.007 | −0.010 / 0.008 |
| field, radial | −0.022 / 0.002 | +0.071 / 0.002 | +0.014 / 0.203 | +0.002 / 0.021 |
| field, shuffled | −0.033 / 0.002 | +0.078 / 0.006 | −0.027 / 0.017 | −0.039 / 0.026 |

- **The lowest pairs do not survive being joined through the lattice.** Families 0 and 1 (1s, 2s) split by at least twice the
  noise in 10 of 12 cases: family 0 in all 6, family 1 in 4 of 6. Family 1 stays within noise only with hand-back on the rays.
- The four-state families (2p/3s, 3p/4s) split by about one to two times the noise. That is not resolved either way.
- So the count per level under the rules is not 2, 2, 8, 8 at the bottom: the first two levels come apart.
- Part of the split may be placement (A inner, B outer). A gluing that places the copies alike was not found within the
  lattice's ball: one copy is always nearer the middle.

### 20.3 "At most one of each per state", with something that holds
- **Setup:** hand-back (elem-wt16), nothing lit, the rays, 120 ticks, 8 world seeds. On the twin space (plain and antipodal
  twist) and on the two copies, the closed spaces build their own + from the vacuum (mean 4.4 of 13 ways a point from t ≈ 20,
  steady).
- **What fills** (derived/modes3.json, "fill"; per state, t 80–120):
  - the even fill (family 0) dominates;
  - beyond it, **the smooth states fill least and the rough states most.** On the twin: 2p/3s-like and 3p/4s-like families
    about 1.5 a state, the roughest 9–18 a state.
  - Filling order against the shape: τ −0.49 to −0.56, so roughly reversed.
- **Copies:** A and B fill differently. A carries a large sheet imbalance (family 1: 239 against 1.4); the families above it are
  equal within a factor ~1.5.
- **So no state fills up to a capacity.** The + spreads over every family, most on the roughest. "At most one of each per state"
  has nothing to act on: there is no state that is full, for one copy or charge or the other.
- Film: pics/fill_handback_twin.webm and pics/fill_handback_twin_strip.jpg (t 10, 40, 120). Sheet 0 of the twin is seen
  side-on, drawn by the + built beyond the sheet's mean, counted look, every tick from the first with a picture (120 frames).
  The pattern is a few broad patches that move. No shell-like shape forms.

**Survivor for the factor 2: none.**
- (a) cannot run on the rays without an engine change of every kernel.
- (b) loses its lowest pairs once glued into the lattice.
- Neither has a state that fills, so exclusion cannot yet be tested.

## 21. Round four: agreement, permuted further
Families are the eigenspaces of each nucleus graph. τ is the agreement between the dynamics' order and the shape's
(py/modes3.py), on all 17 levels of the twin.

| space / reading | τ (decay order against shape) |
|---|---|
| twin, rays, no hand-back (radial / shuffled) | −0.32 / +0.10 |
| twin, rays, hand-back | −0.75 |
| twin, field, hand-back + noisy steering (radial / shuffled) | +0.15 / +0.16 |
| twin with the antipodal join (x to −x), rays | −0.24 / −0.25 |
| twin with the join x to g·x, g a smallest rotation (order 10), rays | −0.15 / −0.09 |
| twin, rays + hand-back, antipodal join | −0.53 |
| RP³, rays (one sheet / two) | 0.00 / −0.56 (field, §16: +0.40 to +0.80) |
| filling with hand-back (unlit; twin, antipodal twin, copies) | −0.32 to −0.60 |

- **Other joins between the sheets** (py/twist.py): x of one sheet to g·x of the other, for g of every order in the 600-cell.
  - Their shape is the same as the plain twin's for every g: the levels are a_k ± 1 with the same multiplicities, since
    multiplying by g commutes with the graph.
  - So the counting is kept, and only the dynamics could differ. It doesn't help: τ −0.25 to +0.10.
- **The rays and the field order the families differently.**
  - The field keeps the four-state families first (hand-back + noisy) or the even k (§12).
  - The rays keep the roughest patterns longest, more so with hand-back (τ −0.75), and the filling is reversed too.
  - In terms of H = −A, the rays favour the costliest states. The space read from the bottom (600-cell: 4, 16, 9, 36, 25)
    is not the table either.
- **Quotients other than RP³** (lens spaces, §7): their shapes already break the (k+1)² counting, so they cannot give the table
  whatever their dynamics. They were not run.
- **Hand-back changes what is kept,** most on the rays (τ from −0.32 to −0.75). It moves the order away from the shape, not
  towards it.
- **Free numbers added:** none.

**Result: no space, join or reading tried gives the counting from the dynamics.** The best agreement is still RP³ on the field
(+0.8), which counts wrong. The twin S³ (the one that counts the table) gets −0.75 to +0.16 across rays, field and hand-back.

## 22. What is put in now, after round four
- **Order:** the twin 600-cell's shape plus the pole sign, as before. The dynamics of the rules (rays or field, with or without
  hand-back, any join tried) do not order its states that way.
- **Factor 2:** put in.
  - The slot per charge needs an engine change to run on the rays.
  - The two copies split at the lowest levels once glued in.
- **Comparison:** only with NIST and Koga's HF tables.

## 23. Questions only the user can answer
1. **The slot per charge on the rays needs every kernel to keep up to three rays per way** (Kernel.ts lists, landing, Reading.ts
   tables). Should that engine change be made, knowing it ends "one ray per way"? Or is (a) dropped?
2. **The copies split at the lowest levels when both are glued into the lattice.** Part of that may be that one copy always sits
   nearer the middle. Is there a gluing you intend for two copies (for example, both onto the same lattice points, one per
   sheet of ways)? Or is (b) dropped?
3. **The rays and the field keep different states** (rays: the roughest; field: the four-state families or even k). Which level
   should the agreement be judged on? The standing rule says they must agree, and here they don't, even before the shape is
   compared.

## 24. Round five: the slot dropped; the two copies with symmetric gluings; agreement judged on the rays
The user (spec/answers.md, "Spin slot, two copies, hand-back form"):
- slot per charge, "Drop it": one ray per way stays everywhere;
- two copies, "Permute gluings";
- standing rule: the rays are the rule and the field must follow them, so the levels are judged on the rays.

**The slot is dropped.** The scratch `SLOT=charge` edit is reverted in elem-wt (Field.ts restored from the pre-edit copy). §17A
and §20.1 stay as the record of what it did.

### 24.1 Two copies, glued so neither is nearer the middle
- js/copies.mjs and js/batch11.sh. Raw runs: ~/Desktop/orbitmines/scratch-elements-pics/derived/modes/c_*, cH_*, cF_*.
  Summary: derived/copies.json.
- Each copy-sheet vertex keeps its own 13 ways: its sheet's 12 links and its twin link. Straight-on pairing is within its own
  copy-sheet.
- The gluings:
  - `radial`: A inner, B outer (§20, redone);
  - `interleave`: the inner 240 points alternate between A's and B's first sheets in order of radius, the outer 240 between
    their second sheets;
  - `mirror`: B is A reflected through the middle. A takes one of each pair of opposite lattice points, B the other, so the
    two copies are placed exactly alike;
  - `samepts`: B sits on A's own 240 points, its vertices relabelled at random per sheet. Every point carries the ways of both
    copies.
- Coin-lit, 40 ticks. Rays: 16 starts, without and with hand-back (elem-wt16). Field: 8 starts.
- Decay rate of the copies' sum (A+B) against their difference (A−B), family by family. The split is sum − difference; the
  noise is from two halves of the starts.

| level | gluing | 1s family: split / noise | 2s family: split / noise | 2p/3s (4) | 3p/4s (4) |
|---|---|---|---|---|---|
| rays | radial | −0.064 / 0.012 | +0.025 / 0.020 | +0.015 / 0.017 | −0.018 / 0.009 |
| rays | interleave | +0.117 / 0.005 | +0.129 / 0.022 | +0.002 / 0.021 | +0.008 / 0.009 |
| rays | **mirror** | **+0.052 / 0.013** | **+0.113 / 0.015** | −0.003 / 0.007 | +0.006 / 0.009 |
| rays | samepts | +0.050 / 0.006 | +0.056 / 0.002 | −0.003 / 0.007 | +0.022 / 0.005 |
| rays + hand-back | radial | +0.126 / 0.030 | +0.007 / 0.011 | +0.008 / 0.005 | −0.001 / 0.007 |
| rays + hand-back | interleave | −0.018 / 0.037 | +0.062 / 0.028 | −0.007 / 0.010 | +0.009 / 0.008 |
| rays + hand-back | mirror | +0.066 / 0.022 | +0.076 / 0.032 | −0.010 / 0.014 | −0.007 / 0.008 |
| rays + hand-back | samepts | +0.141 / 0.029 | +0.127 / 0.008 | +0.011 / 0.007 | −0.027 / 0.006 |
| field | radial | −0.022 / 0.002 | +0.057 / 0.007 | +0.012 / 0.259 | −0.008 / 0.017 |
| field | interleave | −0.036 / 0.001 | −0.015 / 0.011 | −0.062 / 0.166 | −0.111 / 0.005 |
| field | mirror | −0.024 / 0.003 | −0.015 / 0.002 | −0.056 / 0.022 | −0.089 / 0.011 |
| field | samepts | +0.005 / 0.004 | −0.085 / 0.016 | −0.002 / 0.005 | +0.041 / 0.005 |

- **On the rays the 1s and 2s pairs split in every gluing.**
  - In each of the 8 ray settings, at least one of the two splits by twice the noise or more.
  - **Mirror splits both, although the copies are placed exactly alike.** So the split is not placement. It is the copies'
    coupling through the lattice.
  - On the rays the sum decays faster than the difference in 14 of 16 cases. The sum carries net + that the lattice drains;
    the difference does not.
- The four-state families mostly stay within one to two times the noise on the rays. The exceptions are samepts' 3p/4s family
  (4×, both with and without hand-back) and radial's 3p/4s family (2×).
- **The field disagrees with the rays in sign** (mirror: the difference decays faster on the field, the sum on the rays). By the
  standing rule, that is a field to fix, not a reading. It is the same gap the hydrogen agent is on (hyd/ §17–19).
- Film: pics/copies_mirror.webm (37 frames, every tick from the first with a picture) and pics/copies_mirror_strip.jpg
  (t 6, 20, 40, top to bottom).
  - Each copy's first sheet is seen side-on, copy A left and copy B right, on one scale, counted look, mean over the 16 starts.
  - At t 6 the two look alike. By t 20–40 they carry different patches, and one copy keeps more. They come apart although they
    are placed as mirror images.

**Result: (b) does not survive.** No gluing tried keeps the lowest pairs together on the rays. With the slot dropped, **the factor
2 stays put in.**

### 24.2 Agreement, judged on the rays
Under the standing rule, the rays decide. The ray results are in §21 (they are unchanged; the field figures there are now a
field to fix):

| space | τ on the rays |
|---|---|
| twin 600-cell (radial / shuffled) | −0.32 / +0.10 |
| twin + hand-back | −0.75 |
| twisted twins (antipodal; order-10 rotation) | −0.25 to −0.09 |
| RP³ (one sheet / two) | 0.00 / −0.56 |
| filling with hand-back | −0.32 to −0.60 |

- So RP³'s agreement (+0.4 to +0.8, §16) was the field's. On the rays it is 0.00 (one sheet) and −0.56 (two sheets).
- On the rays, no space agrees with its shape. The twin even tends to the reverse with hand-back: the costliest states are kept
  and filled most.
- **The order of the table therefore still comes from the shape alone** (twin 600-cell plus the pole sign). The rays do not
  produce it.

## 25. What is put in now, after round five
- **Order:** the twin 600-cell's shape plus the pole sign. The rays' dynamics on that space keep a different order (§24.2).
- **Factor 2:** put in. The slot is dropped (user); the two copies split at 1s and 2s on the rays in every gluing (§24.1).
- **Per element:** Z only.
- **Comparison:** NIST and Koga's HF tables only.
- **Free numbers added since round one:** none.

## 26. Questions only the user can answer
1. **The factor 2 has no source left in the rules or the space.** Every candidate is out: way directions, circle orientations,
   the double cover, the link-carried SU(2), polarity, charge, a slot per charge, two copies. Should it stay put in by hand for
   now, the way the pole sign does? Or is there another picture of the electron's two kinds to try?
2. **On the rays, the twin space's dynamics keep its states in a different order from its shape** (τ −0.75 to +0.10). The table
   needs the shape's order. Is "the order comes from the shape, the dynamics doesn't reproduce it" an acceptable place to leave
   the counting? Or should the search for a space whose rays give the counting continue?

## 27. Round six: spin, other pictures of the electron's two kinds
The user (spec/answers.md, "Elements round five"): for the factor 2, "Another picture"; for the order, "Keep searching" for a
space whose rays give it. The rules as before: no new rule, judged on the rays, each picture cited. Scripts: py/classes.py,
py/order6.py, py/hopf_ok.py, py/graphs6.py, js/modes6.mjs, js/batch12.sh, py/modes6.py. Numbers: derived/classes.json,
order6.json, hopf_ok.json, modes6.json. Raw runs: ~/Desktop/orbitmines/scratch-elements-pics/derived/modes/6*.

The 600-cell's 120 points are the group 2I (the binary icosahedral group, unit quaternions). Every space below is read through
it: its nine irreducible representations ρ, of sizes 1, 2, 2′, 3, 3′, 4, 4′, 5, 6, cut the 120 states into blocks of size
dim(ρ)²: 1, 4, 4, 9, 9, 16, 16, 25, 36. The spinorial ones (on which −1 acts as −1) are 2, 2′, 4′ and 6.

### 27.1 A twisted gluing (the 4π of spinors)
The picture (Dirac's belt or plate trick; the Möbius double cover): a nucleus space where going once round a closed line flips
the polarity, so a state comes back only after two laps.
- **What the editor's `twisted` is.** Space.ts joins a box end `twisted` by mirroring the position across it (Möbius, Klein).
  The polarity is carried unchanged. A link that flips polarity is not in the rules; it would be a new rule.
- **No twisted quotient of S³ either.** A direction-reversing (Möbius-like) identification of S³ would need an
  orientation-reversing map without fixed points. Every orientation-reversing map of S³ has a fixed point (Lefschetz: its
  number is 2). So the 600-cell cannot be glued into a twisted nucleus by identifying its points.
- **The twisted reading without a new rule: the double cover's odd sector.** The states with f(−x) = −f(x) on the 600-cell
  are exactly the twisted states on RP³ (60 points). A closed line of RP³ is half a great circle (5 steps), and such a state
  flips sign on each lap: 4π.
- **Counting (py/classes.py).**
  - The odd sector is the spinorial blocks 2, 2′, 4′, 6, levels of 4, 4, 16, 36 states.
  - Every multiplet in it is even (2, 2, 4, 6): it does come in pairs, as Kramers' theorem says of a spinorial sector.
  - But the pairs sit inside levels that are already degenerate: (k + 1)² for odd k. The sizes 4, 16, 36 are twice 2, 8, 18,
    and the even sector (1, 9, 25) has no pairs at all.
  - So the twist does not double each state. It is the double cover of §8 again, which sorts states by even and odd degree.
- **On the rays (js/batch12.sh, SYMM=anti against sym).** The 600-cell nucleus (one sheet) is lit on whole points, with a coin
  per pair of opposite points.
  - anti puts + on one point and − on its opposite (exactly the twisted sector). sym puts the same sign on both.
  - 16 starts, radial and shuffled gluing, with and without hand-back.

| lit | odd share t 4 | t 5 | t 6 | t 7 | t 20 | t 40 |
|---|---|---|---|---|---|---|
| anti, radial | 0.99 | 0.83 | 0.77 | 0.54 | 0.47 | 0.45 |
| anti, shuffled | 0.99 | 0.81 | 0.75 | 0.55 | 0.46 | 0.51 |
| anti + hand-back, radial | 0.93 | 0.57 | 0.57 | 0.43 | 0.47 | 0.48 |
| sym, radial | 0.01 | 0.19 | 0.24 | 0.49 | 0.45 | 0.43 |
| sym + hand-back, radial | 0.04 | 0.31 | 0.23 | 0.39 | 0.49 | 0.49 |

  - Lit exactly in the twisted sector, the nucleus is half in it three ticks later, which is just that sector's share of the
    states (60 of 120).
  - The rays do not keep the twisted sector apart. A ray from x reaches −x after five steps. There, in the twisted sector, it
    meets the opposite polarity (annihilation, /M.1); in the untwisted sector it meets the same one (merge). The meeting is not
    linear, so the two sectors mix.
  - Film: pics/twist_sector.webm (37 frames, every tick from the first with a picture) and pics/twist_sector_strip.jpg (t 4, 7,
    20). One start, the sheet seen side-on.
    - Left: the + held at each point. Right: what the twisted reading says is there, i.e. the − held at the opposite point.
    - At t 4 the two are the same picture; by t 7 they are not.
- **Out:** pairs inside levels at the counting level, not a doubling; and on the rays the twisted sector does not hold.

### 27.2 The Hopf fibration (left and right fibres)
- **Every great circle is both (py/order6.py).** Each of the 600-cell's 72 great decagons is a fibre of exactly one of the six
  left Hopf fibrations, and of exactly one of the six right ones (72 of 72 both).
  - A decagon through 1 is a cyclic subgroup C. Its left translates xC are the right translates (xCx⁻¹)x.
  - So a ray going straight runs a left fibre and a right fibre at once. "A ray on a left fibre" and "a ray on a right fibre"
    are not two kinds of ray.
- **The fibres refactor n², they don't double it.**
  - A level k (size (k + 1)²) carries a charge under one left-fibre rotation, m_L = −k/2 … k/2, and one under a right-fibre
    rotation, m_R.
  - Each value of m_L comes (k + 1) times: the level is (k + 1) × (k + 1).
  - Measured: level 9.708 has charges ±1 (in steps of 2π/10), twice each; level 6.472 has 0, ±2, three times each.
- **Can the rays tell left from right?** Only by a handedness.
  - The rules have exactly one: steering. Kernel.ts `steered` computes c = charge · (u × B), with u the ray's way and B the
    polarities beside it, and turns onto a way e with e · c > 0 ("q v × B").
  - Under a mirror, u and B flip while u × B does not, so e · c flips. A mirror image of a world is therefore the same world with
    every charge reversed.
  - So on the rays, left against right is the sign of the charge. That is the §8 and §13 candidate: two equal kinds, but one ray
    per way, with no room for one of each.
- **Spaces built from fibres (py/hopf_ok.py).** Of the 4095 unions of left and right fibrations, the only ones with no wrong
  shell end are those that contain all six fibrations of one side. Every such union is the 600-cell itself (127 unions, one
  graph). No union of fewer fibres counts better.
- **Out:** the same circles under two names; the rays' only left and right is the charge.

### 27.3 The cloud's turning sense
- The picture: spin as an inner circulation of the electron, the cloud turning one way or the other.
  - Zitterbewegung (Hestenes 1990); Bohm & Vigier's rotating fluid (1954, 1958); Barut & Zanghi (1984).
  - In each, the "two" is carried by a spinor variable that the model puts in (the Dirac algebra, or a classical spinor z).
- In the rules, the only turning is steering, and every steered turn has det(e, u, B) of the charge's sign. A ray of charge 0
  does not turn at all.
- So a cloud's turning sense is its charge, by the rule text. That is the §8 candidate (the two charges measured equal to
  1–2%), with the §13 objection (one ray per way; the landing and the room never read the charge). No new run says more.
- **Out** as a separate picture: it is the charge.

### 27.4 Other pictures that give "exactly two"
| picture | gives | here |
|---|---|---|
| Kramers (1930), Wigner (1932): time reversal with T² = −1 forces pairs | two, no number | Rays carry real numbers (polarity, charge), so T² = +1. Only a spinorial sector of the space has even multiplets (27.1). Out |
| π₁(SO(3)) = Z₂: Schulman (1968), Laidlaw & DeWitt (1971), Finkelstein & Rubinstein (1968) | two sectors (single- or double-valued), a choice per body | a choice, not two states per state. Out |
| Feynman's checkerboard (Feynman & Hibbs 1965; Jacobson & Schulman 1984) | two components = the two directions on a line | on the rays' ways these are the way directions (§8), which split. Out |
| Fermion doubling (Nielsen & Ninomiya 1981) | 2^d species from a lattice derivative | 8 in three dimensions, not 2. Out |
| S³'s flat parallelism (Cartan & Schouten 1926): spinor fields as two copies of functions | 2(k + 1)² exactly; the 2 is the size of a spinor in three dimensions | the rays carry nothing with two components. In the rules this is §13's link-carried state at s = 0, two copies with nothing telling them apart, i.e. the factor put in. Out |

**Result: no picture gives exactly two from the rules.**
- Every one reduces to a candidate already out:
  - the double cover (pairs inside levels);
  - the charge (the only handedness; one ray per way);
  - the way directions (split);
  - or two copies with nothing telling them apart (put in).
- The factor 2 stays put in.

## 28. Order: looking for a space whose rays give the counting
How it is judged: a space's families (eigenspaces) are fixed by the space; the rays can only order them. A reading of the rays'
order passes if the running totals of its families' sizes, up to 60, land on Madelung's subshell ends / 2 (1, 2, 5, 6, 9, 10,
15, 18, 19, 24, … 60). Counted are the ends hit (`mad`, of 20) and the totals that are not ends (`wrong`); on one sheet also
the noble gases / 2 (1, 5, 9, 18, 27, 43, 59; `noble`, of 7). The twin 600-cell's shape gets mad 8, wrong 0. With the pole term
splitting its levels, it gets all 20, which is the 88-of-108 table.

Two readings of the rays' order, permuted: slowest decay first (as in rounds 2–5), and fastest first.

### 28.1 One 3-sphere joined by whole classes (great circles that close after 10, 6, 5, 4, 3 or 2 steps)
- **What they all share (py/classes.py).** Joining x to x·c for every c in a conjugacy class of 2I is a "weighted 600-cell
  join": the 600-cell is the class of real part .809 (order 10).
  - The other classes join along great circles that close after 6, 5, 4, 10, 3, 5 or 2 steps.
  - Every union of classes is one number on each block (Peter–Weyl for a finite group, with Schur's lemma). So all 255 unions
    have the same nine blocks; only their order changes.
- **The blocks are the periods.**
  - 1, 4, 4, 9, 9, 16, 16 are the period lengths / 2 (2, 8, 8, 18, 18, 32, 32).
  - Inside a block (j, j) the diagonal rotation group gives l = 0 … 2j once each: 1 → s; 4 → s, p; 9 → s, p, d;
    16 → s, p, d, f. Those are exactly a period's subshells.
  - Ordered 1 | 2, 2′ | 3, 3′ | 4, 4′ | 5, 6, one sheet would close at all seven noble gases. I know no reference for this
    reading of 2I's representations.
- **Which unions do it.**
  - **Unweighted (255 unions):** best 5 of 7 (He, Ar, Xe, Rn, Og: 1 | 2,2′ | 3,3′ | 4′ | 4 | 5,6), from the classes of real
    part .809, .5 and −.309 (degree 44).
    - The Galois pairs 2, 2′ and 3, 3′ come out at one value whenever the union treats the Galois-conjugate classes alike
      (cos 36° ↔ cos 108°), and in the wrong order when it doesn't.
    - The 600-cell itself gets 2 of 7.
  - **Number-free weightings** (13 forms of the class: 1, 1/size, real part, angle, chord, 1/chord, …, over the nearest 3, 4, 5
    or all classes; py/classes_w.py): best 6 of 7 (1/angle over the nearest five). None gets 7.
  - **Any weighting (linear programme, py/classes_lp.py):** 7 of 7 is possible in all 8 within-pair orders. But it needs eight
    chosen weights, and a weight cannot be built with one way per link.
- **Even with 7 of 7 it would not give the configurations.**
  - Inside a period the order is ns, then (n−2)f, (n−1)d, np: s first, then l falling.
  - A term that grows or falls with l gives either s, p, d, f (Sc–Zn come out 4p) or f, d, p, s (Li comes out 2p).
  - The twin's n + l picture gets 88 because its levels end after each s.
- **On the rays** (cls44, the 5-of-7 union, one sheet; 16 starts; js/batch12.sh):
  - slowest first: τ −0.60 / −0.33 (radial / shuffled), −0.47 / −0.07 with hand-back; noble 0–1 of 7;
  - fastest first: noble 3 (radial), 1 (shuffled).
  - On the twin of it: τ −0.38 to −0.49.
- **Direct search on the rays over all 255 unions** (js/batch13.sh, one sheet, 8 starts, radial; py/modes6.py 7u →
  derived/modes7u.json; py/search7u.py): all 2040 runs done, none failed.
  - **Slowest first:** no union gets more than 2 of 7 noble gases. The best is the classes .309, 0, −.309, −1, with no wrong end
    and halves at 3 and 2.
    - The uniform family is the fastest to go in 254 of 255 unions. The exception is the antipode-only join, which falls apart
      into 60 separate pairs and has no uniform family.
    - So He is never first.
  - **Fastest first:** at most 4 of 7, and none robust. The best is .309, −.309, −.5, −.809 (no wrong end), but its halves give
    2 and 5.
  - Rank agreement with the shape over the 255: median τ −0.22. The highest (+0.44) is a union whose shape gets 0 noble gases.
  - The unions whose shape gets 5 of 7 lose it on the rays: τ −0.33, −0.43 and −0.14.

### 28.2 Lens spaces and the quaternion space, on the rays
- **Which can be built (py/order6.py).** 2I divided by a subgroup H (H acting by left multiplication, freely), with links
  Hx ~ Hxs. Only those with no loop and no double link can be built (one way per link): H of order 2 (RP³, 60 points), 3 (the
  lens space L(3,1), 40), 4 (L(4,1), 30) and 8 (the quaternion space S³/Q₈, 15).
  - Orders 5, 6, 10, 12, 20 and 24 give double links or loops.
- **Their own counting** (shape, sizes from the top): RP³ 1, 9, 25 …; L(3,1) 1, 3, 8, 5, 12 …; L(4,1) 1, 3, 15 …; S³/Q₈ 1,
  10, 4. None counts the table (mad 2–5, and wrong 0–6).
- **On the rays** (py/graphs6.py gives each its own straight-on pairs, coset by coset; 16 starts):

| space | sheets | τ radial / shuffled | rays slowest first: mad / wrong (radial; shuffled) | fastest first |
|---|---|---|---|---|
| RP³ | 1 | −0.20 / 0.00 | 3/2; 3/2 | 5/0; 4/1 |
| RP³ | 2 | −0.20 / −0.16 | 2/2; 4/0 | 4/1; 2/3 |
| L(3,1) | 1 | −0.62 / −0.05 | 2/5; 2/5 | 4/3; 4/3 |
| L(3,1) | 2 | −0.26 / −0.54 | 2/5; 3/6 | 3/5; 3/5 |
| L(4,1) | 1 | −0.40 / −0.40 | 0/5; 0/5 | 2/3; 3/2 |
| L(4,1) | 2 | +0.07 / −0.02 | 4/6; 3/7 | 4/6; 3/7 |
| S³/Q₈ | 1 | −1.00 / −0.33 | 1/2; 2/1 | 2/1; 3/0 |
| S³/Q₈ | 2 | −1.00 / −0.07 | 2/4; 2/4 | 2/4; 4/2 |

- None comes near: at most 5 of 20 ends, and only for RP³, whose own counting is wrong (2, 18, 50).

### 28.3 Twisted gluings and Hopf-fibre spaces
- The twisted twins of §21 have the twin's spectrum exactly; their rays: τ −0.25 to −0.09 (§24.2).
- The twisted sector of the 600-cell does not hold on the rays (27.1).
- The Hopf-fibre spaces count no better than the 600-cell (27.2).

### 28.4 What the rays do on every space
- **The uniform family goes first.** In 38 of the 40 settings of batch12 and 254 of the 255 unions of batch13, the family where the whole nucleus is at one sign (the
  lowest state of every space) decays fastest. Its net + drains into the lattice. So under "slowest first" the lowest state comes
  last on every space, and He is never first.
- **Fastest first (the permuted reading).** The twin with hand-back, radial gluing, then gets exactly the shape's 8 of 8 ends
  (τ +0.75 reversed). But the two halves of its starts give 6/2 and 8/0, and the shuffled gluing gives 5/3. So it depends on
  the gluing. Out.

**Result: no space's rays give the counting, read either way.** The order still comes from the twin 600-cell's shape plus the
pole sign.

## 29. What is put in now, after round six
- **Order:** the twin 600-cell's shape plus the pole sign. No space tried (class joins, quotients, Hopf-fibre spaces, twisted
  sectors) has rays that give it.
- **Factor 2:** put in. The new pictures (twist, Hopf fibres, turning sense, Kramers, π₁, checkerboard, doubling, flat
  parallelism) each reduce to a candidate already out.
- **Per element:** Z only. **Comparison:** NIST and Koga's HF tables only.
- **Free numbers added since round one:** none.

## 30. Questions only the user can answer
1. **One 3-sphere joined by whole classes counts the periods from 2I's own representations** (1, 4, 4, 9, 9, 16, 16), but no
   unweighted join puts them in order (best 5 of 7 noble gases; 6 of 7 with a number-free weight). Eight weights per class
   would give 7 of 7, and a weight is not buildable with one way per link. Are weighted joins allowed (a link that counts more
   than one way), or must joins stay one way per link? Note: even 7 of 7 would not give the configurations (the twin does).
2. **The rays always lose the uniform state first** (the whole nucleus at one sign drains fastest, on every space). So
   "slowest first" can never put 1s first. Should the rays' level order be read some other way, e.g. what a nucleus holds
   once hand-back has refilled it? That was −0.32 to −0.60 in §21. Or is the search over spaces enough as it stands?
3. **Spin:** with every picture reduced to the charge, the double cover, the way directions or two copies, the factor 2 has
   no source in the rules as written. A source would need a ray property with two values that the meeting rules don't compare,
   which is a new rule. Should that be considered, or should the factor 2 stay put in?

## 31. Round seven: links that count as several ways
The user (spec/answers.md, "Elements round six"):
- weighted links: "Yes, try it";
- the order's readings: "Permute readings";
- spin: "Keep 2 as input". The spin search is stopped; the factor 2 is an input, like the pole sign.

Scripts: py/weights.py, py/wgraph.py, js/modes6.mjs (parallel ways), js/batch14.sh, js/batch15.sh, py/readings7.py. Numbers:
derived/weights.json, readings7.json. Raw runs: ~/Desktop/orbitmines/scratch-elements-pics/derived/modes/8*.

**How a weight is built with one ray per way.** k join edits between the same two points; Space.ts `rejoin` makes each a way of
its own. The i-th way to a neighbour continues straight onto the i-th way to the opposite neighbour (the same class step on,
along the same great circle). So a class c joined with weight k_c means k_c parallel ways per link, k_c a whole number.

**The fewest weights (py/weights.py).** Every k_c from 0 to 5 over the eight classes was tried (5⁸ − 1 spaces). Kept: those with
all seven noble gases on one sheet and no wrong end. 2378 do it.
- **Fewest chosen numbers: one.** The classes of real part .809 with 1 way, .5 with 2 and −.309 with 2 (degree 76; or .809 with
  2, .5 with 2, −.309 with 1).
  - Order: 1 | 2 | 2′ | 3 | 3′ | 4 | 4′ | 6.
  - The chosen things are the number 2 and which classes are joined. The classes are the same three as the unweighted 5-of-7
    join (§28.1).
  - No space with a single weight value does it. 1 and 2 are the fewest values.
- **Weights from the space itself.** Each form was tried as k_c, on every subset of classes and on all of them:

| k_c = | best subset | on all classes |
|---|---|---|
| circle length (the class's order) | 6/7 (1 wrong) | 4/7 |
| half the circle length | 6/7 | – |
| class size / 12, or class size / its gcd | 6/7 | class size itself: 1/7 |
| distance from 1 on the 600-cell (1–5) | 6/7 (1 wrong) | 1/7 |
| **(diameter + 1) − distance** (= 5, 4, 3 for .809, .5, −.309) | **7/7**, on the same three classes | 3/7 |
| diameter − distance | – | 3/7 |
| 60 // distance | 5/7 | – |

  - So one whole-number form read off the 600-cell, its diameter + 1 − distance, gives all seven. But only on the three
    classes, and choosing those three is a choice. On every class at once it gives 3 of 7.
  - **Counted honestly:**
    - either one chosen number (k = 2) and a chosen set of three classes;
    - or no chosen number but the same chosen set, with the weight form (diameter + 1 − distance) picked from several tried.
    - Plus, as before, the configurations within a period are not given by any such space (§28.1).

**On the rays.** w122 (the 1, 2, 2 join, degree 76) and w543 (5, 4, 3, degree 176) were run on one sheet, 16 starts, radial and
shuffled. Every reading was used (§32). In shape both give 7/7 and no wrong end.

| space | slow | fast | held | fill | fill− | appear | appear− | e-rem | e-keep |
|---|---|---|---|---|---|---|---|---|---|
| w122 radial | 0/1 | 1/0 | 2/4 | 1/0 | 0/2 | 0/1 | 3/3 | 0/2 | 2/4 |
| w122 shuffled | 0/5 | 1/2 | 1/3 | 1/0 | 0/2 | 0/1 | 3/3 | 0/2 | 1/3 |
| w543 radial | 0/5 | 1/0 | 1/3 | 1/1 | 0/2 | 3/2 | 0/2 | 0/2 | 1/4 |
| w543 shuffled | 0/5 | 2/0 | 1/3 | 1/1 | 0/2 | 2/2 | 0/3 | 0/3 | 1/2 |

(noble gases of 7 / wrong ends.) The weights order the shape, but the rays order it their own way: at most 3 of 7, with wrong ends.
**Out on the rays.**

## 32. The level order, read from the rays in every way
Each reading turns runs into an order of the space's families, the lowest state first (py/readings7.py):
- **slow / fast:** decay rate over t 8–38 on plain rays, slowest or fastest first (rounds 2–6).
- **held:** a lit nucleus under hand-back (hyd main20, worktree elem-wt20), + per state over t 80–120, most first.
- **fill / fill−:** nothing lit, hand-back, + per state over t 80–120, most or least first.
  - Each start is a different world seed (batch15). In batch14 these runs were all one world, since nothing is lit and the coin
    changes nothing; they were redone.
- **appear / appear−:** the same runs; the tick (interpolated) at which each family first reaches half its late level,
  earliest or latest first.
  - A first version broke equal ticks in the shape's own order and showed 7/0 on the twin. That came from the tie-break; with
    interpolated ticks, and ties broken against the shape, it is 0/3 and 1/6.
- **e-rem / e-keep:** electrons lit at t 6 against the same seeds without. The share of each family's + they remove over
  t 10–40, most or least removed first.

Spaces: the twin 600-cell (scored on Madelung ends, of 20; its shape gets 8/0), the 600-cell on one sheet, cls44, w122 and w543
(scored on noble gases, of 7). 16 starts, radial and shuffled. Halves in brackets.

| space | shape | slow | fast | held | fill | fill− | appear | appear− | e-rem | e-keep |
|---|---|---|---|---|---|---|---|---|---|---|
| twin, radial | 8/0 | 1/0 | 5/3 | 1/3 | 4/0 (2/1, 4/0) | 3/4 | 0/3 | 3/1 | 3/3 | 2/4 |
| twin, shuffled | 8/0 | 1/5 | 4/0 (4/0, 4/0) | 0/4 | 3/2 | 5/2 (6/1, 3/4) | 1/6 | 3/2 | 2/5 | 1/3 |
| 600-cell, radial | 2/3 | 0/4 | 2/2 | 0/3 | 1/1 | 0/5 | 0/5 | 1/1 | 4/1 (3/2, 4/1) | 0/3 |
| 600-cell, shuffled | 2/3 | 0/4 | 1/1 | 1/2 | 1/1 | 1/4 | 0/5 | 1/1 | 2/4 | 1/1 |
| cls44, radial | 5/0 | 0/0 | 3/0 (4/0, 1/0) | 1/0 | 1/0 | 0/1 | 0/0 | 3/0 | 0/1 | 1/0 |
| cls44, shuffled | 5/0 | 0/1 | 1/1 | 1/0 | 1/0 | 0/1 | 0/0 | 3/0 | 0/1 | 1/0 |

(w122 and w543 are in §31.)
- **No reading on any space reaches the shape's own count.**
  - Twin: at best 5 of 20 ends (fast or fill−, each on one gluing only), against the shape's 8.
  - One sheet: at best 4 of 7 (the 600-cell's e-rem, radial only; its shape gets 2).
- **Two things hold on every space, and they say why.**
  - **Fill puts the uniform family first.** Under hand-back the state with one sign everywhere fills most, on every space and
    gluing. So in this reading the lowest state does come first (He). This is the reverse of slow, where it goes first.
  - **On one sheet, fill puts the even blocks before the odd.** Even and odd are under x → −x.
    - cls44 fills +++ then −−− on both gluings; w122 radial +++++ then −−−−; w543 ++++ then −−−−; the 600-cell mostly.
    - The rays go straight along great circles, which join opposite points. So what they build is even.
    - The periods need an odd pair (2, 2′) second, right after the uniform block. So no reading that follows what the rays fill
      can close Ne on one sheet, whatever the weights.
  - Film: pics/fill_sheet_parity.webm (120 frames, every tick from t 1) and pics/fill_sheet_parity_strip.jpg (t 10, 40, 120).
    - One 600-cell sheet filling from empty under hand-back, mean over 16 world seeds, side-on, the uniform family taken off.
    - Left: the + above the mean at each point. Right: the same at the opposite point, drawn in this point's place.
    - The main pattern, a dark band at the equator with the poles fuller, is the same on both sides: even. Only small patches
      differ.
    - Odd share of the mean fill: 0.016 at t 120 (0.15 per seed).
- **Survivor: none.** The order still comes from the twin 600-cell's shape plus the pole sign.

## 33. What is put in now, after round seven
- **Order:** the twin 600-cell's shape plus the pole sign. Weighted joins give all seven noble gases on one sheet in shape, with
  one chosen number (or a form read off the 600-cell on a chosen set of three classes). But the rays don't follow them, and the
  configurations within a period would still be wrong.
- **Factor 2:** an input (the user, round six). The spin search is stopped.
- **Per element:** Z only. **Comparison:** NIST and Koga's HF tables only.
- **Free numbers added since round one:** none adopted. The weighted joins would add one (§31), and they are not adopted.

## 34. Questions only the user can answer
1. **Weighted joins work in shape but not on the rays.** One whole number (or the 600-cell's "diameter + 1 − distance" on three
   chosen classes) gives all seven noble gases. On the rays every reading gives at most 3 of 7. Keep them as a shape-level
   result only, or drop them?
2. **The rays fill even patterns** (what is the same at opposite points) **before odd ones** on every one-sheet space. Because
   the periods need an odd pair second, one sheet cannot give the periods on the rays. The twin does not have this block, but
   its rays reach at most 5 of its 8 ends. Is the order from the twin's shape plus the pole sign the place to leave the
   counting, or is there another reading of the rays to try?

## 35. Round eight: the level order from frequencies
The user (spec/answers.md, "Elements round seven"):
- weighted joins: "Keep as a shape result" (recorded in §31 and §33: a counting-level result the rays don't reproduce);
- the counting: "Another reading".

Runs: js/batch16.sh–batch19.sh (264 runs: 168 + 40 + 8 + 48). Hand-back is hyd main20 (worktree elem-wt20), radial gluing
unless said. Readers: py/readings8.py → derived/readings8.json; py/aufbau8.py → derived/aufbau8.json. Raw: 9*_ in the scratch
modes folder.

- **Steady state:** nothing lit; hand-back fills the nucleus and holds it. 400 ticks, read over t 150–400. 24 world seeds on
  the twin (radial and shuffled) and one sheet; 8 on the others.
- **Kick:** the same world with and without a small + kick at t 200 (a coin of points, one way in 16), read over t 201–320.
- **Drive:** the same kick every P ticks from t 100 (P = 2, 3, 4, 5, 6, 8, 10, 13, 16, 20), + and −. Absorption per state over
  t 150–300.

**Readings by the peak: all ties, so no order.**
- Every family's fluctuation spectrum peaks at the highest frequency, period 2. Every family's kick response does the same.
- Every family absorbs a drive best at period 2.
- So each "peak" reading puts every family at one value, and the order is whatever breaks the tie.
  - A first pass broke ties in the shape's order and showed 8/0 with τ +1.00. That was the tie-break.
  - With ties broken against the shape, it is 0/3. These readings say nothing.
- The period-2 flicker is the rays' own tick-to-tick alternation. The film below shows it.

**Readings by the whole spectrum** (no ties):
- `cent`: the spectrum's mean frequency, lowest first.
- `relax`: the one-tick autocorrelation, highest (slowest to change) first.
- `kcent`: the kick response's mean frequency.
- `dcent`: the absorption-weighted mean drive period, longest first.

| space | shape | cent | relax | kcent | dcent + | dcent − |
|---|---|---|---|---|---|---|
| twin, radial (24 seeds) | 8/0 | 6/2 (6/2, 6/2), τ +0.81 | 6/2 (6/2, 6/2), τ +0.71 | 5/3, τ +0.75 | 2/7, τ +0.09 | 1/8, τ +0.22 |
| twin, shuffled (24) | 8/0 | 6/2 (4/4, 6/2), τ +0.72 | 6/2 (6/2, 6/2), τ +0.71 | – | – | – |
| twin, main16 hand-back (8) | 8/0 | 6/2 (6/2, 6/2), τ +0.76 | 6/2, τ +0.75 | – | – | – |
| one sheet, radial (24) | 2/3 | 1/4, τ +0.78 | 1/4, τ +0.72 | 1/4, τ +0.78 | 0/5, τ +0.83 | – |
| one sheet, shuffled (8) | 2/3 | 1/5, τ +0.61 | 2/4, τ +0.61 | – | – | – |
| cls44 (8) | 5/0 | 2/1, τ +0.60 | 2/1, τ +0.60 | – | – | – |
| w122 (8) | 7/0 | 3/1, τ +0.56 | 3/1, τ +0.56 | – | – | – |

(twin: Madelung ends of 20 / wrong; one sheet: noble gases of 7 / wrong; halves in brackets.)
- **This is the first reading that agrees with the shape on every space and gluing**, with τ +0.56 to +0.81. Every other
  reading since round two was near zero or negative. It is the fluctuation–dissipation picture: in a steady state, smoother
  families fluctuate more slowly (Kubo 1966; Callen & Welton 1951).
- **On the twin it fails only at the top.**
  - Radial and main16: 4, 4, 1, 1, 9, 9, 16, 16, 25 …, which is the shape's order except that the two uniform families (k = 0,
    the twin's 1s and 2s) come after the k = 1 pair.
  - Shuffled: the same, except that one uniform family drops among the 9s.
  - The uniform family is the whole nucleus's total +, the quantity hand-back pumps. It flickers faster than its shape says.
    Every earlier reading also singled it out (§28.4, §32).
  - Count: 6 of 8 ends, 2 wrong. In Madelung's terms, H to Be would fill 2p/3s first.
  - A first pass with 8 seeds showed 8/0 (halves 7/1, 8/0). With 24 seeds it is 6/2; the 8/0 was the few seeds.
- **On one sheet**, cent and relax also put the uniform family second or later; the weighted joins (w122) put it first but swap
  9 and 16. No one-sheet space gets more than 3 of 7.
- **The drive's mean period** is near zero in τ on the twin. The drive mostly feeds the period-2 flicker everywhere.
- Film: pics/steady_smooth_vs_rough.webm (251 frames, every tick t 150–400) and pics/steady_smooth_vs_rough_strip.jpg (t 200,
  201, 202).
  - The twin's first sheet in steady state, side-on.
  - Left: its + in the 600-cell's smoothest patterns (k = 1–3, the uniform taken off). Right: in its roughest (the five
    lowest levels). Each panel on its own scale.
  - The rough part alternates from tick to tick (t 200 and 202 alike, 201 different); the smooth part drifts.

## 36. Aufbau directly, on the cloud
- **Setup:** 8 electrons one at a time onto the twin nucleus held by hand-back, every 25 ticks from t 80. Each is the same
  quantum of −: 12 shell points at r 3.6 on a coin, one way in 4.
  - Box N 17, cloud read at r < 4 outside the nucleus. 8 seeds.
  - Control: the same electrons in plain space (no nucleus). The first control runs (9p_) came out with no electron in them and
    were redone as 9q_.
- **Read** the increment of the cloud after electron i: its angular power per mode (l = 0–4, spherical harmonics on shells of
  0.25), its dominant l, its radial nodes, and how much of the quantum is left.
- **Target** (factor 2 put in): l = 0 0 0 0 1 1 1 1, nodes 0 0 1 1 0 0 0 0.
- **Result: nothing to read.**
  - One tick after lighting the whole quantum is there. By two to three ticks what is left has flipped sign, or is many times
    the quantum, from run to run (ratios −5 to +9). The electron's − is gone and only the vacuum's noise is left.
  - The angular power per mode is flat (0.19–0.22 for each l, nucleus; 0.15–0.37, control).
  - The dominant l wanders (nucleus at t_i + 2: 0, 2, 2, 4, 0, 3, 4, 3).
  - It is the same with and without a nucleus. This is §4's result again on the rays with hand-back: the cloud does not hold
    one electron's worth of −, so no shape settles.

## 37. The two sheets as a pair
- For each level k of one sheet: the correlation c_k of the two sheets' steady-state fluctuations, and the lag of their
  largest cross-correlation (−5 to 5 ticks).
- Order: k by |lag|, then by |c_k|, most locked first. Within k, the twin family that c_k's sign favours (sheets together for
  c > 0) first.
- Result: c_k from −0.25 to +0.15, lags scattered. Twin radial: 0/1, τ −0.32. Shuffled: 2/6. main16: 2/3. No order.

## 38. Other readings considered
- **The kick's response frequency** (in the table above): τ +0.75, 5/3.
- **Absorption by drive period**, + and − (Franck–Hertz style; Franck & Hertz 1914): every family absorbs best at period 2. By
  mean period: τ +0.09 / +0.22. No order.

**Result of round eight:** one reading has real agreement, the steady-state fluctuation frequency (cent, relax: τ about +0.75
on every space), but it puts the uniform families after k = 1 and so gets 6 of 8 on the twin, not 8. Nothing reaches the
shape's count. The order still comes from the twin's shape plus the pole sign.

## 39. Questions only the user can answer
1. **The steady-state fluctuation frequency follows the shape everywhere except the uniform state.** The nucleus's total +,
   which hand-back pumps, flickers faster than its shape says. Should the total (the uniform family) be read apart from the
   pattern, as the nucleus's charge rather than one of its states? Then this reading gives the twin's order from k = 1 on, on
   two of three gluings (the shuffled one drops one uniform family among the 9s). Or must it count as a state like the others?
2. **The cloud holds no single electron's − on the rays** (gone in 2–3 ticks, with or without a nucleus). Aufbau on the cloud
   needs a cloud that holds. Is that the hydrogen agent's work to wait for, or should something else be tried here?

## 40. The uniform state, read two ways
Decided by the coordinator while the user is away ("permute when unsure"): report both, adopt neither. py/uniform9.py →
derived/uniform9.json, on the steady-state runs of §35 (batches 16, 17, 19). Aufbau waits for a cloud that holds (not redone).

The one reading that comes close (mean fluctuation frequency `cent`, or one-tick autocorrelation `relax`, in a steady state held
by hand-back) puts the two "uniform" families late: the patterns with one value on each sheet, which carry the nucleus's total
+, the charge hand-back keeps topping up. Two ways to count them, side by side, neither adopted (the user picks):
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
- **What "apart" assumes:** the nucleus's total + is not one of its states but its charge, held at hand-back's level. That is a
  reading, put in. Not adopted; for the user to decide.

## 41. Demkov–Ostrovsky on the rays: the stereographic twin
Done by the hydrogen agent while this agent is stopped (coordinator, 2026-12-26; also hyd why.md §23.2).

**The idea.** Demkov & Ostrovsky (1972, Sov. Phys. JETP 35, 66) get the n + l filling order from a potential that is S³ seen through a
conformal (stereographic) map, the Maxwell fish-eye. The degeneracy is in n + l, with the period doubling 2, 8, 8, 18, 18, … that
the twin shows (Kitagawara & Barut 1983, J. Phys. B 16, 3305; 1984, J. Phys. B 17, 4251).

**The identification** (py/do41.py):
- Each twin family is one n + l group, which is the §40 "apart" grouping.
- The l inside a family are the eigenspaces of w² restricted to it. w² is SO(3)-invariant about the axis w, so it is diagonal in l, and a larger l sits nearer the equator (smaller ⟨w²⟩).
- Madelung inside a group (smaller n first, so larger l first) is ascending ⟨w²⟩. As a shape order that gives **20 of 20 ends, 0 wrong**; descending gives 8/12. This is §31's pole sign, written as l.

**The question.** Does the rays' own steady-state order put the l-blocks in that order, with no sign put in, once the twin is glued stereographically?

**Runs.**
- GLUE=stereo (js/modes7.mjs): vertices onto the ball's points by their stereographic radius from w = −1, ρ = |xyz| / (1 − w), then by direction. w = −1 goes to the middle and w = +1 outermost. Radial gluing ranks by |xyz|, which puts both poles at the middle.
- Twin S3x2, steady state as 9s (nothing lit, 400 ticks, rays, hand-back main20, graph cls12), 8 world seeds (js/batch20.sh, raw 9z_T_*). The radial runs are §35's 9s_T (24 seeds).
- **Reading:** families with the uniform ones apart (first) and then by the fluctuation reading (cent or relax); inside each family the l-blocks by the same reading.

| gluing | reading | MAD ends / wrong | halves | within-family τ against Madelung |
|---|---|---|---|---|
| shape, ascending ⟨w²⟩ (the pole sign) | – | 20 / 0 | – | +1 |
| radial (24) | cent | 9 / 11 | 9, 9 | −0.55 |
| radial (24) | relax | 8 / 12 | 9, 8 | −0.81 |
| stereo (8) | cent | 9 / 11 | 10, 11 | −0.08 |
| stereo (8) | relax | 9 / 11 | 10, 9 | −0.35 |

- **Radial:** the rays order the l-blocks against Madelung (s-like before p-like). The pole-heavy blocks fluctuate more slowly: the "wrong sign" of §31, now as an order.
- **Stereographic:** that anti-order goes away, but no Madelung order appears.
- **Result:** no reading of the stereographic twin's rays gives n + l inside the groups with no pole sign. The grouping itself (§40, read apart) stands. The order inside a group still needs the pole sign.

## References (what each says, and what it was used for)
- **Fock (1935)**, Z. Phys. 98, 145: hydrogen's bound states are the harmonics on S³ (momentum space), n² per level. Used as
  the one-sphere model (§2, 27 of 108).
- **Bander & Itzykson (1966)**, Rev. Mod. Phys. 38, 330: the SO(4) of hydrogen and the S³ harmonics. Used for "degree k holds
  l = 0 … k once each".
- **Madelung (1936)**, Die mathematischen Hilfsmittel des Physikers, 3rd ed., Springer, p. 359; **Klechkowski (1951)**, Dokl.
  Akad. Nauk SSSR 80, 603: the n + l, then n, filling rule. The order the twin space reproduces (§2.3).
- **Janet (1928)**, La classification hélicoïdale des éléments chimiques (Beauvais): the left-step table, whose periods are
  2, 2, 8, 8, 18, 18, 32, 32. Used to read the doubled S³'s levels as periods (§2.2).
- **Löwdin (1969)**, Int. J. Quantum Chem. 3 S3, 331: the challenge to derive the Madelung rule from first principles;
  **Allen & Knight (2002)**, Int. J. Quantum Chem. 90, 80, "The Löwdin challenge": a review of attempts. Used as the frame for
  what counts as derived. Here the rule is the spectrum of a chosen space: re-expressed, not derived from the rules.
- **Demkov & Ostrovsky (1972)**, Sov. Phys. JETP 35, 66: a "focusing" potential whose zero-energy states are degenerate in
  n + l. Used for §2.2. The Pöschl–Teller form and the inversion parity are my derivation of it.
- **Kitagawara & Barut (1983)**, J. Phys. B 16, 3305, and **(1984)**, J. Phys. B 17, 4251: the period doubling and the dynamic
  symmetry of the Demkov–Ostrovsky model. Used for "the doubling has a group reason", whose discrete form here is the twin graph.
- **Barut (1972)**, "Group structure of the periodic system", in The Structure of Matter (ed. Wybourne, Univ. Canterbury
  Press), 126; **Ostrovsky (1981)**, J. Phys. B 14, 4425, "Dynamic symmetry of atomic potential"; **Ostrovsky (2001)**, Found.
  Chem. 3, 145; **Kibler (2004)**, Mol. Phys. 102, 1221 (SO(4,2) in atomic physics); **Thyssen & Ceulemans (2017)**, Shattered
  Symmetry (Oxford UP): the periodic table as an SO(4,2) multiplet, with its chain to SO(4) and SO(3). Used as the group
  background for "a fixed space's multiplets, filled by Z".
- **Pöschl & Teller (1933)**, Z. Phys. 83, 143: the sech² well and its bound states k_j = a(λ − j). Used in the §2.2 derivation.
- **Maxwell (1854)**, Cambridge Dublin Math. J. 8, 188 (the fish-eye), and the optical-mechanical analogy (Hamilton): a wave
  at energy E in V is light in index n² = 2(E − V), and the fish-eye's index makes space a 3-sphere. Used for "a potential is a
  conformal space" (§4.3).
- **Thomas (1927)**, Proc. Camb. Phil. Soc. 23, 542; **Fermi (1927)**, Rend. Accad. Lincei 6, 602: the statistical atom, one
  universal φ, scale Z^(−1/3). Used as the Z-only size model (§3). **Fermi (1928)**, Z. Phys. 48, 73: l first appears at
  Z ≈ 0.17(2l+1)³ (4.6, 21, 58). Quoted beside the counts.
- **Latter (1955)**, Phys. Rev. 99, 510: the TF potential with the −1/r tail, and its one-electron levels for all Z. Used as
  built (§3).
- **Goeppert Mayer (1941)**, Phys. Rev. 60, 184: the 4f (and 5f) collapse in a TF-like field. Used to read TFL's late 3d and 4f.
- **Herman & Skillman (1963)**, Atomic Structure Calculations (Prentice-Hall): self-consistent Hartree-Fock-Slater for every
  Z, no fitted number. Cited as the known next step (§3), not run.
- **Koga, Kanayama, Watanabe & Thakkar (1999)**, Int. J. Quantum Chem. 71, 491; **Koga et al. (2000)**, Theor. Chem. Acc. 104,
  411: Hartree-Fock wave functions, He–Xe and Cs–Lr. The actual orbitals and densities (elements-hf-*), as carried by BFit
  (theochem, github.com/theochem/BFit).
- **Kramida, Ralchenko, Reader & NIST ASD Team**, NIST Atomic Spectra Database (physics.nist.gov/asd): ground configurations
  and ionization energies (elements-configurations, elements-ionization).
- **Schwarz (2010)**, J. Chem. Educ. 87, 444: the transition-metal "exceptions" are a matter of which configuration of the
  whole atom is lowest, not of orbital order. Used to say why no orbital-order model can carry them (§2.4).
- **Bertrand (1873)** / the near-circular-orbit ratio ω_φ/ω_r: the oscillator orders by 2n_r + l, Coulomb by n_r + l, Madelung by
  n_r + 2l. One family, with the angular cost ½, 1 or 2 of a radial node. Used as a check on reading §2.3 as "an angular node
  costs two radial ones".
- **Kohn & Sham (1965)**, Phys. Rev. 140, A1133: the self-consistent one-electron field of the density, with exchange
  α = 2/3. **Slater (1951)**, Phys. Rev. 81, 385: the ρ^(1/3) exchange (α = 1). **Herman & Skillman (1963)**, cited above.
  Used to build the "space the cloud makes itself" (§7, c/ks.c).
- **Meek & Allen (2002)**, Chem. Phys. Lett. 362, 362, "Configuration irregularities: redefining the Madelung rule": which
  configuration is lowest is a total-energy question, and orbital order alone cannot decide it. Used with Schwarz (2010) for §7.
- **Gunnarsson & Lundqvist (1976)**, Phys. Rev. B 13, 4274: spin-density functionals and their bias towards high-spin
  configurations in atoms. Used to read the 39 regular elements the spherical spin-polarized field gets wrong (§7).
- **Ihara (1966)**, J. Math. Soc. Japan 18, 219; **Bass (1992)**, Int. J. Math. 3, 717; **Hashimoto (1989)**, Adv. Stud. Pure
  Math. 15, 211: the non-backtracking (directed) walk on a regular graph has two eigenvalues per graph eigenvalue a, the roots
  of μ² − aμ + q. Used for "the two directions of a way split a state" (§8).
- **Coxeter (1973)**, Regular Polytopes (Dover), and **Du Val (1964)**, Homographies, Quaternions and Rotations (Oxford): the
  600-cell's 120 points as the binary icosahedral group 2I in SU(2), and its cyclic subgroups. Used for the lens spaces (§7) and
  the double cover (§8).
- **Camporesi & Higuchi (1996)**, J. Geom. Phys. 20, 1: the Dirac operator on spheres. On S³ its levels hold (k+1)(k+2), the
  j = l ± ½ halves of 2(k+1)². Used to recognise the link-carried two-component state (§8).
- **Pauli (1925)**, Z. Phys. 31, 765; **Uhlenbeck & Goudsmit (1925)**, Naturwiss. 13, 953: the two-valued label and the
  exclusion. Used for the requirement "exactly two per state".
- **Feynman–Kac / imaginary time** (Kac 1949, Trans. AMS 65, 1): in ∂ψ/∂τ = (A − V)ψ, a costly point loses amplitude faster,
  and the settled shape is the ground state, smaller where V is larger. Used for the two readings of the pole cost (§9).
- **Kac (1966)**, Amer. Math. Monthly 73, 1, "Can one hear the shape of a drum?": a space's
  spectrum is read from how it carries waves (diffusion or waves). Used in §12 for "the dynamics' own level order" as the decay of
  each harmonic family, and its departure from the graph spectrum.
- **Dynamic mode decomposition** (Schmid 2010, J. Fluid Mech. 656, 5; Rowley et al. 2009, J. Fluid Mech. 641, 115): a linear step fitted to snapshots of a
  dynamics, whose eigenmodes are the dynamics' own. Used in the spirit of §12's local fit (v′ = a v + b A v + g T v − V∘v).
- **Ihara/Hashimoto**, cited above, and **Godsil & Royle (2001)**, Algebraic Graph Theory (Springer): a permutation that commutes
  with a graph's adjacency leaves the twisted double's spectrum a ± 1. Used for "every twisted twin has the plain twin's shape"
  (§21).
- **Kendall (1938)**, Biometrika 30, 81: the rank correlation τ used to compare the dynamics' order with the shape's
  (§16, §21).

- **Peter & Weyl (1927)**, Math. Ann. 97, 737; for a finite group, e.g. **Serre (1977)**, Linear Representations of Finite
  Groups (Springer), §2.4: the functions on a group split into blocks of size dim(ρ)², one per irreducible representation ρ.
  Used in §27–28.1 for "every class join has the same blocks". **Schur's lemma** (same book, §2.2): a class sum is one number on
  each block.
- **Conway & Smith (2003)**, On Quaternions and Octonions (A K Peters): the binary icosahedral group 2I as the 600-cell's
  120 unit quaternions, its conjugacy classes and subgroups. Used for the classes, the quotients and the Hopf fibres (§27–28).
- **Lefschetz fixed-point theorem**, e.g. **Hatcher (2002)**, Algebraic Topology (Cambridge UP), §2.C: a map with nonzero
  Lefschetz number has a fixed point. An orientation-reversing map of S³ has number 2. Used in §27.1 for "no twisted quotient
  of S³".
- **Hopf (1931)**, Math. Ann. 104, 637: the fibration of S³ by great circles; **Banchoff (1990)**, Beyond the Third Dimension
  (Scientific American Library), and **Sadoc & Mosseri (1999)**, Geometrical Frustration (Cambridge UP): the 600-cell's
  decagonal Hopf fibrations. Used in §27.2.
- **Dirac's belt (plate) trick**, as in **Misner, Thorne & Wheeler (1973)**, Gravitation (Freeman), ch. 41: a 2π turn is not the
  identity for a spinor, 4π is. Used in §27.1 as the twisted picture.
- **Kramers (1930)**, Proc. Amsterdam Acad. 33, 959; **Wigner (1932)**, Nachr. Ges. Wiss. Göttingen, 546: time reversal with
  T² = −1 forces every level to be even. Used in §27.1 and 27.4.
- **Schulman (1968)**, Phys. Rev. 176, 1558; **Laidlaw & DeWitt (1971)**, Phys. Rev. D 3, 1375; **Finkelstein & Rubinstein
  (1968)**, J. Math. Phys. 9, 1762: π₁ of the configuration space (Z₂ for rotations) allows single- or double-valued
  quantization. Used in §27.4.
- **Feynman & Hibbs (1965)**, Quantum Mechanics and Path Integrals (McGraw-Hill), problem 2-6; **Jacobson & Schulman
  (1984)**, J. Phys. A 17, 375: the checkerboard, Dirac in 1+1 from the two directions of motion. Used in §27.4.
- **Nielsen & Ninomiya (1981)**, Nucl. Phys. B 185, 20: lattice fermions come doubled (2^d species for the naive
  derivative). Used in §27.4.
- **Cartan & Schouten (1926)**, Proc. Amsterdam Acad. 29, 803: the flat connections with torsion on a group manifold (S³
  parallelized). Used in §27.4.
- **Hestenes (1990)**, Found. Phys. 20, 1213, "The zitterbewegung interpretation of quantum mechanics"; **Bohm & Vigier
  (1954)**, Phys. Rev. 96, 208, and **(1958)**, Phys. Rev. 109, 1882 (relativistic rotating fluid masses); **Barut & Zanghi (1984)**, Phys. Rev. Lett. 52, 2009, "Classical model of the Dirac electron": spin as
  an inner circulation, carried by a spinor variable. Used in §27.3.
- **Callen & Welton (1951)**, Phys. Rev. 83, 34; **Kubo (1966)**, Rep. Prog. Phys. 29, 255, "The fluctuation-dissipation
  theorem": a system's spontaneous fluctuations carry its response and relaxation rates. Used in §35 for reading levels from
  steady-state fluctuation spectra.
- **Franck & Hertz (1914)**, Verh. Dtsch. Phys. Ges. 16, 457: atoms take energy only at their level spacings. Used in §38 as the
  picture for the periodic drive.
- **Demkov & Ostrovsky (1972)**, Sov. Phys. JETP 35, 66; **Kitagawara & Barut (1983, 1984)**, J. Phys. B 16, 3305 and 17, 4251: the n + l rule from a conformal S³ potential, and its period doubling. Used in §41.
