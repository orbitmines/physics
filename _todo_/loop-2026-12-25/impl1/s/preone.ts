// One preset as test/presets.ts runs it: made into a session, its world or field run 3 ticks (1 for the largest), read as a moment
const W0 = process.env.W0!, id = process.argv[2]
await import(W0 + '/server/ray.ts')
const { Graph } = await import(W0 + '/ray/Graph.ts'), { World } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const { PRESETS } = await import(W0 + '/session/Presets.ts'), { levelOf, setupOf, usePreset } = await import(W0 + '/session/Session.ts'), { momentOf } = await import(W0 + '/session/Runner.ts')
if (id === '--list') { const all = PRESETS.map((p: any) => { const g = new Graph(); for (const c of usePreset(g, '@a', p)) g.apply(c); return [p.id, setupOf(g, '@a').space.size.reduce((a: number, b: number) => a * b, 1)] }); all.sort((a: any, b: any) => a[1] - b[1]); console.log(all.map((x: any) => x.join(' ')).join('\n')); process.exit(0) }
const p = PRESETS.find((x: any) => x.id === id), t0 = Date.now()
try { const g = new Graph(); for (const c of usePreset(g, '@a', p)) g.apply(c); const w: any = new World(setupOf(g, '@a')), what = levelOf(g, '@a') === 'field' ? new Field(w) : w; what.run(w.space.P > 100_000 ? 1 : 3); momentOf(what); console.log(`ok ${id} ${((Date.now() - t0) / 1000).toFixed(0)}s`) }
catch (e) { console.log(`FAIL ${id}: ${(e as Error).message.split('\n')[0]}`) }
