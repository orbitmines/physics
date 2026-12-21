# physics.orbitmines.com

An editor for rules on rays: draw or describe a rule, shape a space, put bodies in it, run it, and see what happens. It runs in the browser and on this computer, on the graphics card or the processor, and a session can be shared by a link.

```
./start            # http://localhost:4180
./start share      # also for others on your network, with a link you give them
npm run dev        # the same, and the page changes as its code does
npm run open       # opens it in a Chrome that gives it the graphics card (Linux)
```

**The graphics card.** On Linux, Chrome has WebGPU and finds no card unless Vulkan is switched on. The page says so where that is the case, with a button that opens the same session in a Chrome window that has it (a profile of its own in `.data/browser`; the Chrome in use is left alone), or how to switch it on in the one you have: `chrome://flags/#enable-vulkan`, that one only. Without a card, worlds of rays run on the processor, and pictures that have to be run show the repository's film of them: on the processor one frame of those takes about a quarter of an hour.

`start` finds a Node that is new enough (22.18+). On a server, behind https: `PUBLIC_URL=https://… ./start`. It then prints an owner's link, which is as good as sitting at it. Other settings: `PORT`, `DATA` (sessions, default `.data`), `RECORDINGS`, `REPOSITORY`, `CLAUDE` (which `claude`), `OPEN=1` (anyone may begin a session).

## What is where on the screen

| | |
|---|---|
| Left | The rules, each as before → after. Click a ray, a sign or the space between to change it; turn a card round for its `.ray` text and the same rule in the other languages. "Equation" is what the rules come to, read off by running them. |
| Middle | The world, or the picture. Right click anything for a dial of what can be done with it there: light a point, put a body on it, join, part, fold, take out or put back; on a picture, hide a part, see through it, colour, blend, bring it forward or back. `1`–`9` still pick a tool to do one of them many times. |
| Right | **How it is made**, always: a flow of tiles, read from the top. A world comes from its space, its bodies and how it begins, is run by the rules (on the left), is seen as something and measured. A picture comes from what it reads, its run, and the layers it is painted as. Click a tile to open what there is to set of it. |
| Top | The project, taking it with you, what was done, who is here, and the conversation with a model. |
| Below | Time: play, one tick (`.`), one rule (`/`), back (`,`), to any tick. |
| `Ctrl K` | Everything by name. `H` hides all but the world, `Ctrl Z` takes back. |

**One page, one world.** `/` is the editor, opened on the inner solar system. Everything else is under **Projects**: what is kept on this server (yours, and what others put under Projects), the repository's pictures, and things to start from, each with a picture of itself.

**The repository's pictures are sessions.** Opening one lays its bodies as the session's own (Bodies), and from the first frame what is drawn is the picture itself: nothing else is shown first. Everything about it uses general mechanisms, the same for every picture:

- **Worlds on rays are worlds.** A picture of rays (the rules one by one, expansion) lays its world as the session's own: its points, rays, sources, which rules run and in which tick. It is drawn by the repository's own painter, so it is the film, frame for frame (`test/strip.test.ts` checks all six), and everything in it can be changed like any world.
- **How it is made** (right) reads from the top: what it reads, its run, then the layers it is painted as, topmost first, each with a small picture of itself alone. A picture is split into layers by itself: the parts its painting branches into (the curves, the axes, the key) and the kinds of thing drawn (the background, dots, lines, words, the field). Click a part on the picture or its tile to choose it: it is outlined, and is moved by dragging it, sized by the wheel, turned with shift, made see-through with alt; its tile has the same as words and numbers to drag, its colours, how it blends, and what drew it. Drag tiles to put one part above another; add words, a ring, an arrow or a box. Nothing is run again: the frame is played back from its layers, and as it is, the same to the pixel (checked). Kept with the session, one step to undo each.
- **The run** lists every field of the Setup it is made with, the medium's switches, how many frames, and every mass times a number, all read off whatever makes it. A change runs it again. Whatever was run before with the same settings and bodies is shown at once from where it was kept.
- **Its colours** lists every colour constant of the classes that paint it, found by watching what draws the first frame; any other colour it draws with is changed from the layer drawn with it. Changes are drawn at once.
- **What is here.** A chosen part's tile also says what was drawn where it was clicked: its colour, the body it belongs to, the settings and values it is drawn from, each to be changed there, and the method of the repository's Ray that drew it. *Where it is declared* shows its `visual "…"` line.
- **Bodies.** Move a body, make it heavier, let it go or add one, and the picture is run again with them.
- **Speed.** Answers of slow pure methods of the package (the planets' launches) are remembered on the server for this build of the package, so a picture is set up in seconds after its first opening. The first inner solar system run takes about 12 minutes on an RTX 2070, and is then kept (540 MB).
- **Its rules** are G's, as the repository's medium is generated from them. To run it by other rules, change them in the project and generate: every picture then follows.
- **What is missing is made.** Where a picture reads something that isn't on this computer, it is made in the browser by the repository's own code, or fetched from whoever measured it, and kept.

**Data.** Every dataset there is: seen, drawn against each other, changed number by number, pasted in, made new, and taken back. A change is this server's own copy and every picture reading it is made again.

**The project.** The repository itself, managed from here, by whoever sits at the computer that runs this and nobody else:

- *Sources*: every `.ray` and note, found by name or by anything in them, written, and read back by the repository's parser. What a file held is put aside in `.data/before` first. Generated folders are never written by hand.
- *Run*: generate (what the pictures run, about six minutes; or everything), test, measure, fetch catalogues, record pictures. One at a time, with what they print, and stopped at any moment. After generating, every open picture is made anew.
- *Theorems*: each, what it asks and what it comes to, with its derivation.
- *Changes*: what was changed since it was last kept, line by line; keep some of it as a step (a commit), or put it back. Nothing is sent anywhere: `git push` is yours.

**Proved.** Beside the equation of your rules: the repository's prover asks of them what it asks of G, all its theorems, and shows which come to something else. About seven minutes, once for each set of rules. A rule you described to a model goes there by itself.

**Theories of one's own.** Under the rules, Theories: begin an empty one, put in the repository's G, G^XOR or XOR+XOR, or one somebody kept here, and keep yours under its name for everyone on this server.

**Describe it.** Every panel has a box to say in words what you want: a rule, a shape, a body, how it begins, which points, or a whole setup. The model is told what the box is about and what you have chosen in space. If your words can be read in several ways, it offers two to four versions, drawn small, and nothing changes until you pick one. Whatever it did can be taken back in one click.

**Models.** "Ask" talks to this computer's own `claude`, started with only this session's tools; a switch lets it into the repository. Any model with the common chat interface (Ollama, LM Studio, a provider) works too. A Claude Code that is open elsewhere joins with

```
claude mcp add --transport http physics http://localhost:4180/mcp
```

It can do what you can: rules, space, bodies, measuring, data (`datasets`, `dataset`, `change_dataset`), the pictures (`pictures`, `picture_settings`, `change_picture`, and `picture` to see), and, where the switch for the repository is on, the project (`project_*`, `theorems`, `prove`). It works in the session used last, or in one of its own with `?session=<id>`. If `ANTHROPIC_API_KEY` is set where this is started, `claude` uses that before your login.

**Sharing.** One world, everyone their own camera. It runs on the device of whoever came first; when that one leaves, the next goes on from the same tick. There is a link to take part and a link that only looks. Others can talk to your model only if you allow it.

**Taking it with you.** Picture, film, the points as a table, the whole state, the setup, the rules as `.ray`, or the entire run as one file in TypeScript, JavaScript, Python, C, C++, Rust or WebGPU. All give the same world, bit for bit; "Run it here" checks that. Recordings of this repository (`visuals/`) can be opened too, as far as their files are on this computer.

## How it is made

| Folder | What | Becomes, in Ray |
|---|---|---|
| `ray/` | The graph all is kept in, assignments that can be taken back, who may do what (`.who`), and rules read as programs | the language itself |
| `physics/theories/*.ray` | G, XOR, XOR+XOR | stays |
| `physics/Kernel.ts` | A rule made into loops over flat lists of whole numbers | the compiler's lowering |
| `physics/{Space,World,Geometry,Formula}.ts` | Space, bodies, running | `.ray` classes |
| `physics/{Reading,Field}.ts` | A rule's cases, its equation, and its continuous form, found by running it on every small case | the prover |
| `languages/` | Those loops written in each language | the generators in `implementation/` |
| `session/` | What a session holds, presets, drawings ↔ rules, measuring, recordings | `.ray` classes |
| `server/`, `interface/` | Serving, models, and the page (Next; the workers are put together by esbuild in `server/pages.ts`) | last of all |

`session/Session.ts` is the whole shape of a session. Everything, by people and models alike, is an assignment somewhere under `@id/…`, so whatever writes there is seen by all at once. That is the place to hook in: over MCP, over the socket, or in code through `Graph` and `commits`.

`npm test`, `npm run test:gpu` (needs Deno and a card), `npm run check`.

## What to know about its results

- The field is derived from the rules on one assumption: that a way being lit says nothing of the way beside it. Against the rays in the two runs compared it was within 8% on how much is lit, and it held a fifth to a third fewer folds after 26 to 60 ticks. "Beside each other" shows both.
- It is only derived for rules that hold one ray a way.
- Sizes and ticks are steps of the graph. Nothing here is in metres or seconds.
- A formula laid beside the world is green, and marked as not made by the rules. The hydrogen presets impose no orbital.
- Galaxies are run by the repository's own solver, in the browser, on the graphics card. What a picture of them reads is made the first time it is asked for and kept: minutes for one galaxy, longer for all of them.

## Decided for now

Each is easy to turn round; say so if it should be otherwise.

1. A change to rules, space or bodies starts the world again from tick 0. Lighting, darkening and folding by hand happen at the tick shown.
2. Undo takes back only your own steps. A step of someone else can still be taken back by itself, from the list of what was done.
3. What the rules leave open (may a way hold two rays, does a turn keep going…) is switched under the rules, with the reading of G's own code as the default.
4. A link to take part can change everything but who may do what.
5. Sessions are kept until you delete their file in `.data`.
6. Rules see only their neighbours. Should a rule be able to ask for further away?
7. Should several worlds be comparable side by side, beyond rays and field?
8. A described rule also goes to the prover, twenty seconds after it was last changed. A rule that is G's unchanged is given as the repository writes it, a changed one in the editor's words.
