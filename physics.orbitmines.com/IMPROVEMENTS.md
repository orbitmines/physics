# Improvements: a working list

What would make the editor complete, quicker to use and smaller. Each line is a change to make, not a wish; ticked when it is in.
Ordered within each part by how much it is in the way.

## Bloat and what is wrong

- [x] Side panels said their name twice (header and again under it).
- [x] Projects were a grid of large cards: a list now, one row each, sticky group names.
- [x] The home session offered *remove*.
- [x] A session's thumbnail was a black box until it had been open eight seconds (a blank frame is never kept): it says so now.
- [x] The caption over the stage (*A ball sending + from its top…*) still speaks of the shape it had after space changes dimension: say it only until something is changed, and let it be written in place (it is the project's description).
- [x] *Take it with you* showed a whole program as text in the panel: the code view was to go; keep the downloads and the "run it here" check, show the text only when asked.
- [x] ~~*The project* panel as a grid~~: it is a tree that folds, with find across names and text (the files a picture is made of first: still to do).
- [x] ~~Two ways to the same rules~~: on a closer look *Theories* picks another theory and *As text* writes this one; not the same.
- [x] ~~*Proved* and a theorem's flow both prove~~: the tab is every answer at once, the flow one theorem; both kept.
- [x] Code nothing reached: 25 unused imports and names gone (an unused `Section`, a kept-flag nothing read, a places list); every suite still passes.
- [x] A still picture's play bar says only that it is drawn: no play, line or speed for what does not move.
- [ ] The legend at the bottom left (+ −) floats apart from what it explains: put it in the *Seen as* tile of the points.
- [ ] The *only where* chip at the bottom left repeats the *Inside* tile: one place.
- [x] Esc closes one thing a press, the nearest first: a sheet, the projects, the bare world, a tool or choice, a rule or theorem on the stage, a side panel, the conversation. (The states stay apart; Esc now agrees with all of them.)
- [x] Out of main.tsx: the key of colours, the column edge, the key sheet and the find box (Around.tsx); handles on the world (Handles.tsx).

- [x] The project panel's own theorem list (a second way to the same theorems) is gone: theorems open on the stage, and each one's generated page from its flow.

## Total control

- [ ] Every number in a tile can be scrubbed, typed, and reset to what it was (double click).
- [x] Every tile of the world: right click gives what can be done with it (space larger, smaller, ends, dimension; another draw, how it begins; all done by hand moved or taken back; colour of the points; a body as above).
- [x] Undo and redo in the top bar, with what they would take back written in their title.
- [x] `?` (or the ? in the top bar) shows every key on one sheet.
- [x] A tick typed or dragged to go to (the speed was already a slider in place).
- [x] Things done by hand marked on the play bar where they happen; clicked, the stage goes there.
- [x] Seen from above, the front, the side; views kept by name with the project, which opens seen from the first.
- [x] Points kept by name (*keep as…* when choosing), offered wherever points are asked for and when choosing again.
- [x] Each body: a copy beside it, turned over along each axis there is, its sign the other way, held or moving, taken away: a right click on its tile.
- [x] A moving body's momentum as an arrow out of it on the world, dragged; it ends where the body is in ten ticks, at the speed the kernel moves it.
- [x] The ends of space on the world while the Space tile is open, dragged to grow or shrink it along that axis.
- [ ] A picture's bodies dragged on the picture.
- [x] The rules' order by dragging a card's name onto another.
- [x] A rule's name written in place (double click its name).
- [x] A new rule (from its kinds) gets the next free name and opens on the stage at once, to be drawn there. (Drawn from nothing on the stage: still to do.)
- [x] What the rules leave open: a tile in the world's *Run by*, saying which are read otherwise; out of the bottom of the rules list.
- [x] Each theory offered says how it differs from these rules (adds, lacks, otherwise); a kept one can be forgotten by whoever runs the server. (Which theorems come out differently: still to do.)
- [x] ~~Data: a column against another~~: there already (Plot, *across* and *up*).
- [x] Measurements kept with the project (eight, newest first), seen by anyone who opens it; each forgotten by hand.
- [ ] Two projects side by side, the same tick in both.

## Quicker to use

- [ ] Opening a project goes straight to what it is (a picture to its picture, a world to its world) with nothing drawn first that is then replaced.
- [x] The find box (Ctrl K) finds projects, rules and theorems as well, and goes there (tiles, layers and files still to come).
- [ ] Tiles remember which are open per project.
- [x] The left and right columns made wider or narrower by dragging their inner edge, kept in the browser; a double click puts it back.
- [ ] Long lists (theorems, layers, cases) are found by typing.
- [x] Every step says what it did for a moment at the top, with undo beside it.
- [x] What others or a model changed is marked with a dot on its tile or rule card until it is opened here.

## The model

- [x] What the model changes is marked on the tile it changed as it changes it (the dot of what others changed).
- [x] *Say what it should be* shows what was last asked about that same thing, with its answer, and what was said there before.
- [ ] The model can be asked to explain anything chosen on the stage, a layer, a mark, a step of a derivation.

# Round 2: what is wrong, and how it is made better

Found by opening twelve projects (1D, 2D, 3D, graph, torus, Möbius, field, expansion, hydrogen…) at 1440×900, 1180×760 and 820×900, every panel and tab, with the console watched; and by reading the code. Each line: what is wrong → how it is made better. Ticked when in.

## Layout: what goes where on the screen
- [x] The play bar runs under the world's column at 1440 wide and less (it is centred on the window, not on the room between the columns) → centre it on the room between the columns, and as wide as that room allows.
- [x] The world is fitted to the whole window, so part of it lies under the columns (the 1D line runs under the rules) → fit it into the room between the columns.
- [ ] At 820 wide the two columns cover the whole world → under ~1000 px only one column at a time; the other folds to its button.
- [x] The rules column stops 150 px above the bottom while the world's column goes to it → both end at the same line, just above the play bar's height.
- [x] The rules column scrolls sideways in every project (a card's header is wider than the card: a long name pushes ⋯ out; at 1180 it is gone) → names cut with … and the header never wider than its card.
- [ ] The strip of a 1D world (*a strip, one lane*) is drawn small in the far left corner → fitted and centred like everything else.
- [ ] The caption over the stage sits over the picture where the play bar is low → above the play bar, never over the middle.
- [ ] The key of colours bottom left floats away from everything → beside the play bar's left end (the other session owns its content; only its place changes).

## The rules column
- [ ] *polarity* and *charge* beside "Rules" are unlabelled switches → say what they are: "rays carry: polarity · charge".
- [ ] The theory's name is the largest input of the column, though it is rarely changed → the name written in place in the header (click to rename), *Theories* beside it.
- [ ] Four tabs (Drawn, As text, Equation, Proved) take a row → kept, but smaller and with what each is in its title.
- [ ] A card's sign chip reads `+⇄−` → "turns its sign".
- [ ] The card header's ⇄ (turn round to text) and ⋯ are unexplained icons → ⇄ named *as text*, ⋯ kept (it opens the wheel).
- [ ] A rule switched off looks almost like one switched on → greyed, and "not run" written on it.
- [ ] *Another rule* lists kinds by name only → each with its small drawing.
- [ ] *As text* wraps every line in a narrow column → the column widens while it is on text (or the text does not wrap, it scrolls).

## The world's column
- [x] Every *Seen as* tile is always shown, also when off (*Edges between points: hidden*, *Inside: all of it*, *A shape beside it: none*) → only what is on is a tile; the rest is one row of small buttons to put them on.
- [ ] *Folded points* is offered in a field run and on a graph where nothing folds → offered only where something can fold.
- [ ] A body lit only by hand says "sends 0% of its ways" → says "sends nothing by itself; lit by hand at tick 0".
- [ ] The tile *6 rules · on the left: click one to open it* says nothing about the rules → names them, and greys those not run.
- [ ] *rays / field / both* chips float under *What the rules leave open*, apart from their tile → a tile *Run as* like the others.
- [ ] *Say how it should run* and *Say what to see* are lone chips between stages → inside their tiles, as on the bodies.
- [ ] *all in view · as it was · from above · the front · the side · keep this view* are two lines of links at the bottom of the layers → one tile *Seen from*, with the views kept.
- [ ] *What is measured* and *Data* are at the very bottom, under every layer → kept, but measured numbers also shown small on the world (the last value of each) when measured.
- [ ] Tile subtitles are cut with … (bodies' formulas) → the whole formula in the title, and shortened sensibly (where r < 1.8, z ≥ 0).
- [ ] Adding a body is a lone body icon in the stage header → "+ a body" as a tile at the end of the bodies.

## The world itself
- [ ] A point's numbers need a click with the eye and show in a box far from the point → shown beside the point, following it.
- [ ] Nothing says what a drag does until one tries → a one-line hint under the play bar for the tool that is on (there is one for tools other than Look; Look too, once).
- [ ] The field level starts with almost nothing to see (two dim clusters) → the other session's rendering work.

## Top bar
- [ ] Folder, download and clock icons have no words → words beside them when there is room ("project", "take", "history").
- [ ] The letter in a circle (who is here) does not say it is you → "you" in its title, and the others beside it.
- [ ] The breadcrumb appears only on the stage → also for a picture (project › picture › layer).

## Projects
- [ ] Five sessions called *A magnet*, all alike, several never drawn → each says what it differs in from the preset (its changes), and empty untouched ones are marked as such.
- [ ] No way to start an empty project → "Empty space" first among the ways to begin.
- [ ] Sorted only by group → newest first within *Yours*, and a sort by name.
- [ ] Dates only (12/22/2026) → "today 10:47", "yesterday".

## Pictures
- [ ] The home page starts the galaxy run on the graphics card at once and a 404 for borrowed data shows in the console → the home is drawn from what was kept; the run only on asking. The 404: borrowed data that is not there is said once, not fetched.
- [ ] *Click a part to choose it · drag it, wheel to size it · right click…* is always written under a picture → once, until something is chosen.
- [ ] A moving picture cannot be stepped to a frame → still to do (the painter draws in order).

## Language and consistency
- [ ] The same thing is called *project*, *session*, *world* and *setup* in different places → *project* everywhere a person sees it.
- [ ] "Say what it should be / Say what it should do / Say which / Say what to see / Say how it should run" → one wording: "Ask for …".

# Round 3: the whole interface, not single fixes

Round 2 lists faults one by one. This is what is wrong with how the editor is put together, and how it is rebuilt. It keeps what you decided: rules on the left, how it is made and drawn on the right as a flow you edit in place, the world in the middle, no new panels, a wheel on right click.

## 1. The right column is five different things
Today the world's flow is swapped out for *The project*, *Take it with you*, *What was done*, *Together* and the conversation. Each one hides the flow you were working in, and each looks different. In a picture, the column is a different flow again.
**Rebuilt:** the right column is always the flow of what is open, and nothing replaces it.
- *The project*: the repository is a different job, so it gets the room it needs. A file opens on the stage, as a rule or theorem does now. The file tree is a section of the flow while a file is open.
- *Take it with you* becomes the wheel of the world itself (right click on empty space: picture, film, points now, whole state, setup, rules as .ray, the run in another language) and entries in Ctrl K.
- *What was done* drops down from the undo button, as a list to jump back to (as in Photoshop's history).
- *Together* is a small card under the people in the top bar.
- *The conversation* is a strip that opens under the flow, not in its place.

## 2. Asking the model is spread over 18 boxes
There are *Say what it should be*, *Say which*, *Say how it should run*, *Say what to see*, *Ask about this theorem* and more, each its own box with its own examples, in 18 places.
**Rebuilt:** one box, the Ctrl K box, both finds and asks.
- Whatever is chosen (a body, a rule, a layer, points, a step of a derivation) is what it asks about, shown as a chip in the box.
- Typing a name finds and goes there; typing a sentence asks.
- The tiles lose their *Say…* chips. The wheel of each thing gets *Ask about it*, which opens the box with that thing as the subject.
- What was asked about a thing, and the answer, show on its tile (round 1 kept this).

## 3. Editing the world by hand has no visible tools (in: e30f76b2)
Look, Choose, Body, Light, Join, Part, Fold, Take out, Put in and Paint exist only as the keys 1–9 and in the wheel. Nothing on screen says they are there.
**Rebuilt:** a thin strip of tool icons at the left edge of the world, as in Photoshop. The tool that is on is lit, its one-line hint is beside it, and the number is shown on hover.

## 4. Everything is shown, also what is off (in for the layers: 7b212189; bodies and stages still to do)
The flow lists every layer, also hidden ones (*Edges: hidden*, *Inside: all of it*, *A shape beside it: none*), and *Folded points* even where nothing folds. Half the column is what is not there.
**Rebuilt:** a tile is what is in the project.
- What can be added is one row of small icon buttons at the end of each stage: + body, + layer of rays, + edges, + a cut, + a shape beside it.
- Taking a tile away puts it back in that row.
- This is how *As if built up from describing the bodies* reads: the flow is the description.

## 5. A thing is chosen in one place at a time
Choosing a body on the world, opening its tile, the open rule, the open layer and chosen points are separate states (`body`, `chosen`, `ruleOpen`, the flow's `open`, a picture's `sel`).
**Rebuilt:** one chosen thing for the whole editor.
- Chosen anywhere (on the world, its tile, the time line, Ctrl K), it is lit everywhere: its tile opens, its points glow on the world, its marks on the time line light, and its handles show.
- Esc lets go. The breadcrumb in the top bar says what is chosen.

## 6. Rules, bodies, layers, views, kept points, theorems and datasets each work differently
Some are renamed by double click, some by an input that appears; some have a ×, some an eye, some a wheel; some can be dragged to reorder, most not.
**Rebuilt:** one way for every item in a list.
- It is named in place by a double click.
- It is hidden with an eye where hiding means something, and removed from the wheel (and Delete).
- It is reordered by dragging where order matters, copied from the wheel (and Ctrl D), and asked about from the wheel.
- It shows the change dot, and its small picture at the left.

## 7. The world and a picture are two editors
They have different flows, play bars, hints and wheels (Visual.tsx and the world).
**Rebuilt:** the same frame for both.
- From (bodies) → Run → Seen / Painted as → Measured.
- The same play bar: ticks for a world, frames for a picture.
- The same wheel, and one hint line.

## 8. Three kinds of time with no common line
There are the ticks of the run, what was done by hand at a tick, and the steps of editing.
**Rebuilt:**
- The play bar holds the ticks and the marks of what is done by hand (in).
- The steps of editing live behind undo (see 1).
- Measured quantities are drawn faintly along the play bar's line once measured, so time and numbers are read together.

## 9. What the machine is doing is hidden
Graphics card or processor, ticks a second, "laying space", proving (seven minutes) and generating are each said in a different place, or only in a title.
**Rebuilt:** one quiet status at the right end of the play bar.
- It shows the card or the processor, the rate, and what is being made, with a progress line.
- A click on it shows the rest.

## 10. It does not fit smaller screens
At 820 px the columns cover the world.
**Rebuilt:** under ~1000 px the columns are drawers. One is open at a time over the world, and the world takes the room otherwise.

## 11. Words
The same thing is a project, a session, a world or a setup in different places. The buttons to ask have five wordings.
**Rebuilt:** *project* wherever a person sees it, and *Ask* for every question to the model.

## Order of work
1, 2, 3 and 4 change the most for the least risk, and come first. Then 5 and 6, which rest on them. Then 9, 10 and 11, and 7 last (the biggest).
