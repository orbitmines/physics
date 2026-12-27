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
