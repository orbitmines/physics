# Words for hand-back in Ray: a proposal for the user to confirm

Nothing here is in implementation/README.md or in any .ray file yet. These are proposals only (repo rule: never invent Ray syntax; the user confirms, then it is recorded in README §3/§4).

**What hand-back does** (the editor runs it as Kernel.ts `${name}_hand` and Field.ts `${name}_hand`): a point that creates (`x.lights_around` holds) and has closed ways also lights its own dark closed ways with +, paired one for one with its own dark lattice ways with −. There are as many pairs as the fewer of the two, and which ones is decided on a coin.

**What already exists, and fits:**
- Boolean words on Ray: `active`, `emits`, `neutral` (Space.ray), declared as `name (): boolean => ...`.
- Lists: `filter` / `~`, `length`, `take(n)`, `drop(n)`, `concat`, `each.activate`, and `most(key)` (Iterable.ray).
- Rays carrying a value: `each.polarity = …` (Kernel.ts vocabulary: "the same for all").
- Choices: `cond ? a : b`, and `draw(weights, outcomes)` for one weighted choice (README §3). World holds `random`, whose `below(n)` is a whole number in [0, n) (Random.ray).
- Space edits are already called `join` and `part` (Edit `do: 'join'`). "Joined" is the word the editor uses.

## 1. A closed (joined) way

The way exists because space was edited, past the geometry's own exits (the editor's `WAYS`).

| | spelling | declared as (Space.ray, beside `neutral`) | note |
|---|---|---|---|
| A | `r.joined` | `Ray += { joined (): boolean }` | matches the edit's own word `join` |
| B | `r.closed` | `Ray += { closed (): boolean }` | says what it is for (a closed line), not how it was made |
| C | `r.own` | `Ray += { own (): boolean }` | the point's own way, not the lattice's; the shortest, but `own` is used loosely in comments already |

## 2. Picking k of n on a coin

| | spelling | meaning | note |
|---|---|---|---|
| A | `list.drawn(k)` | k of the list on the World's stream, in their order round the point from a start drawn there | a list method, as `take` is; one draw per point (what the kernel does) |
| B | `draw(k, list)` | the same, as a second form of `draw` | keeps all randomness under the one word `draw` |
| C | no new word: `s := x.world.random.below(n)` then `list.drop(s).concat(list.take(s)).take(k)` | the cyclic start written out | uses only existing words, but it is long. The rules' draws lower to per-point coins (`rnd(salt, n)`), and whether `random.below` lowers the same way in Kernel.ts must be confirmed |

## 3. The smaller of two numbers

| | spelling | note |
|---|---|---|
| A | `a.min(b)` | a Number method, as `a.floor`, `a.sqrt` are |
| B | `[a, b].least` | the twin of the existing `most` (but `most` takes a key and returns [item, index]) |
| C | no new word: `a < b ? a : b` | the ternary already exists |

## Hand-back written in each set

**Set A** (`joined`, `drawn`, `min`):
```
rule /M.2 "Creation" | ν (x: Vertex) => {
  if x.lights_around {
    x.unfold
    closed := x.rays ~ (r => r.joined & !r.active & r.ahead != None)
    lattice := x.rays ~ (r => !r.joined & !r.active & r.ahead != None)
    k := closed.length.min(lattice.length)
    plus := closed.drawn(k)
    minus := lattice.drawn(k)
    plus.each.activate
    plus.each.polarity = 1
    minus.each.activate
    minus.each.polarity = -1
  }
}
```

**Set B** (`closed`, `draw(k, list)`, `[a, b].least`):
```
rule /M.2 "Creation" | ν (x: Vertex) => {
  if x.lights_around {
    x.unfold
    closed := x.rays ~ (r => r.closed & !r.active & r.ahead != None)
    lattice := x.rays ~ (r => !r.closed & !r.active & r.ahead != None)
    k := [closed.length, lattice.length].least
    draw(k, closed).each.polarity = 1
    draw(k, lattice).each.polarity = -1
  }
}
```
(Here setting a polarity on a dark ray would also have to light it. That is a second question: should `polarity = …` on a dark ray light it, or must `activate` be written, as in set A?)

**Set C** (`own`, existing words only for the pick and the min):
```
rule /M.2 "Creation" | ν (x: Vertex) => {
  if x.lights_around {
    x.unfold
    closed := x.rays ~ (r => r.own & !r.active & r.ahead != None)
    lattice := x.rays ~ (r => !r.own & !r.active & r.ahead != None)
    k := closed.length < lattice.length ? closed.length : lattice.length
    a := x.world.random.below(closed.length)
    b := x.world.random.below(lattice.length)
    plus := closed.drop(a).concat(closed.take(a)).take(k)
    minus := lattice.drop(b).concat(lattice.take(b)).take(k)
    plus.each.activate
    plus.each.polarity = 1
    minus.each.activate
    minus.each.polarity = -1
  }
}
```

## Questions to confirm

1. Which word for a closed way: `joined`, `closed` or `own`?
2. Which pick: `list.drawn(k)`, `draw(k, list)`, or the long form with `random.below`?
3. Which min: `a.min(b)`, `[a, b].least`, or the ternary?
4. Is `if x.lights_around { x.unfold … }` an acceptable way to write the rule as it stands today (`x.unfold if x.lights_around`), given that `lights_around` both tests and lights?
5. Should the lit rays' `charge` be left as the creation leaves it (0), as the editor does now?
6. Set B only: does `polarity = …` on a dark ray light it?
