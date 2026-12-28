# Speed: what is next (2026-12-28, parked before travel)

## The derive, timed (one thread, CPU seconds, on the engine as landed)

| Entries | CPU |
|---|---|
| pulse ×7 | 3650 before the shared series (88a1422c), 1787 now |
| shield ×8 | 797 (about 100 each) |
| shape ×13 | 755 (about 58 each) |
| phase ×12 | 695 (about 58 each) |
| coast | 990: the rays coast `[rays,16,1,.5,all,1000,8]` alone is 550 |
| off ×2 | 460 |
| alone and pair ×14 | 224 (about 16 each) |
| sends and doppler | 9 |

**electro**, which ran on one thread beside the pool, part by part:

| Part | CPU |
|---|---|
| XOR pass | 21 |
| XOR keep | 4 |
| XOR cloud 36 | 531 |
| XOR cloud 20 | 96 |
| EM pass | 30 |
| EM shared | 4 |
| EM steer | 101 |
| **EM cloud 36** | **3378** |
| EM cloud 20 | not timed |

**levels()** took 551 s wall. It ran on the derive's main thread, and while it ran, no worker could be given its next run.

**What this means.** EM's cloud at 36 is the derive's critical path, at about an hour on one thread. Everything else fits in about
25 min on 6 workers at nice 10. The 4.7 h runs were nice 19 under a load of 20 or more, with levels holding up the pool and
electro serial.

## Done but not landed: research/perf-next.patch

The patch is against 49023f7c and applies with `git apply research/perf-next.patch`. It does four things:

- **electro split.** gen/electro.worker.ts runs one part (`workerData.part`), and gen/derive.ts puts the 9 parts in the pool, the
  two clouds first.
- **levels() in the pool.** It runs in a worker (gen/derive.worker.ts, `workerData.levels`), no longer on the main thread.
- **nice 10.** `npm run derive` and the server's own derive (server/Theorems.ts) run at nice 10, no longer 19.

A full derive with the patch ran 1995 s and was stopped before EM's cloud at 36 finished. Every other entry and part had
finished by about 1940 s. Not yet checked: that the electro it puts together equals electro() run whole. Run the derive once
and compare derivations/G.json's `electro` field with one from before the patch. They should be the same, since each part is the
same call.

## Next

1. **EM cloud 36.** Profile it (physics/ElectroDynamics.ts `cloud`, XOR+XOR at 36³). It is a field run, so it has the field's
   CPU limits (physics/Field.ts). Its seeds could run in parallel as separate pool jobs: `cloud(theory, N, T, seeds = 4)`, each
   seed its own world.
2. **The rays coast (550 s).** Its 8 seeds could run as separate pool entries.
3. **Laws jobs.** Check on the live server that a restart takes running jobs on (`taken on from the server before`), that
   `a run taken up from before` shows after a worker dies mid-job, and that inverse-square on G at 52³ lands.
4. **The card's field** is parked: research/card-field-precision.md.

## Open: XOR on the card, the (0,−6,8) probe (2026-12-28)

XOR's field goes on the card (server/Laws.ts CARD_FIELD), labelled "card df64, within the CPU's own chaos". pull@R at 36³, 300
ticks, windows 180–240 and 240–300, each against the CPU's unnudged run:

| run | mean | rms | worst | (0,−6,8) w1 / w2 |
|---|---|---|---|---|
| CPU, every real ±1 ulp (a) | −0.31% | 0.51% | 1.20% | −0.50 / −0.65 |
| CPU, every real ±1 ulp (b) | −0.66% | 1.20% | 3.15% | +0.48 / −0.41 |
| card | −0.86% | 1.32% | 2.84% | −1.90 / −2.84 |
| card, ±1 ulp (a, b) | −1.14%, −0.83% | 1.83%, 1.42% | 4.82%, 3.04% | −2.17 / −2.76, −2.07 / −2.27 |
| card, ±1 ulp, twin nudged too (c, d) | −0.88%, −0.67% | 1.53%, 1.31% | 2.74%, 2.80% | −2.74 / −2.73, −1.69 / −1.75 |

- A single nudged value changes nothing; every real nudged gives the CPU's own chaos.
- One tick from one state, every body's pull on the card is the CPU's to ~1e-16 (16³, 24³, 36³); one card call of 10 ticks is
  ten calls of one to the bit; the field lists' differences have no sign. pushl leans up (180 to 21 in 60 ticks), away down
  (2 to 14): both ~1e-12 of a step, too small to move a step's timing.
- Open: (0,−6,8) reads ~2% low on every card run and ~0 on the CPU's; (−8,−8,4) leans the same way less. No cause found.
  A verdict that hinges on one probe like it should be caught by the CPU cross-check (Measure.ts `cross`).
- G at 52³ (the reals split across two bindings): every body within 0.68% over the whole window, signs mixed.
