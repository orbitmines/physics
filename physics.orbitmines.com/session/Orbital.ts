// An orbital drawn as the old renders drew them (scratch/rays-draw.ts, visuals/vacuum/rays45): the vacuum's polarity round the
// nucleus, averaged round the z axis through it onto (r, cos θ), each cell spread by a smooth kernel half a cell wide, and drawn as
// r² times it - how much there is in a shell at r, which needs no hole cut at the middle - on a disc out to where 97% of it lies. Left: r² × |polarity| in the old ramp.
// Right: polarity, each radius against its own size, + warm and − cool (for m ≠ 0 turned by the sign of cos mφ, so the lobes keep their signs round the axis).
// The picture is taken at the same point of the nucleus's period every `every` ticks (a strobe: radius is how long ago a ray was
// sent) and held between. Nothing here is a formula of hydrogen: every value is the field's, as the rules left it.
import type { Space } from '../physics/Space.ts'
import type { Moment } from './Runner.ts'
import type { SourceSetup } from '../physics/World.ts'
import { volumePicture } from './Orbital3D.ts'
import { ring, hand, tone } from './Sendings.ts'

export type OrbitalLook = { kind: 'orbital', /** one panel alone: the cloud counted, ψ signed, or (with 'waves') only what comes and goes */ panel?: 'counted' | 'signed' | 'form', /** the rules' own fall-off round a nucleus sending every tick, measured (gen/orbitals.ts): out to `reach`, evenly */ fall?: number[], reach?: number, /** the nucleus's period: a picture every so many ticks */ every: number, /** a film of it starts at this tick (the first that has a picture) */ from?: number, /** the winding round the axis */ m?: number, /** 'ring': about the axis onto (r, cos θ); 'volume': the object in 3D, cut open, and two slices (Orbital3D.ts) */ view?: 'cloud' | 'ring' | 'volume' | 'sending' | 'standing' | 'live3d' | 'clock' | 'waves', /** drawn against the rules' own fall-off e^(-r/range)/r round a nucleus sending every tick */ range?: number, /** what the nucleus sends over its period, by phase, and as two tones by lag ('clock': drawn beside the cloud) */ sending?: { P: number, S: number[], T: number[] } }
type Held = { key: string, tick: number, image?: HTMLCanvasElement, sum?: Float64Array, count?: number, /** 'clock' and 'waves': the cloud at the last strobe */ cloud?: Float64Array, /** 'waves': ψ over the last period */ past?: Float64Array[] }
const HELD = new WeakMap<object, Held>()
const RAMP = [[8, 9, 13], [22, 32, 62], [40, 78, 118], [127, 184, 212], [224, 168, 120], [255, 240, 220]]
const ramp = (t: number) => { const x = Math.min(.999, Math.max(0, t)) * (RAMP.length - 1), i = Math.floor(x), q = x - i; return RAMP[i].map((v, k) => v + (RAMP[i + 1][k] - v) * q) }
const PX = 720, NR = 160, NU = 160

function picture(look: OrbitalLook, space: Space, m: Moment): HTMLCanvasElement | null {
  const { P, at, step } = space, polar = m.polar; if (!polar) return null
  // the nucleus: its points' middle and how far they reach
  let cx = 0, cy = 0, cz = 0, k = 0; for (let n = 0; n < P; n++) if (m.source[n] >= 0) { cx += at[n * 3]; cy += at[n * 3 + 1]; cz += at[n * 3 + 2]; k++ }
  if (!k) { cx = cy = cz = 0 } else { cx /= k; cy /= k; cz /= k }
  let nuc = 0, far = 0; const r = new Float32Array(P), mu = new Float32Array(P), sgn = new Float32Array(P)
  for (let n = 0; n < P; n++) { const x = at[n * 3] - cx, y = at[n * 3 + 1] - cy, z = at[n * 3 + 2] - cz, d = Math.hypot(x, y, z); r[n] = d; mu[n] = d ? z / d : 0; sgn[n] = look.m ? Math.sign(Math.cos(look.m * Math.atan2(y, x))) || 1 : 1
    if (m.source[n] >= 0) nuc = Math.max(nuc, d); far = Math.max(far, Math.abs(x)) }
  nuc += step; const edge = Math.max(nuc * 2, far - step)
  // against the rules' own fall-off, and the nucleus's own points left out
  const pv = new Float32Array(P); for (let n = 0; n < P; n++) pv[n] = m.source[n] >= 0 ? 0 : look.range ? polar[n] * r[n] * Math.exp(r[n] / look.range) : polar[n]
  // the disc reaches as far as 97% of the cloud
  const prof = new Float64Array(200); for (let n = 0; n < P; n++) if (r[n] > nuc && r[n] < edge) prof[Math.min(199, Math.floor(r[n] / edge * 200))] += Math.abs(pv[n]) * (look.range ? r[n] * r[n] : 1)
  const tot = prof.reduce((a, b) => a + b, 0); if (!(tot > 0)) return null; let acc = 0, R = edge; for (let i = 0; i < 200; i++) { acc += prof[i]; if (acc >= .97 * tot) { R = Math.min(edge, Math.max(nuc * 2.5, (i + 1) / 200 * edge * 1.1)); break } }
  const sig = step * .6, A = new Float64Array(NR * NU), S = new Float64Array(NR * NU), w = new Float64Array(NR * NU)
  for (let n = 0; n < P; n++) { const rn = r[n], un = mu[n]; if (rn > R + 2 * sig || m.source[n] >= 0) continue
    const sn = Math.sqrt(Math.max(0, 1 - un * un)), ir0 = Math.max(0, Math.floor((rn - 2 * sig) / R * NR)), ir1 = Math.min(NR - 1, Math.ceil((rn + 2 * sig) / R * NR)), dmu = 2 * sig / Math.max(rn, step)
    const iu0 = Math.max(0, Math.floor((un - dmu + 1) / 2 * NU)), iu1 = Math.min(NU - 1, Math.ceil((un + dmu + 1) / 2 * NU))
    for (let a = ir0; a <= ir1; a++) { const rr = (a + .5) / NR * R
      for (let b = iu0; b <= iu1; b++) { const mm = (b + .5) / NU * 2 - 1, d2 = (rr - rn) ** 2 + (rr * (mm - un)) ** 2 + (rr * (Math.sqrt(Math.max(0, 1 - mm * mm)) - sn)) ** 2, g = Math.exp(-d2 / (2 * sig * sig))
        A[a * NU + b] += g * Math.abs(pv[n]); S[a * NU + b] += g * pv[n] * sgn[n]; w[a * NU + b] += g } } }
  for (let i = 0; i < w.length; i++) if (w[i] > 1e-6) { A[i] /= w[i]; S[i] /= w[i] }
  // the signed side: each radius against its own size, as the old signed renders were (rays-run.ts), so a sign that turns over
  // far out, where little is left, still shows where it turns
  for (let a = 0; a < NR; a++) { let most = 0; for (let b = 0; b < NU; b++) most = Math.max(most, Math.abs(S[a * NU + b])); if (most > 0) for (let b = 0; b < NU; b++) S[a * NU + b] /= most }
  const lerp = (b: Float64Array, rr: number, uu: number) => { const fr = Math.max(0, Math.min(NR - 1.001, rr / R * NR - .5)), fu = Math.max(0, Math.min(NU - 1.001, (uu + 1) / 2 * NU - .5)), i = Math.floor(fr), j = Math.floor(fu), p = fr - i, q = fu - j
    return b[i * NU + j] * (1 - p) * (1 - q) + b[(i + 1) * NU + j] * p * (1 - q) + b[i * NU + j + 1] * (1 - p) * q + b[(i + 1) * NU + j + 1] * p * q }
  const canvas = document.createElement('canvas'); canvas.width = 2 * PX; canvas.height = PX
  const ctx = canvas.getContext('2d')!, img = ctx.createImageData(2 * PX, PX), mid = PX / 2, va = new Float64Array(PX * PX), vs = new Float64Array(PX * PX), inside = new Uint8Array(PX * PX); let ha = 0, hs = 0
  for (let j = 0; j < PX; j++) for (let i = 0; i < PX; i++) { const x = (i - mid) / mid * R, z = (mid - j) / mid * R, rr = Math.hypot(x, z); if (rr >= R || rr < R * .015) continue
    const k2 = j * PX + i; inside[k2] = 1; va[k2] = lerp(A, rr, z / rr) * rr * rr; vs[k2] = lerp(S, rr, z / rr); ha = Math.max(ha, va[k2]); hs = Math.max(hs, Math.abs(vs[k2])) }
  for (let j = 0; j < PX; j++) for (let i = 0; i < PX; i++) { const k2 = j * PX + i
    const a = inside[k2] ? ramp(Math.pow(Math.max(0, va[k2]) / (ha || 1), .45)) : RAMP[0]
    const q = Math.max(-1, Math.min(1, vs[k2] / (hs || 1))), p = Math.pow(Math.abs(q), .5), b = !inside[k2] ? RAMP[0] : q >= 0 ? [20 + 235 * p, 20 + 130 * p, 20 + 60 * p] : [20 + 60 * p, 20 + 140 * p, 20 + 235 * p]
    for (const [o, c] of [[(j * 2 * PX + i) * 4, a], [(j * 2 * PX + PX + i) * 4, b]] as const) { img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255 } }
  ctx.putImageData(img, 0, 0); return canvas
}

// The cloud, as the old atom.cloud drew it: where the field's ψ (polarity against the rules' own fall-off) is, on the plane through
// the nucleus that holds the axis (y = 0), as ψ² - each point spread by a kernel under a step wide - brightness its fourth root,
// because the outer lobes are decades under the inner ones, and grained as a count of where it turns up would be.
const G = 360
/** The field against the rules' own fall-off: measured if there is one (past where it was measured, on as e^(-r/FAR)/r, the far
 * fall-off measured round a nucleus out to r = 45), else e^(-r/range)/r. */
const FAR = 5.5
const against = (look: OrbitalLook, r: number, v: number) => { if (look.fall?.length && look.reach) { if (r > look.reach) { const e = look.fall[look.fall.length - 1] * look.reach / r * Math.exp(-(r - look.reach) / FAR); return Math.abs(e) > 1e-12 ? v / e : 0 } const f = Math.min(look.fall.length - 1.001, Math.max(0, r / look.reach * look.fall.length - .5)), i = Math.floor(f), e = look.fall[i] * (1 - f + i) + look.fall[i + 1] * (f - i); return Math.abs(e) > 1e-9 ? v / e : 0 } return look.range ? v * r * Math.exp(r / look.range) : v }
/** ψ on the plane through the nucleus that holds the axis (y = 0): each point spread by a kernel under a step wide. */
function planeOf(look: OrbitalLook, space: Space, m: Moment): Float64Array | null {
  const { P, at, step } = space, polar = m.polar; if (!polar) return null
  let cx = 0, cy = 0, cz = 0, k = 0; for (let n = 0; n < P; n++) if (m.source[n] >= 0) { cx += at[n * 3]; cy += at[n * 3 + 1]; cz += at[n * 3 + 2]; k++ }
  if (k) { cx /= k; cy /= k; cz /= k }
  let R = 0; for (let n = 0; n < P; n++) R = Math.max(R, Math.abs(at[n * 3] - cx)); if (!(R > 0)) return null
  const acc = new Float64Array(G * G), wt = new Float64Array(G * G), sig = step * .7, cell = 2 * R / G, reach = Math.ceil(3 * sig / cell)
  for (let n = 0; n < P; n++) { const y = at[n * 3 + 1] - cy; if (Math.abs(y) > 1.5 * step || m.source[n] >= 0) continue
    const x = at[n * 3] - cx, z = at[n * 3 + 2] - cz, r = Math.hypot(x, y, z), psi = against(look, r, polar[n])
    const i0 = Math.floor((x + R) / cell), j0 = Math.floor((R - z) / cell)
    for (let j = Math.max(0, j0 - reach); j <= Math.min(G - 1, j0 + reach); j++) for (let i = Math.max(0, i0 - reach); i <= Math.min(G - 1, i0 + reach); i++) {
      const gx = (i + .5) * cell - R, gz = R - (j + .5) * cell, g = Math.exp(-((gx - x) ** 2 + (gz - z) ** 2 + y * y) / (2 * sig * sig)); acc[j * G + i] += g * psi; wt[j * G + i] += g } }
  for (let i = 0; i < G * G; i++) acc[i] = wt[i] > 1e-6 ? acc[i] / wt[i] : 0
  return acc
}
const most2 = (psi: Float64Array) => { let most = 0; for (let i = 0; i < psi.length; i++) most = Math.max(most, psi[i] * psi[i]); return most }
type Panel = (psi: Float64Array, most: number, v: number) => number[]
// ψ², counted: brightness its fourth root, grained as a count of where it turns up would be
const counted = (): Panel => { let seed = 12345; const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff }
  const poisson = (l: number) => { const L = Math.exp(-l); let p = 1, n = 0; do { n++; p *= rand() } while (p > L); return n - 1 }
  return (_, most, v) => ramp(.95 * poisson(Math.pow(Math.max(0, v * v) / most, .25) * 14) / 14) }
// ψ itself, + warm and − cool, its square root so the outer lobes show
const signed: Panel = (_, most, v) => { const sv = v / Math.sqrt(most), e = Math.pow(Math.min(1, Math.abs(sv)), .5); return sv >= 0 ? [8 + 247 * e, 9 + 150 * e, 13 + 80 * e] : [8 + 60 * e, 9 + 140 * e, 13 + 242 * e] }
/** Panels side by side, each ψ on the plane drawn its own way. */
function panels(parts: [Float64Array, Panel][]): HTMLCanvasElement | null {
  const ms = parts.map(([psi]) => most2(psi)); if (!ms.some(x => x > 0)) return null
  const canvas = document.createElement('canvas'); canvas.width = parts.length * PX; canvas.height = PX
  const ctx = canvas.getContext('2d')!, img = ctx.createImageData(parts.length * PX, PX)
  for (let j = 0; j < PX; j++) for (let i = 0; i < PX; i++) {
    const fx = Math.min(G - 1.001, Math.max(0, (i + .5) / PX * G - .5)), fy = Math.min(G - 1.001, Math.max(0, (j + .5) / PX * G - .5)), a = Math.floor(fx), b = Math.floor(fy), p = fx - a, q = fy - b
    parts.forEach(([x, draw], k) => { const v = x[b * G + a] * (1 - p) * (1 - q) + x[b * G + a + 1] * p * (1 - q) + x[(b + 1) * G + a] * (1 - p) * q + x[(b + 1) * G + a + 1] * p * q
      const c = ms[k] > 0 ? draw(x, ms[k], v) : RAMP[0], o = (j * parts.length * PX + k * PX + i) * 4; img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255 }) }
  ctx.putImageData(img, 0, 0); return canvas
}
// The cloud, as the old atom.cloud drew it: ψ² counted on the left, ψ signed on the right
function cloudPicture(look: OrbitalLook, space: Space, m: Moment): HTMLCanvasElement | null { const psi = planeOf(look, space, m); return psi && panels(look.panel === 'counted' ? [[psi, counted()]] : look.panel === 'signed' ? [[psi, signed]] : [[psi, counted()], [psi, signed]]) }

// 'waves': the part of ψ that comes and goes with the period - ψ now less its mean over the last period - each radius against
// its own size, so a crest that rolls out and fades still shows where it is. One tone sent is one such wave; the strobed cloud
// beside it is where their crests stand at the tick the picture is taken.
function waving(psi: Float64Array, past: Float64Array[]): Float64Array {
  const out = new Float64Array(psi.length); for (let i = 0; i < psi.length; i++) { let mean = 0; for (const q of past) mean += q[i]; out[i] = psi[i] - mean / past.length }
  const NB = G / 2, rms = new Float64Array(NB), cnt = new Float64Array(NB), bin = (i: number) => Math.min(NB - 1, Math.floor(Math.hypot((i % G) + .5 - G / 2, Math.floor(i / G) + .5 - G / 2)))
  for (let i = 0; i < out.length; i++) { const b = bin(i); rms[b] += out[i] * out[i]; cnt[b]++ }
  for (let b = 0; b < NB; b++) rms[b] = cnt[b] ? Math.sqrt(rms[b] / cnt[b]) : 0
  // a radius's own size, smoothed over its neighbours so the wave's own crests are not divided away
  const own = rms.map((_, b) => { let a = 0, w = 0; for (let d = -4; d <= 4; d++) if (rms[b + d] !== undefined) { a += rms[b + d]; w++ } return a / w })
  // (squared, sign kept: the signed panel takes the square root, so a crest's brightness goes as the wave does and the turns between show dark)
  for (let i = 0; i < out.length; i++) { const o = own[bin(i)], v = o > 0 ? Math.max(-1, Math.min(1, out[i] / (2 * o))) : 0; out[i] = Math.sign(v) * v * v }
  return out
}
/** A clock of what the nucleus sends (Sendings.ts) as a square picture: the period round the outside, its two tones inside, the hand now. */
function clockPicture(look: OrbitalLook, tick: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = PX; const s = canvas.getContext('2d')!, o = look.sending!, c = PX / 2
  s.fillStyle = '#08090d'; s.fillRect(0, 0, PX, PX)
  ring(s, c, c, 236, 300, o.P, o.P, phi => o.S[Math.floor(phi) % o.P], .012)
  ring(s, c, c, 176, 214, o.P, 240, phi => tone(o.T, o.P, phi, 1))
  ring(s, c, c, 126, 164, o.P, 240, phi => tone(o.T, o.P, phi, 2))
  hand(s, c, c, 310, o.P, tick % o.P)
  return canvas
}
const side = (a: HTMLCanvasElement, b: HTMLCanvasElement | null) => { const canvas = document.createElement('canvas'); canvas.width = 2 * PX; canvas.height = PX; const s = canvas.getContext('2d')!; s.fillStyle = '#08090d'; s.fillRect(0, 0, 2 * PX, PX); s.drawImage(a, 0, 0, PX, PX); if (b) s.drawImage(b, PX, 0, PX, PX); return canvas }

export function paintOrbital(look: OrbitalLook, s: CanvasRenderingContext2D, width: number, height: number, space: Space, m: Moment, sources: SourceSetup[], memory: object) {
  const key = JSON.stringify([look, space.setup, sources]); let held = HELD.get(memory); if (!held || held.key !== key) HELD.set(memory, held = { key, tick: -1 })
  // a new picture at each point of the period the strobe is set to, or when there is none yet, or when time went back
  // (the clock's `every` makes the runner stop on each of these, on the graphics card as well)
  const E = Math.max(1, look.every)
  // (the last one stays up until the next is taken, also when the run starts over)
  // the dynamics, every tick: how the nucleus's sending goes out (left, signed), beside it counted ('sending'), or beside it the
  // cloud of the strobe ticks so far, so the lobes come up period by period ('standing'), or the object itself in 3D ('live3d')
  const live = look.view === 'sending' || look.view === 'standing' || look.view === 'live3d' || look.view === 'clock' || look.view === 'waves'
  if ((look.view === 'clock' || look.view === 'waves') && m.tick !== held.tick) {
    // every tick: on the left the nucleus's clock ('clock') or the part of the field that comes and goes ('waves'); on the right
    // the cloud as it stood at the last tick the picture is taken, held between
    if (m.tick < held.tick) { held.cloud = undefined; held.past = undefined }
    const psi = planeOf(look, space, m)
    if (psi) {
      if (m.tick % E === 0 && m.tick > 0) held.cloud = psi
      const cloud = held.cloud ? panels([[held.cloud, look.view === 'clock' || look.panel === 'signed' ? signed : counted()]]) : null
      if (look.view === 'clock' && look.sending) held.image = side(clockPicture(look, m.tick), cloud)
      if (look.view === 'waves') { held.past ??= []; held.past.push(psi); if (held.past.length > E) held.past.shift()
        const w = held.past.length === E ? waving(psi, held.past) : null, left = w && panels([[w, signed]])
        held.image = look.panel === 'form' ? left ?? held.image : look.panel ? cloud ?? held.image : left ? side(left, cloud) : held.image }
      held.tick = m.tick } }
  else if (live && m.tick !== held.tick) {
    if (m.tick < held.tick) { held.sum = undefined; held.count = 0 }
    let p: HTMLCanvasElement | null = null
    if (look.view === 'live3d') p = volumePicture(space, m, look.range)
    else { const psi = planeOf(look, space, m)
      if (psi && look.view === 'sending') p = panels([[psi, signed], [psi, counted()]])
      if (psi && look.view === 'standing') { if (m.tick % E === 0 && m.tick >= E) { held.sum ??= new Float64Array(psi.length); for (let i = 0; i < psi.length; i++) held.sum[i] += psi[i]; held.count = (held.count ?? 0) + 1 }
        p = panels([[psi, signed], [held.sum ?? new Float64Array(psi.length), counted()]]) } }
    if (p) { held.image = p; held.tick = m.tick } }
  else if (!live && m.tick % E === 0 && m.tick > 0 && m.tick !== held.tick) { const p = look.view === 'volume' ? volumePicture(space, m, look.range) : look.view === 'ring' ? picture(look, space, m) : cloudPicture(look, space, m); if (p) { held.image = p; held.tick = m.tick } }
  s.fillStyle = '#08090d'; s.fillRect(0, 0, width, height)
  // kept to its own shape, in the middle
  if (held.image) { const f = Math.min(width / held.image.width, height / held.image.height), w = held.image.width * f, h = held.image.height * f; s.drawImage(held.image, (width - w) / 2, (height - h) / 2, w, h) }
  else { s.fillStyle = '#8a90a0'; s.font = '22px ui-sans-serif, system-ui, sans-serif'; s.textAlign = 'center'; s.fillText('drawn from the field', width / 2, height / 2); s.textAlign = 'left' }
}
