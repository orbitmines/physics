// Energy as frequency: a plane beam on way +x sent every P-th tick (and alternating polarity), into the settled vacuum. Excess of
// +x rays by plane against a beamless twin, rays, several seeds: how far it gets, against how close its rays are.
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wt8/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const TH = process.env.TH ?? 'G', theory = read.theory(readFileSync(`${W0}/physics/theories/${TH}.ray`, 'utf8'))
const PER = +(process.env.PER ?? 1), ALT = process.env.ALT === '1', X = +(process.env.X ?? 80), Y = +(process.env.Y ?? 8), T = +(process.env.T ?? 200), WARM = 60, SEEDS = +(process.env.SEEDS ?? 4), D = 6
const run = (seed: number, beam: boolean) => {
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [X, Y, Y], ends: ['open', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' }, sources: [] } as any)
  const s = w.space, W = s.W, xs = new Int32Array(s.P); let x0 = Infinity; for (let n = 0; n < s.P; n++) { xs[n] = Math.round(s.at[n * 3]); x0 = Math.min(x0, xs[n]) }
  const plane = [...Array(s.P).keys()].filter(n => xs[n] === x0 + 2), prof = new Float64Array(X + 2); let sent = 0
  w.run(WARM)
  for (let t = 0; t < T; t++) {
    if (beam && t % PER === 0) for (const n of plane) { const r = n * W + D; if (!w.of.active[r]) { w.of.active[r] = 1; sent++ } if (w.of.polarity) w.of.polarity[r] = ALT ? ((t / PER) % 2 ? -1 : 1) : 1; if (w.of.charge) w.of.charge[r] = 0 }
    w.run(1)
    if (t >= 40) for (let n = 0; n < s.P; n++) if (w.of.active[n * W + D]) prof[xs[n] - x0]++ }
  return { prof, sent, planes: plane.length }
}
const ex = new Float64Array(X + 2); let sent = 0, planes = 0
for (let sd = 1; sd <= SEEDS; sd++) { const a = run(sd, true), b = run(sd, false); for (let i = 0; i < ex.length; i++) ex[i] += (a.prof[i] - b.prof[i]) / SEEDS / (T - 40) / a.planes; sent += a.sent / SEEDS; planes = a.planes }
// per tick, per point of a plane: excess +x rays at depth k past the source plane
const k0 = 2, out = Array.from({ length: 40 }, (_, k) => ex[k0 + k])
console.log(JSON.stringify({ TH, PER, ALT, sentPerTickPerPoint: sent / T / planes, excess: out.map(v => +v.toFixed(5)) }))
