# AGENTS.md

This repository is a theory of physics built from a few local rules on rays. The theory looks at physics differently from
the usual textbook view in several places. This file is about that way of thinking, so you approach problems the way this
project does. It's not a checklist.

## Read first

1. **The article:** [orbitmines.com/physics](https://orbitmines.com/physics). It explains the theory from the ground up.
   Its source is `orbitmines.com/src/routes/Physics.tsx` in the orbitmines.com repository (branch `physics`). Read it
   before reasoning about anything here: it's the description of what the rules are meant to be.
2. **The rules:** `physics.orbitmines.com/physics/theories/*.ray`. G is gravity. XOR adds a polarity on every ray.
   XOR+XOR adds charge. They're read by `physics.orbitmines.com/ray/Program.ts`.
3. **The report:** `.data/REPORT-start.md` in the editor (or `npm run report`), and the laws list in the editor. They
   give every law physics needs, what each theory gives for it, and where that comes from.
4. **`physics.orbitmines.com/spec/answers.md`:** every decision made so far, quoted with dates. If something is
   answered there, it's answered. If it seems not to work, your reading of the answer is wrong, not the answer.

## The approach

**Everything comes from the rules.** Nothing is stated, fitted or put in by hand. A number is read off the rules or
derived from them through the prover. If a result needs a new rule, a store or a count to work, it isn't a result yet.
New behaviour should fall out of what's there.

**Fully local, like an automaton.** Each point acts on what it and its neighbours hold right now. Nothing depends on
the order rules are applied in, and no ray "belongs" to a body. "Local" means local on the space's own connections, and
those connections can be arbitrary (joins, folds, edited spaces). So something that looks non-local in a Euclidean
picture, like Bell correlations or a shortcut faster than light, isn't a contradiction in itself.

**All levels agree.** The discrete rays, the continuous field derived from them, and the derivations are one theory.
If they disagree, something is wrong, usually in how the continuous form was derived or how something was measured.

**When unsure, try every reading.** If a rule or an answer can be read more than one way, run all of them. If exactly
one works, that's the one. Only if several work is it a real choice.

**Distrust the measurement first.** If something "dies in a few steps" or "has no effect", first assume you measured
it wrong. Check the observable on a case with a known answer before believing a verdict. Many past failures were
artefacts of reading too early, reading the wrong quantity, or a harness rounding something to zero.

**Judge an effect by its size.** A small drag or push may not matter at all for the aggregate. Size it against what it
would disturb before calling it a failure or proposing to change a rule.

## How this theory sees physics differently

**Most things are aggregate effects.** One ray does one thing a tick. What we call a field, a body, light or a clock is
the statistical behaviour of many rays over many ticks. Don't expect a single ray or a single tick to show a law.

**Ordinary bodies are dim.** Normal matter sends rarely. Only extreme objects, like black holes, are bright. Judge laws
in the dim limit. An effect that only appears for bright bodies is a prediction for black-hole-like objects, not a
failure.

**There is a global tick, and still relativity.** Everything moves at one step a tick, always. A body's clock is its
internal motion. Whatever a moving body spends on moving through space it doesn't spend on internal motion, so its
clock runs slower. Time dilation is that trade-off, the same one as between mass and velocity, not slower rules.
Redshift compares the internal rates of emitter and receiver. A global tick and relativity don't conflict here.

**Light is aggregate too.** Light isn't a perfect wave. It comes in packets with vacuum between them, spaced by how much
energy they carry. Only black-hole-like emitters would come close to a perfect oscillation.

**The vacuum makes the field.** Never impose a field or switch off creation to make something propagate. A body is a
region of turning in the vacuum, not one surviving ray, and its presence shows as a hole in the vacuum's churn.

**Gravity also lives in space itself.** Space folds, and gravity is a property of those folds, not just a shadow of what
bodies emit.

**Rotation curves come from the dark vacuum.** The flat-curve effect comes from the vacuum without rays expanding into a
body's boundary. Don't attribute it to whatever new mechanism happens to produce an acceleration.

**The electron is the cloud.** In an atom the electron isn't a little body orbiting. It's the structure of the space
around the nucleus, much larger than the nucleus itself.

**Mass is polarity made by turning.** Most of it cancels against opposite polarity. What survives is what a particle
weighs.

**Momentum comes in whole kicks.** A slow, dim body moves now and then. Its speed is the average over many ticks.

**No link to SI units is needed.** Don't try to explain a mismatch away by calibrating the lattice against real units.
Find the mechanism in the rules that makes the result hold.

## Working here

- **Make everything in the editor.** That's `physics.orbitmines.com/`, branch `main`. The editor holds the rules,
  pictures, tests, derivations and packages.
- **Ray syntax.** Never invent it. If you don't know how to write something, ask, then record the answer.
- **Generated folders.** Never edit them by hand: `languages/`, `physics.orbitmines.com/derivations/` and
  `physics.orbitmines.com/generated/`. Change the rules and regenerate.
- **Rules need approval.** Don't change the wording of a rule without the user's OK.
- **Recording.** Put every new decision in `spec/answers.md`, and every literature reference used in the article.
- **Commits.** Commit each step with one short message, and no Co-Authored-By or other trailers.
- **Commands.** Run these from `physics.orbitmines.com/`:

  | Command | What it does |
  |---|---|
  | `npm run dev` | the editor at http://localhost:4180 |
  | `npm test` | the tests |
  | `npm run gen` | the packages |
  | `npm run derive` | the prover |
  | `npm run report` | the report |
  | `npm run sheet` | the laws picture |
