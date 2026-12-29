// rays: fact 1's beat as an aggregate - per tick, creations (events) and annihilations (rays lost on edges, half to each end) summed over
// hop balls of radius L round sampled centres; per region series: lag-1 autocorrelation and the spectrum relative to its variance
// (white noise = 1 at every frequency; a beat shows as power at f = 1/2 and a negative lag-1). BODY=b adds a fixed body at 0,0,0 and
// gives the period-2 amplitude and phase of each hop shell's own series, against the vacuum's.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE!, { read } = await import(join(here, 'ray/Program.ts')), { World, AS_WRITTEN } = await import(join(here, 'physics/World.ts'))
const TH = process.env.TH ?? 'G', th = read.theory(readFileSync(join(here, 'physics/theories', `${TH}.ray`), 'utf8'))
const L = +(process.env.L ?? 10), SET = +(process.env.SET ?? 200), T = +(process.env.T ?? 400), seed = +(process.env.SEED ?? 1), BODY = process.env.BODY
const sources = BODY !== undefined ? [{ name: 'A', points: { at: ['0,0,0'] }, bright: BODY }] : []
const w: any = new World({ theory: th, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, sources, events: [], readings: AS_WRITTEN, seed, start: { lit: '.2' } } as any)
const { P, W, across } = w.space; w.run(SET); const np = w.lowered.passes.length
const nb = Array.from({ length: P }, (_, n) => { const s = new Set<number>(); for (let d = 0; d < W; d++) { const x = across[n * W + d]; if (x >= 0) s.add(Math.floor(x / W)) } return [...s] })
const hopFrom = (o: number) => { const h = new Int32Array(P).fill(-1); h[o] = 0; let fr = [o]; while (fr.length) { const nx: number[] = []; for (const n of fr) for (const y of nb[n]) if (h[y] < 0) { h[y] = h[n] + 1; nx.push(y) } fr = nx } return h }
const RAD = [0, 1, 2, 3, 4], centres = Array.from({ length: Math.min(P, 40) }, (_, i) => Math.floor(i * P / 40))
const balls = RAD.map(R => centres.map(c => { const h = hopFrom(c); const l: number[] = []; for (let n = 0; n < P; n++) if (h[n] >= 0 && h[n] <= R) l.push(n); return l }))
const o0 = w.space.index('0,0,0'), h0 = hopFrom(o0), SH = 8
const make = new Float64Array(P), ann = new Float64Array(P), MK = new Float32Array(P * T), AN = new Float32Array(P * T), LT = new Float32Array(P * T)
for (let t = 0; t < T; t++) {
  const A0 = Uint8Array.from(w.of.active as any), made0 = Float64Array.from(w.of.made as any); for (let n = 0; n < P; n++) { let k = 0; for (let d = 0; d < W; d++) k += A0[n * W + d]; LT[n * T + t] = k }
  w.step(); const A1 = w.of.active
  ann.fill(0); for (let r = 0; r < P * W; r++) { const o = across[r]; if (o < r) continue; const lost = (A0[r] + A0[o]) - (A1[r] + A1[o]); if (lost > 0) { ann[Math.floor(r / W)] += lost / 2; ann[Math.floor(o / W)] += lost / 2 } }
  for (let i = 1; i < np; i++) w.step()
  for (let n = 0; n < P; n++) { make[n] = w.of.made[n] - made0[n]; MK[n * T + t] = make[n]; AN[n * T + t] = ann[n] }
}
// W63: (1) period-2 power by region size N (incoherent cells: P2 ∝ N; a phase-locked beat: ∝ N²) and C2(r) = <z_i z_j> by hop distance,
// z the windowed demodulate at f = 1/2 (complex demodulation; at f = 1/2 it is real), windows of WIN ticks, so a drifting beat is not
// averaged away; (2) the autocorrelation at lags 1-8
const WIN = +(process.env.WIN ?? 16), NWIN = Math.floor(T / WIN)
const detr = (X: Float32Array) => { const D = new Float64Array(P * T); for (let n = 0; n < P; n++) { let m = 0; for (let t = 0; t < T; t++) m += X[n * T + t]; m /= T; for (let t = 0; t < T; t++) D[n * T + t] = X[n * T + t] - m } return D }
for (const [name, X] of [['make', MK], ['ann', AN], ['lit', LT]] as const) {
  const D = detr(X)
  console.log(`== ${name}: region (hop ball) N, P2 = |sum (-1)^t dx|^2 / T, P2/N, P2/var, acf lags 1-8`)
  RAD.forEach((R, ri) => { let n_ = 0, p2 = 0, vv = 0; const ac = new Array(9).fill(0); for (let ci = 0; ci < centres.length; ci++) { const ball = balls[ri][ci], x = new Float64Array(T); for (const n of ball) for (let t = 0; t < T; t++) x[t] += D[n * T + t]
      let a = 0, v = 0; for (let t = 0; t < T; t++) { a += x[t] * (t % 2 ? -1 : 1); v += x[t] * x[t] } v /= T; p2 += a * a / T; vv += v; n_ += ball.length
      for (let k = 1; k <= 8; k++) { let c = 0; for (let t = k; t < T; t++) c += x[t] * x[t - k]; ac[k] += v > 0 ? c / (T - k) / v : 0 } }
    const C = centres.length; console.log(`hop<=${R}`.padEnd(8), (n_ / C).toFixed(1).padStart(7), (p2 / C).toExponential(3).padStart(11), (p2 / n_).toExponential(3).padStart(11), (p2 / vv).toFixed(3).padStart(7), ac.slice(1).map(v => (v / C).toFixed(3).padStart(7)).join('')) })
  // complex demodulation at f = 1/2 and f = 1/3 (critic: report the period-3 breathing too); C2(r) = Re<z_i z_j*> by hop distance, only
  // out to half the box's largest hop (past it, a point's images overlap)
  const HM = Math.max(1, Math.floor(Math.max(...hopFrom(0)) / 2)); let Z = new Float64Array(0), NW2 = 0, z22 = 1
  for (const per of [2, 3]) { const WL = per === 2 ? WIN : 18, NW = Math.floor(T / WL), Zr = new Float64Array(P * NW), Zi = new Float64Array(P * NW)
    for (let n = 0; n < P; n++) for (let k = 0; k < NW; k++) { let a = 0, c = 0; for (let t = k * WL; t < (k + 1) * WL; t++) { const x = D[n * T + t]; a += x * Math.cos(2 * Math.PI * t / per); c -= x * Math.sin(2 * Math.PI * t / per) } Zr[n * NW + k] = a; Zi[n * NW + k] = c }
    let z2 = 0; for (let i = 0; i < P * NW; i++) z2 += Zr[i] ** 2 + Zi[i] ** 2; z2 /= P * NW
    const cr = new Array(HM + 1).fill(0), cn = new Array(HM + 1).fill(0); for (const c of centres) { const h = hopFrom(c); for (let n = 0; n < P; n++) { const r = h[n]; if (r < 1 || r > HM) continue; let v = 0; for (let k = 0; k < NW; k++) v += Zr[c * NW + k] * Zr[n * NW + k] + Zi[c * NW + k] * Zi[n * NW + k]; cr[r] += v / NW; cn[r]++ } }
    console.log(`C2(r)/C2(0) at period ${per}, windows of ${WL}, r <= ${HM}:`, cr.slice(1).map((v, i) => `${i + 1}:${(v / Math.max(1, cn[i + 1]) / z2).toFixed(4)}`).join(' '))
    if (per === 2) { Z = Zr; NW2 = NW; z22 = z2 } }
  const NWIN = NW2, z2 = z22
  if (BODY !== undefined) { const SH = 8, sz = new Array(SH).fill(0), sc = new Array(SH).fill(0), cnt = new Array(SH).fill(0); for (let n = 0; n < P; n++) { const s = h0[n]; if (s < 0 || s >= SH) continue; cnt[s]++; for (let k = 0; k < NWIN; k++) { sz[s] += Z[n * NWIN + k] ** 2; sc[s] += Z[n * NWIN + k] * Z[o0 * NWIN + k] } }
    console.log('by shell round the body: <z^2>/vacuum, <z z_body>/<z^2>:', Array.from({ length: SH }, (_, s) => cnt[s] ? `${s}:${(sz[s] / cnt[s] / NWIN / z2).toFixed(3)},${(sc[s] / Math.max(1e-12, sz[s])).toFixed(4)}` : '').join(' ')) }
}
