// The world drawn, straight in WebGL: every point, every ray, and what is chosen. It is told what there is and draws that;
// what a colour stands for is decided in `dress`, and nowhere is anything drawn that is not in the numbers it was given,
// but for the shape laid beside it, which is a formula and is given its own colour.
import type { Moment, Shown } from '../session/Runner.ts'
import type { Look } from '../session/Session.ts'
import { selected, type Space } from '../physics/Space.ts'
import { formula, place } from '../physics/Formula.ts'
import { kinds, type Kind } from '../physics/Reading.ts'
import type { Theory } from '../ray/Program.ts'
import type { Setup } from '../physics/World.ts'
import { onLine } from '../session/Strip.ts'
import { StripStage, painter } from './StripStage.ts'
import { onPlane } from '../session/Plane.ts'
import { FilmStage, filmSize } from './FilmStage.ts'
import { whenLawMade, whenMade } from '../session/Sky.ts'
import { whenDiscsMade } from '../session/Discs.ts'

type RGB = [number, number, number]
/** `#ffa02a` as the three numbers a colour is drawn with; nothing where it isn't one. */
const rgb = (hex?: string): RGB | undefined => { const m = hex?.match(/^#([0-9a-f]{6})$/i); if (!m) return undefined; const v = parseInt(m[1], 16); return [(v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255] }
export const BELOW: RGB = [.3, .62, 1], PLUS: RGB = [1, .33, .33], MINUS: RGB = [.36, .4, 1], POINT: RGB = [1, .62, .16], CHARGE: RGB = [1, .8, .2], AGAINST: RGB = [.15, .85, .9], BESIDE: RGB = [.3, .95, .55], FOLD: RGB = [.85, .4, 1]
const css = (c: RGB) => `rgb(${c.map(x => Math.round(x * 255)).join(',')})`
export const COLOURS = { plus: css(PLUS), minus: css(MINUS), point: css(POINT), charge: css(CHARGE), against: css(AGAINST), beside: css(BESIDE), fold: css(FOLD), below: css(BELOW) }

const POINTS = [`#version 300 es
layout(location=0) in vec3 at; layout(location=1) in vec4 colour; layout(location=2) in float size;
uniform mat4 M; uniform float scale; out vec4 c; out float px;
void main(){ gl_Position = M * vec4(at, 1.); float s = size * scale / max(gl_Position.w, .01); c = colour; if (s < 1.6) { c.a *= max(s, .25) / 1.6; s = 1.6; } gl_PointSize = min(s, 220.); px = s; }`,
`#version 300 es
precision mediump float; in vec4 c; in float px; uniform int ring; out vec4 o;
void main(){ float d = length(gl_PointCoord - .5) * 2.; if (ring == 2) { if (d > 1.) discard; float a = exp(-d * d * 5.) - exp(-5.); o = vec4(c.rgb * c.a * a, c.a * a * .35); return; } if (ring == 1) { float w = clamp(3.5 / px, .06, .5); float a = smoothstep(1., 1. - w * .4, d) * smoothstep(1. - w * 1.6, 1. - w, d); o = vec4(c.rgb * c.a * a, a * c.a); return; } float a = px < 3. ? 1. - d * .3 : smoothstep(1., .72, d) * .9 + exp(-d * d * 3.) * .25; if (d > 1.) discard; o = vec4(c.rgb * c.a * a, c.a * a * .35); }`]
const RAYS = [`#version 300 es
layout(location=0) in vec2 corner; layout(location=1) in vec3 at; layout(location=2) in vec3 way; layout(location=3) in vec4 colour;
uniform mat4 M; uniform vec2 view; uniform float phase, wide, long_; out vec4 c; out vec2 q;
void main(){ float a = mix(0., 1. - long_, phase), b = a + long_; vec4 p = M * vec4(at + way * a, 1.), r = M * vec4(at + way * b, 1.);
 vec2 s = (r.xy / max(r.w, .01) - p.xy / max(p.w, .01)) * view; float l = length(s); vec2 n = l > .001 ? vec2(-s.y, s.x) / l : vec2(0., 1.); vec4 e = mix(p, r, corner.x);
 float w = max(wide * view.y * .5 / max(e.w, .01), 1.); gl_Position = e; gl_Position.xy += n * corner.y * w / view * e.w; c = colour; q = corner; }`,
`#version 300 es
precision mediump float; in vec4 c; in vec2 q; out vec4 o; void main(){ float a = c.a * (.12 + .88 * q.x * q.x) * (1. - q.y * q.y * .7); o = vec4(c.rgb * a, a * .3); }`]
const LINES = [`#version 300 es
layout(location=0) in vec3 at; uniform mat4 M; void main(){ gl_Position = M * vec4(at, 1.); }`, `#version 300 es
precision mediump float; uniform vec4 colour; out vec4 o; void main(){ o = vec4(colour.rgb * colour.a, colour.a * .3); }`]

const SHEET = [`#version 300 es
out vec2 q; void main(){ q = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(q * 2. - 1., 0., 1.); }`, `#version 300 es
precision mediump float; in vec2 q; uniform sampler2D sheet; out vec4 o; void main(){ o = texture(sheet, q); }`]

export type Camera = { yaw: number, pitch: number, far: number, at: [number, number, number] }
export type Extra = { points: Float32Array, colours: Float32Array, sizes: Float32Array }
type Side = { /** Drawn as a continuous density, each point a soft splat over its neighbours: the field. */ soft?: boolean, points: number, buffers: { at: WebGLBuffer, colour: WebGLBuffer, size: WebGLBuffer, rays: WebGLBuffer }, rays: number }
export class View {
  readonly canvas: HTMLCanvasElement
  camera: Camera = { yaw: .7, pitch: .45, far: 60, at: [0, 0, 0] }
  /** How far a tick is on its way, for what moves to be seen moving. */
  phase = 1
  hover = -1
  chosen: Uint8Array | null = null
  second = -1
  space: Space | null = null
  private gl: WebGL2RenderingContext
  private programs: WebGLProgram[]
  private sides: Side[]
  private links?: WebGLBuffer
  private linked = 0
  private folds: WebGLBuffer
  private folded = 0
  private ring: WebGLBuffer
  private corner: WebGLBuffer
  private shown: Moment[] = []
  private look?: Look
  private theory?: Theory
  private kinds: Kind[] = []
  private inside: Uint8Array | null = null
  private besides: Float32Array | null = null
  private free: Extra | null = null
  private frame = 0
  /** A world on a line, drawn as a strip where it is looked at so. */
  private strip = new StripStage()
  /** A world drawn as one of the old films was. */
  private reel = new FilmStage()
  private reel2 = new FilmStage(this.reel)
  private told?: { setup: Setup, until: number }
  private sheet?: { texture: WebGLTexture, program: WebGLProgram }
  /** What it is a view of, for what draws it from the setup itself. */
  of(setup: Setup | null | undefined, until = 0) { if (setup && (setup !== this.told?.setup || until !== this.told.until)) { this.told = { setup, until }; this.dirty = true } }
  get filmed() { return !!this.look?.film && !this.free && this.shown.length >= 1 && !!this.told && !!this.space && this.shown[0].P === this.space.P }
  get stripped() { return !!this.look?.strip && !this.free && this.shown.length === 1 && this.shown[0].level === 'rays' && !!this.told && (onLine(this.told.setup) || onPlane(this.told.setup)) }
  dirty = true
  /** Drawn anew, though nothing it shows changed. */
  again() { this.dirty = true }
  seen = 0
  /** What is covered at each side of the canvas, in pixels: what is seen is fitted into the rest. */
  room = { left: 0, right: 0, top: 0, bottom: 0 }
  /** Whether someone turned it: until then it keeps itself in view. */
  /** Moved by hand (or to a kept view): it is not fitted again by itself. */
  own = false
  /** Where it is seen from once its space is first drawn, in place of all in view (a project's first kept view). */
  start?: number[]
  private fitted: Float32Array | undefined
  leave(room: View['room']) { if ((['left', 'right', 'top', 'bottom'] as const).every(k => this.room[k] === room[k])) return; this.room = room; this.dirty = true; if (!this.own) this.fit(this.space, this.fitted) }
  /** Each part of the canvas that shows a world, from where to where, and the middle of what is not covered of it. */
  areas(): { from: number, to: number, x: number, y: number, wide: number, high: number }[] {
    const W = this.canvas.clientWidth, H = this.canvas.clientHeight, { left, right, top, bottom } = W - this.room.left - this.room.right > 240 && H - this.room.top - this.room.bottom > 160 ? this.room : { left: 0, right: 0, top: 0, bottom: 0 }, high = H - top - bottom, y = top + high / 2
    if (!this.split) return [{ from: 0, to: W, x: left + (W - left - right) / 2, y, wide: W - left - right, high }]
    const wide = (W - left - right) / 2, mid = left + wide; return [{ from: 0, to: mid, x: left + wide / 2, y, wide, high }, { from: mid, to: W, x: mid + wide / 2, y, wide, high }]
  }
  /** The camera, moved so that what it looks at is in the middle of an area. */
  private onto(a: { from: number, to: number, x: number, y: number }) { const w = a.to - a.from, H = this.canvas.clientHeight, M = this.matrix(w / H), X = (a.x - (a.from + a.to) / 2) / (w / 2), Y = -(a.y - H / 2) / (H / 2); for (const c of [0, 4, 8, 12]) { M[c] += X * M[c + 3]; M[c + 1] += Y * M[c + 3] } return M }
  constructor(canvas: HTMLCanvasElement) {
    whenMade(() => { this.dirty = true }); whenDiscsMade(() => { this.dirty = true }); whenLawMade(() => { this.dirty = true })
    this.canvas = canvas; const gl = canvas.getContext('webgl2', { antialias: true, premultipliedAlpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('This browser has no WebGL, which the picture is drawn with')
    this.gl = gl; this.programs = [POINTS, RAYS, LINES].map(([v, f]) => { const p = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? ''); gl.attachShader(p, x) } gl.linkProgram(p); return p })
    const b = () => gl.createBuffer()!; this.sides = [0, 1].map(() => ({ points: 0, rays: 0, buffers: { at: b(), colour: b(), size: b(), rays: b() } })); this.folds = b(); this.ring = b(); this.corner = b()
    gl.bindBuffer(gl.ARRAY_BUFFER, this.corner); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW)
  }
  /** Something else than a session's world: points and their colours, as they are. */
  draw(x: Extra | null) { this.free = x; this.dirty = true; if (x) this.fill(this.sides[0], x.points, x.colours, x.sizes, new Float32Array(0)) }
  fit(space: Space | null = this.space, from?: Float32Array) {
    this.strip.fit(); this.reel.fit()
    const at = from ?? space?.drawn; if (!at?.length) return; this.own = false; this.fitted = from; // the world fits the room left between the panels, not the canvas: the smaller of its sides against the canvas's
    const a = this.areas()[0], H = this.canvas.clientHeight || 1, Wc = this.canvas.clientWidth || 1, k = Math.max(1, Math.min(H, Wc) / Math.max(1, Math.min(a.high, a.wide))); const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity]
    for (let i = 0; i < at.length; i++) { low[i % 3] = Math.min(low[i % 3], at[i]); high[i % 3] = Math.max(high[i % 3], at[i]) }
    const size = Math.max(2, Math.hypot(...low.map((l, i) => high[i] - l))), flat = high[2] - low[2] < .01; this.camera = { yaw: flat ? 0 : .7, pitch: flat ? Math.PI / 2 - .001 : .42, far: size * (flat ? .95 : 1.05) * k, at: low.map((l, i) => (l + high[i]) / 2) as Camera['at'] }; this.dirty = true
  }
  /** What there is now, and how it is to be seen. */
  dress(space: Space, theory: Theory, shown: Shown | null, look: Look) {
    if (space !== this.space) { const other = !this.space || this.space.drawn.length !== space.drawn.length || this.space.D !== space.D || JSON.stringify(this.space.setup) !== JSON.stringify(space.setup); this.space = space; this.links = undefined; this.look = undefined; this.hover = this.second = -1; if (this.chosen?.length !== space.P) this.chosen = null; if (other) { if (this.start) { this.flat = this.start; this.start = undefined } else this.fit(space) } }
    if (look.where !== this.look?.where) { try { this.inside = look.where.trim() ? selected(space, { where: look.where }) : null } catch { this.inside = null } }
    if (look.beside !== this.look?.beside) { this.besides = null; if (look.beside.trim()) try { const f = formula(look.beside, undefined, .5), v = new Float32Array(space.P); let most = 0; for (let n = 0; n < space.P; n++) { v[n] = f.of(...place(space.at[n * 3], space.at[n * 3 + 1], space.at[n * 3 + 2], space.D < 3, 0, n)) || 0; if (Number.isFinite(v[n])) most = Math.max(most, Math.abs(v[n])); else v[n] = 0 } this.besides = most ? v.map(x => Math.abs(x) / most) : null } catch { /* said where it is written */ } }
    if (theory !== this.theory) { this.theory = theory; this.kinds = kinds(theory, true) }
    this.look = look; this.free = null; this.shown = shown?.moments.filter(m => m.P === space.P && m.W === space.W) ?? []
    this.remember(space, look); if (!this.shown.length) this.shown = []; this.shown.forEach((m, i) => this.side(this.sides[i], m, look, space)); this.dirty = true
  }
  /*
   * WHAT WAS, LAID BESIDE WHAT IS. With \`look.history\`, each tick that was shown is kept and drawn again a row further down
   * (across the line, for a world on a line; under the plane, for a flat one), the oldest at the top: a line's history read
   * as one picture, a row a tick, as the repository's strips are. Going back in time, or another world, starts it again.
   */
  private rows: Moment[] = []
  private remember(space: Space, look: Look) {
    const keep = Math.max(0, Math.min(400, Math.round(look.history ?? 0))), m = this.shown[0]
    if (!keep || !m || this.shown.length > 1) { if (this.rows.length) { this.rows = []; if (!this.own) this.fit(space) } return }
    const last = this.rows.at(-1); if (last && (m.tick < last.tick || last.P !== m.P)) this.rows = []
    if (this.rows.at(-1)?.tick === m.tick) this.rows[this.rows.length - 1] = m; else this.rows.push(m)
    const was = this.rows.length; while (this.rows.length > keep + 1) this.rows.shift()
    if (!this.own && (was <= keep + 1)) { const at = new Float32Array(space.drawn.length * 2), [dx, dy, dz] = this.across(space, this.rows.length - 1); at.set(space.drawn); for (let i = 0; i < space.drawn.length; i += 3) { at[space.drawn.length + i] = space.drawn[i] + dx; at[space.drawn.length + i + 1] = space.drawn[i + 1] + dy; at[space.drawn.length + i + 2] = space.drawn[i + 2] + dz } this.fit(space, at); this.own = false }
  }
  /** Where the row of \`back\` ticks ago is drawn, from where the world is. */
  private across(space: Space, back: number): [number, number, number] { const k = -back * space.step * 1.6; return space.D <= 1 ? [0, k, 0] : [0, 0, k * 2] }
  private fill(s: Side, at: Float32Array, colour: Float32Array, size: Float32Array, rays: Float32Array) {
    const { gl } = this; for (const [b, x] of [[s.buffers.at, at], [s.buffers.colour, colour], [s.buffers.size, size], [s.buffers.rays, rays]] as const) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, x, gl.DYNAMIC_DRAW) } s.points = size.length; s.rays = rays.length / 10
  }
  private side(s: Side, m: Moment, look: Look, space: Space) {
    const rows = s === this.sides[0] && this.rows.length > 1 ? this.rows : [m], all = { at: [] as number[], colour: [] as number[], size: [] as number[], rays: [] as number[], lines: [] as number[] }
    s.soft = m.level === 'field'
    rows.forEach((r, i) => this.part(r, look, space, this.across(space, rows.length - 1 - i), all, r === rows.at(-1) ? 1 : .8))
    this.fill(s, Float32Array.from(all.at), Float32Array.from(all.colour), Float32Array.from(all.size), Float32Array.from(all.rays))
    if (s === this.sides[0]) { this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.folds); this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(all.lines), this.gl.DYNAMIC_DRAW); this.folded = all.lines.length / 3 }
  }
  private part(m: Moment, look: Look, space: Space, [ox, oy, oz]: [number, number, number], out: { at: number[], colour: number[], size: number[], rays: number[], lines: number[] }, bright: number) {
    const { P, W } = m, { unit, extra, offset, step } = space, drawn = ox || oy || oz ? space.drawn.map((x, i) => x + (i % 3 === 0 ? ox : i % 3 === 1 ? oy : oz)) : space.drawn, field = m.level === 'field', signed = this.theory!.fields.some(f => f.name === 'polarity'), kindsOf = this.kinds, polarity = (r: number) => field ? m.signs![r] / 127 : m.rays[r] ? kindsOf[m.rays[r] - 1]?.polarity ?? 0 : 0, charge = (r: number) => field ? m.charges![r] / 127 : m.rays[r] ? kindsOf[m.rays[r] - 1]?.charge ?? 0 : 0
    const values = new Float32Array(P), tones: (RGB | null)[] = new Array(P).fill(null), flat = space.D < 3, exposure = look.exposure && m.mean ? m.mean : null, { at, colour, size } = out; let most = 0, seen = 0
    const see = (n: number) => m.there[n] && !(this.inside && !this.inside[n]) && !space.holes?.[n]
    const tint = { points: rgb(look.tint?.points), rays: rgb(look.tint?.rays), beside: rgb(look.tint?.beside) }, o = look.opacity ?? {}, see_ = { points: o.points ?? 1, rays: o.rays ?? 1, beside: o.beside ?? 1, bodies: o.bodies ?? 1 }
    for (let n = 0; n < P; n++) if (see(n)) {
      seen++; let v = 0, tone: RGB | null = null, lit = 0, a = 0
      switch (look.points) {
        case 'lit': if (exposure) v = exposure[n * 4]; else { for (let d = 0; d < W; d++) lit += field ? m.rays[n * W + d] / 255 : +(m.rays[n * W + d] > 0); v = lit / W } tone = POINT; break
        case 'polarity': if (exposure) a = exposure[n * 4 + 1]; else { for (let d = 0; d < W; d++) a += polarity(n * W + d); a /= W } v = Math.abs(a); tone = a > 0 ? PLUS : MINUS; break
        case 'charge': if (exposure) a = exposure[n * 4 + 2]; else { for (let d = 0; d < W; d++) a += charge(n * W + d); a /= W } v = Math.abs(a); tone = a > 0 ? CHARGE : AGAINST; break
        case 'folds': if (exposure) v = exposure[n * 4 + 3]; else for (let d = 0; d < W; d++) v += m.folds[n * W + d] / (field ? 32 : 1); tone = FOLD; break
        case 'density': case 'space': v = Math.max(0, m.density[n] - (m.into[n] >= 0 ? 1 : 0)); tone = POINT; break
        case 'met': v = m.met[n]; tone = PLUS; break
        case 'made': v = m.made[n]; tone = MINUS; break
        case 'flow': { let x = 0, y = 0, z = 0; for (let d = 0; d < W; d++) { const r = n * W + d, l = field ? m.rays[r] / 255 : +(m.rays[r] > 0), u = (extra ? r : d) * 3; if (l) { x += l * unit[u]; y += l * unit[u + 1]; z += l * unit[u + 2] } } v = Math.hypot(x, y, z) / 256 / W; const t = Math.atan2(y, x); tone = [.55 + .45 * Math.cos(t), .55 + .45 * Math.cos(t - 2.094), .55 + .45 * Math.cos(t + 2.094)]; break }
      }
      if (tint.points && (tone === POINT || tone === FOLD)) tone = tint.points
      values[n] = v; tones[n] = tone; if (m.source[n] < 0) most = Math.max(most, v)
    }
    // A field is everywhere a little, and drawn as it is it is a fog. What it says is where it differs from the vacuum: so it is
    // drawn as that, more than the vacuum's own mean warm and less cool, the largest difference strongest. Bodies are left out of the mean.
    // The rays averaged over time are a field as well (exposure), and drawn the same way, so the two can be held side by side.
    // What meets and what is made are counted since the start, so they are a time average already: drawn the same way.
    const relative = ((field || !!exposure) && ['lit', 'folds', 'density', 'space', 'flow'].includes(look.points)) || ['met', 'made'].includes(look.points)
    if (relative) {
      // The vacuum's own value is the middle one: a body's excess, however large, does not move it.
      const vs: number[] = []; for (let n = 0; n < P; n++) if (tones[n] && m.source[n] < 0) vs.push(values[n])
      vs.sort((a, b) => a - b); const base = vs.length ? vs[vs.length >> 1] : 0; most = 0
      for (let n = 0; n < P; n++) if (tones[n]) { const dv = values[n] - base; values[n] = Math.abs(dv); if (dv < 0) tones[n] = BELOW; if (m.source[n] < 0) most = Math.max(most, values[n]) }
    }
    // Signs that nearly cancel are still to be seen: what is strongest is drawn as strongest, except for how much is lit, which has a whole.
    const whole = look.points === 'lit' && !exposure && !relative ? 1 : most || 1, dense = Math.min(1, (flat ? 9000 : 2600) / Math.max(1, seen)) ** (flat ? .3 : .55), strength = look.strength * bright, near = step
    for (let n = 0; n < P; n++) if (see(n)) {
      if (m.into[n] >= 0 && look.points !== 'nothing' && !look.folded && m.source[n] < 0) continue
      const v = values[n] / whole, body = m.source[n] >= 0, t = tones[n]
      if (body) { at.push(drawn[n * 3], drawn[n * 3 + 1], drawn[n * 3 + 2]); colour.push(1, .72, .35, .95 * see_.bodies); size.push(.85 * near * look.size) }
      if (t && v > .004 && !(body && look.points !== 'density')) { at.push(drawn[n * 3], drawn[n * 3 + 1], drawn[n * 3 + 2]); colour.push(...t, see_.points * Math.min(1, v ** (relative ? .45 : .8) * strength * dense * (field ? .6 : 1))); size.push((field ? 2.6 : flat ? 1.02 : .35 + .55 * Math.sqrt(v)) * near * look.size) }
      else if (look.dark && !body) { at.push(drawn[n * 3], drawn[n * 3 + 1], drawn[n * 3 + 2]); colour.push(.55, .55, .65, see_.points * .5 * Math.max(.35, dense)); size.push(.14 * near * look.size) }
      if (this.besides && this.besides[n] > .03) { at.push(drawn[n * 3], drawn[n * 3 + 1], drawn[n * 3 + 2]); colour.push(...(tint.beside ?? BESIDE), see_.beside * this.besides[n] * .55); size.push(.3 * near) }
    }
    const rays = out.rays; let hidden = 0
    if (look.rays !== 'no') {
      const thin = Math.min(1, 60000 / Math.max(1, seen * W)) ** .5, every = Math.max(1, Math.ceil(seen * W / 700000))
      if (look.rays === 'flow') for (let n = 0; n < P; n++) { if (!see(n)) continue; let x = 0, y = 0, z = 0; for (let d = 0; d < W; d++) { const r = n * W + d, l = field ? m.rays[r] / 255 : +(m.rays[r] > 0), u = (extra ? r : d) * 3; x += l * unit[u]; y += l * unit[u + 1]; z += l * unit[u + 2] } const k = 2 * step / 256 / W, l = Math.hypot(x, y, z) * k; if (l > .01) rays.push(drawn[n * 3], drawn[n * 3 + 1], drawn[n * 3 + 2], x * k, y * k, z * k, ...POINT, Math.min(1, .35 + l)) }
      else {
      // The field's ways likewise: only where more comes than in the vacuum, as strongly as the most there is.
      let base = 0, top = 1; if (field) { const ls: number[] = []; let hi = 0; for (let n = 0; n < P; n++) if (see(n) && m.source[n] < 0) for (let d = 0; d < W; d++) { const l = m.rays[n * W + d] / 255; ls.push(l); hi = Math.max(hi, l) } ls.sort((a, b) => a - b); base = ls.length ? ls[ls.length >> 1] : 0; top = Math.max(1e-6, hi - base) }
      for (let n = 0; n < P; n++) { if (!see(n)) continue; if (every > 1 && n % every) { hidden++; continue }
        for (let d = 0; d < W; d++) {
          const r = n * W + d, l = field ? (m.rays[r] / 255 - base) / top : +(m.rays[r] > 0); if (l < (field ? .05 : .02)) continue; const o = space.across[r], q = Math.floor(o / W)
          let x: number, y: number, z: number; if (o >= 0 && space.drawn !== space.at) { x = drawn[q * 3] - drawn[n * 3]; y = drawn[q * 3 + 1] - drawn[n * 3 + 1]; z = drawn[q * 3 + 2] - drawn[n * 3 + 2]; const long = Math.hypot(x, y, z); if (long > 6 * step) { x *= step / long; y *= step / long; z *= step / long } } else { const u = (extra ? r : d) * 3; if (extra && o >= 0 && d >= space.WAYS) { x = drawn[q * 3] - drawn[n * 3]; y = drawn[q * 3 + 1] - drawn[n * 3 + 1]; z = drawn[q * 3 + 2] - drawn[n * 3 + 2] } else { const k = space.setup.geometry === 'ways' ? step / 256 : 1, w = space.setup.geometry === 'ways' ? unit : offset; x = w[u] * k; y = w[u + 1] * k; z = w[u + 2] * k } }
          const p = polarity(r), c = charge(r), t: RGB = c ? c > 0 ? CHARGE : AGAINST : signed ? p > 0 ? PLUS : p < 0 ? MINUS : [.7, .7, .7] : tint.rays ?? [1, .86, .62]; rays.push(drawn[n * 3], drawn[n * 3 + 1], drawn[n * 3 + 2], x, y, z, ...t, see_.rays * Math.min(1, l * strength * thin * (flat ? .95 : .8)))
        } }
      }
    }
    this.seen = seen; void hidden
    { const lines = out.lines; if (look.folded && m.level === 'rays') for (let n = 0; n < P && lines.length < 200000; n++) { const h = m.into[n]; if (h >= 0 && see(n) && see(h)) { const l = Math.hypot(drawn[n * 3] - drawn[h * 3], drawn[n * 3 + 1] - drawn[h * 3 + 1], drawn[n * 3 + 2] - drawn[h * 3 + 2]); if (l < 8 * step) lines.push(drawn[n * 3], drawn[n * 3 + 1], drawn[n * 3 + 2], drawn[h * 3], drawn[h * 3 + 1], drawn[h * 3 + 2]) } } }
  }
  private edges() {
    const { gl, space } = this; if (!space || this.links) return; this.links = gl.createBuffer()!; const out: number[] = [], { drawn, across, W, P, step } = space
    for (let r = 0; r < P * W && out.length < 3e6; r++) { const o = across[r]; if (o <= r) continue; const n = Math.floor(r / W), q = Math.floor(o / W); if (space.D !== 0 && r % W < space.WAYS && Math.hypot(drawn[n * 3] - drawn[q * 3], drawn[n * 3 + 1] - drawn[q * 3 + 1], drawn[n * 3 + 2] - drawn[q * 3 + 2]) > 6 * step) continue; out.push(drawn[n * 3], drawn[n * 3 + 1], drawn[n * 3 + 2], drawn[q * 3], drawn[q * 3 + 1], drawn[q * 3 + 2]) }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.links); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW); this.linked = out.length / 3
  }
  matrix(wide: number): Float32Array {
    const { yaw, pitch, far, at } = this.camera, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
    // Right, up and towards us, with z up.
    const R = [cy, sy, 0], U = [-sy * sp, cy * sp, cp], B = [sy * cp, -cy * cp, sp], eye = at.map((x, i) => x + B[i] * far), dot = (v: number[]) => -(v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2]), f = 1 / Math.tan(.45), n = Math.max(.01, far / 200), z = far * 20
    const V = [R[0], U[0], B[0], 0, R[1], U[1], B[1], 0, R[2], U[2], B[2], 0, dot(R), dot(U), dot(B), 1], p = [f / wide, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0], out = new Float32Array(16)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) out[j * 4 + i] += p[k * 4 + i] * V[j * 4 + k]; return out
  }
  /**
   * What is shown, drawn on a canvas of its own at the size the old film had (FILM_SIZE, or the strip's own) times `ratio`:
   * what a film of it is made of, frame by frame, without the stage around it (the package's visuals, gen/visuals.mjs).
   */
  recorder(ratio = 1): { canvas: HTMLCanvasElement, draw: () => void, frames?: number, frame?: (k: number) => void } | null {
    const look = this.look, told = this.told, space = this.space; if (!look || !told || !space) return null
    if (look.film) { const st = new FilmStage(), [W, H] = filmSize(look.film), area = { x: W / 2, y: H / 2, wide: W, high: H }
      return { canvas: st.canvas, draw: () => st.draw(look.film!, space, this.shown[0], told.setup.sources, area, ratio, W * ratio, H * ratio, told.setup.theory) } }
    // a strip is drawn frame by frame as the old films were (first, a read's frames a tick, last), at its own size: one cell is one cell
    if (look.strip) { const st = new StripStage(), s = look.strip, W = s.width, H = s.height, area = { x: W / 2, y: H / 2, wide: W / .97, high: H / .9 }, until = told.until
      const at = (frame: number) => st.draw(told.setup, s, { tick: 0, phase: 1, rules: 0, until, frame }, area, ratio, W * ratio, H * ratio, [])
      const n = st.frames(told.setup, s, until)
      return { canvas: st.canvas, draw: () => at(n - 1), frames: n, frame: at } }
    return null
  }
  /** The tick drawn. */
  get tick() { return this.shown[0]?.tick }
  get split() { return !this.free && this.shown.length > 1 }
  render() {
    const { gl, canvas } = this, ratio = Math.min(2, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; this.dirty = true }
    if (!this.dirty && this.phase >= 1 || !w || !h) return; this.dirty = false; this.frame++
    gl.viewport(0, 0, w, h); gl.clearColor(.027, .027, .043, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, this.look?.blend === 'add' ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA)
    const areas = this.areas(); if (this.filmed) { this.reel.draw(this.look!.film!, this.space!, this.shown[0], this.told!.setup.sources, areas[0], ratio, w, h, this.told!.setup.theory); if (areas.length > 1 && this.shown[1]) { this.reel2.k = this.reel.k; this.reel2.x = this.reel.x; this.reel2.y = this.reel.y; this.reel2.draw(this.look!.film!, this.space!, this.shown[1], this.told!.setup.sources, areas[1], ratio, w, h, this.told!.setup.theory, true) } return this.sheetOut(this.reel.canvas) }
    if (this.stripped && painter(() => { this.dirty = true })) return this.film(areas[0], ratio, w, h); if (this.stripped) { gl.clearColor(.031, .035, .051, 1); gl.clear(gl.COLOR_BUFFER_BIT); return }
    for (let i = 0; i < areas.length; i++) {
      const vx = Math.round(areas[i].from * ratio), vw = Math.round(areas[i].to * ratio) - vx, M = this.onto(areas[i]), s = this.sides[i], [points, rays, lines] = this.programs; gl.viewport(vx, 0, vw, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(vx, 0, vw, h); const u = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n)
      const line = (b: WebGLBuffer, n: number, c: [number, number, number, number]) => { gl.useProgram(lines); gl.uniformMatrix4fv(u(lines, 'M'), false, M); gl.uniform4f(u(lines, 'colour'), ...c); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); for (const k of [1, 2, 3]) { gl.disableVertexAttribArray(k) } for (const k of [0, 1, 2, 3]) gl.vertexAttribDivisor(k, 0); gl.drawArrays(gl.LINES, 0, n) }
      if (this.look?.links && !this.free) { this.edges(); line(this.links!, this.linked, [.5, .5, .65, Math.min(.5, 40 / Math.sqrt(this.linked + 1))]) }
      if (this.folded && i === 0 && !this.free) line(this.folds, this.folded, [...FOLD, .22])
      if (s.rays && !this.free) {
        gl.useProgram(rays); gl.uniformMatrix4fv(u(rays, 'M'), false, M); gl.uniform2f(u(rays, 'view'), vw, h); gl.uniform1f(u(rays, 'phase'), Math.min(1, Math.max(0, this.phase))); gl.uniform1f(u(rays, 'wide'), .05 * (this.space?.step ?? 1) * (this.look?.size ?? 1)); gl.uniform1f(u(rays, 'long_'), this.look?.rays === 'flow' ? 1 : .55)
        gl.bindBuffer(gl.ARRAY_BUFFER, this.corner); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, s.buffers.rays); for (const [k, n, o] of [[1, 3, 0], [2, 3, 12], [3, 4, 24]]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(k, 1) }
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, s.rays)
      }
      gl.useProgram(points); gl.uniformMatrix4fv(u(points, 'M'), false, M); gl.uniform1f(u(points, 'scale'), h / 2 / Math.tan(.45)); gl.disableVertexAttribArray(3); for (const k of [0, 1, 2, 3]) gl.vertexAttribDivisor(k, 0)
      const put = (at: WebGLBuffer, colour: WebGLBuffer | null, size: WebGLBuffer | null, n: number, ring: 0 | 1 | 2) => { gl.uniform1i(u(points, 'ring'), ring); gl.bindBuffer(gl.ARRAY_BUFFER, at); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); if (colour) { gl.bindBuffer(gl.ARRAY_BUFFER, colour); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0) } else gl.disableVertexAttribArray(1); if (size) { gl.bindBuffer(gl.ARRAY_BUFFER, size); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0) } else gl.disableVertexAttribArray(2); gl.drawArrays(gl.POINTS, 0, n) }
      put(s.buffers.at, s.buffers.colour, s.buffers.size, s.points, s.soft ? 2 : 0)
      if (this.space && !this.free) for (const [which, c] of [[this.chosen, [1, 1, 1, .85]], [this.hover, [1, 1, 1, .6]], [this.second, [.3, 1, .6, 1]]] as [Uint8Array | number | null, number[]][]) {
        const xs: number[] = [], { drawn } = this.space, add = (n: number) => xs.push(drawn[n * 3], drawn[n * 3 + 1], drawn[n * 3 + 2]); if (typeof which === 'number') { if (which >= 0 && which < this.space.P) add(which) } else if (which) which.forEach((on, n) => { if (on && xs.length < 60000) add(n) }); if (!xs.length) continue
        gl.bindBuffer(gl.ARRAY_BUFFER, this.ring); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(xs), gl.DYNAMIC_DRAW); gl.vertexAttrib4f(1, c[0], c[1], c[2], c[3]); gl.vertexAttrib1f(2, 1.15 * this.space.step); put(this.ring, null, null, xs.length / 3, 1)
      }
    }
    gl.disable(gl.SCISSOR_TEST)
  }
  /** The strip, put on the stage as it was drawn. */
  private film(area: { x: number, y: number, wide: number, high: number }, ratio: number, w: number, h: number) {
    const { gl } = this, m = this.shown[0], one = (n: number) => n >= 0 ? [n] : []
    this.strip.draw(this.told!.setup, this.look!.strip!, { tick: m.tick, phase: this.phase, rules: m.pass, until: this.told!.until }, area, ratio, w, h, [
      { points: this.chosen ? [...this.chosen].flatMap((on, n) => on ? [n] : []) : [], colour: 'rgba(255,255,255,.85)' }, { points: one(this.hover), colour: 'rgba(255,255,255,.55)' }, { points: one(this.second), colour: 'rgb(77,255,153)' }])
    this.sheetOut(this.strip.canvas)
  }
  /** A picture drawn on a 2D canvas, put on the stage as it is. */
  private sheetOut(canvas: HTMLCanvasElement) {
    const { gl } = this
    if (!this.sheet) {
      const p = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, SHEET[0]], [gl.FRAGMENT_SHADER, SHEET[1]]] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x) } gl.linkProgram(p); this.sheet = { program: p, texture: gl.createTexture()! }
      gl.bindTexture(gl.TEXTURE_2D, this.sheet.texture); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    }
    gl.useProgram(this.sheet.program); gl.bindTexture(gl.TEXTURE_2D, this.sheet.texture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas)
    gl.disable(gl.BLEND); for (const k of [0, 1, 2, 3]) { gl.disableVertexAttribArray(k); gl.vertexAttribDivisor(k, 0) } gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  /** Where a place of the drawing is on the canvas (in its first area), or null when it is behind the eye. */
  screen(a: number, b: number, c: number): [number, number] | null {
    if (this.stripped || this.filmed) return null; const area = this.areas()[0]; if (!area) return null; const W = area.to - area.from, H = this.canvas.clientHeight, M = this.onto(area), w = M[3] * a + M[7] * b + M[11] * c + M[15]; if (w <= 0) return null
    return [area.from + ((M[0] * a + M[4] * b + M[8] * c + M[12]) / w + 1) / 2 * W, (1 - (M[1] * a + M[5] * b + M[9] * c + M[13]) / w) / 2 * H]
  }
  /** The place of the drawing under a point of the canvas, on the plane through `at` that faces the eye. */
  unscreen(x: number, y: number, at: number[]): number[] | null {
    const { yaw, pitch } = this.camera, R = [Math.cos(yaw), Math.sin(yaw), 0], U = [-Math.sin(yaw) * Math.sin(pitch), Math.cos(yaw) * Math.sin(pitch), Math.cos(pitch)]
    const s0 = this.screen(at[0], at[1], at[2]), sr = this.screen(at[0] + R[0], at[1] + R[1], at[2] + R[2]), su = this.screen(at[0] + U[0], at[1] + U[1], at[2] + U[2]); if (!s0 || !sr || !su) return null
    const a = sr[0] - s0[0], b = su[0] - s0[0], c = sr[1] - s0[1], d = su[1] - s0[1], det = a * d - b * c; if (Math.abs(det) < 1e-9) return null
    const dx = x - s0[0], dy = y - s0[1], al = (d * dx - b * dy) / det, be = (a * dy - c * dx) / det; return [0, 1, 2].map(i => at[i] + al * R[i] + be * U[i])
  }
  /** The point nearest to somewhere on the screen, or -1. */
  pick(x: number, y: number): number {
    if (this.stripped) return this.strip.pick(x, y)
    const { space, canvas } = this; if (!space || this.free) return -1; const area = this.areas().find(a => x < a.to); if (!area) return -1; const W = area.to - area.from, H = canvas.clientHeight, M = this.onto(area), X = x - area.from; let best = -1, least = 20 * 20, depth = Infinity; const m = this.shown[0]
    for (let n = 0; n < space.P; n++) {
      if ((this.inside && !this.inside[n]) || (m && !m.there[n]) || space.holes?.[n]) continue; const a = space.drawn[n * 3], b = space.drawn[n * 3 + 1], c = space.drawn[n * 3 + 2], w = M[3] * a + M[7] * b + M[11] * c + M[15]; if (w <= 0) continue
      const px = ((M[0] * a + M[4] * b + M[8] * c + M[12]) / w + 1) / 2 * W, py = (1 - (M[1] * a + M[5] * b + M[9] * c + M[13]) / w) / 2 * H, d = (px - X) ** 2 + (py - y) ** 2, close = Math.max(20, 160 / w * space.step) ** 2
      // Of those under the pointer, the one in front; else the nearest.
      if (d > Math.min(close, 900)) continue; if (d < least * .25 || (d < Math.max(least, 64) * 1.2 && w < depth)) { least = Math.max(d, 4); depth = w; best = n }
    } return best
  }
  turn(dx: number, dy: number) { if (this.filmed || this.stripped) return this.shift(dx, dy); this.own = true; this.camera.yaw -= dx * .006; this.camera.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.camera.pitch + dy * .006)); this.dirty = true }
  shift(dx: number, dy: number) { if (this.filmed) { this.reel.x += dx; this.reel.y += dy; this.dirty = true; return } if (this.stripped) { this.strip.x += dx; this.strip.y += dy; this.dirty = true; return } this.own = true; const { yaw, pitch, far } = this.camera, k = far * .9 / Math.max(1, this.canvas.clientHeight), R = [Math.cos(yaw), Math.sin(yaw), 0], U = [-Math.sin(yaw) * Math.sin(pitch), Math.cos(yaw) * Math.sin(pitch), Math.cos(pitch)]; for (const i of [0, 1, 2] as const) this.camera.at[i] += -dx * k * R[i] + dy * k * U[i]; this.dirty = true }
  zoom(by: number) { if (this.filmed) { this.reel.k = Math.max(.2, Math.min(40, this.reel.k / by)); this.dirty = true; return } if (this.stripped) { this.strip.k = Math.max(.2, Math.min(40, this.strip.k / by)); this.dirty = true; return } this.own = true; this.camera.far = Math.max(1, Math.min(5000, this.camera.far * by)); this.dirty = true }
  get flat(): number[] { const { yaw, pitch, far, at } = this.camera; return [yaw, pitch, far, ...at] }
  set flat(v: number[]) { this.own = true; this.camera = { yaw: v[0], pitch: v[1], far: v[2], at: [v[3], v[4], v[5]] }; this.dirty = true }
}
