// An orbital as an object, as the old 3D renders drew it (_todo_/.ts/scratch/volume.ts, visuals/vacuum/hydro/*-3D-*): the field's
// polarity round the nucleus, less what it is far out (the level the whole box sits at), times r² (how much there is in a shell at r),
// ray-marched from a tilted camera, near samples hiding far ones and each lit by the gradient, + warm and − cool. Left, large: the
// near half taken away, so the cut face shows the shells inside. Right: the whole object, and two slices through the nucleus - the
// meridian (x, z) and the equator (x, y). Every value is the field's, as the rules left it; the frame is where 97% of it lies.
import type { Space } from '../physics/Space.ts'
import type { Moment } from './Runner.ts'

const WARM = [[6, 8, 14], [60, 32, 14], [170, 100, 34], [250, 185, 105], [255, 242, 210]]
const COOL = [[6, 8, 14], [20, 45, 95], [70, 130, 200], [190, 220, 245], [240, 250, 255]]
const BACK = [8, 9, 13]
const tone = (ramp: number[][], t: number) => { const x = Math.min(.999, Math.max(0, t)) * (ramp.length - 1), i = Math.floor(x), q = x - i; return ramp[i].map((v, k) => v + (ramp[i + 1][k] - v) * q) }
const G = 56
/** r^POW: 0 is the field itself, as orbitals are drawn (ψ), 2 the amount in a shell */
const POW = 0

/** The field on a G³ grid over [-R, R]³ about the nucleus: polarity less its far level, times r². */
function grid(space: Space, m: Moment, range?: number): { f: Float32Array, R: number, hi: number } | null {
  const { P, at, step } = space, polar = m.polar; if (!polar) return null
  let cx = 0, cy = 0, cz = 0, k = 0; for (let n = 0; n < P; n++) if (m.source[n] >= 0) { cx += at[n * 3]; cy += at[n * 3 + 1]; cz += at[n * 3 + 2]; k++ }
  if (k) { cx /= k; cy /= k; cz /= k }
  let nuc = 0; const r = new Float32Array(P)
  for (let n = 0; n < P; n++) { r[n] = Math.hypot(at[n * 3] - cx, at[n * 3 + 1] - cy, at[n * 3 + 2] - cz); if (m.source[n] >= 0) nuc = Math.max(nuc, r[n]) }
  let edge = 0; for (let n = 0; n < P; n++) edge = Math.max(edge, Math.abs(at[n * 3] - cx)); edge -= step
  // the level far out: the mean over the outermost shell the box still holds whole
  let lvl = 0, nl = 0; for (let n = 0; n < P; n++) if (r[n] > edge * .85 && r[n] < edge) { lvl += polar[n]; nl++ } lvl = nl ? lvl / nl : 0
  const prof = new Float64Array(200); for (let n = 0; n < P; n++) if (r[n] > nuc && r[n] < edge) prof[Math.min(199, Math.floor(r[n] / edge * 200))] += range ? Math.abs(polar[n] * r[n] * Math.exp(r[n] / range)) * r[n] * r[n] : Math.abs(polar[n] - lvl) * r[n] ** POW
  const tot = prof.reduce((a, b) => a + b, 0); if (!(tot > 0)) return null
  let acc = 0, R = edge; for (let i = 0; i < 200; i++) { acc += prof[i]; if (acc >= .97 * tot) { R = Math.min(edge, Math.max(nuc * 2.5, (i + 1) / 200 * edge * 1.1)); break } }
  // spread each point onto the grid's eight nearest, then one [1 2 1] pass a way
  const f = new Float32Array(G ** 3), w = new Float32Array(G ** 3), h = 2 * R / (G - 1)
  for (let n = 0; n < P; n++) { const x = at[n * 3] - cx, y = at[n * 3 + 1] - cy, z = at[n * 3 + 2] - cz; if (Math.abs(x) > R + h || Math.abs(y) > R + h || Math.abs(z) > R + h) continue
    const v = r[n] < nuc * 1.3 ? 0 : range ? polar[n] * r[n] * Math.exp(r[n] / range) : (polar[n] - lvl) * r[n] ** POW, a = (x + R) / h, b = (y + R) / h, c = (z + R) / h, a0 = Math.floor(a), b0 = Math.floor(b), c0 = Math.floor(c)
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let l = 0; l < 2; l++) { const A = a0 + i, B = b0 + j, C = c0 + l; if (A < 0 || B < 0 || C < 0 || A >= G || B >= G || C >= G) continue
      const q = (i ? a - a0 : 1 - a + a0) * (j ? b - b0 : 1 - b + b0) * (l ? c - c0 : 1 - c + c0), o = (A * G + B) * G + C; f[o] += q * v; w[o] += q } }
  for (let o = 0; o < f.length; o++) f[o] = w[o] > 1e-6 ? f[o] / w[o] : 0
  let cur = f; for (const ax of [0, 1, 2]) { const d = new Float32Array(cur.length), s = ax === 0 ? G * G : ax === 1 ? G : 1
    for (let A = 0; A < G; A++) for (let B = 0; B < G; B++) for (let C = 0; C < G; C++) { const o = (A * G + B) * G + C, i = ax === 0 ? A : ax === 1 ? B : C
      d[o] = (2 * cur[o] + (i > 0 ? cur[o - s] : cur[o]) + (i < G - 1 ? cur[o + s] : cur[o])) / 4 }
    cur = d }
  for (let A = 0; A < G; A++) for (let B = 0; B < G; B++) for (let C = 0; C < G; C++) { const x = A * h - R, y = B * h - R, z = C * h - R; if (Math.hypot(x, y, z) > R) cur[(A * G + B) * G + C] = 0 }
  const mags = Array.from(cur, Math.abs).filter(v => v > 0).sort((a, b) => a - b), hi = mags.length ? mags[Math.floor(mags.length * .995)] : 0
  return hi > 0 ? { f: cur, R, hi } : null
}

const sampler = (f: Float32Array, R: number) => (x: number, y: number, z: number) => {
  const h = 2 * R / (G - 1), a = (x + R) / h, b = (y + R) / h, c = (z + R) / h, a0 = Math.floor(a), b0 = Math.floor(b), c0 = Math.floor(c)
  if (a0 < 0 || b0 < 0 || c0 < 0 || a0 >= G - 1 || b0 >= G - 1 || c0 >= G - 1) return 0
  const fa = a - a0, fb = b - b0, fc = c - c0; let s = 0
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) s += f[((a0 + i) * G + b0 + j) * G + c0 + k] * (i ? fa : 1 - fa) * (j ? fb : 1 - fb) * (k ? fc : 1 - fc)
  return s
}

/** Ray-marched, as volume.ts: perspective, z up; `cut` takes the half nearer the camera away. */
function march(img: ImageData, ox: number, oy: number, px: number, f: Float32Array, R: number, hi: number, az: number, el: number, cut: boolean) {
  const at = sampler(f, R), A = az * Math.PI / 180, E = el * Math.PI / 180, D = 9 * R, focal = D / (R * 1.28)
  const ex = D * Math.cos(E) * Math.cos(A), ey = D * Math.cos(E) * Math.sin(A), ez = D * Math.sin(E), fx = -ex / D, fy = -ey / D, fz = -ez / D
  let rx = fy, ry = -fx; const rn = Math.hypot(rx, ry); rx /= rn; ry /= rn
  const ux = -fz * ry, uy = fz * rx, uz = rx * fy - ry * fx
  const lx = -.45 * rx + .62 * ux - .65 * fx, ly = -.45 * ry + .62 * uy - .65 * fy, lz = .62 * uz - .65 * fz, ln = Math.hypot(lx, ly, lz)
  const STEPS = 110, ds = 2 * R / STEPS, eps = 2 * R / (G - 1), K = 2.6
  for (let py = 0; py < px; py++) for (let qx = 0; qx < px; qx++) {
    const sx = (qx - (px - 1) / 2) / ((px - 1) / 2), sy = ((px - 1) / 2 - py) / ((px - 1) / 2)
    let dx = fx * focal + sx * rx + sy * ux, dy = fy * focal + sx * ry + sy * uy, dz = fz * focal + sy * uz; const dn = Math.hypot(dx, dy, dz); dx /= dn; dy /= dn; dz /= dn
    const b = ex * dx + ey * dy + ez * dz, disc = b * b - (D * D - R * R); let cr = 0, cg = 0, cb = 0, al = 0
    if (disc > 0) { const sq = Math.sqrt(disc); let hsh = (qx * 73856093) ^ (py * 19349663); hsh = (hsh ^ (hsh >>> 13)) >>> 0
      for (let t = -b - sq + (hsh % 1024) / 1024 * ds; t < -b + sq && al < .995; t += ds) {
        const x = ex + dx * t, y = ey + dy * t, z = ez + dz * t, df = -(x * fx + y * fy + z * fz)
        if (cut && df > 0) continue
        const v = at(x, y, z), m = Math.abs(v) / hi; if (m < .12) continue
        const tn = Math.pow(Math.min(1, m), .45), a = Math.min(1, K * tn * Math.min(1, (m - .12) / .2) * ds / eps / 6)
        let sh = .55
        if (cut && df > -1.6 * ds) sh = .5 + .55 * Math.max(0, (-fx * lx - fy * ly - fz * lz) / ln)
        else { const gx = at(x + eps, y, z) - at(x - eps, y, z), gy = at(x, y + eps, z) - at(x, y - eps, z), gz = at(x, y, z + eps) - at(x, y, z - eps), gn = Math.hypot(gx, gy, gz) * Math.sign(v || 1)
          if (Math.abs(gn) > 1e-12) { const d = (-gx * lx - gy * ly - gz * lz) / (gn * ln); sh = .42 + .58 * Math.max(0, d) + .12 * Math.max(0, d) ** 8 } }
        const c = tone(v >= 0 ? WARM : COOL, tn), w = (1 - al) * a; cr += w * c[0] * sh; cg += w * c[1] * sh; cb += w * c[2] * sh; al += w } }
    const o = ((oy + py) * img.width + ox + qx) * 4
    img.data[o] = Math.min(255, BACK[0] * (1 - al) + cr); img.data[o + 1] = Math.min(255, BACK[1] * (1 - al) + cg); img.data[o + 2] = Math.min(255, BACK[2] * (1 - al) + cb); img.data[o + 3] = 255 }
}

/** A plane through the nucleus: `plane` 'xz' the meridian, 'xy' the equator; signed, in the same two ramps. */
function slice(img: ImageData, ox: number, oy: number, px: number, f: Float32Array, R: number, hi: number, plane: 'xz' | 'xy') {
  const at = sampler(f, R)
  for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const u = (i - (px - 1) / 2) / ((px - 1) / 2) * R, v = ((px - 1) / 2 - j) / ((px - 1) / 2) * R
    const val = Math.hypot(u, v) < R ? (plane === 'xz' ? at(u, 0, v) : at(u, v, 0)) : 0, m = Math.abs(val) / hi
    const c = m > 0 ? tone(val >= 0 ? WARM : COOL, Math.pow(Math.min(1, m), .45)) : BACK, o = ((oy + j) * img.width + ox + i) * 4
    img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255 }
}

/** 1440 × 720: the cut-away large on the left; the whole, the meridian and the equator on the right. */
export function volumePicture(space: Space, m: Moment, range?: number): HTMLCanvasElement | null {
  const g = grid(space, m, range); if (!g) return null
  const W = 1440, H = 720, BIG = 360, SM = 180
  const small = document.createElement('canvas'); small.width = 2 * BIG; small.height = BIG
  const sc = small.getContext('2d')!, si = sc.createImageData(2 * BIG, BIG)
  march(si, 0, 0, BIG, g.f, g.R, g.hi, 35, 22, true)
  march(si, BIG, 0, SM, g.f, g.R, g.hi, 35, 22, false)
  slice(si, BIG + SM, 0, SM, g.f, g.R, g.hi, 'xz')
  slice(si, BIG, SM, SM, g.f, g.R, g.hi, 'xy')
  march(si, BIG + SM, SM, SM, g.f, g.R, g.hi, 90, 8, false)
  sc.putImageData(si, 0, 0)
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')!; ctx.fillStyle = `rgb(${BACK.join(',')})`; ctx.fillRect(0, 0, W, H); ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(small, 0, 0, BIG, BIG, 0, 0, H, H)
  for (const [sx, sy] of [[BIG, 0], [BIG + SM, 0], [BIG, SM], [BIG + SM, SM]]) ctx.drawImage(small, sx, sy, SM, SM, H + (sx - BIG) * 2, sy * 2, 2 * SM, 2 * SM)
  return canvas
}
