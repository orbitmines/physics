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
export type Carried = { half: number, cell: number, g: number, reach: number, levels: Level[], settled: boolean }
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
  for (let z = 0; z < L.nz - 1; z++) for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
    const X = x / 2, Y = y / 2, Z = z / 2, x0 = Math.floor(X), y0 = Math.floor(Y), z0 = Math.floor(Z), ax = X - x0, ay = Y - y0, az = Z - z0
    let v = 0
    for (let dz = 0; dz < (az ? 2 : 1); dz++) for (let dy = 0; dy < (ay ? 2 : 1); dy++) for (let dx = 0; dx < (ax ? 2 : 1); dx++)
      v += (dx ? ax : 1 - ax) * (dy ? ay : 1 - ay) * (dz ? az : 1 - az) * C.phi[(z0 + dz) * csl + (y0 + dy) * cn + x0 + dx]
    L.phi[z * sl + y * n + x] += v
  }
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
  const phi = F.phi, gx = (i: number) => -(phi[i + 1] - phi[i - 1]) / (2 * cell), gy = (i: number) => -(phi[i + n] - phi[i - n]) / (2 * cell)
  for (let k = 0; k < bodies.length; k++) {
    const s = bodies[k], x = s.x - ox, y = s.y - oy, fx = (x + half) / cell, fy = (y + half) / cell, x0 = Math.floor(fx), y0 = Math.floor(fy)
    if (x0 < 1 || y0 < 1 || x0 >= n - 2 || y0 >= n - 2) { const dx = cx - x, dy = cy - y, r = Math.hypot(dx, dy) || 1, a = g * M * Math.exp(-r * Math.sqrt(lose)) / (r * r); out[2 * k] = a * dx / r; out[2 * k + 1] = a * dy / r; continue }
    const wx = fx - x0, wy = fy - y0, o = y0 * n + x0, a = (1 - wx) * (1 - wy), b = wx * (1 - wy), cc = (1 - wx) * wy, d = wx * wy
    out[2 * k] = a * gx(o) + b * gx(o + 1) + cc * gx(o + n) + d * gx(o + n + 1); out[2 * k + 1] = a * gy(o) + b * gy(o + 1) + cc * gy(o + n) + d * gy(o + n + 1)
  }
  return out
}
