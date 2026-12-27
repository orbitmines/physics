# Candidate for the editor (physics.orbitmines.com): the nucleus on the field

This is for your approval. Nothing of layer 2 is committed. Layer 1 is now on editor main as `bde016db` (you approved it), so the base is `bde016db` and only layer 2 remains for review. `layer2.diff` applies to bde016db unchanged: bde016db's physics/, ray/ and test/ trees are the same as the layer-1 tree it was written on.

| layer | diff | what it does |
|---|---|---|
| 1. field fixes (researcher, loop 2 round 4), **committed as bde016db** | `layer1-field-fixes.diff` (= `loop2/research/round4/field-fixes.diff`): Field.ts, Space.ts | Three fixes. noisyfix21: the field steers over the noise on joined ways and at a box's faces. The tap-smear fix. A shared-rows dedupe, which keeps results to the bit and stops the presets running out of memory under noisyfix21. |
| 2. nucleus (hydrogen, §19–27) | `layer2.diff` on top of layer 1: Field.ts, Kernel.ts, Reading.ts, XOR+XOR.ray, Program.ts, test/field.test.ts (+285 −16) | hand-back in the rules, the words it needs, the whole-sub-cycle closure, rootfix25, and a fix for a shadowed name |

Layered checkout: `scratchpad/hyd-L` (layers 1+2). Layer 1 alone: `scratchpad/hyd-L1`. Pristine bde016db: `scratchpad/hyd-P`.

## Layer 2: what goes in

1. **Hand-back in the rules** (XOR+XOR.ray, /M.2 Creation; why.md §19–20). When a point that makes rays has dark joined ways, it hands + to those joined ways and − to as many of its dark lattice ways. You approved this on 2026-12-25 ("Yes, try it in the rules").
   - It is written with your confirmed words: `r.joined`, `list.drawn(k)`, `a.min(b)`, the form `if x.lights_around { x.unfold … }`, and `~` (already documented as the alias of `filter`).
   - The handed rays carry no charge. Your answer was "permute"; every charged reading steered them off the nucleus (§19).
2. **The editor reads those words.**
   - ray/Program.ts: `~` is an operator.
   - Kernel.ts: `joined`, `ahead`, `drawn(k)` and `min` are lowered for the rays.
   - Reading.ts: the field reads the hand-back off the rule text (`Handing`) and refuses anything more, with a message.
3. **The whole-sub-cycle closure** (Field.ts; why.md §25–26). The field carries T_c, the chance that each whole sub-cycle of a joined space is whole. A sub-cycle is every other link round a great circle. Every step is read from the rule text and nothing is measured:
   - **found** from the space alone (`subCycles`);
   - **holds:** the whole branch meets alike and bounces back onto its own ways;
   - **breaks:** what the field's own move lands on its ways while it is held out;
   - **forms:** only from the branch that was not whole.

   It is built only when the theory has a meeting, a move that sends turned-back rays behind, and polarity, and the space has joins. §24's measured φ (`pairs` option, its lists and its tests) is removed.
4. **rootfix25.** A field kernel using `root(` is refused, with a message to use `sqrt`. On reals `root(` is the whole-number root and silently gave 0.
5. **Shadowed-name fix** (found in §27). The closure's flag was named `pk`, which hid the field's `pk(…)` pack accessor in the meet rule. Every field with more than one place a step (spread > 1, for example the hydrogen presets' `ways` geometry) failed to build with "pk is not a function". §24's candidate had the same bug. It is renamed.

## What it fixes

Before, the field fell through the nucleus's rungs: 452 closed-way + at t80 on the 600-cell, where the rays hold about 1390 (§23). With the measured φ, main's landing was 27–40% under at t60 (§24).

The layered candidate, merge landing, 24-cell nucleus, electrons at t24 and t40. Rays are 24 seeds. Each cell is whole sub-cycles / closed-way +:

| | t28 | t40 | t45 | t60 |
|---|---|---|---|---|
| rays | 24.8 / 179.0 | 24.2 / 156.4 | 17.9 / 133.4 | 17.1 / 122.3 |
| field | 26.5 / 181.3 | 25.9 / 161.1 | 20.4 / 138.1 | 19.1 / 126.7 |
| rays, cut | 24.7 / 178.8 | 24.0 / 153.0 | 17.2 / 128.8 | 16.4 / 114.3 |
| field, cut | 26.5 / 181.3 | 24.6 / 155.1 | 18.4 / 129.5 | 15.8 / 106.9 |

These are the same to the last digit as the §26 candidate (layer 2 over its own copy of noisyfix21), and the runs are about 3× faster. On the 600-cell (scratch engine, same closure) the field is within 1–4 sub-cycles and 0.1–2.6% of + at every rung up to t110 (§26.2).

## Evidence

- **New tests** (test/field.test.ts): "the whole sub-cycles of a space are every other link round its great circles, found from the space alone" and "a whole sub-cycle holds in the vacuum, and electrons break it, on the rays and on the field".
- **Layer 2 is inert where there are no sub-cycles.** Layer 1+2 against layer 1 alone (js/inert27.mts, inert27d.mts): G, XOR and XOR+XOR on BCC8 and EVEN24, 30 ticks, plus a charged nucleus source on a walled box (the EM cloud's setup), 20 ticks. The field's whole state and the rays are the same to the bit in every case. `subs` is 0 and no pair list is made.
- **Theorems.** `npm run derive G` (G with electro), on the §26 candidate against pristine `fd835af8`. The physics files are unchanged between fd835af8 and f8390c36.
  - derivations/G.md is the same, character for character.
  - In G.json only `electro.EM` field values move, at most 2.6e-5 relative. That comes from noisyfix21, which is now layer 1; bisected by swapping files. Layer 2 adds nothing, since it is bit-inert on those setups.
  - `electro.text.EM` changes because it is the XOR+XOR rule text, now with hand-back.
  - Pristine reproduces the committed G.json exactly.
  - I did not re-derive with layer 1's tap-smear and dedupe parts. Those are the researcher's to show.
- **Full editor suite on layers 1+2:** **306 tests: 293 pass, 12 fail, 1 skipped** (node --test --test-concurrency=2 test/*.test.ts, run alone, 3 h 37 min; log s24/suiteL.log). All three preset files pass; layer 1's dedupe fixed the earlier out-of-memory. **All 12 failures also fail on pristine bde016db** (scratchpad/hyd-P), test for test:
  - 10 in test/server.test.ts (sessions, page, socket, repository, datasets, package; e.g. a 405 where 204 is expected). Pristine also fails 10 of 21, the same 10;
  - "the drawings say what the rules do" (drawing.test.ts);
  - "A dark point lights, signed: run and drawn" (films.test.ts).
  None is new with layer 2.

## Still open

- **darkc on the 600-cell does not pass** (why.md §27.1). darkc is not in the candidate; main's merge landing is. The guessed cause was wrong: by the rule text, darkc's landing cannot couple a sub-cycle's ways, because they sit at 10 different points. The real cause: the field's sub-cycles spread at T ≈ 0.9–0.99 with a thin darkness on every way, while the rays' are whole, or broken with 5–6 clustered holes. So the field breaks and re-forms 2–4× as often as the rays. The fix would be a third population per sub-cycle, one with holes, whose holes spread along the move rule. Not built.
- On the 24-cell the field keeps 1.7–2.5 sub-cycles more than the rays; with the cut, the + is 6.5% under at t60. The field's cut is one sharp run of per-link coins.
- **The cut is not in the candidate.** The cut (`CUT=one`: a joined link is parted when either end is struck by a charged −) runs only as a scratch option of the engine. It cannot be written in Ray yet: there is no confirmed word for parting a link, or for "struck by" (a ray of the other polarity and some charge landing on the point this tick). Those two words, or your preferred spelling, would be needed. Everything above with "cut" is the scratch option.
- **Layer 1 makes the hydrogen presets about 2× slower.** hydrogen.n2l1m0 (build + 3 ticks) takes 267 s on pristine, 536 s on layer 1 and 526 s on layers 1+2. Layer 2 adds nothing to that; the cost is the researcher's noisy steering on walls.
- `r.joined`, `drawn(k)` and `min` are confirmed by you but not yet recorded in implementation/README.md (physics repo).
- Noisyfix21 is in layer 1. On 2026-12-25 you answered "Wait" to applying it separately; the nucleus on the field needs it.

---

# Layer 3: the cut (layer3.diff, on editor main 977485cb, where hand-back now is)

Your answer: "you can its fine as long as they stay local".

- **Spelling** (recorded in implementation/README.md, "Confirmed spellings (2026-12-26, for the cut)"): `Edge.part`. The edge's two ways stop meeting from the end of the pass that parts it, and only that edge.
  - "A link struck by a fold" needs no word of its own. It is the meeting rule's fold on that edge.
  - XOR+XOR /M.1, in the opposite branch after `a.vertex.fold(b.vertex)`: `x.part if a.joined`.
- **Kernel.ts:** the lowering for `part`, plus a `_part` pass at the end of the rule. `across` was fixed in a run until now; this is the first rule that changes space's links. A theory that parts runs on the CPU, because the card's fixed buffer is read-only.
- **Reading.ts / Field.ts:** the field reads `part` off the meeting. It parts a joined link on a coin, with the chance of the folds that landed on it this pass, drawn from the seed. The sub-cycle closure already ends a sub-cycle whose link is gone.
- **The rays:** the rule parts about as many links as the old scratch option: 3 and 15 against 5 and 17 over two seeds, in one hit.
- **One thing to know:** any fold on a joined way parts it, including the vacuum's. A nucleus must be lit before the vacuum runs on its closed ways, or it loses links first. The gate lights it at tick 0.
- **Field gate with the cut** (24-cell, merge, nucleus lit at t0, electrons at t24 and t40). Rays are 24 seeds; each cell is whole sub-cycles / closed-way +:
  - t28: rays 25.4/179.4, field 26.5/181.4;
  - t40: rays 24.8/155.8, field 25.9/161.2;
  - t45: rays 18.6/136.1, field 19.4/134.3;
  - t60: rays 17.8/124.3, field 17.6/118.0.

  The field is within 1.1 sub-cycles, and its + within 1–5%.
- **600-cell gate with the cut** (box 13, merge, nucleus lit at t0, electrons at t24 and t40; rays 8 seeds). Each cell is whole sub-cycles / closed-way +:
  - t28: rays 126.8/1420, field 114.3/1427;
  - t40: rays 135.5/1392, field 136.9/1407;
  - t45: rays 115.6/1351, field 121.2/1375;
  - t60: rays 125.1/1333, field 130.7/1366.

  The field's + is within 0.5–2.4% throughout. Its sub-cycles are within 1.4–6 from t40 on, with one dip at t28, 12 under, just after the first hit. The rays part 10–34 links per seed by t60.
- **Inert where nothing is joined:** G, XOR and XOR+XOR, on BCC8 and EVEN24, 30 ticks, against 977485cb: the field and the rays are the same to the bit.
- **New test:** "a fold on a joined way parts it, on the rays and on the field, and nowhere else" passes. Lit whole, nothing is parted; lit opposite across its links, every link is parted on both levels.
- **Full suite on layer 3:** 307 tests: 294 pass, 12 fail, 1 skipped (concurrency 2, 4 h 20 min, log s24/suiteC.log). The 12 failures are the same 12 that fail on layers 1+2 and on pristine bde016db: 10 in server.test.ts, "the drawings say what the rules do", and "A dark point lights, signed". None is new; the new cut test passes, and all three preset files pass.
