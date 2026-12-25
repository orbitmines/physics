// Runs a session's world, wherever there is room: a page's worker, or the server. It is told what the session says and
// answers with what there is to see. It knows nothing of who is watching.
import { World, type Setup } from '../physics/World.ts'
import { Field } from '../physics/Field.ts'
import { Device, device } from '../physics/Device.ts'
import { space, structural, type Space } from '../physics/Space.ts'
import { kinds } from '../physics/Reading.ts'
import type { Clock, Level } from './Session.ts'

/** What a moment looks like: enough to draw it and to measure it. Rays are one number each: which kind stands there, or, for a field, how likely. */
export type Moment = {
  tick: number, pass: number, level: 'rays' | 'field', P: number, W: number
  /** Kind + 1, 0 for dark; with `level: field` how lit, of 255. */
  rays: Uint8Array
  /** Net polarity and charge of a way, of 127. For a field only. */
  signs?: Int8Array, charges?: Int8Array
  folds: Uint8Array, into: Int32Array, source: Int32Array, there: Uint8Array
  /** How many points this one stands for; how much was annihilated and made here since the start. */
  density: Float32Array, met: Float32Array, made: Float32Array
  /** Averages since the long exposure began: lit, net polarity, net charge, folds. */
  mean?: Float32Array, over?: number
  /** For a field, unrounded: how lit each point is, of one, and how much met at it this tick. */
  lit?: Float32Array, meets?: Float32Array
  /** For a field, unrounded: each point's net polarity, the mean over its ways (what an orbital is drawn from: Orbital.ts). */
  polar?: Float32Array
  /**
   * Whose is whose (Setup.parts), from the world run with the first body alone, the rest alone and none: how much more each
   * point is lit with the first alone (`one`) and with the rest alone (`two`) than with none, and how much more meets there for
   * the two of them together than for each alone - the meeting term's mixed part, Σ over facing rays of δ₁ δ₂ (`pair`).
   */
  parts?: { one: Float32Array, two: Float32Array, pair: Float32Array }
}
export type Shown = { moments: Moment[], tick: number, rate: number, on: 'card' | 'processor', stops?: string }
export type Saved = { tick: number, pass: number, state: Int32Array, reals?: Float32Array }
type Running = { what: World | Field, card?: Device, mean: Float32Array, over: number, back: { tick: number, saved: Saved }[], part?: number }

const HELD = 40
export class Runner {
  private setup?: Setup
  private level: Level = 'rays'
  private clock: Clock = { playing: false, speed: 8 }
  private runs: Running[] = []
  private exposing = false
  private gpu?: Promise<GPUDevice | null>
  private busy = false
  private due = 0
  private rate = 0
  private loading = 0
  private timer?: ReturnType<typeof setTimeout>
  private went = ''
  private ruled?: string
  private readonly show: (s: Shown, last: boolean) => void
  private readonly fail: (says: string) => void
  private readonly useCard: boolean
  constructor(show: Runner['show'], fail: Runner['fail'], useCard = true) { this.show = show; this.fail = fail; this.useCard = useCard }

  get tick() { return this.runs[0]?.what.tick ?? 0 }
  /** What the session says now. The world is only made again where something about it changed. */
  async load(setup: Setup, level: Level, from?: Saved[]) {
    const was = this.setup, same = was && this.level === level && JSON.stringify({ ...was, events: 0 }) === JSON.stringify({ ...setup, events: 0 })
    const events = JSON.stringify(setup.events), had = JSON.stringify(was?.events)
    if (same && events === had && !from) return
    const n = ++this.loading, at = this.tick
    await this.idle(); if (n !== this.loading) return
    // Something more done by hand from now on: what already happened stays as it is.
    const fresh = same && !from && was && setup.events.every(e => e.tick >= at && !structural(e.edit) || was.events.some(w => JSON.stringify(w) === JSON.stringify(e))) && was.events.every(w => setup.events.some(e => JSON.stringify(e) === JSON.stringify(w)))
    const saved = from ?? (fresh ? this.save() : undefined)
    this.setup = setup; this.level = level
    try {
      const runs = (level === 'both' ? ['rays', 'field'] : [level]).map((l): Running => { const w = new World(setup), what = l === 'field' ? new Field(w) : w; return { what, mean: new Float32Array(w.space.P * 4), over: 0, back: [] } })
      if (setup.parts && setup.sources.length > 1) partsOf(setup).forEach((s, part) => { const w = new World(s), what = level === 'rays' ? w : new Field(w); runs.push({ what, mean: new Float32Array(0), over: 0, back: [], part }) })
      saved?.forEach((s, i) => { if (runs[i]) { runs[i].what.load(s); if (fresh) { runs[i].back = this.runs[i].back; const now = setup.events.filter(e => e.tick === s.tick && !was!.events.some(w => JSON.stringify(w) === JSON.stringify(e))); const what = runs[i].what; if (!s.pass) for (const e of now) { if (what instanceof World) what.edit(e.edit); else what.edit(e.edit) } } } })
      this.end(); this.runs = runs
      if (this.useCard) for (const r of runs) if ((r.what instanceof Field ? r.what.world : r.what).space.P * (r.what instanceof Field ? r.what.world : r.what).space.W > 12000) { const gpu = await (this.gpu ??= device()); if (gpu && n === this.loading) r.card = await Device.of(r.what, gpu) ?? undefined }
      if (n !== this.loading) return
      // Its own time starts now: the time spent making it is not owed as ticks, so a changed world plays from 0 at its pace.
      this.due = 0
      this.look(true)
    } catch (e) { this.runs = []; this.fail(e instanceof Error ? e.message : String(e)) }
    this.go()
  }
  /** Playing, how fast, where to. */
  set(clock: Clock) {
    const to = clock.to, first = this.ruled === undefined; this.clock = clock; this.due = 0
    if (clock.rule !== this.ruled) { this.ruled = clock.rule ?? ''; if (!first && clock.rule && to?.n === this.went) return void this.rule().then(() => this.go()) }
    this.ruled ??= ''
    if (to && to.n !== this.went) { this.went = to.n; void this.to(to.tick) } else this.go()
  }
  expose(on: boolean) { if (this.exposing === on) return; this.exposing = on; for (const r of this.runs) { r.mean.fill(0); r.over = 0 } if (on) this.average(); this.look(true) }
  private async idle() { while (this.busy) await new Promise(r => setTimeout(r, 2)) }
  private go() { clearTimeout(this.timer); if (this.clock.playing && this.runs.length) this.timer = setTimeout(() => void this.beat(), 0) }
  /** As many ticks as are due, and no more than fit before the next picture. */
  private async beat() {
    if (this.busy || !this.runs.length) return; this.busy = true
    const now = performance.now(); let ran = 0; this.due = Math.min(this.due || now, now)
    try {
      const want = this.clock.speed >= 1000 ? Infinity : Math.floor((now - this.due) * this.clock.speed / 1000), end = Math.max(0, Math.min(want, (this.clock.until ?? Infinity) - this.tick))
      const E = Math.max(0, Math.round(this.clock.every ?? 0))
      // a strobe on the card: run straight on to its next tick and read the card back only there (a read of the whole field costs
      // more than the ticks between)
      const card = this.runs.every(r => r.card), strobe = E > 1 && card
      while (ran < end && performance.now() - now < (strobe ? 1000 : 30)) { const n = Math.min(card ? Math.min(end - ran, 16) : 1, E ? E - this.tick % E : Infinity); await this.advance(n); ran += n; if (E && this.tick % E === 0) break }
      if (ran) { this.due = want === Infinity || ran < want ? performance.now() : this.due + ran * 1000 / this.clock.speed; this.rate = this.rate * .8 + .2 * ran * 1000 / Math.max(1, performance.now() - now)
        if (!strobe || this.tick % E === 0 || this.tick >= (this.clock.until ?? Infinity)) { if (strobe) await this.peek(); else await this.get(); this.average(); this.look(this.tick >= (this.clock.until ?? Infinity)) } }
    } catch (e) { this.clock = { ...this.clock, playing: false }; this.fail(e instanceof Error ? e.message : String(e)) }
    this.busy = false; clearTimeout(this.timer)
    if (this.clock.playing && this.clock.loop !== undefined && this.clock.until && this.tick >= this.clock.until) this.timer = setTimeout(() => void this.to(0), Math.max(300, 1000 * (1 + this.clock.loop) / this.clock.speed))
    if (this.clock.playing && this.tick < (this.clock.until ?? Infinity)) this.timer = setTimeout(() => void this.beat(), Math.max(1, Math.min(250, this.clock.speed >= 1000 ? 1 : 1000 / this.clock.speed - (performance.now() - this.due))))
  }
  private async advance(n: number) {
    for (const r of this.runs) {
      const { what } = r, events = (what instanceof Field ? what.setup : what.setup).events
      if (r.card && !what.pass) {
        // The card runs up to where something is done by hand; that is done here.
        for (let left = n; left > 0;) {
          const next = events.filter(e => !structural(e.edit) && e.tick > what.tick).reduce((a, e) => Math.min(a, e.tick), Infinity), some = Math.min(left, next - what.tick - 1)
          if (some > 0) { r.card.run(some); left -= some; this.behind.add(r) } else { await this.fetch(r); what.run(1); r.card.put(); left-- }
        }
      } else { await this.fetch(r); for (let k = 0; k < n; k++) { if (what.pass) while (what.pass) what.step(); else what.run(1); if (this.exposing && n > 1) this.averageOne(r) } r.card?.put() }
      // a copy to go back to every so often - the further apart the more a copy weighs: taking one off the card costs all of it
      const weighs = what instanceof Field ? what.reals.byteLength + what.world.state.byteLength : what.state.byteLength
      if (what.tick - (r.back.at(-1)?.tick ?? -Infinity) >= (r.back.length > HELD / 2 ? 64 : 8) * Math.max(1, Math.round(weighs / 2e7))) { await this.fetch(r); r.back.push({ tick: what.tick, saved: what.save() }); this.thin(r) }
    }
  }
  private behind = new Set<Running>()
  /** What the card has, here. Where the card stopped, what was kept last goes on without it. */
  private async fetch(r: Running) {
    if (!this.behind.delete(r)) return
    try { await r.card!.get() } catch {
      const to = r.what.tick; r.card = undefined; this.gpu = Promise.resolve(null)
      if (r.back.length) r.what.load(r.back.at(-1)!.saved); else { const w = new World(this.setup!); r.what.load((r.what instanceof Field ? new Field(w) : w).save()) }
      r.what.run(to - r.what.tick)
    }
  }
  private async get() { for (const r of this.runs) await this.fetch(r) }
  /** For a strobed look: only the rays' lists off the card, which is all it draws from - the card stays ahead of what is here. */
  private async peek() { for (const r of this.runs) if (r.card && r.what instanceof Field) await r.card.getSome(r.what.species.map(x => x.name)); else await this.fetch(r) }
  /** What is kept to go back to: near ones close together, far ones further apart, and never more than a little memory. */
  private thin(r: Running) { const size = r.back[0].saved.state.byteLength + (r.back[0].saved.reals?.byteLength ?? 0), most = Math.max(2, Math.min(HELD, Math.floor(3e8 / size))); while (r.back.length > most) { let worst = 0, least = Infinity; for (let i = 1; i < r.back.length - 1; i++) { const gap = (r.back[i + 1].tick - r.back[i - 1].tick) / (r.back.at(-1)!.tick - r.back[i].tick + 8); if (gap < least) { least = gap; worst = i } } r.back.splice(worst || 0, 1) } }
  /** To any tick: from the nearest one that was kept, or from the start. */
  async to(tick: number) {
    const n = ++this.loading; await this.idle(); if (n !== this.loading || !this.setup || !this.runs.length) return
    this.busy = true
    try {
      // On the card and forward only: it runs on from where it is, and only the rays' lists come off it (a whole field off and back
      // on costs more than many ticks).
      const onward = this.runs.every(r => r.card && r.what instanceof Field && !r.what.pass && tick >= r.what.tick)
      for (const r of this.runs) {
        if (onward) { r.mean.fill(0); r.over = 0; continue }
        await this.fetch(r); const back = r.back.filter(b => b.tick <= tick).at(-1)
        if (tick < r.what.tick || r.what.pass) { if (back) r.what.load(back.saved); else { const w = new World(this.setup); r.what.load((r.what instanceof Field ? new Field(w) : w).save()) } r.back = r.back.filter(b => b.tick <= tick) }
        r.mean.fill(0); r.over = 0; r.card?.put()
      }
      const started = performance.now(); let shown = started
      while (this.tick < tick && n === this.loading) { await this.advance(Math.min(tick - this.tick, this.runs.every(r => r.card) ? 64 : 1)); if (performance.now() - shown > 200) { if (onward) await this.peek(); else await this.get(); this.look(false); shown = performance.now(); await new Promise(r => setTimeout(r, 0)) } }
      if (onward) await this.peek(); else await this.get(); this.average(); this.look(true)
    } catch (e) { this.fail(e instanceof Error ? e.message : String(e)) }
    this.busy = false; this.go()
  }
  /** Taken over from someone else: on from what they had, up to where they were. */
  async resume(clock: Clock, tick: number) { this.clock = clock; this.went = clock.to?.n ?? ''; this.ruled = clock.rule ?? ''; if (this.tick !== tick) await this.to(tick); else this.go() }
  /** The next rule only: to see what each does. */
  async rule() { await this.idle(); if (!this.runs.length) return; this.busy = true; await this.get(); for (const r of this.runs) { r.what.step(); r.card?.put() } this.look(true); this.busy = false }
  save(): Saved[] { return this.runs.map(r => r.what.save()) }
  async saved(): Promise<Saved[]> { await this.idle(); await this.get(); return this.save() }
  get worlds() { return this.runs.map(r => r.what) }

  private average() { if (this.exposing) for (const r of this.runs) this.averageOne(r) }
  private averageOne(r: Running) {
    if (r.part !== undefined) return
    const { P, W } = (r.what instanceof Field ? r.what.world : r.what).space, n = ++r.over, add = (i: number, v: number) => { r.mean[i] += (v - r.mean[i]) / n }
    if (r.what instanceof Field) { const { species, of } = r.what; for (let p = 0; p < P; p++) { let lit = 0, sign = 0, charge = 0, folds = 0; for (let d = 0; d < W; d++) { const i = p * W + d; for (const s of species) { const v = of[s.name][i]; lit += v; sign += v * (s.kind.polarity ?? 0); charge += v * (s.kind.charge ?? 0) } folds += of.held[i] } add(p * 4, lit / W); add(p * 4 + 1, sign / W); add(p * 4 + 2, charge / W); add(p * 4 + 3, folds) } return }
    const { of } = r.what, { active, polarity, charge, folds } = of
    for (let p = 0; p < P; p++) { let lit = 0, sign = 0, q = 0, f = 0; for (let d = 0; d < W; d++) { const i = p * W + d; if (active[i]) { lit += active[i]; if (polarity) sign += polarity[i]; if (charge) q += charge[i] } f += folds[i] } add(p * 4, lit / W); add(p * 4 + 1, sign / W); add(p * 4 + 2, q / W); add(p * 4 + 3, f) }
  }
  moment(r: Running): Moment {
    const mean = this.exposing ? { mean: r.mean.slice(), over: r.over } : {}
    return { ...momentOf(r.what), ...mean }
  }
  private look(last: boolean) { if (this.runs.length) this.show({ moments: this.runs.filter(r => r.part === undefined).map((r, i) => i ? this.moment(r) : { ...this.moment(r), ...(this.runs.some(p => p.part !== undefined) ? { parts: partsMoment(this.runs.filter(p => p.part !== undefined).map(p => p.what)) } : {}) }), tick: this.tick, rate: this.rate, on: this.runs.some(r => r.card) ? 'card' : 'processor' }, last) }
  end() { for (const r of this.runs) r.card?.end(); this.behind.clear(); this.runs = [] }
  stop() { clearTimeout(this.timer); this.loading++; this.clock = { ...this.clock, playing: false }; this.end(); this.setup = undefined }
}

/** What Moment.parts says, off the three runs beside the world. */
export function partsMoment(runs: (World | Field)[]): Moment['parts'] {
  const world = (x: World | Field) => x instanceof Field ? x.world : x, { P, W, opposite } = world(runs[0]).space
  const way = (x: World | Field) => { if (x instanceof Field) { const out = new Float64Array(P * W); for (const s of x.species) { const f = x.of[s.name]; for (let r = 0; r < P * W; r++) out[r] += f[r] } return out } return Float64Array.from(x.of.active, v => +(v > 0)) }
  const [a, b, none] = runs.map(way), one = new Float32Array(P), two = new Float32Array(P), pair = new Float32Array(P)
  for (let n = 0; n < P; n++) { let x = 0, y = 0, z = 0; for (let d = 0; d < W; d++) { const r = n * W + d, o = opposite[r], da = a[r] - none[r], db = b[r] - none[r]; x += da; y += db; if (o > r) z += da * (b[o] - none[o]) + db * (a[o] - none[o]) } one[n] = x / W; two[n] = y / W; pair[n] = z }
  return { one, two, pair }
}
/** The first body alone, the rest alone, none: the others stay where they are and go where they go, but send nothing. */
export const partsOf = (setup: Setup): Setup[] => [[0], setup.sources.map((_, k) => k).slice(1), []].map(lit => ({ ...setup, parts: undefined, sources: setup.sources.map((s, k) => lit.includes(k) ? s : { ...s, bright: '0', plan: undefined }) }))
const byte = (x: number) => Math.max(0, Math.min(255, Math.round(x)))
export function momentOf(what: World | Field): Moment {
  const world = what instanceof Field ? what.world : what, { P, W } = world.space, { of } = world, rays = new Uint8Array(P * W), folds = new Uint8Array(P * W)
  const shared = { tick: what.tick, pass: what.pass, P, W, into: of.into.slice(), source: of.source.slice(), there: Uint8Array.from(of.there) }
  if (what instanceof Field) {
    const signs = new Int8Array(P * W), charges = new Int8Array(P * W), dark = new Float32Array(P)
    // one pass over the rays, each species' list and numbers looked up once (a big field has millions of rays)
    const lists = what.species.map(s => what.of[s.name]), pol = what.species.map(s => s.kind.polarity ?? 0), chg = what.species.map(s => s.kind.charge ?? 0), K = lists.length, held = what.of.held
    const lit = new Float32Array(P), meets = new Float32Array(P), aim = what.of.aim, polar = new Float32Array(P)
    for (let n = 0; n < P; n++) { let ln = 0, mn = 0, pn = 0
      for (let d = 0; d < W; d++) { const r = n * W + d; let l = 0, sign = 0, q = 0; for (let k = 0; k < K; k++) { const v = lists[k][r]; l += v; sign += v * pol[k]; q += v * chg[k] }
        rays[r] = byte(l * 255); signs[r] = Math.round(sign * 127); charges[r] = Math.round(q * 127); folds[r] = byte(held[r] * 32); ln += l; pn += sign; if (aim) mn += aim[r] / 2 }
      lit[n] = ln / W; meets[n] = mn; polar[n] = pn / W }
    const S = Math.max(1, world.S), grow = new Float32Array(P); for (let n = 0; n < P; n++) grow[n] = what.of.wdark[n] * what.of.fresh[n] / 3
    const body = { momentum: of.momentum.slice(0, 3 * S), mass: of.mass.slice(0, S), store: what.of.store.slice(), push: what.of.push.slice(), born: what.of.dark.slice(), grow, pushp: what.of.pushp.slice() }
    return { ...shared, level: 'field', rays, signs, charges, folds, density: what.of.space.slice(), met: what.of.lost.slice(), made: dark, lit, meets, polar, body }
  }
  const list = kinds(world.setup.theory, true), fields = world.setup.theory.fields
  const which = (r: number) => 1 + Math.max(0, list.findIndex(k => fields.every(f => k[f.name] === of[f.name][r])))
  for (let r = 0; r < P * W; r++) { if (of.active[r]) rays[r] = fields.length ? which(r) : 1; folds[r] = byte(of.folds[r]) }
  return { ...shared, level: 'rays', rays, folds, density: Float32Array.from(of.density), met: Float32Array.from(of.met), made: Float32Array.from(of.made) }
}
/** The same space, for whoever only looks. */
export const spaceOf = (setup: Setup): Space => space(setup.space, setup.events.filter(e => structural(e.edit)).map(e => e.edit))
