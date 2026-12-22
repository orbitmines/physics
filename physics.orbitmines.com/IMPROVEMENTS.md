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

# Round 3: where each part is, whether it is wanted, and what cannot be controlled yet

The frame stays as you set it: rules on the left; one column on the right for how it is made and drawn (flow, then layers); the world or a stage in the middle; the play bar under it; the wheel on right click. (The earlier idea of pulling the right column apart is withdrawn.)

## A. In the right place and wanted: kept
- Left: the rules drawn as cards; the theory and *Theories*; the drawn / text / equation / proved views.
- Middle: the world, a rule on the stage, a theorem's derivation on the stage.
- Right: From → Run by → Seen as → Measured for a world. From → Run → Painted from → Painted as for a picture. The rule's and the theorem's own flows when they are on the stage.
- The play bar, the wheel, undo and redo, Ctrl K, Ask, the projects list.

## B. In the wrong place: moved
1. (in: 8f0c59a1) **What the rules leave open** (the readings) is about how the rules are read, not about this world → left, under the rules, as one card ("Read as G is written", or what differs).
2. (in: 8f0c59a1) **The *6 rules* tile** in Run by repeats the left column → removed. Run by keeps rays / field / both as its one tile.
3. **The tools** were only keys → now a strip at the world's edge (in).
4. **Layers that are off** were full tiles → now one row of + buttons (in).
5. **The 18 *Say…* boxes**, one per tile → one at the end of each stage, about whatever is open in it. Asking stays everywhere, with fewer boxes.
6. **The theorem's page** opens in a new tab → shown on the stage, under the derivation, where the rest of the theorem is.

## C. Not earning their place: removed or made smaller
- The caption over the world ("Both are gone, and the two points fold into one") repeats the project's name and description → only while nothing has been done yet (already so), and never over the picture.
- The home starts the galaxy on the graphics card at every visit → drawn from what was kept, run on asking.
- *all in view · as it was · keep this view* as links under the layers → in the world's wheel (right click on empty space), with the kept views.
- The *Equation* view on the left is read-only and repeats what each rule card can show → kept for now; it is not editing.

## D. What cannot be controlled yet: the gaps to full editor control
Checked against what a project holds (session/Session.ts, physics/World.ts, physics/Space.ts) and what the page can change:
1. (in: 34cfbaaa, cca11805; order by dragging still to do) **Colour, opacity and blending of the world's layers.** These were asked for and exist only for pictures. The world has size and strength only. → Each layer (points, rays, edges, folded, shape) gets its colour, opacity and blend, and the order of the layers by dragging.
2. (moving a body: in, ee391d22; sizing, turning, the cut and the shape: to do) **Moving, sizing and turning on the world.** Only the momentum arrow and the ends of space have handles. → A body is dragged on the world to move it, dragged by its edge to size it, and turned (its shape formula is rewritten). The same goes for the cut (*only a part*) and the shape beside it.
3. (in) **Playing a stretch.** A world's clock has *until* and *loop* that nothing on the page sets (pictures have them). → Start and end marks on the play bar, and a loop switch.
4. (in) **History as rows.** `Look.history` (past ticks drawn beside the one shown) exists and is not reachable from the world → a layer *Earlier ticks*, with how many.
5. (wrong: already there, the Space tile's Edges text) **Written graphs.** The points and edges of a written graph can't be edited as text, only with Join and Part → the text in the Space tile.
6. **The rays' fields.** Only polarity and charge can be turned on; a theory can't be given another field → *+ a field* with its name and values, written into the theory.
7. **Theorems.** Every derived law can be read and proved again; a new question can't be posed → *+ a question* on the left (what to derive), proved by the repository's prover.
8. **Pictures from nothing.** Every picture comes from the repository; a new one can't be started, and a world can't be kept as a picture → *Keep as a picture* in the world's wheel, which writes it beside the seed as the repository's pictures are.
9. **Two projects side by side** (still to do from round 1).
10. **A rule drawn from nothing**, starting from an empty before → after (still to do from round 1).

**The limit under D6, D7 and D10.** The editor can only say what the kernel can run. A rule is one of five drawable kinds (two rays meet, a dark point, a ray goes on, a body sends, a body goes), each with its chips. A ray's fields are polarity and charge, known by name in physics/Kernel.ts. Theorems come from the repository's prover. So a rule from nothing, a new field and a new question all need the kernel to run any Ray rule (or the prover to be asked from here) before the editor can offer them. That is engine work in physics/, the other session's, and the biggest gap to full control.

## Order of work
D1, D2, D3, D4 and B1, B2 first: these are the gaps you meet in every project. Then D5–D10, then C.

# Round 4: from your answers: what each control is for

You said: the left is only the rules. Polarity/charge repeats choosing a theory. The tabs should be separate things, reachable on their own. Many rule controls only permute the rules; clicking a rule should give full control. Theorems belong somewhere else, as warnings that these rules no longer give a law. The hand tools are a rule editor's things and of no use for editing spaces at scale. On the right, settings stay in place, but they are buried and you can't see what is on. The judgement for every control: is it useful for editing a world, or a rule, at scale?

Correction: earlier I wrote that fields are hard-wired in the kernel. They are not. physics/Kernel.ts makes lists for any field the theory has, and lowers any rule written with its words (WORDS). Only the editor limits rules to five drawable kinds and fields to two.

## Removed: of no use for editing at scale
- [x] The hand tools (Choose, Body, Light, Join, Part, Fold, Take out, Put in, Paint), their keys 1–9, their hint line, their wheel items and their palette entries. Looking stays as the only way the mouse acts on the world.
- [x] *polarity* / *charge* beside "Rules": the theory decides them.
- [x] The Drawn / As text / Equation / Proved tabs. Each is reachable on its own: a rule's text and equation on its stage; the whole theory as text in *Theories*; proofs as the warnings below.
- [x] On each rule card, the chips that pick among variants (always, leaves space behind, straight on / turns past folds / back, +⇄−, + and − apart, gives a point back). The card is the rule's name, whether it is run, and its drawing; a click opens it.
- [x] *What follows* (the theorem list) under the rules.

## The left column: only the rules
- [x] The header is the theory: "Rules of G^XOR", which opens *Theories* (keep, switch, compare, the whole as text).
- [ ] Cards drawn larger, in run order, dragged to reorder, switched on/off on the card.
- [x] *+ a rule* at the end: from nothing, or as a copy of one.
- [ ] *What the rules leave open*: kept as one card at the end. These are readings of the rules, not variants of them.

## A rule on the stage: full control
- [x] What it acts on: the thing matched (an edge, a ray, a point, the end of a ray, a body), how many, and the condition, each picked from what exists.
- [x] What it does, line by line, as blocks: each line a word from the kernel's vocabulary on a named thing (`a.deactivate`, `x.rays.each.activate`, `b.behind.leaving.grow if !…`). Lines are added, removed, reordered and changed by picking. Each word says what it does (WORDS).
- [ ] The text beside it, kept in step: editing either changes the other.
- [x] Every case it meets, redrawn live as it is changed; what can't be run is said at the line that causes it.
- [x] Its equation (the continuous form) under the cases.
- [x] The fields rays carry: *+ a field* with its values, written into the theory, since the kernel takes any.

## Theorems as warnings
- [x] At the top of the rules, only when something no longer follows: "⚠ 3 laws G gives don't follow from these rules", each opening its derivation on the stage.
- [ ] On a rule card, the ⚠ of the laws that rest on it.
- [x] Rules that no known theory matches say so: "not proved for these rules: prove (about 7 min)".

## The right column: what is on, at a glance
- [x] Each tile's subtitle says what it does in the world now (not its settings): "lights 50% of its ways every tick, +", "space 61×61, ends joined".
- [x] A tile that does nothing now (a body that sends 0%, a layer with nothing to show) is marked as such.
- [ ] Tiles open in place, with fewer sentences and chips. Only what changes the world shows; examples sit behind the input.
- [x] The Done by hand tile lists what is done, with no tools to do it by hand (it can still be asked for).
