// The rules as a field: instead of rays that are there or not, how likely each is to be there. Its kernels are made from the
// tables of Reading.ts and from nothing else, so changing a rule changes the field with it. Bodies are bodies here too: the
// same sources, standing on the same points, moved by the same rule.
//
// Every place gathers what comes to it, so no two threads write to one number, and the card can run it as it runs the rest.
import { equation, kinds, tables, type Table } from './Reading.ts'
import { HOLD, type Kernel } from './Kernel.ts'
import { World, type Layout, type Setup } from './World.ts'
import { hold } from './Calm.ts'
import { read } from '../ray/Program.ts'
import { JavaScript } from '../languages/JavaScript.ts'
import { formula, place } from './Formula.ts'
import { selected, structural, type Edit } from './Space.ts'

type FieldState = { tick: number, pass: number, state: Int32Array, reals?: Float32Array, twin?: FieldState }
export class Field {
  readonly world: World
  readonly setup: Setup
  readonly tables: Table[]
  /** Names of the lists, one for each kind of ray: `f0`, `f1`, … */
  readonly species: { name: string, kind: Record<string, number> }[]
  readonly reals: Float32Array
  readonly layout: Layout = {}
  readonly of: Record<string, Float32Array> = {}
  readonly kernels: { kernel: Kernel, run: () => void, rule: number }[]
  readonly extra: Record<string, Int32Array | Float32Array> = {}
  tick = 0
  pass = 0
  private setTick: (t: number) => void

  /**
   * `world` gives the space and the bodies, and is not run itself. `sent`: bodies take in only what they are sent, without S
   * holding it - what the derivation measures Newton's G on (gravity.newton); held is what they feel (rotation.curve).
   */
  constructor(world: World, sent = false) {
    this.world = world; this.setup = world.setup
    const { theory, readings } = world.setup, s = world.space, { kinds: every, tables: ts } = tables(theory, readings), { P, W } = s, K = every.length
    if (readings.holds !== 'one') throw new Error('The field is read for ways that hold one ray')
    this.tables = ts; this.species = every.map((kind, i) => ({ name: `f${i}`, kind }))
    const lists: [string, number][] = [...every.flatMap((_, i): [string, number][] => [[`f${i}`, P * W], [`g${i}`, P * W]]), ['held', P * W], ['grew', P * W], ['aim', P * W], ['much', P * W], ['full', P], ['space', P], ['lost', P], ['dark', P], ['turn', P], ['wdark', P], ['bx', P], ['by', P], ['bz', P], ['tap_weight', s.weight?.length ?? 1], ['push', 3 * Math.max(1, world.S)], ['store', 3 * Math.max(1, world.S)], ['fresh', P], ['pushp', 3 * P], ['win', P], ['away', P], ['face', P * W], ['taken', P * W], ['pc', P * 8], ['pr', P * 8], ['gain', P * W], ['fd', P * 4]]
    let at = 0; for (const [n, length] of lists) { this.layout[n] = { at, length }; at += length }
    this.reals = new Float32Array(at); for (const [n, l] of Object.entries(this.layout)) this.of[n] = this.reals.subarray(l.at, l.at + l.length)
    if (s.weight) this.of.tap_weight.set(s.weight)

    const kernels: { name: string, over: Kernel['over'], text: string, rule: number }[] = [], K1 = [...every.keys()], T = s.spread, flat = s.D < 3
    const unit = (r: string, d: string, i: number) => `real(unit[${s.extra ? r : `(${d})`} * 3 + ${i}]) / 256.0001`
    /** What faces ray r over its edge, of each kind, as `b0`, `b1`, …: spread over a few places where a step ends between them. */
    const facing = (names: string[]) => T === 1 ? `o := across[r]\n${names.map((n, i) => `b${i} := o >= 0 ? ${n}[max(o, 0)] : real(0)`).join('\n')}`
      : `${names.map((_, i) => `b${i} := real(0)`).join('\n')}\nArray.range(${T}).for(k => {\no := tap[r * ${T} + k]\nif o >= 0 {\n${names.map((n, i) => `b${i} = b${i} + tap_weight[(r - quotient(r, W) * W) * ${T} + k] * ${n}[max(o, 0)]`).join('\n')}\n}\n})`
    const copy = (name: string, rule: number, more = '') => kernels.push({ name: `${name}_done`, over: 'rays', rule, text: K1.map(i => `f${i}[r] = min(real(1), max(real(0), g${i}[r]))`).join('\n') + more })
    const sum = (n: string) => K1.map(i => `${n}${i}[r]`).join(' + ')
    // The same outcomes for every chosen kind are said once: `terms` collects what is not nought.
    const terms = (xs: [number, string][]) => { const ys = xs.filter(([w]) => Math.abs(w) > 1e-9); return ys.length ? ys.map(([w, t]) => Math.abs(w - 1) < 1e-9 ? t : `${num(w)} * ${t}`).join(' + ') : 'real(0)' }

    for (const t of ts) {
      const name = `field${t.rule}`
      if (t.does === 'meet') {
        // WHICH MEETINGS FOLD (World.settle, Vertex.choice): a meeting offers a fold only where both points still stand, and the
        // offer is taken only where its coin is the highest of every offer on either point. Points are not independent here: a
        // point created last tick (G/2) stands and has every way lit, so it meets on many edges at once. Each point is read as
        // that mixture - created last tick (its share is what creation lit, `dark`), or the rest, whose lit ways and standing
        // make up the mean - and the contest is taken exactly over it: E[1/(1 + K)] = integral over [0, 1] of prod (1 - p + p x) dx,
        // eight Gauss points.
        const standing = readings.folds === 'standing points' && T === 1
        if (standing) {
          const lit = (r: string) => `(${K1.map(i => `f${i}[${r}]`).join(' + ')})`
          const rest = (r: string, c: string) => `max(real(0), min(real(1), (${lit(r)} - ${c}) / max(real(0.000001), 1 - ${c})))`
          const sig = (n: string) => `(source[${n}] >= 0 ? real(1) : 1 - away[${n}])`
          const sigR = (n: string, c: string) => `max(real(0), min(real(1), (${sig(n)} - ${c}) / max(real(0.000001), 1 - ${c})))`
          kernels.push({ name: `${name}_face`, over: 'rays', rule: t.rule, text: `o := across[r]\nface[r] = real(0)\nif o >= 0 {\nm := quotient(o, W)\ncm := dark[m]\nface[r] = cm + (1 - cm) * ${rest('o', 'cm')} * ${sigR('m', 'cm')}\n}` })
          const X = [0.1834346425, 0.5255324099, 0.7966664774, 0.9602898565].flatMap(t => [(1 - t) / 2, (1 + t) / 2]), Wg = [0.3626837834, 0.3137066459, 0.2223810345, 0.1012285363].flatMap(w => [w / 2, w / 2])
          // each point's product over all its ways at the eight Gauss points, as created (C) and as the rest (R); a ray divides its own
          // way out again (each factor 1 - p + p x is at least x, so never nought)
          kernels.push({ name: `${name}_prod`, over: 'points', rule: t.rule, text: `c := dark[n]\n${X.map((x, k) => `c${k} := real(1)\nr${k} := real(1)`).join('\n')}\nArray.range(W).for(e => {\nq := n * W + e\na := face[q]\nb := ${rest('q', 'c')} * face[q]\n${X.map((x, k) => `c${k} = c${k} * (1 - a + a * ${x})\nr${k} = r${k} * (1 - b + b * ${x})`).join('\n')}\n})\n${X.map((x, k) => `pc[n * 8 + ${k}] = c${k}\npr[n * 8 + ${k}] = r${k}`).join('\n')}` })
          kernels.push({ name: `${name}_take`, over: 'rays', rule: t.rule, text: `n := quotient(r, W)\no := across[r]\ntaken[r] = real(0)\nif o >= 0 {\nm := quotient(o, W)\ncn := dark[n]\ncm := dark[m]
an := face[r]\nbn := ${rest('r', 'cn')} * face[r]\nam := face[o]\nbm := ${rest('o', 'cm')} * face[o]
ln := ${rest('r', 'cn')} * ${sigR('n', 'cn')}\nlm := ${rest('o', 'cm')} * ${sigR('m', 'cm')}
s := real(0)
${X.map((x, k) => `nc := pc[n * 8 + ${k}] / (1 - an + an * ${x})\nnr := pr[n * 8 + ${k}] / (1 - bn + bn * ${x})\nmc := pc[m * 8 + ${k}] / (1 - am + am * ${x})\nmr := pr[m * 8 + ${k}] / (1 - bm + bm * ${x})\ns = s + ${Wg[k]} * (cn * cm * nc * mc + cn * (1 - cm) * lm * nc * mr + (1 - cn) * ln * cm * nr * mc + (1 - cn) * (1 - cm) * ln * lm * nr * mr)`.replace(/\b(nc|nr|mc|mr) :=/g, k ? '$1 =' : '$1 :=')).join('\n')}
taken[r] = s\n}` })
        }
        const X = ['da', ...K1.map(i => `a${i}`)], Y = ['db', ...K1.map(i => `b${i}`)]
        const table = (f: (x: number, y: number) => number) => terms(X.flatMap((x, i) => Y.map((y, j): [number, string] => [f(i, j), `${x} * ${y}`])))
        kernels.push({ name, over: 'rays', rule: t.rule, text: `${K1.map(i => `a${i} := f${i}[r]`).join('\n')}\n${facing(K1.map(i => `f${i}`))}
da := max(real(0), 1 - (${K1.map(i => `a${i}`).join(' + ')}))\ndb := max(real(0), 1 - (${K1.map(i => `b${i}`).join(' + ')}))
${K1.map(i => `g${i}[r] = ${table((x, y) => t.after[x][y][i + 1])}`).join('\n')}
held[r] = held[r] + ${table((x, y) => t.fold[x][y])}
back := opposite[r]\nlit := ${K1.map(i => `f${i}[back]`).join(' + ')}
grew[r] = (${table((x, y) => t.behind[x][y][0])}) * max(real(0), 1 - lit) + (${table((x, y) => t.behind[x][y][1])}) * min(real(1), lit)
much[r] = ${table((x, y) => t.own[x][y])} + ${table((x, y) => t.beyond[y][x])}\naim[r] = 2 * (${table((x, y) => t.fold[x][y])})` })
        // Room made behind a point is made at the point there: it is gathered from the ways that lead to it.
        // A fold moves a point's space into the point that holds it, so space is not lost by folding (World: `density` of the holder);
        // only what meets is counted as lost.
        kernels.push({ name: `${name}_space`, over: 'points', rule: t.rule, text: `more := real(0)\ngone := real(0)\nArray.range(W).for(d => {\nr := n * W + d\nmore = more + much[r]\ngone = gone + aim[r] / 2\no := across[r]\nif o >= 0 {\nmore = more + grew[opposite[o]]\n}\n})\nspace[n] = space[n] + more\nfresh[n] = more\nlost[n] = lost[n] + gone` })
        if (readings.carried === 'is pushed') {
          // A body whose point is folded stays whole and is handed the way to where its point sank (Kernel.ts swallow, G/S.v
          // `sinks`). An edge from a body's point to a point not the body's folds at the rate the meeting table gives, and which
          // of the two holds the other is even: half of it is the body's point sinking along that way. The mean is kept as a real
          // number, and handed to the body's momentum a whole step at a time (one a tick at most, the rest waits), so what it is given is the mean.
          // Each point keeps its own share (`pushp`) and each body gathers its points' after, along its own list of them (`body_head`,
          // `body_next`, kept as the body steps): on the graphics card many points adding to one body at once lost some.
          kernels.push({ name: `${name}_sinks`, over: 'points', rule: t.rule, text: `px := real(0)\npy := real(0)\npz := real(0)\nif source[n] >= 0 {\nArray.range(W).for(d => {\nr := n * W + d\no := across[r]\nif o >= 0 {\nif source[quotient(o, W)] != source[n] {\nk := ${readings.folds === 'standing points' && T === 1 ? 'taken[r] / 2' : 'aim[r] / 4'}\nu := ${s.extra ? 'r' : 'd'}\npx = px + k * real(offset[u * 3])\npy = py + k * real(offset[u * 3 + 1])\npz = pz + k * real(offset[u * 3 + 2])\n}\n}\n})\n}\npushp[n * 3] = px\npushp[n * 3 + 1] = py\npushp[n * 3 + 2] = pz` })
          // S holds what it meets (spec/answers.md 2026-12-23): each tick it keeps half of what it held and takes in the push it met,
          // so what it holds is twice the push it meets on the mean. Let go in pairs at the vacuum it meets, it is handed the part
          // past Newton on top: g = g_N (1/2 + sqrt(1/4 + a0 / g_N)), g_N the held mean over its mass, a0 what that vacuum would
          // make of itself (wdark, the share of creation it does not block itself) at its gross growth (fresh, room a point a tick)
          // a third of it for a length (Derivation.ts law). Read at the points next to the body's own, off the body.
          kernels.push({ name: `${name}_pushed`, over: 'sources', rule: t.rule, text: `k := body_head[s]\nmx := real(0)\nmy := real(0)\nmz := real(0)\nvac := real(0)\nseen := real(0)\nArray.range(body_size[s]).for(i => {\nif k >= 0 {\nmx = mx + pushp[k * 3]\nmy = my + pushp[k * 3 + 1]\nmz = mz + pushp[k * 3 + 2]\nArray.range(W).for(d => {\no := across[k * W + d]\nif o >= 0 {\nq := quotient(o, W)\nif source[q] != s {\nvac = vac + wdark[q] * fresh[q] / 3\nseen = seen + 1\n}\n}\n})\nk = body_next[k]\n}\n})\nstore[s * 3] = store[s * 3] - store[s * 3] / ${HOLD} + mx\nstore[s * 3 + 1] = store[s * 3 + 1] - store[s * 3 + 1] / ${HOLD} + my\nstore[s * 3 + 2] = store[s * 3 + 2] - store[s * 3 + 2] / ${HOLD} + mz\nhx := store[s * 3] / ${HOLD}\nhy := store[s * 3 + 1] / ${HOLD}\nhz := store[s * 3 + 2] / ${HOLD}\ng := sqrt(hx * hx + hy * hy + hz * hz)\nm := max(real(1), real(mass[s]))\na0 := seen > 0 ? vac / seen : real(0)\nnu := ${sent || world.setup.readings?.keeps === 'nothing' ? 'real(0)' : 'g > 0 ? sqrt(0.25 + a0 * m / g) - 0.5 : real(0)'}\npush[s * 3] = push[s * 3] + mx + nu * hx\npush[s * 3 + 1] = push[s * 3 + 1] + my + nu * hy\npush[s * 3 + 2] = push[s * 3 + 2] + mz + nu * hz\nArray.range(3).for(i => {\nw := 0\nif push[s * 3 + i] >= 1 {\nw = 1\n}\nif push[s * 3 + i] <= -1 {\nw = -1\n}\nmomentum[s * 3 + i] = momentum[s * 3 + i] + w\npush[s * 3 + i] = push[s * 3 + i] - real(w)\n})` })
        }
        copy(name, t.rule)
        // a point taken in a fold is swallowed: one of the two, either alike
        if (standing) kernels.push({ name: `${name}_away`, over: 'points', rule: t.rule, text: `if source[n] < 0 {\nt := real(0)\nArray.range(W).for(d => {\nt = t + taken[n * W + d]\n})\naway[n] = min(real(1), away[n] + t / 2)\n}` })
      }
      if (t.does === 'make') {
        if (t.then) kernels.push({ name: `${name}_then`, over: 'points', rule: -1, text: `w := real(1)\nArray.range(W).for(d => {\nr := n * W + d\nw = w * max(real(0), 1 - (${sum('f')}))\n})\nwdark[n] = w` })
        kernels.push({ name, over: 'points', rule: t.rule, text: `dark := ${t.then ? '(' : ''}there[n] == 1 & ${t.sources ? '1 == 1' : 'source[n] < 0'} ? real(1) : real(0)${t.then ? ') * wdark[n]' : ''}\nArray.range(W).for(d => {\nr := n * W + d\ndark = dark * max(real(0), 1 - (${sum('f')}))\n})\ndark = dark < 0.000000001 ? real(0) : dark\ndark_[n] = dark\nspace[n] = space[n] + ${num(t.grows)} * dark`.replace('dark_[n]', '@dark[n]').replace(/\bdark\b/g, 'none').replace('@none', 'dark') })
        // A creation hands a point back (G/2 `unfold`): itself if it was folded, else the last it holds, if it holds one - a
        // standing point holding (1 - s)/s on the mean, at least one at 1 - e^-(1 - s)/s.
        if (readings.folds === 'standing points' && T === 1) kernels.push({ name: `${name}_back`, over: 'points', rule: t.rule, text: `if source[n] < 0 {\na := away[n]\nh := a / max(real(0.000001), 1 - a)\naway[n] = max(real(0), a - dark[n] * (a + (1 - a) * (1 - exp(0 - h))))\n}` })
        kernels.push({ name: `${name}_lit`, over: 'rays', rule: t.rule, text: `none := dark[quotient(r, W)]\n${K1.map(i => t.lit[i + 1] ? `f${i}[r] = f${i}[r] + ${num(t.lit[i + 1])} * none` : '').filter(Boolean).join('\n')}\nheld[r] = held[r] * (1 - none)` })
      }
      if (t.does === 'trade') {
        // The trades keep how many rays a point has (N) and where they head (P), and every one of them is tried each tick in an order
        // that is no one's: they shuffle a point's rays over every way of holding N rays one a way with heading P alike. A way then
        // holds a ray as many ways do with one there at all - ρ_d = 1 / (1 + e^(a + b·o_d)), a and b such that the ρ add up to N and
        // their headings to P (Newton's steps from the even spread). (The rays are counted alike on every kind.)
        const L = (x: string) => `(${K1.map(i => `f${i}[${x}]`).join(' + ')})`, o = (d: string, i: number) => `real(offset[${d} * 3 + ${i}])`
        // Each point starts from where it ended last tick, so a few of Newton's steps are enough once it has settled.
        // Only the directions the lattice's ways span are solved for: on a plane or a line the rest have no say (and no curvature).
        const spans = [0, 1, 2].filter(i => { for (let k = 0; k < s.offset.length; k += 3) if (s.offset[k + i]) return true; return false })
        // a point solved for the first time starts from the even spread, far off: it is given more steps, once (COLD)
        const STEPS = 2, COLD = 6, v = ['a', 'bx', 'by', 'bz'], IX = [0, ...spans.map(i => i + 1)], basis = (i: number, d: string) => i === 0 ? 'real(1)' : o(d, i - 1)
        const solve = (): string => { // J x = g by elimination, J symmetric negative definite: no pivots needed
          let out = ''; for (const [ci, c] of IX.entries()) for (const r of IX.slice(ci + 1)) { out += `q${r}${c} := J${r}${c} / J${c}${c}\n`; for (const k of IX.slice(ci)) out += `J${r}${k} = J${r}${k} - q${r}${c} * J${c}${k}\n`; out += `g${r} = g${r} - q${r}${c} * g${c}\n` }
          for (const r of [...IX].reverse()) out += `x${r} := (g${r}${IX.filter(k => k > r).map(k => ` - J${r}${k} * x${k}`).join('')}) / J${r}${r}\n`
          return out + IX.map(i => `${v[i]} = ${v[i]} + max(real(-2), min(real(2), x${i}))`).join('\n') }
        const step = `${IX.flatMap(i => [`g${i} := real(0)`, ...IX.filter(k => k >= i).map(k => `J${i}${k} := real(0)`)]).join('\n')}
Array.range(W).for(d => {\nu := min(real(30), max(real(-30), a + bx * ${o('d', 0)} + by * ${o('d', 1)} + bz * ${o('d', 2)}))\nrho := 1 / (1 + exp(u))\nw := rho * (1 - rho)
${IX.map(i => `g${i} = g${i} + ${basis(i, 'd')} * rho`).join('\n')}\n${IX.flatMap(i => IX.filter(k => k >= i).map(k => `J${i}${k} = J${i}${k} + w * ${basis(i, 'd')} * ${basis(k, 'd')}`)).join('\n')}\n})
${['g0 = N - g0', 'g1 = px - g1', 'g2 = py - g2', 'g3 = pz - g3'].filter((_, i) => IX.includes(i)).join('\n')}\n${IX.flatMap(i => IX.filter(k => k > i).map(k => `J${k}${i} := J${i}${k}`)).join('\n')}
${IX.flatMap(i => IX.map(k => `J${i}${k} = 0 - J${i}${k}`)).join('\n')}\n${solve()}`
        kernels.push({ name, over: 'points', rule: t.rule, text: `if there[n] == 1 {\nN := real(0)\npx := real(0)\npy := real(0)\npz := real(0)\nArray.range(W).for(d => {\nr := n * W + d\nl := ${L('r')}\nN = N + l\npx = px + l * ${o('d', 0)}\npy = py + l * ${o('d', 1)}\npz = pz + l * ${o('d', 2)}\n})
if N > 0.001 & N < real(W) - 0.001 {\na := fd[n * 4]\nbx := fd[n * 4 + 1]\nby := fd[n * 4 + 2]\nbz := fd[n * 4 + 3]\ncold := a == 0 & bx == 0 & by == 0 & bz == 0 ? 1 : 0
${Array.from({ length: STEPS }, () => `Array.range(1).for(it => {\n${step}\n})`).join('\n')}
if cold == 1 {
${Array.from({ length: COLD }, () => `Array.range(1).for(it => {\n${step}\n})`).join('\n')}
}
Array.range(W).for(d => {\nr := n * W + d\nl := ${L('r')}\nu := min(real(30), max(real(-30), a + bx * ${o('d', 0)} + by * ${o('d', 1)} + bz * ${o('d', 2)}))\nv := 1 / (1 + exp(u))
${K1.map(i => `f${i}[r] = l > 0.000001 ? f${i}[r] * v / l : v / real(${K1.length})`).join('\n')}\n})\nfd[n * 4] = a\nfd[n * 4 + 1] = bx\nfd[n * 4 + 2] = by\nfd[n * 4 + 3] = bz\n}\n}` })
      }
      if (t.does === 'around') {
        // A point lights the rays a step on along every line dark at it, all of them or none where one of those is lit already: it does,
        // and line d is dark, at D_d T_d times, for every other line, (1 - D_l (1 - T_l)) - D the line dark here, T both rays it would
        // light dark. What lands on a ray comes from the one point behind it.
        const L = (x: string) => `(${K1.map(i => `f${i}[${x}]`).join(' + ')})`
        kernels.push({ name: `${name}_gain`, over: 'points', rule: t.rule, text: `all := real(1)\nnone := real(1)\nArray.range(W).for(d => {\nr := n * W + d\nb := opposite[r]\nif r < b {\nq := across[r]\no := across[b]\ndl := (1 - ${L('r')}) * (1 - ${L('b')})\nt1 := q >= 0 ? 1 - ${L('opposite[q]')} : real(1)\nt2 := o >= 0 ? 1 - ${L('opposite[o]')} : real(1)\nall = all * (1 - dl * (1 - t1 * t2))\nnone = none * (1 - dl)\n}\n})
made := there[n] == 1 ? max(real(0), all - none) : real(0)\nmade_at_[n] = made
Array.range(W).for(d => {\nr := n * W + d\nb := opposite[r]\nif r < b & there[n] == 1 {\nq := across[r]\no := across[b]\ndl := (1 - ${L('r')}) * (1 - ${L('b')})\nt1 := q >= 0 ? 1 - ${L('opposite[q]')} : real(1)\nt2 := o >= 0 ? 1 - ${L('opposite[o]')} : real(1)\nrest := 1 - dl * (1 - t1 * t2)\np := rest > 0.000001 ? all / rest * dl * t1 * t2 : real(0)\nif q >= 0 {\ngain[opposite[q]] = gain[opposite[q]] + p\n}\nif o >= 0 {\ngain[opposite[o]] = gain[opposite[o]] + p\n}\n}\n})`.replace('made_at_[n]', 'wdark[n]') })
        kernels.push({ name, over: 'rays', rule: t.rule, text: `if gain[r] > 0 {\nf0[r] = min(real(1), f0[r] + gain[r])\ngain[r] = real(0)\n}` })
        if (t.back) kernels.push({ name: `${name}_back`, over: 'points', rule: t.rule, text: `if source[n] < 0 {\na := away[n]\nh := a / max(real(0.000001), 1 - a)\naway[n] = max(real(0), a - wdark[n] * (a + (1 - a) * (1 - exp(0 - h))))\n}` })
      }
      if (t.does === 'send') {
        // The ray lit is the one a step on: seen from it, the body is a step back.
        const is = (chosen: Record<string, number>) => theory.carried.map(f => `choose_${f}[s * W + d] == ${chosen[f]}`).join(' & ') || '1 == 1'
        kernels.push({ name, over: 'rays', rule: t.rule, text: `b := opposite[r]\n${t.own ? `Array.range(1).for(k => {\nq := r\npart := real(1)` : T === 1 ? `Array.range(1).for(k => {\nq := across[b]\npart := real(1)` : `Array.range(${T}).for(k => {\nq := tap[b * ${T} + k]\npart := tap_weight[(b - quotient(b, W) * W) * ${T} + k]`}
if q >= 0 {\nm := quotient(max(q, 0), W)\ns := source[m]\nif s >= 0 {\nd := q - m * W\nif on[s] > 0 & gate[s * W + d] > 0 {\nsent := part * real(bright[s * W + d]) / 2147483647.5 * real(stand[s]) / 1024\n${K1.map(i => `x${i} := f${i}[r]`).join('\n')}\nx := max(real(0), 1 - (${K1.map(i => `x${i}`).join(' + ')}))
${t.by.map(({ chosen, after }) => `if ${is(chosen)} {\n${K1.map(i => `f${i}[r] = x${i} * (1 - sent) + sent * (${terms(after.map((row, x): [number, string] => [row[i + 1], x ? `x${x - 1}` : 'x']))})`).join('\n')}\n}`).join('\n')}\n}\n}\n}\n})` })
      }
      if (t.does === 'move') {
        const arrive = (i: number) => every.findIndex(k => theory.carried.every(f => k[f] === every[i][f]) && theory.fields.every(f => theory.carried.includes(f.name) || k[f.name] === (f.values.includes(0) ? 0 : f.values[0])))
        if (t.keeps) {
          // The keeping turn (Kernel.ts keep): a trade swaps which lane two rays of one heading start from, so on the mean a lane
          // gives to the lane beside it at the weight of its point's folds, q/W a way, and only into room that is empty.
          const F = (x: string) => `(${K1.map(i => `f${i}[${x}]`).join(' + ')})`
          kernels.push({ name: `${name}_keepq`, over: 'points', rule: t.rule, text: `folds := real(0)\nArray.range(W).for(d => {\nfolds = folds + held[n * W + d]\n})\nturn[n] = 2 * folds / (1 + 2 * folds)\nrho := real(0)\nArray.range(W).for(d => {\nrho = rho + ${F('n * W + d')}\n})\nlam := 3 * real(W - 1) / real(W) * turn[n] * rho / real(W)\nwin[n] = lam > 0.000001 ? (1 - exp(-lam)) / lam : real(1)` })
          // A trade is made only where the bidder's coin is the highest of every bid on both lanes (Kernel.ts keep: keep_bid on r and
          // on m). On the mean the other bids are the ray across's own and those aimed at either lane, each lane's (W - 1) candidates
          // bidding at its point's density and turn a way: λ = 3 (W - 1)/W · turn · ρ̄, and a bid wins at E[1/(1 + K)] = (1 - e^-λ)/λ.
          kernels.push({ name: `${name}_keep`, over: 'rays', rule: t.rule, text: `n := quotient(r, W)
d := r - n * W
out := real(0)
${K1.map(i => `in${i} := real(0)`).join('\n')}
if across[r] >= 0 {
Array.range(W).for(e => {
q := across[n * W + e]
if e != d & q >= 0 {
m := across[opposite[quotient(q, W) * W + d]]
if m >= 0 & m != r {
out = out + turn[n] * win[n] / real(W) * max(real(0), 1 - ${F('m')})
}
}
b := across[opposite[n * W + e]]
if e != d & b >= 0 {
a := across[quotient(b, W) * W + d]
if a >= 0 {
o := quotient(a, W)
g := o * W + d
if across[o * W + e] >= 0 & across[g] >= 0 & g != r {
${K1.map(i => `in${i} = in${i} + turn[o] * win[o] / real(W) * f${i}[g]`).join('\n')}
}
}
}
})
}
${K1.map(i => `g${i}[r] = f${i}[r] * (1 - out) + in${i} * max(real(0), 1 - ${F('r')})`).join('\n')}` })
          kernels.push({ name: `${name}_kept`, over: 'rays', rule: t.rule, text: K1.map(i => `f${i}[r] = min(real(1), max(real(0), g${i}[r]))`).join('\n') })
        }
        if (t.turns) {
          kernels.push({ name: `${name}_turn`, over: 'points', rule: t.rule, text: `folds := real(0)\nArray.range(W).for(d => {\nfolds = folds + held[n * W + d]\n})\nturn[n] = 2 * folds / (1 + 2 * folds)` })
          for (const i of K1) kernels.push({ name: `${name}_mean${i}`, over: 'points', rule: t.rule, text: `all := real(0)\nArray.range(W).for(d => {\nall = all + f${i}[n * W + d]\n})\nbx[n] = all / real(W)\nArray.range(W).for(d => {\nf${i}[n * W + d] = f${i}[n * W + d] * (1 - turn[n]) + turn[n] * bx[n]\n})` })
        }
        const sign = (f: string, of: string) => `(${K1.filter(i => every[i][f]).map(i => `${every[i][f] < 0 ? '0 - ' : ''}${of}${i}[r]`).join(' + ') || 'real(0)'})`.replace(/\+ 0 - /g, '- ')
        if (t.steered) kernels.push({ name: `${name}_field`, over: 'points', rule: t.rule, text: `x := real(0)\ny := real(0)\nz := real(0)\nArray.range(W).for(d => {\nr := n * W + d\np := ${sign('polarity', 'f')}\n${flat ? 'z = z + p' : `x = x + p * ${unit('r', 'd', 0)}\ny = y + p * ${unit('r', 'd', 1)}\nz = z + p * ${unit('r', 'd', 2)}`}\n})\nbx[n] = x\nby[n] = y\nbz[n] = z` },
          // Where each way is steered to by a + charge, and how often; a − charge goes where the opposite field would send it.
          ...[1, -1].map(q => ({ name: `${name}_aim${q > 0 ? 'p' : 'm'}`, over: 'rays' as const, rule: t.rule, text: `n := quotient(r, W)\nd := r - n * W\nvx := ${unit('r', 'd', 0)}\nvy := ${unit('r', 'd', 1)}\nvz := ${unit('r', 'd', 2)}\nown := ${sign('polarity', 'f')}
hx := bx[n]${flat ? '' : ' - own * vx'}\nhy := by[n]${flat ? '' : ' - own * vy'}\nhz := bz[n] - own${flat ? '' : ' * vz'}\nsize := sqrt(hx * hx + hy * hy + hz * hz)
cx := ${q > 0 ? '' : '0 - '}(vy * hz - vz * hy)\ncy := ${q > 0 ? '' : '0 - '}(vz * hx - vx * hz)\ncz := ${q > 0 ? '' : '0 - '}(vx * hy - vy * hx)\nbest := real(-9)\nside := real(0)\nto := d
Array.range(W).for(e => {\nw := n * W + e\nex := ${unit('w', 'e', 0)}\ney := ${unit('w', 'e', 1)}\nez := ${unit('w', 'e', 2)}\nover := ex * cx + ey * cy + ez * cz\nalong := ex * vx + ey * vy + ez * vz\nif e != d & over > 0.0001 & across[w] >= 0 & (along > best + 0.001 | (along > best - 0.001 & over > side)) {\nbest = along\nside = over\nto = e\n}\n})
${q > 0 ? 'aim[r]' : 'grew[r]'} = real(to)\nmuch[r] = min(real(1), size)` })))
        // A ray gathers from the point it was stepped from: the one standing behind it; `u` what comes straight on, `v` what
        // was turned back, `w` what was steered. Where more than one comes, what is left is what the arriving rule leaves.
        const from = (back: boolean, j: number) => K1.filter(i => t.back[i + 1] === back && arrive(i) === j), charge = (i: number) => t.steered ? every[i].charge ?? 0 : 0, rest = K1.filter(j => K1.some(i => arrive(i) === j)), turned = K1.some(i => t.back[i + 1]), bends = K1.some(i => charge(i))
        const groups = ['u', ...(turned ? ['v'] : []), ...(bends ? ['w'] : [])], aims = (q: number, of: string) => `${q > 0 ? 'aim' : 'grew'}[${of}] == real(d)`
        const gathered = rest.map(j => [...from(false, j).map(i => charge(i) ? `if ${aims(charge(i), 'q')} {\nu${j} = u${j} + part * f${i}[q]\n} else {\nu${j} = u${j} + part * f${i}[q] * (1 - much[q])\n}\nArray.range(W).for(e => {\ny := m * W + e\nif ${aims(charge(i), 'y')} & e != d {\nw${j} = w${j} + part * f${i}[y] * much[y]\n}\n})` : `u${j} = u${j} + part * f${i}[q]`), ...from(true, j).map(i => `v${j} = v${j} + part * f${i}[opposite[q]]`)].join('\n')).filter(Boolean).join('\n')
        let left = 'u', joined = ''
        for (const [n, g] of groups.slice(1).entries()) {
          joined += `${left}_ := max(real(0), 1 - (${rest.map(j => `${left}${j}`).join(' + ')}))\n${g}all := max(real(1), ${rest.map(j => `${g}${j}`).join(' + ')})\n${rest.map(j => `${g}${j} = ${g}${j} / ${g}all`).join('\n')}\n${g}_ := 1 - (${rest.map(j => `${g}${j}`).join(' + ')})\n`
          const side = (x: string) => [['0', `${x}_`], ...rest.map(j => [String(j + 1), `${x}${j}`])]
          joined += rest.map(j => `m${n}${j} := ${terms(side(left).flatMap(([a, x]) => side(g).map(([b, y]): [number, string] => [t.both[+a][+b][j + 1], `${x} * ${y}`])))}`).join('\n') + '\n'; left = `m${n}`
        }
        kernels.push({ name: `${name}_step`, over: 'rays', rule: t.rule, text: `${groups.flatMap(g => rest.map(j => `${g}${j} := real(0)`)).join('\n')}\nb := opposite[r]\n${T === 1 ? 'Array.range(1).for(k => {\nq := across[b]\npart := real(1)' : `Array.range(${T}).for(k => {\nq := tap[b * ${T} + k]\npart := tap_weight[(b - quotient(b, W) * W) * ${T} + k]`}\nif q >= 0 {\nm := quotient(max(q, 0), W)\nd := q - m * W\n${gathered}\n}\n})\n${joined}${K1.map(j => `g${j}[r] = ${rest.includes(j) ? `${left}${j}` : 'real(0)'}`).join('\n')}` })
        if (readings.meets === 'on a point too') {
          // Two rays that land on one point from opposite sides meet there (Kernel.ts, `meets`): each arrival stays only where the
          // opposite one does not come, and what met is counted as lost, as across an edge (half a meeting at each of its two rays).
          const G = (x: string) => K1.map(i => `g${i}[${x}]`).join(' + ')
          kernels.push({ name: `${name}_meet`, over: 'points', rule: t.rule, text: `Array.range(W).for(d => {\nr := n * W + d\no := opposite[r]\nif o > r {\na := ${G('r')}\nb := ${G('o')}\n${K1.map(i => `g${i}[r] = g${i}[r] * (1 - b)\ng${i}[o] = g${i}[o] * (1 - a)`).join('\n')}\nlost[n] = lost[n] + a * b\n}\n})` })
        }
        copy(name, t.rule)
      }
    }
    const carry = ts.find(t => t.does === 'carry'), of = world.lowered, js = new JavaScript(); js.reals = new Set(Object.keys(this.layout))
    if (s.tap) this.extra.tap = s.tap
    const made = kernels.map(k => { try { return { rule: k.rule, kernel: { name: k.name, over: k.over, body: read.program(k.text) } as Kernel } } catch (e) { throw new Error(`${k.name}: ${(e as Error).message}\n${k.text}`) } })
    const order = [...of.begin.map(kernel => ({ rule: -1, kernel })), ...made, ...(carry ? of.passes[carry.rule].kernels.map(kernel => ({ rule: carry.rule, kernel })) : [])].sort((a, b) => a.rule - b.rule)
    const names = [...Object.keys(world.of), ...Object.keys(this.of), ...Object.keys(this.extra)].filter((n, i, all) => all.indexOf(n) === i)
    const code = `'use strict'; const P = ${P}, W = ${W}, S = ${world.S}, WAYS = ${s.WAYS}, seed = 0; let tick = 0
${names.map(n => `const ${n} = lists.${n}`).join('\n')}
function root(x) { return Math.floor(Math.sqrt(x)) }\nfunction sqrt(x) { return Math.sqrt(x) }\nfunction rnd() { return 0 }
${order.map(x => js.kernel(x.kernel)).join('\n')}\nreturn { set(t) { tick = t }, runs: [${order.map(x => x.kernel.name).join(', ')}] }`
    const run = new Function('lists', code)({ ...world.of, ...this.of, ...this.extra }) as { set: (t: number) => void, runs: (() => void)[] }
    this.setTick = run.set; this.kernels = order.map((x, i) => ({ ...x, run: run.runs[i] })); this.begin(); void K
    if (world.twin && s.calm) { this.twin = new Field(world.twin, sent); this.perPoint = Object.entries(this.layout).filter(([n, l]) => n !== 'push' && n !== 'store' && n !== 'tap_weight' && l.length % P === 0).map(([n, l]) => [l.at, this.twin!.layout[n].at, l.length / P]); this.calm() }
  }
  /** The empty run beside the box, where an end is `vacuum` (Calm.ts). */
  twin?: Field
  private perPoint: [number, number, number][] = []
  private calm() { if (this.twin && this.world.space.calm) { this.world.calm(); hold(this.reals, this.twin.reals, this.perPoint, this.world.space.calm) } }
  private kind(polarity: number, charge: number) { const { theory } = this.setup, k = kinds(theory).find(k => (k.polarity ?? polarity) === polarity && (k.charge ?? charge) === charge) ?? kinds(theory)[0]; return this.species.findIndex(s => Object.keys(k).every(f => s.kind[f] === k[f])) }
  private begin() {
    const { P, W, at, D } = this.world.space, { lit, polarity, charge } = this.setup.start ?? {}, flat = D < 3
    this.of.space.fill(1)
    if (lit?.trim()) {
      const f = formula(lit, undefined, this.world.space.step / 2), p = polarity?.trim() ? formula(polarity, undefined, 0.01) : null, c = charge?.trim() ? formula(charge, undefined, 0.01) : null
      for (let n = 0; n < P; n++) if (this.world.of.there[n] && this.world.of.source[n] < 0) {
        const x = place(at[n * 3], at[n * 3 + 1], at[n * 3 + 2], flat, 0, n), v = Math.max(0, Math.min(1, f.of(...x) || 0)), q = c ? Math.sign(c.of(...x)) : 0
        for (const sign of p ? [Math.sign(p.of(...x)) || 1] : [1, -1]) { const k = this.kind(sign, q); for (let d = 0; d < W; d++) this.of[`f${k}`][n * W + d] += p ? v : v / 2 }
      }
    }
    this.act()
  }
  private act() {
    for (const { tick, edit } of this.setup.events) if (tick === this.tick && !structural(edit) && (tick || edit.do === 'light' || edit.do === 'darken')) this.edit(edit)
  }
  edit(e: Edit) {
    const { W, P, D, unit, extra } = this.world.space, { tick } = this; {
      if (e.do === 'light' || e.do === 'darken') {
        const ways = e.ways?.trim() ? formula(e.ways, undefined, 0.2) : null, on = selected(this.world.space, e.points, tick), k = this.kind(e.polarity ?? 1, e.charge ?? 0)
        for (let n = 0; n < P; n++) if (on[n]) for (let d = 0; d < W; d++) { const u = (extra ? n * W + d : d) * 3; if (!ways || ways.of(...place(unit[u] / 256, unit[u + 1] / 256, unit[u + 2] / 256, D < 3, tick, d))) this.species.forEach((s, i) => { this.of[s.name][n * W + d] = e.do === 'light' && i === k ? 1 : 0 }) }
      } else this.world.edit(e)
    }
  }
  /** The next rule, everywhere. */
  step() {
    this.setTick(this.tick)
    if (this.pass === 0) for (const k of this.kernels) if (k.rule < 0) k.run()
    for (const k of this.kernels) if (k.rule === this.pass) k.run()
    if (this.twin) { this.twin.step(); this.calm() }
    if (++this.pass >= this.setup.theory.rules.length) { this.pass = 0; this.tick++; this.world.tick = this.tick; this.act() }
  }
  run(ticks = 1) { for (const to = this.tick + ticks; this.tick < to;) this.step() }
  /** How many rays there are, on average. */
  count() { let a = 0; for (const s of this.species) for (const x of this.of[s.name]) a += x; return a }
  save(): FieldState { return { tick: this.tick, pass: this.pass, state: this.world.state.slice(), reals: this.reals.slice(), ...(this.twin ? { twin: this.twin.save() } : {}) } }
  load(s: FieldState) {
    if (s.reals?.length !== this.reals.length) throw new Error('That is another field\'s'); this.world.state.set(s.state); this.reals.set(s.reals); this.tick = this.world.tick = s.tick; this.pass = s.pass
    if (this.twin) { if (s.twin) this.twin.load(s.twin); else { this.twin = new Field(new World(this.twin.setup)); while (this.twin.tick < s.tick || this.twin.pass < s.pass) this.twin.step() } }
  }
}
/** Written so that it is a number with something after the point, whatever it is. */
const num = (x: number) => Number.isInteger(x) ? `real(${x})` : x < 1e-6 ? 'real(0)' : String(x)
export { equation }
