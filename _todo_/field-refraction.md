# Field refraction is grand-canonical; the rays are canonical (2026-12-24)

Found by the dynamics prover (editor `physics/Dynamics.ts`, theorem `dynamics.pass`).

- On the rays, /t trades keep a point's count N and summed step P **exactly**.
- One pass of trades on the rays matches the exact shuffle over every way of lighting a point with that N and P: all 2^24 configurations counted, agreement within 0.4σ.
- The field's /t is `ρ_d = 1/(1 + e^(a + b·d))`, which keeps N and P only **on average**. It leaves out the correlation within a point (one more ray here means one fewer there).
- Size of the gap: on the spread of headings Q_xx, from the prover's start, the field does 4.50e-3 and the rays 3.84e-3 ± 0.17e-3. The exact shuffle gives 3.91e-3.
- Count and heading agree on both levels. Only higher moments differ.

Open: a field form for /t that gives the canonical mean without summing 2^24 configurations per point each tick (the editor must not lag). For now the gap is kept as a measured correlation in `dynamics.pass`.
