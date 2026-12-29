const m = await import('/home/fadi/Desktop/orbitmines/physics.orbitmines.com/physics.orbitmines.com/session/Laws.ts')
const L = m.LAWS
const out = L.map(l => ({ id: l.id, area: l.area, name: l.name, physics: l.physics, ref: l.ref, known: Object.fromEntries(Object.entries(l.known ?? {}).map(([t, k]) => [t, { state: k.state, says: k.says }])) }))
const fs = await import('node:fs'); fs.writeFileSync('/tmp/claude-1000/s/682900924797/scratchpad/laws.json', JSON.stringify(out, null, 1)); console.log(out.length)
process.exit(0)
