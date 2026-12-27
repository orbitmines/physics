// The round-off floor: B's held mean g = |store|/HOLD against ma*UNIT (ma = sum of pushg over B's points); is nu on or off?
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/impl1-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const UNIT = 0.000000059604645, N = +(process.argv[2] ?? 24), T = +(process.argv[3] ?? 600)
const cases: [string, any[]][] = [
  ['lone dim B at centre', [{ name: 'B', points: { at: ['0,0,0'] }, bright: '.01', moves: true }]],
  ['A .04 at 0, B .01 at 6', [{ name: 'A', points: { at: ['-3,0,0'] }, bright: '.04' }, { name: 'B', points: { at: ['3,0,0'] }, bright: '.01', moves: true }]],
  ['A .04 at 0, B .01 at 10', [{ name: 'A', points: { at: ['-5,0,0'] }, bright: '.04' }, { name: 'B', points: { at: ['5,0,0'] }, bright: '.01', moves: true }]],
  ['A .01024, B .01024 at 12 (gravity.rest bodies, 3D)', [{ name: 'A', points: { at: ['-6,0,0'] }, bright: '.01024' }, { name: 'B', points: { at: ['6,0,0'] }, bright: '.01024', moves: true }]],
  ['same, B hand mass 4000', [{ name: 'A', points: { at: ['-6,0,0'] }, bright: '.01024' }, { name: 'B', points: { at: ['6,0,0'] }, bright: '.01024', moves: true, mass: 4000 }]],
]
for (const [label, sources] of cases) {
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources } as any)
  const f: any = new Field(w); const s = sources.length - 1
  let on = 0, off = 0, gs = 0, fl = 0, nus = 0; const p0 = [0, 1, 2].map(i => w.of.momentum[s * 3 + i] + f.of.push[s * 3 + i])
  for (let t = 0; t < T; t++) {
    f.run(1)
    let ma = 0; for (let n = 0; n < w.space.P; n++) if (w.of.source[n] === s) ma += f.of.pushg[n]
    const hx = f.of.store[s * 3] / 256, hy = f.of.store[s * 3 + 1] / 256, hz = f.of.store[s * 3 + 2] / 256, g = Math.hypot(hx, hy, hz)
    if (t >= T / 2) { gs += g; fl += ma * UNIT; if (g > ma * UNIT) on++; else off++ }
  }
  const dp = [0, 1, 2].map(i => (w.of.momentum[s * 3 + i] + f.of.push[s * 3 + i] - p0[i]) / T)
  console.log(`${label}: held g ${(gs / (T / 2)).toExponential(3)}, floor ma*UNIT ${(fl / (T / 2)).toExponential(3)}, nu on ${on} off ${off} (last half); weighs ${w.of.weighs[s] / 256}, mass ${w.of.mass[s] / 256}; dp/tick ${dp.map(x => x.toExponential(3)).join(' ')}; at ${JSON.stringify([...w.of.source].findIndex((x: number) => x === s))}`)
}
