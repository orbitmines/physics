# OrbitMines: Physics

<div align="center">
<img src="./media/milky-way-meets-andromeda.gif" alt="The Milky Way meets Andromeda, as measured" width="480">
<br><sub>The Milky Way meets Andromeda, as measured.</sub>
</div>

> [!NOTE]
> Work in progress. The write-up, which walks through every concept here, is at [orbitmines.com/physics](https://orbitmines.com/physics).

A theory of physics built from a few rules on rays. The rules are written once, in `.ray`. Everything else follows from them: a discrete world of rays, the continuous field derived from it, the prover's theorems, and the libraries in every language. Change a rule and every model, picture and test changes with it.

## The theories

Three sets of rules live in [physics/theories](./physics.orbitmines.com/physics/theories/):

| Theory | What it is |
|---|---|
| [G](./physics.orbitmines.com/physics/theories/G.ray) | Gravity: rays that are created, annihilate, move and refract. |
| [XOR](./physics.orbitmines.com/physics/theories/XOR.ray) | G with a polarity carried on every ray. |
| [XOR+XOR](./physics.orbitmines.com/physics/theories/XOR+XOR.ray) | G with charge, for electromagnetism, atoms and matter. |

Each can be run two ways, giving the same physics: as **rays**, discrete and exact, or as the **field**, their continuous derived model. Both run on the processor or on the graphics card.

## The editor

[physics.orbitmines.com](./physics.orbitmines.com/) is where everything is made and checked: draw or describe a rule, shape a space, put bodies in it, run it and see what follows. Every picture of the write-up is a preset there.

```bash
cd physics.orbitmines.com
./start            # http://localhost:4180
npm run dev        # the same, reloading as the code changes
```

On Linux, Chrome needs Vulkan for WebGPU (`chrome://flags/#enable-vulkan`). `npm run open` starts a Chrome that has it.

## What physics needs, against what the theory gives

The editor keeps one list of **every law physics is known to obey**: gravity, electromagnetism, quantum mechanics, atoms, chemistry, matter, nuclear and particle physics, relativity, thermodynamics and conservation. Each law is checked against each theory in the background:
- by a calibrated measurement on the engine;
- by the prover's derivation from the rules;
- or, until it is rerun, by what research found.

Results are cached until the rules or the engine change.

- **In the editor:** the ring on the rules' header. Click a law to see its effect, simulated, with the graph physics would draw for it.
- **As text:** `npm run report` writes the whole theory as markdown (`.data/REPORT.md`), for a session to start from. The server keeps it current.
- **As a picture:** the list in full is at the bottom of this page. The server redraws it whenever results land, or run `npm run sheet` to redraw it.

Rings: green filled holds; amber half holds in part; red broken fails; blue dashed means a check of the measurement failed; a grey dot is not known yet. A dimmer ring with a dotted halo comes from research and hasn't been measured on this engine yet.

## Other commands

Run these from `physics.orbitmines.com/`.

| Command | What it does |
|---|---|
| `npm run gen` | Generates the libraries in [languages](./languages/) from the same kernels the editor runs. |
| `npm run derive` | Runs the prover: what the rules come to, in [derivations](./physics.orbitmines.com/derivations/). |
| `npm test` | The test suite. |
| `npm run report` / `npm run sheet` | The theory as markdown / as the picture below. |

## Using it from your own code

<!-- gen:installation -->
While all the explanations here are for Python, packages exist for every language in the [languages/](./languages/) folder, each with its own README ([Python](./languages/physics.py/README.md), [TypeScript](./languages/physics.ts/README.md), [Ruby](./languages/physics.rb/README.md), [Java](./languages/physics.java/README.md), [C#](./languages/physics.cs/README.md), [Go](./languages/physics.go/README.md), [C++](./languages/physics.cpp/README.md), [Rust](./languages/physics.rs/README.md), [Lean](./languages/physics.lean/README.md), [Swift](./languages/physics.swift/README.md), [Julia](./languages/physics.jl/README.md), [R](./languages/physics.r/README.md), [Wolfram](./languages/physics.wl/README.md)).

```bash
# Python
pip install orbitmines-physics
```
<!-- /gen:installation -->

```bash
physics-g          # runs G and prints the world it ends with
physics-xor
physics-xor_xor
```

Every language gives the same world, ray for ray.

## What is where

| Folder | What it holds |
|---|---|
| [physics.orbitmines.com](./physics.orbitmines.com/) | The editor, the engine (`physics/`), the laws and their tests (`session/Laws.ts`), and the server that measures them. |
| [physics.orbitmines.com/research](./physics.orbitmines.com/research/) | Research notes and the scripts behind them. |
| [physics.orbitmines.com/spec](./physics.orbitmines.com/spec/) | Every decision made about the theory. |
| [languages](./languages/) | The generated libraries. |
| [data](./data/) | External data the pictures are measured against. |

## Every law, as it stands

<div align="center">
<img src="./media/laws.jpg" alt="Every law the editor checks, with each theory's result">
</div>
