/*
 * THE VIDEO'S SECOND AND THIRD SCENES (Video.ray: to_source, to_solar, lattice, planets), AT THESE RULES.
 *
 * video.to-source opens on the last frame of video.transport - the S.v film's line as the rules left it after its ten
 * lanes: the source on point 1, its rays at -9 and -5 going left and 3 and 7 going right (session/Films.ts film.transport,
 * read through session/Strip.ts) - and the lattice grows round the source: the plane, then space, the camera turning. The
 * rays go on a cell a tick, and the source lights its ways again as its plan has it (+- then four ticks dark).
 * video.to-solar: that source is the Earth; the lattice fades, the rays stream out faster, and the camera draws back until
 * the Sun and the inner planets are round it - on the orbits the rules give them (gravity.newton: Kepler's, data/solar-inner).
 */
import type { Ink2D } from './Looks.ts'

const FPS = 60, NEUTRAL = '140,147,168', SOURCE = '74,168,235', BACK = '#08090d', PLANET_INK = ['#9a9a9a', '#e8d3a0', '#4a90e2', '#c1440e']
/* the S.v film's last lane, and its emission plan */
const LANE = { points: Array.from({ length: 21 }, (_, i) => i - 10), sides: [{ at: -9, sign: -1 }, { at: -5, sign: -1 }, { at: 3, sign: 1 }, { at: 7, sign: 1 }], sources: [1] }, PLAN = [1, 0, 0, 0, 1], CENTRE = 0
/* the S.v band's place on the frame and the strip's padding; a lane held 76 frames (video.transport) */
const STRIP_TOP = 570, STRIP_TALL = 300, INK_TOP = 36, PAD = 12, PER = Math.floor(14 * FPS / 11), LANES = 10
const smooth = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u) }

/** Video.look: where the S.v film ends on the screen - [source x, line y, pixels a cell, the source, the line's ends in cells from it]. */
function look(width: number) {
  let lo = Infinity, hi = -Infinity
  for (const sd of LANE.sides) { lo = Math.min(lo, sd.at, sd.at + sd.sign); hi = Math.max(hi, sd.at, sd.at + sd.sign) }
  for (const p of LANE.sources) { lo = Math.min(lo, p - 1); hi = Math.max(hi, p + 1) }
  const ext = Math.max(CENTRE - lo, hi - CENTRE) + .4, lanew = width - 2 * PAD, cell = lanew / (2 * ext + 1), mid = PAD + lanew / 2, src = LANE.sources[0], x0 = mid + (src - CENTRE) * cell
  return [x0, STRIP_TOP + INK_TOP + (STRIP_TALL - INK_TOP) / 2, cell, src, (PAD - x0) / cell, (width - PAD - x0) / cell]
}
const seen = (p: number[], yaw: number, pitch: number, ox: number, oy: number, cell: number) => {
  const x1 = p[0] * Math.cos(yaw) - p[2] * Math.sin(yaw), z1 = p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw), y1 = p[1] * Math.cos(pitch) - z1 * Math.sin(pitch), z2 = p[1] * Math.sin(pitch) + z1 * Math.cos(pitch), f = 60 / (60 + z2)
  return [ox + cell * f * x1, oy - cell * f * y1, f]
}
function arrow(s: Ink2D, x: number, y: number, ux: number, uy: number, cell: number, a: number) {
  const HEADW = Math.max(7, Math.min(12, cell * .2)), REACH = cell * .25, BAR = Math.max(2.5, Math.min(4.5, cell * .075)), BASE = HEADW * .45, TIP = HEADW * .55, LEN = REACH - BASE, SEEN = TIP - BAR / .84
  s.lineWidth = BAR; s.strokeStyle = `rgba(${NEUTRAL},${.32 * a})`; s.beginPath(); s.moveTo(x - ux * (BASE + LEN), y - uy * (BASE + LEN)); s.lineTo(x - ux * BASE, y - uy * BASE); s.stroke()
  s.strokeStyle = `rgba(${NEUTRAL},${a})`; s.beginPath(); s.moveTo(x, y); s.lineTo(x + ux * (SEEN + LEN), y + uy * (SEEN + LEN)); s.stroke()
  s.fillStyle = `rgba(${NEUTRAL},${.97 * a})`; s.beginPath(); s.moveTo(x + ux * TIP, y + uy * TIP); s.lineTo(x - ux * BASE - uy * HEADW * .42, y - uy * BASE + ux * HEADW * .42); s.lineTo(x - ux * BASE + uy * HEADW * .42, y - uy * BASE - ux * HEADW * .42); s.fill()
}
/** The k-th of a point's eight ways: on the plane SQUARE8's, in space BCC8's, `space` of the way between. */
function way(k: number, space: number) {
  const q = Math.floor(k / 2), o = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]][k], b = [[.5, .5], [-.5, .5], [-.5, -.5], [.5, -.5]][q], bz = k % 2 === 0 ? .5 : -.5
  return [o[0] + (b[0] - o[0]) * space, o[1] + (b[1] - o[1]) * space, bz * space]
}
/** Video.lattice: the lattice round the one source, its rays, and the source (or, as it becomes the Earth, a point). */
function lattice(s: Ink2D, L: number[], grow: number, ticks: number, fade: number, earth: number, ox: number, oy: number, cell: number, rays: number, denseFrom: number, far: number) {
  const plane = smooth((grow - .25) / .3), space = smooth((grow - .55) / .35), yaw = .55 * space, pitch = .42 * space, src = L[3], lo = L[4], hi = L[5], R = 7, a = R * plane, b = R * space
  const pt = (p: number[]) => seen(p, yaw, pitch, ox, oy, cell)
  const line = (p: number[], q: number[], al: number) => { if (al <= .004) return; const P = pt(p), Q = pt(q); s.strokeStyle = `rgba(${NEUTRAL},${.16 * al})`; s.lineWidth = 1; s.beginPath(); s.moveTo(P[0], P[1]); s.lineTo(Q[0], Q[1]); s.stroke() }
  const dot = (p: number[], al: number) => { if (al <= .004) return; const P = pt(p); s.fillStyle = `rgba(${NEUTRAL},${.6 * al})`; s.beginPath(); s.arc(P[0], P[1], 2.6 * P[2], 0, 7); s.fill() }
  const ilo = Math.round(Math.min(...LANE.points) - src), ihi = Math.round(Math.max(...LANE.points) - src)
  for (let j = -R; j <= R; j++) for (let l = -R; l <= R; l++) {
    const vis = fade * Math.min(1, Math.max(0, a + 1 - Math.abs(j))) * Math.min(1, Math.max(0, b + 1 - Math.abs(l))); if (vis <= .004) continue
    line([lo, j, l], [hi, j, l], vis); for (let i = ilo; i <= ihi; i++) dot([i, j, l], vis)
    if (space > .01 && j < R && l < R) for (let i = ilo; i < ihi; i++) dot([i + .5, j + .5, l + .5], vis * space)
  }
  for (let i = ilo; i <= ihi; i++) {
    for (let l = -R; l <= R; l++) line([i, -a, l], [i, a, l], fade * plane * Math.min(1, Math.max(0, b + 1 - Math.abs(l))))
    for (let j = -R; j <= R; j++) line([i, j, -b], [i, j, b], fade * space * Math.min(1, Math.max(0, a + 1 - Math.abs(j))))
  }
  const T = Math.floor(ticks)
  const ray = (k: number, r: number, w: number) => { if (w <= .004 || r < 1 || r > far) return; const d = way(k, space), P = pt([d[0] * r, d[1] * r, d[2] * r]), Q = pt([d[0] * (r + .25), d[1] * (r + .25), d[2] * (r + .25)]), len = Math.hypot(Q[0] - P[0], Q[1] - P[1]); if (len > .01) arrow(s, P[0], P[1], (Q[0] - P[0]) / len, (Q[1] - P[1]) / len, len * 4, w * rays * Math.min(1, far - r)) }
  for (const sd of LANE.sides) ray(sd.sign > 0 ? 0 : 4, Math.abs(sd.at - src) + T, 1)
  // the source's own, lit as its plan has it (the S.v film's ten ticks went first), every tick after `denseFrom`
  for (let m = 0; m < T; m++) { const e = m + 1; if (PLAN[(LANES + e) % PLAN.length] || e > denseFrom) for (let k = 0; k < 8; k++) ray(k, 1 + T - e, k % 4 === 0 ? 1 : plane) }
  const P = pt([0, 0, 0]), half = Math.max(9, Math.min(18, cell * .3))
  s.fillStyle = `rgba(${SOURCE},${.14 * (1 - earth)})`; s.fillRect(P[0] - half, P[1] - half, 2 * half, 2 * half)
  s.strokeStyle = `rgba(${SOURCE},${.9 * (1 - earth)})`; s.lineWidth = 1.5; s.strokeRect(P[0] - half, P[1] - half, 2 * half, 2 * half)
  if (earth > 0) { s.fillStyle = `rgba(${SOURCE},${earth})`; s.beginPath(); s.arc(P[0], P[1], 2.6 + 7.4 * earth, 0, 7); s.fill() }
}
export const TO_SOURCE = 4 * FPS, TO_SOLAR = 8 * FPS
/** video.to-source, frame i of 240. */
export function toSource(s: Ink2D, W: number, H: number, i: number) {
  s.globalAlpha = 1; s.fillStyle = BACK; s.fillRect(0, 0, W, H)
  const L = look(W), grow = Math.min(i, TO_SOURCE - 1) / (TO_SOURCE - 1), e = smooth(grow / .3)
  const cam = [L[0] + (W / 2 - L[0]) * e, L[1] + (H / 2 - L[1]) * e, Math.exp(Math.log(L[2]) + (Math.log(95) - Math.log(L[2])) * e)]
  lattice(s, L, grow, Math.min(i, TO_SOURCE - 1) / PER, 1, 0, cam[0], cam[1], cam[2], 1, 1e6, 16)
}
/* the inner planets, on the orbits the rules give them: a, e and the period from data/solar-inner, the scene's stretch of a run */
const SOLAR = { a: [.3871, .72333, 1.00037, 1.52368], e: [.20563, .00676, .01704, .09331], period: [87.9691, 224.69829, 365.46008, 686.9707], from: 160, to: 280, perFrame: 2.65 }
function kepler(k: number, day: number) {
  const a = SOLAR.a[k], e = SOLAR.e[k], M = 2 * Math.PI * day / SOLAR.period[k] + k * 1.9; let E = M; for (let j = 0; j < 8; j++) E = M + e * Math.sin(E)
  return [a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E)]
}
/** video.to-solar, frame i of 480: the source becoming the Earth among the inner planets. */
export function toSolar(s: Ink2D, W: number, H: number, i: number) {
  s.globalAlpha = 1; s.fillStyle = BACK; s.fillRect(0, 0, W, H)
  const t = Math.min(i, TO_SOLAR - 1) / (TO_SOLAR - 1), L = look(W), ticks = (TO_SOURCE - 1 + i) / PER
  const fade = 1 - smooth((t - .05) / .4), rays = 1 - smooth((t - .45) / .35), earth = smooth((t - .3) / .3), e = smooth(t / .92), come = smooth((t - .45) / .35)
  const day = (SOLAR.from + (SOLAR.to - SOLAR.from) * t) * SOLAR.perFrame, where = (k: number) => k < 0 ? [0, 0] : kepler(k, day), E = where(2)
  const reach = Math.max(...SOLAR.a.map((a, k) => a * (1 + SOLAR.e[k]))), last = 2.1 * (reach + Math.hypot(E[0], E[1])), across = Math.exp(Math.log(last / 180) + (Math.log(last) - Math.log(last / 180)) * e), px = H / across
  const X = (x: number) => W / 2 + (x - E[0]) * px, Y = (y: number) => H / 2 - (y - E[1]) * px
  if (fade > .004 || rays > .004) lattice(s, L, 1, ticks + 300 * t * t, fade, earth, X(E[0]), Y(E[1]), 95 * (last / 180) / across, rays, Math.floor(ticks), 16 + 40 * smooth(t / .4))
  for (let k = 0; k < 4; k++) {
    const ink = PLANET_INK[k], isEarth = k === 2
    s.globalAlpha = .85 * come; s.strokeStyle = ink; s.lineWidth = 2; s.beginPath()
    for (let j = 0; j <= 120; j++) { const p = kepler(k, SOLAR.period[k] * j / 120); j ? s.lineTo(X(p[0]), Y(p[1])) : s.moveTo(X(p[0]), Y(p[1])) } s.stroke()
    const P = where(k), x = X(P[0]), y = Y(P[1])
    s.globalAlpha = isEarth ? earth : come; s.strokeStyle = ink; s.lineWidth = 2.5; s.beginPath(); s.arc(x, y, 13, 0, 7); s.stroke()
    s.fillStyle = isEarth ? `rgba(${SOURCE},${1 - come})` : '#000000'; s.beginPath(); s.arc(x, y, isEarth ? 10 * (1 - come) + 2.5 * come : 2.5, 0, 7); s.fill()
  }
  s.globalAlpha = come; s.strokeStyle = '#e0a526'; s.lineWidth = 3; s.beginPath(); s.arc(X(0), Y(0), 26, 0, 7); s.stroke(); s.fillStyle = '#000000'; s.beginPath(); s.arc(X(0), Y(0), 3, 0, 7); s.fill(); s.globalAlpha = 1
}
