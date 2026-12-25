# OrbitMines physics (C++)

The OrbitMines physics theories (G, XOR, XOR+XOR) as runs: each gives the same world, ray for ray, in every language.

Written by the physics editor (physics.orbitmines.com, `npm run gen`) from its theories - do not edit; change the theory and generate again.

## Install

```
make
```

## Run

```
./G
./XOR
./XOR_XOR
```

Each prints the world it ends with; the same as every other language gives:

| theory | hash | rays lit |
|---|---|---|
| G | 285493429 | 1480 |
| XOR | 434397794 | 520 |
| XOR+XOR | 2105132398 | 465 |

Version 0.0.1-test.4. MIT License.
