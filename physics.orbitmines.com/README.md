# physics.orbitmines.com

An editor for rules on rays: draw or describe a rule, shape a space, put bodies in it, run it, and see what happens. It runs in the browser and on this computer, on the graphics card or the processor, and a session can be shared by a link.

```
./start            # http://localhost:4180
./start share      # also for others on your network, with a link you give them
```

`start` finds a Node that is new enough (22.18+). On a server, behind https: `PUBLIC_URL=https://… ./start`. It then prints an owner's link, which is as good as sitting at it. Other settings: `PORT`, `DATA` (sessions, default `.data`), `RECORDINGS`, `REPOSITORY`, `CLAUDE` (which `claude`), `OPEN=1` (anyone may begin a session).

## What is where on the screen

| | |
|---|---|
| Left | The rules, each as before → after. Click a ray, a sign or the space between to change it; turn a card round for its `.ray` text and the same rule in the other languages. "Equation" is what the rules come to, read off by running them. |
| Middle | The world. `1`–`9` are the tools: look, choose, body, light, join, part, fold, take out, put in. |
| Right | Space, bodies, how it begins, how it is seen, measuring, exports, what was done, who is here. |
| Below | Time: play, one tick (`.`), one rule (`/`), back (`,`), to any tick. |
| `Ctrl K` | Everything by name. `H` hides all but the world, `Ctrl Z` takes back. |

**One page, one world.** `/` is the editor, opened on the inner solar system. Everything else is under **Projects**: what is kept on this server (yours, and what others put under Projects), the repository's pictures, and things to start from, each with a picture of itself.

**The repository's pictures are sessions.** Opening one lays its bodies as the session's own (Bodies), and from the first frame what is drawn is the picture itself: nothing else is shown first. Everything about it uses general mechanisms, the same for every picture:

- **Run as** (How it is seen): *the picture*, its own run on the repository's medium drawn by its own painter, or *rays*, the same bodies under the rules on the left.
- **How it begins** lists every field of the Setup it is made with, the medium's switches, how many frames, and every mass times a number, all read off whatever makes it. A change runs it again. Whatever was run before with the same settings and bodies is shown at once from where it was kept.
- **How it is seen** lists every colour constant of the classes that paint it, found by watching what draws the first frame, and each body's colour. Changes are drawn at once.
- **What made it** shows its `visual "…"` line and the method it calls, as the repository's Ray writes them, the painter, and what each frame of its run holds.
- **Tools.** *Look* drags and zooms it (double click shows all of it). *What is this* (`2`) tells what was drawn at a place: in which colour, how often, and by which of the repository's methods, innermost first. Click a method to read its Ray.
- **Bodies.** Move a body, make it heavier, let it go or add one, and the picture is run again with them.
- **Speed.** Answers of slow pure methods of the package (the planets' launches) are remembered on the server for this build of the package, so a picture is set up in seconds after its first opening. The first inner solar system run takes about 12 minutes on an RTX 2070, and is then kept (540 MB).
- **Not yet.** The rules written on the left are not carried into the picture's run, which is G's medium.

**Theories of one's own.** Under the rules, Theories: begin an empty one, put in the repository's G, G^XOR or XOR+XOR, or one somebody kept here, and keep yours under its name for everyone on this server.

**Describe it.** Every panel has a box to say in words what you want: a rule, a shape, a body, how it begins, which points, or a whole setup. The model is told what the box is about and what you have chosen in space. If your words can be read in several ways, it offers two to four versions, drawn small, and nothing changes until you pick one. Whatever it did can be taken back in one click.

**Models.** "Ask" talks to this computer's own `claude`, started with only this session's tools; a switch lets it into the repository. Any model with the common chat interface (Ollama, LM Studio, a provider) works too. A Claude Code that is open elsewhere joins with

```
claude mcp add --transport http physics http://localhost:4180/mcp
```

It then works in the session used last, or in one of its own with `?session=<id>`. If `ANTHROPIC_API_KEY` is set where this is started, `claude` uses that before your login.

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
| `server/`, `interface/` | Serving, models, and the page | last of all |

`session/Session.ts` is the whole shape of a session. Everything, by people and models alike, is an assignment somewhere under `@id/…`, so whatever writes there is seen by all at once. That is the place to hook in: over MCP, over the socket, or in code through `Graph` and `commits`.

`npm test`, `npm run test:gpu` (needs Deno and a card), `npm run check`.

## What to know about its results

- The field is derived from the rules on one assumption: that a way being lit says nothing of the way beside it. Against the rays in the two runs compared it was within 8% on how much is lit, and it held a fifth to a third fewer folds after 26 to 60 ticks. "Beside each other" shows both.
- It is only derived for rules that hold one ray a way.
- Sizes and ticks are steps of the graph. Nothing here is in metres or seconds.
- A formula laid beside the world is green, and marked as not made by the rules. The hydrogen presets impose no orbital.
- The solver in `implementation/` for galaxies is not in here: those are played from their recordings. The large ones are not in git.

## Decided for now

Each is easy to turn round; say so if it should be otherwise.

1. A change to rules, space or bodies starts the world again from tick 0. Lighting, darkening and folding by hand happen at the tick shown.
2. Undo takes back only your own steps. A step of someone else can still be taken back by itself, from the list of what was done.
3. What the rules leave open (may a way hold two rays, does a turn keep going…) is switched under the rules, with the reading of G's own code as the default.
4. A link to take part can change everything but who may do what.
5. Sessions are kept until you delete their file in `.data`.
6. Rules see only their neighbours. Should a rule be able to ask for further away?
7. Should several worlds be comparable side by side, beyond rays and field?
8. A described rule should also go to the prover (decided: yes). The prover runs in the repository's Ray interpreter, which proves G's 77 theorems in about 6 minutes, after about a minute of loading. Not wired in yet. The editor's G is read by it into 10 of the repository's 13 terms: the editor's Movement leaves out the repository's "nowhere to step" branch, and its Transport rule is the editor's own.
