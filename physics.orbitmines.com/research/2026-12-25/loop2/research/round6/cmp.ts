const W0 = process.argv[2]
await import(W0 + '/server/ray.ts')
const { Graph } = await import(W0 + '/ray/Graph.ts'), { World } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const { PRESETS } = await import(W0 + '/session/Presets.ts'), { setupOf, usePreset } = await import(W0 + '/session/Session.ts')
const crypto = await import('node:crypto')
const base = (id: string) => { const p = PRESETS.find((p: any) => p.id === id); const g = new Graph(); for (const c of usePreset(g, '@a', p)) g.apply(c); return setupOf(g, '@a') }
const e = base('hydrogen.electron'), h = base('hydrogen.n2l1m0')
const cases: [string, any][] = [
  ['electron as is', e],
  ['electron open even24 15', { ...e, space: { ...e.space, geometry: 'EVEN24', size: [15, 15, 15], ends: ['open', 'open', 'open'] } }],
  ['electron ways48 open 15', { ...e, space: { ...h.space, size: [15, 15, 15] } }],
  ['electron ways48 mixed 15', { ...e, space: { ...h.space, size: [15, 15, 15], ends: ['open', 'closed', 'open'] } }],
  ['electron ways96 open 11', { ...e, space: { geometry: 'ways', ways: 96, fine: 2, dimension: 3, size: [11, 11, 11], ends: ['open', 'open', 'open'] } }],
  ['h n2l1m0 shrunk 21', { ...h, space: { ...h.space, size: [21, 21, 21] } }],
]
for (const [name, set] of cases) { try { const t0 = performance.now(); const w: any = new World(set); const f: any = new Field(w); f.run(4)
  const hs = crypto.createHash('sha256'); for (const k of Object.keys(f.of).sort()) { const a = f.of[k]; if (a?.buffer) hs.update(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)) }
  for (const k of Object.keys(f.extra).sort()) if (!/^steer_(al|u|le|lb|lok)$/.test(k)) { const a = f.extra[k]; hs.update(k); hs.update(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)) }
  console.log(name.padEnd(28), hs.digest('hex').slice(0, 16), ((performance.now() - t0) / 1000).toFixed(1) + 's', 'P', w.space.P, 'W', w.space.W, 'extra', !!w.space.extra) } catch (x) { console.log(name, 'ERR', (x as Error).message.slice(0, 200)) } }
