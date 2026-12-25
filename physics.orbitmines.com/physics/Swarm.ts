// STARS IN THE FIELD: as many stars as there are, each where it is inside a cell, in the field the rules make (Field.ts, read
// off any rule set by Reading.ts - nothing here is one theory's). As the old setup's medium held its bodies (Medium.ray,
// `Hole`): every point a star stands on is a body of the field for that step - one body a point, however many stars share
// it, sending as brightly as their mass says - and the rest of the points are the vacuum. The field runs a few ticks with
// them, standing from step to step, and each star is pushed by what its point is pushed by (G/S.v as Field `_sinks` reads it),
// over the mass of the point's body - as the world has it, the rays it sends a tick and never less than one.
//
// Its scale is the field's own: a lone body measured once in the same box (`law`) says how hard a mass pulls at a distance,
// so a mass in suns and a length in kpc are carried into it through that law and nothing else.
import type { Theory } from '../ray/Program.ts'
import { Device } from './Device.ts'
import { Field } from './Field.ts'
import type { SpaceSetup } from './Space.ts'
import { AS_WRITTEN, World, type Setup } from './World.ts'
import type { Readings } from './Kernel.ts'

export type SwarmSetup = { theory: Theory, readings?: Readings, geometry: string, size: [number, number, number], ends?: SpaceSetup['ends'], lit?: string,
  /** How bright the densest point is let be, and the faintest: a star with no mass. */ most?: number, least?: number }
const ONE = 2147483647
export class Swarm {
  readonly world: World; readonly field: Field; readonly device: Device | null
  readonly P: number; readonly W: number; readonly size: [number, number, number]; readonly flat: boolean
  /** The field's own pull of a lone body: what one ray a tick pulls at one step, the faintest body's push over its mass times r². */
  G = 0
  /** Brightness a unit of mass: set from the heaviest point the first time, then kept, so a pull is always the same mass's. */
  per = 0
  readonly most: number; readonly least: number
  private readonly bodyOf: Int32Array
  private constructor(world: World, field: Field, device: Device | null, s: SwarmSetup) {
    this.world = world; this.field = field; this.device = device; this.P = world.space.P; this.W = world.space.W; this.size = s.size; this.flat = world.space.D < 3
    this.most = s.most ?? .2; this.least = s.least ?? .002
    // every point has a body of its own, unlit until a star stands there
    this.bodyOf = Int32Array.from(world.of.source)
  }
  /** A box of the rules' space, run on the card where there is one and it fits, else here. */
  static async make(s: SwarmSetup, gpu?: GPUDevice | null): Promise<Swarm> {
    const [X, Y, Z] = s.size, P = X * Y * Z
    const setup: Setup = { theory: s.theory, readings: s.readings ?? AS_WRITTEN, seed: 1, events: [], start: { lit: s.lit ?? '.198' },
      space: { geometry: s.geometry, size: s.size, ends: s.ends ?? ['open', 'open', 'open'] },
      sources: [{ name: 'star', points: { where: '1 == 1' }, bright: '0', moves: false, crowd: { count: P, seed: 1 } }] }
    const world = new World(setup), field = new Field(world), device = gpu ? await Device.of(field, gpu) : null
    const it = new Swarm(world, field, device, s)
    for (let n = 0; n < it.P; n++) world.of.source[n] = -1
    await it.measure(); return it
  }
  /** The point a place (in steps, about the box's middle) is in, or -1 outside. */
  pointOf(x: number, y: number, z: number) {
    const [X, Y, Z] = this.size, i = Math.round(x) + (X >> 1), j = Math.round(y) + (Y >> 1), k = this.flat ? 0 : Math.round(z) + (Z >> 1)
    return i < 0 || j < 0 || k < 0 || i >= X || j >= Y || k >= Z ? -1 : (k * Y + j) * X + i
  }
  /** What a point's body is lit by: as bright on every way. */
  private light(n: number, b: number) { const k = this.bodyOf[n], v = Math.round(Math.max(0, Math.min(1, b)) * ONE), br = this.world.of.bright; for (let d = 0; d < this.W; d++) br[k * this.W + d] = v; this.world.of.source[n] = b > 0 ? k : -1 }
  private async put() { if (this.device) this.device.putSome(['source', 'momentum'], ['bright'], ['push', 'pushl']) }
  private async run(ticks: number) { if (this.device) { this.device.run(ticks); await this.device.getSome(['pushp']) } else this.field.run(ticks) }
  /** The lone body's law in this box: a body at the middle, a faint one some steps off, the faint one's push over its mass. */
  private async measure() {
    // a shell of faint bodies round it, so the law is the pull on the mean over every heading, not along one line
    const r = Math.max(3, Math.min(6, Math.floor(Math.min(...this.size.filter(x => x > 1)) / 5))), a = this.pointOf(0, 0, 0), B = this.most, shell: [number, number, number][] = []
    for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) for (let z = this.flat ? 0 : -r; z <= (this.flat ? 0 : r); z++) if (Math.abs(Math.hypot(x, y, z) - r) < .5) shell.push([x, y, z])
    this.light(a, B); for (const [x, y, z] of shell) this.light(this.pointOf(x, y, z), this.least); await this.put(); await this.run(Math.max(40, 3 * this.size[0]))
    let g = 0, k = 0; for (const [x, y, z] of shell) { const n = this.pointOf(x, y, z), p = this.field.of.pushp, R = Math.hypot(x, y, z); g += -(p[n * 3] * x + p[n * 3 + 1] * y + p[n * 3 + 2] * z) / R / this.massOf(this.least) * R * R; k++ }
    this.G = g / k / (this.W * B)
    if (!(this.G > 0)) throw new Error(`These rules pull nothing in this box: a lone body's mean push over a shell ${(g / k).toExponential(3)}`)
    this.light(a, 0); for (const [x, y, z] of shell) this.light(this.pointOf(x, y, z), 0)
  }
  /** A body's mass, as the world has it: how many rays it sends a tick, and never less than one (World.ts begin). */
  massOf(b: number) { return Math.max(1, this.W * b) }
  private lit: number[] = []
  /**
   * Each star's push, steps a tick² (a share of c a tick, each tick): the stars where they are (x, y, z in steps about the box's
   * middle, 3 a star), with their masses (any unit, the same each call), after `ticks` of the field with them.
   */
  async pull(xyz: Float32Array | Float64Array, mass: Float32Array | Float64Array, ticks: number) {
    const n = mass.length, at = new Int32Array(n), M = new Float64Array(this.P)
    for (let i = 0; i < n; i++) { const p = at[i] = this.pointOf(xyz[3 * i], xyz[3 * i + 1], xyz[3 * i + 2]); if (p >= 0) M[p] += mass[i] }
    if (!this.per) { let top = 0; for (const m of M) top = Math.max(top, m); this.per = top ? (this.most - this.least) / top : 0 }
    for (const p of this.lit) this.light(p, 0); this.lit = []
    for (let i = 0; i < n; i++) { const p = at[i]; if (p >= 0 && this.world.of.source[p] < 0) { this.light(p, this.least + this.per * M[p]); this.lit.push(p) } }
    this.world.of.momentum.fill(0); this.field.of.push.fill(0); this.field.of.pushl.fill(0)
    await this.put(); await this.run(ticks)
    const out = new Float32Array(3 * n), pp = this.field.of.pushp
    for (let i = 0; i < n; i++) { const p = at[i]; if (p < 0) continue; const m = this.massOf(this.least + this.per * M[p]); for (let c = 0; c < 3; c++) out[3 * i + c] = pp[p * 3 + c] / m }
    return out
  }
  /** What one unit of mass is, for the pull to be `G` (any units) a unit mass at a unit length: the rules' own law, carried. */
  scale(G: number, length: number) { return { push: G / (this.G * this.W * this.per) / (length * length) } }
  end() { this.device?.end() }
}
