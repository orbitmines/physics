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

## 6. Open / for the user
- **The starting hypothesis does not hold in the form "each element has its own space".** The counting comes out best with one
  space for all elements and Z as a count. Is the intended reading instead "the space fixes the order, and Z fixes how much is
  in it"? If an element-specific space is required (for example Z points of the 600-cell or Z glued copies), it would only
  change how much room there is. Nothing found says why it should.
- **Spin.** The factor 2 per state is put in. Should it come from the space? For example, the two directions of each way, or
  the two polarities. The twin sheets cannot be it, since they are the n + l doubling.
- **The pole cost (§2.3) is a sign, not a number. What in the rules would make the poles of the nucleus space costlier?** In
  the Demkov–Ostrovsky reading, the poles are r → 0 and r → ∞ and the equator is the atom's radius R.
- Not done: a self-consistent Z-only field (Hartree-Fock-Slater) for the valence sizes; the rays level (Kernel.ts); the twin
  space's own spectrum read off a run of the rules (it would need transport on the nucleus space to be diffusive, §4.3).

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
