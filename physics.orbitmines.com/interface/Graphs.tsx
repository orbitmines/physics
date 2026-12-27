// A law's physics view (research/visualizations.md §1-2): the graph a physicist would draw of it, beside the world it was measured
// on. Physics' line is a soft white ghost; the theory's points are white dots with their bars; a point whose checks failed is a
// hollow dashed blue ring, never joined to the good ones. Hovering a point lights its mark in the world and the other way round
// (`lawHover`): the two panels are one picture.
import { useEffect, useState } from 'react'
import type { Link } from './Link.ts'
import type { Measured } from '../session/Measure.ts'
import type { Overlay } from '../session/Laws.ts'

/** Which point of a law's picture is under the pointer, in the graph or on the world: one for both. */
const listeners = new Set<(i: number | null) => void>(); let hovered: number | null = null
export const lawHover = { set(i: number | null) { if (i === hovered) return; hovered = i; for (const f of listeners) f(i) }, get: () => hovered }
export function useLawHover() { const [i, setI] = useState(hovered); useEffect(() => { listeners.add(setI); return () => { listeners.delete(setI) } }, []); return i }

type Kept = { m: Measured, when: number, law?: string, overlay?: Overlay, name?: string, state?: string, says?: string, theory?: string, others?: { theory: string, overlay: Overlay, state: string | null }[] }
/** Another theory's points: hollow, in its shape (G a circle, XOR a square, XOR+XOR a diamond), faint, for comparing. */
type Other = { theory: string, x: number[], y: number[] }
const SHAPE: Record<string, (x: number, y: number) => React.ReactNode> = { G: (x, y) => <circle cx={x} cy={y} r={3.4} />, XOR: (x, y) => <rect x={x - 3.2} y={y - 3.2} width={6.4} height={6.4} />, 'XOR+XOR': (x, y) => <path d={`M${x},${y - 4.4} L${x + 4.4},${y} L${x},${y + 4.4} L${x - 4.4},${y} Z`} /> }
const others = (os: Other[] | undefined, X: (v: number) => number, Y: (v: number) => number) => os?.map(o => <g key={o.theory} className="other" fill="none" stroke="#ffffff" strokeOpacity={.55} strokeWidth={1}><title>{o.theory}</title>{o.x.map((v, i) => Number.isFinite(o.y[i]) ? <g key={i}>{(SHAPE[o.theory] ?? SHAPE.G)(X(v), Y(o.y[i]))}</g> : null)}</g>)
/** The law's latest measurement put on the stage (Laws.tsx `show`), if any. */
export function lawKept(link: Link): Kept | undefined {
  return link.graph.children(`${link.id}/measured`).map(k => link.graph.at(`${link.id}/measured/${k}`).one?.value as unknown as Kept | undefined).filter(x => x?.law && x.overlay).sort((a, b) => b!.when - a!.when)[0]
}

const W = 320, H = 210, PAD = { l: 46, r: 12, t: 12, b: 30 }
const GHOST = 'rgba(255,255,255,.4)', LIVE = '#5fe39a', BAD = '#6d8cff'
const fmt = (x: number) => { const a = Math.abs(x); return a === 0 ? '0' : a >= 1000 || a < .01 ? x.toExponential(0) : +x.toPrecision(2) + '' }
/** A tick's label: on a linear axis as many decimals as its step needs (0.195, 0.2, 0.205 rather than 0.2 three times). */
const label = (v: number, ticks: number[], log: boolean) => { if (log || ticks.length < 2) return fmt(v); const step = Math.abs(ticks[1] - ticks[0]), d = Math.max(0, Math.min(6, Math.ceil(-Math.log10(step) - 1e-9))); return Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-4 && v !== 0) ? v.toExponential(1) : v.toFixed(d) }
const ticksLog = (lo: number, hi: number) => { const out: number[] = []; for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) for (const m of [1, 2, 5]) { const v = m * 10 ** e; if (v >= lo * .999 && v <= hi * 1.001) out.push(v) } return out }
const ticksLin = (lo: number, hi: number) => { const step = 10 ** Math.floor(Math.log10((hi - lo) / 4 || 1)), k = [1, 2, 5].find(m => (hi - lo) / (m * step) <= 6) ?? 10, s = k * step, out: number[] = []; for (let v = Math.ceil(lo / s) * s; v <= hi + 1e-9; v += s) out.push(+v.toPrecision(6)); return out }

/** The frame of one graph: axes with their ticks and labels, in a viewBox the panel scales. */
function Frame({ x, y, xl, yl, children, height = H }: { x: { at: (v: number) => number, ticks: number[], log?: boolean }, y: { at: (v: number) => number, ticks: number[], log?: boolean }, xl: string, yl: string, children: React.ReactNode, height?: number }) {
  return <svg className="law-graph" viewBox={`0 0 ${W} ${height}`} width="100%">
    <g className="axes">
      {x.ticks.map(v => <g key={`x${v}`}><line x1={x.at(v)} x2={x.at(v)} y1={height - PAD.b} y2={height - PAD.b + 4} /><text x={x.at(v)} y={height - PAD.b + 14} textAnchor="middle">{label(v, x.ticks, !!x.log)}</text></g>)}
      {y.ticks.map(v => <g key={`y${v}`}><line x1={PAD.l - 4} x2={PAD.l} y1={y.at(v)} y2={y.at(v)} /><line className="grid" x1={PAD.l} x2={W - PAD.r} y1={y.at(v)} y2={y.at(v)} /><text x={PAD.l - 6} y={y.at(v) + 3} textAnchor="end">{label(v, y.ticks, !!y.log)}</text></g>)}
      <line x1={PAD.l} x2={W - PAD.r} y1={height - PAD.b} y2={height - PAD.b} /><line x1={PAD.l} x2={PAD.l} y1={PAD.t} y2={height - PAD.b} />
      <text className="label" x={(PAD.l + W - PAD.r) / 2} y={height - 3} textAnchor="middle">{xl}</text>
      <text className="label" transform={`translate(11 ${(PAD.t + height - PAD.b) / 2}) rotate(-90)`} textAnchor="middle">{yl}</text>
    </g>
    {children}
  </svg>
}

/** A point: white with its bar, or (its checks failed) a hollow dashed blue ring with no bar; lit when it is the one hovered. */
function Point({ cx, cy, lo, hi, ok, on, i, title, small }: { cx: number, cy: number, lo?: number, hi?: number, ok: boolean, on: boolean, i: number, title: string, small?: boolean }) {
  return <g className={`pt${on ? ' on' : ''}`} onMouseEnter={() => lawHover.set(i)} onMouseLeave={() => lawHover.set(null)}>
    {ok && lo !== undefined && hi !== undefined && <line x1={cx} x2={cx} y1={lo} y2={hi} stroke="#fff" strokeWidth={1} opacity={.7} />}
    <circle cx={cx} cy={cy} r={on ? 5.5 : small ? 1.6 : 3.6} fill={ok ? '#fff' : 'none'} stroke={ok ? '#fff' : BAD} strokeDasharray={ok ? undefined : '2 2'} strokeWidth={ok ? 1 : 1.4} />
    <circle cx={cx} cy={cy} r={10} fill="transparent"><title>{title}</title></circle>
  </g>
}

/**
 * Log-log with the law's slope (type A): y against x on log axes, the law's line (dashed, through the points' mean of y·x^-k) and a
 * fitted slope tag; below it the compensated plot y·x^-k, flat where the law holds, the ghost a level line at its mean.
 */
export function LogLog({ x, y, err, ok, slope, xl, yl, unchecked, other, fitOn }: { x: number[], y: number[], err?: number[], ok?: boolean[], slope: number, xl: string, yl: string, unchecked?: boolean, other?: Other[], /** the points the law is judged on: the fit and the law's line through these only */ fitOn?: number[] }) {
  const on = useLawHover(), good = x.map((_, i) => (ok?.[i] ?? true) && y[i] > 0 && !unchecked)
  const lx = x.map(Math.log), ly = y.map(v => Math.log(Math.max(1e-30, v))), use = (fitOn ?? x.map((_, i) => i)).filter(i => good[i])
  const mx = use.reduce((a, i) => a + lx[i], 0) / Math.max(1, use.length), my = use.reduce((a, i) => a + ly[i], 0) / Math.max(1, use.length)
  const fit = use.length > 1 ? use.reduce((a, i) => a + (lx[i] - mx) * (ly[i] - my), 0) / use.reduce((a, i) => a + (lx[i] - mx) ** 2, 0) : NaN
  const comp = y.map((v, i) => v * x[i] ** -slope), cm = use.length ? use.reduce((a, i) => a + comp[i], 0) / use.length : comp[0]
  const x0 = Math.min(...x) / 1.25, x1 = Math.max(...x) * 1.25, ys = [...y.flatMap((v, i) => [v - (err?.[i] ?? 0), v + (err?.[i] ?? 0)]), ...(other ?? []).flatMap(o => o.y)].filter(v => v > 0), y0 = Math.min(...ys) / 1.6, y1 = Math.max(...ys) * 1.6
  const X = (v: number) => PAD.l + (Math.log(v) - Math.log(x0)) / (Math.log(x1) - Math.log(x0)) * (W - PAD.l - PAD.r), Y = (v: number) => PAD.t + (Math.log(y1) - Math.log(Math.max(v, y0 / 10))) / (Math.log(y1) - Math.log(y0)) * (H - PAD.t - PAD.b)
  // the law's line through the points' mean: y = c x^k with c = exp(my - k mx)
  const c = Math.exp(my - slope * mx), law = (v: number) => c * v ** slope
  const h2 = 120, cs = comp.flatMap((v, i) => good[i] ? [v - (err?.[i] ?? 0) * x[i] ** -slope, v + (err?.[i] ?? 0) * x[i] ** -slope] : []), c0 = Math.min(0, ...cs), c1 = Math.max(...cs, cm * 1.3) * 1.1
  const Yc = (v: number) => PAD.t + (c1 - v) / (c1 - c0 || 1) * (h2 - PAD.t - PAD.b)
  const say = (i: number) => `${xl} ${fmt(x[i])}: ${yl} ${y[i].toPrecision(3)}${err?.[i] ? ` ± ${err[i].toPrecision(2)}` : ''}${good[i] ? '' : ' (its checks failed: not read)'}`
  return <div className="law-graphs">
    <Frame x={{ at: X, ticks: ticksLog(x0, x1), log: true }} y={{ at: Y, ticks: ticksLog(y0, y1), log: true }} xl={`${xl} (log)`} yl={`${yl} (log)`}>
      <line x1={X(x0)} y1={Y(law(x0))} x2={X(x1)} y2={Y(law(x1))} stroke={GHOST} strokeWidth={2} strokeDasharray="5 4" filter="url(#ghost-halo)" />
      <defs><filter id="ghost-halo"><feGaussianBlur stdDeviation="1.2" /></filter></defs>
      {Number.isFinite(fit) && <line x1={X(x0)} y1={Y(Math.exp(my + fit * (Math.log(x0) - mx)))} x2={X(x1)} y2={Y(Math.exp(my + fit * (Math.log(x1) - mx)))} stroke={LIVE} strokeWidth={1} opacity={.8} />}
      {others(other, X, Y)}
      {x.map((v, i) => <Point key={i} i={i} cx={X(v)} cy={Y(y[i])} lo={err ? Y(y[i] - err[i]) : undefined} hi={err ? Y(y[i] + err[i]) : undefined} ok={good[i]} on={on === i} title={say(i)} />)}
      <text className="tag" x={W - PAD.r - 4} y={PAD.t + 10} textAnchor="end">{Number.isFinite(fit) ? `slope ${fit.toFixed(2)}` : 'no fit'} <tspan className="ghost">against {slope}</tspan></text>
    </Frame>
    <Frame height={h2} x={{ at: X, ticks: ticksLog(x0, x1), log: true }} y={{ at: Yc, ticks: ticksLin(c0, c1) }} xl={xl} yl={`${yl}·${xl}${slope < 0 ? `^${-slope}` : `^-${slope}`}`}>
      <line x1={PAD.l} x2={W - PAD.r} y1={Yc(cm)} y2={Yc(cm)} stroke={GHOST} strokeWidth={2} strokeDasharray="5 4" />
      {others(other?.map(o => ({ ...o, y: o.y.map((v, i) => v * o.x[i] ** -slope) })), X, Yc)}
      {x.map((v, i) => <Point key={i} i={i} cx={X(v)} cy={Math.max(PAD.t, Math.min(h2 - PAD.b, Yc(comp[i])))} lo={err ? Yc(comp[i] - err[i] * x[i] ** -slope) : undefined} hi={err ? Yc(comp[i] + err[i] * x[i] ** -slope) : undefined} ok={good[i]} on={on === i} title={say(i)} />)}
    </Frame>
  </div>
}

/** A time trace with a band (type C): a quantity against ticks, the law's value as a band, the theory's trace over it. */
export function TimeTrace({ t, y, expect, band, ghost, xl, yl, unchecked, other }: { t: number[], y: number[], expect?: number, band?: number, ghost?: number[], xl: string, yl: string, unchecked?: boolean, other?: Other[] }) {
  // scaled to the law's tolerance, not to the noise: with a value to keep, ±10% of it at least (a steady trace looks flat); the
  // trace and the other theories widen it only where they leave that
  const on = useLawHover(), all = [...y, ...(ghost ?? []), ...(other ?? []).flatMap(o => o.y), ...(expect !== undefined ? [expect * .9, expect * 1.1, expect - (band ?? 0), expect + (band ?? 0)] : [])].filter(Number.isFinite)
  let y0 = Math.min(...all), y1 = Math.max(...all); if (y1 - y0 < Math.abs(y1) * 1e-6 + 1e-12) { const d = Math.max(Math.abs(y1) * .1, 1e-9); y0 -= d; y1 += d } const pad = (y1 - y0) * .06; y0 -= pad; y1 += pad
  const X = (v: number) => PAD.l + (v - t[0]) / Math.max(1e-9, t.at(-1)! - t[0]) * (W - PAD.l - PAD.r), Y = (v: number) => PAD.t + (y1 - v) / (y1 - y0) * (H - PAD.t - PAD.b)
  const path = (vs: number[]) => vs.map((v, i) => `${i ? 'L' : 'M'}${X(t[i]).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')
  return <div className="law-graphs"><Frame x={{ at: X, ticks: ticksLin(t[0], t.at(-1)!) }} y={{ at: Y, ticks: ticksLin(y0, y1) }} xl={xl} yl={yl}>
    {expect !== undefined && <rect x={PAD.l} width={W - PAD.l - PAD.r} y={Y(expect + (band ?? 0))} height={Math.max(1.5, Y(expect - (band ?? 0)) - Y(expect + (band ?? 0)))} fill="rgba(255,255,255,.08)" />}
    {expect !== undefined && <line x1={PAD.l} x2={W - PAD.r} y1={Y(expect)} y2={Y(expect)} stroke={GHOST} strokeWidth={2} strokeDasharray="5 4" />}
    {ghost && <path d={path(ghost)} fill="none" stroke={GHOST} strokeWidth={2} strokeDasharray="5 4" />}
    {other?.map(o => <path key={o.theory} d={o.y.map((v, i) => `${i ? 'L' : 'M'}${X(o.x[i]).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')} fill="none" stroke="#ffffff" strokeOpacity={.4} strokeWidth={1} strokeDasharray={o.theory === 'XOR' ? '1 2' : '6 2'}><title>{o.theory}</title></path>)}
    <path d={path(y)} fill="none" stroke={unchecked ? BAD : LIVE} strokeWidth={1.6} strokeDasharray={unchecked ? '3 3' : undefined} />
    {y.map((v, i) => <Point key={i} i={i} cx={X(t[i])} cy={Y(v)} ok={!unchecked} on={on === i} small title={`${xl} ${t[i]}: ${yl} ${v.toPrecision(6)}`} />)}
  </Frame></div>
}

/** The physics view of the law on the stage, from what its measurement drew (its overlay): the graph type its quantity takes. */
export function LawGraph({ link }: { link: Link }) {
  const kept = lawKept(link); if (!kept?.overlay) return null
  const ov = kept.overlay, unchecked = (kept.m.checks ?? []).some(c => c.ok === false && ['plateau', 'twin', 'edges', 'matched'].includes(c.name))
  const os = (kind: string, f: (o: Overlay) => Other | null) => (kept.others ?? []).filter(o => o.overlay.kind === kind).map(o => { const r = f(o.overlay); return r ? { ...r, theory: o.theory } : null }).filter((x): x is Other => !!x)
  const rowsT = kept.m.rows.map(r => r.tick)
  const g = ov.kind === 'loglog' ? <LogLog x={ov.x} y={ov.y} err={ov.err} ok={ov.ok} slope={ov.slope} xl={ov.xlabel} yl={ov.ylabel} unchecked={unchecked} fitOn={ov.fit} other={os('loglog', o => o.kind === 'loglog' ? { theory: '', x: o.x, y: o.y } : null)} />
    : ov.kind === 'flux' ? <LogLog x={ov.r} y={ov.flux.map(Math.abs)} ok={ov.flux.map(f => f > 0)} slope={0} xl="R" yl="flux through the shell" unchecked={unchecked} other={os('flux', o => o.kind === 'flux' ? { theory: '', x: o.r, y: o.flux.map(Math.abs) } : null)} />
    : ov.kind === 'sum' ? <TimeTrace t={rowsT.slice(0, ov.series.length)} y={ov.series} expect={ov.expect} xl="tick" yl="Σ a way" unchecked={unchecked} other={os('sum', o => o.kind === 'sum' ? { theory: '', x: rowsT.slice(0, o.series.length), y: o.series } : null)} />
    : ov.kind === 'level' ? <TimeTrace t={rowsT.slice(-ov.series.length)} y={ov.series} expect={ov.expect} band={ov.spread} xl="tick" yl="lit share" unchecked={unchecked} other={os('level', o => o.kind === 'level' ? { theory: '', x: rowsT.slice(-o.series.length), y: o.series } : null)} />
    : ov.kind === 'track' ? <TimeTrace t={ov.t} y={ov.x} ghost={ov.ghost} xl="tick" yl="x" unchecked={unchecked} other={os('track', o => o.kind === 'track' ? { theory: '', x: o.t, y: o.x } : null)} />
    : null
  const WORD: Record<string, string> = { holds: 'holds', fails: 'fails', partial: 'in part', unchecked: 'unchecked', unknown: 'not known', 'not measurable': 'nothing to read it off' }
  return g ? <div className="law-graph-box">{kept.state && <p className={`law-verdict ${kept.state.replace(' ', '-')}`}><b>{kept.theory ? `${kept.theory}: ` : ''}{WORD[kept.state] ?? kept.state}</b> {kept.says}</p>}{g}</div> : null
}
