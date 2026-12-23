/*
 * THE OLD GALAXY FILMS THAT FOLLOWED STARS (Galaxies.ray: orbit_panel, formed_panel, medium_panel), AT THESE RULES.
 *
 * galaxy.simulation: four SPARC galaxies, each laid from its own gas, disc and bulge, its tracers going round at what the
 * rules' law gives where they are (gravity.newton: the baryons' speed, the blue line beside it).
 * galaxy.formed: discs of stars left to themselves, every star pulled by every other on that law and nothing else - launched
 * smooth at Toomre's Q 1.2 - and whatever forms; under each, how much arm there is.
 * galaxy.medium: the same in the rules' own units - c-bar and ticks, G 4.46e-4 a tick with a source's mass (1 - rho) kappa of its rays a tick
 * (derivations/G.md) - a disc of R_d 6 c-bar and the old film's mass.
 */
import type { Ink2D } from './Looks.ts'
import { SPARC } from './catalogues/sparc.ts'
import { C, curveBox, curveKey, lawInUse, onLaw, run, rows, vbar } from './Galaxies.ts'
import { expR, gauss, LAW, rng, type Star } from './Sky.ts'
import { short } from './Waiting.ts'
import { carried, carriedOf, heldField, type Carried } from '../physics/Carry.ts'
import { law as lawOf, type Numbers } from '../physics/Derivation.ts'
import numbers from '../derivations/G.json' with { type: 'json' }

const G_KPC = 4.30091e-6, KMS_PER_KPC_MYR = 1.0227e-3, G_RULES = lawOf(numbers as Numbers)?.G ?? NaN, M_RULES = 24
// a0 in the rules' own units (steps a tick a tick): A H, H the vacuum's growth a tick (Derivation.ts `law`)
const V = (numbers as Numbers).vacuum, A0_RULES = (lawOf(numbers as Numbers)?.a0cHempty ?? 0) * Math.max(0, V.grows ?? 0) / 3 // a0 / c H with H the net growth a tick (a third of the room: room is volume), c a step a tick
const { curves: T, names } = SPARC

/** A disc of stars on the law, stepped (leapfrog) as it is first asked for, its frames kept. */
type Disc = { stars: Star[], mesh: Carried, past: Carried, a0: number, pull?: Float64Array, frames: Float32Array[], arms: number[][], middles: number[][], k: number, steps: number, Rd: number, half: number }
function middleOf(stars: Star[]) { let x = 0, y = 0, vx = 0, vy = 0, m = 0; for (const s of stars) { x += s.x; y += s.y; vx += s.vx; vy += s.vy; m++ } return [x / m, y / m, vx / m, vy / m] }
/** How much arm: |Σ e^{imφ}| over the stars between one and three scale lengths, m = 2, 3, 4 (smooth ≈ 1/√N). */
function armsOf(stars: Star[], mid: number[], Rd: number) {
  const re = [0, 0, 0], im = [0, 0, 0]; let n = 0
  for (const s of stars) { const x = s.x - mid[0], y = s.y - mid[1], R = Math.hypot(x, y); if (R < Rd || R > 3 * Rd) continue; const f = Math.atan2(y, x); n++; for (let m = 2; m <= 4; m++) { re[m - 2] += Math.cos(m * f); im[m - 2] += Math.sin(m * f) } }
  return [0, 0, ...re.map((r, k) => n ? Math.hypot(r, im[k]) / n : 0)]
}
/**
 * An exponential disc of `n` stars, `M` in all, scale `Rd`, launched at Toomre's Q: each star circling at the pull the mesh
 * gives where it is, stirred by σ_R = Q 3.36 G Σ / κ and σ_φ = σ_R κ / 2Ω, its mean circling short by the drift of that stir.
 */
function disc(n: number, M: number, Rd: number, half: number, Q: number, g: number, seed: number, a0 = 0): Star[] {
  const r = rng(seed), stars: Star[] = []
  for (let i = 0; i < n; i++) { let R = 0; do { R = expR(r, Rd) } while (R > .95 * half); const t = 2 * Math.PI * r(); stars.push({ x: R * Math.cos(t), y: R * Math.sin(t), vx: 0, vy: 0, tag: 0, g: 0, m: M / n }) }
  const mesh = carriedOf(half, { G: g, reach: LAW.reach }), p = heldField(stars, mesh, carriedOf(half, { G: g, reach: LAW.reach }), a0, carried(stars, mesh)), bins = 64, sum = new Float64Array(bins), cnt = new Float64Array(bins), at = (R: number) => Math.min(bins - 1, Math.floor(R / half * bins))
  stars.forEach((s, k) => { const R = Math.hypot(s.x, s.y) || 1e-9, ar = -(p[2 * k] * s.x + p[2 * k + 1] * s.y) / R; sum[at(R)] += ar * R; cnt[at(R)]++ })
  const v2 = Array.from(sum, (x, b) => cnt[b] ? Math.max(0, x / cnt[b]) : 0), Rb = (b: number) => (b + .5) / bins * half
  for (let b = 1; b < bins; b++) if (!cnt[b]) v2[b] = v2[b - 1]
  const omega2 = (b: number) => v2[b] / (Rb(b) ** 2), kappa2 = (b: number) => { const b0 = Math.max(0, b - 1), b1 = Math.min(bins - 1, b + 1); return Math.max(0, Rb(b) * (omega2(b1) - omega2(b0)) / (Rb(b1) - Rb(b0)) + 4 * omega2(b)) }
  for (const s of stars) {
    const R = Math.hypot(s.x, s.y) || 1e-9, b = at(R), vc2 = v2[b], kap = Math.sqrt(kappa2(b)), om = Math.sqrt(omega2(b)) || 1e-9, sigma = M / (2 * Math.PI * Rd * Rd) * Math.exp(-R / Rd)
    const sR = Math.min(Q * 3.36 * g * sigma / (kap || 1e-9), .7 * Math.sqrt(vc2)), sP = sR * kap / (2 * om), mean = Math.sqrt(Math.max(0, vc2 + sR * sR * (1 - kap * kap / (4 * om * om) - 2 * R / Rd)))
    const vphi = mean + gauss(r) * sP, vr = gauss(r) * sR, ux = s.x / R, uy = s.y / R
    s.vx = vr * ux - vphi * uy; s.vy = vr * uy + vphi * ux
  }
  return stars
}
function frameOf(d: Disc, f: number) {
  while (d.frames.length <= f) {
    if (d.frames.length) for (let j = 0; j < d.steps; j++) {
      if (!d.pull) d.pull = heldField(d.stars, d.mesh, d.past, d.a0, carried(d.stars, d.mesh))
      const p = d.pull, k = d.k; d.stars.forEach((s, i) => { s.vx += p[2 * i] * k / 2; s.vy += p[2 * i + 1] * k / 2; s.x += s.vx * k; s.y += s.vy * k })
      // the mesh goes with the disc: its middle is the stars' middle
      const mid = middleOf(d.stars), q = d.pull = heldField(d.stars, d.mesh, d.past, d.a0, carried(d.stars, d.mesh, -1, mid[0], mid[1]), mid[0], mid[1]); d.stars.forEach((s, i) => { s.vx += q[2 * i] * k / 2; s.vy += q[2 * i + 1] * k / 2 })
    }
    const xy = new Float32Array(d.stars.length * 2); d.stars.forEach((s, i) => { xy[2 * i] = s.x; xy[2 * i + 1] = s.y }); d.frames.push(xy)
    const mid = middleOf(d.stars); d.middles.push(mid); d.arms.push(armsOf(d.stars, mid, d.Rd))
  }
  return d.frames[f]
}
/** Star counts on a grid about the disc's middle, drawn as the old films drew them: log of the count against the frame's densest cell. */
function density(s: Ink2D, xy: Float32Array, mid: number[], half: number, G: number, ox: number, oy: number, side: number) {
  const D = new Float32Array(G * G), cs = 2 * half / G
  for (let k = 0; k < xy.length / 2; k++) { const gx = Math.floor((xy[2 * k] - mid[0] + half) / cs), gy = Math.floor((xy[2 * k + 1] - mid[1] + half) / cs); if (gx >= 0 && gy >= 0 && gx < G && gy < G) D[gy * G + gx]++ }
  let top = 0; for (const v of D) top = Math.max(top, v); const cell = side / G
  for (let cy = 0; cy < G; cy++) for (let cx = 0; cx < G; cx++) { const v = D[cy * G + cx]; if (!v) continue; const t = Math.min(1, Math.log(1 + v) / Math.log(1 + top)); s.fillStyle = `rgb(${Math.round(40 + 215 * t * t)},${Math.round(60 + 190 * t)},${Math.round(110 + 145 * Math.min(1, 1.6 * t))})`; s.fillRect(ox + cx * cell, oy + (G - 1 - cy) * cell, cell + .5, cell + .5) }
  s.strokeStyle = C.GRID; s.lineWidth = 1; s.strokeRect(ox, oy, side, side)
}
function armsChart(s: Ink2D, arms: number[][], f: number, length: number, sx0: number, sx1: number, sy0: number, sy1: number, smooth: string) {
  const topA = .6, inks = ['#4aa8eb', '#f2e05a', '#eb964a'], FR = Math.max(length, f + 1)
  s.strokeStyle = C.GRID; s.lineWidth = 1; s.strokeRect(sx0, sy0, sx1 - sx0, sy1 - sy0)
  for (let k = 0; k < 3; k++) { s.strokeStyle = inks[k]; s.lineWidth = 1.5; s.beginPath(); for (let j = 0; j <= f; j++) { const px = sx0 + (sx1 - sx0) * j / (FR - 1), py = sy1 - (sy1 - sy0) * Math.min(arms[j][k + 2] / topA, 1); j ? s.lineTo(px, py) : s.moveTo(px, py) } s.stroke() }
  s.lineWidth = 1; s.font = '10px ui-monospace, monospace'; s.textAlign = 'left'; const now = arms[f]
  s.fillStyle = inks[0]; s.fillText(`m=2 ${now[2].toFixed(3)}`, sx0, sy0 - 4); s.fillStyle = inks[1]; s.fillText(`m=3 ${now[3].toFixed(3)}`, sx0 + 90, sy0 - 4); s.fillStyle = inks[2]; s.fillText(`m=4 ${now[4].toFixed(3)}`, sx0 + 176, sy0 - 4)
  s.fillStyle = C.FAINT; s.fillText(`arm strength, 1-3 R_d, 0 to 0.6 (smooth ${smooth})`, sx0, sy1 + 14); s.font = '11px ui-monospace, monospace'
}
const head = (s: Ink2D, W: number, H: number, title: string, line: string) => {
  s.globalAlpha = 1; s.fillStyle = C.BACK; s.fillRect(0, 0, W, H); s.textAlign = 'left'
  s.font = '13px ui-monospace, monospace'; s.fillStyle = C.SEEN; s.fillText(title, 22, 26); s.font = '11px ui-monospace, monospace'; s.fillStyle = C.FAINT; s.fillText(line, 22, 44)
}

/* galaxy.formed: a bright disc and a dwarf, as the old film had them */
export const FORMED = { names: ['a bright disc', 'a dwarf'], mass: [5.0118723362727e10, 1.9952623149688e9], scale: [3, 2], span: [18, 12], stars: 16384, Q: 1.2, frames: 120, gyr: 2.9333766650423683 }
/** The discs a film follows, laid and set going: what the worker does (discs.worker.ts), and the page where there is none. */
export function makeDiscs(kind: 'formed' | 'medium'): Disc[] {
  const formed: Disc[] = []
  if (kind === 'medium') { const steps = 5, stars = disc(MEDIUM.stars, MEDIUM.mass * M_RULES, MEDIUM.scale, MEDIUM.span, 1.2, G_RULES, 5, A0_RULES); return [{ stars, a0: A0_RULES, mesh: carriedOf(MEDIUM.span, { G: G_RULES, reach: LAW.reach }), past: carriedOf(MEDIUM.span, { G: G_RULES, reach: LAW.reach }), frames: [], arms: [], middles: [], k: MEDIUM.tpf / steps, steps, Rd: MEDIUM.scale, half: MEDIUM.span }] }
  const FR = FORMED.frames, dt = 3, myr = FORMED.gyr * 1000 / (FR - 1)
  FORMED.names.forEach((_, g) => { const stars = disc(FORMED.stars, FORMED.mass[g], FORMED.scale[g], FORMED.span[g], FORMED.Q, G_KPC, 11 + g, LAW.a0); formed.push({ stars, a0: LAW.a0 ?? 0, mesh: carriedOf(FORMED.span[g], LAW), past: carriedOf(FORMED.span[g], LAW), frames: [], arms: [], middles: [], k: myr / Math.ceil(myr / dt) * KMS_PER_KPC_MYR, steps: Math.ceil(myr / dt), Rd: FORMED.scale[g], half: FORMED.span[g] }) })
  return formed
}
/** Frame f of each disc, as the film shows it: where its stars are, its middle, how much arm, and the speed it was launched at. */
export type Shown = { frames: Float32Array[], middles: number[][], arms: number[][], speed: number }
export function shownFrame(d: Disc, f: number) { frameOf(d, f); return { xy: d.frames[f], mid: d.middles[f], arms: d.arms[f] } }
export function launchSpeed(d: Disc) { let v = 0, n = 0; d.stars.forEach(st => { const R = Math.hypot(st.x, st.y); if (Math.abs(R - d.Rd) < .5) { v += (st.x * st.vy - st.y * st.vx) / R; n++ } }); return n ? v / n : 0 }
type Making = { discs: Shown[], made?: Disc[], worker?: Worker, asked: number, laid: boolean }
const shown = new Map<string, Making>()
let again = () => { }
export const whenDiscsMade = (f: () => void) => { again = f }
/** The discs up to frame f: on a page made by a worker of their own, so the page never waits on them; elsewhere, here and now. */
function discsOf(kind: 'formed' | 'medium', f: number) {
  let it = shown.get(kind)
  if (!it) {
    const n = kind === 'formed' ? FORMED.names.length : 1, x: Making = { discs: Array.from({ length: n }, () => ({ frames: [], middles: [], arms: [], speed: 0 })), asked: -1, laid: false }; it = x; shown.set(kind, x)
    if (typeof window !== 'undefined' && typeof Worker !== 'undefined') {
      const w = new Worker(new URL('./discs.worker.ts', import.meta.url), { type: 'module' }); x.worker = w
      w.onmessage = (e: MessageEvent<{ g: number, xy?: Float32Array, mid?: number[], arms?: number[], speed?: number }>) => { const d = x.discs[e.data.g]; if (e.data.speed !== undefined) { d.speed = e.data.speed; x.laid = true } if (e.data.xy) { d.frames.push(e.data.xy); d.middles.push(e.data.mid!); d.arms.push(e.data.arms!) } again() }
      w.postMessage({ kind })
    } else { x.made = makeDiscs(kind); x.made.forEach((d, g) => { x.discs[g].speed = launchSpeed(d) }); x.laid = true }
  }
  if (it.worker) { if (f > it.asked) { it.asked = f + 6; it.worker.postMessage({ upTo: it.asked }) } }
  else it.made!.forEach((d, g) => { const o = it!.discs[g]; while (o.frames.length <= f) { const k = o.frames.length, x = shownFrame(d, k); o.frames.push(x.xy); o.middles.push(x.mid); o.arms.push(x.arms) } })
  const ready = Math.min(...it.discs.map(d => d.frames.length)) - 1
  short.now = ready < f
  return { discs: it.discs, f: Math.min(f, ready), ready: ready >= 0 }
}
const waiting = (s: Ink2D, W: number, H: number) => { s.fillStyle = C.FAINT; s.font = '18px ui-sans-serif, system-ui, sans-serif'; s.textAlign = 'center'; s.fillText('laying the stars…', W / 2, H / 2); s.textAlign = 'left'; s.font = '11px ui-monospace, monospace' }
export function formedPanel(s: Ink2D, W: number, H: number, frame: number) {
  const FR = FORMED.frames, got = discsOf('formed', frame), f = got.f
  if (!got.ready) return waiting(s, W, H)
  head(s, W, H, 'GALAXIES LEFT TO THEMSELVES', `${FORMED.stars} stars each, every one pulled by every other on the rules' law (gravity.newton), no halo; launched smooth at Q ${FORMED.Q.toFixed(1)} — t = ${(FORMED.gyr * f / (FR - 1)).toFixed(2)} Gyr`)
  const side = Math.min((W - 66) / 2, H - 110)
  got.discs.forEach((d, g) => {
    const xy = d.frames[f], mid = d.middles[f], ox = 22 + g * (side + 22), oy = 60, half = FORMED.span[g]
    density(s, xy, mid, half, 128, ox, oy, side)
    s.fillStyle = C.SEEN; s.fillText(`${FORMED.names[g]}: ${FORMED.mass[g].toExponential(1)} suns, R_d ${FORMED.scale[g].toFixed(1)} kpc`, ox, oy + side + 18)
    s.fillStyle = C.FAINT; s.fillText(`${(2 * half).toFixed(0)} kpc across; followed - moved ${Math.hypot(mid[0], mid[1]).toFixed(1)} kpc, going ${Math.hypot(mid[2], mid[3]).toFixed(1)} km/s`, ox, oy + side + 34)
    armsChart(s, d.arms, f, FR, ox, ox + side, oy + side + 58, oy + side + 148, '≈ 0.01')
  })
}

/* galaxy.medium: one disc in the rules' own units, R_d 6 c-bar in a box 76 across, the old film's mass and clock */
export const MEDIUM = { stars: 100000, mass: .32670776788007616, scale: 6, span: 38, frames: 100, tpf: 100, first: 87 }
export function mediumPanel(s: Ink2D, W: number, H: number, frame: number) {
  const FR = MEDIUM.frames, got = discsOf('medium', frame), f = got.f
  if (!got.ready) return waiting(s, W, H)
  const d = got.discs[0], xy = d.frames[f], mid = d.middles[f]
  head(s, W, H, 'A GALAXY IN THE MEDIUM, EVERY STAR ITS OWN', `${MEDIUM.stars} stars, each its own body on the rules' law - G ${G_RULES.toExponential(2)} a tick, a source's mass its rays a tick (derivations/G.md) - tick ${MEDIUM.first + f * MEDIUM.tpf}`)
  const side = Math.min(W - 44, H - 230), ox = (W - side) / 2, oy = 60
  density(s, xy, mid, MEDIUM.span, 128, ox, oy, side)
  // the circling speed at R_d the disc launched with
  s.fillStyle = C.SEEN; s.fillText(`R_d ${MEDIUM.scale.toFixed(1)} c-bar, ${2 * MEDIUM.span} c-bar across; circling at R_d ${d.speed.toFixed(4)} c-bar a tick`, ox, oy + side + 18)
  armsChart(s, d.arms, f, FR, ox, ox + side, oy + side + 46, oy + side + 136, '= 1/sqrt of the stars')
}

/* galaxy.simulation: the four galaxies the old film followed, 4096 tracers each, over the old film's spans */
export const ORBITS = { names: ['KK98-251', 'NGC0247', 'UGC08699', 'UGC02487'], reach: [4.069000148773194, 18.901999950408936, 33.41000099182129, 104.49399642944336], span: [168.4764607599846, 220.70504295208795, 471.43078521854056, 729.6887662411345], stars: 4096, frames: 120 }
const tracers = new Map<number, { R: number, v: number, t0: number }[]>(); onLaw.push(() => tracers.clear())
function tracersOf(g: number, reach: number) {
  const had = tracers.get(g); if (had) return had
  // laid where the baryons' mass is: M(<R) = R v_bar² / G along the rows, kept rising, and each tracer at a radius drawn from it
  const rs = rows(g).filter(i => T.R[i] > 0 && T.Vobs[i] > 0), v0 = run(g).v0, R = rs.map(i => T.R[i]), M: number[] = []
  rs.forEach((i, k) => M.push(Math.max(M[k - 1] ?? 0, R[k] * vbar(i) ** 2 / G_KPC)))
  const vAt = (x: number) => { if (x <= R[0]) return v0[0] * x / R[0]; for (let k = 1; k < R.length; k++) if (x <= R[k]) return v0[k - 1] + (v0[k] - v0[k - 1]) * (x - R[k - 1]) / (R[k] - R[k - 1]); const gN = G_KPC * M[M.length - 1] / (x * x), l = lawInUse(); return l.G > 0 ? Math.sqrt(gN * (.5 + Math.sqrt(.25 + (l.a0 ?? 0) / gN)) * x) : 0 }
  const r = rng(31 + g), out: { R: number, v: number, t0: number }[] = [], top = M[M.length - 1]
  for (let q = 0; q < ORBITS.stars; q++) { const want = r() * top; let k = M.findIndex(m => m >= want); if (k < 0) k = M.length - 1; const lo = k ? M[k - 1] : 0, r0 = k ? R[k - 1] : 0, x = Math.min(reach * 1.3, r0 + (R[k] - r0) * (M[k] > lo ? (want - lo) / (M[k] - lo) : r())); out.push({ R: x, v: vAt(x), t0: 2 * Math.PI * r() }) }
  tracers.set(g, out); return out
}
export function orbitsPanel(s: Ink2D, W: number, H: number, frame: number) {
  head(s, W, H, 'GALAXIES, RUN', 'laid from the gas, disc and bulge SPARC measured; every tracer pulled at what the rules\' law gives where it is (the baryons\' Newton, held: g² = g_N g + g_N a₀, a₀ from the rules)')
  const film = ORBITS.names.map(n => names.indexOf(n)), FR = ORBITS.frames, f = frame, rowsN = Math.ceil(film.length / 2), h = (H - 96) / rowsN, w = (W - 44) / 2
  film.forEach((g, k) => {
    const col = k % 2, row = Math.floor(k / 2), ox = 22 + col * w, oy = 58 + row * h, side = Math.min(h - 20, w * .48), cx = ox + side / 2 + 4, cy = oy + side / 2 + 6, reach = ORBITS.reach[k], scale = side / 2 / reach
    s.strokeStyle = C.GRID; s.lineWidth = 1; s.strokeRect(cx - side / 2, cy - side / 2, side, side)
    const t = ORBITS.span[k] * f / (FR - 1)
    if (g >= 0) for (const q of tracersOf(g, reach)) {
      const a = q.t0 + q.v / q.R * KMS_PER_KPC_MYR * t, x = q.R * Math.cos(a), y = q.R * Math.sin(a), rr = q.R / reach; if (rr >= 1.4) continue
      const warm = Math.min(1, rr); s.fillStyle = `rgba(${Math.round(120 + 120 * (1 - warm))},${Math.round(170 + 50 * (1 - warm))},245,0.55)`
      const px = cx + x * scale, py = cy - y * scale; if (px > cx - side / 2 && px < cx + side / 2 && py > cy - side / 2 && py < cy + side / 2) s.fillRect(px - .6, py - .6, 1.2, 1.2)
    }
    s.fillStyle = C.FAINT; s.font = '10px ui-monospace, monospace'; s.textAlign = 'left'
    s.fillText(`${(2 * reach).toFixed(0)} kpc across`, cx - side / 2 + 4, cy + side / 2 - 6); s.fillText(`the run's own annuli, +${t.toFixed(0)} Myr`, cx - side / 2 + 4, cy - side / 2 + 12)
    if (g >= 0) curveBox(s, g, cx + side / 2 + 40, oy + 12, ox + w - 12, oy + side)
  })
  curveKey(s, H - 16)
}
