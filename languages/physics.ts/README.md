# @orbitmines/physics

The OrbitMines physics theories (G, XOR, XOR+XOR) as runs: each gives the same world, ray for ray, in every language.

Written by the physics editor (physics.orbitmines.com, `npm run gen`) from its theories - do not edit; change the theory and generate again.

## Install

```
npm install @orbitmines/physics
```

## Run

```
npx physics-g        # or: node src/G.ts
npx physics-xor        # or: node src/XOR.ts
npx physics-xor_xor        # or: node src/XOR_XOR.ts
# wgsl/<theory>.wgsl: the same kernels for WebGPU
```

Each prints the world it ends with; the same as every other language gives:

| theory | hash | rays lit |
|---|---|---|
| G | 285493429 | 1480 |
| XOR | 354287513 | 637 |
| XOR+XOR | 1911474357 | 981 |

Version 0.0.1-test.6. MIT License.
