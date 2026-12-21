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
- [ ] Geometry as pictures of a point's ways (they are), not names; chosen on the tile.
- [ ] Size as handles on the stage: drag the edge of space to grow it along that axis; the tile shows `90 × 15` as scrubbed numbers, one per axis that is there (1, 2 or 3).
- [ ] Ends as a picture of the space's edge: click an edge on the stage, the dial says *round again / nothing / round turned over*.
- [ ] "Only where" as a shape drawn on the stage (the dial: *keep only inside this*), the formula shown and editable under it; examples made from D (no `z` in 2D, no `y` on a line).
- [ ] "Drawn as" (cylinder, torus, twisted strip…) only those that fit D and the ends that are joined.
- [ ] Changing D carries every formula with it (bodies, start, look): where one reads an axis that is gone it is said on its tile, with the nearest meaning offered.

### Bodies (world: "From")
- [ ] **Each body its own tile** (not one "Bodies" panel), with a small picture of its shape.
- [ ] Put in from the dial (*a body here*, *a body of what is chosen*), moved by dragging it on the stage, its shape drawn on the stage and grown by its handle.
- [ ] Where it sends ("how likely each way is lit") as a picture of the ways round a point, painted by dragging over them; the formula under it. Examples from D: on a line *left / right / both*; in 2D *a beam, a half, a fan*; in 3D also *upward, a disc*.
- [ ] Polarity/charge it sends only where the theory carries them; examples from D (`sign(x)`; `sign(y)` only from 2D; `sign(z)` only in 3D).
- [ ] When it sends as a strip of ticks to click on/off (the pattern), the question about `t` under it.
- [ ] Mass and momentum as an arrow dragged out of the body on the stage, one component per axis there.
- [ ] Words: examples made from D and the carried fields.

### How it begins (world: "From")
- [ ] What is lit at the start painted on the stage (brush on the dial), the formula under it; examples from D.
- [ ] Things done by hand are **a timeline** at the bottom: each a mark at its tick, dragged in time, clicked to show where; the dial on a point adds one.
- [ ] Seed of every draw: a die on the tile.

### The rules (left)
- [ ] Clicking a rule puts it **on the stage**, large: before → after, each ray, point and sign dragged or clicked to change (as the cards do, larger), the bottom shows before → after as time.
- [ ] Right side for a rule: what it reads (fields), when it applies (its conditions as pictures), what it does — each a tile, changed there.
- [ ] New rules from the dial on the left (*a rule like this one*, *a new rule*), or by words.
- [ ] On/off as the eye, order by dragging, as layers are.

### What follows: theorems (left, under the rules)
- [ ] Each theorem a tile: what it says, whether it holds under the theory as it is now (✓/✗/not yet), how long ago.
- [ ] Clicking one puts **its derivation on the stage**: premises → steps → what follows, as a drawing of boxes and arrows; each step clicked for the rule or premise it uses (lit on the left).
- [ ] Proving again (all of them, or one) from the tile; the answers that differ from G marked.

### How it is seen (world: "Seen as")
- [ ] **As layers**, like a picture: points, rays, edges, folded points, the shape laid beside — each a tile with an eye, a see-through bar and its colour; what the points show (lit, polarity, folds…) chosen on its tile with a small picture of each.
- [ ] Size and strength scrubbed on the layer.
- [ ] Slices from the dial on the stage (*look inside from here*), offered from D.
- [ ] Run as rays / field / both: the run's tile, not a seeing setting.

### Measuring and data (world: "Measured")
- [ ] What is measured a tile per quantity with its curve drawn small; ticks and runs scrubbed in a sentence.
- [ ] Data in place: each dataset a tile, its numbers and plot opened inside, edited there.

### Pictures
- [x] Layers found by the painting itself; chosen on the stage; moved, sized, turned, faded, blended, hidden, reordered by hand; words, rings, arrows, boxes added.
- [x] Every layer edited totally: its own colours or one tint, glow, and by what it draws: line width and dashes, dot size, word size, typeface and text; each single thing chosen by clicking again (moved, taken out, coloured); drawn again as a copy.
- [ ] Bodies of a picture as tiles, as in a world (above), dragged on the stage.
- [ ] Data it reads in place (above); the run's settings as a sentence with scrubbed numbers, each with what it means.
- [x] Edits written into the repository at once, next to the seed; generating applies them (checked on video.end: the generated still is the editor's).

### The session (top)
- [x] Project, take it with you, what was done, people: opened in the right column, with a way back.
- [x] Projects: a list again; who runs the server removes sessions.
- [ ] Where you are as a path in the top bar: *world › rule /1*, each part clicked to go back.

### Words (Claude), everywhere
- [ ] Every tile has *say what it should be*; its examples made from what is there (D, fields, bodies, data), never fixed.
- [ ] Ask about it from the dial carries what was chosen.
