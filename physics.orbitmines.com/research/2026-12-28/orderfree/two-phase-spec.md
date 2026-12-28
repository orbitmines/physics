# The two-phase tick: the rules' wording and the lowering (researcher, 2026-12-28)

The user approved the two-phase tick on 2026-12-28 ("Approve, adopt it", spec/answers.md 5cfd4b4c). The prototype is
`orderfree/pe2.mjs` (§18-21). This file covers two things:
- how the `.ray` text maps onto the two phases, in words that already exist (implementation/README.md);
- what the lowering has to do on the rays, the field and the card.

Questions that need an answer before wording changes are marked **ASK**.

## 1. The tick

One tick is two phases, E and then P. In each phase every owner reads its own cells and writes only its own cells, in place,
with no buffer and no priority.

| phase | owner | owns | which rules |
|---|---|---|---|
| E | each edge between two hubs | the two way-ends facing across it | the rules about an Edge (`σ (x: 1 Edge{…})`), and the crossing half of `/c` |
| P | each hub (a point standing alone, or the points folded into one) | all its members' ways | the rules about a Vertex (`ν (x: Vertex{…})`), the on-along-the-line half of `/c`, and `/S.1` at a source point |

- **The cell semantics.** After E, a way-end's ray has *arrived through* that way. After P, it *leaves along* it.
- **`/c` spans both phases.** `x.hand(x.steps)` = crossing in E, then on along the line in P.
  - Where `/1` set `bounced` (an alike meeting), the ray does not cross in E. So P sends it on along its line, which is
    `x.behind.steps`, exactly what `/c` says. The text is unchanged; the `bounced` flag needs no cell of its own.
- **A guard picks the one rule an owner applies.** Inside a phase the guards must partition the owner's inputs. They don't
  compose and they need no order. "A match belongs to the first rule that takes it" (README §3, Rules) goes.

## 2. Wording, rule by rule (G; XOR and XOR+XOR are the same rules plus their fields)

| rule | today | two-phase | change |
|---|---|---|---|
| `/1` | `σ (x: 1 Edge{active})` | E. Opposite (XOR: `polarity` differs; XOR+XOR: also `charge` cancels): `deactivate` both, `fold` offered and settled at E's end (`fold`'s own meaning: "where both stand", mutual). Alike: nothing crosses (the bounce) | none |
| `/c` | `σ (x: Ray{active}) => x.hand(x.steps)` | E crosses where exactly one end is lit; P sends on along the line | none |
| `/t` | `ν (x: Vertex) => x.trade` | P, at a point something came into | **ASK**: `ν (x: Vertex{busy})` |
| `/2` | `ν (x: Vertex) => x.unfold if x.was.lights_around` | P, at a point nothing came into: lights every line of its own, none where a ray a step on was lit as the tick began (the 1-bit block) | **ASK**: `ν (x: Vertex{neutral})` |
| `/S.1` | `1 Boundary{emits & …}` | P, at a source point (it owns its ways) | none |
| `/S.v` | `Source{moves}` | at P's end, as a fold is settled: a body's step relabels which points it holds | **ASK** whether this is the intended reading |

- `busy` and `neutral` are existing words (README §5 l.339; Kernel.ts: `busy = source ≥ 0 | lit > 0`, `neutral = source < 0 & lit == 0`).
  - Read in P, "lit" is what arrived in E.
  - So the two words partition the vacuum's points: `/2` takes the points nothing came into, `/t` the rest.
  - This is pe2's guard (`k == 0`). It is narrower than today's own-ways `/2`, which also lights a point's dark lines while other
    rays pass through it.
  - **ASK the user:** creation at a point nothing came into (pe2, measured: one vacuum, ρ .12 on G), or on a busy point's dark
    lines too (today's own-ways text)? The second needs `/t` and `/2` to agree on which lines each one may touch.
- A source point is `busy`, so `/t` would also take it. Either `/t` reads `Vertex{busy & vacuum}` (`vacuum` = `source < 0`,
  an existing word) or a source point trades as well. **ASK** (my recommendation: `busy & vacuum`).
- `x.was.lights_around`'s "none where a ray a step on was lit as the tick began" is the block:
  - every lit end at E's start ORs one bit into the point behind it on that end's line;
  - the bit is idempotent, so the result is the same in any order;
  - P clears it.

## 3. The lowering (for the perf/engine agent: every theory, rays, field and card)

1. **Ownership comes from what a rule reads and writes**, not from its name. An Edge rule reads and writes the edge's two
   way-ends, so it goes in E. A Vertex rule writes its point's ways, so it goes in P. A Ray rule that hands a ray (`hand`)
   splits: E crosses and P goes on. A Boundary rule of a source writes its point's ways, so it goes in P.
2. **What one owner writes elsewhere must commute.** The block bit is an OR. `grow` (space +1, a `leaving.grow` at the point
   behind) is an increment. `fold` and `unfold` are offers taken at the phase's end: a fold at E's end by mutual best, keyed on
   the edge (`h32(t, roots, edge)`, not a list position), and an unfold at P's end (the newest member, by `foldT`). pe2 also
   keeps **no-carry**: no fold while another edge between the same two hubs carries a ray, read at E's end (§20). It is
   measured but is a lowering choice, so **ASK** before it is written as rule.
3. **Hubs.** A hub owns every way of all its members. An edge inside a hub is no edge in E.
   - In P, an arrival goes on by its line's partner (`opposite`) and across the hub's inner edges until a way leads out (line
     identity, user 2026-12-28). That is a bijection, so no landing is needed.
   - A hub nothing came into lights each hub line as one opposite pair, at its two out-ends (the Σpolarity fix, §21).
   - Members' `into` is flat (the root).
4. **No landing.** Two rays never reach one way. E swaps or leaves the two cells as they are, and P is a bijection per hub. Two
   things must keep that:
   - `/t`, a trade of two lit ways for two dark ones;
   - XOR+XOR's steering (`x.steered.steps`), a ray turned onto another of the point's ways by its charge. It must be a
     permutation of the point's arrivals. **Open**: today's `steered` can send two rays to one way, so the lowering has to make
     it a bijection (for example, the steer only where the target line is dark at both ends, else straight on). That is a
     reading, so ASK.
5. **Coins** are keyed by rule id (`idSalt`), tick and the owner (edge or root). Nothing is keyed by position in a list or by
   visit order. The test: the same hash for any shuffle of the visit order inside each phase (pe2: one hash on G, XOR and
   XOR+XOR).
6. **The field.** The same two phases on the densities:
   - E: a meeting on an edge is ρ_r ρ_q for opposite kinds and a bounce for alike ones; a crossing moves the rest.
   - P: on along the line, and the trade at busy points; creation at neutral points, weighted by
     Π(1 − ρ_arrivals) × (1 − block).
   - Under the two-phase bounce the landing loss is gone on the rays. So the field's /c landing term (XOR .0052 a way a tick
     today) must go too, and the XOR level gap should close to G's head-on correlation (§21).
7. **Pair creation from signed fields** is unchanged: `pairedOf(theory.fields)`, read off the values (reading A: a field with a
   0 among its values, a charge, is made 0). No text.
8. **XOR+XOR at charge 0 = XOR, to the bit**, on both levels (reduce.test).

## 4. Checks to keep (pe2 numbers to match)

| check | pe2 |
|---|---|
| visit-order shuffle | one hash a theory |
| G 10³, second half | ρ .12, held .69, largest hub 14-27 |
| XOR | ρ .112, Σpolarity exact |
| XOR+XOR | Σq exact; from ρ .8 with random charge it jams (the charge wind, fix-ranking 4) |
| front | ≤ 1 hub hop a tick |
| +x stream, 12³, 200 ticks | px kept within ±0.7% |

## 5. The user's answers (2026-12-28, spec/answers.md) and the readings since

- **Separate points.** /2 is `ν (x: Vertex{neutral})` and /t is `ν (x: Vertex{busy & vacuum})`, so the guards partition P.
- **/S.v** is settled at P's end, as a fold is.
- **No-carry is written into /1** with a new word (the user: "New word carries"). /1 ends with
  `a.vertex.fold(b.vertex) unless a.vertex.carries(b.vertex)`. `a.carries(b)` is true where another edge between a's hub and
  b's hub carries a ray (has a lit end), read at E's end.
- **Steer only if free** (the user: "valid as written"). XOR+XOR's /c is
  `s := x.steered; x.hand(x.bounced == 1 ? x.behind.steps : (!(s.active) & !(s.behind.active) ? s.steps : x.steps))`:
  it steers only where the target line is dark at both ends, else it goes straight.
  - Measured today: steering adds nothing measurable to /c's landing loss. That loss is .01918 a ray a tick on XOR and
    .01852 on XOR+XOR from a charged start, and it is the alike bounce's.
- **Grow at a meeting** (`a.behind.leaving.grow if !(a.behind.active)`). The condition is read in E's opening pass, the same
  read-only pass that ORs the block bits: a meeting-to-be reads `opposite[a]` before any swap, and adds the grow as an
  increment. It needs no `was` list and gives the same result in any order.
- **Field checks.** P's creation weight leaves out the head-on correlation, so G's ~2.5% gap between rays and field is
  expected to stay (critic).
