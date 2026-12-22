/*
 * THE FILM'S GALAXIES (implementation/physics.ray/Video.ray, Simulation.ray), LAID AS THEY WERE AND MOVED BY THESE RULES.
 *
 * The Milky Way laid from what is measured of it (data/milkyway-*): Bland-Hawthorn & Gerhard 2016's thin and thick discs round
 * the hole where the bar stands, Sormani et al. 2022's bar at 27° to the Sun's line, Hou & Han 2014's five arms with Reid et
 * al. 2019's widths, the old stars tracing two of them at Drimmel's contrast, the young along all five, half in clusters, and
 * the dust along each arm's inner edge (Vallée 2014) - or, for the films that are not "measured", the plain exponential disc
 * and bulge. Andromeda from Geehan et al. 2006, seen at 77°, its long axis at 38°.
 *
 * Every star then moves as these rules move a body: pulled by what its galaxy's baryons deliver, Newton's (derivations/G.md,
 * gravity.newton) - the mass inside its radius over the radius squared - launched circling at that pull with the stir that is
 * measured (σ_R), and integrated tick by tick. Two galaxies pull each other, and every star, the same way. Nothing holds a
 * galaxy together but its own stars: where the rules give no flat curve, the outer disc circles slower than it is seen to.
 */
import type { Ink2D } from './Looks.ts'
const G = 4.30091e-6 // kpc (km/s)² per sun
export const PER_KPC = 6 / 2.6, KMS_PER_KPC_MYR = 1.0227e-3
export type Star = { x: number, y: number, vx: number, vy: number, tag: number, g: number, m: number }
export type Laid = { stars: Star[], galaxies: { x: number, y: number, vx: number, vy: number, mass: number, edge: number }[], sun: number }
export const rng = (seed: number) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
export const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(Math.max(1e-12, r()))) * Math.cos(2 * Math.PI * r())
/** An exponential disc's radius, drawn: R = -Rd ln(u1 u2) is a gamma(2) draw, the surface density's own. */
export const expR = (r: () => number, Rd: number) => -Rd * Math.log(Math.max(1e-12, r() * r()))
const MW = { thin: [3.5, 2.6], thick: [.6, 2], bar: 1.83, barAngle: 27, hole: 4.688, sun: 8.2, circling: 238, sigma: [[35, 14], [50, 7.5], [10, 14]],
  arms: [[3.27, 38.5, 9.87, 0, 0], [4.29, 189, 10.51, 0, 1], [3.58, 215.2, 10.01, 0, 0], [3.98, 320.1, 8.14, 0, 1], [8.16, 50.6, 2.71, 140, 0]], width: [.336, .036, 8.15], contrast: 1.32, dust: .342 }
const M31 = { disc: 8.4, Rd: 5.4, bulge: 3.3, bulgeScale: .61, inclination: 77, angle: 38 }

/** One galaxy's stars, in kpc about its middle; tags as the film had them: 0 old disc, 1 bulge or bar, 2 young (clusters), 4 young, 6 dust. */
function layGalaxy(which: 'milkyway' | 'milkyway.measured' | 'andromeda' | 'andromeda.measured', n: number, r: () => number) {
  const out: { x: number, y: number, tag: number, m: number, sigma: number[] }[] = []
  if (which.startsWith('milkyway')) {
    const discs = MW.thin[0] + MW.thick[0], total = discs + MW.bar
    if (which === 'milkyway') {
      for (let i = 0; i < n; i++) {
        if (r() < MW.bar / total) { const u = r(), a = .6 * Math.sqrt(u) / (1 - Math.sqrt(u)), t = 2 * Math.PI * r(); if (a < 6) out.push({ x: a * Math.cos(t), y: a * Math.sin(t), tag: 1, m: 1, sigma: MW.sigma[1] }) }
        else { const R = expR(r, MW.thin[1]), t = 2 * Math.PI * r(); out.push({ x: R * Math.cos(t), y: R * Math.sin(t), tag: 0, m: 1, sigma: MW.sigma[0] }) }
      }
    } else {
      const young = Math.round(.1 * n), dust = Math.round(.1 * n), old = n - young - dust, beta = (90 - MW.barAngle) * Math.PI / 180
      const armAt = (k: number, along: number) => { const [R0, th0, psi] = MW.arms[k], th = th0 + along, R = R0 * Math.exp((th - th0) * Math.PI / 180 * Math.tan(psi * Math.PI / 180)); return [R, th * Math.PI / 180] }
      // where the old stars lie: a disc, or one of the two arms the old stars trace, at their contrast over the disc between
      for (let i = 0; i < old; i++) {
        const u = r()
        if (u < MW.bar / total) { // the bar: long, narrow, at its angle; the X-shaped bulge in its middle (Sormani et al.'s scales)
          const along = gauss(r) * (r() < .7 ? .49 : 2.2), across = gauss(r) * (r() < .7 ? .39 : .5), x = along * Math.cos(beta) - across * Math.sin(beta), y = along * Math.sin(beta) + across * Math.cos(beta)
          out.push({ x, y, tag: 1, m: 1, sigma: MW.sigma[1] }); continue
        }
        const thick = r() < MW.thick[0] / discs, Rd = thick ? MW.thick[1] : MW.thin[1]
        let R = 0; do { R = expR(r, Rd) } while (r() > Math.exp(-MW.hole / Math.max(.01, R)))
        let t = 2 * Math.PI * r()
        if (!thick && r() < (MW.contrast - 1) / MW.contrast) { const k = r() < .5 ? 1 : 3, [R0, th0, psi] = MW.arms[k], th = th0 * Math.PI / 180 + Math.log(Math.max(R, R0) / R0) / Math.tan(psi * Math.PI / 180); t = th + gauss(r) * (MW.width[0] + MW.width[1] * (R - MW.width[2])) / Math.max(1, R) }
        // the Sun's line is the y axis (theta 90° in Hou & Han's frame): the frame's x towards the Sun is theta 270°
        out.push({ x: R * Math.cos(t), y: R * Math.sin(t), tag: 0, m: 1, sigma: thick ? MW.sigma[1] : MW.sigma[0] })
      }
      // the young, on all five arms: half in clusters of 50 within .1 kpc; the dust along each arm's inner edge
      const onArm = (inward: number, tag: number, count: number, clustered: boolean) => {
        for (let i = 0; i < count;) {
          const k = Math.floor(r() * 5), end = MW.arms[k][3] || 400, along = r() * end, [R, th] = armAt(k, along); if (R > 16 || R < 2.5) continue
          const w = Math.max(.15, MW.width[0] + MW.width[1] * (R - MW.width[2])), group = clustered ? 50 : 1
          for (let j = 0; j < group && i < count; j++, i++) { const off = clustered ? gauss(r) * .1 : gauss(r) * w, rr = R - inward + off, tt = th + (clustered ? gauss(r) * .1 / R : 0); out.push({ x: rr * Math.cos(tt), y: rr * Math.sin(tt), tag, m: 0, sigma: MW.sigma[2] }) }
        }
      }
      onArm(0, 2, Math.round(young / 2), true); onArm(0, 4, young - Math.round(young / 2), false); onArm(MW.dust, 6, dust, false)
      // turned so the Sun (theta 90°) sits on the frame's -x axis, where the film kept it
      for (const s of out) { const x = s.x, y = s.y; s.x = -y; s.y = x }
    }
  } else {
    const total = M31.disc + M31.bulge, young = which === 'andromeda.measured' ? Math.round(.1 * n) : 0
    for (let i = 0; i < n - young; i++) {
      if (r() < M31.bulge / total) { const u = r(), a = M31.bulgeScale * Math.sqrt(u) / (1 - Math.sqrt(u)), t = 2 * Math.PI * r(); if (a < 8) out.push({ x: a * Math.cos(t), y: a * Math.sin(t), tag: 1, m: 1, sigma: [60, 10] }) }
      else { const R = expR(r, M31.Rd), t = 2 * Math.PI * r(); out.push({ x: R * Math.cos(t), y: R * Math.sin(t), tag: 0, m: 1, sigma: [35, 14] }) }
    }
    // its young stars and dust, as its ultraviolet and far infrared show them: the ring at 10 kpc and the inner one at 5
    for (let i = 0; i < young; i++) { const R = (r() < .75 ? 10 : 5) + gauss(r) * .6, t = 2 * Math.PI * r(); out.push({ x: R * Math.cos(t), y: R * Math.sin(t), tag: r() < .5 ? 4 : 6, m: 0, sigma: [10, 14] }) }
  }
  return out
}
/*
 * NEWTON OVER THE WHOLE DISC, every star a body of its own: the mass is laid on a mesh (cloud in cell), and the pull is that
 * mesh against -G m / √(d² + ε²) - the derived law (gravity.newton), softened over a cell - summed by Fourier transform on a
 * mesh twice as wide, so nothing wraps; a star off the mesh is pulled by the mesh's whole mass at its middle.
 */
const MESH = 128
function fft(re: Float64Array, im: Float64Array, n: number, inverse: boolean) {
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t } }
  for (let len = 2; len <= n; len <<= 1) { const a = (inverse ? 2 : -2) * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a)
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const p = i + k, q = p + len / 2, tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr } } }
}
function fft2(re: Float64Array, im: Float64Array, n: number, inverse: boolean) {
  const r = new Float64Array(n), m = new Float64Array(n)
  for (let y = 0; y < n; y++) { const o = y * n; r.set(re.subarray(o, o + n)); m.set(im.subarray(o, o + n)); fft(r, m, n, inverse); re.set(r, o); im.set(m, o) }
  for (let x = 0; x < n; x++) { for (let y = 0; y < n; y++) { r[y] = re[y * n + x]; m[y] = im[y * n + x] } fft(r, m, n, inverse); for (let y = 0; y < n; y++) { re[y * n + x] = r[y]; im[y * n + x] = m[y] } }
  if (inverse) { const k = 1 / (n * n); for (let i = 0; i < n * n; i++) { re[i] *= k; im[i] *= k } }
}
export type Mesh = { half: number, cell: number, kre: Float64Array, kim: Float64Array, g: number }
/** A mesh `half` wide either side of its middle, the law's constant `g` in the units the stars are laid in. */
export function meshOf(half: number, g = G): Mesh {
  const n = 2 * MESH, cell = 2 * half / MESH, eps = cell, kre = new Float64Array(n * n), kim = new Float64Array(n * n)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (x < MESH ? x : x - n) * cell, dy = (y < MESH ? y : y - n) * cell; kre[y * n + x] = -g / Math.sqrt(dx * dx + dy * dy + eps * eps) }
  fft2(kre, kim, n, false); return { half, cell, kre, kim, g }
}
/** Every star's pull, (km/s)² a kpc, from the stars that have mass (only those of galaxy `only`, if given), the mesh's middle at (ox, oy). */
export function pulls(l: Pick<Laid, 'stars'>, mesh: Mesh, only = -1, ox = 0, oy = 0) {
  const n = 2 * MESH, { half, cell } = mesh, re = new Float64Array(n * n), im = new Float64Array(n * n), stars = l.stars, out = new Float64Array(stars.length * 2)
  let M = 0, Mx = 0, My = 0
  for (let k = 0; k < stars.length; k++) { const s = stars[k]; if (!s.m || (only >= 0 && s.g !== only)) continue; const x = s.x - ox, y = s.y - oy; M += s.m; Mx += s.m * x; My += s.m * y
    const fx = (x + half) / cell - .5, fy = (y + half) / cell - .5, x0 = Math.floor(fx), y0 = Math.floor(fy), wx = fx - x0, wy = fy - y0
    if (x0 < 0 || y0 < 0 || x0 >= MESH - 1 || y0 >= MESH - 1) continue
    const o = y0 * n + x0; re[o] += s.m * (1 - wx) * (1 - wy); re[o + 1] += s.m * wx * (1 - wy); re[o + n] += s.m * (1 - wx) * wy; re[o + n + 1] += s.m * wx * wy }
  fft2(re, im, n, false)
  const kre = mesh.kre, kim = mesh.kim; for (let i = 0; i < n * n; i++) { const a = re[i], b = im[i]; re[i] = a * kre[i] - b * kim[i]; im[i] = a * kim[i] + b * kre[i] }
  fft2(re, im, n, true)
  // the pull on the mesh's own points, then each star's from the four round it
  const gx = new Float64Array(MESH * MESH), gy = new Float64Array(MESH * MESH)
  for (let y = 1; y < MESH - 1; y++) for (let x = 1; x < MESH - 1; x++) { gx[y * MESH + x] = -(re[y * n + x + 1] - re[y * n + x - 1]) / (2 * cell); gy[y * MESH + x] = -(re[(y + 1) * n + x] - re[(y - 1) * n + x]) / (2 * cell) }
  const cx = M ? Mx / M : 0, cy = M ? My / M : 0
  for (let k = 0; k < stars.length; k++) {
    const s = stars[k], x = s.x - ox, y = s.y - oy, fx = (x + half) / cell - .5, fy = (y + half) / cell - .5, x0 = Math.floor(fx), y0 = Math.floor(fy)
    if (x0 < 1 || y0 < 1 || x0 >= MESH - 2 || y0 >= MESH - 2) { const dx = cx - x, dy = cy - y, r = Math.hypot(dx, dy) || 1, a = mesh.g * M / (r * r); out[2 * k] = a * dx / r; out[2 * k + 1] = a * dy / r; continue }
    const wx = fx - x0, wy = fy - y0, o = y0 * MESH + x0, a = (1 - wx) * (1 - wy), b = wx * (1 - wy), c = (1 - wx) * wy, d = wx * wy
    out[2 * k] = a * gx[o] + b * gx[o + 1] + c * gx[o + MESH] + d * gx[o + MESH + 1]; out[2 * k + 1] = a * gy[o] + b * gy[o + 1] + c * gy[o + MESH] + d * gy[o + MESH + 1]
  }
  return out
}
/** The galaxies of a film, laid, and set going. */
export function lay(film: string, n = 60000, seed = 7): Laid & { meshes: Mesh[], pull?: Float64Array } {
  const r = rng(seed), stars: Star[] = [], galaxies: Laid['galaxies'] = [], launch: { k: number, sigma: number[], m: number, sense: number, at: number[], v: number[], ci: number }[] = []
  const edge = film.startsWith('andromeda') ? 25 : 16.5
  const add = (which: Parameters<typeof layGalaxy>[0], at: number[], v: number[], tilt = 0, count = n) => {
    const sense = which.startsWith('milkyway') ? -1 : 1, laid = layGalaxy(which, count, r).filter(s => Math.hypot(s.x, s.y) < (which.startsWith('andromeda') ? 25 : 16.5))
    const massOf = which.startsWith('milkyway') ? (MW.thin[0] + MW.thick[0] + MW.bar) * 1e10 : (M31.disc + M31.bulge) * 1e10, old = laid.filter(s => s.m > 0).length, g = galaxies.length
    galaxies.push({ x: at[0], y: at[1], vx: v[0], vy: v[1], mass: massOf, edge: which.startsWith('andromeda') ? 25 : 16.5 })
    const ci = Math.cos(tilt * Math.PI / 180)
    for (const s of laid) { launch.push({ k: stars.length, sigma: s.sigma, m: s.m, sense, at, v, ci }); stars.push({ x: at[0] + s.x, y: at[1] + s.y * ci, vx: 0, vy: 0, tag: s.tag, g, m: s.m ? massOf / old : 0 } as Star) }
  }
  if (film.startsWith('collision')) {
    // the two whole bodies where the old film handed them over (collision.orbit): 95 kpc apart, closing at 201 km/s and 27 across - about their middle
    const m1 = (MW.thin[0] + MW.thick[0] + MW.bar), m2 = M31.disc + M31.bulge, sep = [59.63, 74.21], vel = [-200.83, -26.56], f1 = m2 / (m1 + m2), f2 = m1 / (m1 + m2)
    add(film.endsWith('measured') ? 'milkyway.measured' : 'milkyway', [-sep[0] * f1, -sep[1] * f1], [-vel[0] * f1, -vel[1] * f1], 0, Math.round(n / 2))
    add(film.endsWith('measured') ? 'andromeda.measured' : 'andromeda', [sep[0] * f2, sep[1] * f2], [vel[0] * f2, vel[1] * f2], 0, Math.round(n / 2))
  } else add(film as Parameters<typeof layGalaxy>[0], [0, 0], [0, 0])
  // the Sun: a star 8.2 kpc out on the Milky Way's -x side
  let sun = -1
  if (film.startsWith('milkyway') || film.startsWith('collision')) { const g = galaxies[0]; sun = stars.length; launch.push({ k: sun, sigma: [0, 1], m: 0, sense: -1, at: [g.x, g.y], v: [g.vx, g.vy], ci: 1 }); stars.push({ x: g.x - MW.sun, y: g.y, vx: 0, vy: 0, tag: 0, g: 0, m: 0 } as Star) }
  const l = { stars, galaxies, sun, meshes: galaxies.map(g => meshOf(1.25 * g.edge)) }
  // set going: each star circling at its own galaxy's pull where it is (the mesh's, not a guess), less the drift of the stir that is measured
  const own = galaxies.map((g, i) => pulls(l, meshOf(1.25 * g.edge), i, g.x, g.y))
  for (const q of launch) {
    const s = stars[q.k], g = galaxies[s.g], x = s.x - q.at[0], y = (s.y - q.at[1]) / q.ci, R = Math.max(.05, Math.hypot(x, y)), a = own[s.g], ar = -(a[2 * q.k] * x + a[2 * q.k + 1] * y / q.ci) / R
    const vc = Math.sqrt(Math.max(0, ar * R)), sR = q.k === sun ? 0 : q.sigma[0] * Math.exp(-(R - MW.sun) / q.sigma[1]) * (q.m ? 1 : .3)
    const sp = Math.min(sR, .7 * vc), vphi = Math.sqrt(Math.max(0, vc * vc - sp * sp)) + (sp ? gauss(r) * sp / Math.SQRT2 : 0), vr = sp ? gauss(r) * sp : 0, ux = x / R, uy = y / R
    s.vx = g.vx + vr * ux - q.sense * vphi * uy; s.vy = g.vy + (vr * uy + q.sense * vphi * ux) * q.ci
  }
  return l
}
/** A tick of `dt` Myr, leapfrog: every star kicked by every galaxy's pull (each on a mesh that goes with it), drifted, kicked again. */
export function step(l: ReturnType<typeof lay>, dt: number) {
  const k = dt * KMS_PER_KPC_MYR, all = () => { const out = new Float64Array(l.stars.length * 2); l.galaxies.forEach((g, i) => { const p = pulls(l, l.meshes[i], i, g.x, g.y); for (let j = 0; j < out.length; j++) out[j] += p[j] }); return out }
  if (!l.pull) l.pull = all()
  l.stars.forEach((s, i) => { s.vx += l.pull![2 * i] * k / 2; s.vy += l.pull![2 * i + 1] * k / 2; s.x += s.vx * k; s.y += s.vy * k })
  // where each galaxy is now: the middle of its stars within its own reach of where it was (its own mesh goes with it)
  l.galaxies.forEach((g, gi) => { let x = 0, y = 0, m = 0; for (const s of l.stars) if (s.g === gi && s.m && Math.hypot(s.x - g.x, s.y - g.y) < g.edge) { x += s.x * s.m; y += s.y * s.m; m += s.m } if (m) { g.x = x / m; g.y = y / m } })
  l.pull = all()
  l.stars.forEach((s, i) => { s.vx += l.pull![2 * i] * k / 2; s.vy += l.pull![2 * i + 1] * k / 2 })
}

/*
 * THE SHOT (Video.sky): the camera eases in the logarithm of its reach from one view to another while the film plays from
 * `from_at` to `to_at` of its length; the Sun's star kept on the screen in pixels; the density on GRID x GRID cells, the
 * films that keep young stars drawn as light (Video.light), the tracked stars once a c-bar is wide enough to tell them apart.
 */
export type Shot = { film: string, myr: number, span: number, seconds: number, from_zoom: number, to_zoom: number, from_sun: number, to_sun: number, from_at: number, to_at: number, tilt: number, turn: number, solar?: boolean }
const FPS = 60, FRAMES = 100, BACK = '#07080b', LIGHT_STARS = [.95, 2.4, 3.2]
/** A film's frames as they are made: each star's place in c-bar, and where each galaxy is (its middle and mass), frame by frame. */
type Frame = { xy: Float32Array, galaxies: { x: number, y: number, mass: number }[] }
type Film = { tags?: Int8Array, sun: number, frames: Frame[], asked: number, worker?: Worker, made?: Maker }
const films = new Map<string, Film>()
const smooth = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u) }
/** Laying the stars and stepping them, a frame at a time: what the worker does (sky.worker.ts), and the page where there is none. */
export class Maker {
  readonly laid: ReturnType<typeof lay>; readonly steps: number; readonly shot: Pick<Shot, 'film' | 'myr'>; done = -1
  constructor(shot: Pick<Shot, "film" | "myr">) { this.shot = shot; this.laid = lay(shot.film, shot.film.startsWith('collision') ? 60000 : 100000); this.steps = Math.max(1, Math.ceil(shot.myr / FRAMES / (shot.film.startsWith('collision') ? 4 : 1))) }
  get tags() { return Int8Array.from(this.laid.stars, s => s.tag) }
  next(): Frame {
    if (this.done >= 0) for (let k = 0; k < this.steps; k++) step(this.laid, this.shot.myr / FRAMES / this.steps)
    const xy = new Float32Array(this.laid.stars.length * 2); this.laid.stars.forEach((s, i) => { xy[2 * i] = s.x * PER_KPC; xy[2 * i + 1] = s.y * PER_KPC }); this.done++
    return { xy, galaxies: this.laid.galaxies.map(g => ({ x: g.x, y: g.y, mass: g.mass })) }
  }
}
/** Told when more of a film is made, so what shows it draws again. */
let again = () => { }
export const whenMade = (f: () => void) => { again = f }
/**
 * The film's frame f (of 100), made as it is first asked for: on a page, by a worker of its own, so the page never waits on
 * it - until it is there the latest made stands in, and nothing before the stars are laid; elsewhere, here and now.
 */
function frameOf(shot: Shot, f: number): { frame?: Frame, film: Film } {
  let film = films.get(shot.film)
  if (!film) {
    film = { sun: -1, frames: [], asked: -1 }; films.set(shot.film, film)
    const page = typeof window !== 'undefined' && typeof Worker !== 'undefined'
    if (page) {
      const w = new Worker(new URL('./sky.worker.ts', import.meta.url), { type: 'module' }), it = film; it.worker = w
      w.onmessage = (e: MessageEvent<{ tags?: Int8Array, sun?: number, frame?: Frame }>) => { if (e.data.tags) { it.tags = e.data.tags; it.sun = e.data.sun! } if (e.data.frame) it.frames.push(e.data.frame); again() }
      w.postMessage({ shot: { film: shot.film, myr: shot.myr } })
    } else { const m = new Maker(shot); film.made = m; film.tags = m.tags; film.sun = m.laid.sun }
  }
  if (film.worker) { if (f > film.asked) { film.asked = f + 8; film.worker.postMessage({ upTo: film.asked }) } }
  else while (film.frames.length <= f) film.frames.push(film.made!.next())
  return { frame: film.frames[Math.min(f, film.frames.length - 1)], film }
}
let field: HTMLCanvasElement | OffscreenCanvas | undefined
export function paintSky(shot: Shot, s0: Ink2D, W: number, H: number, i: number) {
  const s = s0 as Ink2D & { translate(x: number, y: number): void, rotate(a: number): void }
  s.globalAlpha = 1; s.fillStyle = BACK; s.fillRect(0, 0, W, H)
  // past its length the film goes on: the camera stays as the shot ends, the galaxies go on moving
  const n = Math.round(shot.seconds * FPS)
  const t = n > 1 ? i / (n - 1) : 0, e = smooth(t), u = (shot.from_at + (shot.to_at - shot.from_at) * t) * (FRAMES - 1), f0 = Math.floor(u), f1 = f0 + 1, w = u - f0
  const a = frameOf(shot, f0), b = frameOf(shot, f1), film = a.film
  if (!a.frame || !film.tags) { s.fillStyle = '#8a90a0'; s.font = '28px ui-sans-serif, system-ui, sans-serif'; s.textAlign = 'center'; s.fillText('laying the stars…', W / 2, H / 2); return }
  const A = a.frame, B = b.frame ?? A, at = (k: number, c: number) => A.xy[2 * k + c] + w * (B.xy[2 * k + c] - A.xy[2 * k + c]), tags = film.tags
  const ez = shot.from_zoom < 1 ? 1 - (1 - smooth(t / .6)) * (1 - smooth(t / .6)) : e, across = Math.exp(Math.log(shot.from_zoom) + (Math.log(shot.to_zoom) - Math.log(shot.from_zoom)) * ez), px = H / across
  const sun = film.sun, sx = sun >= 0 ? at(sun, 0) : 0, sy = sun >= 0 ? at(sun, 1) : 0
  // the film follows its galaxies' middle (the old films' camera), the Sun eased off the screen's middle in pixels
  let mx = 0, my = 0, mm = 0; for (const g of A.galaxies) { mx += g.x * g.mass; my += g.y * g.mass; mm += g.mass } mx = mx / mm * PER_KPC; my = my / mm * PER_KPC
  if (shot.film.startsWith('collision')) { mx = 0; my = 0 }
  const look = sun >= 0 ? shot.from_sun + (shot.to_sun - shot.from_sun) * e : 0, away = sun >= 0 ? (1 - look) * (H / shot.to_zoom) / px : 1
  let cx = mx + (sx - mx) * (1 - away), cy = my + (sy - my) * (1 - away); const ci = Math.cos(shot.tilt * Math.PI / 180)
  const LAST = 2.1 * (1.52368 * 1.0934 + 1.00037), pxs = H / LAST * (shot.from_zoom / across)
  if (shot.solar && sun >= 0) { cx -= -1.00037 * pxs / px }
  s.save(); s.translate(W / 2, H / 2); s.rotate(-shot.turn * Math.PI / 180)
  // the density, and for the measured films the young and the dust: counted on the grid about the film's middle
  const GRID = shot.span > 100 ? 512 : 256, span = shot.span, cs = 2 * span / GRID, D = new Float32Array(GRID * GRID), Y = new Float32Array(GRID * GRID), U = new Float32Array(GRID * GRID), lit = shot.film.endsWith('measured')
  for (let k = 0; k < tags.length; k++) { const gx = Math.floor((at(k, 0) - mx + span) / cs), gy = Math.floor((at(k, 1) - my + span) / cs); if (gx < 0 || gy < 0 || gx >= GRID || gy >= GRID) continue; const c = gy * GRID + gx, tg = tags[k]; if (tg === 6) U[c]++; else if (lit && (tg === 2 || tg === 4)) Y[c]++; else D[c]++ }
  const scale = 1e6 / tags.length; if (lit) for (const X of [D, Y, U]) { const b = X.slice(); for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { let v = 0; for (let j = -1; j <= 1; j++) for (let i2 = -1; i2 <= 1; i2++) { const xx = x + i2, yy = y + j; if (xx >= 0 && yy >= 0 && xx < GRID && yy < GRID) v += b[yy * GRID + xx] } X[y * GRID + x] = v / 9 * scale } }
  // the brightest cell of a million stars is what the old films scaled by; of fewer, a lone crowded cell would stand for it, so the top is taken where the brightest 0.3% of the lit cells begin
  const topOf = (X: Float32Array) => { const v = Array.from(X).filter(x => x > 0).sort((a, b) => a - b); return v.length ? v[Math.floor(.997 * (v.length - 1))] : 0 }
  const top = topOf(D), ytop = topOf(Y), utop = topOf(U)
  const side = cs * px + .6, x0 = (mx - span - cx) * px, y0 = -(my + span - cy) * px * ci
  if (lit) {
    if (!field || field.width !== GRID) field = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(GRID, GRID) : typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: GRID, height: GRID }) : undefined
    const g = field?.getContext('2d') as CanvasRenderingContext2D | null | undefined
    if (g && field) {
      const img = g.createImageData(GRID, GRID), lt = Math.log(1 + top)
      for (let row = 0; row < GRID; row++) for (let gx = 0; gx < GRID; gx++) {
        const c = (GRID - 1 - row) * GRID + gx, o = Math.min(1, Math.log(1 + D[c]) / lt), y = ytop ? Math.min(1, Math.sqrt(Y[c] / ytop)) : 0, lo = Math.sqrt(o) * o, hii = Math.max(0, (y - .7) / .3), dim = 1 - .7 * (utop ? Math.min(1, Math.sqrt(U[c] / utop)) : 0), q = 4 * (row * GRID + gx)
        img.data[q] = Math.min(255, dim * (lo * (130 + 125 * o) + 95 * y * y + 110 * hii)); img.data[q + 1] = Math.min(255, dim * (lo * (140 + 85 * o) + 120 * y * y + 25 * hii)); img.data[q + 2] = Math.min(255, dim * (lo * (175 - 55 * o) + 165 * y * y + 70 * hii)); img.data[q + 3] = 255
      }
      g.putImageData(img, 0, 0)
      const fade = Math.min(1, Math.max(0, (90 - side) / 50)), sc = s as unknown as CanvasRenderingContext2D, was = sc.globalCompositeOperation
      sc.globalCompositeOperation = 'lighter'; sc.imageSmoothingEnabled = true
      s.globalAlpha = .9 * fade; s.drawImage(field as CanvasImageSource, x0, y0, 2 * span * px, 2 * span * px * ci)
      sc.globalCompositeOperation = was
    }
  } else {
    s.globalAlpha = Math.min(1, Math.max(0, (24 - side) / 14)); const half = W / 2 + side
    for (let gy = 0; gy < GRID; gy++) { const y = (my - span + (gy + .5) * cs - cy) * px * ci; if (Math.abs(y) > half) continue
      for (let gx = 0; gx < GRID; gx++) { const v = D[gy * GRID + gx]; if (!v) continue; const x = (mx - span + (gx + .5) * cs - cx) * px; if (Math.abs(x) > half) continue
        const k = Math.min(1, Math.log(1 + v * scale) / Math.log(1 + top * scale)); s.fillStyle = `rgb(${Math.round(40 + 215 * k * k)},${Math.round(60 + 190 * k)},${Math.round(110 + 145 * Math.min(1, 1.6 * k))})`; s.fillRect(x - side / 2, -y - side * ci / 2, side, side * ci + .6) } }
  }
  // the tracked stars
  if (px > (lit ? 6 : 12)) {
    s.globalAlpha = lit ? Math.min(LIGHT_STARS[0], (px - 6) / 14) : Math.min(.85, (px - 12) / 40); const half = W / 2 + 4
    for (let k = 0; k < tags.length; k++) { const tg = tags[k]; if (tg === 6 || k === sun) continue; const x = (at(k, 0) - cx) * px, y = (at(k, 1) - cy) * px * ci; if (Math.abs(x) > half || Math.abs(y) > half) continue
      s.fillStyle = tg >= 4 ? '#d4e6ff' : tg === 1 || tg === 3 ? '#ffd9a0' : tg === 2 ? '#ffc7e0' : '#dfe8ff'; const sz = lit ? (tg >= 4 ? LIGHT_STARS[2] : LIGHT_STARS[1]) : 2.4; s.fillRect(x - sz / 2, -y - sz / 2, sz, sz) }
  }
  // the inner planets the shot opens on (after solar.inner): Kepler's orbits, which these rules give (gravity.newton), shrinking into the Sun
  if (shot.solar && sun >= 0) {
    const gone = 1 - smooth(e / .3)
    if (gone > .004) {
      const AU = [.3871, .72333, 1.00037, 1.52368], ECC = [.20563, .00676, .01704, .09331], INK = ['#9a9a9a', '#e8d3a0', '#4a90e2', '#c1440e']
      const ax = (sx - cx) * px, ay = (sy - cy) * px * ci, earth = [0, 0]
      AU.forEach((a, k) => { const e2 = ECC[k], b = a * Math.sqrt(1 - e2 * e2), phase = k * 1.9
        s.globalAlpha = .85 * gone; s.strokeStyle = INK[k]; s.lineWidth = 2; s.beginPath(); for (let j = 0; j <= 96; j++) { const E = j / 96 * 2 * Math.PI, X = ax + (a * (Math.cos(E) - e2) - earth[0]) * pxs, Yv = ay + (b * Math.sin(E) - earth[1]) * pxs; j ? s.lineTo(X, -Yv) : s.moveTo(X, -Yv) } s.stroke()
        const P = k === 2 ? 0 : phase, X = ax + (a * (Math.cos(P) - e2) - earth[0]) * pxs, Yv = ay + (b * Math.sin(P) - earth[1]) * pxs
        s.globalAlpha = gone; s.lineWidth = 2.5; s.beginPath(); s.arc(X, -Yv, 13, 0, 7); s.stroke(); s.fillStyle = '#000000'; s.beginPath(); s.arc(X, -Yv, 2.5, 0, 7); s.fill() })
    }
  }
  if (sun >= 0) {
    const x = (sx - cx) * px, y = (sy - cy) * px * ci, big = shot.from_zoom < 1 ? 1 - smooth(e * 3) : 0
    s.globalAlpha = 1; s.fillStyle = '#ffd23f'; s.beginPath(); s.arc(x, -y, 4 * (1 - big), 0, 7); s.fill()
    if (big > 0) { s.globalAlpha = big; s.strokeStyle = '#e0a526'; s.lineWidth = 3; s.beginPath(); s.arc(x, -y, 26, 0, 7); s.stroke() }
  }
  s.globalAlpha = 1; s.restore()
}
