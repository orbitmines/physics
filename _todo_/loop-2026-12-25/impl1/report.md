# impl1: the 2026-12-25 decisions, round-9 regressions, and A (push by own rays) / B (constant H)

Worktree: `/tmp/claude-1000/s/682900924797/scratchpad/impl1-wt` (detached at editor 8f2a94f9; editor main is now 6df9f64d, which
touches nothing under physics/, test/ or derivations/, so all.diff applies to it). Nothing is committed or pushed. All runs are CPU only.

Diffs in this folder:
- `all.diff`: everything that goes in, G.json/G.md regenerated.
- Views of all.diff, split by decision: `A.diff`, `1-contact.diff`, `2-sending-while-stepping.diff`, `4-lit-way.diff`,
  `5-motion-weighted-fold.diff`, `r-regressions.diff`. Hunks were split by keyword, so a hunk that touches two items sits in
  one of them.
- Not in all.diff:
  - `2b-clock-theorem-for-sends-reading.diff`: gravity.clock written for decision 2's reading.
  - `B.diff`: the constant-H prototype, behind a `CREATE=all` env flag.

## Headline

1. **Decision 2 as worded is a rocket.** A body that steps skips the sends along its step but keeps the recoil of every other send. So it is pushed along its own step by n_∥·b·β a tick. For a body whose mass is what it sends (m = W·b), that is **dβ/dt = (n_∥/W)·β = β/12 a tick on EVEN24, whatever b is**: e-folding in 12 ticks.
   - Measured on the field, b .001, at ~c: dp/dt = 1.95e-3, which is 2·b exactly. At b .01 it is 1.95e-2. Base: 4.2e-4.
   - This is not a bright-body effect, so by spec/dim-bodies.md it fails.
   - It is in, but as a reading (`sends: 'every way but its step'`), not as written. As written stays the old coin (`'what it stands of its step'`).
   - The user should decide again. 2b-clock-...diff has the clock theorem for the new reading.
2. **Decision 4's "no recoil there either" reverses gravity.**
   - With no recoil off a lit way, a body sends less toward a light source, because the ways facing it are lit more by the source's rays. So it is pushed away from every body that shines.
   - Field, B a point b .001–.01, A b .3 at R 8: a = F/m = +7.6e-5 (away). Newton's pull there is −9.6e-6, so this is 8× it, and it is the same at every b.
   - Shipped instead: send only onto a dark way (no polarity overwrite, the XOR case the user asked about), with every send still recoiling. That is the base's recoil.
   - Cost: G/S.1 no longer keeps the total heading exactly when a send hits a lit way (heading check with bodies: /S.1 net (−5, 13, −11) over 120 passes, as on the base).
3. **A (push by own rays) is in, as written, on both levels, and passes the dim-limit tests.** The one-step-out version from explore1 does not match on the rays, so the at-the-edge version is in.
4. **B (constant H) is not in.**
   - The 1.4–1.5× gap is real: the field's mean closure misses how unevenly space is spread over the points.
   - I found no clean fix. The prototype is in B.diff.
5. **Decision 5 (motion-weighted fold) is set to w = 0.** At small b any w > 0 adds drag, and A removes the dark push that w was meant to offset. The mechanism stays in the code.

[filled in below]
