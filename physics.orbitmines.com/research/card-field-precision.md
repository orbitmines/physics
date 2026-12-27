# The field on the graphics card: precision (open option, parked 2026-12-27)

The rays run on the card are the same to the bit as on the processor. The field is not. The processor works each step out in
64-bit and keeps it in 32-bit. The card works in 32-bit throughout. The question was whether the big field tests (pull@R at 36³
and up) can run on the card: they would run 17× faster (36³, 300 ticks, run and twin: 41 s against 715 s on one thread).

## The bar, and what was found

The bar: every body's R²F within 2% of the processor's, in both read windows.

pull@R at 36³ (G, bodies to R 12, same seed), card against processor:

- **Window 180–240:** every body agrees within 0.5%.
- **Window 240–300:** two bodies are over the bar, at +2.26% (R 10) and −2.69% (R 12). The rest are within 0.8%.

The 2% bar is not met.

## Where the difference comes from

These checks use a 20³ open box, a source of .05 and three test bodies at R 4 and 6, with 20-tick windows over 200 ticks. They
emulate the card's 32-bit arithmetic on the processor: `Math.fround` on every real operation of the chosen kernels, a probe
that is not kept in the engine.

| 32-bit in | Difference from the processor, R 6 bodies |
|---|---|
| nothing (a one-time 1-ulp nudge to 1 field value in 97) | ±0.6%, does not grow |
| field0 only (face, prod, take, sinks, pushed) | ±1.5% |
| field2 only (the meet) | ±1.3% |
| field3 and field4 only (gain, recoil) | ±1.2% |
| the rules and field1 only | 0.00% |
| every kernel (the card) | 2–4% (the card itself: up to 3.9%) |

- No single kernel carries it. Every group of real-valued kernels adds about the same, and the sign changes from window to
  window. It is noise in the reading, not a drift from one sum, so compensated sums (Kahan) in one or two kernels cannot pass
  the bar.
- The field values themselves stay within one 32-bit step of the processor's after 30 ticks (2.4e-7 relative). The noise is in
  the pull, read as a small difference between a run and its twin.
- The processor's own reading carries about ±0.6% from keeping the field in 32-bit (the nudge row).

## The option, if it is wanted

Double-float (df64) for every real operation in the field kernels: each real held as two 32-bit numbers (two-sum and two-product),
with df64 `exp` and `sqrt`. It would go in languages/WebGPU.ts, for the field's kernels only.

- **Cost:** about 3–5× the card's arithmetic, so still about 4× faster than one processor thread at 36³. The field kernels' WGSL
  grows about 3×.
- **Work:** 1–2 days, then this comparison run again at 36³ and 52³.
- **A cheaper way:** read longer windows, or the mean of several. The rounding noise is per tick and does not build up, so it
  falls with the length of the window.

Decision 2026-12-27: the big field tests stay on the processor. The laws runner now runs several jobs at once on the free cores
(server/Laws.ts).
