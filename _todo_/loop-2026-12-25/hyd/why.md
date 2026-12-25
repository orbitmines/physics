# Why do the nucleus's sendings give hydrogen's shapes?

The short answer is that most of it does not come from the rules yet. Here is the split.

- **The angular part is derived.** Integer l, 2l+1 values of m, and the Y_lm shapes come from one property of the rules: they treat every way alike. They have nothing to do with hydrogen.
- **The radial part is half derived.** The rules have a ladder of radial shapes with 0, 1, 2, 3, ... sign changes, so the node count n−l−1 is an integer the rules supply. But the nodes on that ladder are evenly spaced, about one step apart. Hydrogen's nodes spread out, which takes an attractive 1/r term the medium does not have.
- **The nucleus does not make a well. It makes a sink.** I measured this on the CPU at 29³ with a steady nucleus at brightness .02 (dim), .1 and .5 (bright), against the bare vacuum. Near the nucleus the vacuum loses a pulse *faster* than it does far away, for both signs. The late-time loss rate rises from .0610/tick (vacuum) to .0614, .0626 and .0675/tick (alike sign) or .0666 (opposite sign), roughly linear in brightness. The extra loss sits on the nucleus's own points: +2.2·b per tick at r < .8. A sending of the alike sign also sees a weak barrier where the nucleus holds its polarity (Movement's ++→+ merge): ≈ +.003/tick at b .1, out to r ≈ 5. Neither sign gets an attractive 1/r or Yukawa term, so g < 0. The measured well binds none of hydrogen's states, and every sending decays into the open box's lowest mode, the same shape whatever its timing. Hydrogen is not derived on the rules as written.
- **Sizes and energies are not derived.** The radial scale of each state is set by hand in gen/orbitals.ts. Sizes do not grow as n². The medium has no discrete spectrum, so nothing plays the part of E ∝ −1/n².
- The sendings themselves show no hydrogen structure. They are mostly the period's fundamental tone, with 2 or 4 sign changes a period, whatever n and l are. They are what the least-squares fit needs in order to put R_nl's nodes where it was told to put them.

Data: gen/orbitals/R_*.json (48 ways, fine 2, 41³, open ends, G^XOR+XOR, start lit .2), plus four new CPU runs at 29³ (below).
Scripts: /tmp/claude-1000/s/682900924797/scratchpad/hyd/py/*.py and js/*.mjs.

---

## 1. What the rules do with a sending: screened diffusion, measured

I Fourier-transformed G(r,τ) in τ at the period's tones (ω = 2πk/20). Each tone then rolls out as one damped wave, e^{-κr}/r, with a complex wavenumber κ fitted between r = 1.5 and 6.5:

| l | tone 0 (steady) decay | tone 1: decay / phase per step | Im κ²/ω (tones 1–4) |
|---|---|---|---|
| 0 | 0.29 | 0.66 / 0.67 | 2.8, 2.3, 1.9, 3.2 |
| 1 | 0.43 | 0.76 / 0.59 | 2.85, 2.72, 2.78, 2.92 |
| 2 | 0.60 | 0.82 / 0.52 | 2.71, 2.61, 2.60, 2.63 |

Im κ² ∝ ω, the same constant for every l: that is diffusion, with D ≈ 0.36 steps²/tick. The steady decay 0.29 gives the screening length ℓ ≈ 3.4 steps, which matches what was found before (hydrogen-scale-is-screening). At l > 0 the steady decay is larger only because the fit window includes the l(l+1)/r² rise.

So for a small sending, the cloud obeys ∂φ/∂t = D∇²φ − kφ + (what the nucleus sends), with k ≈ 0.03/tick. **That is the Schrödinger equation in imaginary time with a flat potential.** The rules supply the "kinetic" part (D plays ħ/2m) and a uniform loss k. They supply no 1/r. Everything below follows from this.

## 2. Angular part: derived from isotropy

A linear medium that treats all directions alike maps each Y_lm onto itself (Schur's lemma). Its eigenvalue depends on l and not on m. So the |Y_lm|·sign patterns are the medium's own angular modes, l is an integer, and there are 2l+1 m's per l. That is derived, but from isotropy alone. Any isotropic rule would give it.

Measured gain at the nucleus edge (r 0.8–1.3, steady, relative to l=0): l=0 1.00, l=1 0.45, l=2 0.26, l=3 0.058. Higher l is screened faster.

The 48 ways at fine 2 are golden-angle directions snapped to integer vectors (42 distinct ones). They are isotropic only up to l ≈ 3: the self-overlaps of Y_lm on the ways are within ±6% for l ≤ 2 and ±22% at l=3, and the leak into other (l,m) reaches up to 0.3. The m-degeneracy is broken by the same amount: l=1 gives 0.448 (m=0, along the hemisphere axis z) against 0.398 (m=1), 11% apart. l=2 gives 0.260 against 0.225, 14% apart. The ways' z axis is special.

What isotropy does not give is hydrogen's l ≤ n−1, and the same energy for every l at a given n. Both need the 1/r potential's extra symmetry (SO(4)).

## 3. Radial part: an integer ladder, but with evenly spaced nodes

I took the SVD of the period-response operator A (S → strobed F). Its modes are ordered by node count. Mode k has k radial sign changes (0, 1, 2, 3, 4) for every l, and the singular values fall by a factor of about 3–4 per added node:

| l | σ1/σ0 | σ2/σ0 | σ3/σ0 | σ4/σ0 |
|---|---|---|---|---|
| 0 | 0.32 | 0.11 | 0.035 | 0.010 |
| 1 | 0.24 | 0.072 | 0.023 | 0.0077 |
| 2 | 0.18 | 0.044 | 0.012 | 0.0035 |

This is the oscillation property of a smooth positive kernel. It means the rules do supply an integer count of radial nodes, the analogue of n−l−1. Each extra node costs about ×3–4 in field, which is why the films lose the outer nodes.

The node positions are not hydrogen's. The modes put their nodes about one step apart: l=0 at 1.25 and 2.2, then 1.22, 2.07 and 3.25, almost independent of the period (P = 6 to 60). Hydrogen's nodes spread out: 3s has its nodes at 1.9 and 7.1 a0 (ratio 3.7), and 4s at 1.87, 6.6 and 15.5 a0 (ratios 3.5 and 8.3). The spreading comes from the local wavelength growing with r in a 1/r well. A flat medium cannot do it.

A diffusive medium also cannot carry many visible nodes. With κ² = (k + iω)/D, arg κ ≤ 45°, so Re κ ≥ Im κ. Between two nodes the wave falls at least e^{-π} ≈ 1/23. Measured at tone 1, l=0: half a wavelength is 4.7 steps, and the wave falls e^{-0.66·4.7} = 1/22 across it. That is the "radial nodes only near the nucleus" result from hydrogen-from-emission, now explained. It holds for any period and any sending.

## 4. The fitted sendings: no n, l structure

| state | sign changes / period | power in fundamental | radial scale used | implied a0 (= 2·scale/n) |
|---|---|---|---|---|
| 1s | 4 | 0.52 | 1.50 | 3.0 |
| 2s | 4 | 0.82 | 0.90 | 0.90 |
| 2p | 2 | 0.58 | 0.75 | 0.75 |
| 3s | 4 | 0.82 | 1.42 | 0.95 |
| 3p | 2 | 0.65 | 0.45 | 0.30 |
| 3d | 2 | 0.53 | 0.50 | 0.33 |
| 4s | 4 | 0.89 | 1.92 | 0.96 |
| 4p | 4 | 0.51 | 0.65 | 0.33 |
| 4d | 2 | 0.16 | 0.30 | 0.15 |
| 4f | 2 | 0.48 | 0.375 | 0.19 |

- The sign changes are 4 for s and 2 for most others. They do not track n−l−1, and the dominant tone is the fundamental for nearly every state.
- **The radial scale is an input.** gen/orbitals.ts sets `scale = INNER/firstnode` (first node at 1.8 steps) or `PEAK/(2n)` for nodeless states. The implied a0 ranges from 0.15 to 3.0 steps, where hydrogen has one a0. 4f's peak sits about twice as far out as 1s's edge, where hydrogen has 16×. Every state is squeezed inside the screening length ℓ ≈ 3.4.
- The fit target is F/E = R_nl, with the rules' own fall-off E divided out. The outer nodes (3s at 6.7, 4p at 4.7) live in a field that is down 10⁻²–10⁻³ there, so dividing amplifies them.

- Every state uses the same period, P = 20. In this medium the radial wavelength goes as √P (about 2.1√P steps, since ω ≈ 2Dk_r² for ω ≫ k). If the timing were picked so that each state's shells had hydrogen's sizes (spacing ∝ n), the periods would have to go as n², so the frequencies as 1/n². That is hydrogen's energy law, but only as the image of its size law through the medium's dispersion ω ∝ k_r², the same as E = ħ²k²/2m. Neither law is fixed by the rules.

So, read honestly, the sending carries the radial form R_nl (through the inverse of G) and the scale (through INNER and PEAK). The rules carry it out and decide how much of it survives.

## 5. Self-consistency: the linear return map picks tones and Y_lm, not hydrogen

Suppose the nucleus sends what arrives back at it, S → G₀ ∗ S over the period. In a time-invariant linear medium that map is circulant, so its self-reproducing sendings are the single tones e^{2πikτ/P}. Together with isotropy, the self-reproducing patterns are Y_lm × tone, for every P and k. The return gains at the nucleus edge, relative to steady l=0:

| l \ tone | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| 0 | 1.000 | 0.688 | 0.549 | 0.471 | 0.424 |
| 1 | 0.448 | 0.419 | 0.387 | 0.360 | 0.340 |
| 2 | 0.260 | 0.256 | 0.248 | 0.241 | 0.235 |
| 3 (m=2) | 0.058 | 0.058 | 0.057 | 0.056 | 0.055 |

The gains are smooth and monotone. Nothing singles out a set of (n, l) and no two levels are equal. The strongest self-reproducing sending is steady and isotropic. Its cloud is e^{-r/ℓ}/r: nodeless and exponential like 1s, with a size ℓ ≈ 3.4 steps that the rules set. But r²ψ² is then e^{-2r/ℓ}, which has no peak at a0. Hydrogen's 1s has one.

## 6. Does the nucleus make the well? (CPU runs, 29³)

Method (js/common.mjs, js/mkdelta.mjs, js/exp.mjs, py/exp.py, py/well.py). One world per run: 48 ways, fine 2, open ends, start lit .2, carried 'goes along', G^XOR+XOR. A steady nucleus (r < .7, polarity +, brightness b = 0, .02, .1, .5) runs 41 ticks and its state is saved. Then I added ε = .2 times one tick's sending, δ± = C±(41) − O(41), where C± is the nucleus sending once at tick 40 with sign ± and O is the bare vacuum. I ran on to tick 90 and subtracted the unperturbed run. The result is the exact linear response of the vacuum to one sending, on top of a nucleus that keeps sending. The b = 0 case is the free response.

**Late-time loss rate of a sending's net polarity (t 70→90, whole box):**

| nucleus b | alike sign (+) | opposite sign (−) |
|---|---|---|
| 0 (vacuum) | .0610 | .0610 |
| .02 (dim) | .0614 | .0613 |
| .1 | .0626 | .0623 |
| .5 (bright) | .0675 | .0666 |

The shift is +.02·b at b ≤ .1 and +.013·b at .5. It is positive for both signs, so the nucleus makes the vacuum lose a sending faster, not slower. (The .061 itself is the 29³ box's lowest mode, not the bulk loss.)

**Where the extra loss sits.** I inverted ∂_tφ = D∇²φ − (k₀ + V(r))φ shell by shell (D = .36, t 48–62, 0.4-wide shells) and subtracted the vacuum:
- On the nucleus's own points (r ≈ .6): V = +.041, +.22, +1.35/tick at b = .02, .1, .5, i.e. ≈ +2.2–2.7·b. The nucleus absorbs what reaches it, both signs alike, so it acts as a sink.
- Just outside (r ≈ 1.0): V ≈ −.007, −.029, −.038. This scales with the D used in the inversion (−.022 at D = .28, −.036 at D = .44), so it is mostly a curvature artefact next to the sink. Taken at face value it is still far too weak to bind. A shell of depth .03, width .4 at r = 1 has strength V₀wR/D ≈ .03, where about 1 is needed.
- Further out (r 2.5–5.5), the alike sign sees more loss than the opposite: +.003/tick at b .1 and +.008–.012 at b .5. That is about .8–1.4 per tick per unit of held polarity. This is the ++→+ merge in Movement losing alike rays faster where the nucleus holds its sign. It is a barrier for the alike sign, and for the opposite sign nothing (|V| < .002).
- The nucleus holds its polarity as e^(−r/ℓ)/r with ℓ ≈ 2.5 steps in this box (3.4 in the 41³ files). Its polarity excess at r = 1.1 is .003 (b .02), .012 (b .1), .051 (b .5). Its total ray excess is gone by r ≈ 1.1.

**So g < 0 (repulsive) for both signs, and there is no Yukawa or 1/r well to fit.** By py/yuk.py, the measured well binds zero states: not 1s, and none of the twelve. A sending's afterglow has the same shape with and without the nucleus out to r ≈ 6 (vacuum and dim profiles at t 60 agree within 2–7%). The bright nucleus only hollows the middle (2.9e-4 → 4e-5 at r = .2). Whatever the timing, everything ends in the box's lowest mode. The timing is not washed out into hydrogen.

What this means: on the rules as written (XOR+XOR, field level), the vacuum around a nucleus has no state of its own to fall into. Hydrogen's shapes appear only because the sending writes them in. To derive hydrogen, some rule has to make the vacuum lose *less* near the nucleus, for the sign opposite to it, as 1/r over many steps. Nothing in Movement, meetings, refraction or creation does that now. The only loss that depends on sign (the alike merge) pushes the other way.

## 7. What would make it hydrogen: the one missing term

In imaginary time, hydrogen is ∂ψ/∂t = D∇²ψ − (k − g/r)ψ. That is the rules' medium plus a loss that falls near the nucleus as g/r, an attractive "potential". With it:

- the bound modes decay more slowly than the bulk, at λ_n = k − g²/(4D n²). They are discrete and go as 1/n². A sending's afterglow ends up in them, longest-lived first (1s).
- a0 = 2D/g, and node and shell radii grow as n², with hydrogen's node spacing.
- the l-degeneracy at fixed n comes out, and so does l ≤ n−1.

So in this picture the user's "timing is free" would stop mattering. Any sending would decay into the same discrete set of shapes, and the set would be hydrogen's. That would be a real derivation of quantization, sizes and energies.

If the well is the nucleus's own screened field, g e^{-r/ℓ}/r, the states that exist are limited. Critical screening lengths (computed in py/yuk.py, a0 = 1): 1s binds when ℓ > 0.84 a0, 2s when ℓ > 3.25, 2p 4.54, 3s 7.25, 3p 8.87, 3d 10.95, 4s 12.9, 4f 20.1. With ℓ ≈ 3.4 steps, holding all twelve states would need a0 < 0.17 steps, smaller than the ways can resolve. An atom with a0 of several steps needs ℓ ≫ 100 steps. That is the unscreening already flagged in hydrogen-scale-is-screening (holds:'many' for carried fields). A screened well would also bind 2s before 2p, so it breaks hydrogen's l-degeneracy, a checkable signature.

## Not done / open

- The well runs are l = 0 only, at 29³ and 50 ticks after the sending, on the field level (not the rays). A full self-consistent loop, where the cloud changes what the nucleus sends, is not built. An l = 1 or l = 2 sending would see the same V(r), since V comes from the steady l = 0 nucleus.
- The SVD and tone fits use the 41³ files, which have open ends at r = 10. The late-time decay rates per l (0.037, 0.065, ~0.12 per tick) are the box's lowest modes. They are separable in r and ordered like the zeros of j_l, with an effective sphere radius of about 11.5. They are not states of the medium.

## 8. What produces the pattern?

The user's reframing (2026-12-25): the sending is what carries hydrogen in. The question is what, under the current rules, would make a nucleus send it: Y_lm by direction, with its sign, and the period's time course that gives R_nl. No new rules.

**Bottom line:** nothing in the current rules does. The nucleus is a Source, and what it sends (bright, polarity, by direction and in t) is a formula given to it. No rule reads back what the vacuum returns, and no rule turns a held region. That matches "source exits are a free choice" (derivation-audit-decisions). Each of the three leads can supply part of the pattern, if it is given to the nucleus as structure or motion:

| lead | integer l | 2l+1 m's | m as | radial nodes / time course | sizes, 1/n² |
|---|---|---|---|---|---|
| feedback (nucleus sends what returns) | picks l = 0 only | – | – | picks the steady sending: no nodes, no period | no |
| rotation (pattern turning about z) | from the pattern's shape, not the turning | yes (m = winding) | winding, with frequency mΩ | one tone at mΩ; can't give m = 0 time courses | no; Ω is free |
| + and − sub-regions | yes: l = number of sign layers | orientations, yes | – | none; static | no |

### 8.1 Feedback: what reproduces itself is steady and isotropic
I built the missing loop on the measured response: the nucleus sends what arrives back at its edge (r 0.8–1.6, gen/orbitals/R_*.json, py/loop.py). The loop is linear, time-invariant and isotropic, so its modes are Y_lm × e^{iωt}. Their return gain |ĝ_l(ω)|, relative to steady l = 0, is:

| l | steady | period 20 | period 10 | period 4 |
|---|---|---|---|---|
| 0 | 1.000 | .674 | .533 | .379 |
| 1 (m=0 / 1) | .448 / .407 | .415 / .376 | .379 / .342 | .310 / .279 |
| 2 (m=0 / 1) | .248 / .239 | .242 / .234 | .233 / .225 | .209 / .202 |
| 3 (m=2) | .058 | .057 | .056 | .052 |

For every l the gain is largest when the sending is steady, and it falls with frequency. There is no resonance, so no period is picked out. The kernel g(τ) is positive and decays with τ, which rules one out: the dominant mode of such a loop is real and steady. Turn the feedback up until something sustains itself, and the first thing to do so is the steady, isotropic sending. Its cloud is the screened e^{−r/ℓ}/r: 1s-like, with no nodes and no shell peak. Everything else stays below threshold, in the order l = 0, 1, 2, 3. The fitted sendings (mostly the period-20 fundamental, sendings.json) are not modes of this loop. Its modes are single tones, and at period 20 they lose to the steady one.

### 8.2 Rotation: m is the winding, but the clouds twist
Run: a nucleus (r < .7, 21³, 48 ways fine 2, field level) sends a dipole that turns about z once every 20 ticks (`bright .5·|x cos ωt + y sin ωt|`, sign of the same; js/rot.mjs). Read the m = 1 part of the polarity, shell by shell, at t 60–80.
- In the turning frame the pattern holds still: t 60, 65, 70 and 80 agree to within a few degrees. So a turning pattern of winding m sends each m at frequency mΩ. m is an integer because the pattern has to close round the axis. That is the one place a time course comes from the rules' kinematics.
- But the lobe trails the nucleus more and more with radius: −40° at r 0.7, −75° at 2.3, −113° at 3.3, −155° at 4.7. That is ≈ 32°/step, against 34°/step predicted from G_11's tone-1 phase (0.59 rad/step). The strobed cloud is a one-armed spiral. Hydrogen's m = 1 state has its phase e^{iφ} the same at every radius, with no twist. Averaged over the turn, the density is the same all round the axis, like |ψ_n1±1|², but its radial profile falls monotonically with no nodes.
- Rotation doesn't give l (the pattern's shape is still put in), doesn't give m = 0 time courses (the s states' sign flips), and fixes no Ω. In the old lattice work (hydrogen-orbitals-from-rotation) a nucleus made of turning rays was blocked at λ/CYCLE ≈ 0.4. The current engine has no nucleus made of rays at all, only Sources, so a turning nucleus can only be told to turn.

### 8.3 + and − sub-regions: integer l from sign layers, a whole tower each
Runs (21³, steady bright .5, js/sub.mjs). At fine 2 the nucleus r < .7 is 7 points (the middle one and its 6 neighbours). The field is per sending point, at r = 2.3:
- all 7 alike (iso): l=0 2.1e-3; l ≥ 1 below 5e-5 (the ways' anisotropy).
- dipole, + at z = +.5 and − at z = −.5: l=0 cancels (3e-8), l=1 1.0e-3 (0.49 of the monopole per point), **l=3 −3.8e-4 (36% of l=1)**.
- + at both poles, − on the 5 in the middle plane: the monopole doesn't cancel (−9e-4, net −3 points); l=2 1.1e-4 (12% of l=0).

So sign layers give whole-number l: the lowest l a structure carries is how many times its sign turns along an axis, and its 2l+1 orientations give the m's. But a layered nucleus sends a whole tower (l, l+2, ...) and has to cancel all the lower l by hand. On 7 points it can't even hold a pure quadrupole. The |Y_lm| pattern on the ways is a cleaner way to send one l than any arrangement of the nucleus's own points. Nothing here is static-to-periodic, so it gives no time course and no radial nodes.

### 8.4 What would make the ladder discrete
None of the three gives the n ladder. The nucleus's possible periods are continuous: feedback picks none, rotation takes any Ω, and layers are static. The only discreteness that comes from what the nucleus can hold is the angular cap. 48 ways (42 distinct at fine 2) resolve (l+1)² ≤ ~42, so about l ≤ 3 cleanly and l ≤ 5 at most. 7 points hold sign layers only up to l ≈ 2. For n²-sizes and 1/n² rates the nucleus would need a discrete set of periods P_n ∝ n² (section 4: the medium's radial wavelength goes as √P). It would get one if its own internal round trip had discrete lengths, such as a closed ring of CYCLE steps run n times. That is the "l and m are counts on the finite ring" idea, and it needs a nucleus made of rays that close laps, which the current rules and engine don't have.

Scripts and data: py/loop.py, js/rot.mjs (rot_r20.json), js/sub.mjs (sub_iso/dip/quad.json). The text-length limit in ray/Program.ts was raised in my worktree only, so the turning source's timed kernel would compile.

## 9. A nucleus of non-trivial space

The question (2026-12-25): keep the rules, but make the space where the nucleus is non-trivial. Can a nucleus built that way give every quantum number? The main bet is Fock's: hydrogen's bound states are exactly the harmonics on a 3-sphere, n² of them for each n, with l ≤ n−1.

**What is put in:** the space. Choosing S³ (or S², or a ring) is a setup input, just as the sending was.

**What was run** (field level, CPU, js/graphrun.mjs, py/graphs.py, py/graphmodes.py). The rules of G^XOR+XOR (48 ways replaced by the graph's own edges, start lit .2, carried 'goes along') ran on closed graphs on their own. The 3D lattice was not glued on (see the limits below).
- **S³:** the 600-cell (120 points, 12 ways each, 720 edges). Its adjacency spectrum has the multiplicities **1, 4, 9, 16, 25** at the top, which is n² for n = 1–5, so the graph carries Fock's counting.
- **S²:** a frequency-2 icosahedral geodesic sphere (42 points, 5–6 ways). Multiplicities 1, 3, 5, then 3+4 for l = 3.
- **S¹:** a ring of 24, which the engine's field level returns as NaN from tick 1 (a 2-way space). I read the ring from S³ instead: every great circle of the 600-cell is a closed decagon of 10 steps.
- The graph tool pairs "straight on" from a 3D force layout, which breaks the 600-cell's symmetry. So I also ran with straight set by the true 4D geometry (the opposite neighbour in each vertex's icosahedron), which makes rays run on great circles. Refraction (trades) still uses the 3D layout's directions; the engine has no 4D vectors.
- Nothing was told to the nucleus except where to start. A one-tick pulse of + at one point (t = 40, bright .5) was used, minus an unpulsed twin. After that only the rules act. The response was projected onto the graph's eigenspaces, tick by tick.

**Results, S³ with geodesic straight:**

| n (multiplicity) | decay per tick, t 42–50 → 50–70 | time course |
|---|---|---|
| 1 (1) | .058 → .057 | steady fall, no sign change |
| 2 (4) | .27 → .38 | turns sign with the lap (period ≈ 10 ticks), gone within about one lap |
| 3 (9) | .09 → .063 | drops to ~15% within 2 ticks, bumps at the half-lap (t 45, the antipode), then rides on the n = 1 decay |
| 4 (16) | .18 → .35 | like n = 2: lap-period sign turns, gone in about a lap |
| 5 (25) | (starts at 0) → .063 | like n = 3 |

- **The degeneracies are the space's, and the rules split them by parity, not by n.** Odd n (even under the antipode) survive at the same rate as the uniform mode. Even n (odd under the antipode) die in about a lap. No family is self-sustaining, and the decay rates do not form a ladder. They are neither 1/n² nor Fock's (n² − 1) diffusion ladder.
- **There is one time scale, the lap: 10 steps round any great circle, the same for every n.** So P_n is the same for every n. With the outside wavelength ∝ √P (section 4), every state would get the same size, where hydrogen's grow as n².
- **With the force-layout straight**, the same pattern is weaker, and the even/odd split is not clean (n = 2: .285 → .069). The rules on a space follow its symmetry only as far as its straight lines do.

**S²:** the rules don't order the l families either. Late rates (t 50–70) are l = 0 .119, l = 1 .105, l = 2 .084, and the higher spaces .09–.13. The early rates are .10, .33, .29. l and its 2l+1 come from the graph's symmetry (put in), and no l is held.

**Answers to the questions:**
- n² degeneracies and l ≤ n−1: **present in the space you put in** (the 600-cell's spectrum is 1, 4, 9, 16, 25), and the rules keep the families apart only by parity. They are not selected or held by the dynamics.
- Does each mode's period set the outside scale? **There is only one period, the lap (10 ticks on the 600-cell, 2πρ in general)**, so every n would make the same outside size.
- Energies as 1/n²? **No.** On a fixed S³ the rules' dynamics would give decay rates growing with n (diffusion, ∝ n²−1), frequencies growing with n (waves, ∝ n), or one lap for all (rays, which is what the rules do here). Fock's S³ gives 1/n² only because it lives in momentum space, with a radius set by the energy itself (p₀ = √(−2mE)). A nucleus of fixed size in real space can't have that.

**Limits:**
- The S³ is not glued to the 3D lattice. The graph geometry holds at most 4000 points and takes its directions from a 3D layout, and a grid cannot carry the 600-cell's extra points. So "what it sends out" is not measured directly. From the above it would send the uniform decaying part (a plain isotropic sending, section 5's 1s-like cloud), plus lap-period bursts from the even n that die within ~10 ticks, inside the screening length.
- Refraction on the graph uses the 3D layout's directions, not S³'s.
- The ring S¹ is not run on its own (NaN on 2 ways).

## 10. A nucleus under the cloud's pressure

The user's picture (spec/answers.md, 2026-12-25, "Hydrogen, a nucleus with structure"): sending an electron to an atom changes its state. An electron is a − region pressing on an atom that is already polarized, and the nucleus must be built so that it gives way to that pressure, for example by collapsing into another state. The setup asked for:
- **Nucleus:** a small region of non-trivial space, with no source and no source rules: space plus the rays it holds, under the same rules everywhere. The alternatives were (a) a + region of plain space and (b) a told source, as a baseline.
- **Electron:** one electron's worth of −, added once.
- **Pressure:** only what the rules already do.

### 10.1 What was built
js/nuc.mjs, field level, CPU, 17³ box, 48 ways fine 2, G^XOR+XOR, start lit .2, no sources at all.
- **The glued 3-sphere.** The 120 lattice points nearest the middle (r ≤ 1.5) lose every lattice way between them: 1465 `part` edits. They are then joined as the 600-cell (720 `join` edits), with each 600-cell vertex placed by its (x, y, z) direction. Straight on along the joined ways is set by the 4D geometry, so rays go round its great circles (decagons of 10 steps). The 120 points keep their lattice ways to the outside, so S³ and the 3D lattice meet at every point whose lattice neighbours lie outside the ball (gluing "at every S³ point that touches the outside"). The joins make every point 60 ways wide, and they remove the fine-2 spread (spread 8 → 1). That changes how the outer vacuum spreads.
- **Control (a):** the same 120 points as plain space, with one join far away so the transport is the same (spread 1).
- **Nucleus:** at tick 20 every way of its points is lit + (event `light`), or only one way in five (`FRAC=5`, a dim nucleus), or only the hemisphere w > 0, or only one great circle.
- **Electron:** at tick 22 or 40, every way of the 120 points on the shell r = 2.7 is lit −. That is the same number of rays as the nucleus, so one electron's worth. Sometimes it was lit again later.
- Every run has an unlit twin, and all numbers are the difference. Pictures: pics/ (below).

### 10.2 Findings, in the order asked

**1. Stable arrangements: none. The only settled state is the vacuum.**

Net + held by the nucleus, ticks 20 → 30:

| nucleus | t 20 | 21 | 22 | 23 | 25 | 30 | 40 |
|---|---|---|---|---|---|---|---|
| S³, all lit | 7200 | 1239 | 517 | 183 | 45 | 2.3 | .01 |
| plain, all lit | 5880 | 995 | 295 | 213 | 93 | 30 | 3.3 |
| S³, dim (1 way in 5) | 1440 | 227 | 98 | 37 | 9.7 | 0.56 | – |
| plain, dim | 1200 | 537 | 233 | 90 | 34 | 13.5 | – |

- Whatever is lit, it is gone in 10–20 ticks. The S³ loses it faster than plain space: by t 30, 300 times less held (all lit) and 24 times less (dim). On closed great circles the alike rays come back head on and are lost faster to alike landings merging (++ → +).
- The S³'s internal pattern does not settle into a few states. "All" and "hemisphere" go to the uniform family (n = 1: 92% by t 26). "One great circle" keeps more n = 3 and n = 5 (24% and 18% at t 26) but decays all the same. There is no plateau and no second state.

**2. Does an electron make it jump? No. There is no state to jump from, and the electron does nothing a bare vacuum doesn't.**
- With the electron at t 40, after the nucleus has gone, the response is the same to 3–4 digits whether the S³ held a nucleus (all, hemisphere or circle) or never held one: −288.24 in the nucleus at t 42, −13.66 at t 45, −13.75 outside at t 50 in every run.
- A second electron at t 70 gives exactly the first one's numbers again. Nothing is remembered between the two.
- With the electron at t 22, while the nucleus still holds 517, the − annihilates the + where they meet. In the counted film this is a dark ring between them, the node where + meets −. The nucleus is driven to −178 at t 24, comes back to +12.6 at t 26, then decays at about 0.7 a tick to 0.25 by t 35. Without the electron it was 29 → 1.4 over the same ticks.
- On plain space the electron leaves a nucleus residue of about +1–2.5 for t 29–35. Without it the residue was 40 → 30 → 8 over the same ticks. So the electron removes the nucleus, and does not reshape it.

**3. Do the settled clouds look like hydrogen's?** There are no settled clouds. The counted film (pics/s3e22_form.webm, every tick from the first tick with a picture) shows:
- the lit ball;
- the electron's shell arriving, with the annihilation ring between them;
- the leftovers spreading through the box;
- a small + core inside a − remainder, with a node ring between, fading.

That ring is one node of an annihilation front, not a standing shell. Each frame is scaled to its own maximum (the counted look), so the late frames are 10³–10⁴ times fainter than the first.

**4. Does a settled nucleus send what sendings.json says, with nothing told?** There is no settled nucleus to send anything.

### 10.3 Why: what the rules' "pressure" is
The rules give two kinds of contact (G^XOR+XOR.ray, M.1 and /c):
- **Opposite rays that meet annihilate.** Between the + nucleus and a − electron this is the only interaction, and it subtracts. Each side is destroyed in proportion to what meets it. It is a sink, not a pressure, so it cannot push a structure into another arrangement. It can only remove it.
- **Alike rays that face each other turn back (bounce), and alike rays landing on one way merge (++ → +).** The bounce is the one elastic thing in the rules, a real pressure, but it acts only between the same sign: + on +, − on −. The merge destroys polarity wherever one sign is crowded, and that is what empties a lit nucleus in a few ticks (section 6 found it is 100% of the polarity loss).

So under the current rules a polarized region cannot be held. Polarity is not conserved locally (merges), opposite regions only cancel, and closed space (S³) makes the losses faster, because the closed lines bring alike rays back onto themselves. Something must hold polarity before a nucleus can exist without a source. For the nucleus to "give way" to an electron rather than be erased by it, the electron has to push without annihilating.

### 10.4 What it seems to need (not added; for the user)
Two things the rules don't do, written as plain wording rather than .ray, since the .ray language reference has not been checked for it:
1. **A held polarity.** Alike rays landing on one way keep both (the reading `holds: 'many'`, which the engine silently treats as 'one' for carried fields; hydrogen-scale-is-screening). Or a region whose closed lines carry rays without meeting themselves. Either would let a nucleus keep its + without being told to.
2. **A push between opposites that is not annihilation.** For example, the electron acts through its *charge* (which steers turning, the qv × B of /c) rather than its polarity. Then a − region would turn the nucleus's rays, and could move it between arrangements, instead of erasing them.

**Questions for the user:**
- (a) Should a nucleus's polarity be conserved by the rules (alike landings keep both, at least in a nucleus), or should a nucleus be something continually remade?
- (b) Is the electron's effect on the atom meant to go through polarity, so through meeting and annihilating, or through charge, so through steering?

### 10.5 Visuals (pics/)
- `s3e22_t020…045.png` and `s3e22_form.webm`: the glued S³ nucleus with an electron at t 22, counted (white-blue), every tick from the first tick with a picture, no blank frames.
- `ple22_*`: the same on plain space.
- `s3d_*`, `pld_*`: dim nuclei without an electron.
- `*_strip.png`: ticks 21, 22, 23, 25, 28 and 33 side by side.
- These are drawn by a port of session/Orbital.ts (planeOf, counted, RAMP) in py/counted.py, from the y = 0 plane dumped by js/nuc.mjs. ψ is the net polarity minus the twin, not divided by a fall-off, and the nucleus is not cut out.
- An editor preset `hydrogen.pressure` (plain-space nucleus plus electron, orbital view 'cloud', panel 'counted', every 1, from 20) is in my scratch worktree's session/Presets.ts only. It is not type-checked or run in the editor. The S³ version can't be a preset, because straight on along its joins has to come from its 4D geometry.

## References (what each says, and what we used it for)
- **Fock (1935)**, Z. Phys. 98, 145, "Zur Theorie des Wasserstoffatoms": hydrogen's bound states are the harmonics on S³ in momentum space, with radius √(−2mE). Used in section 9 to pick S³ and to explain why a fixed real-space S³ gives the counting but not 1/n².
- **Madelung (1927)**, Z. Phys. 40, 322, and **Bohm (1952)**, Phys. Rev. 85, 166: Schrödinger's equation as a fluid with a "quantum pressure", whose stationary states are hydrostatic balances. Used as the model of what "the cloud's pressure" would have to be: an elastic, gradient-driven push. The rules' opposite-sign contact is annihilation, which has no such term (10.3).
- **Couder & Fort (2006)**, PRL 97, 154101; **Fort et al. (2010)**, PNAS 107, 17515; **Bush (2015)**, Annu. Rev. Fluid Mech. 47, 269: walking droplets get quantized orbits from the memory of their own waves. Used for the requirement that the medium keep a memory long enough to quantize. Here the cloud forgets within ~10 ticks (the second electron repeats the first exactly), so no wave memory builds up.
- **Bjerknes forces** (V. Bjerknes, Fields of Force, 1906): pulsating bubbles attract in phase and repel out of phase. Used as the pattern for a pressure between regions that depends on phase or sign without destroying them. The rules have it only between alike signs (bounce).
- **Boyer (1975)**, Phys. Rev. D 11, 790; **Puthoff (1987)**, Phys. Rev. D 35, 3266: stochastic electrodynamics, where the ground state is a balance between radiating and absorbing from the vacuum. Used for the "nucleus is continually remade" option in question (a), and for reading the settled vacuum as the only balance the rules reach.
- **Kelvin (1867)**, Phil. Mag. 34, 15, "On vortex atoms", and **Skyrme (1961)**, Proc. R. Soc. A 260, 127: atoms and particles as topologically stable knots. Used for the idea that a nucleus needs a conserved, topological reason to persist. Closed S³ lines were the candidate, and they lose polarity faster (10.2).
- **Bohr–Sommerfeld quantization** (Bohr 1913; Sommerfeld 1916) and **de Broglie's double solution** (de Broglie 1927, J. Phys. Radium 8, 225): orbits allowed where a whole number of waves closes. Used for the "n laps of a closed ring" ladder (8.4, 9) and the lap period of S³.
- **Barut's self-field QED** (Barut & Kraus 1983, Found. Phys. 13, 189; Barut & Van Huele 1985, Phys. Rev. A 32, 3187): the electron acting on its own field gives Lamb shift and spontaneous emission without quantized fields. Used for the feedback loop of section 8.1 (the nucleus sends what returns).
- **Wheeler (1955)**, Phys. Rev. 97, 511, "Geons": a lump held together by its own field's energy in curved space. Used for the "nucleus of space holding its own rays" setup of 9–10. Under these rules the geon leaks in a few ticks.
- **Snap-through and buckling multistability** (e.g. Thompson & Hunt, Elastic Instability Phenomena, 1984): a structure under load with a few stable shapes jumps between them past a threshold. Used as the target behaviour for "the nucleus gives way to the electron by collapsing to another state". It needs elastic pressure and a held structure, and neither is present (10.3).
- **Faraday waves and pattern selection** (Faraday 1831; Edwards & Fauve 1994, J. Fluid Mech. 278, 123): a driven medium picks a few discrete patterns. Used as the analogue for a driven nucleus (section 8, the told source) picking modes. The rules' response has no resonance (8.1), so nothing is picked.
