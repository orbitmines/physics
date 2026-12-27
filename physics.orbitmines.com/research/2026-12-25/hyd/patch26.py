import sys
p = sys.argv[1]; s = open(p).read()
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, (old[:70], s.count(old)); s = s.replace(old, new)
rep("""/** The charges a pair across an edge is given by (`pairs`): -1, 0, +1, and the six unordered pairs of them. */
const C3 = ['m', 'z', 'p'], pairKey = (a: string, b: string) => C3.indexOf(a) <= C3.indexOf(b) ? a + b : b + a, PAIRS = ['mm', 'mz', 'mp', 'zz', 'zp', 'pp']
""", """/** The charges of + rays a link's two ends are told apart by (m, z, p for -1, 0, +1), and the nine ordered pairs of them. */
const C3 = ['m', 'z', 'p'], PAIRS = C3.flatMap(a => C3.map(b => a + b))

/**
 * THE WHOLE SUB-CYCLES OF A SPACE'S CLOSED WAYS. From a link's far end, straight on (`opposite`) is a closed way; its link's far
 * end, straight on again, is the next link of the sub-cycle: every other link round a great circle, back to where it began. A
 * sub-cycle is kept only if a ray turned back on any of its ways (behind, then one step straight on: opposite[across[opposite[w]]])
 * lands on one of its ways, so that all of it lit alike meets alike on every link, turns back whole and lands on itself.
 */
export function subCycles(across: ArrayLike<number>, opposite: ArrayLike<number>, W: number, WAYS: number): { links: [number, number][], ways: number[] }[] {
  const closed = (r: number) => r >= 0 && r % W >= WAYS && across[r] >= 0, out: { links: [number, number][], ways: number[] }[] = [], seen = new Set<number>()
  for (let r = 0; r < across.length; r++) {
    if (!closed(r) || across[r] < r || seen.has(r)) continue
    const links = [r]; let end = across[r], round = false
    for (let k = 0; k < across.length; k++) {
      const x = opposite[end]; if (!closed(x)) break
      const y = opposite[across[x]]; if (!closed(y)) break
      const L = Math.min(y, across[y]); if (L === r) { round = true; break }
      if (links.includes(L)) break
      links.push(L); end = across[y]
    }
    if (!round) continue
    const ways = links.flatMap(L => [L, across[L]]), on = new Set(ways)
    if (!ways.every(w => closed(opposite[w]) && on.has(opposite[across[opposite[w]]]))) continue
    links.forEach(L => seen.add(L)); out.push({ links: links.map((L): [number, number] => [L, across[L]]), ways })
  }
  return out
}
""")
rep("  constructor(world: World, sent = false, given: { pairs?: boolean } = {}) {", "  constructor(world: World, sent = false) {")
rep("""    if (readings.holds !== 'one') throw new Error('The field is read for ways that hold one ray')
""", """    if (readings.holds !== 'one') throw new Error('The field is read for ways that hold one ray')
    // Whole sub-cycles are read where alike rays meeting turn back (a meeting, and a move that sends turned-back rays behind) and
    // the rays carry a polarity; on a space with none, nothing below changes.
    const turnsBack = ts.some(t => t.does === 'meet') && ts.some(t => t.does === 'move' && t.back.some(Boolean)) && every.some(k => (k.polarity ?? 0) !== 0)
    this.subs = turnsBack && s.extra ? subCycles(world.of.across, world.of.opposite, s.W, s.WAYS) : []
""")
rep("['held', P * W], ...(given.pairs ? PAIRS.map((k): [string, number] => [`pair_${k}`, P * W]) : []),", "['held', P * W], ...(this.subs.length ? PAIRS.map((k): [string, number] => [`pair_${k}`, P * W]) : []),")
i0 = s.index("        // WHAT IS GIVEN OF THE PAIRS ACROSS AN EDGE (`pairs`).")
i1 = s.index("        const pk = given.pairs === true,")
s = s[:i0] + """        // THE JOINT OF A LINK OF A SUB-CYCLE. The table above takes an edge's two ends as independent. On a link of a sub-cycle
        // (subCycles) they are not: with the chance T that the sub-cycle is whole both ends hold its + rays, and otherwise both are
        // free. What that adds to the product is given as pair_ab[r], the covariance of a + of charge a on r's end with a + of
        // charge b on the far end (closure, below); + with + gains it, what a row or a column gains is taken from its dark, dark
        // with dark gets the rest back, and `lam` scales it back where a term would fall below nought.
""" + s[i1:]
rep("        const pk = given.pairs === true,", "        const pk = this.subs.length > 0,")
rep("`kx_${a}${b} := A${a} * B${b} > real(0.000000001) ? pair_${pairKey(a, b)}[r] * sqrt(A${a} * (1 - A${a}) * B${b} * (1 - B${b})) / (A${a} * B${b}) : real(0)`",
    "`kx_${a}${b} := A${a} * B${b} > real(0.000000001) ? pair_${a}${b}[r] / (A${a} * B${b}) : real(0)`")
# step with the closure
rep("""  step() {
    this.setTick(this.tick)
    if (this.pass === 0) for (const k of this.kernels) if (k.rule < 0) k.run()
    for (const k of this.kernels) if (k.rule === this.pass) k.run()""", """  step() {
    this.setTick(this.tick)
    if (this.pass === 0) for (const k of this.kernels) if (k.rule < 0) k.run()
    if (this.subs.length) this.closure('before')
    for (const k of this.kernels) if (k.rule === this.pass) k.run()""")
rep("""    if (++this.pass >= this.setup.theory.rules.length) { this.pass = 0; this.tick++; this.world.tick = this.tick; this.act() }
  }
  run(ticks = 1)""", """    if (++this.pass >= this.setup.theory.rules.length) { if (this.subs.length) this.closure('end'); this.pass = 0; this.tick++; this.world.tick = this.tick; this.act() }
  }
  /** The whole sub-cycles (subCycles) and the chance each is whole. */
  readonly subs: { links: [number, number][], ways: number[] }[]
  readonly whole: Float64Array = new Float64Array(0)
  private landed: (number[] | null)[] | null = null
  /*
   * THE SUB-CYCLE CLOSURE. Two populations: the free rays on the field, and T_c, the chance sub-cycle c is whole. Each is read
   * from the rules on the field, nothing from the rays:
   *   holds:  whole, every link of it meets alike and turns back, and lands on its own ways (subCycles checks the landing); at
   *           the meeting its links are given the joint of the two branches, T (H_r H_o / T) + (1 - T) (F_r F_o / (1 - T)), where
   *           H is the whole branch's + at an end (T, in the charges the end holds) and F = A - H the free part.
   *   breaks: where a − ray from outside lands on one of its ways in the move: the move run on the free part alone (its own +
   *           taken off, state put back after) says how much − lands on each way, q_w; it stays whole with prod (1 - q_w). A
   *           link parted (across changed) ends it.
   *   forms:  where every way of it is lit + in the free part: prod over its ways of (A_w - T) / (1 - T), at the tick's end.
   */
  private closure(when: 'before' | 'end') {
    const sp = this.species, acr = this.world.of.across, T = this.whole, subs = this.subs
    const cls = sp.map(x => (x.kind.polarity ?? 0) > 0 ? (x.kind.charge ?? 0) + 1 : -1), neg = sp.map(x => (x.kind.polarity ?? 0) < 0)
    const plus = (r: number) => { const a = [0, 0, 0]; for (let i = 0; i < sp.length; i++) if (cls[i] >= 0) a[cls[i]] += this.of[sp[i].name][r]; return a }
    const all = (a: number[]) => a[0] + a[1] + a[2]
    for (let k = 0; k < subs.length; k++) if (T[k] >= 0 && subs[k].links.some(([r, o]) => acr[r] !== o)) T[k] = -1
    const t = this.tables.find(x => x.rule === this.pass)
    if (when === 'before' && t?.does === 'meet') {
      const cv = PAIRS.map(k => this.of[`pair_${k}`])
      for (let k = 0; k < subs.length; k++) { for (const w of subs[k].ways) for (const v of cv) v[w] = 0
        const z = T[k]; if (!(z > 1e-12)) continue
        for (const [r, o] of subs[k].links) for (const [x, y] of [[r, o], [o, r]]) {
          const Ax = plus(x), Ay = plus(y), sx = all(Ax), sy = all(Ay), Hx = Ax.map(v => sx > 0 ? z * v / sx : 0), Hy = Ay.map(v => sy > 0 ? z * v / sy : 0)
          for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) cv[a * 3 + b][x] = Hx[a] * Hy[b] / z + (1 - z > 1e-9 ? (Ax[a] - Hx[a]) * (Ay[b] - Hy[b]) / (1 - z) : 0) - Ax[a] * Ay[b] } } }
    if (when === 'before' && t?.does === 'move' && subs.some((_, k) => T[k] > 0)) {
      const saved = this.save()
      for (let k = 0; k < subs.length; k++) if (T[k] > 0) for (const w of subs[k].ways) { const a = all(plus(w)), keep = a > 0 ? Math.max(0, 1 - T[k] / a) : 1; for (let i = 0; i < sp.length; i++) if (cls[i] >= 0) this.of[sp[i].name][w] *= keep }
      for (const k of this.kernels) if (k.rule === this.pass) k.run()
      this.landed = subs.map((c, k) => T[k] > 0 ? c.ways.map(w => { let v = 0; for (let i = 0; i < sp.length; i++) if (neg[i]) v += this.of[sp[i].name][w]; return Math.min(1, Math.max(0, v)) }) : null)
      this.load(saved) }
    if (when === 'end') {
      for (let k = 0; k < subs.length; k++) { if (T[k] < 0) continue
        const q = this.landed?.[k]; if (q) T[k] *= q.reduce((a, v) => a * (1 - v), 1)
        const A = subs[k].ways.map(w => all(plus(w))), z = T[k], form = 1 - z > 1e-9 ? A.reduce((a, v) => a * Math.min(1, Math.max(0, (v - z) / (1 - z))), 1) : 0
        T[k] = Math.min(z + (1 - z) * form, ...A) }
      this.landed = null }
  }
  run(ticks = 1)""")
open(p, 'w').write(s)
