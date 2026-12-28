// What a rule says, read off by letting it happen. Each rule is run, by the very kernels that run the world, in every small
// neighbourhood it can find itself in and with every draw it can make. What comes out is a table: this before, that after,
// so often. From the table come the pictures of a rule, its equation, and the field: a continuous world derived from the
// rules instead of written beside them.
//
// THE ONE THING ASSUMED, and said wherever a field is shown: that a way being lit says nothing about the way beside it
// (`P(a and b) = P(a) P(b)`). Rays that have met are correlated, so the two levels drift apart; how far is measured, not hidden.
import { World, AS_WRITTEN, type Setup } from './World.ts'
import { COIN, FLIP, landOf, type Readings } from './Kernel.ts'
import { walk, line, type Node, type Rule, type Theory } from '../ray/Program.ts'

/** What stands on a way: one value for each of the theory's fields. */
export type Kind = Record<string, number>
/** Every kind of ray a theory has. `at rest`: what isn't carried, only marked in passing, is unmarked. */
export function kinds(theory: Theory, marked = false): Kind[] {
  let out: Kind[] = [{}]
  for (const f of theory.fields) { const vs = theory.carried.includes(f.name) || marked ? f.values : [f.values.includes(0) ? 0 : f.values[0]]; out = out.flatMap(k => vs.map(v => ({ ...k, [f.name]: v }))) }
  return out
}
const SIGN: Record<string, string> = { '1': '+', '-1': '−', '0': '0' }
export const kindName = (theory: Theory, k: Kind) => theory.carried.map(f => SIGN[k[f]] ?? k[f]).join('') + theory.fields.filter(f => !theory.carried.includes(f.name) && k[f.name]).map(() => '↩').join('')

// ---- Small worlds ----
const small = (theory: Theory, readings: Readings, over: Partial<Setup>): Setup => ({ theory, space: { geometry: 'LINE2', size: [7, 1, 1], ends: ['open', 'open', 'open'] }, sources: [], events: [], readings, seed: 0, ...over })
const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a
/** Among how many each draw is made, so that every one of them can be gone through. */
function among(rule: Rule): number {
  let m = 2
  for (const x of walk(rule.body)) if (x.construct === 'call' && x.of.construct === 'name' && x.of.name === 'draw' && x.arguments[0]?.construct === 'list') { const t = x.arguments[0].items.reduce((a, i) => a + (i.construct === 'number' ? i.value : 0), 0); if (t > 0) m = m * t / gcd(m, t) }
  return Math.min(m, 60)
}
/** Goes through every draw: `run` is asked again until all have been given. */
function all(m: number, run: (draw: (m?: number) => number) => void) {
  const path: number[] = [], of: number[] = []
  for (let n = 0; n < 20000; n++) {
    let i = 0; run((own = m) => { if (i === path.length) path.push(0); of[i] = own; return path[i++] })
    path.length = i; while (path.length && path.at(-1) === of[path.length - 1] - 1) path.pop()
    if (!path.length) return; path[path.length - 1]++
  }
}
type Patch = { world: World, put: (r: number, k: Kind | null) => void, got: (r: number) => Kind | null, clear: () => void, each: (rule: number, m: number, set: () => void, see: (share: number) => void) => void, /** As each, with what runs given (a landing): every draw it makes gone through. */ eachRun: (m: number, set: () => void, run: () => void, see: (share: number) => void) => void, /** Whose draws are gone through: the one match that is looked at. */ mine: (i: number) => boolean }
function patch(setup: Setup): Patch {
  let draw: (m?: number) => number = () => 0; const { theory } = setup
  // Only the draws of the match looked at are gone through; the coin of a fold decides who takes whom, which no single match does.
  const world = new World(setup, (k, i) => k < 16 || k % 16 === COIN || !p.mine(i) ? 0 : k % 16 === FLIP ? draw(2) : draw()), start = world.save()
  const put = (r: number, k: Kind | null) => { world.of.active[r] = k ? 1 : 0; for (const f of theory.fields) world.of[f.name][r] = k?.[f.name] ?? 0 }
  const got = (r: number) => world.of.active[r] ? Object.fromEntries(theory.fields.map(f => [f.name, world.of[f.name][r]])) : null
  const clear = () => world.load(start)
  const p: Patch = { world, put, got, clear, mine: () => true, each: (rule, m, set, see) => all(m, d => { let share = 1; draw = (own = m) => { share /= own; return d(own) }; clear(); set(); world.only(rule); see(share) }),
    eachRun: (m, set, run, see) => all(m, d => { let share = 1; draw = (own = m) => { share /= own; return d(own) }; clear(); set(); run(); see(share) }) }
  return p
}
const same = (a: Kind | null, b: Kind | null) => a === b || (!!a && !!b && Object.keys(a).every(k => a[k] === b[k]))
export class NoField extends Error {}

// ---- Tables ----
export type Meeting = { does: 'meet', rule: number, /** after[a][b]: what stands on a's way, so often. 0 is dark. */ after: number[][][], fold: number[][], /** Room made behind a, where that way is dark and where it is lit; and at its own point. */ behind: [number, number][][], own: number[][], beyond: number[][] }
export type Making = { does: 'make', rule: number, lit: number[], grows: number, /** A point a source stands on makes too. */ sources: boolean, /** Only where nothing stood when the tick began as well (`was`). */ then: boolean }
export type Sending = { does: 'send', rule: number, /** it lights its own ray, not the one a step on */ own?: boolean, /** by[chosen][before]: what stands there after. */ by: { chosen: Kind, after: number[][], /** kick[before]: how often it is pushed back by a send there (G/S.1's recoil), on the mean. */ kick: number[] }[] }
/** How far the sums a landing reads are told apart (Reading.ts bySum); beyond, they are read as this. */
export const SUM = +((globalThis as any).process?.env?.LANDSUMN ?? 4)
export type Moving = { does: 'move', rule: number, back: boolean[], turns: boolean, keeps: boolean, steered: boolean, settle: number, /** both[a][b]: what is left where two come onto one way. */ both: number[][][], /** placed[a][b]: what of the two the landing puts on a dark way of the point instead (LAND, scratch), so often; 0 none. */ placed?: number[][][], /** by what came, summed (a landing that keeps the fewest rays that carry it, Kernel.ts landOf): bySum[Σpolarity + SUM][Σcharge + SUM] what stays, putSum how many of each kind it puts on the point's dark ways, so often. */ bySum?: number[][][], putSum?: number[][][] }
export type Carrying = { does: 'carry', rule: number }
/** Two lit ways for two dark ones with the same sum (Kernel.ts `trade`). */
export type Trading = { does: 'trade', rule: number }
/** A point lights the rays a step on along every line dark at it (Kernel.ts `lights_around`); `back`: and hands a point back. */
/** `hand`: what the creation's rule goes on to do at the point that made rays, read off its words (below), if anything. */
export type Around = { does: 'around', rule: number, back: boolean, hand?: Handing }
/**
 * WHAT A POINT THAT MAKES RAYS DOES TO ITS OWN RAYS, read word by word (the lines after `x.unfold` under `if x.lights_around`):
 * `sets`, the rays it keeps (`x.rays ~ (r => …)`), each a list of what a ray must be (`joined`, `active`, `ahead` there, each as is or
 * not); `draws`, k of a set (`drawn(k)`), k a sum over the sets' counts (`length`, `min`, + − ×, whole numbers); `puts`, what each drawn
 * set is given (`activate`, and a field set to a number). Anything else is more than the field reads, and says so.
 */
export type Literal = { word: 'joined' | 'active' | 'ahead', is: boolean }
export type Count = { set: number } | { num: number } | { op: '+' | '-' | '*' | 'min', a: Count, b: Count }
export type Handing = { sets: Literal[][], draws: { set: number, k: Count }[], puts: { draw: number, lit: boolean, fields: Record<string, number> }[] }
function handing(rule: Rule): Handing | undefined {
  const no = (why: string): never => { throw new NoField(`${rule.id} ${rule.name}: ${why}`) }
  const block = rule.body.construct === 'block' ? rule.body.statements : [rule.body]
  const gate = block.find(x => x.construct === 'if' && x.test.construct === 'member' && x.test.name === 'lights_around')
  if (!gate || gate.construct !== 'if') return undefined
  const lines = gate.yes.construct === 'block' ? gate.yes.statements : [gate.yes]
  const h: Handing = { sets: [], draws: [], puts: [] }, names = new Map<string, { set?: number, draw?: number, count?: Count }>()
  const literal = (x: Node, param: string): Literal[] => {
    if (x.construct === 'binary' && x.operator === '&') return [...literal(x.left, param), ...literal(x.right, param)]
    let is = true, y = x
    if (y.construct === 'unary' && y.operator === '!') { is = false; y = y.operand }
    if (y.construct === 'binary' && (y.operator === '!=' || y.operator === '==') && y.right.construct === 'name' && y.right.name === 'None') { is = (y.operator === '!=') === is; y = y.left }
    if (y.construct === 'member' && y.of.construct === 'name' && y.of.name === param && ['joined', 'active', 'ahead'].includes(y.name)) return [{ word: y.name as Literal['word'], is }]
    return no(`a ray kept by \`${line(x)}\` is more than the field reads`)
  }
  const count = (x: Node): Count => {
    if (x.construct === 'number' && Number.isInteger(x.value)) return { num: x.value }
    if (x.construct === 'name') { const c = names.get(x.name)?.count; if (c) return c }
    if (x.construct === 'member' && x.name === 'length' && x.of.construct === 'name' && names.get(x.of.name)?.set !== undefined) return { set: names.get(x.of.name)!.set! }
    if (x.construct === 'method' && x.method === 'min' && x.arguments.length === 1) return { op: 'min', a: count(x.receiver), b: count(x.arguments[0]) }
    if (x.construct === 'binary' && ['+', '-', '*'].includes(x.operator)) return { op: x.operator as '+', a: count(x.left), b: count(x.right) }
    return no(`\`${line(x)}\` is not a count the field reads`)
  }
  const each = (x: Node) => x.construct === 'member' && x.name === 'each' && x.of.construct === 'name' ? names.get(x.of.name)?.draw : undefined
  const put = (d: number) => { let p = h.puts.find(x => x.draw === d); if (!p) h.puts.push(p = { draw: d, lit: false, fields: {} }); return p }
  for (const x of lines) {
    if (x.construct === 'member' && x.name === 'unfold') continue
    if (x.construct === 'define') {
      const v = x.value
      const kept = v.construct === 'binary' && v.operator === '~' ? [v.left, v.right] : v.construct === 'method' && v.method === 'filter' ? [v.receiver, v.arguments[0]] : undefined
      if (kept && kept[0].construct === 'member' && kept[0].name === 'rays' && kept[1]?.construct === 'lambda') { h.sets.push(literal(kept[1].body, kept[1].parameters[0])); names.set(x.name, { set: h.sets.length - 1 }); continue }
      if (v.construct === 'method' && v.method === 'drawn' && v.receiver.construct === 'name' && names.get(v.receiver.name)?.set !== undefined) { h.draws.push({ set: names.get(v.receiver.name)!.set!, k: count(v.arguments[0]) }); names.set(x.name, { draw: h.draws.length - 1 }); continue }
      names.set(x.name, { count: count(v) }); continue
    }
    if (x.construct === 'member' && x.name === 'activate' && each(x.of) !== undefined) { put(each(x.of)!).lit = true; continue }
    if (x.construct === 'assign' && x.target.construct === 'member' && each(x.target.of) !== undefined) {
      const v = x.value, n = v.construct === 'number' ? v.value : v.construct === 'unary' && v.operator === '-' && v.operand.construct === 'number' ? -v.operand.value : no(`a ray is given \`${line(v)}\`: only a number is read`)
      put(each(x.target.of)!).fields[x.target.name] = n; continue
    }
    no(`\`${line(x)}\` is more than the field reads of what a point that makes rays does`)
  }
  if (!h.draws.length) return undefined
  if (h.puts.some(p => !p.lit)) no('a drawn set is given something without being lit')
  return h
}
export type Table = Meeting | Making | Sending | Moving | Carrying | Trading | Around
/** What each rule does to how likely each kind of ray is. Throws where a rule is more than a field can say, and says why. */
export function tables(theory: Theory, readings: Readings = AS_WRITTEN, only?: number): { kinds: Kind[], tables: Table[] } {
  const every = kinds(theory, true), K = every.length, of = (k: Kind | null) => k ? 1 + every.findIndex(x => same(x, k)) : 0, out: Table[] = []
  const about = (r: Rule) => [...walk(r.body), ...(r.where ? [...walk(r.where)] : [])].flatMap(x => x.construct === 'member' ? [x.name] : x.construct === 'method' ? [x.method] : x.construct === 'name' ? [x.name] : [])
  const zero = (n: number) => new Array<number>(n).fill(0), settle = theory.rules.findIndex(r => about(r).includes('settle'))
  theory.rules.forEach((rule, i) => {
    const m = among(rule), words = about(rule)
    if (i === settle || (only !== undefined && i !== only)) return
    if (rule.over === 'Edge') {
      const p = patch(small(theory, readings, {})), { of: l, space: s } = p.world, [A, B] = [s.index('0,0,0'), s.index('1,0,0')], a = A * 2 + (s.unit[0] > 0 ? 0 : 1), b = s.across[a], back = s.opposite[a], X = s.index('-1,0,0')
      p.mine = i => i === Math.min(a, b)
      const t: Meeting = { does: 'meet', rule: i, after: [], fold: [], behind: [], own: [], beyond: [] }
      for (let x = 0; x <= K; x++) { t.after.push([]); t.fold.push([]); t.behind.push([]); t.own.push([]); t.beyond.push([]); for (let y = 0; y <= K; y++) {
        const after = zero(K + 1), behind: [number, number] = [0, 0]; let fold = 0, own = 0, beyond = 0
        for (const lit of [0, 1]) p.each(i, m, () => { p.put(a, x ? every[x - 1] : null); p.put(b, y ? every[y - 1] : null); if (lit) p.put(back, every[0]) }, w => {
          if (lit !== +!!p.got(back) ) throw new NoField(`${rule.id} ${rule.name} changes a ray that is not on the edge`)
          after[of(p.got(a))] += w / 2; fold += l.folds[a] * w / 2; behind[lit] += (l.density[X] - 1) * w; own += (l.density[A] - 1 - +(l.into[B] === A)) * w / 2; beyond += (l.density[B] - 1 - +(l.into[A] === B)) * w / 2
        })
        t.after[x].push(after); t.fold[x].push(fold); t.behind[x].push(behind); t.own[x].push(own); t.beyond[x].push(beyond)
      } }
      out.push(t); return
    }
    if (rule.over === 'Vertex' && words.includes('trade')) { out.push({ does: 'trade', rule: i }); return }
    if (rule.over === 'Vertex' && words.includes('lights_around')) { out.push({ does: 'around', rule: i, back: words.includes('unfold'), hand: handing(rule) }); return }
    if (rule.over === 'Vertex') {
      const p = patch(small(theory, readings, { space: { geometry: 'SQUARE4', size: [5, 5, 1], ends: ['closed', 'closed', 'closed'] } })), { of: l, space: s } = p.world, n = s.index('0,0,0'), mine = p.mine = i => i === n || Math.floor(i / s.W) === n, fill = () => { for (let r = 0; r < s.P * s.W; r++) if (Math.floor(r / s.W) !== n) p.put(r, every[0]) }
      void mine; const lit = zero(K + 1); let grows = 0
      p.each(i, m, fill, w => { for (let d = 0; d < 4; d++) { const g = of(p.got(n * 4 + d)); lit[g] += w / 4 } grows += l.made[n] * w })
      for (let k = 0; k < K; k++) p.each(i, m, () => { fill(); p.put(n * 4, every[k]) }, () => { if (!same(p.got(n * 4), every[k]) || p.got(n * 4 + 1)) throw new NoField(`${rule.id} ${rule.name} does something to a point with a ray on it: that is more than a field of single rays can say`) })
      // Whether a point a source stands on makes as well: the same point, with a dark source on it.
      const q = patch(small(theory, readings, { space: { geometry: 'SQUARE4', size: [5, 5, 1], ends: ['closed', 'closed', 'closed'] }, sources: [{ points: { at: ['0,0,0'] }, bright: '0' }] })), qn = q.world.space.index('0,0,0'), qW = q.world.space.W; let sources = false
      q.mine = i => i === qn || Math.floor(i / qW) === qn
      q.each(i, m, () => { for (let r = 0; r < q.world.space.P * qW; r++) if (Math.floor(r / qW) !== qn) q.put(r, every[0]) }, () => { for (let d = 0; d < qW; d++) if (q.got(qn * qW + d)) sources = true })
      out.push({ does: 'make', rule: i, lit, grows, sources, then: words.includes('was') }); return
    }
    if (rule.over === 'Source') { if (!words.includes('move')) throw new NoField(`${rule.id} ${rule.name} is about a source, and doesn't move it`); out.push({ does: 'carry', rule: i }); return }
    if (words.includes('emits')) {
      const by: Sending['by'] = []
      for (const chosen of kinds(theory)) {
        const p = patch(small(theory, readings, { sources: [{ points: { at: ['0,0,0'] }, bright: 'x > 0', polarity: String(chosen.polarity ?? 1), charge: String(chosen.charge ?? 0) }] })), s = p.world.space, r = s.index('0,0,0') * 2 + (s.unit[0] > 0 ? 0 : 1), to = words.includes('steps') ? s.opposite[s.across[r]] : r, after: number[][] = []
        const kick = zero(K + 1), o = [0, 1, 2].map(j => s.offset[(s.extra ? r : r % s.W) * 3 + j]), oo = o.reduce((a, x) => a + x * x, 0) || 1
        for (let x = 0; x <= K; x++) { const row = zero(K + 1); p.each(i, m, () => p.put(to, x ? every[x - 1] : null), w => { row[of(p.got(to))] += w; kick[x] -= w * o.reduce((a, c, j) => a + c * p.world.of.momentum[j], 0) / oo }); after.push(row) }
        by.push({ chosen, after, kick })
      }
      out.push({ does: 'send', rule: i, by, own: !words.includes('steps') }); return
    }
    if (words.includes('hand')) {
      // With no rule of its own for it, what is handed on lands at the end of the pass that hands it (Kernel.ts `_land`).
      const lands = settle < 0, land = () => lands ? p.world.kernels.find(k => k.kernel.name === `rule${i}_land`)!.run() : p.world.only(settle)
      const p = patch(small(theory, readings, {})), { of: l, space: s } = p.world, r = s.index('0,0,0') * 2 + (s.unit[0] > 0 ? 0 : 1), on = s.opposite[s.across[r]], back = s.opposite[s.across[s.opposite[r]]], went: boolean[] = [false]
      for (let k = 0; k < K; k++) p.each(i, 2, () => p.put(r, every[k]), () => { const at = lands ? l.active : l.arriving; if (at[on]) went[k + 1] = false; else if (at[back]) went[k + 1] = true; else throw new NoField(`${rule.id} ${rule.name} lands neither ahead nor behind`) })
      const both: number[][][] = [], placed: number[][][] = [], X = !!l.x_n
      // every draw the landing makes is gone through (a coin of LANDQ's), each so often; what it puts aside (x_, LAND) is read too
      for (let x = 0; x <= K; x++) { both.push([]); placed.push([]); for (let y = 0; y <= K; y++) { const row = zero(K + 1), put = zero(K + 1)
        p.eachRun(2, () => { for (const k of [x, y]) if (k) { l.arriving[r]++; for (const f of theory.carried) l[`arriving_${f}`][r] += every[k - 1][f] } }, land, share => { row[of(p.got(r))] += share
          if (X) put[l.x_n[r] > 0 ? of(Object.fromEntries(theory.fields.map(f => [f.name, theory.carried.includes(f.name) ? l[`x_${f.name}`][r] : 0]))) : 0] += share })
        both[x].push(row); placed[x].push(put) } }
      // Where the landing keeps charge (LANDQ) it reads only the sums of what came - how many, their polarity, their charge - so
      // however many come at once, what is left and what is put aside is a table over the two sums (|Σ| up to SUM): bySum[p][q].
      // What it puts aside (x_n rays carrying x_polarity, x_charge) goes onto the point's dark ways one by one, each ±1 toward what is
      // left of the polarity and the charge, as the landing's `_xland` does.
      let bySum: number[][][] | undefined, putSum: number[][][] | undefined
      const Q = theory.carried.includes('charge')
      if (X && theory.carried.includes('polarity') && landOf(theory) !== 'merge') {
        bySum = []; putSum = []
        for (let a = -SUM; a <= SUM; a++) { const rows: number[][] = [], puts: number[][] = []
          for (let b = -SUM; b <= SUM; b++) { const row = zero(K + 1), put = zero(K + 1)
            // with no charge the sums never leave b = 0 (Field.ts: no kind moves it): the other rows stay nought
            if (!Q && b !== 0) { rows.push(row); puts.push(put); continue }
            p.eachRun(2, () => { l.arriving[r] = 4 * SUM; l.arriving_polarity[r] = a; if (Q) l.arriving_charge[r] = b }, land, share => {
              row[of(p.got(r))] += share
              let left = l.x_n[r], pr = l.x_polarity[r], qr = Q ? l.x_charge[r] : 0
              while (left-- > 0) { const pol = pr < 0 ? -1 : 1, ch = qr > 0 ? 1 : qr < 0 ? -1 : 0; pr -= pol; qr -= ch; put[of(Object.fromEntries(theory.fields.map(f => [f.name, f.name === 'polarity' ? pol : f.name === 'charge' ? ch : 0])))] += share } })
            rows.push(row); puts.push(put) }
          bySum.push(rows); putSum.push(puts) }
      }
      out.push({ does: 'move', both, ...(X ? { placed } : {}), ...(bySum ? { bySum, putSum } : {}), rule: i, back: went, turns: words.includes('turns'), keeps: words.includes('keeps'), steered: words.includes('steered'), settle }); return
    }
    throw new NoField(`${rule.id} ${rule.name} is none of what a field can follow: meeting, making, sending, moving, arriving`)
  })
  return { kinds: every, tables: out }
}

// ---- Pictures ----
/** One ray as it is drawn: from which point, which way, and what it is. `arriving`: on its way in, not here yet. */
export type Drawn = { at: string, way: number, kind: Kind, arriving?: true }
export type Picture = { points: { key: string, at: number[], density: number, gone: boolean, source: boolean }[], rays: Drawn[], links: [string, string][] }
export type Case = { before: Picture, after: { picture: Picture, share: number }[], note?: string }
/** Every way a rule can go, as before and after. What a rule doesn't ask about is not varied; mirror images are said once. */
export function cases(theory: Theory, index: number, readings: Readings = AS_WRITTEN): Case[] {
  const rule = theory.rules[index], m = among(rule), out: Case[] = []
  const words = [...walk(rule.body), ...(rule.where ? [...walk(rule.where)] : [])].flatMap(x => x.construct === 'member' ? [x.name] : x.construct === 'method' ? [x.method] : x.construct === 'name' ? [x.name] : x.construct === 'string' ? [x.value] : [])
  const steers = words.includes('steered'), asked = (f: string) => words.includes(f) || (steers && f === 'charge'), first = kinds(theory, true)[0]
  const vary = (marked: boolean) => kinds(theory, marked).filter(k => theory.fields.every(f => asked(f.name) || k[f.name] === (f.values.includes(0) ? 0 : f.values.at(-1)!)))
  const ks = vary(false).length ? vary(false) : [first]
  const line = { geometry: 'LINE2', size: [4, 1, 1], ends: ['open', 'open', 'open'] } as Setup['space'], cross = { geometry: 'SQUARE4', size: [3, 3, 1], ends: ['open', 'open', 'open'], keep: 'abs(x) + abs(y) <= 1' } as Setup['space'], wide = { ...line, size: [5, 1, 1] } as Setup['space']
  const see = (w: World, what: 'active' | 'arriving', only?: string): Picture => {
    const s = w.space, points = Array.from({ length: s.P }, (_, n) => ({ key: s.key(n), at: [...s.at.subarray(n * 3, n * 3 + 3)], density: only && s.key(n) !== only ? 1 : w.of.density[n], gone: w.of.into[n] >= 0, source: w.of.source[n] >= 0 })), rays: Drawn[] = [], links: [string, string][] = []
    for (let r = 0; r < s.P * s.W; r++) {
      const at = s.key(Math.floor(r / s.W)), o = s.across[r]; if (o > r) links.push([at, s.key(Math.floor(o / s.W))])
      if (w.of[what][r] && (!only || at === only)) rays.push({ at, way: Math.atan2(s.unit[r % s.W * 3 + 1], s.unit[r % s.W * 3]), kind: Object.fromEntries(theory.fields.map(f => [f.name, what === 'active' ? w.of[f.name][r] : theory.carried.includes(f.name) ? w.of[`arriving_${f.name}`][r] : 0])), ...(what === 'arriving' ? { arriving: true as const } : {}) })
    }
    return { points, rays, links }
  }
  const text = (p: Picture, mirror = false) => JSON.stringify([p.points.map(x => [mirror ? -1 - x.at[0] : x.at[0], x.at[1], x.density, x.gone, x.source]).sort(), p.rays.map(x => [mirror ? -1 - Number(x.at.split(',')[0]) : Number(x.at.split(',')[0]), x.at.split(',')[1], Math.round((mirror ? Math.PI - x.way : x.way) * 100 + 628.3185) % 628, x.kind]).map(x => JSON.stringify(x)).sort()])
  const one = (over: Partial<Setup>, set: (p: Patch) => void, { from = 'active', to = 'active', note = '', only = '' }: { from?: 'active' | 'arriving', to?: 'active' | 'arriving', note?: string, only?: string } = {}) => {
    const p = patch(small(theory, readings, over)), middle = p.world.space.index('0,0,0'), W = p.world.space.W; if (rule.over === 'Vertex') p.mine = i => i === middle || Math.floor(i / W) === middle
    if (rule.over === 'Edge') { const r = p.world.space.index('-1,0,0') * W, two = [r, r + 1].map(x => Math.min(x, p.world.space.across[x])); p.mine = i => two.includes(i) && p.world.of.active[i] > 0 && p.world.of.active[p.world.space.across[i]] > 0 }
    p.clear(); set(p); const before = see(p.world, from, only), found = new Map<string, { picture: Picture, share: number }>(), even = rule.over === 'Edge' && text(before) === text(before, true)
    p.each(index, m, () => set(p), w => { const picture = see(p.world, to, only), key = text(picture), had = found.get(key) ?? (even ? found.get(text(picture, true)) : undefined); if (had) had.share += w; else found.set(key, { picture, share: w }) })
    const after = [...found.values()].sort((a, b) => b.share - a.share); if (!(from !== to) && after.every(a => text(a.picture) === text(before))) return
    out.push({ before, after, ...(note ? { note } : {}) })
  }
  const ahead = (p: Patch, key: string) => { const s = p.world.space; return s.index(key) * s.W + [...Array(s.W).keys()].find(d => s.unit[d * 3] > 0)! }
  if (rule.over === 'Edge') for (const [i, a] of ks.entries()) for (const b of ks.slice(i)) one({ space: line }, p => { const r = ahead(p, '-1,0,0'); p.put(r, a); p.put(p.world.space.across[r], b) })
  else if (rule.over === 'Vertex') { one({ space: cross }, () => { }, { only: '0,0,0' })
    // a trade needs two lit ways to trade: the two along x, which have the same sum as the two along y
    if (words.includes('trade')) for (const k of ks) one({ space: cross }, p => { const s = p.world.space, n = s.index('0,0,0'); for (let d = 0; d < s.W; d++) if (s.unit[d * 3 + 1] === 0) p.put(n * s.W + d, k) }, { only: '0,0,0', note: 'two lit ways, and the two with the same sum dark' }); if (words.includes('unfold')) one({ space: cross }, p => p.world.edit({ do: 'fold', points: { at: ['1,0,0'] }, into: '0,0,0' }), { note: 'a point it holds comes back', only: '0,0,0' }) }
  else if (rule.over === 'Source') one({ space: wide, sources: [{ points: { at: ['0,0,0'] }, bright: '0', moves: true, momentum: [20000, 0, 0] }] }, p => { p.world.of.advance[0] = 1024 })
  else if (words.includes('emits')) { for (const k of ks) one({ space: wide, sources: [{ points: { at: ['0,0,0'] }, bright: '1', polarity: String(k.polarity ?? 1), charge: String(k.charge ?? 0) }] }, () => { }) }
  else if (words.includes('settle')) for (const k of kinds(theory).slice(-1)) one({ space: line }, p => { const r = ahead(p, '0,0,0'); p.world.of.arriving[r] = 1; for (const f of theory.carried) p.world.of[`arriving_${f}`][r] = k[f] }, { from: 'arriving' })
  else for (const k of vary(true).filter(k => !steers || k.charge !== 0 || k.bounced)) {
    const field = steers && !k.bounced
    one({ space: field ? cross : line }, p => { p.put(ahead(p, field ? '0,0,0' : '-1,0,0'), k); if (field) { const s = p.world.space, n = s.index('0,0,0'); for (let d = 0; d < 4; d++) if (s.unit[d * 3 + 1] > 0) p.put(n * 4 + d, { ...k, polarity: 1, charge: 0 }) } }, { to: 'arriving', note: field ? 'beside a + ray' : '' })
    if (words.includes('turns')) one({ space: cross }, p => { const s = p.world.space, n = s.index('0,0,0'); for (let d = 0; d < 4; d++) if (s.unit[d * 3 + 1] > 0) p.world.of.folds[n * 4 + d] = 1; p.put(ahead(p, '0,0,0'), k) }, { to: 'arriving', note: 'beside a fold: some go another way' })
  }
  return out.slice(0, 24)
}

// ---- The equation ----
const share = (x: number) => Math.abs(x - 1) < 1e-9 ? '' : [2, 3, 4, 6, 8].map(d => [Math.round(x * d), d]).filter(([n, d]) => Math.abs(n / d - x) < 1e-9).map(([n, d]) => d === 1 ? `${n} ` : `${n}/${d} `)[0] ?? `${x.toFixed(3)} `
/** What the rules say about how likely a ray is, in the order they run. ρ is a way at a point, ρ̄ the one facing it over the edge. */
export function equation(theory: Theory, readings: Readings = AS_WRITTEN): { rule: string, name: string, lines: string[] }[] {
  const { kinds: every, tables: ts } = tables(theory, readings), names = every.map(k => kindName(theory, k)), rho = (k: number, bar = false) => `ρ${bar ? '̄' : ''}${names[k] && `[${names[k]}]`}`, rest = kinds(theory).map(k => every.findIndex(x => same(x, k))), any = rest.length > 1 ? 'Σρ' : 'ρ'
  const gather = (ks: number[], bar: boolean) => ks.length === rest.length && rest.length > 1 ? `Σρ${bar ? '̄' : ''}` : ks.map(k => rho(k, bar)).join(' + ')
  const out = ts.map(t => {
    const lines: string[] = []
    if (t.does === 'meet') {
      for (const s of rest) {
        const loss = rest.filter(b => t.after[s + 1][b + 1][s + 1] < 1 - 1e-9), parts = [...new Set(loss.map(b => 1 - t.after[s + 1][b + 1][s + 1]))].map(l => `${share(l)}${wrap(gather(loss.filter(b => Math.abs(1 - t.after[s + 1][b + 1][s + 1] - l) < 1e-9), true))}`)
        const gain = rest.filter(a => a !== s).flatMap(a => rest.filter(b => t.after[a + 1][b + 1][s + 1] > 1e-9).map(b => `${share(t.after[a + 1][b + 1][s + 1])}${rho(a)} ${rho(b, true)}`))
        if (parts.length || gain.length) lines.push(`${rho(s)} ← ${parts.length ? `${rho(s)} (1 − ${parts.join(' − ')})` : rho(s)}${gain.map(g => ` + ${g}`).join('')}`)
      }
      every.forEach((_, s) => { if (rest.includes(s)) return; const from = rest.flatMap(a => rest.filter(b => t.after[a + 1][b + 1][s + 1] > 1e-9).map(b => `${share(t.after[a + 1][b + 1][s + 1])}${rho(a)} ${rho(b, true)}`)); if (from.length) lines.push(`${rho(s)} ← ${from.join(' + ')}`) })
      const pairs = (f: (a: number, b: number) => number) => { const xs = rest.flatMap(a => rest.map(b => ({ a, b, w: f(a + 1, b + 1) }))).filter(x => x.w > 1e-9); return xs.length === rest.length ** 2 && xs.every(x => Math.abs(x.w - xs[0].w) < 1e-9) ? `${share(xs[0].w)}${any} ${any.replace('ρ', 'ρ̄')}` : xs.map(x => `${share(x.w)}${rho(x.a)} ${rho(x.b, true)}`).join(' + ') }
      const fold = pairs((a, b) => t.fold[a][b]), grow = pairs((a, b) => t.own[a][b] + t.beyond[a][b]), dark = pairs((a, b) => t.behind[a][b][0]), litBehind = pairs((a, b) => t.behind[a][b][1])
      if (fold && readings.carried === 'is pushed') lines.push(`p ← p + ½ Σ_d ΔF(x, d) d̂, over the ways from a body's points to points not its own: the half of each fold taken there that is its point sinking`)
      if (fold) lines.push(`F ← F + ${fold}`); if (grow) lines.push(`space ← space + ${grow}, at either point`); if (dark) lines.push(`space behind ← space + ${wrap(dark)}${litBehind ? '' : ` (1 − ${any} behind)`}`)
    }
    if (t.does === 'make') { if (t.then) lines.push('Π₀ = Π (1 − ρ) as the tick began'); rest.forEach(s => { if (t.lit[s + 1] > 0) lines.push(`${rho(s)} ← ${rho(s)} + ${share(t.lit[s + 1])}Π (1 − ${any})${t.then ? ' Π₀' : ''}`) }); if (t.grows) lines.push(`F ← F (1 − Π (1 − ${any}))`, `space ← space + ${share(t.grows)}Π (1 − ${any})`) }
    if (t.does === 'send') rest.forEach((s, i) => { const e = `ε${names[s] && `[${names[s]}]`}`; void i; lines.push(rest.length > 1 ? `${rho(s)} ← ${rho(s)} (1 − Σε) + ${e}` : `${rho(s)} ← ${rho(s)} + ${e} (1 − ${rho(s)})`) })
    if (t.does === 'move') {
      if (t.turns) lines.push('q = 2 ΣF / (1 + 2 ΣF)', `${rho(rest[0]).replace(/\[.*/, '')} ← (1 − q) ρ + q ⟨ρ⟩ over all ways`)
      if (t.keeps) lines.push('q = 2 ΣF / (1 + 2 ΣF)', 'ρ(x, d) ← ρ(x, d) − Σₑ q(x)/W ρ(x, d) (1 − ρ(x + e − d, d)) + Σₑ q(x − e + d)/W ρ(x − e + d, d) (1 − ρ(x, d)): heading kept, lanes traded')
      if (t.steered) lines.push('B = Σ polarity ρ d̂', 'one way round (q d̂ × B), as often as |B|')
      for (const s of rest) lines.push(`${rho(s)}(x, d) ← ${rho(s)}(x − d, d)${every.map((k, j) => t.back[j + 1] && kinds(theory).findIndex(x => theory.carried.every(f => x[f] === k[f])) === rest.indexOf(s) ? ` + ${rho(j)}(x − d, −d)` : '').join('')}`)
    }
    if (t.does === 'carry') lines.push('v = p / √(m² + p²)')
    if (t.does === 'trade') lines.push('N = Σ_d ρ(x, d), P = Σ_d ρ(x, d) d: kept by every trade', 'ρ(x, d) ← 1 / (1 + e^(a + b · d)), a and b such that Σ_d ρ = N and Σ_d ρ d = P: every way of holding N rays heading P alike')
    if (t.does === 'around') lines.push('D_d = (1 − ρ(x, d)) (1 − ρ(x, −d)): the line dark here; T_d = (1 − ρ(x + d, d)) (1 − ρ(x − d, −d)): both rays it would light dark', 'Π = Π_d (1 − D_d (1 − T_d)) − Π_d (1 − D_d): no line blocks it, and one is dark', 'ρ(x ± d, ±d) ← ρ + Π D_d T_d / (1 − D_d (1 − T_d))', ...(t.back ? ['space ← space + Π: a point handed back'] : []))
    return { rule: theory.rules[t.rule].id, name: theory.rules[t.rule].name, lines }
  })
  return out
}
const wrap = (x: string) => x.includes(' + ') ? `(${x})` : x
