// R3 probe: B (bright 1 point, hand mass M as a probe) launched tangentially at the measured v_c round a held A at R; field.
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 16), R = +(process.env.R ?? 4), M = +process.env.M!, p = +process.env.P!, h = process.env.HOLD!, T = +process.env.T!, tag = process.env.TAG!
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' },
  sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '1' }, { name: 'B', points: { at: [`${R},0,0`] }, bright: '1', moves: true, mass: M, momentum: [0, p, 0] }] } as any)
const f: any = new Field(w, h === 'off'), sp = w.space, tr: number[][] = []
for (let t = 0; t <= T; t++) { if (t % 10 === 0) { const n = w.of.body_head[1]; tr.push([t, sp.at[n * 3], sp.at[n * 3 + 1], sp.at[n * 3 + 2], w.of.momentum[3] + f.of.push[3], w.of.momentum[4] + f.of.push[4]]) } f.run(1)
  if (t % 1000 === 0) writeFileSync(`orbit_${tag}.json`, JSON.stringify({ R, M, p, h, tr })) }
writeFileSync(`orbit_${tag}.json`, JSON.stringify({ R, M, p, h, tr }))
