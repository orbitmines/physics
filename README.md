# OrbitMines: Physics Project

<div align="center">
<img src="./media/milky-way-meets-andromeda.gif" alt="The Milky Way meets Andromeda, as measured" width="480">
</div>

> [!NOTE]
> This is still a WIP, for progress see the writeup [here](https://orbitmines.com/physics).

---

Hi! In short this is a discrete and a subsequently derived continuous theory for physics. It starts from a few rules on rays, and everything else follows from those rules.

For the theory, you can start reading [here](https://orbitmines.com/physics). It walks you through all the concepts in this repository.

The rest of this README explains what's in here and how to use it yourself.

## The theories

There are three of them, in [physics/theories](./physics.orbitmines.com/physics/theories/):

- [G](./physics.orbitmines.com/physics/theories/G.ray): gravity.
- [XOR](./physics.orbitmines.com/physics/theories/XOR.ray): G, but every ray also carries a polarity.
- [XOR+XOR](./physics.orbitmines.com/physics/theories/XOR+XOR.ray): G with charge, for electromagnetism, atoms and so on.

You can run each one as rays (discrete) or as a field (the continuous version derived from them), on the CPU or the GPU. Both should give the same physics.

## The editor

[physics.orbitmines.com](./physics.orbitmines.com/) is where everything is made. You can draw or describe a rule, set up a space, put bodies in it, and run it to see what happens. Every picture in the writeup is a preset in there.

```bash
cd physics.orbitmines.com
./start            # http://localhost:4180
npm run dev        # same, but reloads when you change the code
```

On Linux, Chrome needs Vulkan for WebGPU (`chrome://flags/#enable-vulkan`). `npm run open` opens a Chrome that has it.

## Tests

There's one big list of all the laws physics is supposed to follow, across gravity, electromagnetism, quantum, atoms, chemistry, matter, nuclear, particles, relativity, thermodynamics and conservation. The editor checks every theory against each of them in the background. A result comes from one of three places:
- a measurement on the engine;
- the prover deriving it from the rules;
- what research found (only until it's rerun).

Results are cached until the rules or the engine change.

In the editor it's the ring at the top of the rules. Click a law to see a simulation of it, with a graph where that helps.

The whole list is also at the bottom of this README, and it updates automatically as results come in (or run `npm run sheet`). `npm run report` writes the same thing as markdown.

## Commands

Run these from `physics.orbitmines.com/`:

```bash
npm run gen      # generates the libraries in languages/
npm run derive   # runs the prover, results go in derivations/
npm test         # runs the tests
npm run report   # the whole theory as markdown
npm run sheet    # the picture of all the laws below
```

## Using it from your own code

<!-- gen:installation -->
While all the explanations here are for Python, packages exist for every language in the [languages/](./languages/) folder, each with its own README ([Python](./languages/physics.py/README.md), [TypeScript](./languages/physics.ts/README.md), [Ruby](./languages/physics.rb/README.md), [Java](./languages/physics.java/README.md), [C#](./languages/physics.cs/README.md), [Go](./languages/physics.go/README.md), [C++](./languages/physics.cpp/README.md), [Rust](./languages/physics.rs/README.md), [Lean](./languages/physics.lean/README.md), [Swift](./languages/physics.swift/README.md), [Julia](./languages/physics.jl/README.md), [R](./languages/physics.r/README.md), [Wolfram](./languages/physics.wl/README.md)).

```bash
# Python
pip install orbitmines-physics
```
<!-- /gen:installation -->

```bash
physics-g
physics-xor
physics-xor_xor
```

Each one runs its theory and prints the world it ends up with. Every language gives exactly the same world.

## What's where

- [physics.orbitmines.com](./physics.orbitmines.com/): the editor, the engine (`physics/`), the laws and their tests (`session/Laws.ts`), and the server that runs them.
- [physics.orbitmines.com/research](./physics.orbitmines.com/research/): research notes and the scripts behind them.
- [physics.orbitmines.com/spec](./physics.orbitmines.com/spec/): every decision made along the way.
- [languages](./languages/): the generated libraries.
- [data](./data/): outside data the pictures get compared against.

## All the laws

<div align="center">
<img src="./media/laws.jpg" alt="Every law the editor checks, with each theory's result">
</div>
