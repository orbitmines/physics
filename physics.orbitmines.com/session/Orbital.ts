// An orbital drawn as the old renders drew them (scratch/rays-draw.ts, visuals/vacuum/rays45): the vacuum's polarity round the
// nucleus, averaged round the z axis through it onto (r, cos θ), each cell spread by a smooth kernel half a cell wide, and drawn as
// r² times it - how much there is in a shell at r, which needs no hole cut at the middle - on a disc out to where 97% of it lies. Left: r² × |polarity| in the old ramp.
// Right: polarity, each radius against its own size, + warm and − cool (for m ≠ 0 turned by the sign of cos mφ, so the lobes keep their signs round the axis).
// The picture is taken at the same point of the nucleus's period every `every` ticks (a strobe: radius is how long ago a ray was
// sent) and held between. Nothing here is a formula of hydrogen: every value is the field's, as the rules left it.
import type { Space } from '../physics/Space.ts'
import type { Moment } from './Runner.ts'
import type { SourceSetup } from '../physics/World.ts'

export type OrbitalLook = { kind: 'orbital', /** the nucleus's period: a picture every so many ticks */ every: number, /** the winding round the axis */ m?: number }
type Held = { key: string, tick: number, image?: HTMLCanvasElement }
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
  // the disc reaches as far as 97% of the cloud
  const prof = new Float64Array(200); for (let n = 0; n < P; n++) if (r[n] > nuc && r[n] < edge) prof[Math.min(199, Math.floor(r[n] / edge * 200))] += Math.abs(polar[n])
  const tot = prof.reduce((a, b) => a + b, 0); if (!(tot > 0)) return null; let acc = 0, R = edge; for (let i = 0; i < 200; i++) { acc += prof[i]; if (acc >= .97 * tot) { R = Math.min(edge, Math.max(nuc * 2.5, (i + 1) / 200 * edge * 1.1)); break } }
  const sig = step * .6, A = new Float64Array(NR * NU), S = new Float64Array(NR * NU), w = new Float64Array(NR * NU)
  for (let n = 0; n < P; n++) { const rn = r[n], un = mu[n]; if (rn > R + 2 * sig) continue
    const sn = Math.sqrt(Math.max(0, 1 - un * un)), ir0 = Math.max(0, Math.floor((rn - 2 * sig) / R * NR)), ir1 = Math.min(NR - 1, Math.ceil((rn + 2 * sig) / R * NR)), dmu = 2 * sig / Math.max(rn, step)
    const iu0 = Math.max(0, Math.floor((un - dmu + 1) / 2 * NU)), iu1 = Math.min(NU - 1, Math.ceil((un + dmu + 1) / 2 * NU))
    for (let a = ir0; a <= ir1; a++) { const rr = (a + .5) / NR * R
      for (let b = iu0; b <= iu1; b++) { const mm = (b + .5) / NU * 2 - 1, d2 = (rr - rn) ** 2 + (rr * (mm - un)) ** 2 + (rr * (Math.sqrt(Math.max(0, 1 - mm * mm)) - sn)) ** 2, g = Math.exp(-d2 / (2 * sig * sig))
        A[a * NU + b] += g * Math.abs(polar[n]); S[a * NU + b] += g * polar[n] * sgn[n]; w[a * NU + b] += g } } }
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

export function paintOrbital(look: OrbitalLook, s: CanvasRenderingContext2D, width: number, height: number, space: Space, m: Moment, sources: SourceSetup[], memory: object) {
  const key = JSON.stringify([look, space.setup, sources]); let held = HELD.get(memory); if (!held || held.key !== key) HELD.set(memory, held = { key, tick: -1 })
  // a new picture at each point of the period the strobe is set to, or when there is none yet, or when time went back
  // (the clock's `every` makes the runner stop on each of these, on the graphics card as well)
  const E = Math.max(1, look.every)
  // (the last one stays up until the next is taken, also when the run starts over)
  if (m.tick % E === 0 && m.tick > 0 && m.tick !== held.tick) { const p = picture(look, space, m); if (p) { held.image = p; held.tick = m.tick } }
  s.fillStyle = '#08090d'; s.fillRect(0, 0, width, height)
  if (held.image) s.drawImage(held.image, 0, 0, width, height)
  else { s.fillStyle = '#8a90a0'; s.font = '22px ui-sans-serif, system-ui, sans-serif'; s.textAlign = 'center'; s.fillText('drawn from the field', width / 2, height / 2); s.textAlign = 'left' }
}
