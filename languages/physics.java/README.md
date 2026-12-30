# com.orbitmines:physics

The OrbitMines physics theories (G, XOR, XOR+XOR) as runs: each gives the same world, ray for ray, in every language.

Written by the physics editor (physics.orbitmines.com, `npm run gen`) from its theories - do not edit; change the theory and generate again.

## Install

```
<dependency><groupId>com.orbitmines</groupId><artifactId>physics</artifactId><version>0.0.1-test.6</version></dependency>
```

## Run

```
java -cp physics-0.0.1-test.6.jar com.orbitmines.physics.G
java -cp physics-0.0.1-test.6.jar com.orbitmines.physics.XOR
java -cp physics-0.0.1-test.6.jar com.orbitmines.physics.XOR_XOR
```

Each prints the world it ends with; the same as every other language gives:

| theory | hash | rays lit |
|---|---|---|
| G | 285493429 | 1480 |
| XOR | 354287513 | 637 |
| XOR+XOR | 1911474357 | 981 |

Version 0.0.1-test.6. MIT License.
