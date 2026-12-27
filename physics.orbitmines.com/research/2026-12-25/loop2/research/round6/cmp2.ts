const W0 = process.argv[2]
await import(W0 + '/server/ray.ts')
const { Graph } = await import(W0 + '/ray/Graph.ts'), { World } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const { PRESETS } = await import(W0 + '/session/Presets.ts'), { setupOf, usePreset } = await import(W0 + '/session/Session.ts')
const crypto = await import('node:crypto')
const base = (id: string) => { const p = PRESETS.find((p: any) => p.id === id); const g = new Graph(); for (const c of usePreset(g, '@a', p)) g.apply(c); return setupOf(g, '@a') }
const e = base('hydrogen.electron'), h = base('hydrogen.n2l1m0')
const EV = [{"tick": 0, "edit": {"do": "join", "from": "-4,0,0", "to": "4,1,0"}}, {"tick": 0, "edit": {"do": "part", "from": "0,0,0", "to": "1,0,0"}}, {"tick": 0, "edit": {"do": "remove", "points": {"where": "abs(x - 3) < 0.5 & abs(y) < 1.5 & abs(z) < 1.5"}}}]
const cases: [string, any][] = [
  ['edited even24 closed 13', { ...e, space: { ...e.space, geometry: 'EVEN24', size: [13, 13, 13], ends: ['closed', 'closed', 'closed'] }, events: [...(e.events ?? []), ...EV] }],
  ['edited ways48 open 11', { ...e, space: { ...h.space, size: [11, 11, 11] }, events: [...(e.events ?? []), ...EV] }],
  ['edited ways48 closed 11', { ...e, space: { ...h.space, size: [11, 11, 11], ends: ['closed', 'closed', 'closed'] }, events: [...(e.events ?? []), ...EV] }],
]
for (const [name, set] of cases) { try { const t0 = performance.now(); const w: any = new World(set); const f: any = new Field(w); f.run(4)
  const hs = crypto.createHash('sha256'); for (const k of Object.keys(f.of).sort()) { const a = f.of[k]; if (a?.buffer) hs.update(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)) }
  for (const k of Object.keys(f.extra).sort()) if (!/^steer_(al|u|le|lb|lok)$/.test(k)) { const a = f.extra[k]; hs.update(k); hs.update(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)) }
  console.log(name.padEnd(28), hs.digest('hex').slice(0, 16), ((performance.now() - t0) / 1000).toFixed(1) + 's', 'P', w.space.P, 'W', w.space.W, 'extra', !!w.space.extra) } catch (x) { console.log(name, 'ERR', (x as Error).message.slice(0, 200)) } }
