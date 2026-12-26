# Momentum as motion: four dynamic readings for /S.v (decision 6)

The user (2026-12-26): "some way of dynamically phrasing what momentum is, somehow that inside makes dynamically sense of when one is actually moving/internally updating etc.. in a kind of 'everything is motion' kind of way."

**What G.ray says, and what it leaves open.**
- G.ray writes momentum in only one place, /S.1: `s.momentum = s.momentum - x.ray.along`.
- /S.v is `x.move`, and no Ray defines it. The lowering reads β = p/√(m² + p²), with p counted in whole rays and m in sends a tick.
- So a dim body has no slow speeds (R3, R5). A step moves every point one whole place off its own settled cloud, so every step kicks it by Δv ≈ 1.1×10⁻², at every size (N1).
- Each reading below replaces that lowering with something the rules already do.

**Syntax.** Every construct below is in G.ray, XOR+XOR.ray, or the confirmed list (`r.joined`, `list.drawn(k)`, `a.min(b)`, `x.was`). Anything else is marked "to confirm".

---

## M1. A body is rays going round, and momentum is their net heading ("everything moves at c")

**The picture.**
- Every ray goes a step a tick. A body is a region where rays go round: a closed space like the nucleus, or the turning a body's points do (memory: "a body is a region of turning, not one surviving ray").
- At rest, its rays' headings cancel. All of its motion is internal: the body's clock.
- Moving means its rays' headings no longer cancel. The body goes at the mean heading of its rays, β = |Σ along| / N.
- Whatever part of each ray's step goes into the mean is not left for going round: √(1 − β²). That is the move-or-emit clock the article already has (gravity.clock), now read off the rays themselves.
- **Mass is how many rays it is made of.** A kick of one ray turns the mean by 1/N.

**Wording.** For /S.v, the comment and a lowering of `x.move`:
```
/* a body is the rays going round in it: it goes where they head on the whole, and what of their step goes along is not left for going round */
rule /S.v "Transport" (x: Source{moves}) => x.move
```
- The lowering needs the sum of `r.along` over `x.rays`. `x.rays` is used in the `was` reading, but a sum over a list is **to confirm**.

**What it predicts.**
- **Inertia:** N, the rays the body holds, not its sends a tick. A dim body (few sends) can still be heavy if it holds many rays. This answers R3's "a dim body can't be posed slowly" directly: Δβ per kick = 1/N.
- **The equivalence principle:** the pull acts by refraction on every ray the body holds, alike. So the pull per unit of inertia is the same for every body made of rays: weak equivalence by construction. This is the same argument as Einstein's light-box (a box of light weighs E/c²).
- **The step kick:** the body's place is the centroid of its rays, which moves by fractions of a step every tick. There is no whole step and no off-cloud jump, so N1's kick should vanish.
- **Orbits:** set by the mean heading turning under refraction. A body made of N rays orbits if refraction turns its mean heading by the pull every tick, with no granularity below 1/N.
- **The cost:**
  - It needs bodies made of held rays (closed spaces) that can move. Today a closed space is fixed in the lattice: its joins would have to shift with the centroid. That is an engine change for edited spaces.
  - For ordinary bodies (sources) it means the "rays a body holds" must be counted. Candidates: its own sent rays within its boundary, or the rays on its points.

**Literature.**
- The light-box: Einstein, Ann. Phys. 20, 627 (1906).
- Zitterbewegung (the electron's local speed is c): Schrödinger, Sitzungsber. Preuss. Akad. Wiss. 24, 418 (1930); Hestenes, Found. Phys. 20, 1213 (1990).
- Feynman's checkerboard (a particle moves at c and its mass is its rate of turning): Feynman & Hibbs (1965), problem 2-6.
- Four-velocity |u| = c, so a body at rest moves wholly in time: Minkowski (1908).
- A massive particle as confined light: Wilczek, *The Lightness of Being* (2008), ch. 3: mass mostly from confined motion.

## M2. Momentum as the share of sends it withholds ahead (move-or-send, read as a rate)

**The picture.**
- Each tick a body's points either step or send (the user, 11-25: "Whenever one moves, one cannot emit … in the direction of movement").
- Read momentum as the asymmetry in its own sending: the rays it would have sent ahead but didn't. p is then visible in its outflow, and it is exactly what the vacuum's heading balance sees.
- **Wording:** /S.v's comment: `/* a body's momentum is what it holds back ahead of what it sends: it steps where it withholds */`. The lowering keeps p as now, but takes the step chance from the sending asymmetry, so p and the outflow are one quantity. A to-confirm reading of `x.move`.

**What it predicts.**
- **Inertia:** still the sends (m). A dim body is still light, and still hot.
- **The step kick:** unchanged.
- **Conservation:** the books balance by construction: body p + outflow heading.
- It fixes bookkeeping (heading.kept with bodies), not dynamics. **The weakest of the four for orbits.**

**Literature.** Radiation reaction and photon rockets: the momentum a body loses is what its asymmetric emission carries away (Ackeret 1946; Abraham–Lorentz).

## M3. Moving is trading places with the point ahead (S7)

**The picture.**
- A body goes a step by swapping with the point ahead (`Vertex.swap`, an existing word). The vacuum's rays on that point go behind it.
- Momentum is the rate of swaps. The cloud is carried along with the body rather than left behind.

**Wording:**
```
/* a body goes a step by trading places with the point ahead; on that step it sends nothing ahead */
rule /S.v "Transport" (x: Source{moves}) => x.move
```
Lowered with `x.vertex.swap` (the word exists in the editor; its use in `move` is **to confirm**).

**What it predicts.**
- **Inertia:** as now (sends), unless combined with M1.
- **The step kick:** reduced, since the cloud swaps with the body. 2026-12-20 on the older vacuum: dim bodies coasted at 48+ ways.
- **Orbits:** possible if the kick goes. The momentum granularity is still whole rays (combine with M1 or M4).

**Literature.** The polaron carries its cloud with it and renormalises its mass: Landau & Pekar (1948); Fröhlich, Adv. Phys. 3, 325 (1954).

## M4. The dressed body: momentum is the body's p plus the heading of its own cloud (a measurement first; no wording)

**The picture.**
- The step kick is momentum moving between the body and its own settled cloud. /c, /t and /2 keep the heading exactly, so nothing is lost: it changes hands.
- Define momentum as the body's p plus the net heading of the rays within its cloud (r ≤ R_d, the screening length, ~3–5). Then a step moves momentum from cloud to body, and the dressed total should be smooth.
- This is M1's "a body is its rays", read off today's bodies.

**What it predicts.**
- **Inertia:** the dressed mass, the body plus its cloud.
- **The step kick:** internal, so the dressed p is continuous across a step.
- **Orbits:** if dressed p obeys dp/dt = F smoothly, the orbit failure is a bookkeeping artefact of reading the bare p. If it doesn't, the kick is real.

**Literature.** Mass renormalisation of a dressed particle: the polaron; the classical electron's electromagnetic mass (Abraham 1903; Lorentz 1904). Here the cloud is the vacuum's, not a field's.

---

## Ranking

| reading | wording change | engine change | fixes the kick? | fixes dim inertia? | WEP | "everything is motion" |
|---|---|---|---|---|---|---|
| **M1** rays going round | /S.v comment + lowering (to confirm) | moving closed spaces | yes (no whole steps) | **yes** (N rays) | **by construction** | **yes, literally** |
| M4 dressed | none | none (a measurement) | tests whether it is internal | partly (cloud mass) | measurable | yes (body = its rays) |
| M3 trade places | /S.v comment | `swap` in move | probably | no | – | partly |
| M2 withheld sends | /S.v comment | small | no | no | – | partly |

**Recommendation.** **Test M4 first.** It is a pure measurement on today's rules, and it decides whether the kick is real or bookkeeping. **Then prototype M1**, the user's picture taken literally. Inertia = rays held, the clock = what isn't spent moving, and the equivalence principle comes for free.

---

## Brief for the researcher

**T-M4 (no change; rays and field, F64, the K-trick, SPEED 2²⁰, A and c0).**
- **Set-ups:** N1(b)'s step set-up (N = 1, 19, 81, b .004, from rest with v .004), and C1(c)'s orbit start.
- **Each tick, record:**
  - (a) the body's p;
  - (b) the cloud's heading: Σ offsets of lit ways within r ≤ R_d of the body's centroid, R_d = 2, 4 and 6, minus the same in a dark-body twin run (so only what the body adds counts);
  - (c) their sum.
- **Pass:**
  - (c) is continuous across each step: the jump in (c) is under 10% of the jump in (a);
  - d(c)/dt matches the applied pull to 10% over 2000 ticks (the K-trick removes the granularity).
  - Report the dressed mass, d(c)/dv, against N.

**T-M1 (prototype, worktree only, engine probe).**
- **The body:** a sealed 24-cell holding + (the hyd nucleus, /t off on it), with the 24-cell's points remapped onto the lattice each tick at round(centroid + offset).
- **Motion:** the centroid advances by Σ(along of held rays)/N each tick, as a real number. A join map is shifted when the rounded centroid moves.
- **Tests:**
  - (a) Give it a heading imbalance of k rays (k = 1…10, N = 192). Measure β against k/N and the internal rate (meetings or sends a tick) against √(1 − β²).
  - (b) Beside a held b .1 body at R 8: is the acceleration the same for 24-cell and 600-cell bodies (WEP)?
  - (c) A circular-orbit launch.
- **Field:** the same with the field's per-way shares on the closed space. Report rays against field.
- **Pass:** β = k/N to 5%, the clock is √(1 − β²) to 5%, WEP within 3%, and the orbit bound for 3 periods.

**If T-M4 passes,** the article can say "a body's momentum is its own and its cloud's". **If T-M1 passes,** /S.v's comment becomes M1's wording, for the user to confirm.
