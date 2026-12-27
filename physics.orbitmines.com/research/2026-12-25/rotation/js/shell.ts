// The dark vacuum round a source, shell by shell, on the rays or the field (LEVEL), G as is, no hand hold (keeps 'nothing').
// Per shell (integer distance from the source's middle), a tick: dark (share of points with no lit ray), lit (share of lit rays),
// made (rays lit by /2 a point), inR (their radial part, toward the source +: the vacuum expanding inward), from-dark (the part of
// made lit by a point that was wholly dark). Means over ticks T0..T0+T, block errors (BLK ticks).
import { readFileSync, writeFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/rot-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const LEVEL = process.env.LEVEL ?? 'rays', N = +(process.env.N ?? 28), BA = process.env.BA ?? '1', RA = +(process.env.RA ?? 2)
const T0 = +(process.env.T0 ?? 60), T = +(process.env.T ?? 400), BLK = +(process.env.BLK ?? 20), OUT = process.env.OUT, RMAX = +(process.env.RMAX ?? 9), SEED = +(process.env.SEED ?? 1)
const ball: string[] = []; for (let x = -RA; x <= RA; x++) for (let y = -RA; y <= RA; y++) for (let z = -RA; z <= RA; z++) if (x * x + y * y + z * z <= RA * RA + 1e-9) ball.push(`${x},${y},${z}`)
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['vacuum', 'vacuum', 'vacuum'] }, events: [], readings: { ...AS_WRITTEN, keeps: 'nothing' }, seed: SEED, start: { lit: '.197869' }, sources: [{ name: 'A', points: { at: ball }, bright: BA }] } as any)
const f: any = LEVEL === 'field' ? new Field(w, true) : null, run: any = f ?? w
const { W, P, offset, at, across } = w.space, of = w.of
const fs: Float32Array[] = f ? Object.keys(f.of).filter(k => /^f\d+$/.test(k)).map(k => f.of[k]) : []
const CR = w.rules.findIndex((r: any) => /Creation/.test(r.name ?? ''))
const mid = w.space.index('0,0,0'), c = [at[mid * 3], at[mid * 3 + 1], at[mid * 3 + 2]], step = w.space.step
const shell = new Int32Array(P).fill(-1), inw = new Float64Array(P * W), cnt = new Float64Array(RMAX + 1)
for (let n = 0; n < P; n++) { if (of.source[n] >= 0) continue; const d = [0, 1, 2].map(i => (at[n * 3 + i] - c[i]) / step), r = Math.hypot(...d), k = Math.round(r); if (k < 1 || k > RMAX) continue; shell[n] = k; cnt[k]++
  for (let e = 0; e < W; e++) { const u = [offset[e * 3], offset[e * 3 + 1], offset[e * 3 + 2]]; inw[n * W + e] = -(u[0] * d[0] + u[1] * d[1] + u[2] * d[2]) / (Math.hypot(...u) * r) } }
const lit = new Float64Array(P * W), was = new Float64Array(P * W), none = new Float64Array(P)
const read_ = () => { if (f) { lit.fill(0); for (const x of fs) for (let r = 0; r < P * W; r++) lit[r] += x[r] } else for (let r = 0; r < P * W; r++) lit[r] = of.active[r] }
// PROTOTYPE VT (rotation §13): after /t, lit ways leading onto a wholly dark point are traded (as /t: two lit for two dark, same sum) onto ways that do not
const TR = w.rules.findIndex((r: any) => /Refraction/.test(r.name ?? '')), VT = (process.env.VT ?? '') === '1', quads: number[][] = []
if (VT) { const { tradesOf } = await import(W0 + '/physics/World.ts'); quads.push(...tradesOf(w.space)) }
const fwd = (n: number, d: number) => { const o = across[n * W + d]; return o >= 0 ? Math.floor(o / W) : -1 }
function avoid() {
  const act = of.active, Dk = new Uint8Array(P); for (let n = 0; n < P; n++) { let l = 0; for (let d = 0; d < W; d++) l += act[n * W + d]; Dk[n] = l ? 0 : 1 }
  const bad = (n: number, d: number) => { const q = fwd(n, d); return q >= 0 && Dk[q] === 1 }
  for (let n = 0; n < P; n++) { if (of.source[n] >= 0) continue
    for (let d = 0; d < W; d++) { if (!act[n * W + d] || !bad(n, d)) continue
      for (const [a, b, e, f] of quads) { let done = false
        for (const [l1, l2, k1, k2] of [[a, b, e, f], [e, f, a, b]]) { if ((l1 !== d && l2 !== d) || !act[n * W + l1] || !act[n * W + l2] || act[n * W + k1] || act[n * W + k2] || bad(n, k1) || bad(n, k2)) continue
          act[n * W + l1] = 0; act[n * W + l2] = 0; act[n * W + k1] = 1; act[n * W + k2] = 1; done = true; break }
        if (done) break } } } }
const K = 6, blk = new Float64Array((RMAX + 1) * K), acc: number[][] = []
while (run.tick < T0 + T) {
  const on = run.tick >= T0
  if (run.pass === CR && on) {
    read_(); was.set(lit)
    for (let n = 0; n < P; n++) { let z = 1; for (let e = 0; e < W; e++) z *= Math.max(0, 1 - lit[n * W + e]); none[n] = z; const k = shell[n]; if (k < 0) continue; let l = 0, h = 0; for (let e = 0; e < W; e++) { l += lit[n * W + e]; h += lit[n * W + e] * inw[n * W + e] } blk[k * K] += z; blk[k * K + 1] += l / W; blk[k * K + 5] += h }
    run.step(); read_()
    for (let n = 0; n < P; n++) { const k = shell[n]; if (k < 0) continue; for (let e = 0; e < W; e++) { const r = n * W + e, got = Math.max(0, lit[r] - was[r]); if (!got) continue
      // the point behind this ray along its line lit it: the way into n along e comes from n - offset(e)
      const o = across[n * W + (W - 1 - e)], m = o >= 0 ? Math.floor(o / W) : -1
      blk[k * K + 2] += got; blk[k * K + 3] += got * inw[r]; if (m >= 0) blk[k * K + 4] += got * none[m] } }
    continue
  }
  const t = run.tick, p_ = run.pass; run.step(); if (VT && !f && p_ === TR) avoid()
  if (run.tick !== t && on && (t - T0 + 1) % BLK === 0) { const row: number[] = []; for (let k = 0; k <= RMAX; k++) for (let j = 0; j < K; j++) row.push(cnt[k] ? blk[k * K + j] / (cnt[k] * BLK) : 0); acc.push(row); blk.fill(0) }
}
const names = ['dark', 'lit', 'made', 'inR', 'fromDark', 'headR'], out: any = { LEVEL, N, BA, RA, T0, T, SEED, shells: {} }
for (let k = 1; k <= RMAX; k++) { const s: any = { points: cnt[k] }; names.forEach((nm, j) => { const v = acc.map(a => a[k * K + j]), m = v.reduce((a, b) => a + b, 0) / v.length; s[nm] = m; s[nm + 'Se'] = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length * Math.max(1, v.length - 1))); s[nm + 'Trend'] = v.length > 3 ? (v.slice(-2).reduce((a, b) => a + b) - v.slice(0, 2).reduce((a, b) => a + b)) / 2 : 0 }); out.shells[k] = s }
console.log(JSON.stringify(out))
if (OUT) writeFileSync(OUT, JSON.stringify({ ...out, acc }))
