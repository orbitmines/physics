/*
 * WHAT A BODY SENDS, CARRIED FROM PLACE TO PLACE - the old setup's medium (Medium.ray: a body's rays go out from it, one number a
 * distance, thinned over the shell they cross), for as many bodies as there are, with nothing but neighbours read.
 *
 * Its law is not written here: it is what a theory's own runs found (Derivation.ts `law`, derivations/<theory>.json) - how much of
 * what a body sends goes on through each sphere round it, and how hard it pulls. Where all of it goes on (G: `outflow.kept`), what
 * crosses a closed surface is what the bodies inside send: so at every place the current coming in is the current going out and
 * what is sent there, and that is a cell and its six neighbours, nothing else. Where some is lost on the way, it is lost from each
 * cell as it passes, over the distance the runs say it reaches. The current is the fall of one number, so the bodies' currents add.
 *
 * The bodies lie in a plane (a galaxy's), so the box is the half-space over it and its mirror under it. Past the box what is sent
 * goes on and nothing comes back: seen from outside, all inside is one body, so the faces hold what one body sends to there.
 * The field stands from step to step and is only corrected where the bodies moved: the same reading on the box at half, a
 * quarter, an eighth of its cells, each pass still reading only neighbours, so a change crosses the box in a few passes.
 */

/** What a theory's runs say a body's sending does: its pull, a tick, and how far it reaches (Infinity where all of it goes on); and
 *  `a0`, where a body holds what it meets and lets it go in pairs (Derivation.ts `law`): its pull g of g² = g_N g + g_N a0. */
export type Law = { G: number, reach: number, a0?: number }
/** A body that holds what it meets: each pull (x, y pairs) taken from g_N to g, g² = g_N g + g_N a0 - Newton where g_N is far over
 *  a0, √(g_N a0) where it is far under. In place. */
export function held(p: Float64Array, a0 = 0) {
  if (!(a0 > 0)) return p
  for (let k = 0; k < p.length; k += 2) { const g = Math.hypot(p[k], p[k + 1]); if (g > 0) { const s = .5 + Math.sqrt(.25 + a0 / g); p[k] *= s; p[k + 1] *= s } }
  return p
}
/** The plane's cells a side (2^p + 1) and how many deep the box goes over it. */
const SIDE = 129, DEEP = 33
type Level = { nx: number, nz: number, h: number, phi: Float32Array, f: Float32Array, r: Float32Array }
export type Carried = { half: number, cell: number, g: number, reach: number, levels: Level[], settled: boolean, nu?: Float32Array, coarse?: Float32Array, coarseOnly?: boolean, M?: number, cx?: number, cy?: number }
const levelOf = (nx: number, nz: number, h: number): Level => ({ nx, nz, h, phi: new Float32Array(nx * nx * nz), f: new Float32Array(nx * nx * nz), r: new Float32Array(nx * nx * nz) })
/** A box `half` wide either side of its middle; the law's pull `g` and reach in the units the bodies are laid in. */
export function carriedOf(half: number, law: Law): Carried {
  const cell = 2 * half / (SIDE - 1), levels: Level[] = []
  for (let nx = SIDE, nz = DEEP, h = cell; nz >= 3; nx = (nx + 1) / 2, nz = (nz + 1) / 2, h *= 2) levels.push(levelOf(nx, nz, h))
  return { half, cell, g: law.G, reach: law.reach, levels, settled: false }
}
/** One pass, red cells then black: each takes its neighbours' mean, less what is sent there and what is lost on the way. */
function pass(L: Level, lose: number) {
  const { nx, nz, h, phi, f } = L, h2 = h * h, sl = nx * nx, k = 6 + lose * h2
  for (let colour = 0; colour < 2; colour++)
    for (let z = 0; z < nz - 1; z++) for (let y = 1; y < nx - 1; y++) {
      const row = z * sl + y * nx
      for (let x = 1 + ((y + z + colour) & 1); x < nx - 1; x += 2) {
        const i = row + x, below = z ? phi[i - sl] : phi[i + sl]
        phi[i] = (phi[i - 1] + phi[i + 1] + phi[i - nx] + phi[i + nx] + below + phi[i + sl] - h2 * f[i]) / k
      }
    }
}
function residual(L: Level, lose: number) {
  const { nx, nz, h, phi, f, r } = L, ih2 = 1 / (h * h), sl = nx * nx; r.fill(0)
  for (let z = 0; z < nz - 1; z++) for (let y = 1; y < nx - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const i = z * sl + y * nx + x, below = z ? phi[i - sl] : phi[i + sl]
    r[i] = f[i] - ((phi[i - 1] + phi[i + 1] + phi[i - nx] + phi[i + nx] + below + phi[i + sl] - 6 * phi[i]) * ih2 - lose * phi[i])
  }
}
/** What is still short, told to the box at half its cells; what that settles, brought back. */
function cycle(levels: Level[], l: number, lose: number) {
  const L = levels[l]
  if (l === levels.length - 1) { for (let k = 0; k < 40; k++) pass(L, lose); return }
  pass(L, lose); pass(L, lose); residual(L, lose)
  const C = levels[l + 1], n = L.nx, sl = n * n, cn = C.nx, csl = cn * cn; C.phi.fill(0); C.f.fill(0)
  for (let z = 0; z < C.nz - 1; z++) for (let y = 1; y < cn - 1; y++) for (let x = 1; x < cn - 1; x++) {
    const i = 2 * z * sl + 2 * y * n + 2 * x, below = z ? L.r[i - sl] : L.r[i + sl]
    C.f[z * csl + y * cn + x] = (6 * L.r[i] + L.r[i - 1] + L.r[i + 1] + L.r[i - n] + L.r[i + n] + below + L.r[i + sl]) / 12
  }
  cycle(levels, l + 1, lose)
  // brought back: a fine cell on a coarse one takes it, one between two their mean, and so on (the same trilinear weights, unrolled)
  const cp = C.phi
  for (let z = 0; z < L.nz - 1; z++) { const z0 = z >> 1, z1 = z0 + (z & 1)
    for (let y = 1; y < n - 1; y++) { const y0 = y >> 1, y1 = y0 + (y & 1), r00 = z0 * csl + y0 * cn, r01 = z0 * csl + y1 * cn, r10 = z1 * csl + y0 * cn, r11 = z1 * csl + y1 * cn, w = .125, row = z * sl + y * n
      for (let x = 1; x < n - 1; x++) { const x0 = x >> 1, x1 = x0 + (x & 1)
        L.phi[row + x] += w * (cp[r00 + x0] + cp[r00 + x1] + cp[r01 + x0] + cp[r01 + x1] + cp[r10 + x0] + cp[r10 + x1] + cp[r11 + x0] + cp[r11 + x1])
      } } }
  pass(L, lose); pass(L, lose)
}
type Body = { x: number, y: number, m: number, g?: number }
/** Every body's pull from the bodies that send (only those of group `only`, if given), the box's middle at (ox, oy): x, y a body. */
export function carried(bodies: Body[], c: Carried, only = -1, ox = 0, oy = 0) {
  const { half, cell, g, reach, levels } = c, F = levels[0], n = SIDE, sl = n * n, out = new Float64Array(bodies.length * 2), lose = Number.isFinite(reach) ? 1 / (reach * reach) : 0
  F.f.fill(0); let M = 0, Mx = 0, My = 0
  const send = 4 * Math.PI * g / (cell * cell * cell)
  for (const s of bodies) { if (!s.m || (only >= 0 && s.g !== only)) continue; const x = s.x - ox, y = s.y - oy, fx = (x + half) / cell, fy = (y + half) / cell, x0 = Math.floor(fx), y0 = Math.floor(fy)
    if (x0 < 1 || y0 < 1 || x0 >= n - 2 || y0 >= n - 2) continue
    M += s.m; Mx += s.m * x; My += s.m * y
    const wx = fx - x0, wy = fy - y0, o = y0 * n + x0, q = s.m * send
    F.f[o] += q * (1 - wx) * (1 - wy); F.f[o + 1] += q * wx * (1 - wy); F.f[o + n] += q * (1 - wx) * wy; F.f[o + n + 1] += q * wx * wy }
  const cx = M ? Mx / M : 0, cy = M ? My / M : 0, one = (r: number) => -g * M * Math.exp(-r * Math.sqrt(lose)) / Math.max(cell, r)
  for (let z = 0; z < DEEP; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (z === DEEP - 1 || x === 0 || y === 0 || x === n - 1 || y === n - 1)
    F.phi[z * sl + y * n + x] = one(Math.hypot(x * cell - half - cx, y * cell - half - cy, z * cell))
  for (let k = c.settled ? 1 : 12; k > 0; k--) cycle(levels, 0, lose)
  c.settled = true
  c.M = M; c.cx = cx; c.cy = cy
  read(F.phi, bodies, half, cell, ox, oy, out, (r: number) => g * M * Math.exp(-r * Math.sqrt(lose)) / (r * r), cx, cy)
  return out
}
/** The pull a body feels off a potential on the plane's cells (z = 0), and outside the box off what all inside sends, `outside(r)`. */
function read(phi: Float32Array, bodies: Body[], half: number, cell: number, ox: number, oy: number, out: Float64Array, outside: (r: number) => number, cx: number, cy: number, n = SIDE) {
  const gx = (i: number) => -(phi[i + 1] - phi[i - 1]) / (2 * cell), gy = (i: number) => -(phi[i + n] - phi[i - n]) / (2 * cell)
  for (let k = 0; k < bodies.length; k++) {
    const s = bodies[k], x = s.x - ox, y = s.y - oy, fx = (x + half) / cell, fy = (y + half) / cell, x0 = Math.floor(fx), y0 = Math.floor(fy)
    if (x0 < 1 || y0 < 1 || x0 >= n - 2 || y0 >= n - 2) { const dx = cx - x, dy = cy - y, r = Math.hypot(dx, dy) || 1, a = outside(r); out[2 * k] += a * dx / r; out[2 * k + 1] += a * dy / r; continue }
    const wx = fx - x0, wy = fy - y0, o = y0 * n + x0, a = (1 - wx) * (1 - wy), b = wx * (1 - wy), cc = (1 - wx) * wy, d = wx * wy
    out[2 * k] += a * gx(o) + b * gx(o + 1) + cc * gx(o + n) + d * gx(o + n + 1); out[2 * k + 1] += a * gy(o) + b * gy(o + 1) + cc * gy(o + n) + d * gy(o + n + 1)
  }
}
/**
 * THE HELD PULL AS A FIELD. A body holds what it meets and lets it go in pairs (g² = g_N g + g_N a0); read body by body that is not
 * equal and opposite between bodies of unequal mass. Held in the vacuum instead - which is where what is met is - it is the fall of
 * one more number: the pull past Newton's, (ν - 1) g_N with ν = 1/2 + √(1/4 + a0 / g_N), sent from every cell to its neighbours as
 * the bodies' sending is, and carried the same way (Milgrom's quasi-linear form). So the bodies' pulls on each other are equal and
 * opposite, and every cell still reads only its neighbours. `c` must just have been carried (its potential is g_N's); `p` is a box
 * of the same size for the part past Newton. Adds that part to `out`.
 */
/** Only what all the bodies send, settled at half the cells: what the held part needs of g_N, where nothing reads the pull itself. */
export function coarseCarried(bodies: Body[], c: Carried, ox = 0, oy = 0) {
  const { half, g } = c, L = c.levels[1], n = L.nx, sl = n * n, h = L.h, send = 4 * Math.PI * g / (h * h * h); L.f.fill(0); let M = 0, Mx = 0, My = 0
  for (const s of bodies) { if (!s.m) continue; const x = s.x - ox, y = s.y - oy, fx = (x + half) / h, fy = (y + half) / h, x0 = Math.floor(fx), y0 = Math.floor(fy)
    if (x0 < 1 || y0 < 1 || x0 >= n - 2 || y0 >= n - 2) continue
    M += s.m; Mx += s.m * x; My += s.m * y
    const wx = fx - x0, wy = fy - y0, o = y0 * n + x0, q = s.m * send
    L.f[o] += q * (1 - wx) * (1 - wy); L.f[o + 1] += q * wx * (1 - wy); L.f[o + n] += q * (1 - wx) * wy; L.f[o + n + 1] += q * wx * wy }
  const cx = M ? Mx / M : 0, cy = M ? My / M : 0
  for (let z = 0; z < L.nz; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x += (z === L.nz - 1 || y === 0 || y === n - 1) ? 1 : n - 1)
    L.phi[z * sl + y * n + x] = -g * M / Math.max(h, Math.hypot(x * h - half - cx, y * h - half - cy, z * h))
  for (let k = c.settled ? 1 : 12; k > 0; k--) cycle(c.levels, 1, 0)
  c.settled = true; c.M = M; c.cx = cx; c.cy = cy; c.coarseOnly = true
}
export function heldField(bodies: Body[], c: Carried, p: Carried, a0: number, out: Float64Array, ox = 0, oy = 0) {
  if (!(a0 > 0)) return out
  // the part past Newton changes slowly across the box, so it is held at half the cells: g_N read there off every other cell
  const N0 = c.levels[0], P = p.levels[1], { nx, nz } = P, sl = nx * nx, h = 2 * c.cell, ih2 = 1 / (h * h), M = c.M ?? 0, gM = c.g * M, n0 = N0.nx, sl0 = n0 * n0
  let phi = c.levels[1].phi
  if (!c.coarseOnly) { phi = p.coarse ?? (p.coarse = new Float32Array(nx * nx * nz))
    for (let z = 0; z < nz; z++) for (let y = 0; y < nx; y++) for (let x = 0; x < nx; x++) phi[z * sl + y * nx + x] = N0.phi[2 * z * sl0 + 2 * y * n0 + 2 * x] }
  // the pull at every cell, and ν on every face between two cells: off the pull across that face and the cells' pull along it (a
  // cell's own pull alone would be nothing at a body's middle, and ν there endless)
  const G3 = p.nu ?? (p.nu = new Float32Array(3 * nx * nx * nz)), i2h = 1 / (2 * h)
  for (let z = 0; z < nz; z++) for (let y = 0; y < nx; y++) for (let x = 0; x < nx; x++) {
    const i = z * sl + y * nx + x
    G3[3 * i] = ((x < nx - 1 ? phi[i + 1] : phi[i]) - (x > 0 ? phi[i - 1] : phi[i])) * i2h; G3[3 * i + 1] = ((y < nx - 1 ? phi[i + nx] : phi[i]) - (y > 0 ? phi[i - nx] : phi[i])) * i2h
    G3[3 * i + 2] = z ? ((z < nz - 1 ? phi[i + sl] : phi[i]) - phi[i - sl]) * i2h : 0
  }
  const face = (i: number, j: number, axis: number) => {
    const across = (phi[j] - phi[i]) / h; let along = 0
    for (let a = 0; a < 3; a++) if (a !== axis) { const v = (G3[3 * i + a] + G3[3 * j + a]) / 2; along += v * v }
    const g = Math.sqrt(across * across + along); return g > 0 ? (Math.sqrt(.25 + a0 / g) - .5) * (phi[j] - phi[i]) : 0
  }
  // what each cell sends of the part past Newton: the divergence of (ν - 1) ∇φ_N, through the faces between cells
  const f = P.f; f.fill(0)
  for (let z = 0; z < nz - 1; z++) for (let y = 1; y < nx - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const i = z * sl + y * nx + x
    f[i] = (face(i, i - 1, 0) + face(i, i + 1, 0) + face(i, i - nx, 1) + face(i, i + nx, 1) + face(i, z ? i - sl : i + sl, 2) + face(i, i + sl, 2)) * ih2
  }
  // the faces: what one body of all the mass inside holds past Newton, as a potential (its pull integrated in from far)
  const far = 50 * c.half, steps = 4000, rs = new Float64Array(steps + 1), pot = new Float64Array(steps + 1), lo = Math.log(h / 2), hi = Math.log(far)
  const past = (r: number) => { const gN = gM / (r * r); return gN > 0 ? gN * (Math.sqrt(.25 + a0 / gN) - .5) : 0 }
  for (let k = 0; k <= steps; k++) rs[k] = Math.exp(lo + (hi - lo) * k / steps)
  for (let k = steps - 1; k >= 0; k--) pot[k] = pot[k + 1] - .5 * (past(rs[k]) + past(rs[k + 1])) * (rs[k + 1] - rs[k])
  const potAt = (r: number) => { const u = (Math.log(Math.max(h / 2, Math.min(far, r))) - lo) / (hi - lo) * steps, k = Math.min(steps - 1, Math.floor(u)), w = u - k; return pot[k] * (1 - w) + pot[k + 1] * w }
  const half = c.half, cx = c.cx ?? 0, cy = c.cy ?? 0
  for (let z = 0; z < nz; z++) for (let y = 0; y < nx; y++) for (let x = 0; x < nx; x += (z === nz - 1 || y === 0 || y === nx - 1) ? 1 : nx - 1)
    P.phi[z * sl + y * nx + x] = potAt(Math.hypot(x * h - half - cx, y * h - half - cy, z * h))
  for (let k = p.settled ? 2 : 12; k > 0; k--) cycle(p.levels, 1, 0)
  p.settled = true
  read(P.phi, bodies, half, h, ox, oy, out, past, cx, cy, nx)
  return out
}
