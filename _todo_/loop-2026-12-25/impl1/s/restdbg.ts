import { readFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const G = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const w: any = new World({ theory: G, space: { geometry: 'EVEN24', size: [16, 16, 16], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' },
  sources: [{ name: 'A', points: { at: ['-1,0,0'] }, bright: '.25', moves: true, mass: +(process.env.M ?? 2000) }, { name: 'B', points: { at: ['0,0,0', '0,1,0', '0,-1,0', '0,0,1', '0,0,-1'] }, bright: '1', moves: false }] })
const f: any = new Field(w, !process.env.NU)
for (let t = 1; t <= +(process.env.T ?? 200); t++) { f.run(1); if (t % +(process.env.E ?? 20) === 0) console.log(t, 'p', [0, 1, 2].map(i => w.of.momentum[i]).join(','), 'adv', [0, 1, 2].map(i => w.of.advance[i]).join(','), 'blocked', w.of.blocked[0], 'going', w.of.going[0], 'swing', w.of.swing[0], 'against', w.of.against[0], 'moved', w.of.moved[0], 'at', w.space.key(w.of.body_head[0])) }
