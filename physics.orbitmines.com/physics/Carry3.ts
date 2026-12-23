/*
 * THE SAME CARRYING AS Carry.ts, IN A WHOLE CUBE: for bodies that are not all in one plane (two discs at their own angles). What
 * every body sends settles cell by cell from its neighbours (a cell takes their mean, less what is sent there), on a cube of 65 a
 * side about the bodies' middle, worked from coarse to fine; past its faces, all the mass inside as one body. The part a body holds
 * past Newton (Carry.ts heldField) is carried the same way.
 */
const N3 = 65
type Level = { n: number, h: number, phi: Float32Array, f: Float32Array, r: Float32Array }
export type Body3 = { x: number, y: number, z: number, m: number, g?: number }
export type Box3 = { half: number, g: number, levels: Level[], settled: boolean, M: number, c: [number, number, number], held?: { levels: Level[], settled: boolean, gx: Float32Array, gy: Float32Array, gz: Float32Array } }

const levelsOf = (half: number) => { const out: Level[] = []; for (let n = N3, h = 2 * half / (N3 - 1); n >= 3; n = (n + 1) / 2, h *= 2) { const k = n * n * n; out.push({ n, h, phi: new Float32Array(k), f: new Float32Array(k), r: new Float32Array(k) }) } return out }
export const box3 = (half: number, g: number): Box3 => ({ half, g, levels: levelsOf(half), settled: false, M: 0, c: [0, 0, 0] })

function pass(L: Level) {
  const { n, h, phi, f } = L, h2 = h * h, sl = n * n
  for (let colour = 0; colour < 2; colour++)
    for (let z = 1; z < n - 1; z++) for (let y = 1; y < n - 1; y++) {
      const row = z * sl + y * n
      for (let x = 1 + ((y + z + colour) & 1); x < n - 1; x += 2) { const i = row + x; phi[i] = (phi[i - 1] + phi[i + 1] + phi[i - n] + phi[i + n] + phi[i - sl] + phi[i + sl] - h2 * f[i]) / 6 }
    }
}
function residual(L: Level) {
  const { n, h, phi, f, r } = L, ih2 = 1 / (h * h), sl = n * n; r.fill(0)
  for (let z = 1; z < n - 1; z++) for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
    const i = z * sl + y * n + x; r[i] = f[i] - (phi[i - 1] + phi[i + 1] + phi[i - n] + phi[i + n] + phi[i - sl] + phi[i + sl] - 6 * phi[i]) * ih2
  }
}
function cycle(levels: Level[], l: number) {
  const L = levels[l]
  if (l === levels.length - 1) { for (let k = 0; k < 20; k++) pass(L); return }
  pass(L); pass(L); residual(L)
  const C = levels[l + 1], n = L.n, sl = n * n, cn = C.n, csl = cn * cn; C.phi.fill(0); C.f.fill(0)
  for (let z = 1; z < cn - 1; z++) for (let y = 1; y < cn - 1; y++) for (let x = 1; x < cn - 1; x++) {
    const i = 2 * z * sl + 2 * y * n + 2 * x, r = L.r
    C.f[z * csl + y * cn + x] = (6 * r[i] + r[i - 1] + r[i + 1] + r[i - n] + r[i + n] + r[i - sl] + r[i + sl]) / 12
  }
  cycle(levels, l + 1)
  const cp = C.phi
  for (let z = 1; z < n - 1; z++) { const z0 = z >> 1, z1 = z0 + (z & 1)
    for (let y = 1; y < n - 1; y++) { const y0 = y >> 1, y1 = y0 + (y & 1), a = z0 * csl + y0 * cn, b = z0 * csl + y1 * cn, c = z1 * csl + y0 * cn, d = z1 * csl + y1 * cn, row = z * sl + y * n
      for (let x = 1; x < n - 1; x++) { const x0 = x >> 1, x1 = x0 + (x & 1); L.phi[row + x] += .125 * (cp[a + x0] + cp[a + x1] + cp[b + x0] + cp[b + x1] + cp[c + x0] + cp[c + x1] + cp[d + x0] + cp[d + x1]) } } }
  pass(L); pass(L)
}
/** The faces of a level, off a potential of the distance from the mass's middle. */
function faces(L: Level, half: number, c: number[], pot: (r: number) => number) {
  const { n, h, phi } = L, sl = n * n
  for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x += (z === 0 || z === n - 1 || y === 0 || y === n - 1) ? 1 : n - 1)
    phi[z * sl + y * n + x] = pot(Math.hypot(x * h - half - c[0], y * h - half - c[1], z * h - half - c[2]))
}
/** The pull off a level's potential, at each body, added to `out` (x y z a body); outside the cube off `outside(r)`, toward the middle. */
function read(L: Level, half: number, o: number[], c: number[], bodies: Body3[], out: Float64Array, outside: (r: number) => number) {
  const { n, h, phi } = L, sl = n * n, ih = 1 / (2 * h)
  for (let k = 0; k < bodies.length; k++) {
    const s = bodies[k], X = s.x - o[0], Y = s.y - o[1], Z = s.z - o[2], fx = (X + half) / h, fy = (Y + half) / h, fz = (Z + half) / h, x0 = Math.floor(fx), y0 = Math.floor(fy), z0 = Math.floor(fz)
    if (x0 < 1 || y0 < 1 || z0 < 1 || x0 >= n - 2 || y0 >= n - 2 || z0 >= n - 2) { const dx = c[0] - X, dy = c[1] - Y, dz = c[2] - Z, r = Math.hypot(dx, dy, dz) || 1, a = outside(r) / r; out[3 * k] += a * dx; out[3 * k + 1] += a * dy; out[3 * k + 2] += a * dz; continue }
    const wx = fx - x0, wy = fy - y0, wz = fz - z0
    let gx = 0, gy = 0, gz = 0
    for (let dz = 0; dz < 2; dz++) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
      const w = (dx ? wx : 1 - wx) * (dy ? wy : 1 - wy) * (dz ? wz : 1 - wz), i = (z0 + dz) * sl + (y0 + dy) * n + x0 + dx
      gx -= w * (phi[i + 1] - phi[i - 1]); gy -= w * (phi[i + n] - phi[i - n]); gz -= w * (phi[i + sl] - phi[i - sl])
    }
    out[3 * k] += gx * ih; out[3 * k + 1] += gy * ih; out[3 * k + 2] += gz * ih
  }
}
/** What the bodies (of group `only`, if given) send, settled on the cube about `o`; their pull on every body added to `out`, if given. */
export function carried3(bodies: Body3[], b: Box3, o: number[], only = -1, out?: Float64Array) {
  const L = b.levels[0], { n, h } = L, sl = n * n, half = b.half, send = 4 * Math.PI * b.g / (h * h * h); L.f.fill(0)
  let M = 0, mx = 0, my = 0, mz = 0
  for (const s of bodies) {
    if (!s.m || (only >= 0 && s.g !== only)) continue
    const fx = (s.x - o[0] + half) / h, fy = (s.y - o[1] + half) / h, fz = (s.z - o[2] + half) / h, x0 = Math.floor(fx), y0 = Math.floor(fy), z0 = Math.floor(fz)
    if (x0 < 1 || y0 < 1 || z0 < 1 || x0 >= n - 2 || y0 >= n - 2 || z0 >= n - 2) continue
    M += s.m; mx += s.m * (s.x - o[0]); my += s.m * (s.y - o[1]); mz += s.m * (s.z - o[2])
    const wx = fx - x0, wy = fy - y0, wz = fz - z0, q = s.m * send
    for (let dz = 0; dz < 2; dz++) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++)
      L.f[(z0 + dz) * sl + (y0 + dy) * n + x0 + dx] += q * (dx ? wx : 1 - wx) * (dy ? wy : 1 - wy) * (dz ? wz : 1 - wz)
  }
  const c: [number, number, number] = M ? [mx / M, my / M, mz / M] : [0, 0, 0], gM = b.g * M
  faces(L, half, c, r => -gM / Math.max(h, r))
  for (let k = b.settled ? 1 : 12; k > 0; k--) cycle(b.levels, 0)
  b.settled = true; b.M = M; b.c = c
  if (out) read(L, half, o, c, bodies, out, r => gM / (r * r))
  return out
}
/**
 * The part past Newton (Carry.ts heldField, the same law: ν = 1/2 + √(1/4 + a0/g_N) on every face, off g_N there), sent as the
 * divergence of (ν - 1) ∇φ_N and carried on a cube of its own; its pull on every body added to `out`. `b` must just have been carried.
 */
export function held3(bodies: Body3[], b: Box3, a0: number, o: number[], out: Float64Array) {
  if (!(a0 > 0)) return out
  const F = b.levels[0]
  const H = b.held ?? (b.held = (() => { const levels = levelsOf(b.half), k = levels[0].n ** 3; return { levels, settled: false, gx: new Float32Array(k), gy: new Float32Array(k), gz: new Float32Array(k) } })())
  const P = H.levels[0], { n, h } = P, sl = n * n, ih2 = 1 / (h * h), pn = F.phi, i2h = 1 / (2 * h), { gx, gy, gz } = H
  for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = z * sl + y * n + x
    gx[i] = ((x < n - 1 ? pn[i + 1] : pn[i]) - (x > 0 ? pn[i - 1] : pn[i])) * i2h; gy[i] = ((y < n - 1 ? pn[i + n] : pn[i]) - (y > 0 ? pn[i - n] : pn[i])) * i2h; gz[i] = ((z < n - 1 ? pn[i + sl] : pn[i]) - (z > 0 ? pn[i - sl] : pn[i])) * i2h
  }
  const face = (i: number, j: number, a: Float32Array, b1: Float32Array) => {
    const across = (pn[j] - pn[i]) / h, u = (a[i] + a[j]) / 2, v = (b1[i] + b1[j]) / 2, g = Math.sqrt(across * across + u * u + v * v)
    return g > 0 ? (Math.sqrt(.25 + a0 / g) - .5) * (pn[j] - pn[i]) : 0
  }
  const f = P.f; f.fill(0)
  for (let z = 1; z < n - 1; z++) for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
    const i = z * sl + y * n + x
    f[i] = (face(i, i - 1, gy, gz) + face(i, i + 1, gy, gz) + face(i, i - n, gx, gz) + face(i, i + n, gx, gz) + face(i, i - sl, gx, gy) + face(i, i + sl, gx, gy)) * ih2
  }
  // the faces: what one body of all the mass inside holds past Newton, as a potential (its pull integrated in from far)
  const gM = b.g * b.M, past = (r: number) => { const gN = gM / (r * r); return gN > 0 ? gN * (Math.sqrt(.25 + a0 / gN) - .5) : 0 }
  const far = 50 * b.half, steps = 2000, lo = Math.log(h / 2), hi = Math.log(far), rs = new Float64Array(steps + 1), pot = new Float64Array(steps + 1)
  for (let k = 0; k <= steps; k++) rs[k] = Math.exp(lo + (hi - lo) * k / steps)
  for (let k = steps - 1; k >= 0; k--) pot[k] = pot[k + 1] - .5 * (past(rs[k]) + past(rs[k + 1])) * (rs[k + 1] - rs[k])
  faces(P, b.half, b.c, r => { const u = (Math.log(Math.max(h / 2, Math.min(far, r))) - lo) / (hi - lo) * steps, k = Math.min(steps - 1, Math.floor(u)), w = u - k; return pot[k] * (1 - w) + pot[k + 1] * w })
  for (let k = H.settled ? 2 : 12; k > 0; k--) cycle(H.levels, 0)
  H.settled = true
  read(P, b.half, o, b.c, bodies, out, past)
  return out
}
