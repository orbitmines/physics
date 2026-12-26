// one preset made into a session and its world or field built and run 1 tick (test/presets.ts's way), with memory and time
const here = process.argv[2], want = process.argv[3]
await import(here + 'server/ray.ts')
const { Graph } = await import(here + 'ray/Graph.ts'), { World } = await import(here + 'physics/World.ts'), { Field } = await import(here + 'physics/Field.ts')
const { PRESETS } = await import(here + 'session/Presets.ts'), { levelOf, setupOf, usePreset } = await import(here + 'session/Session.ts')
const all = PRESETS.map((p: any) => { const g = new Graph(); for (const c of usePreset(g, '@a', p)) g.apply(c); return { p, g, n: setupOf(g, '@a').space.size.reduce((a: number, b: number) => a * b, 1) } }).sort((a: any, b: any) => b.n - a.n)
if (!want) { console.log(all.slice(0, 12).map((x: any, i: number) => `${i % 3} ${x.p.id} ${x.n} ${levelOf(x.g, '@a')} ${setupOf(x.g, '@a').space.geometry} ${setupOf(x.g, '@a').theory.name}`).join('\n')); process.exit(0) }
const x = all.find((x: any) => x.p.id === want), t0 = Date.now()
const w = new World(setupOf(x.g, '@a')); const m1 = process.memoryUsage().rss
const what = levelOf(x.g, '@a') === 'field' ? new Field(w) : w; const m2 = process.memoryUsage().rss
const t1 = Date.now(); (what as any).run(3); console.log('run3 s', ((Date.now() - t1) / 1000).toFixed(1)); console.log(want, 'P', w.space.P, 'W', w.space.W, 'extra', !!w.space.extra, 'world MB', (m1 / 1e6).toFixed(0), 'after field MB', (m2 / 1e6).toFixed(0), 'build s', ((Date.now() - t0) / 1000).toFixed(1))
