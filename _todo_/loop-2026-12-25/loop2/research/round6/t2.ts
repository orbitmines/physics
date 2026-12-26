const W0 = process.argv[2], ID = process.argv[3] ?? 'hydrogen.n2l1m0', T = +(process.argv[4] ?? 3)
await import(W0 + '/server/ray.ts')
const { Graph } = await import(W0 + '/ray/Graph.ts'), { World } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const { PRESETS } = await import(W0 + '/session/Presets.ts'), { levelOf, setupOf, usePreset } = await import(W0 + '/session/Session.ts')
const p = PRESETS.find((p: any) => p.id === ID); const g = new Graph(); for (const c of usePreset(g, '@a', p)) g.apply(c)
const set = setupOf(g, '@a'); let t0 = performance.now(); const w: any = new World(set); const t1 = performance.now()
const f: any = new Field(w); const t2 = performance.now(); const acc: any = {}; for (const k of f.kernels) { const r0 = k.run.bind(k), nm = k.kernel?.name ?? "?"; k.run = () => { const a = performance.now(); r0(); acc[nm] = (acc[nm] ?? 0) + performance.now() - a } }; f.run(1); const t3 = performance.now(); const t4 = t3; console.log(Object.entries(acc).sort((a: any, b: any) => b[1] - a[1]).slice(0, 12).map(([k, v]: any) => k + " " + (v | 0)).join("\n"))
let h = 0; for (const s of f.species) { const a = f.of[s.name]; for (let i = 0; i < a.length; i++) h = (h * 31 + Math.round(a[i] * 1e9)) % 1e15 }
console.log(JSON.stringify({ ID, level: levelOf(g, '@a'), size: set.space.size, ends: set.space.ends, geo: set.space.geometry, P: w.space.P, W: w.space.W, world: (t1 - t0) | 0, field: (t2 - t1) | 0, first: (t3 - t2) | 0, perTick: ((t4 - t3) / T) | 0, hash: h }))
