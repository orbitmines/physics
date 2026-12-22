# The interface, end to end

One editor. What is edited is always **shown in the middle** (the stage) and is changed **there, by hand**; the sides say
**how it is made** and are themselves edited in place. Nothing opens a separate panel for a part of what is edited: a part
opens inside its own tile. Words (to Claude) are offered at every tile, for what is easier said than done.

**One rule for every piece: nothing is offered in fixed terms.** Every choice, word, example, formula, axis and handle is
made from what is there now: the space (its dimension, its geometry, whether its ends are joined, its size), the theory
(which fields it carries: polarity, charge, …, which rules are on), the bodies and the data that exist. Change the space
to 2D and every offer that spoke of z, "upward", "a disc", "a slice from the side" becomes what a 2D space has.

| Where | What it is | How it is used |
|---|---|---|
| Middle | **The stage**: the world, a picture, a rule, or a theorem's derivation | Click to choose a part · drag to move it · wheel to size · shift+wheel to turn · right click for **the dial** of what can be done right there |
| Left | **The theory**: its rules, each drawn; below them **What follows**: its theorems | Click a rule: it is on the stage. Click a theorem: its derivation is on the stage. Drag to reorder, eye to switch off |
| Right | **How it is made**: stages read from the top, of what is on the stage | Click a tile: it is chosen on the stage too, and opens in place |
| Top | The session: name, where it is (theory › rule …), projects, find, history, take it with you, people, ask | |
| Bottom | **Time** for what is on the stage: ticks of a world, frames of a picture, before → after of a rule, the steps of a derivation | |

Saving: every change is kept with the session (one step to undo each). A repository picture's changes are written into the
repository at once, as `<id>.edits.json` next to the Ray file that declares it; its Ray stays untouched as the **seed**, and
generating the pictures applies the edits on top of it.

---

## Every piece, and what changes

### Offers (everywhere)
- [x] Shapes, sending, signs, start, slices, drawn-as and the words offered are made from the space's dimension and the theory's fields (session/Offers.ts, tested in every D).

### Space (world: first stage, "From")
- [x] Geometry as pictures of a point's ways, chosen on the tile.
- [x] Size as scrubbed numbers, one per axis there is (1, 2 or 3), each with its ends beside it (○ ends, ↻ round again, ⟲ turned over: a click goes to the next). The ends of space dragged on the world while its tile is open (Handles.tsx).
- [x] Ends beside each axis's size, as above.
- [x] "Only where" from the dial on a point (*keep only a ball/disc/stretch round here*), the formula editable on the space tile; examples from D.
- [x] "Drawn as" only those that fit D: a line as a circle or a wave, a plane rolled, bent or twisted, space dented or saddled.
- [x] Changing D carries every formula with it (bodies, start, look; by hand or by the model): up stays up (z ↔ y), an axis that is gone is 0, a slice across it is dropped; a formula reading an axis the space has not is said on its tile.

### Bodies (world: "From")
- [x] **Each body its own tile**, its name written in place, with a picture of the ways it sends along, worked out from its formula over the ways a point of this space has (a line's 2, a plane's star, space's).
- [x] Put in from the dial or the flow's body button (of what is chosen, or the middle); taken away on its tile; with its tile open, pressed on one of its points and dragged to another: its formula is written for where it is now (x, y, z, r and the angles), points named one by one go along.
- [x] Where it sends: click a way in its picture to light it or not (written as a formula over the way, `i`); the formula under it, with offers from D.
- [x] Polarity/charge only where the theory carries them, drawn on the ways (orange +, blue −); offers from D.
- [x] When it sends: sixteen ticks to click on or off, the question about `t` under it.
- [x] Mass and momentum scrubbed, one component per axis there is. An arrow out of the open body on the world, dragged (Handles.tsx).
- [x] Words: examples made from D and the carried fields.

### How it begins (world: "From")
- [x] What is lit at the start from the dial on a point (*lit at the start round here*), its formula on its tile; examples from D; or painted by hand (*paint the start*: drag over points, alt for −), one step that lights them at tick 0.
- [x] Things done by hand on a line of time in their tile: each a mark at its tick, dragged in time, clicked to show where; the dial on a point adds one.
- [x] Seed scrubbed, *another* for a new one.

### The rules (left)
- [x] Clicking a rule's name puts it **on the stage**, large: its drawing changed by clicking a ray, a sign or the space between; one case shown going before → after; every case it can meet, each chosen to be shown; its name written in place; on/off; Esc is the world again.
- [x] Right side for a rule: as Ray and in every language it runs in, where it stands among the others (scrubbed), twice, take it away.
- [x] A dial on each rule (right click): open it on the stage, a rule like this one, run or not, earlier, later, as text, say what it should do, take it away; a new rule under them, or by words.
- [x] On/off on the card and on the stage; its order scrubbed on the stage.

### What follows: theorems (left, under the rules)
- [x] *What follows*, under the rules on the left: every theorem as the law it comes to, found by words; on a rule's flow, the theorems that rest on it.
- [x] Clicking one puts **its derivation on the stage**: the question, the law, then its steps as a chain (rules orange, theorems blue), each with its work; a step derived in turn opens its own (a trail back); a rule step opens that rule on the stage.
- [x] On its flow: what it comes to under the rules as they are here, beside G, and proving them again (who runs this); the rules it rests on, each opened on the stage.

### How it is seen (world: "Seen as")
- [x] **As layers**: points, rays, edges, folded points, inside (a slice), a shape beside it — each a tile with its eye; what points show chosen with its colour, only what the theory carries.
- [x] Size and strength scrubbed on the points layer.
- [x] Slices from the dial on a point (*look inside, through here*), only where there is a z.
- [x] Run as rays / field / both: under *Run by*.

### Measuring and data (world: "Measured")
- [x] What is measured: a sentence with scrubbed numbers (ticks, runs, shells); then a row per quantity with its curve drawn small and where it ends, opened large; earlier measurements folded under it.
- [x] Data in place: each dataset a picture reads is a tile, opened inside it; no separate panel.

### Pictures
- [x] Layers found by the painting itself; chosen on the stage; moved, sized, turned, faded, blended, hidden, reordered by hand; words, rings, arrows, boxes added.
- [x] Every layer edited totally: its own colours or one tint, glow, and by what it draws: line width and dashes, dot size, word size, typeface and text; each single thing chosen by clicking again (moved, taken out, coloured); drawn again as a copy.
- [x] Bodies of a picture as tiles: where, mass, moves, push. Dragged on the stage: still to do.
- [x] Data it reads in place (above); the run's settings as that sentence, each number saying what it does.
- [x] Edits written into the repository at once, next to the seed; generating applies them (checked on video.end: the generated still is the editor's).

### The session (top)
- [x] Project, take it with you, what was done, people: opened in the right column, with a way back.
- [x] Projects: a list again; who runs the server removes sessions.
- [x] Where you are as a path in the top bar: *rules › /M.1 …* or *what follows › gravity.beat*, and back.

### Words (Claude), everywhere
- [x] *Say what it should be* on every tile: space, each body, how it begins, what is done by hand, how it runs, how it is seen, what is measured, a rule, a theorem, a picture, a dataset; each tells the model what it is about and which tools are its, with offers made from what is there.
- [x] Ask about it from the dial carries what is chosen, or the point it was asked on.
- [x] Projects: a session renamed in its tile, and removed (asked once more) by whoever runs this.
