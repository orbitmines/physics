// A law's view (research/visualizations.md §2; which law takes which: session/Views.ts): the graph or diagram a textbook draws of
// it, physics' curve as a soft white ghost, observed values as small hollow crosses, the theory's own where it has one - measured
// here (white dots), derived (a green line), or from research (in its verdict's colour: holds green, in part amber, fails red,
// a check failed blue dashed, not known grey) - so what the law is and where the theory stands are one picture.
import { useId } from 'react'
import { Frame, Point, LIVE, W, H, PAD, ticksLin, ticksLog, fmt, useLawHover } from './Graphs.tsx'
import { REF, refOf, SCHEMATIC, type Ref } from './Colours.ts'
/** physics' own levels and shapes in a diagram */
const GHOST = REF.physics

export const SC: Record<string, string> = { holds: '#5fe39a', partial: '#ffb02a', fails: '#ff6b6b', unchecked: '#6d8cff', unknown: '#9aa0b4', 'not measurable': '#9aa0b4' }
const WORD: Record<string, string> = { holds: 'holds', fails: 'fails', partial: 'in part', unchecked: 'unchecked', unknown: 'not known', 'not measurable': 'not posed' }
/** What a view is given: the law's latest measurement (if any), the derive's numbers, and each theory's verdict. */
export type Ctx = { law: string, m?: { overlay?: any, rows?: Record<string, number>[], state?: string }, n: { G?: number, a0?: number, rs?: number, m?: number, deflection?: number }, states: Record<string, string> }
const stateOf = (c: Ctx, t: string) => c.states[t] ?? 'unknown'

// ---- the generic plot ----
type Ax = { lo: number, hi: number, log?: boolean, label: string, ticks?: number[] }
/** a curve: physics' (ghost, the default), the theory's derived (`theory`), or a theory's from research (`of`: its verdict's colour) */
type Line = { name: string, f?: (x: number) => number, pts?: [number, number][], theory?: boolean, of?: string, k?: number, n?: number, /** which reference theory (else read off its name: Colours.ts) */ ref?: Ref, /** a short name at its end, where it shares its colour */ tag?: string }
/** a value: observed (a hollow cross), measured here (a white dot), or from research (`of`, a diamond in its verdict's colour) */
type Dot = { x: number, y: number, name: string, of?: string, measured?: boolean, lo?: number, hi?: number, xlo?: number, xhi?: number }
type Mark = { x?: number, y?: number, name: string }
type Band = { x0?: number, x1?: number, y0?: number, y1?: number, name: string, hatch?: boolean }
export function Plot({ x, y, lines = [], dots = [], marks = [], bands = [], height = H, c, legend = true }: { x: Ax, y: Ax, lines?: Line[], dots?: Dot[], marks?: Mark[], bands?: Band[], height?: number, c: Ctx, legend?: boolean }) {
  const id = useId().replace(/:/g, ''), on = useLawHover()
  const X = (v: number) => PAD.l + (x.log ? Math.log(v / x.lo) / Math.log(x.hi / x.lo) : (v - x.lo) / (x.hi - x.lo)) * (W - PAD.l - PAD.r)
  const Y = (v: number) => PAD.t + (y.log ? Math.log(y.hi / v) / Math.log(y.hi / y.lo) : (y.hi - v) / (y.hi - y.lo)) * (height - PAD.t - PAD.b)
  const ok = (v: number) => Number.isFinite(v) && (!y.log || v > 0)
  const path = (l: Line) => { const pts = l.pts ?? Array.from({ length: l.n ?? 160 }, (_, i) => { const u = i / ((l.n ?? 160) - 1), v = x.log ? x.lo * (x.hi / x.lo) ** u : x.lo + u * (x.hi - x.lo); return [v, l.f!(v)] as [number, number] }); let d = '', pen = false; for (const [a, b] of pts) { if (!ok(b) || !Number.isFinite(a)) { pen = false; continue } d += `${pen ? 'L' : 'M'}${X(a).toFixed(1)},${Y(Math.max(y.log ? y.lo / 100 : -1e300, Math.min(b, y.hi * (y.log ? 100 : 1) + (y.log ? 0 : (y.hi - y.lo) * 2))) ).toFixed(1)}`; pen = true } return d }
  const colourOf = (l: Line) => l.theory ? LIVE : l.of ? SC[stateOf(c, l.of)] : REF[l.ref ?? refOf(l.name)]
  const shared = (l: Line) => lines.filter(o => colourOf(o) === colourOf(l)).length > 1
  const end = (l: Line): [number, number] | undefined => { const pts = l.pts ?? Array.from({ length: 60 }, (_, i) => { const u = i / 59, v = x.log ? x.lo * (x.hi / x.lo) ** u : x.lo + u * (x.hi - x.lo); return [v, l.f!(v)] as [number, number] }); for (let i = pts.length - 1; i >= 0; i--) { const [a, b] = pts[i]; if (ok(b) && Number.isFinite(a) && b <= y.hi && b >= y.lo) return [X(a), Y(b)] } }
  const tagged = [...lines.map(l => ({ swatch: true, text: l.name, colour: colourOf(l), dash: !l.theory && !!l.of })),
    ...[...new Set(dots.map(d => d.name))].map(name => { const d = dots.find(z => z.name === name)!; return { swatch: false, text: `${d.measured ? '●' : d.of ? '◆' : '×'} ${name}`, colour: d.of ? SC[stateOf(c, d.of)] : '#d6d8e0', dash: false } })]
  return <Frame x={{ at: X, ticks: x.ticks ?? (x.log ? ticksLog(x.lo, x.hi) : ticksLin(x.lo, x.hi)), log: x.log }} y={{ at: Y, ticks: y.ticks ?? (y.log ? ticksLog(y.lo, y.hi) : ticksLin(y.lo, y.hi)), log: y.log }} xl={x.label} yl={y.label} height={height}>
    <defs><clipPath id={`c${id}`}><rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={height - PAD.t - PAD.b} /></clipPath>
      <pattern id={`h${id}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#ffffff" strokeOpacity=".18" strokeWidth="1.4" /></pattern></defs>
    <g clipPath={`url(#c${id})`}>
      {bands.map((b, i) => { const x0 = X(b.x0 ?? x.lo), x1 = X(b.x1 ?? x.hi), y0 = Y(b.y1 ?? y.hi), y1 = Y(b.y0 ?? y.lo); return <rect key={`b${i}`} x={Math.min(x0, x1)} y={Math.min(y0, y1)} width={Math.abs(x1 - x0)} height={Math.abs(y1 - y0)} fill={b.hatch ? `url(#h${id})` : 'rgba(255,255,255,.07)'}><title>{b.name}</title></rect> })}
      {marks.map((m, i) => m.x !== undefined ? <line key={`m${i}`} x1={X(m.x)} x2={X(m.x)} y1={PAD.t} y2={height - PAD.b} stroke="#ffffff" strokeOpacity={.3} strokeDasharray="2 3" /> : <line key={`m${i}`} x1={PAD.l} x2={W - PAD.r} y1={Y(m.y!)} y2={Y(m.y!)} stroke="#ffffff" strokeOpacity={.3} strokeDasharray="2 3" />)}
      {lines.map(l => <path key={l.name} d={path(l)} fill="none" stroke={colourOf(l)} strokeWidth={2} strokeDasharray={!l.theory && l.of ? SCHEMATIC : undefined} strokeLinecap="round"><title>{l.name}</title></path>)}
      {lines.filter(shared).map(l => { const e = end(l); return e ? <text key={`e${l.name}`} x={e[0] - 3} y={e[1] - 4} textAnchor="end" style={{ fill: colourOf(l), fontSize: 8 }}>{l.tag ?? l.name.split(/[:(]/)[0].trim().slice(0, 22)}</text> : null })}
      {dots.map((d, i) => { const cx = X(d.x), cy = Y(d.y); if (!Number.isFinite(cx) || !ok(d.y)) return null; const col = d.of ? SC[stateOf(c, d.of)] : '#e6e8ef'
        return <g key={`d${i}`}>{d.lo !== undefined && d.hi !== undefined && <line x1={cx} x2={cx} y1={Y(d.lo)} y2={Y(d.hi)} stroke={col} strokeOpacity={.7} />}{d.xlo !== undefined && d.xhi !== undefined && <line x1={X(d.xlo)} x2={X(d.xhi)} y1={cy} y2={cy} stroke={col} strokeOpacity={.7} />}
          {d.measured ? <Point i={i} cx={cx} cy={cy} ok on={on === i} title={`${d.name}: ${fmt(d.x)}, ${fmt(d.y)}`} /> : d.of ? <path d={`M${cx},${cy - 4.5} L${cx + 4.5},${cy} L${cx},${cy + 4.5} L${cx - 4.5},${cy} Z`} fill={col}><title>{d.name}</title></path> : <path d={`M${cx - 3},${cy - 3} L${cx + 3},${cy + 3} M${cx + 3},${cy - 3} L${cx - 3},${cy + 3}`} stroke={col} strokeWidth={1.3}><title>{`${d.name}: ${fmt(d.x)}, ${fmt(d.y)}`}</title></path>}</g> })}
    </g>
    {marks.map((m, i) => m.x !== undefined ? <text key={`t${i}`} className="small" x={X(m.x) + 2} y={PAD.t + 8 + (i % 3) * 8}>{m.name}</text> : <text key={`t${i}`} className="small" x={W - PAD.r - 2} y={Y(m.y!) - 2} textAnchor="end">{m.name}</text>)}
    {legend && tagged.map((t, k) => <g key={`l${k}`}>{t.swatch && <line x1={W - PAD.r - 16} x2={W - PAD.r - 4} y1={PAD.t + 7 + k * 10} y2={PAD.t + 7 + k * 10} stroke={t.colour} strokeWidth={2.4} strokeDasharray={t.dash ? SCHEMATIC : undefined} />}<text className="tag" x={W - PAD.r - (t.swatch ? 20 : 4)} y={PAD.t + 10 + k * 10} textAnchor="end" style={{ fill: t.colour, fontSize: 8.5 }}>{t.text}</text></g>)}
  </Frame>
}
const Note = ({ children }: { children: React.ReactNode }) => <p className="law-why">{children}</p>
/** A diagram's own canvas, the graphs' width. */
const Sheet = ({ h = 170, children }: { h?: number, children: React.ReactNode }) => <svg className="law-graph" viewBox={`0 0 ${W} ${h}`} width="100%">{children}</svg>
const T = ({ x, y, children, a = 'start', col, size = 8 }: { x: number, y: number, children: React.ReactNode, a?: 'start' | 'middle' | 'end', col?: string, size?: number }) => <text x={x} y={y} textAnchor={a} style={{ fill: col ?? '#9aa0b4', fontSize: size }}>{children}</text>
const range = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1))

// ---- gravity ----
function metric(c: Ctx) {
  const A = (x: number) => 1 - 1 / x
  const lines: Line[] = [{ name: "GR's A = 1 − r_s/r (clocks)", f: A, tag: 'A' }, { name: "GR's B = 1/A (rulers)", f: x => 1 / A(x), tag: 'B' }, { name: 'the derive: A = 1 − r_s/r', f: A, theory: true }]
  if (c.law === 'relativity.gravitational-dilation') lines.push({ name: 'G (research): the shape at ~5% of GR', f: x => 1 - .05 / x, of: 'G' })
  return <><Plot c={c} x={{ lo: 1, hi: 10, label: 'r, of r_s' }} y={{ lo: 0, hi: 2.5, label: 'A(r), B(r)' }} lines={lines} marks={[{ x: 1, name: 'horizon' }, { x: 1.5, name: 'light circles' }]} />
    {c.law === 'gravity.redshift' && <Plot c={c} height={130} x={{ lo: 1.05, hi: 10, label: 'r, of r_s (light sent from here, read far off)' }} y={{ lo: 0, hi: 3, label: 'z' }} lines={[{ name: 'GR: z = 1/√A − 1', f: x => 1 / Math.sqrt(A(x)) - 1 }]} />}
    <Note>Near a body a held clock runs slow by √A and a held ruler is long by √B; A = 1 − r_s/r is Schwarzschild's (r_s = 2GM/c²). Light climbing out is redshifted by the same A: z = 1/√A − 1, gh/c² near the Earth (Pound–Rebka, Gravity Probe A). The derive's A is GR's; its B = 1/A is the step the critic audit doubts.</Note></>
}
function shapiro(c: Ctx) {
  const d = (b: number) => 2 * Math.log(4 * 1000 * 1000 / (b * b))
  return <><Plot c={c} x={{ lo: 2, hi: 200, log: true, label: 'b, the closest approach (of r_s)' }} y={{ lo: -30, hi: 30, label: 'extra time, of r_s/c' }} lines={[{ name: 'GR: Δt = 2 r_s ln(4 r₁r₂/b²), a delay', f: d }, { name: 'G (research): an advance (sign only)', f: b => -d(b) * .4, of: 'G' }]} marks={[{ y: 0, name: 'straight, at c' }]} />
    <Note>A radar echo grazing the Sun comes back late, up to ~200 μs (Shapiro 1964; Cassini: γ − 1 = 2×10⁻⁵): light is slower where clocks are slow. Drawn for an emitter and a mirror 1000 r_s away. Research finds an advance on G's field, not a delay; its size against b was not read, so its line shows only the sign.</Note></>
}
function potential(c: Ctx) {
  const M = .5, L = 2, VN = (r: number) => -M / r + L * L / (2 * r * r), VG = (r: number) => VN(r) - M * L * L / (r * r * r), E = -.02
  return <><Plot c={c} x={{ lo: 1, hi: 40, log: true, label: 'r, of r_s' }} y={{ lo: -.12, hi: .1, label: 'V_eff, per unit mass (c = 1)' }} lines={[{ name: 'Newton: −GM/r + L²/2r²', f: VN }, { name: 'GR: − GM L²/r³ more', f: VG }, { name: 'an orbit\'s energy', f: () => E, k: 3 }]} marks={[{ x: 1, name: 'horizon' }, { x: 1.5, name: 'photons' }, { x: 3, name: 'last stable' }]} />
    {c.law === 'gravity.perihelion' && <Rosette c={c} />}
    <Note>{c.law === 'gravity.horizon' ? 'A body\'s orbit lives where its energy line lies above the effective potential. GR\'s extra −GML²/r³ term opens a drop near the body: inside 3 r_s no orbit is stable, light circles at 1.5 r_s, and at r_s (the horizon) a held clock stops. Research: bright bodies are the theory\'s black-hole limit, not measured.'
      : c.law === 'gravity.kepler' ? 'Bound orbits sit in the well of −GM/r + L²/2r²; between its two turning points the body swings, and Newton\'s well closes the ellipse. No orbit exists on G yet (a dim body is kicked off at its first step).'
        : 'The orbit swings between the two turning points where its energy line meets the potential. Newton\'s well closes the ellipse; GR\'s extra term makes the radial and the angular periods differ, so the ellipse turns a little each orbit: Mercury\'s 43″ a century. G has no orbit to read this off (research).'}</Note></>
}
function Rosette({ c }: { c: Ctx }) {
  const e = .5, p = 1, d = .07, cx = 150, cy = 88, k = 36, pt = (phi: number, q: number) => { const r = p / (1 + e * Math.cos(phi * (1 - q))); return [cx + k * r * Math.cos(phi), cy - k * r * Math.sin(phi)] }
  const path = (q: number, turns: number) => range(0, 2 * Math.PI * turns, 600).map((f, i) => { const [x, y] = pt(f, q); return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}` }).join(' ')
  void c
  return <Sheet h={180}><path d={path(0, 1)} fill="none" stroke={REF.newton} strokeWidth={2} /><path d={path(d, 4)} fill="none" stroke={REF.gr} strokeWidth={1.4} />
    <circle cx={cx} cy={cy} r={5} fill="#ffb02a" /><T x={8} y={14} col={REF.newton}>Newton: one ellipse, closed</T><T x={8} y={25} col={REF.gr}>GR: it turns each orbit (drawn ~1000× faster)</T></Sheet>
}
function kepler(c: Ctx) {
  const pl: [string, number, number][] = [['Mercury', .387, .241], ['Venus', .723, .615], ['Earth', 1, 1], ['Mars', 1.524, 1.881], ['Jupiter', 5.203, 11.86], ['Saturn', 9.537, 29.46], ['Uranus', 19.19, 84.01], ['Neptune', 30.07, 164.8]]
  return <><Plot c={c} x={{ lo: .3, hi: 40, log: true, label: 'a, the semi-major axis (AU)' }} y={{ lo: .1, hi: 300, log: true, label: 'T, the period (years)' }} lines={[{ name: 'Kepler: T² ∝ a³', f: a => a ** 1.5 }]} dots={pl.map(([n, a, t]) => ({ x: a, y: t, name: 'the planets (JPL)' }))} />
    <Note>Kepler's third law: the square of a planet's period goes as the cube of its orbit's size, one straight line of slope 3/2 on log axes, from Mercury to Neptune. It is Newton's 1/r² for circles. G has no orbit to read it off: a dim body is kicked off at its first step (research).</Note></>
}
function shells(c: Ctx) {
  const R = 4, g = (r: number) => r < R ? 0 : 16 / (r * r), solid = (r: number) => r < R ? r / R : 16 / (r * r)
  return <><Sheet h={120}>{[0, 1].map(k => { const cx = 70 + k * 170, cy = 60; return <g key={k}><circle cx={cx} cy={cy} r={40} fill={k ? 'rgba(255,176,42,.25)' : 'none'} stroke="#ffb02a" strokeWidth={k ? 1 : 4} />
    <circle cx={cx + 15} cy={cy - 8} r={3} fill="#fff" /><circle cx={cx + 58} cy={cy - 16} r={3} fill="#fff" />{k === 0 ? null : <line x1={cx + 15} y1={cy - 8} x2={cx + 6} y2={cy - 3} stroke="#fff" strokeWidth={1.5} />}<line x1={cx + 58} y1={cy - 16} x2={cx + 48} y2={cy - 13} stroke="#fff" strokeWidth={1.5} />
    <T x={cx} y={114} a="middle">{k ? 'a full ball: inside, pulled as r' : 'a hollow shell: inside, no pull'}</T></g> })}</Sheet>
    <Plot c={c} height={150} x={{ lo: 0, hi: 12, label: 'r, of the shell\'s radius × 4' }} y={{ lo: 0, hi: 1.2, label: 'pull, of its value at the surface' }} lines={[{ name: 'a shell: 0 inside, GM/r² outside', f: g }, { name: 'a ball: GMr/R³ inside', f: solid }, ...(c.law === 'gravity.shell-theorem' ? [{ name: 'G (research): g inside = 0, derived', f: g, of: 'G' }] : [])]} marks={[{ x: R, name: 'surface' }]} />
    <Note>{c.law === 'gravity.birkhoff' ? 'Outside a round mass only its total counts (Birkhoff): a pulsating ball pulls outside exactly as a point would, and sends no monopole wave. Here mass is emission, so an outgoing monopole at the vacuum\'s sound speed is expected (research: a prediction, not measured).' : 'Newton\'s shell theorem: outside a round shell it pulls as a point at its centre, inside it not at all; a full ball pulls inside in proportion to r. Research derives g = 0 inside from superposition (not measured).'}</Note></>
}
function tides(c: Ctx) {
  return <><Sheet h={90}><circle cx={60} cy={45} r={16} fill="#ffb02a" /><ellipse cx={200} cy={45} rx={34} ry={24} fill="none" stroke="#fff" strokeOpacity={.8} /><circle cx={200} cy={45} r={24} fill="none" stroke={GHOST} strokeDasharray="3 3" />
    {[[-1, 0], [1, 0]].map(([s], i) => <line key={i} x1={200 + s * 34} y1={45} x2={200 + s * 52} y2={45} stroke="#fff" strokeWidth={1.6} />)}{[[0, -1], [0, 1]].map(([, s], i) => <line key={`v${i}`} x1={200} y1={45 + s * 34} x2={200} y2={45 + s * 26} stroke="#fff" strokeWidth={1.6} />)}
    <T x={60} y={80} a="middle">the source</T><T x={200} y={86} a="middle">stretched along the line, squeezed across</T></Sheet>
    <Plot c={c} height={150} x={{ lo: 2, hi: 50, log: true, label: 'R, the distance to the source' }} y={{ lo: 1e-6, hi: 1, log: true, label: 'per unit of GM' }} lines={[{ name: 'the pull: 1/R²', f: r => 1 / r ** 2 }, { name: 'the tide across a body: 2r/R³', f: r => 2 / r ** 3 }]} />
    <Note>A body's near side is pulled harder than its far side: the difference, 2GMr/R³, stretches it along the line to the source. It falls a power faster than the pull itself (slope −3 against −2). Not measured; it follows from 1/R² where that holds (research).</Note></>
}
function rar(c: Ctx) {
  const a0 = 1.2e-10, mond = (g: number) => g / (1 - Math.exp(-Math.sqrt(g / a0)))
  return <><Plot c={c} x={{ lo: 1e-12, hi: 1e-8, log: true, label: 'g_bar, from the visible mass (m/s²)' }} y={{ lo: 1e-12, hi: 1e-8, log: true, label: 'g_obs, from the rotation (m/s²)' }} lines={[{ name: 'Newton: g_obs = g_bar', f: g => g }, { name: 'SPARC: g_bar/(1 − e^−√(g_bar/a₀))', f: mond }, { name: 'deep: √(g_bar a₀)', f: g => Math.sqrt(g * a0), k: 3 }]} marks={[{ x: a0, name: 'a₀' }]} />
    <Note>{c.law === 'gravity.solar-a0' ? 'Where the pull is far above a₀ (the Solar System: Saturn feels 6×10⁻⁵ m/s², off this graph to the right) everything must be Newton\'s line: a₀ may not show in the planets (Saturn\'s perihelion, ~10⁻³″/cy). The withdrawn hand hold gave 6.9″/cy (research).' : 'One relation for every galaxy (McGaugh, Lelli, Schombert 2016): the pull read off the stars\' speeds against what the visible mass gives. Newton\'s line far above a₀, bending to √(g_bar a₀) below it, with 0.13 dex of scatter. G: no root from the rules; the hand-coded fit is withdrawn (research).'}</Note></>
}
function expansion(c: Ctx) {
  const OL = .69, Om = .31, lcdm = (t: number) => (Om / OL) ** (1 / 3) * Math.sinh(1.5 * Math.sqrt(OL) * t) ** (2 / 3), t0 = Math.asinh(Math.sqrt(OL / Om)) / (1.5 * Math.sqrt(OL))
  return <><Plot c={c} x={{ lo: 0, hi: 2, label: 'time, of the age by H₀ (H₀t)' }} y={{ lo: 0, hi: 2.5, label: 'a, the size of space (now 1)' }} lines={[{ name: 'ΛCDM: speeding up', f: t => lcdm(t * t0 / .955) }, { name: 'matter only: slowing (a ∝ t^⅔)', f: t => (1.5 * t) ** (2 / 3) }, { name: 'coasting: a = H₀t', f: t => t }, { name: c.law === 'gravity.hubble' ? 'G (research): coasts, L ∝ t' : 'G (research): decelerates', f: c.law === 'gravity.hubble' ? (t => t) : (t => (1.5 * t) ** (2 / 3)), of: 'G' }]} marks={[{ x: .955, name: 'now' }]} />
    {c.law === 'gravity.hubble' && <Plot c={c} height={130} x={{ lo: 0, hi: 500, label: 'd, distance (Mpc)' }} y={{ lo: 0, hi: 38000, label: 'v (km/s)' }} lines={[{ name: 'H₀ = 73.0 (Riess 2022)', f: d => 73 * d }, { name: 'H₀ = 67.4 (Planck 2018)', f: d => 67.4 * d }]} />}
    <Note>{c.law === 'gravity.hubble' ? 'Galaxies recede in proportion to their distance, v = H₀d; the two measured slopes disagree (the Hubble tension). G grows in the bulk at a constant rate a point and coasts, a ∝ t (research).' : 'The size of space against time: matter alone slows the growth, dark energy turns it to speeding up about 5 billion years ago (q₀ ≈ −0.55; Riess, Perlmutter 1998). Research: G\'s expansion decelerates.'}</Note></>
}
function waveDecay(c: Ctx) {
  const P = 27906.98, dP = -2.423e-12, yr = 3.156e7
  return <><Plot c={c} x={{ lo: 1975, hi: 2015, label: 'year' }} y={{ lo: -60, hi: 2, label: 'periastron shift (s)' }} lines={[{ name: 'GR: losing energy to waves, ½(Ṗ/P)t²', f: y => .5 * dP / P * ((y - 1975) * yr) ** 2 }, { name: 'no waves: no shift', f: () => 0 }]} />
    <Note>The Hulse–Taylor binary pulsar arrives at periastron ever earlier, as GR's quadrupole radiation drains its orbit: Ṗ = −2.4×10⁻¹², matched to 0.2% (Weisberg & Huang 2016). G has no orbit to pose it on (research).</Note></>
}
function wep(c: Ctx) {
  const hist: [number, number, string][] = [[1908, 3e-9, 'Eötvös'], [1964, 3e-11, 'Roll, Krotkov, Dicke'], [1972, 1e-12, 'Braginsky, Panov'], [1990, 1e-12, 'Eöt-Wash'], [2008, 2e-13, 'Schlamminger'], [2022, 1.5e-15, 'MICROSCOPE']]
  return <><Plot c={c} x={{ lo: 1900, hi: 2030, label: 'year' }} y={{ lo: 1e-16, hi: 1e-8, log: true, label: 'η, how differently two materials fall (bound)' }} dots={hist.map(([y, e]) => ({ x: y, y: e, name: 'experiments (bounds)' }))} bands={[{ y0: 1e-16, y1: 1.5e-15, name: 'still allowed' }]} />
    <Note>Every body falls alike: η, the fractional difference in fall between two materials, is bounded at 10⁻¹⁵ (MICROSCOPE 2022), a century of torsion balances before it. On G dim bodies fall alike only under reading A (not adopted); as written it fails (research).</Note></>
}

// ---- electromagnetism ----
function coulomb(c: Ctx) {
  const unscreened = c.law === 'em.unscreened'
  return <><Plot c={c} x={{ lo: 1, hi: 30, log: true, label: 'r' }} y={{ lo: 1e-5, hi: 2, log: true, label: 'field, of its value at r = 1' }} lines={[{ name: 'Coulomb: 1/r²', f: r => 1 / r ** 2 }, { name: 'a screened (massive photon) field: e^(−r/5)/r²', f: r => Math.exp(-(r - 1) / 5) / r ** 2 }, ...(c.states.XOR ? [{ name: 'XOR (research): flux kept to r 13', pts: range(1, 13, 30).map(r => [r, 1 / r ** 2] as [number, number]), of: 'XOR' }] : [])]} />
    <Note>{unscreened ? 'A massless photon gives an unscreened field: 1/r² for ever (m_γ < 10⁻¹⁸ eV). A massive one would cut it off as e^(−r/λ). XOR\'s polarity flux is constant through every shell out to r 13 (research): no cut-off seen.' : 'Two charges push or pull as 1/r², as straight as the photon is massless. XOR: polarity is an unscreened 1/r on the field; XOR+XOR: Coulomb\'s odd part read on the rays (research).'}</Note></>
}
function signs(c: Ctx) {
  return <><Plot c={c} x={{ lo: 1, hi: 12, label: 'r' }} y={{ lo: -1.1, hi: 1.1, label: 'force, + apart, − together' }} lines={[{ name: 'like: repel', f: r => 1 / r ** 2 }, { name: 'unlike: attract', f: r => -1 / r ** 2 }, ...(c.states.XOR ? [{ name: 'XOR (research): like attract too', f: (r: number) => -.6 / r ** 2, of: 'XOR' }] : []), ...(c.states['XOR+XOR'] ? [{ name: 'XOR+XOR (research): signs wrong', f: (r: number) => -.3 / r ** 2, of: 'XOR+XOR' }] : [])]} marks={[{ y: 0, name: 'no force' }]} />
    <Note>Alike charges repel and opposite ones attract, by sign alone, at every distance. Research finds both pairs attract on XOR, and the signs wrong on XOR+XOR's rays: the research lines show only the sign, not a measured size.</Note></>
}
function hierarchy(c: Ctx) {
  const f: [string, number][] = [['strong', 1], ['electromagnetic', 1 / 137], ['weak', 1e-6], ['gravity', 6e-39]]
  const Y = (v: number) => 20 + (Math.log10(1) - Math.log10(v)) / 40 * 130
  return <><Sheet h={180}>{f.map(([n, v], i) => <g key={n}><rect x={60 + i * 62} y={Y(v)} width={34} height={150 - Y(v) + 10} fill="rgba(255,255,255,.12)" stroke={GHOST} /><T x={77 + i * 62} y={172} a="middle">{n}</T><T x={77 + i * 62} y={Y(v) - 3} a="middle">{v < 1e-3 ? `10^${Math.round(Math.log10(v))}` : v === 1 ? '1' : '1/137'}</T></g>)}
    {c.states.XOR && <g><line x1={180} x2={300} y1={Y(.08)} y2={Y(.08)} stroke={SC[stateOf(c, 'XOR')]} strokeDasharray="1.5 3" strokeWidth={2} /><T x={300} y={Y(.08) - 3} a="end" col={SC[stateOf(c, 'XOR')]}>XOR (research): gravity/EM ≈ 0.06–0.1</T></g>}
    <T x={8} y={12}>strength at a proton's scale (log)</T></Sheet>
    <Note>Between two protons the electric push is 1.24×10³⁶ times their gravity: four forces spread over forty decades. XOR's polarity and its gravity come out within a factor ~10 of each other, an inverted hierarchy with no source in the rules (research).</Note></>
}
function dispersion(c: Ctx) {
  const which = c.law
  const lines: Line[] = which === 'quantum.dispersion' ? [{ name: 'Schrödinger: ω = ħk²/2m', f: k => k * k / 2 }, { name: 'light: ω = ck', f: k => k }] : [{ name: 'light: ω = ck', f: k => k }, { name: 'sound: ω = c_s k', f: k => .3 * k }]
  if (which === 'matter.sound' && c.states.G) lines.push({ name: 'G (research): c_s ≈ .93 c, damped (Q ≤ 5.5)', f: k => .93 * k, of: 'G' })
  if (which === 'em.light' && c.states.G) lines.push({ name: 'G (research): no mode, damped', f: () => NaN, of: 'G' })
  return <><Plot c={c} x={{ lo: 0, hi: 3, label: 'k, the wave number' }} y={{ lo: 0, hi: 3, label: 'ω, the frequency' }} lines={lines} />
    <Note>{which === 'quantum.dispersion' ? 'A free particle\'s wave has ω ∝ k²: its packets spread, faster the narrower they start. Light\'s ω = ck keeps a packet whole. Research: G\'s vacuum gives damped responses, not ω ∝ k².' : which === 'matter.sound' ? 'A medium carries sound on a straight branch ω = c_s k (343 m/s in air). G has a damped sound branch at c_s ≈ .93 c under own-ways (research).' : 'Light is a transverse wave at c: ω = ck, every k at one speed, undamped (Maxwell). Research finds no propagating mode on G: the vacuum\'s response is damped.'}</Note></>
}
function speedVsEnergy(c: Ctx) {
  return <><Plot c={c} x={{ lo: .01, hi: 1, log: true, label: 'how dense the beam (of every way lit)' }} y={{ lo: 0, hi: 1.1, label: 'speed, of c' }} lines={[{ name: 'light: c at every energy', f: () => 1 }]} dots={c.states.G ? [{ x: .03, y: .02, name: 'G (research): sparse beams', of: 'G' }, { x: .6, y: .18, name: 'G (research): dense beams', of: 'G' }] : []} />
    <Note>Light from a gamma-ray burst at every energy arrives together: no dispersion to beyond the Planck energy (Fermi GRB 090510). Research on G: dense beams drift at 0.18 c, sparse ones at ~0.02 c, so the mean speed depends on the beam (the two points are those readings, placed by density only schematically).</Note></>
}
function snell(c: Ctx) {
  const n = 1.5, th = 40 * Math.PI / 180, t2 = Math.asin(Math.sin(th) / n), cx = 160, cy = 85, L = 80
  const reflection = c.law === 'em.reflection'
  const Rs = (a: number) => { const b = Math.asin(Math.sin(a) / n); return ((Math.cos(a) - n * Math.cos(b)) / (Math.cos(a) + n * Math.cos(b))) ** 2 }, Rp = (a: number) => { const b = Math.asin(Math.sin(a) / n); return ((n * Math.cos(a) - Math.cos(b)) / (n * Math.cos(a) + Math.cos(b))) ** 2 }
  return <><Sheet h={170}><rect x={0} y={cy} width={W} height={85} fill="rgba(95,140,255,.08)" /><line x1={0} x2={W} y1={cy} y2={cy} stroke={GHOST} /><line x1={cx} x2={cx} y1={10} y2={160} stroke="#fff" strokeOpacity={.2} strokeDasharray="2 3" />
    <line x1={cx - L * Math.sin(th)} y1={cy - L * Math.cos(th)} x2={cx} y2={cy} stroke="#fff" strokeWidth={1.8} />
    <line x1={cx} y1={cy} x2={cx + L * Math.sin(th)} y2={cy - L * Math.cos(th)} stroke="#fff" strokeOpacity={reflection ? .9 : .35} strokeWidth={1.4} />
    <line x1={cx} y1={cy} x2={cx + L * Math.sin(t2)} y2={cy + L * Math.cos(t2)} stroke="#fff" strokeOpacity={reflection ? .35 : .9} strokeWidth={1.8} />
    <T x={6} y={cy - 4}>n₁ = 1</T><T x={6} y={cy + 12}>n₂ = 1.5</T><T x={cx - 46} y={30}>θ₁</T><T x={cx + 34} y={30}>{reflection ? 'θ_r = θ₁' : 'reflected'}</T><T x={cx + 18} y={cy + 60}>θ₂: n₁ sin θ₁ = n₂ sin θ₂</T></Sheet>
    {reflection ? <Plot c={c} height={140} x={{ lo: 0, hi: 90, label: 'θ₁ (degrees)' }} y={{ lo: 0, hi: 1, label: 'reflected share' }} lines={[{ name: 'Fresnel, s', f: a => Rs(a * Math.PI / 180) }, { name: 'Fresnel, p (0 at Brewster)', f: a => Rp(a * Math.PI / 180) }]} marks={[{ x: Math.atan(n) * 180 / Math.PI, name: 'Brewster' }]} />
      : <Plot c={c} height={140} x={{ lo: 0, hi: 1, label: 'sin θ₁' }} y={{ lo: 0, hi: 1, label: 'sin θ₂' }} lines={[{ name: 'Snell: sin θ₂ = sin θ₁ / n (n 1.5)', f: s => s / n }, { name: 'no boundary', f: s => s }]} />}
    <Note>{reflection ? 'At a boundary light reflects at the angle it came in, and how much is reflected follows Fresnel; at Brewster\'s angle the p-polarised share is zero. Not measured on G (research).' : 'Light crossing into a slower medium turns toward the normal: n₁ sin θ₁ = n₂ sin θ₂, a straight line of sines. On G /t is refraction at a point; its field forms are approximate (research).'}</Note></>
}
function fringes(c: Ctx) {
  const s = (u: number) => u === 0 ? 1 : (Math.sin(u) / u) ** 2, two = (x: number) => s(x * 1.2) * Math.cos(x * 6) ** 2
  const single = c.law === 'em.diffraction'
  return <><Plot c={c} x={{ lo: -6, hi: 6, label: 'angle on the screen' }} y={{ lo: 0, hi: 1.15, label: 'intensity' }} lines={single ? [{ name: 'one slit: sinc²', f: x => s(x) }, { name: 'two slits: fringes under it', f: two, n: 600 }, ...(c.states.G ? [{ name: 'G (research): two slits = two singles summed', f: (x: number) => s(x * 1.2), of: 'G' }] : [])]
    : [{ name: 'two slits, one at a time: fringes', f: two, n: 600 }, { name: 'particles, no wave: two humps', f: x => (Math.exp(-((x - 1) ** 2) / 2) + Math.exp(-((x + 1) ** 2) / 2)) / 1.25 }, ...(c.states.G ? [{ name: 'G (research): no interference', f: (x: number) => s(x * 1.2), of: 'G' }] : [])]} />
    <Note>{single ? 'Waves bend round edges: one slit spreads into sinc² fringes; two slits add fine fringes under that envelope. Research on G: two slits give the sum of two singles - intensities, no fringes; single-slit fringes not read.' : 'Sent one at a time, particles build fringes spaced by λ = h/p: each goes through both slits as a wave. Without the wave they would pile into two humps. Research: G gives no interference, nothing travels as a wave.'}</Note></>
}
function photoelectric(c: Ctx) {
  const phi = 2.28, h = 4.136e-15
  return <><Plot c={c} x={{ lo: 0, hi: 15, label: 'ν, the light\'s frequency (10¹⁴ Hz)' }} y={{ lo: 0, hi: 4, label: 'E_max of what comes out (eV)' }} lines={[{ name: 'Einstein: E = hν − φ (sodium, φ 2.28 eV)', f: v => Math.max(0, h * v * 1e14 - phi) }, { name: 'brighter light: the same line', f: v => Math.max(0, h * v * 1e14 - phi) + .03, k: 3 }]} marks={[{ x: phi / h / 1e14, name: 'threshold' }]} />
    <Note>{c.law === 'em.energy-frequency' ? 'Light comes in quanta of hν: below a threshold frequency no electron leaves however bright the light, above it their energy rises with slope h (Millikan 1916). On G the self-push per unit pull is ordered by the spectral slope (the dose test, research).' : 'Electrons leave a metal only above a threshold frequency, with E = hν − φ whatever the light\'s intensity. It needs bound levels, which no theory here has yet (research: not posed).'}</Note></>
}

// ---- quantum, atoms ----
function ladder(c: Ctx) {
  const Y = (e: number) => 14 + (-e) * 132, ns = [1, 2, 3, 4, 5, 6, 7], x0 = 30, x1 = 120
  const lyman = [2, 3, 4], balmer = [3, 4, 5]
  const research = c.states['XOR+XOR']
  return <><Sheet h={160}>
    <T x={x0} y={10}>physics: Eₙ = −13.6 eV/n²</T>
    {ns.map(n => <g key={n}><line x1={x0} x2={x1} y1={Y(-1 / n ** 2)} y2={Y(-1 / n ** 2)} stroke={GHOST} strokeWidth={2} />{n <= 4 && <T x={x1 + 3} y={Y(-1 / n ** 2) + 3}>n {n}</T>}</g>)}
    <line x1={x0} x2={x1} y1={Y(0)} y2={Y(0)} stroke={GHOST} strokeDasharray="3 3" />
    {lyman.map((n, i) => <line key={`l${n}`} x1={x0 + 10 + i * 6} x2={x0 + 10 + i * 6} y1={Y(-1 / n ** 2)} y2={Y(-1)} stroke="#b48cff" strokeOpacity={.8} />)}
    {balmer.map((n, i) => <line key={`b${n}`} x1={x0 + 50 + i * 6} x2={x0 + 50 + i * 6} y1={Y(-1 / n ** 2)} y2={Y(-1 / 4)} stroke="#ff6b6b" strokeOpacity={.8} />)}
    <T x={x0 + 4} y={155} col="#b48cff">Lyman (UV)</T><T x={x0 + 52} y={Y(-1 / 4) + 12} col="#ff6b6b">Balmer</T>
    {research && <><T x={190} y={10} col={SC[research]}>XOR+XOR (research): even rungs</T>{ns.map(n => <line key={n} x1={190} x2={280} y1={Y(-1 + (n - 1) / 7)} y2={Y(-1 + (n - 1) / 7)} stroke={SC[research]} strokeWidth={1.6} strokeDasharray="1.5 3" />)}</>}
  </Sheet>
    <Plot c={c} height={120} x={{ lo: 1, hi: 7, label: 'n' }} y={{ lo: -2, hi: 0, label: 'Eₙ·n², of 13.6 eV' }} lines={[{ name: 'hydrogen: −1 at every n', f: () => -1 }, ...(research ? [{ name: 'evenly spaced rungs, scaled alike', f: (n: number) => (-1 + (n - 1) / 7) * n * n / (1 + (n - 1) * .9), of: 'XOR+XOR' }] : [])]} />
    <Note>Hydrogen's levels crowd together as they rise, −1/n²; a jump down to n = 1 is a Lyman line, to n = 2 a Balmer line. The lower graph is the levels times n², flat where the law holds. Research: the nucleus makes a sink, not a well, and its rungs are evenly spaced (drawn schematically: no energies measured).</Note></>
}
function lines(c: Ctx) {
  const balmer: [number, string][] = [[656.3, 'Hα'], [486.1, 'Hβ'], [434.0, 'Hγ'], [410.2, 'Hδ'], [397.0, 'Hε']]
  const col = (nm: number) => nm > 620 ? '#ff4040' : nm > 580 ? '#ffb02a' : nm > 495 ? '#5fe39a' : nm > 450 ? '#40a8ff' : '#9a6bff'
  const X = (nm: number) => 20 + (nm - 380) / (700 - 380) * 280, r = c.states['XOR+XOR']
  return <><Sheet h={130}><rect x={20} y={20} width={280} height={36} fill="#000" stroke={GHOST} />{balmer.map(([nm, n]) => <g key={n}><rect x={X(nm) - 1.2} y={20} width={2.4} height={36} fill={col(nm)} /><T x={X(nm)} y={14} a="middle">{n}</T><T x={X(nm)} y={66} a="middle">{nm}</T></g>)}
    <T x={20} y={80}>hydrogen's Balmer lines, nm: 1/λ = R(1/4 − 1/n²)</T>
    {r && <><rect x={20} y={90} width={280} height={22} fill="#000" stroke={SC[r]} strokeDasharray="1.5 3" /><rect x={X(640)} y={90} width={X(700) - X(640)} height={22} fill="#ff4040" opacity={.18} /><T x={20} y={124} col={SC[r]}>XOR+XOR (research): no lines, only a red trickle</T></>}</Sheet>
    <Note>{c.law === 'quantum.lines' ? 'An atom emits and absorbs only at the differences between its levels: a few sharp lines, not a smear. Research: on XOR+XOR each electron steps the nucleus down one rung and the rung holds; nothing from outside lifts it.' : 'Hydrogen shines in sharp lines at Balmer\'s wavelengths (Hα 656.28 nm). Research: a broken nucleus emits no rung-dependent period, so no lines, only a red trickle.'}</Note></>
}
function franckHertz(c: Ctx) {
  const I = (v: number) => { const k = v % 4.9, base = .15 * v; return Math.max(0, base * (k / 4.9) ** 1.4 * (1 - .15 * Math.floor(v / 4.9)) + .03 * v) }
  return <><Plot c={c} x={{ lo: 0, hi: 30, label: 'accelerating voltage (V)' }} y={{ lo: 0, hi: 4, label: 'current (schematic)' }} lines={[{ name: 'Franck–Hertz, mercury: drops every 4.9 V', f: I, n: 600 }]} marks={[4.9, 9.8, 14.7, 19.6, 24.5].map(v => ({ x: v, name: '' }))} />
    <Note>Electrons crossing mercury vapour lose energy only in lumps of 4.9 eV: the current drops each time they can just give one up (Franck & Hertz 1914) - discrete levels set by the atom, not the box. Research on G: a ring cavity rings at its allowed k, linear in n/L like a box of sound, not 1/n².</Note></>
}
function degeneracy(c: Ctx) {
  const modes = [1, 4, 9, 16, 25, 36, 9, 16, 4], r = c.states['XOR+XOR']
  return <><Plot c={c} x={{ lo: .5, hi: 9.5, label: 'n', ticks: [1, 2, 3, 4, 5, 6, 7, 8, 9] }} y={{ lo: 0, hi: 85, label: 'states at the level' }} lines={[{ name: 'hydrogen: n²', pts: range(1, 9, 9).map(n => [n, n * n]) }]} dots={r ? modes.map((m, i) => ({ x: i + 1, y: m, name: 'the 600-cell\'s modes (research)', of: 'XOR+XOR' })) : []} />
    <Note>Hydrogen's n-th level holds n² states (2n² with spin), from a hidden four-dimensional symmetry (Fock 1935). The 3-sphere gives Fock's counting; the 600-cell's modes follow n² to n = 6 and then break off (research).</Note></>
}
function madelung(c: Ctx) {
  const L = ['s', 'p', 'd', 'f'], order: [number, number][] = []; for (let s = 1; s <= 8; s++) for (let l = Math.min(3, s - 1); l >= 0; l--) { const n = s - l; if (n > l && n <= 7) order.push([n, l]) }
  const X = (l: number) => 60 + l * 48, Y = (n: number) => 14 + (n - 1) * 20
  return <><Sheet h={160}>{[1, 2, 3, 4, 5, 6, 7].map(n => <T key={n} x={30} y={Y(n) + 3}>{n}</T>)}{L.map((l, i) => <T key={l} x={X(i)} y={156} a="middle">{l}</T>)}
    {order.map(([n, l], i) => <g key={i}><circle cx={X(l)} cy={Y(n)} r={8} fill="rgba(255,255,255,.06)" stroke={GHOST} /><T x={X(l)} y={Y(n) + 3} a="middle" size={7}>{i + 1}</T></g>)}
    {order.slice(1).map(([n, l], i) => { const [a, b] = order[i]; return <line key={i} x1={X(b)} y1={Y(a)} x2={X(l)} y2={Y(n)} stroke="#fff" strokeOpacity={.15} /> })}
    <T x={260} y={20} a="middle">fill order: n + l,</T><T x={260} y={30} a="middle">then n</T><T x={260} y={60} a="middle">shells hold</T><T x={260} y={70} a="middle">2, 8, 18, 32</T><T x={260} y={92} a="middle">noble gases at</T><T x={260} y={102} a="middle">2, 10, 18, 36, 54, 86</T></Sheet>
    <Note>{c.law === 'atoms.exceptions' ? 'Twenty elements (Cr, Cu, Pd, Ag, Au, ...) break this filling order. Research: the shape\'s 20 misses are exactly the known exceptions, but its largest gaps fall in the wrong places.' : c.law === 'quantum.exclusion' ? 'Two electrons to an orbital: shells fill in n + l order and close at the noble gases. Research: a twin 3-sphere and one sign give 88 of 108 configurations and every noble gas; spin\'s 2 is put in.' : 'Subshells fill in order of n + l, then n (Madelung): 1s 2s 2p 3s 3p 4s 3d... The shape gives this order to 7p with nothing fitted (research).'}</Note></>
}
function ionization(c: Ctx) {
  const E = [13.598, 24.587, 5.392, 9.323, 8.298, 11.26, 14.534, 13.618, 17.423, 21.565, 5.139, 7.646, 5.986, 8.152, 10.487, 10.36, 12.968, 15.76, 4.341, 6.113, 6.561, 6.828, 6.746, 6.767, 7.434, 7.902, 7.881, 7.64, 7.726, 9.394, 5.999, 7.9, 9.789, 9.752, 11.814, 14, 4.177, 5.695, 6.217, 6.634, 6.759, 7.092, 7.28, 7.361, 7.459, 8.337, 7.576, 8.994, 5.786, 7.344, 8.608, 9.01, 10.451, 12.13, 3.894, 5.212]
  return <><Plot c={c} x={{ lo: 0, hi: 57, label: 'Z' }} y={{ lo: 0, hi: 26, label: 'first ionization energy (eV)' }} lines={[{ name: 'NIST', pts: E.map((e, i) => [i + 1, e]) }]} dots={E.map((e, i) => ({ x: i + 1, y: e, name: 'elements (NIST)' }))} marks={[2, 10, 18, 36, 54].map(z => ({ x: z, name: '' }))} />
    <Note>Taking the outermost electron off costs most at the noble gases (dotted) and least just after them, at the alkalis: a sawtooth with the periodic table's rhythm. No cloud holds on the rules, so it is not posed (research); Thomas–Fermi from Z alone, not the rules, is 41% low.</Note></>
}
function bohr(c: Ctx) {
  return <><Plot c={c} x={{ lo: 0, hi: 6, label: 'r, of a₀ (0.529 Å)' }} y={{ lo: 0, hi: .6, label: 'P(r), the chance at r' }} lines={[{ name: '1s: 4r²e^(−2r)', f: r => 4 * r * r * Math.exp(-2 * r) }, { name: '2s', f: r => r * r * (2 - r) ** 2 * Math.exp(-r) / 8, k: 2 }, ...(c.states['XOR+XOR'] ? [{ name: 'XOR+XOR (research): spreads through the box', f: () => .05, of: 'XOR+XOR' }] : [])]} marks={[{ x: 1, name: 'a₀' }, { x: 1.5, name: '⟨r⟩' }]} />
    <Note>Hydrogen's size: the 1s electron is most likely at a₀ and on average at 1.5 a₀. Research: the − halo round a broken nucleus is made by hand-back, not captured, and spreads through the whole box - no size.</Note></>
}
function splitting(c: Ctx) {
  const zeeman = c.law === 'atoms.zeeman'
  return <><Plot c={c} x={{ lo: 0, hi: 1, label: zeeman ? 'B, the magnetic field' : 'E, the electric field' }} y={{ lo: -1.2, hi: 1.2, label: 'shift of the level' }} lines={zeeman ? [{ name: 'm = +1: +μ_B B', f: b => b }, { name: 'm = 0', f: () => 0 }, { name: 'm = −1: −μ_B B', f: b => -b }] : [{ name: 'n = 2: +3ea₀E', f: e => e }, { name: 'two states unshifted', f: () => 0 }, { name: 'n = 2: −3ea₀E', f: e => -e }]} />
    <Note>{zeeman ? 'A magnetic field splits a level by its m: each line becomes a triplet, ΔE = μ_B B m (Zeeman 1897). Not measured on any theory here.' : 'An electric field splits hydrogen\'s n = 2 linearly, ±3ea₀E, the mark of its degenerate s and p (Stark 1913). It needs levels: not posed (research).'}</Note></>
}
function fine(c: Ctx) {
  const Y = (v: number) => 140 - v
  return <><Sheet h={160}><T x={30} y={14}>Bohr</T><T x={120} y={14}>Dirac</T><T x={215} y={14}>+ Lamb (QED)</T>
    <line x1={20} x2={80} y1={Y(60)} y2={Y(60)} stroke={GHOST} strokeWidth={2} /><T x={20} y={Y(60) - 4}>n = 2</T>
    <line x1={110} x2={170} y1={Y(100)} y2={Y(100)} stroke={GHOST} strokeWidth={2} /><T x={110} y={Y(100) - 4}>2p₃/₂</T><line x1={110} x2={170} y1={Y(40)} y2={Y(40)} stroke={GHOST} strokeWidth={2} /><T x={110} y={Y(40) - 4}>2s₁/₂, 2p₁/₂</T>
    <line x1={205} x2={265} y1={Y(100)} y2={Y(100)} stroke={GHOST} strokeWidth={2} /><line x1={205} x2={265} y1={Y(48)} y2={Y(48)} stroke={GHOST} strokeWidth={2} /><T x={270} y={Y(48) + 3}>2s₁/₂</T><line x1={205} x2={265} y1={Y(36)} y2={Y(36)} stroke={GHOST} strokeWidth={2} /><T x={270} y={Y(36) + 6}>2p₁/₂</T>
    <T x={175} y={Y(72)}>10.97 GHz</T><T x={232} y={Y(20)} a="middle">1058 MHz (Lamb)</T>{[80, 170].map(x => <line key={x} x1={x} x2={x + 30} y1={Y(60)} y2={Y(x === 80 ? 70 : 70)} stroke="#fff" strokeOpacity={.12} />)}</Sheet>
    <Note>{c.law === 'quantum.lamb-shift' ? 'Dirac leaves 2s₁/₂ and 2p₁/₂ together; the vacuum\'s fluctuations lift 2s by 1057.8 MHz (Lamb & Retherford 1947). Not posed (research: a screened pull would put 2s below 2p, far beyond this).' : c.law === 'atoms.hyperfine' ? 'The electron\'s and proton\'s spins split hydrogen\'s ground state by 1420.4 MHz: the 21 cm line. No analogue here.' : 'Relativity and spin split hydrogen\'s n = 2 by α²: 2p₃/₂ sits 10.97 GHz above 2p₁/₂ (Sommerfeld, Dirac). No analogue here (research).'}</Note></>
}
function decay(c: Ctx) {
  const which = c.law, tau = which === 'particles.neutron-lifetime' ? 878.4 : which === 'atoms.lifetimes' ? 1.596 : 1, unit = which === 'particles.neutron-lifetime' ? 's' : which === 'atoms.lifetimes' ? 'ns' : 'τ'
  const stays = which === 'atoms.lifetimes' && c.states['XOR+XOR']
  return <><Plot c={c} x={{ lo: 0, hi: 5 * tau, label: `t (${unit})` }} y={{ lo: .005, hi: 1.2, log: true, label: 'what is left, N/N₀ (log)' }} lines={[{ name: `exponential: e^(−t/τ), τ = ${tau} ${unit}`, f: t => Math.exp(-t / tau) }, ...(stays ? [{ name: 'XOR+XOR (research): a raised nucleus stays raised', f: () => 1, of: 'XOR+XOR' }] : [])]} marks={[{ x: tau * Math.LN2, name: 'half-life' }]} />
    <Note>{which === 'particles.neutron-lifetime' ? 'A free neutron decays with a lifetime of 878.4 s; beam and bottle experiments disagree by ~9 s. On a log axis memoryless decay is a straight line.' : which === 'atoms.lifetimes' ? 'An excited atom decays on its own, H 2p → 1s in 1.6 ns: the straight line on a log axis is the memoryless law. Research: a raised nucleus stays raised, no spontaneous decay.' : 'Decay is memoryless: the same share goes each moment, a straight line on a log axis, half-lives from 10⁻²² s to 10²⁴ years. Research: modes fall onto one broken attractor within 10–20 ticks; the law itself not measured.'}</Note></>
}
function tunnel(c: Ctx) {
  const X0 = 120, X1 = 180, wave = range(0, W - 10, 300).map(x => { const y = x < X0 ? Math.sin(x / 7) * 18 : x < X1 ? 18 * Math.exp(-(x - X0) / 22) * Math.sin(X0 / 7) : 18 * Math.exp(-(X1 - X0) / 22) * Math.sin(x / 7); return [x + 5, 70 - y] })
  return <><Sheet h={120}><rect x={X0 + 5} y={20} width={X1 - X0} height={90} fill="rgba(255,255,255,.08)" stroke={GHOST} /><line x1={5} x2={W - 5} y1={70} y2={70} stroke="#fff" strokeOpacity={.12} />
    <path d={wave.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} fill="none" stroke="#fff" strokeWidth={1.6} /><T x={X0 + 35} y={16} a="middle">barrier above its energy</T><T x={20} y={114}>in</T><T x={W - 20} y={114} a="end">out: e^(−κa) as tall</T></Sheet>
    <Plot c={c} height={140} x={{ lo: 0, hi: 5, label: 'a, the barrier\'s width (of 1/κ)' }} y={{ lo: 1e-5, hi: 1, log: true, label: 'T, what gets through' }} lines={[{ name: 'T ≈ e^(−2κa)', f: a => Math.exp(-2 * a) }]} />
    <Note>A packet meets a wall higher than its energy and some of it still comes out the far side, falling off as e^(−2κa): a straight line on a log axis. It drives α decay (Gamow 1928) and the tunnelling microscope. Not measured on any theory here.</Note></>
}
function geigerNuttall(c: Ctx) {
  const d: [string, number, number, number][] = [['²¹²Po', 82, 8.95, 3e-7], ['²¹⁴Po', 82, 7.83, 1.64e-4], ['²¹⁸Po', 82, 6.11, 186], ['²¹⁰Po', 82, 5.41, 1.2e7], ['²²²Rn', 84, 5.59, 3.3e5], ['²²⁶Ra', 86, 4.87, 5.05e10], ['²³⁴U', 90, 4.86, 7.7e12], ['²³⁸U', 90, 4.27, 1.41e17], ['²³²Th', 88, 4.08, 4.4e17]]
  const pts = d.map(([, z, q, t]) => [z / Math.sqrt(q), Math.log10(t)] as [number, number]), mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length, s = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0)
  return <><Plot c={c} x={{ lo: 26, hi: 46, label: 'Z/√Q (daughter charge over √MeV)' }} y={{ lo: -8, hi: 20, label: 'log₁₀ half-life (s)' }} lines={[{ name: 'Geiger–Nuttall: a straight line', f: x => my + s * (x - mx) }]} dots={pts.map(([x, y]) => ({ x, y, name: 'α emitters' }))} />
    <Note>An α particle's half-life falls 24 decades as its energy doubles: log t½ is straight in Z/√Q, the signature of tunnelling through the Coulomb wall (Gamow 1928). No analogue posed here.</Note></>
}
function casimir(c: Ctx) {
  const r = c.states.G
  return <><Sheet h={80}><rect x={110} y={10} width={10} height={60} fill="#9aa0b4" /><rect x={160} y={10} width={10} height={60} fill="#9aa0b4" />{[0, 1, 2, 3, 4].map(i => <path key={i} d={`M30,${18 + i * 11} q10,-5 20,0 t20,0 t20,0 t20,0`} fill="none" stroke="#fff" strokeOpacity={.3} />)}{[0, 1, 2].map(i => <path key={`in${i}`} d={`M120,${25 + i * 15} q10,-6 20,0 t20,0`} fill="none" stroke="#fff" strokeOpacity={.6} />)}
    <line x1={100} x2={112} y1={40} y2={40} stroke="#fff" strokeWidth={1.5} /><line x1={180} x2={168} y1={40} y2={40} stroke="#fff" strokeWidth={1.5} /><T x={140} y={78} a="middle">gap d: fewer modes fit inside, the outside pushes</T></Sheet>
    <Plot c={c} height={150} x={{ lo: 1, hi: 12, log: true, label: 'd, the gap (steps)' }} y={{ lo: 1e-4, hi: 2, log: true, label: 'pressure, of its value at d = 1' }} lines={[{ name: 'Casimir: −π²ħc/240d⁴', f: d => d ** -4 }, ...(r ? [{ name: 'G (research): constant from d 5 (Gauss for planes)', pts: [[5, 5 ** -4], [12, 5 ** -4]] as [number, number][], of: 'G' }] : [])]} bands={r ? [{ x0: 1, x1: 4.5, name: 'G: the sign alternates at d ≤ 4', hatch: true }] : []} />
    <Note>Two uncharged plates attract: the vacuum's modes that fit between them are fewer, so the outside pushes them together as 1/d⁴ (Lamoreaux 1997). Research on G: from d 5 on the attraction is constant (Gauss for planes), and at d ≤ 4 it alternates in sign (hatched) - not 1/d⁴.</Note></>
}
function planck(c: Ctx) {
  const cmb = c.law === 'gravity.cmb'
  if (cmb) { const T0 = 2.725, I = (nu: number) => nu ** 3 / (Math.exp(.048 * nu / T0) - 1); return <><Plot c={c} x={{ lo: 0, hi: 700, label: 'ν (GHz)' }} y={{ lo: 0, hi: 1.1, label: 'intensity, of its peak' }} lines={[{ name: 'a blackbody at 2.725 K', f: nu => I(nu) / I(160) }]} marks={[{ x: 160, name: 'peak 160 GHz' }]} />
    <Note>The sky's background is the most perfect blackbody measured: 2.72548 K, deviations under 50 ppm (COBE/FIRAS). Research: it fails with quantum.blackbody - G's power a mode is flat as written, ω^0.8 under own-ways.</Note></> }
  const x3 = (x: number) => x ** 3 / (Math.exp(x) - 1)
  return <><Plot c={c} x={{ lo: 0, hi: 12, label: 'hν/kT' }} y={{ lo: 0, hi: 2, label: c.law === 'quantum.zero-point' ? 'energy a mode, of kT' : 'power, of Planck\'s peak' }} lines={c.law === 'quantum.zero-point' ? [{ name: 'Planck + zero point: hν/(e^x − 1) + hν/2', f: x => x / (Math.exp(x) - 1) + x / 2 }, { name: 'Planck alone', f: x => x / (Math.exp(x) - 1) }, { name: 'classical: kT a mode', f: () => 1 }, ...(c.states.G ? [{ name: 'G (research): flat, no ω³ branch', f: () => 1, of: 'G' }] : [])]
    : [{ name: 'Planck: x³/(eˣ − 1)', f: x => x3(x) / 1.42 }, { name: 'Rayleigh–Jeans: x² (the ultraviolet catastrophe)', f: x => x * x / 1.42 }, ...(c.states.G ? [{ name: 'G (research): equal power a mode, as Rayleigh–Jeans', f: (x: number) => x * x / 1.42 + .02, of: 'G' }] : [])]} />
    <Note>{c.law === 'quantum.zero-point' ? 'A quantum mode keeps hν/2 even at zero temperature: the vacuum\'s energy grows with frequency, its fluctuation spectrum as ω³. Research: G has no ω³ zero-point branch.' : 'Thermal light peaks at hν ≈ 2.8 kT and falls off as e^(−hν/kT) (Planck 1900); classical equipartition, the same energy in every mode, gives Rayleigh–Jeans\' ever-rising x². Research: G\'s vacuum as written is equipartition.'}</Note></>
}
function bell(c: Ctx) {
  const r = c.states.G
  return <><Plot c={c} x={{ lo: 0, hi: 180, label: 'angle between the two settings (degrees)', ticks: [0, 45, 90, 135, 180] }} y={{ lo: -1.05, hi: 1.05, label: 'correlation E(θ)' }} lines={[{ name: 'quantum: −cos θ', f: t => -Math.cos(t * Math.PI / 180) }, { name: 'the best local model: straight', f: t => -1 + 2 * t / 180 }]} />
    <Sheet h={70}>{(() => { const X = (s: number) => 20 + s / 3 * 280; return <><line x1={X(0)} x2={X(3)} y1={30} y2={30} stroke={GHOST} />{[0, 1, 2, 3].map(s => <T key={s} x={X(s)} y={44} a="middle">{s}</T>)}
      <rect x={X(0)} y={22} width={X(2) - X(0)} height={16} fill="rgba(255,255,255,.07)" /><line x1={X(2)} x2={X(2)} y1={16} y2={44} stroke="#fff" strokeDasharray="2 2" /><T x={X(2)} y={12} a="middle">local: 2</T>
      <line x1={X(2 * Math.SQRT2)} x2={X(2 * Math.SQRT2)} y1={16} y2={44} stroke="#fff" /><T x={X(2 * Math.SQRT2)} y={12} a="middle">quantum: 2√2</T><path d={`M${X(2.42) - 4},30 l4,-4 l4,4 l-4,4 z`} fill="none" stroke="#fff" /><T x={X(2.42)} y={60} a="middle">observed 2.42 ± .20 (Hensen 2015)</T>
      {r && <path d={`M${X(2) - 4},30 l4,-4 l4,4 l-4,4 z`} fill={SC[r]} />}<T x={X(0)} y={66} col={r ? SC[r] : undefined}>{r ? 'G (research): ≤ 2 on a lattice' : ''}</T><T x={X(1.5)} y={60} a="middle">S, CHSH</T></> })()}</Sheet>
    <Note>Entangled pairs are correlated as −cos θ, more strongly than any local model allows: CHSH's S reaches 2√2 against a local bound of 2, violated loophole-free (2015). Research: on a lattice G cannot exceed 2; across joins (two mouths of a wormhole) still open.</Note></>
}
function uncertainty(c: Ctx) {
  return <><Plot c={c} x={{ lo: .05, hi: 2, label: 'σₓ (of a length)' }} y={{ lo: .05, hi: 2, label: 'σₚ (ħ over that length)' }} lines={[{ name: 'σₓσₚ = ħ/2: a Gaussian packet', f: x => .5 / x }]} bands={[{ x0: .05, x1: 2, y0: .05, y1: .25, name: 'forbidden: below the curve', hatch: true }]} />
    <Note>A state cannot be narrow in both place and momentum: σₓσₚ ≥ ħ/2, met only by a Gaussian. Everything below the curve is forbidden (hatched only roughly: the boundary is the curve). Not read on any theory here.</Note></>
}
function hom(c: Ctx) {
  return <><Plot c={c} x={{ lo: -4, hi: 4, label: 'delay between the photons (of their length)' }} y={{ lo: 0, hi: 1.1, label: 'coincidences, of far apart' }} lines={[{ name: 'two identical photons: dip to 0', f: t => 1 - Math.exp(-t * t) }, { name: 'classical waves: dip to ½', f: t => 1 - .5 * Math.exp(-t * t) }]} />
    <Note>Two identical photons meeting at a beam splitter leave together: their coincidences vanish when they overlap (Hong, Ou, Mandel 1987). Classical light dips at most to half. No analogue here.</Note></>
}
function occupancy(c: Ctx) {
  if (c.law === 'quantum.bose-condensation') return <><Plot c={c} x={{ lo: 0, hi: 1.5, label: 'T, of the critical temperature' }} y={{ lo: 0, hi: 1.05, label: 'share in the lowest state' }} lines={[{ name: '1 − (T/T_c)^(3/2)', f: t => t < 1 ? 1 - t ** 1.5 : 0 }]} marks={[{ x: 1, name: 'T_c' }]} />
    <Note>Below a critical temperature bosons crowd into one state: the condensate grows as 1 − (T/T_c)^(3/2) (Anderson et al. 1995). No analogue here.</Note></>
  return <><Plot c={c} x={{ lo: -5, hi: 5, label: '(E − μ)/kT' }} y={{ lo: 0, hi: 1.5, label: 'occupancy' }} lines={[{ name: 'Fermi–Dirac: 1/(eˣ + 1)', f: x => 1 / (Math.exp(x) + 1) }, { name: 'Bose–Einstein: 1/(eˣ − 1)', f: x => x > 0 ? 1 / (Math.exp(x) - 1) : NaN }, { name: 'Boltzmann: e^(−x)', f: x => Math.exp(-x) }, ...(c.states.G ? [{ name: 'G (research): flat, no energy order', f: () => .5, of: 'G' }] : [])]} />
    <Note>Fermions fill states one each up to μ and a kT-wide edge: 1/(e^((E−μ)/kT) + 1) (DeMarco & Jin 1999). Research: G's occupancy is flat, with no energy ordering.</Note></>
}
function zeno(c: Ctx) {
  return <><Plot c={c} x={{ lo: 1, hi: 64, log: true, label: 'N, looks during one transition time' }} y={{ lo: 0, hi: 1.05, label: 'chance it never left' }} lines={[{ name: 'cos^(2N)(π/2N)', f: N => Math.cos(Math.PI / 2 / N) ** (2 * N) }]} />
    <Note>Looked at often enough, a system never makes its transition: the survival after N looks rises to 1 (Misra & Sudarshan 1977; Itano et al. 1990). No analogue here.</Note></>
}
function compton(c: Ctx) {
  return <><Plot c={c} x={{ lo: 0, hi: 180, label: 'scattering angle θ (degrees)', ticks: [0, 45, 90, 135, 180] }} y={{ lo: 0, hi: 5.2, label: 'Δλ (pm)' }} lines={[{ name: 'Δλ = (h/mc)(1 − cos θ), 2.43 pm', f: t => 2.426 * (1 - Math.cos(t * Math.PI / 180)) }]} />
    <Note>X-rays scattered off electrons come out longer by (h/mc)(1 − cos θ), as one particle hitting another (Compton 1923). No analogue here.</Note></>
}
function bindingCurve(c: Ctx) {
  const BA = (A: number) => { const Z = A / (2 + .0155 * A ** (2 / 3)); return (15.75 * A - 17.8 * A ** (2 / 3) - .711 * Z * (Z - 1) / A ** (1 / 3) - 23.7 * (A - 2 * Z) ** 2 / A) / A }
  return <><Plot c={c} x={{ lo: 1, hi: 250, label: 'A, nucleons' }} y={{ lo: 0, hi: 10, label: 'binding per nucleon (MeV)' }} lines={[{ name: 'Weizsäcker\'s formula', f: A => A < 8 ? NaN : BA(A) }]} dots={[[2, 1.11], [4, 7.07], [12, 7.68], [16, 7.98], [56, 8.79], [238, 7.57]].map(([x, y]) => ({ x, y, name: 'nuclei (AME2020)' }))} marks={[{ x: 56, name: 'Fe' }]} />
    <Note>{c.law === 'nuclear.fission' ? 'Heavy nuclei sit below the peak: splitting one into two near the middle frees ~1 MeV a nucleon, ~200 MeV a fission (Meitner & Frisch 1939). Not posed here.' : c.law === 'nuclear.fusion' ? 'Light nuclei sit on the steep left: joining them climbs the curve and frees energy - helium from hydrogen powers the Sun. No rule moves or joins a closed space (research).' : 'Binding per nucleon rises steeply, peaks near ⁵⁶Fe at 8.8 MeV and falls slowly. No binding between closed spaces (research): not posed.'}</Note></>
}
function valley(c: Ctx) {
  return <><Plot c={c} x={{ lo: 0, hi: 95, label: 'Z, protons' }} y={{ lo: 0, hi: 150, label: 'N, neutrons' }} lines={[{ name: 'N = Z', f: z => z }, { name: 'the valley of stability', f: z => { let A = 2 * z; for (let k = 0; k < 20; k++) A = z * (2 + .0155 * A ** (2 / 3)); return A - z } }]} />
    <Note>Light stable nuclei have N ≈ Z; heavy ones need more neutrons to dilute the protons' repulsion, N/Z → 1.5. Not posed here.</Note></>
}
function magic(c: Ctx) {
  const nuc = [2, 8, 20, 28, 50, 82, 126], atom = [2, 10, 18, 36, 54, 86], Y = (v: number) => 150 - v
  return <><Sheet h={160}><T x={60} y={10} a="middle">nuclei</T><T x={200} y={10} a="middle" col={c.states['XOR+XOR'] ? SC[stateOf(c, 'XOR+XOR')] : undefined}>the twin gives (research)</T>
    {nuc.map(n => <g key={n}><line x1={30} x2={90} y1={Y(n)} y2={Y(n)} stroke={GHOST} strokeWidth={2} /><T x={94} y={Y(n) + 3}>{n}</T></g>)}
    {atom.map(n => <g key={n}><line x1={170} x2={230} y1={Y(n)} y2={Y(n)} stroke={c.states['XOR+XOR'] ? SC[stateOf(c, 'XOR+XOR')] : GHOST} strokeWidth={1.6} strokeDasharray="1.5 3" /><T x={234} y={Y(n) + 3}>{n}</T></g>)}</Sheet>
    <Note>Nuclei with 2, 8, 20, 28, 50, 82 or 126 protons or neutrons are extra stable: closed shells with the spin-orbit force (Goeppert Mayer, Jensen 1949). The twin 3-sphere gives the atomic closures (2, 10, 18, 36...), not the nuclear ones (research).</Note></>
}
function nuclearRange(c: Ctx) {
  return <><Plot c={c} x={{ lo: .5, hi: 10, log: true, label: 'r (fm)' }} y={{ lo: 1e-4, hi: 3, log: true, label: 'potential, of its value at 1 fm' }} lines={[{ name: 'Yukawa: e^(−r/1.4)/r', f: r => Math.exp(-(r - 1) / 1.4) / r }, { name: 'Coulomb: 1/r', f: r => 1 / r }, ...(c.states['XOR+XOR'] ? [{ name: 'XOR+XOR (research): ~1/R³', f: (r: number) => r ** -3, of: 'XOR+XOR' }] : [])]} />
    <Note>The strong force reaches only ~1.4 fm: a Yukawa potential that dies exponentially, against Coulomb's 1/r. Research: the closed space's pull falls as ~R⁻³ and is polarity-blind on the field; with real trades ~12× weaker.</Note></>
}
function bond(c: Ctx) {
  if (c.law === 'nuclear.deuteron') return <><Plot c={c} x={{ lo: 0, hi: 6, label: 'r (fm)' }} y={{ lo: -40, hi: 10, label: 'V (MeV)' }} lines={[{ name: 'a square well, 35 MeV deep, 2 fm', f: r => r < 2 ? -35 : 0, n: 600 }, { name: 'its one bound state: −2.22 MeV', f: () => -2.22 }, ...(c.states['XOR+XOR'] ? [{ name: 'XOR+XOR (research): nothing at 1%', f: () => 0, of: 'XOR+XOR' }] : [])]} />
    <Note>The deuteron is the only bound two-nucleon state, just barely, at 2.22 MeV. Research: two closed spaces feel nothing of each other at 1%.</Note></>
  const vdw = c.law === 'chemistry.van-der-waals', De = 4.75, a = 1.94, re = .741
  return <><Plot c={c} x={{ lo: .3, hi: 3, label: 'r (Å)' }} y={{ lo: -5.5, hi: 4, label: 'V (eV)' }} lines={vdw ? [{ name: 'Lennard-Jones: −C₆/r⁶ far, repulsion near', f: r => 4 * 1 * ((1 / r) ** 12 - (1 / r) ** 6) }, { name: 'London: −C₆/r⁶', f: r => -4 / r ** 6 }] : [{ name: 'H₂: Morse, r_e 0.741 Å, D_e 4.75 eV', f: r => De * ((1 - Math.exp(-a * (r - re))) ** 2 - 1) }, { name: 'D₀ = 4.48 eV', f: () => -4.48, k: 3 }, ...(c.states['XOR+XOR'] ? [{ name: 'XOR+XOR (research): nothing at 1%', f: () => 0, of: 'XOR+XOR' }] : [])]} />
    <Note>{vdw ? 'Neutral atoms attract as −C₆/r⁶ (London 1930), with a hard wall close in. Research: the nearest result is the short-range alternation between plates at gap ≤ 4.' : 'Two hydrogen atoms bond: a well 4.75 eV deep at 0.741 Å (Heitler & London 1927). Research: two held closed spaces feel nothing of each other at 1%.'}</Note></>
}
function msd(c: Ctx) {
  const r = c.states.G
  return <><Plot c={c} x={{ lo: 1, hi: 1000, log: true, label: 't (ticks)' }} y={{ lo: 1, hi: 1e6, log: true, label: '⟨x²⟩' }} lines={[{ name: 'diffusion: 2Dt (slope 1)', f: t => 2 * t }, { name: 'ballistic: v²t² (slope 2)', f: t => t * t }, ...(r ? [{ name: c.law === 'matter.diffusion' ? 'G (research): D ≈ 1' : 'G (research): heats up, no relaxation', f: c.law === 'matter.diffusion' ? ((t: number) => 2 * t) : ((t: number) => .8 * t * t), of: 'G' }] : [])]} />
    <Note>{c.law === 'matter.diffusion' ? 'What spreads by many small steps spreads as ⟨x²⟩ = 2Dt (Fick). Research: heading diffuses with D ≈ 1 on both levels.' : 'A body kicked about by a medium random-walks: ⟨x²⟩ = 2Dt, slope 1 on log axes (Einstein 1905, Perrin 1909). Research: on G a body heats without bound, reaching 0.8–1 c in 300 ticks - ballistic, slope 2.'}</Note></>
}
function maxwell(c: Ctx) {
  const f = (v: number, T: number) => 4 / Math.sqrt(Math.PI) * v * v / T ** 1.5 * Math.exp(-v * v / T)
  return <><Plot c={c} x={{ lo: 0, hi: 4, label: 'speed, of the most likely at T' }} y={{ lo: 0, hi: 1, label: 'share a speed' }} lines={[{ name: 'Maxwell–Boltzmann at T', f: v => f(v, 1) }, { name: 'at 2T', f: v => f(v, 2) }]} />
    <Note>{c.law === 'thermo.equipartition' ? 'Each quadratic degree of freedom holds ½kT, so at equilibrium speeds settle on Maxwell\'s distribution. Research: on G there is no relaxation, bodies heat without bound.' : 'A gas\'s speeds settle on v²e^(−mv²/2kT) (Maxwell 1860; Miller & Kusch 1955), broader and faster when hotter. Research: bodies run away on G, so it is not expected.'}</Note></>
}
function heatCapacity(c: Ctx) {
  const D = (t: number) => { if (t <= 0) return 0; let s = 0; const n = 200, X = 1 / t; for (let i = 1; i <= n; i++) { const x = X * (i - .5) / n; s += x ** 4 * Math.exp(x) / (Math.exp(x) - 1) ** 2 } return 3 * t ** 3 * s * X / n }
  return <><Plot c={c} x={{ lo: 0, hi: 1.5, label: 'T, of the Debye temperature' }} y={{ lo: 0, hi: 1.1, label: 'C, of 3R' }} lines={[{ name: 'Debye', f: D }, { name: 'Dulong–Petit: 3R', f: () => 1 }, { name: 'low T: ∝ T³', f: t => 77.9 * t ** 3 / 3 }]} />
    <Note>A solid's heat capacity rises as T³ when cold and levels at 3R when hot (Dulong & Petit 1819; Debye 1912): its vibrations are quantised. No analogue posed here.</Note></>
}
function arrhenius(c: Ctx) {
  return <><Plot c={c} x={{ lo: 2, hi: 4, label: '1000/T (1/K)' }} y={{ lo: -12, hi: 2, label: 'ln k' }} lines={[{ name: 'ln k = ln A − E_a/kT (E_a 0.5 eV)', f: x => 12 - 5.8 * x }]} />
    <Note>Reaction rates rise steeply with temperature, k = A e^(−E_a/kT): a straight line of ln k against 1/T whose slope is the activation energy (Arrhenius 1889). No analogue posed here.</Note></>
}
function moseley(c: Ctx) {
  return <><Plot c={c} x={{ lo: 10, hi: 50, label: 'Z' }} y={{ lo: 0, hi: 200, label: '√E(Kα) (√eV)' }} lines={[{ name: 'Moseley: √E = √(10.2 eV)(Z − 1)', f: z => Math.sqrt(10.2) * (z - 1) }]} dots={[[20, 3691.7], [26, 6403.8], [29, 8047.8], [42, 17479]].map(([z, e]) => ({ x: z, y: Math.sqrt(e), name: 'Ca, Fe, Cu, Mo' }))} />
    <Note>An element's Kα X-ray line goes as (Z − 1)²: a straight line of √ν against Z that put the periodic table in order of charge (Moseley 1913). The shape has no Z and no repulsion: not posed (research).</Note></>
}
function grotrian(c: Ctx) {
  const L = ['s', 'p', 'd', 'f'], Y = (n: number) => 20 + (1 - 1 / n ** 2) * 120, X = (l: number) => 50 + l * 70
  return <><Sheet h={170}>{L.map((l, i) => <T key={l} x={X(i)} y={165} a="middle">{l}</T>)}{[1, 2, 3, 4].flatMap(n => L.slice(0, n).map((_, l) => <line key={`${n}${l}`} x1={X(l) - 18} x2={X(l) + 18} y1={170 - Y(n)} y2={170 - Y(n)} stroke={GHOST} strokeWidth={2} />))}
    {[[2, 1, 1, 0], [3, 1, 2, 0], [3, 2, 2, 1], [4, 3, 3, 2], [3, 0, 2, 1]].map(([n1, l1, n2, l2], i) => <line key={i} x1={X(l1)} y1={170 - Y(n1)} x2={X(l2)} y2={170 - Y(n2)} stroke="#fff" strokeOpacity={.7} />)}
    <line x1={X(0) - 6} y1={170 - Y(2)} x2={X(0) - 6} y2={170 - Y(1)} stroke={GHOST} strokeOpacity={.6} strokeDasharray={SCHEMATIC} /><T x={X(0) - 10} y={170 - Y(1.5)} a="end">2s→1s: no</T></Sheet>
    <Note>Light carries one unit of angular momentum, so dipole jumps go only between neighbouring columns: Δl = ±1 (Laporte 1924); 2s cannot fall to 1s by one photon. Needs levels and lines: not posed (research).</Note></>
}
function oscillation(c: Ctx) {
  return <><Plot c={c} x={{ lo: 0, hi: 100, label: 'L/E (km/MeV)' }} y={{ lo: 0, hi: 1.05, label: 'ν̄ₑ survival' }} lines={[{ name: '1 − sin²2θ sin²(1.27Δm²L/E), KamLAND', f: x => 1 - .85 * Math.sin(1.267 * 7.4e-5 * x * 1000) ** 2 }]} />
    <Note>Neutrinos change flavour as they travel: the survival oscillates in L/E with Δm²₂₁ ≈ 7.4×10⁻⁵ eV² (KamLAND 2008). No analogue here.</Note></>
}
function running(c: Ctx) {
  return <><Plot c={c} x={{ lo: 1, hi: 1000, log: true, label: 'Q (GeV)' }} y={{ lo: 0, hi: .45, label: 'α_s(Q)' }} lines={[{ name: 'one loop, 5 flavours, 0.118 at M_Z', f: q => 1 / ((23 / (12 * Math.PI)) * Math.log(q * q / .088 ** 2)) }]} dots={[{ x: 91.19, y: .118, name: 'α_s(M_Z) = 0.1180 (PDG)' }]} />
    <Note>The strong coupling weakens at high energy (asymptotic freedom) and grows without limit at low energy, where quarks are confined. No analogue here.</Note></>
}
function resonance(c: Ctx) {
  return <><Plot c={c} x={{ lo: 86, hi: 96, label: '√s (GeV)' }} y={{ lo: 0, hi: 45, label: 'σ(e⁺e⁻ → hadrons) (nb)' }} lines={[{ name: 'the Z: M 91.19, Γ 2.495 GeV', f: s => 41.5 * (2.495 ** 2 / 4) / ((s - 91.19) ** 2 + 2.495 ** 2 / 4) }]} />
    <Note>The weak force's carrier shows as a resonance at 91.19 GeV; its width counts three light neutrinos, N_ν = 2.996 (LEP). No analogue here.</Note></>
}
function dial(c: Ctx, p: { lo: number, hi: number, log?: boolean, marks: [number, string][], value?: [number, number, string], band?: [number, number, string], research?: { of: string, at?: number, range?: [number, number], name: string }, label: string, note: string }) {
  const X = (v: number) => 20 + (p.log ? Math.log(v / p.lo) / Math.log(p.hi / p.lo) : (v - p.lo) / (p.hi - p.lo)) * 280, col = p.research ? SC[stateOf(c, p.research.of)] : '#fff'
  return <><Sheet h={90}><line x1={20} x2={300} y1={44} y2={44} stroke={GHOST} />{p.band && <rect x={X(p.band[0])} y={36} width={X(p.band[1]) - X(p.band[0])} height={16} fill="rgba(255,255,255,.08)"><title>{p.band[2]}</title></rect>}
    {p.marks.map(([v, n], i) => <g key={i}><line x1={X(v)} x2={X(v)} y1={34} y2={54} stroke="#fff" strokeOpacity={.6} strokeDasharray="2 2" /><T x={X(v)} y={28 - (i % 2) * 9} a="middle">{n}</T></g>)}
    {p.value && <g><line x1={X(p.value[0] - p.value[1])} x2={X(p.value[0] + p.value[1])} y1={44} y2={44} stroke="#fff" strokeWidth={2} /><path d={`M${X(p.value[0])},39 l5,5 l-5,5 l-5,-5 z`} fill="none" stroke="#fff" /><T x={X(p.value[0])} y={66} a="middle">{p.value[2]}</T></g>}
    {p.research && (p.research.range ? <rect x={X(p.research.range[0])} y={40} width={Math.max(2, X(p.research.range[1]) - X(p.research.range[0]))} height={8} fill={col} opacity={.6} /> : p.research.at !== undefined ? <path d={`M${X(p.research.at)},39 l5,5 l-5,5 l-5,-5 z`} fill={col} /> : null)}
    {p.research && <T x={20} y={84} col={col}>{p.research.name}</T>}<T x={300} y={84} a="end">{p.label}</T></Sheet>
    <Note>{p.note}</Note></>
}

// ---- relativity ----
function doppler(c: Ctx) {
  const ov = c.m?.overlay, cap = 1 / Math.SQRT2
  return <><Plot c={c} x={{ lo: 0, hi: .95, label: 'v (of c)' }} y={{ lo: 0, hi: 4.5, label: 'frequency, of the emitted' }} bands={[{ x0: cap, x1: .95, name: 'past 1/√2: the lattice\'s diagonal ways cap a ray\'s x-speed', hatch: true }]}
    lines={[{ name: 'ahead: √((1+v)/(1−v))', f: v => Math.sqrt((1 + v) / (1 - v)) }, { name: 'behind: √((1−v)/(1+v))', f: v => Math.sqrt((1 - v) / (1 + v)) }, { name: 'ahead, no slowed clock: 1/(1−v)', f: v => 1 / (1 - v), k: 3 }]}
    dots={ov?.kind === 'curve' ? [...ov.x.map((v: number, i: number) => ({ x: v, y: ov.y[i], name: 'measured: ahead', measured: true })), ...(ov.ys?.[0]?.y ?? []).map((y: number, i: number) => ({ x: ov.x[i], y, name: 'measured: behind', measured: true }))] : []} marks={[{ x: cap, name: '1/√2' }]} />
    <Note>A source coming near is seen bluer by √((1+v)/(1−v)), going away redder by its inverse: Doppler's 1/(1 ∓ v) times the moving clock's own slowing (Ives & Stilwell 1938). The dots are the rays crossing planes ahead and behind a moving body here. Past v = 1/√2 (hatched) the lattice's diagonal ways cap how fast a ray goes along x, so no reading there tests the law.</Note></>
}
function dilation(c: Ctx) {
  const ov = c.m?.overlay
  return <><Plot c={c} x={{ lo: 0, hi: 1, label: 'v (of c)' }} y={{ lo: 0, hi: 1.05, label: 'clock rate, of held' }} lines={[{ name: 'relativity: √(1 − v²) = 1/γ', f: v => Math.sqrt(1 - v * v) }, { name: 'a linear fall: 1 − v', f: v => 1 - v }]} dots={ov?.kind === 'curve' ? ov.x.map((v: number, i: number) => ({ x: v, y: ov.y[i], name: 'measured: what it sends', measured: true })) : []} />
    <Note>A moving clock runs slow by 1/γ = √(1 − v²): flat at first, falling steeply near c (muons, Hafele–Keating). Here a body's clock is its inside, traded against its motion through space. The straight line is what a sending that falls linearly in v would give.</Note></>
}
function quarter(c: Ctx) {
  const ov = c.m?.overlay, cx = 60, cy = 160, R = 140
  const pts: [number, number][] = ov?.kind === 'curve' ? ov.x.map((v: number, i: number) => [v, ov.y[i]]) : []
  return <><Sheet h={180}><line x1={cx} x2={cx + R + 10} y1={cy} y2={cy} stroke={GHOST} /><line x1={cx} x2={cx} y1={cy} y2={cy - R - 10} stroke={GHOST} />
    <path d={`M${cx + R},${cy} A${R},${R} 0 0 0 ${cx},${cy - R}`} fill="none" stroke={REF.sr} strokeWidth={2} />
    {pts.map(([v, s], i) => <g key={i}><line x1={cx} y1={cy} x2={cx + v * R} y2={cy - s * R} stroke="#fff" strokeOpacity={.15} /><circle cx={cx + v * R} cy={cy - s * R} r={3.4} fill="#fff" /></g>)}
    <T x={cx + R} y={cy + 14} a="middle">v = 1</T><T x={cx - 4} y={cy - R} a="end">inside 1</T><T x={cx + R / 2 + 30} y={cy + 14} a="middle">motion through space, v</T><T x={cx - 8} y={cy - R / 2} a="end">the clock</T><T x={200} y={24} col={REF.sr}>— inside² + v² = 1 (special relativity)</T><T x={200} y={36}>● measured (what it sends)</T></Sheet>
    <Note>Everything moves at c: what a body spends going through space it does not spend inside (the user's reading, memory clock-is-internal-update). So its inside rate and its speed lie on a quarter circle, inside² + v² = 1 - the 1/γ of its clock, and the γmc² of its energy.</Note></>
}
function aberration(c: Ctx) {
  const b = .6, cx = 85, cy = 85, R = 62, spokes = range(0, 2 * Math.PI, 25).slice(0, 24)
  const tilt = (t: number) => Math.atan2(Math.sin(t) * Math.sqrt(1 - b * b), Math.cos(t) + b)
  return <><Sheet h={170}>{[0, 1].map(k => <g key={k}>{spokes.map((t, i) => { const a = k ? tilt(t) : t; return <line key={i} x1={cx + k * 150} y1={cy} x2={cx + k * 150 + R * Math.cos(a)} y2={cy - R * Math.sin(a)} stroke="#fff" strokeOpacity={.55} /> })}<circle cx={cx + k * 150} cy={cy} r={5} fill="#ffb02a" />
    <T x={cx + k * 150} y={164} a="middle">{k ? 'going right at 0.6 c: crowded ahead' : 'held: light from every way alike'}</T></g>)}<line x1={cx + 150} x2={cx + 150 + 30} y1={cy + 70} y2={cy + 70} stroke="#fff" /></Sheet>
    <Plot c={c} height={140} x={{ lo: 0, hi: 180, label: 'angle from ahead, held (degrees)', ticks: [0, 45, 90, 135, 180] }} y={{ lo: 0, hi: 180, label: 'seen moving (degrees)', ticks: [0, 45, 90, 135, 180] }} lines={[{ name: 'v = 0', f: t => t }, { name: 'v = 0.6: cos θ′ = (cos θ + v)/(1 + v cos θ)', ref: 'sr', f: t => Math.acos((Math.cos(t * Math.PI / 180) + .6) / (1 + .6 * Math.cos(t * Math.PI / 180))) * 180 / Math.PI }]} />
    <Note>A moving observer sees the light round it tilted forward, crowding ahead (Bradley 1727; the headlight effect). Each spoke is one direction of arriving light. Not measured on any theory here.</Note></>
}
function momentum(c: Ctx) {
  return <><Plot c={c} x={{ lo: 0, hi: 1, label: 'v (of c)' }} y={{ lo: 0, hi: 5, label: 'p, of mc' }} lines={[{ name: 'relativity: γmv', f: v => v / Math.sqrt(1 - v * v) }, { name: 'Newton: mv', f: v => v }]} marks={c.states.G ? [{ x: .8, name: 'G: .8' }, { x: .57, name: 'G (A): .57' }] : []} />
    <Note>Pushed harder and harder, a body nears c but never reaches it: its momentum γmv grows without limit (Bertozzi 1964). Research: G has a terminal speed ≈ .8 under the vacuum's own push (.57 under reading A), dotted.</Note></>
}
function velocityAdd(c: Ctx) {
  return <><Plot c={c} x={{ lo: 0, hi: 1, label: 'u, a speed in the moving frame (of c)' }} y={{ lo: 0, hi: 1.6, label: 'seen from outside' }} lines={[{ name: 'relativity: (u + .5)/(1 + .5u)', f: u => (u + .5) / (1 + .5 * u) }, { name: 'Galileo: u + .5', f: u => u + .5 }]} marks={[{ y: 1, name: 'c' }]} />
    <Note>Speeds do not simply add: a frame at 0.5 c carrying something at u is seen at (u + v)/(1 + uv), never past c (Fizeau's moving water, 1851). Not posed: no medium moves here.</Note></>
}
function sourceIndependence(c: Ctx) {
  const X = (x: number) => 40 + x * 22, Y = (t: number) => 150 - t * 22
  return <><Sheet h={160}><line x1={X(0)} x2={X(0)} y1={Y(0)} y2={Y(6)} stroke="#ffb02a" strokeWidth={2} /><line x1={X(3)} x2={X(3 + 6 * .5)} y1={Y(0)} y2={Y(6)} stroke="#ffb02a" strokeWidth={2} />
    <line x1={X(0)} y1={Y(1)} x2={X(5)} y2={Y(6)} stroke="#fff" /><line x1={X(3.5)} y1={Y(1)} x2={X(8.5)} y2={Y(6)} stroke="#fff" /><line x1={X(3.5)} y1={Y(1)} x2={X(3.5 + 5 * 1.5)} y2={Y(6)} stroke={REF.newton} strokeWidth={1.4} />
    <T x={X(0)} y={156} a="middle">a held source</T><T x={X(3)} y={156} a="middle">a moving one</T><T x={X(9)} y={Y(5.2)} a="end">— light: one slope (c)</T><T x={X(11.5)} y={Y(3.6)} a="end" col={REF.newton}>Galileo: if the source's speed added</T></Sheet>
    <Note>Light's speed does not take on its source's: a moving and a held source send light along one slope (de Sitter's binaries; π⁰ photons at 0.99975 c). Research: /c steps every ray 1 a tick regardless of source, but a train's mean speed depends on its density.</Note></>
}

/** The view of each type: which law takes which is session/Views.ts. */
export const DRAW: Record<string, (c: Ctx) => React.ReactNode> = {
  metric, shapiro, potential, kepler, shells, tides, rar, expansion, 'wave-decay': waveDecay, wep,
  coulomb, signs, hierarchy, dispersion, speed: speedVsEnergy, snell, fringes, photoelectric,
  ladder, lines, 'franck-hertz': franckHertz, degeneracy, madelung, ionization, bohr, splitting, fine, decay, tunnel, 'geiger-nuttall': geigerNuttall, casimir, planck, bell, uncertainty, hom, occupancy, zeno, compton,
  binding: bindingCurve, valley, magic, 'nuclear-range': nuclearRange, bond, msd, maxwell, 'heat-capacity': heatCapacity, arrhenius, moseley, grotrian, oscillation, running, resonance,
  doppler, dilation, quarter, aberration, momentum, 'velocity-addition': velocityAdd, 'source-independence': sourceIndependence,
  'gp-b': c => c.law === 'gravity.frame-dragging' ? dial(c, { lo: 0, hi: 80, marks: [[39.2, 'GR 39.2'], [0, 'none']], value: [37.2, 7.2, 'Gravity Probe B: 37.2 ± 7.2'], label: 'mas/yr', note: 'A spinning Earth drags space round with it: Gravity Probe B\'s gyroscopes turned 37.2 ± 7.2 mas/yr against GR\'s 39.2 (Everitt et al. 2011). A rotating source can\'t yet be held on G (research).' })
    : dial(c, { lo: 6540, hi: 6670, marks: [[6606.1, 'GR 6606.1']], value: [6601.8, 18.3, 'Gravity Probe B: 6601.8 ± 18.3'], label: 'mas/yr', note: 'A gyroscope carried round the Earth turns by the curvature it passes through: 6601.8 ± 18.3 mas/yr against GR\'s 6606.1. There is no orbit on G to pose it (research).' }),
  alpha: c => dial(c, { lo: .1, hi: 2000, log: true, marks: [[137.036, 'α⁻¹ = 137.036']], research: { of: 'XOR', range: [.3, 3], name: 'XOR (research): every ratio the rules make is O(1)' }, label: 'α⁻¹ (log)', note: 'The fine-structure constant, the strength of electromagnetism, is 1/137.036 (CODATA). Every ratio the rules make is of order 1 a tick, so nothing yet sets a 137 (research).' }),
  'mass-ratio': c => dial(c, { lo: 1, hi: 1e4, log: true, marks: [[1836.15, 'm_p/m_e = 1836.15']], label: 'ratio (log)', note: 'A proton weighs 1836.15 electrons (CODATA). There is no electron body here (the electron is the cloud), so not posed (research).' }),
  'antimatter-gravity': c => dial(c, { lo: -1.5, hi: 2, marks: [[1, 'falls as matter: 1'], [-1, 'falls up: −1'], [0, '0']], value: [.75, .21, 'ALPHA-g: 0.75 ± 0.21'], label: 'antihydrogen\'s fall, of g', note: 'Antimatter falls down: ALPHA-g measured antihydrogen at 0.75 ± 0.13 ± 0.16 g (2023), ruling out falling up. Research: the intact closed space\'s pull is polarity-blind on XOR; ordinary bodies not tested.' }),
  'strong-equivalence': c => dial(c, { lo: 1e-7, hi: 10, log: true, marks: [[1e-4, 'lunar ranging η_N ~10⁻⁴'], [2.6e-6, 'triple pulsar 2.6×10⁻⁶']], band: [1e-7, 2.6e-6, 'allowed'], research: { of: 'G', range: [.7, 1.4], name: 'G (research): the fall ratio is 1.7–2.4 by size' }, label: 'violation (log)', note: 'Bodies held together by their own gravity fall like everything else (no Nordtvedt effect): bounded at 2.6×10⁻⁶ by a pulsar in a triple system. Research: on G the fall ratio depends on size, 1.7–2.4 at radius 1–2.5: a violation of order 1.' }),
  'a0-cosmic': c => dial(c, { lo: .01, hi: 1, log: true, marks: [[1 / (2 * Math.PI), 'cH₀/2π'], [1.2e-10 / (2.998e8 * 2.18e-18), 'a₀ observed']], label: 'a₀, of cH₀ (log)', note: 'Milgrom\'s a₀ ≈ 1.2×10⁻¹⁰ m/s² lies close to cH₀/2π, a cosmic coincidence any theory of it must explain. The continuous chain\'s .151 cH₀ rested on the hand-coded hold and is withdrawn (research).' }),
}
/** A law's view, framed: its own diagram or graph, then a line of what it is. */
export function LawView({ type, c }: { type: string, c: Ctx }) {
  const draw = DRAW[type]; if (!draw) return null
  const verdicts = Object.entries(c.states)
  return <div className="law-graphs">{verdicts.length > 0 && <p className="law-states">{verdicts.map(([t, s]) => <span key={t} style={{ color: SC[s] ?? '#9aa0b4' }}>{t}: {WORD[s] ?? s}</span>)}</p>}{draw(c)}</div>
}
