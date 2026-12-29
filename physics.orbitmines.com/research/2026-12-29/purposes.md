# Why each two-phase addition exists (2026-12-29)

The user: "consider why those decisions were meant in the first place when fixing them without thought". Every changeable
addition below has a purpose. A fix for gravity may change an addition only if the purpose still holds, checked by the test
named. A change that breaks a purpose has to meet it another way first.

| addition | why it was added (source) | purpose check a fix must pass |
|---|---|---|
| (a) /1 no-carry veto, `unless a.vertex.carries(b.vertex)` | A fold makes an edge between two multi-point hubs inner while rays sit on it. Two rays then share one hub line and one is overwritten, so Σ polarity wandered −92..+138 (notes.md §19-20). It also keeps hubs from percolating (largest hub 14-27, not 40% of space). | Σ polarity and Σ charge exact over 1000 ticks (XOR, XOR+XOR); largest hub ≲ 30 points at 10³; no ray overwritten (count). |
| (b) /2's 1-bit block ahead of a lit ray (`was.lights_around`) | Without it there are two attractors: the vacuum settles at ρ ≈ .48 or blinks, and an emptied patch stays lit at .97. A signal front dies by t 3 (§18-19). With it there is one vacuum from every start (ρ .100), the patch heals, and a front travels. | One ρ from starts .02, .2, .8; an emptied 3³ patch heals; the front from one flipped point keeps travelling at ≤ 1 hop a tick. |
| (c) point-phase guards, /2 at Vertex{neutral} and /t at Vertex{busy & vacuum} | Inside a phase the guards must partition each owner's inputs, so the tick is order-free (spec §1; the user: rule order mustn't matter). `& vacuum` keeps a source point's emission from being refracted. | One hash over visit-order shuffles; engine passes on 1 and 4 threads; card parity. |
| (d) one fold offer per hub per tick (mutual best, coin keyed by the edge) | Folding every meeting collapses all of space into one hub by t 10, 99% held. Mutual best is necessary. Keying by the edge makes visit order not leak (§18). | Held share settles (not → 1); one hash over shuffles. |
| (e) XOR+XOR steer only if free | A steer must be a bijection of a point's arrivals: two rays sent to one way overwrite one (spec, user "valid as written"). | Σ charge exact; no overwrite. |
| /t state-chosen and reversible (REV), no coin | Refraction's random coin breaks interference. The user chose "State-chosen, reversible" (quantum-walk-like) so QM can be recovered (answers 2026-12-28). | Interference/slits and CHSH laws keep their current verdicts; /t is a bijection where it acts. |
| /t's own purpose | "the point of it was to spread from a discrete setting at 1/R^2 ... which would recover QM" (answers 2026-12-27). The user's G/c: "refracts on a previously annihilated (G/1) point" (answers l.45). | Spread: a source's flux × R² flat; the pull test. M3 ('held points only') is the user's original wording of where /t acts. |

Also kept as the user's own, not changeable: an order-free local automaton with no extra memory; §3 held space plus
annihilation as gravity; creation on own ways; folds shorten paths, with line identity through hubs; settling from any
uneven start.

How a fix is judged: the pull test (outflow × R², pull × R² flat, W65), and every purpose check in its row, plus the rows of
anything it touches. Report each fix as a table: gravity, then each purpose check, pass or fail.
