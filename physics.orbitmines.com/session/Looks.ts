/*
 * THE OLD FILMS' OWN LOOKS, DRAWN FROM THE WORLD AS IT RUNS. Each picture the repository used to film had a painter of its own
 * (implementation/physics.ray/Panel.ray, Ball.ray, Video.ray, ...): the same painters, ported here, draw the editor's world - the
 * rules as they are now - so a preset looks as its film did and moves as these rules move it.
 *
 *   panel   two squares: on the left what the bodies light above the vacuum, coloured by whose it is; on the right where more
 *           is annihilated than the vacuum annihilates, over the film so far; each body ringed, its path and its nearest and
 *           farthest from the middle drawn (Panel.paint)
 *
 * Whose a lit place is: rays carry no owner, so a place is coloured by each body's share of what reaches it, m / r² - the
 * outflow each body keeps (derivations/G.md, outflow.kept). Above the vacuum: the lit share less the slice's median, which is
 * the vacuum wherever most of the slice is far from the bodies.
 */
import type { Space } from '../physics/Space.ts'
import type { Moment } from './Runner.ts'
import type { SourceSetup } from '../physics/World.ts'
import { GEOMETRIES } from '../physics/Geometry.ts'
import { LOGO } from './logo.ts'
import { curvesPanel, rarPanel, spacePanel, useLaw } from './Galaxies.ts'
import { lawNow, paintSky, type Shot } from './Sky.ts'
import type { Theory } from '../ray/Program.ts'
import { formedPanel, mediumPanel, orbitsPanel } from './Discs.ts'
import { toSolar, toSource } from './Lattice.ts'
import { paintStars, type StarsLook } from './Stars.ts'
import { paintOrbital, type OrbitalLook } from './Orbital.ts'
import { paintSendings, type SendingsLook } from './Sendings.ts'

/** A panel's own numbers: K cells to its unit, a frame every `ticks`, `frames` of them after `burn`, the view (in units) opening from view[0] to view[1] a unit a frame; the colours of each body's field and of its ring. */
export type FilmLook = { kind: 'panel', K: number, ticks: number, frames: number, burn: number, view: [number, number], colours?: string[], rings?: string[] }
  /** The ball a point's exits walk out to, R steps, seen in D dimensions; a step every `per` frames, a frame a tick (Ball.ray). */
  | { kind: 'ball', D: 2 | 3, R: number, per: number, hold: number, geometry: string }
  /** The film's end card (Video.end). */
  | { kind: 'card' }
  /** The galaxy charts (Galaxies.ray), each SPARC galaxy run on these rules. */
  | { kind: 'curves' } | { kind: 'rar' } | { kind: 'space', title: string }
  /** A black hole's shadow, general relativity against these rules, the same mass and camera (G.shadow). */
  | { kind: 'shadow' }
  /** A shot of the galaxy films (Video.sky): the Milky Way, Andromeda and their meeting, laid as measured and moved by the rules' law. */
  | ({ kind: 'sky' } & Shot)
  /** The old films that followed stars (Galaxies.ray): SPARC tracers beside their curves, discs left to themselves, a disc in the rules' own units. */
  | { kind: 'orbits' } | { kind: 'formed' } | { kind: 'medium' }
  /** The video's scenes from one source to the planets (Video.to_source, to_solar), and the whole video, scene after scene. */
  | { kind: 'to-source' } | { kind: 'to-solar' } | { kind: 'video', parts: FilmLook[], frames: number[] }
  /** A world of stars (crowds of one-point bodies), drawn as it runs (Stars.ts). */
  | StarsLook
  /** An orbital as the old renders drew it: the field's polarity round the nucleus, about its axis, r² × it, strobed (Orbital.ts). */
  | OrbitalLook
  /** What each hydrogen nucleus sends over its period, as the two-tone shape it is, all twelve (Sendings.ts). */
  | SendingsLook
/** How big the film was: what a painter draws into, before the stage fits it. */
export const FILM_SIZE: Record<FilmLook['kind'], [number, number]> = { orbital: [1440, 720], sendings: [1440, 720], stars: [1280, 720], panel: [900, 460], ball: [540, 540], card: [2560, 1440], curves: [960, 720], rar: [960, 720], space: [960, 720], shadow: [900, 420], sky: [2560, 1440], orbits: [960, 720], formed: [960, 720], medium: [960, 900], 'to-source': [2560, 1440], 'to-solar': [2560, 1440], video: [2560, 1440] }
/** What a painter draws on: as much of a 2D canvas as the films use. */
export type Ink2D = {
  fillStyle: string | CanvasGradient | CanvasPattern, strokeStyle: string | CanvasGradient | CanvasPattern, lineWidth: number, globalAlpha: number, font: string, textAlign: CanvasTextAlign, textBaseline: CanvasTextBaseline
  fillRect(x: number, y: number, w: number, h: number): void, strokeRect(x: number, y: number, w: number, h: number): void, beginPath(): void, moveTo(x: number, y: number): void, lineTo(x: number, y: number): void
  arc(x: number, y: number, r: number, a: number, b: number): void, drawImage(i: CanvasImageSource, x: number, y: number, w: number, h: number): void, stroke(): void, fill(): void, fillText(t: string, x: number, y: number): void, setLineDash(s: number[]): void, save(): void, restore(): void
}
/** What a film remembers between frames: where each body has been, and what was annihilated over the film so far. */
export class Remembered {
  tick = -1; key = ''; shot = -Infinity
  trails: number[][] = []
  gone?: Float32Array; lastMet?: Float32Array[]; frames = 0
  reset(key: string) { this.key = key; this.tick = -1; this.shot = -Infinity; this.trails = []; this.gone = this.lastMet = undefined; this.frames = 0 }
}
export type FilmInput = { space: Space, moment: Moment, sources: SourceSetup[], memory: Remembered, /** the rules the session runs, which the films move by */ theory?: Theory }

const BACK = '#08090d', SEEN = '#eef0f5', ONE = '#4aa8eb', TWO = '#8bd48b', PAIR = '#eef0f5'
const lg = (v: number, floor: number) => v <= 0 ? 0 : Math.log(1 + v / floor) / Math.log(1 + 1 / floor)
const rgb = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
const mix = (a: string, b: string, f: number) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(v * (1 - f) + y[i] * f)).join(',')})` }
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0 }

/** The points of the plane z = 0, each with its cell in the picture, and how far the picture reaches. */
function slice(space: Space) {
  const { P, at, step } = space, cells: { n: number, x: number, y: number }[] = []; let reach = 1
  for (let n = 0; n < P; n++) { if (Math.abs(at[n * 3 + 2]) > step / 2) continue; const x = Math.round(at[n * 3] / step), y = Math.round(at[n * 3 + 1] / step); cells.push({ n, x, y }); reach = Math.max(reach, Math.abs(x), Math.abs(y)) }
  return { cells, reach }
}
const sliced = new WeakMap<Space, ReturnType<typeof slice>>()
const sliceOf = (space: Space) => { let s = sliced.get(space); if (!s) sliced.set(space, s = slice(space)); return s }

/** Where each body is (the middle of its points, in cells) and what it weighs: as given, or how bright it is times its points. */
export function bodies(space: Space, m: Moment, sources: SourceSetup[]) {
  const n = sources.length, sx = new Float64Array(n), sy = new Float64Array(n), c = new Float64Array(n)
  for (let p = 0; p < m.P; p++) { const k = m.source[p]; if (k >= 0 && k < n) { sx[k] += space.at[p * 3] / space.step; sy[k] += space.at[p * 3 + 1] / space.step; c[k]++ } }
  return sources.map((s, k) => ({ x: c[k] ? sx[k] / c[k] : NaN, y: c[k] ? sy[k] / c[k] : NaN, mass: Math.max(1e-12, c[k] * (Number(s.bright) || 0)) }))
}
/** How lit a point is, of one: the share of its ways with a ray. */
function lit(m: Moment, n: number) { if (m.lit) return m.lit[n]; let v = 0; for (let d = 0; d < m.W; d++) v += m.level === 'field' ? m.rays[n * m.W + d] / 255 : +(m.rays[n * m.W + d] > 0); return v / m.W }

const lawWaiting = (s: Ink2D, W: number, H: number, say: string) => { s.globalAlpha = 1; s.fillStyle = '#08090d'; s.fillRect(0, 0, W, H); s.fillStyle = '#8a90a0'; s.font = '22px ui-sans-serif, system-ui, sans-serif'; s.textAlign = 'center'; s.fillText(say, W / 2, H / 2); s.textAlign = 'left' }
export function paintFilm(look: FilmLook, s: Ink2D, width: number, height: number, input: FilmInput) {
  if (look.kind === 'sendings') return paintSendings(look, s as unknown as CanvasRenderingContext2D, width, height, input.moment.tick)
  if (look.kind === 'orbital') return paintOrbital(look, s as unknown as CanvasRenderingContext2D, width, height, input.space, input.moment, input.sources, input.memory)
  if (look.kind === 'panel') return panel(look, s, width, height, input)
  if (look.kind === 'stars') return paintStars(look, s, width, height, input)
  if (look.kind === 'ball') return ball(look, s, width, height, input.moment.tick)
  if (look.kind === 'card') return card(s, width, height, input.moment.tick)
  if (look.kind === 'curves' || look.kind === 'rar' || look.kind === 'space' || look.kind === 'orbits') {
    // the galaxy panels draw the law the session's rules give; other rules' is worked out first
    const law = lawNow(input.theory); if (!law) return lawWaiting(s, width, height, 'working out the law these rules give…'); if (!(law.G > 0)) return lawWaiting(s, width, height, 'these rules give no pull between bodies, so nothing circles'); useLaw(law)
  }
  if (look.kind === 'curves') return curvesPanel(s, width, height)
  if (look.kind === 'rar') return rarPanel(s, width, height)
  if (look.kind === 'space') return spacePanel(s, width, height, look.title)
  if (look.kind === 'shadow') return shadow(s, width, height)
  if (look.kind === 'sky') return paintSky(look, s, width, height, input.moment.tick, input.theory)
  if (look.kind === 'orbits') return orbitsPanel(s, width, height, input.moment.tick)
  if (look.kind === 'formed') return formedPanel(s, width, height, input.moment.tick)
  if (look.kind === 'medium') return mediumPanel(s, width, height, input.moment.tick)
  if (look.kind === 'to-source') return toSource(s, width, height, input.moment.tick)
  if (look.kind === 'to-solar') return toSolar(s, width, height, input.moment.tick)
  if (look.kind === 'video') { let i = input.moment.tick, k = 0; while (k < look.parts.length - 1 && i >= look.frames[k]) i -= look.frames[k++]; return paintFilm(look.parts[k], s, width, height, { ...input, moment: { ...input.moment, tick: i } }) }
}

const NEUTRAL = '140,147,168', SOURCE = '74,168,235', smooth = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u) }
/** Video.seen: a place turned by yaw and pitch, seen in perspective. */
const seen = (p: number[], yaw: number, pitch: number, ox: number, oy: number, cell: number) => {
  const x1 = p[0] * Math.cos(yaw) - p[2] * Math.sin(yaw), z1 = p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw), y1 = p[1] * Math.cos(pitch) - z1 * Math.sin(pitch), z2 = p[1] * Math.sin(pitch) + z1 * Math.cos(pitch), f = 60 / (60 + z2)
  return [ox + cell * f * x1, oy - cell * f * y1, f]
}
/** Video.arrow: a ray as the strip draws it - the spent bar behind, the bar in front, the head. */
function arrow(s: Ink2D, x: number, y: number, ux: number, uy: number, cell: number, a: number) {
  const HEADW = Math.max(7, Math.min(12, cell * .2)), REACH = cell * .25, BAR = Math.max(2.5, Math.min(4.5, cell * .075)), BASE = HEADW * .45, TIP = HEADW * .55, LEN = REACH - BASE, SEEN = TIP - BAR / .84
  s.lineWidth = BAR; s.strokeStyle = `rgba(${NEUTRAL},${.32 * a})`; s.beginPath(); s.moveTo(x - ux * (BASE + LEN), y - uy * (BASE + LEN)); s.lineTo(x - ux * BASE, y - uy * BASE); s.stroke()
  s.strokeStyle = `rgba(${NEUTRAL},${a})`; s.beginPath(); s.moveTo(x, y); s.lineTo(x + ux * (SEEN + LEN), y + uy * (SEEN + LEN)); s.stroke()
  s.fillStyle = `rgba(${NEUTRAL},${.97 * a})`; s.beginPath(); s.moveTo(x + ux * TIP, y + uy * TIP); s.lineTo(x - ux * BASE - uy * HEADW * .42, y - uy * BASE + ux * HEADW * .42); s.lineTo(x - ux * BASE + uy * HEADW * .42, y - uy * BASE - ux * HEADW * .42); s.fill()
}
type Reached = { at: number[], from: number[] }
const walks = new Map<string, Reached[][]>()
/** Ball.walk: every place first reached at r, and the place it was reached from, along the lattice's exits seen in D dimensions. */
function walk(geometry: string, D: number, R: number) {
  const key = `${geometry}/${D}/${R}`; let shells = walks.get(key); if (shells) return shells
  const seenKeys = new Set<string>(), exits: number[][] = []
  for (const o of GEOMETRIES[geometry].ways) { const v = o.slice(0, D); if (v.every(c => c === 0)) continue; const k = v.join(','); if (!seenKeys.has(k)) { seenKeys.add(k); exits.push(v) } }
  const o = Array(D).fill(0), been = new Set([o.join(',')]); shells = [[{ at: o, from: o }]]
  for (let r = 0; r < R; r++) { const next: Reached[] = []; for (const p of shells.at(-1)!) for (const d of exits) { const q = p.at.map((c, i) => c + d[i]), k = q.join(','); if (!been.has(k)) { been.add(k); next.push({ at: q, from: p.at }) } } shells.push(next) }
  walks.set(key, shells); return shells
}
/** Walking.frame (Ball.ray), frame `f`. */
function ball(look: Extract<FilmLook, { kind: 'ball' }>, s: Ink2D, W: number, H: number, f: number) {
  const shells = walk(look.geometry, look.D, look.R), n = (look.R + 1 + look.hold) * look.per; f = Math.max(0, Math.min(n - 1, f))
  s.globalAlpha = 1; s.fillStyle = BACK; s.fillRect(0, 0, W, H)
  const T = Math.min(look.R, Math.floor(f / look.per)), u = f >= look.R * look.per + look.per ? 1 : Math.min(1, (f - T * look.per) / (look.per * .6)); let go = u * u * (3 - 2 * u); if (T === 0) go = 1
  const three = look.D === 3, yaw = three ? 2 * Math.PI * f / n + .55 : 0, pitch = three ? .42 : 0
  const norm = (v: number[]) => Math.hypot(...v), far = shells.at(-1)!.reduce((m, p) => Math.max(m, norm(p.at)), 1), cell = (Math.min(W, H) / 2 - 34) / far * (three ? .9 : 1)
  const at3 = (v: number[]) => three ? [v[0], v[2], v[1]] : [v[0], v[1], 0], pt = (v: number[]) => seen(at3(v), yaw, pitch, W / 2, H / 2, cell)
  const near = (P: number[]) => three ? .35 + .65 * Math.min(1, Math.max(0, (P[2] - .9) / .2)) : 1, lerp = (a: number[], b: number[], k: number) => a.map((c, i) => c + (b[i] - c) * k)
  s.lineWidth = 1
  for (let r = 1; r <= T; r++) for (const p of shells[r]) { const A = pt(p.from), B = pt(lerp(p.from, p.at, r === T ? go : 1)); s.strokeStyle = `rgba(${NEUTRAL},${.16 * near(A)})`; s.beginPath(); s.moveTo(A[0], A[1]); s.lineTo(B[0], B[1]); s.stroke() }
  for (let r = 0; r <= T; r++) for (const p of shells[r]) if (r < T || go >= 1) { const P = pt(p.at); s.fillStyle = `rgba(${NEUTRAL},${.6 * near(P)})`; s.beginPath(); s.arc(P[0], P[1], 2.6 * P[2], 0, 2 * Math.PI); s.fill() }
  const O = pt(shells[0][0].at), half = Math.max(7, Math.min(14, cell * .28))
  s.fillStyle = `rgba(${SOURCE},0.14)`; s.fillRect(O[0] - half, O[1] - half, 2 * half, 2 * half); s.strokeStyle = `rgba(${SOURCE},0.9)`; s.lineWidth = 1.5; s.strokeRect(O[0] - half, O[1] - half, 2 * half, 2 * half)
  if (T) for (const p of shells[T]) { const step = p.at.map((c, i) => c - p.from[i]), head = lerp(p.from, p.at, go), P = pt(head), Q = pt(head.map((c, i) => c + step[i] * .25)), len = Math.hypot(Q[0] - P[0], Q[1] - P[1]); if (len > .01) arrow(s, P[0], P[1], (Q[0] - P[0]) / len, (Q[1] - P[1]) / len, cell * Math.min(1, norm(step)) * .9, near(P)) }
}
let logo: HTMLImageElement | undefined
/** Video.end_card, frame `i` at 60 a second. */
function card(s: Ink2D, W: number, H: number, i: number) {
  s.globalAlpha = 1; s.fillStyle = BACK; s.fillRect(0, 0, W, H); s.globalAlpha = smooth(i / 60)
  if (typeof Image !== 'undefined') { if (!logo) { logo = new Image(); logo.src = LOGO } if (logo.complete && logo.naturalWidth) s.drawImage(logo, (W - 1500) / 2, 330, 1500, 500) }
  s.textAlign = 'center'; s.fillStyle = SEEN; s.font = '600 72px ui-sans-serif, system-ui, sans-serif'; s.fillText('Physics Project', W / 2, 960)
  s.fillStyle = '#3ddcff'; s.font = '44px ui-sans-serif, system-ui, sans-serif'; s.fillText('orbitmines.com/physics', W / 2, 1060); s.globalAlpha = 1
}

/** Panel.paint, on the editor's world. */
function panel(look: Extract<FilmLook, { kind: 'panel' }>, s: Ink2D, width: number, H: number, { space, moment: m, sources, memory }: FilmInput) {
  const { cells } = sliceOf(space), PIX = look.K, all = bodies(space, m, sources), bs = all.map(b => ({ ...b, x: b.x / PIX, y: b.y / PIX }))
  const frame = Math.max(0, Math.min(look.frames - 1, Math.floor((m.tick - look.burn) / look.ticks))), view = Math.max(look.view[0], Math.min(look.view[1], look.view[0] + frame)), R = Math.round(view * PIX)
  // what is remembered: where each body is, a frame at a time; what is annihilated, every tick from the start
  if (m.tick < memory.tick || memory.trails.length !== bs.length) memory.reset(memory.key)
  if (m.tick !== memory.tick) {
    // a frame of the film each `ticks`: where the bodies are when one is first seen
    const f = Math.floor((m.tick - look.burn) / look.ticks); if (!memory.trails.length || f > memory.shot) { memory.shot = f; bs.forEach((b, k) => { (memory.trails[k] ??= []).push(b.x, b.y) }) }
    memory.tick = m.tick
    // where more is annihilated than the parts alone annihilate: both, less each alone, plus none (the derivation's mixed term);
    // without the parts, more than the slice's median
    const mets = [m.met], was = memory.lastMet; memory.gone ??= new Float32Array(m.P)
    if (m.parts) { cells.forEach(c => { memory.gone![c.n] += Math.max(0, m.parts!.pair[c.n]) }); memory.frames++ }
    else if (was) { const d = cells.map(c => mets[0][c.n] - was[0][c.n]), base = median(d); cells.forEach((c, i) => { memory.gone![c.n] += Math.max(0, d[i] - base) }); memory.frames++ }
    memory.lastMet = mets.map(x => x.slice())
  }
  s.globalAlpha = 1; s.fillStyle = BACK; s.fillRect(0, 0, width, H)
  const TOP = 14, BOT = 14, GAP2 = 10, cw = (width - GAP2) / 2, side = Math.min(cw, H - TOP - BOT), pz = side / (2 * R + 1), top = TOP + Math.max(0, (H - TOP - BOT - side) / 2)
  const shown = cells.filter(c => Math.abs(c.x) <= R && Math.abs(c.y) <= R)
  // above the vacuum, split by whose it is
  const L = shown.map(c => lit(m, c.n)), vac = median(cells.map(c => lit(m, c.n))), one = new Float32Array(shown.length), two = new Float32Array(shown.length), mixOf: string[] = []
  const colours = look.colours ?? []
  const parts = m.parts
  shown.forEach((c, i) => {
    if (m.source[c.n] >= 0) return
    const w = all.map(b => Number.isFinite(b.x) ? b.mass / Math.max(.25, (c.x - b.x) ** 2 + (c.y - b.y) ** 2) : 0), sum = w.reduce((a, b) => a + b, 0) || 1
    // each body's own: what the world lights with it alone, over what it lights with none; without the parts, its share of the excess
    if (parts) { one[i] = Math.max(0, parts.one[c.n]); two[i] = Math.max(0, parts.two[c.n]) }
    else { const e = Math.max(0, L[i] - vac); one[i] = e * w[0] / sum; two[i] = e * (sum - w[0]) / sum }
    if (colours.length > 1 && bs.length > 1) { let r = 0, g = 0, b = 0, t = 0; for (let k = 1; k < bs.length; k++) { const q = rgb(colours[k] ?? TWO); r += w[k] * q[0]; g += w[k] * q[1]; b += w[k] * q[2]; t += w[k] } mixOf[i] = t > 0 ? '#' + [r, g, b].map(v => Math.round(v / t).toString(16).padStart(2, '0')).join('') : TWO }
  })
  let peakA = 1e-30, peakB = 1e-30, peakG = 1e-30; const frames = Math.max(1, memory.frames)
  shown.forEach((c, i) => { peakA = Math.max(peakA, one[i]); peakB = Math.max(peakB, two[i]); peakG = Math.max(peakG, (memory.gone?.[c.n] ?? 0) / frames) })
  const floorAB = .0015
  // where each body has been, and how near and far it came of the middle
  const weight = bs.reduce((a, b) => a + b.mass, 0), n = Math.min(...memory.trails.map(t => t.length / 2)), midx: number[] = [], midy: number[] = []
  for (let i = 0; i < n; i++) { let x = 0, y = 0; bs.forEach((b, k) => { x += b.mass * memory.trails[k][2 * i]; y += b.mass * memory.trails[k][2 * i + 1] }); midx.push(weight ? x / weight : 0); midy.push(weight ? y / weight : 0) }
  const nears = bs.map(() => 0), fars = bs.map(() => 0); let biggest = 0
  bs.forEach((_, k) => { let near = 0, far = 0; for (let i = 0; i < n; i++) { const d = Math.hypot(memory.trails[k][2 * i] - midx[i], memory.trails[k][2 * i + 1] - midy[i]); near = i ? Math.min(near, d) : d; far = Math.max(far, d) } nears[k] = near; fars[k] = far; biggest = Math.max(biggest, far) })
  const goes = bs.map((_, k) => fars[k] > biggest / 50 && fars[k] > nears[k] + 1e-4)
  const ring = (k: number) => look.rings?.[k] ?? SEEN, heaviest = Math.max(1e-30, ...bs.map(b => b.mass))
  for (const col of [0, 1]) {
    const cx = col === 0 ? cw / 2 : cw + GAP2 + cw / 2, cy = top + side / 2
    s.globalAlpha = 1; s.fillStyle = '#0b1119'; s.fillRect(cx - side / 2, cy - side / 2, side, side)
    shown.forEach((c, i) => {
      const px = cx + c.x * pz - pz / 2, py = cy + c.y * pz - pz / 2
      if (col === 1) { const ink = lg(Math.max(0, (memory.gone?.[c.n] ?? 0) / frames) / peakG, .004); if (ink > .015) { s.globalAlpha = Math.min(1, ink); s.fillStyle = PAIR; s.fillRect(px, py, pz + .6, pz + .6) } return }
      const a = one[i] / peakA, b = two[i] / peakB, tot = a + b; if (!(tot > 0)) return
      const shade = lg(tot, floorAB); if (shade <= .012) return
      s.globalAlpha = Math.min(1, shade); s.fillStyle = mix(colours[0] ?? ONE, mixOf[i] ?? colours[1] ?? TWO, b / tot); s.fillRect(px, py, pz + .6, pz + .6)
    })
    bs.forEach((_, k) => {
      if (!(n > 1 && goes[k])) return
      const mx = cx + midx[n - 1] * PIX * pz, my = cy + midy[n - 1] * PIX * pz; s.strokeStyle = ring(k); s.lineWidth = 1
      s.globalAlpha = .3; s.setLineDash([3, 4]); s.beginPath(); s.arc(mx, my, fars[k] * PIX * pz, 0, 2 * Math.PI); s.stroke(); if (nears[k] > 0) { s.beginPath(); s.arc(mx, my, nears[k] * PIX * pz, 0, 2 * Math.PI); s.stroke() }
      s.setLineDash([]); s.globalAlpha = .65; s.beginPath(); for (let i = 0; i < n; i++) { const x = cx + memory.trails[k][2 * i] * PIX * pz, y = cy + memory.trails[k][2 * i + 1] * PIX * pz; if (i) s.lineTo(x, y); else s.moveTo(x, y) } s.stroke()
    })
    s.globalAlpha = 1
    bs.forEach((b, k) => { if (!Number.isFinite(b.x)) return; const r = Math.max(1.6, 3.5 * Math.sqrt(b.mass / heaviest)) * pz * PIX; s.strokeStyle = ring(k); s.lineWidth = 1.1; s.beginPath(); s.arc(cx + b.x * PIX * pz, cy + b.y * PIX * pz, r, 0, 2 * Math.PI); s.stroke() })
  }
}

/*
 * G.shadow, at these rules. General relativity's critical impact parameter is 3√3 GM/c². Under these rules a ray goes straight
 * (G/c) and nothing derived bends it, so a ray is caught only if it meets the body: the critical parameter is the body's own
 * edge. The most compact body there is, one point lighting all its ways each tick, sends 24 rays a tick (its mass) and its edge
 * is half a step out; in GM/c² - G a tick (derivations/G.md, gravity.newton) times that mass, c a step a tick - that is the number.
 */
export const SHADOW = { GR: 3 * Math.sqrt(3), model: .5 / (4.46e-4 * 24 * (1 - .197869) * .346) }
function shadow(s: Ink2D, W: number, H: number) {
  const SPAN = 12, cx = W / 2, cy = H / 2, k = Math.min(W, H) / (2 * SPAN), CRIT = [SHADOW.GR, SHADOW.model]
  s.globalAlpha = 1; s.fillStyle = BACK; s.fillRect(0, 0, W, H); s.lineWidth = 1.6
  for (const side of [0, 1]) {
    const crit = CRIT[side], from = side === 0 ? Math.PI / 2 : -Math.PI / 2
    for (let px = Math.floor(Math.hypot(cx, cy)) + 1; px >= 0; px--) {
      const b = px / k; let colour = 'rgb(0,0,0)'
      if (b >= crit) { const ring = Math.max(0, 1 - Math.abs(b - crit) / .45), glow = .3 * Math.min(1, 3.2 / (b - crit + 1.6)), v = Math.min(1, ring * .95 + glow); colour = `rgb(${Math.round(Math.min(255, 8 + v * 250))},${Math.round(Math.min(255, 9 + v * 175))},${Math.round(Math.min(255, 13 + v * 105))})` }
      s.strokeStyle = colour; s.beginPath(); s.arc(cx, cy, px, from, from + Math.PI); s.stroke()
    }
  }
  s.strokeStyle = 'rgba(140,147,168,0.35)'; s.lineWidth = 1; s.beginPath(); s.moveTo(cx, 0); s.lineTo(cx, H); s.stroke()
  s.setLineDash([3, 4]); s.strokeStyle = 'rgba(140,147,168,0.65)'
  for (const side of [0, 1]) { const from = side === 0 ? Math.PI / 2 : -Math.PI / 2; s.beginPath(); s.arc(cx, cy, CRIT[side] * k, from, from + Math.PI); s.stroke() }
  s.setLineDash([]); s.font = '11px system-ui, sans-serif'; s.fillStyle = 'rgba(140,147,168,0.9)'
  s.textAlign = 'right'; s.fillText(`general relativity · ${CRIT[0].toFixed(3)} m̄`, cx - 10, H - 12)
  s.textAlign = 'left'; s.fillText(`this model · ${CRIT[1].toFixed(3)} m̄`, cx + 10, H - 12)
}
