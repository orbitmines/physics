// C3: the mean signal cone. A one-tick flip of every way of one point at the origin (tick T0), a held body (one point, b) at (r,0,0).
// field: the twin difference of the body's push (deterministic, 64-bit); rays: independent-seed ensembles (no shared coins).
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const [level, rs, Ns, bs, Ts, seedsS] = process.argv.slice(2), r = +rs, N = +Ns, b = bs, T = +Ts, seeds = +(seedsS ?? 1), T0 = 30
const mk = (seed: number) => new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed, start: { lit: '.197869' },
  sources: [{ name: 'B', points: { at: [`${r},0,0`] }, bright: b }] } as any)
const origin = (w: any) => { const sp = w.space; for (let n = 0; n < sp.P; n++) if (sp.at[n * 3] === 0 && sp.at[n * 3 + 1] === 0 && sp.at[n * 3 + 2] === 0) return n; throw 0 }
if (level === 'field') {
  const run = (flip: boolean) => { const w: any = mk(1), f: any = new Field(w, true), W = w.space.W, o = origin(w); f.run(T0)
    if (flip) for (let d = 0; d < W; d++) f.of.f0[o * W + d] = 1 - f.of.f0[o * W + d]
    const P = () => [0, 1, 2].map(i => w.of.momentum[i] + f.of.push[i] + (f.of.pushl ? f.of.pushl[i] : 0)), out: number[][] = []
    const p0 = P(); for (let t = 1; t <= T; t++) { f.run(1); out.push(P().map((v, i) => v - p0[i])) } return out }
  const a = run(false), c = run(true)
  console.log(JSON.stringify({ level, r, N, b, d: a.map((v, t) => c[t][0] - v[0]) }))
} else {
  // rays: mean over independent seeds of the body's momentum change since T0, with and without the flip (different seeds for the two sets)
  const acc = { on: [] as number[][], off: [] as number[][] }
  for (let s = +(process.env.S0 ?? 1); s < +(process.env.S0 ?? 1) + seeds; s++) for (const flip of [false, true]) {
    const w: any = mk(flip ? 100000 + s : s), W = w.space.W, o = origin(w); w.run(T0)
    if (flip) for (let d = 0; d < W; d++) w.of.active[o * W + d] = 1 - w.of.active[o * W + d]
    const p0 = w.of.momentum[0], tr: number[] = []; for (let t = 1; t <= T; t++) { w.run(1); tr.push(w.of.momentum[0] - p0) }
    acc[flip ? 'on' : 'off'].push(tr) }
  writeFileSync(`cone_rays_${r}_${N}_${b}_${process.env.TAG ?? ''}.json`, JSON.stringify({ level, r, N, b, seeds, ...acc }))
}
