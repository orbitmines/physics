// matter.vacuum etc. under a pairing reading: PQ = A (charge made 0), B1 (charge paired, ±1 only), B (charge paired, -1/0/1 alike often)
const { PAIRED } = await import(process.env.HERE + '/physics/Kernel.ts')
if (process.env.PQ === 'B1') PAIRED.fields = ['polarity', 'charge']
if (process.env.PQ === 'B') { PAIRED.fields = ['polarity', 'charge']; PAIRED.zero = true }
await import('/home/fadi/Desktop/orbitmines/physics.orbitmines.com/physics.orbitmines.com/research/2026-12-28/orderfree/law.mjs')
