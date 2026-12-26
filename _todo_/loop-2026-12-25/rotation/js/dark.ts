// The dark vacuum at a held, dim body's boundary, on the RAYS (World), G as is but with no hand-coded hold (keeps: 'nothing').
// A source ball (radius RA, brightness BA) at the middle; six dim test bodies (one point, BB) at distance R on the six axes.
// Per tick, at each test body B, read at the start of /2 (Creation) and right after it:
//   dark  - B's neighbours with no lit ray on any way (the dark vacuum next to B), a share of B's ways
//   held  - B's neighbours folded away (into >= 0), a share
//   inN   - rays on B lit by /2 this tick (the vacuum expanding INTO B), a count; inR its radial part (toward the source +)
//   pull  - B's momentum change a tick, radial part toward the source (the rules' own pull, no hold)
// Everything is summed over the six bodies and written as block means (BLK ticks) after T0.
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/rot-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { MASS } = await import(W0 + '/physics/Kernel.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const LEVEL = process.env.LEVEL ?? 'rays'
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 28), R = +(process.env.R ?? 6), BA = process.env.BA ?? '.3', BB = process.env.BB ?? '.02', RA = +(process.env.RA ?? 2)
const T0 = +(process.env.T0 ?? 60), T = +(process.env.T ?? 400), BLK = +(process.env.BLK ?? 20), ENDS = process.env.ENDS ?? 'vacuum', OUT = process.env.OUT
const ball: string[] = []; for (let x = -RA; x <= RA; x++) for (let y = -RA; y <= RA; y++) for (let z = -RA; z <= RA; z++) if (x * x + y * y + z * z <= RA * RA + 1e-9) ball.push(`${x},${y},${z}`)
const axes = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
const sources: any[] = [{ name: 'A', points: { at: ball }, bright: BA }, ...axes.map((a, i) => ({ name: `B${i}`, points: { at: [a.map(c => c * R).join(',')] }, bright: BB }))]
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: [ENDS, ENDS, ENDS] }, events: [], readings: { ...AS_WRITTEN, keeps: 'nothing' }, seed: 1, start: { lit: '.197869' }, sources } as any)
const f: any = LEVEL === 'field' ? new Field(w, true) : null, run: any = f ?? w
const { W, across, opposite, offset } = w.space, of = w.of
const fs: Float32Array[] = f ? Object.keys(f.of).filter(k => /^f\d+$/.test(k)).map(k => f.of[k]) : []
const lit = (r: number) => { if (!f) return of.active[r]; let a = 0; for (const x of fs) a += x[r]; return a }
const mom = (i: number, k: number) => of.momentum[(i + 1) * 3 + k] + (f ? f.of.push[(i + 1) * 3 + k] + (f.of.pushl ? f.of.pushl[(i + 1) * 3 + k] : 0) : 0)
const rules: any[] = w.rules, CR = rules.findIndex((r: any) => /Creation/.test(r.name ?? r.label ?? JSON.stringify(r).slice(0, 200)))
if (CR < 0) throw new Error('no creation rule: ' + rules.map((r: any) => r.name).join(','))
const B = axes.map((a, i) => w.space.index(a.map(c => c * R).join(','))), nb = B.map(n => [...Array(W).keys()].map(d => { const o = across[n * W + d]; return o >= 0 ? Math.floor(o / W) : -1 }))
const way = (d: number) => [offset[d * 3], offset[d * 3 + 1], offset[d * 3 + 2]]
const toward = axes.map(a => a.map(c => -c))   // unit toward the source
const mB = 1 + 0; void mB
const before = new Float64Array(6 * W), acc: number[][] = []; let blk = [0, 0, 0, 0, 0, 0], nblk = 0
const p0 = axes.map((_, i) => [0, 1, 2].map(k => mom(i, k)))
const t0 = performance.now()
while (run.tick < T0 + T) {
  if (run.pass === CR) {
    for (let i = 0; i < 6; i++) for (let d = 0; d < W; d++) before[i * W + d] = lit(B[i] * W + d)
    if (run.tick >= T0) for (let i = 0; i < 6; i++) { let dk = 0, hd = 0; for (const m of nb[i]) { if (m < 0) continue; let none = 1; for (let d = 0; d < W; d++) none *= f ? Math.max(0, 1 - lit(m * W + d)) : (of.active[m * W + d] ? 0 : 1); dk += none; if (f) hd += f.of.away ? f.of.away[m] : 0; else if (of.into[m] >= 0) hd++ } blk[0] += dk / W; blk[1] += hd / W }
    run.step()
    if (run.tick >= T0) for (let i = 0; i < 6; i++) for (let d = 0; d < W; d++) { const got = f ? Math.max(0, lit(B[i] * W + d) - before[i * W + d]) : (!before[i * W + d] && of.active[B[i] * W + d] ? 1 : 0); if (!got) continue; const u = way(d), n = Math.hypot(...u); blk[2] += got; blk[3] += got * (u[0] * toward[i][0] + u[1] * toward[i][1] + u[2] * toward[i][2]) / n }
    continue
  }
  const was = run.tick; run.step()
  if (run.tick !== was && was >= T0) {
    for (let i = 0; i < 6; i++) { const p = [0, 1, 2].map(k => mom(i, k)); blk[4] += (p[0] - p0[i][0]) * toward[i][0] + (p[1] - p0[i][1]) * toward[i][1] + (p[2] - p0[i][2]) * toward[i][2]; p0[i] = p }
    if ((was - T0 + 1) % BLK === 0) { acc.push(blk.map(x => x / (6 * BLK))); blk = [0, 0, 0, 0, 0, 0] }
  }
  if (run.tick === T0 && run.pass === 0) for (let i = 0; i < 6; i++) p0[i] = [0, 1, 2].map(k => mom(i, k))
}
const ms = (performance.now() - t0) / (T0 + T)
const mean = (k: number) => acc.reduce((a, b) => a + b[k], 0) / acc.length, se = (k: number) => { const m = mean(k); return Math.sqrt(acc.reduce((a, b) => a + (b[k] - m) ** 2, 0) / (acc.length * Math.max(1, acc.length - 1))) }
const res = { LEVEL, N, R, BA, BB, RA, T0, T, ENDS, msPerTick: Math.round(ms), weighsB: of.weighs[1] / MASS, weighsA: of.weighs[0] / MASS, dark: mean(0), darkSe: se(0), held: mean(1), heldSe: se(1), inN: mean(2), inNSe: se(2), inR: mean(3), inRSe: se(3), pull: mean(4), pullSe: se(4), blocks: acc.length }
console.log(JSON.stringify(res))
if (OUT) writeFileSync(OUT, JSON.stringify({ ...res, acc }))
