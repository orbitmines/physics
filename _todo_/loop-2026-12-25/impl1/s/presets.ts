// Two presets on the final rules, as the editor makes them: a gravity one and a polarity/EM one, run longer than the preset test does
const W0 = process.env.W0!
await import(W0 + '/server/ray.ts')
const { Graph } = await import(W0 + '/ray/Graph.ts'), { World } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const { PRESETS } = await import(W0 + '/session/Presets.ts'), { levelOf, setupOf, usePreset } = await import(W0 + '/session/Session.ts'), { momentOf } = await import(W0 + '/session/Runner.ts')
for (const id of (process.env.IDS ?? 'solar.inner,xor.alike').split(',')) {
  const p = PRESETS.find((x: any) => x.id === id); if (!p) { console.log('no preset', id); continue }
  const g = new Graph(); for (const c of usePreset(g, '@a', p)) g.apply(c)
  const w: any = new World(setupOf(g, '@a')), lvl = levelOf(g, '@a'), what: any = lvl === 'field' ? new Field(w) : w, T = +(process.env.T ?? 100)
  const at = () => Array.from({ length: w.S }, (_, s) => w.of.body_head[s] >= 0 ? w.space.key(w.of.body_head[s]) : '-').join(' ')
  const a = at(); const t0 = Date.now(); what.run(T); momentOf(what)
  const bad = [...w.of.momentum].some((x: number) => !Number.isFinite(x))
  console.log(`${id} (${lvl}, ${w.space.P} points, ${w.S} bodies) ${T} ticks in ${((Date.now() - t0) / 1000).toFixed(0)}s; bodies ${a} -> ${at()}; momentum finite ${!bad}`)
}
