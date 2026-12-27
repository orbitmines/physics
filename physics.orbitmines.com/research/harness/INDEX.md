# Harnesses

Measurement scripts from the 2026-12-25 loop (`../2026-12-25/`), ported to run on this repository's own engine through
`engine.mjs`. There are no scratch copies. Run them from this folder with Node 22.18 or newer. Settings are environment variables,
each named at the top of its script.

- `TREAD` picks the reading of /t: `R0` as written, then R1 to R6 (`R6` takes a coin, `Q6`). It sets `readings.trades` (Kernel.ts `Trades`).
- `READINGS='{"…"}'` sets any other reading.

| script | what it measures | where its results are discussed |
|---|---|---|
| `clock.mjs` (was hyd/pk/pk3) | A1: a packet whose clock is its own rays' motion. The rays are tagged, and tags are followed through /c and, by identity, through /t (`follow: true`, Kernel.ts). It reads per tick: alive, Σheading, centroid, trades, deaths, and internal against external partners. | hyd/why.md §45 |
| `l1.mjs` | L1: tagged light trains on the rays past a held dim source. It reads survival, exit heading and transit time at a plane against a sourceless twin. | hyd/why.md §42, loop2/research.md |
| `l2b.mjs` | L2: Shapiro timing on G's field. It uses a held source and a pulse moving past it, four worlds (A−B against C−D), and reads the plane-crossing flux and its centroids. | hyd/why.md §42 |
| `e2f.mjs` | E2: the pull on a held test body beside an intact or broken nucleus of space (the 600-cell), or beside a plain source, on the field. It reads momentum and push at a plateau. | hyd/why.md §37 |
| `rsnap2.mjs` (+ `common.mjs`) | The nucleus of space on the rays. It reports survival of its closed ways (jw), the parity of modes, and electrons arriving. | hyd/why.md §41, §44–45 |
| `v1.mjs` | V1: a vortex ring of heading in G's vacuum against an unraised twin, and the shear-wave decay (ν). | hyd/why.md §39 |
| `flux-field.ts` (was refraction/flux) | The dim mass's heading flux on the field under each /t reading. It sums over whole shells (a 1/R² density gives the same sum at every R), with isotropy cones. | refraction audit |
| `flux-rays.ts` (was refraction/rayflux) | The same on the rays, against a twin with the same seed, averaged over ticks and seeds. | refraction audit |
| `phase-flux.ts` | P5a on the field: the vacuum's share and the shell flux of a held dim body. | phase/why.md |
| `phase-vac.ts` | P5a on the rays: the settled share, in windows of 25 ticks, as written or with `TRADE_ONE=1`. | phase/why.md |

Not ported:
- The Python analyses (`an*.py`), which read these scripts' JSON and are in `../2026-12-25/` beside their data.
- Scripts that patched an engine copy for a reading that is not in main: the creation variants (hyd/d2pre CV), and the LAND and LANDQ probes that main already reads through its environment.
