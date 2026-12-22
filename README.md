# OrbitMines: Physics Project

> [!NOTE] This is still a WIP, for progress see the writeup [here](https://physics.orbitmines-com.pages.dev/physics)

<div align="center">
<img src="./physics.orbitmines.com/thumbnails/video.milkyway.measured.webp" alt="Image" height="350">
</div>

---

Hi! In short this is a discrete and a subsequently derived continuous theory for physics. Specially theories for gravity, ...

For theory, you can start reading [here](https://orbitmines.com/physics). It walks you through all the concepts in this repository.

The remainder of this README is dedicated to explaining how you can use the physics libraries yourself!

<div align="center">
<img src="./physics.orbitmines.com/thumbnails/solar.inner.webp" alt="Image" height="200">
</div>

## What is in this repo

([physics.orbitmines.com](./physics.orbitmines.com/)) The editor everything is made in: draw or describe a rule, run it on a lattice or as its derived continuous model, on the CPU or the graphics card, and see what follows. Every picture of the write-up is a preset there. `npm start`, then http://localhost:4180.

([physics.orbitmines.com/physics/theories](./physics.orbitmines.com/physics/theories/)) The theories: [G.ray](./physics.orbitmines.com/physics/theories/G.ray) is gravity's rules, and everything downstream follows from them.

([physics.orbitmines.com/derivations](./physics.orbitmines.com/derivations/)) What the rules come to, derived: the vacuum, Gauss, Newton, and where they stop.

([languages](./languages/)) The generated libraries for running the theories from each programming language, made by `npm run gen` from the same kernels the editor runs.

([data](./data/)) External data the pictures are measured against.

*The entire point of the setup is that **everything** inside it follows from the rule definitions: the dynamics, whether run on the CPU or the GPU, on a lattice or as the derived continuous model. Edits to a theory change every model that runs from it.*

## Installation

<!-- gen:installation -->
While all the explanations here are for Python, packages exist for every language in the [languages/](./languages/) folder, each with its own README ([Python](./languages/physics.py/README.md), [TypeScript](./languages/physics.ts/README.md), [Ruby](./languages/physics.rb/README.md), [Java](./languages/physics.java/README.md), [C#](./languages/physics.cs/README.md), [Go](./languages/physics.go/README.md), [C++](./languages/physics.cpp/README.md), [Rust](./languages/physics.rs/README.md), [Lean](./languages/physics.lean/README.md), [Swift](./languages/physics.swift/README.md), [Julia](./languages/physics.jl/README.md), [R](./languages/physics.r/README.md), [Wolfram](./languages/physics.wl/README.md)).

```bash
# Python
pip install orbitmines-physics
```
<!-- /gen:installation -->

## Running simulations

```python

Theories.G

```

### Visualizations

### Running tests

## Making your own model

```python

```
