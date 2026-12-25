# Article edits for you (Physics.tsx lines that don't start with [TODO])

The [TODO] paragraphs have been rewritten in place to say only what's measured. These are lines I didn't touch because they're yours. Each has the line as it stands, why it's off, and a suggested wording.

## Table rows

- **`['measured', 'isotropy', …]`** "agrees to ±15%". This holds only on EVEN24: the pull's isotropy depends on the ways' fourth moment (critic round 3 #1, fixes3). Suggested: "…agrees to ±15%, on 24 ways whose fourth moment is alike every way."
- **`['proved', 'dynamics.selfpush', …]`** "53σ … 4.4 times the field's". This is stale. Since 8416275b the rays give .0268 ± .011 against the field's .0348 in the settled vacuum; the old 4.2–4.4× came from a hand mass entering ν. With the body's own rays only, the rays give .0596 ± .0009 against the field's .0847, 28σ apart (critic round 9 #5).
- **`['open', 'Hubble tension', …]`** cites a0.measured, which now stands false. Suggested: "Each point grows faster where there is matter, but as a share of the space there that fades as 1/t, so these rules give no lasting local difference in H to compare with the tension."
- **`['proved', 'em.steer', …]`** "98% on the rays". The theorem says 97%.
- **'proved' labels in general.** The table's "proved" only means the theorem `stands`. These stand while a hole contradicts them (critic round 9, the table in round9.md):
  - **gravity.newton:** the third law fails between unequal bodies, and there is no orbit in the code.
  - **gravity.equivalence:** outflow per unit of mass rises 1.96× from b .02 to b 1.
  - **Stand on algebra or `true` only:** gravity.fall, shadowing, metric, deflection, horizon.
  - **Stand although the run found a failure:** gravity.waves, dynamics.selfpush, gravity.phase.
  - **heading.kept:** tested with no bodies.
  - **dynamics.equivalent:** rays and field disagree on the self-push.

  Consider a third label, such as "stands, with caveats", for these.

## Header comment (top of Physics.tsx)

- Around line 105: "magnetism comes out of the same integral". It doesn't. The force is even in each charge for any planar setup (critic round 3 #3, fixes3), so there is no magnetic force.
- Around line 115: "`tests/nopolarity` measures it". No such test exists in either repo.

## Things the article says that the current rules don't do

- "Why there is gravity", fact (1): the vacuum creates on one tick and annihilates on the next. The settled vacuum doesn't beat: every tick /1 takes about 3,900 rays, /2 makes about 3,900, and ρ stays at .195–.202 (critic round 8 #5). Check whether this is a [TODO] paragraph; if it isn't, it's yours to change.
- The electron-cloud numbers (5–7× within 3 steps, 3.5–4.3× within 2) don't reproduce, and no script makes them (critic round 8 #4).
