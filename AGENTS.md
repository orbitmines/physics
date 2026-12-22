# AGENTS.md — working in the physics repository

A discrete theory of physics (and the continuous theory derived from it). **Everything is made in the editor,
`physics.orbitmines.com/`**: the rules, the derivations, every picture (as a preset) and every language's package.

## Before you touch anything

- The rules are `physics.orbitmines.com/physics/theories/*.ray` (G is the theory). The editor reads them with
  `ray/Program.ts`; **do not invent Ray syntax** — ask, then record the answer.
- **Never edit generated folders by hand:** `languages/`, `physics.orbitmines.com/derivations/`,
  `physics.orbitmines.com/generated/`. Change the rules and regenerate.
- **Physics checks run on the continuous form** (the field, `physics/Field.ts`) and the derivation (`physics/Derivation.ts`),
  checked against the discrete world (`physics/World.ts`) — they must agree.

## Layout

| path | what |
|---|---|
| `physics.orbitmines.com/` | The editor: server, page, the rules' runner on the CPU and the graphics card, the presets (every old picture) |
| `physics.orbitmines.com/physics/` | World (discrete), Field (continuous), Derivation, theories |
| `physics.orbitmines.com/session/` | Sessions and presets; `Looks.ts`, `Sky.ts`, `Discs.ts`, `Galaxies.ts`, `Lattice.ts` paint the old films |
| `physics.orbitmines.com/languages/` | How each language writes the rules' kernels |
| `physics.orbitmines.com/gen/` | `npm run gen` (every language's package, into `languages/`), `npm run derive` (the derivations) |
| `languages/` | Generated packages, one per language, + `VERSION` |
| `data/` | Borrowed catalogues (SPARC, the Milky Way, the solar system) |
| `_todo_/` | Scratch/dev reports — not part of the generated tree |

## Commands (from the repo root)

- `npm start` — the editor at http://localhost:4180 (`npm run dev` follows code changes)
- `npm run gen` — every language's package; `npm run gen -- --check` runs each where the language is installed
- `npm run derive` — the derivations (`derivations/G.md`)
- `npm test`, `npm run test:gpu`

## How to do the physics

These are lessons from earlier sessions; they apply regardless of which file holds the code.

- **Ask the rules, never fit.** Every rate is read off a rule; don't re-tune numbers by eye. The
  lattice is not the rule — a lattice/solver result can disagree with the rule itself.
- **The vacuum must produce the field.** Never impose a field or switch off CREATION to make
  something propagate. A body is a region of turning, not one surviving ray.
- **Don't impose the answer in a render.** A picture that seeds the target structure (e.g. Y_lm
  shapes) shows nothing; emergence has to come out of the closed rule loop.
- **Measure, then disbelieve.** Use RMS for signed quantities (means cancel to zero); never measure
  a vacuum in an open box (the absorbing edge grows a bright rim); never normalise `space`.
- **Seeds don't give error bars under G** — it is deterministic across seeds; spend budget on ticks
  or sizes instead.
- **Lattice rendering traps:** fcc-12 is bipartite (two decoupled sublattices with opposite charge)
  — reconstruct from one parity, never interpolate or `Math.round()` across parities. Turning is a
  deficit in the vacuum's churn — draw the hole, not an excess.
- **Derivations:** probe the rules (e.g. isolate transport by removing a rule), don't substitute
  constants away (c̄ = 1 in lattice units silently hides them).
