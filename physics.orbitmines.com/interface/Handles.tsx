/*
 * What is set by dragging it on the world itself, drawn over it: a body's momentum as an arrow out of it,
 * and the ends of space, pulled further or pushed in.
 */
import { useEffect, useRef, useState } from 'react'
import type { Value } from '../ray/Graph.ts'
import type { Link } from './Link.ts'
import type { View } from './View.ts'
import type { SourceSetup } from '../physics/World.ts'
import type { SpaceSetup } from '../physics/Space.ts'
import { selected } from '../physics/Space.ts'
import { respace } from '../session/Session.ts'
import { scaled, tidy } from '../session/Offers.ts'
import type { Measured } from '../session/Measure.ts'
import { lawHover, lawKept, useLawHover } from './Graphs.tsx'
import type { Overlay } from '../session/Laws.ts'

/** Redrawn every frame the camera or the canvas moves. */
function useFrame(view: View | null) {
  const [, set] = useState(0), last = useRef('')
  useEffect(() => { if (!view) return; let go = true; const f = () => { if (!go) return; const k = `${view.flat.join()}|${view.canvas.clientWidth}x${view.canvas.clientHeight}`; if (k !== last.current) { last.current = k; set(x => x + 1) } requestAnimationFrame(f) }; f(); return () => { go = false } }, [view])
}
/** Ticks the arrow is long for: it ends where the body would be after this many, going as the kernel moves it (Kernel `move`): p / root(m² + p²) steps a tick, never a whole step. */
const AHEAD = 10
const speed = (p: number[], m: number) => { const s = Math.max(1, Math.hypot(m, ...p)); return p.map(x => x / s) }
const momentum = (v: number[], m: number) => { const n = Math.hypot(...v), k = n > .98 ? .98 / n : 1, u = v.map(x => x * k), w = Math.hypot(...u); return u.map(x => Math.round(m * x / Math.sqrt(1 - w * w))) }

export function MomentumArrow({ link, view, k }: { link: Link, view: View, k: string }) {
  useFrame(view); const sp = link.space, s = link.graph.at(`${link.id}/sources/${k}`).one?.value as SourceSetup | undefined, [now, setNow] = useState<number[] | null>(null)
  if (!sp || !s?.moves || !link.may.edit) return null
  let on: Uint8Array; try { on = selected(sp, s.points) } catch { return null }
  const c = [0, 0, 0]; let n = 0; for (let m = 0; m < sp.P; m++) if (on[m]) { for (let i = 0; i < 3; i++) c[i] += sp.drawn[m * 3 + i]; n++ } if (!n) return null; for (let i = 0; i < 3; i++) c[i] /= n
  const D = link.there.D, mass = s.mass ?? 1, p = now ?? [0, 1, 2].map(i => s.momentum?.[i] ?? 0), v = speed(p, mass), end = c.map((x, i) => i < D ? x + v[i] * AHEAD * sp.step : x)
  const a = view.screen(c[0], c[1], c[2]), b = view.screen(end[0], end[1], end[2]); if (!a || !b) return null
  const box = () => view.canvas.getBoundingClientRect(), to = (e: React.PointerEvent) => { const r = box(), w = view.unscreen(e.clientX - r.left, e.clientY - r.top, c); if (!w) return null; return momentum([0, 1, 2].map(i => i < D ? (w[i] - c[i]) / (AHEAD * sp.step) : 0), mass).map(x => Math.max(-20000, Math.min(20000, x))) }
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), says = p.slice(0, D).map(x => Math.round(x)).join(', ')
  return <svg className="handles" aria-label={`momentum of ${s.name ?? 'the body'}`}>
    {len > 3 && <><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="arrow" /><path d="M0 0L-10 -5L-10 5z" className="arrow-head" transform={`translate(${b[0]} ${b[1]}) rotate(${ang * 180 / Math.PI})`} /></>}
    <circle cx={b[0]} cy={b[1]} r={9} className="grip" onPointerDown={e => { e.stopPropagation(); (e.target as Element).setPointerCapture(e.pointerId); setNow(p) }} onPointerMove={e => { if (!now) return; const q = to(e); if (q) setNow(q) }}
      onPointerUp={() => { if (now) { const q = now; setNow(null); link.done(`gave ${s.name ?? 'a body'} momentum ${q.slice(0, D).join(', ')}`, link.graph.set(`${link.id}/sources/${k}`, { ...s, momentum: q as [number, number, number] } as unknown as Value)) } }}><title>Drag: its momentum ({says}); where it would be in {AHEAD} ticks</title></circle>
    {now && <text x={b[0] + 12} y={b[1] - 10} className="handle-says">{says}</text>}
  </svg>
}

/** The far end of each axis of space: dragged out, space grows along it; in, it shrinks. */
export function SpaceEnds({ link, view }: { link: Link, view: View }) {
  useFrame(view); const sp = link.space, s = link.graph.at(`${link.id}/space`).one?.value as SpaceSetup | undefined, [now, setNow] = useState<{ axis: number, size: number } | null>(null)
  if (!sp || !s || !link.may.edit || s.geometry === 'graph' || s.drawn?.some(x => x)) return null
  const D = link.there.D, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
  for (let m = 0; m < sp.P; m++) for (let i = 0; i < 3; i++) { const v = sp.drawn[m * 3 + i]; if (v < lo[i]) lo[i] = v; if (v > hi[i]) hi[i] = v }
  const mid = lo.map((l, i) => (l + hi[i]) / 2), box = () => view.canvas.getBoundingClientRect()
  return <svg className="handles">{[0, 1, 2].slice(0, D).map(axis => {
    const size = now?.axis === axis ? now.size : s.size[axis], half = (hi[axis] - lo[axis]) / 2 * size / Math.max(1, s.size[axis]) + sp.step, end = mid.map((x, i) => i === axis ? x + half : x), a = view.screen(mid[0], mid[1], mid[2]), b = view.screen(end[0], end[1], end[2]); if (!a || !b) return null
    const along = [b[0] - a[0], b[1] - a[1]], per = Math.hypot(along[0], along[1]) / Math.max(1, half / sp.step)
    return <g key={axis}><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="axis-line" /><circle cx={b[0]} cy={b[1]} r={8} className="grip end"
      onPointerDown={e => { e.stopPropagation(); (e.target as Element).setPointerCapture(e.pointerId); setNow({ axis, size: s.size[axis] }) }}
      onPointerMove={e => { if (now?.axis !== axis) return; const r = box(), x = e.clientX - r.left - a[0], y = e.clientY - r.top - a[1], u = Math.hypot(along[0], along[1]) || 1, t = (x * along[0] + y * along[1]) / u / Math.max(1e-6, per); setNow({ axis, size: Math.max(3, Math.min(400, Math.round(t * 2 - 1))) }) }}
      onPointerUp={() => { if (now?.axis !== axis) return; const n = now.size; setNow(null); if (n !== s.size[axis]) link.done(`made space ${n} along ${'xyz'[axis]}`, ...respace(link.graph, link.id, { ...s, size: s.size.map((x, i) => i === axis ? n : x) as SpaceSetup['size'] })) }}><title>{`Drag: space along ${'xyz'[axis]} (${size})`}</title></circle>
      {now?.axis === axis && <text x={b[0] + 12} y={b[1] - 10} className="handle-says">{'xyz'[axis]}: {now.size}</text>}</g>
  })}</svg>
}

/**
 * A body given by a formula, sized by dragging the ring round it: its formula read from its middle, so many times as large
 * (Offers `scaled`). It is moved by dragging its own points (main.tsx, carryTo).
 */
export function BodySize({ link, view, k }: { link: Link, view: View, k: string }) {
  useFrame(view); const k_ = k, sp = link.space, s = link.graph.at(`${link.id}/sources/${k}`).one?.value as SourceSetup | undefined, [size, setSize] = useState<number | null>(null)
  if (!sp || !s || !link.may.edit) return null
  let on: Uint8Array; try { on = selected(sp, s.points) } catch { return null }
  const c = [0, 0, 0], ca = [0, 0, 0]; let n = 0; for (let m = 0; m < sp.P; m++) if (on[m]) { for (let i = 0; i < 3; i++) { c[i] += sp.drawn[m * 3 + i]; ca[i] += sp.at[m * 3 + i] } n++ } if (!n) return null; for (let i = 0; i < 3; i++) { c[i] /= n; ca[i] /= n }
  const a = view.screen(c[0], c[1], c[2]); if (!a) return null
  const D = link.there.D, box = () => view.canvas.getBoundingClientRect()
  // Its size: a ring through its farthest point, dragged out or in. Only a body given by a formula can be sized.
  let far = 0; for (let m = 0; m < sp.P; m++) if (on[m]) { const q = view.screen(sp.drawn[m * 3], sp.drawn[m * 3 + 1], sp.drawn[m * 3 + 2]); if (q) far = Math.max(far, Math.hypot(q[0] - a[0], q[1] - a[1])) }
  far = Math.max(far, 14)
  const ring = size ?? far, sizeIt = !!s.points.where
  return <svg className="handles" aria-label={`move ${s.name ?? 'the body'}`}>
    {sizeIt && <circle cx={a[0]} cy={a[1]} r={ring + 6} className="grip ring" onPointerDown={e => { e.stopPropagation(); (e.currentTarget as Element).setPointerCapture(e.pointerId); setSize(far) }}
      onPointerMove={e => { if (size === null) return; const r = box(); setSize(Math.max(4, Math.hypot(e.clientX - r.left - a[0], e.clientY - r.top - a[1]) - 6)) }}
      onPointerUp={() => { if (size === null) return; const k = size / far; setSize(null); if (Math.abs(k - 1) > .03) link.done(`made ${s.name ?? 'a body'} ${k > 1 ? 'larger' : 'smaller'}`, link.graph.set(`${link.id}/sources/${k_}`, { ...s, points: { ...s.points, where: tidy(scaled(s.points.where!, +k.toFixed(2), ca.map(v => Math.round(v * 100) / 100), D)) } } as unknown as Value)) }}><title>Drag the ring: {s.name ?? 'the body'} larger or smaller{size !== null ? ` (×${(size / far).toFixed(2)})` : ''}</title></circle>}
  </svg>
}

/**
 * The last measurement's shells, drawn where they were read: a thin white ring a shell, round the place they were read round, its glow
 * what crosses it outward (green) or inward (blue), as bright as the strongest of them. A 1/R² flux is rings of one glow. Where a check
 * of the measurement failed the rings are dashed: what they show is not to be read as a result.
 */
export function MeasuredShells({ link, view, open }: { link: Link, view: View, /** the measuring tile is open: else only a law's world shows its rings */ open: boolean }) {
  useFrame(view); const lit = useLawHover()
  const kept = link.graph.children(`${link.id}/measured`).map(k => link.graph.at(`${link.id}/measured/${k}`).one?.value as unknown as { m: Measured, when: number, law?: string, overlay?: Overlay } | undefined).filter(x => x?.m?.shells && x.m.centre).sort((a, b) => b!.when - a!.when)[0]
  if (!kept || !open && !kept.law) return null
  const { shells, centre: c, checks } = kept.m as Required<Measured>, o = view.screen(c[0], c[1], c[2]); if (!o) return null
  // only the shells whole inside the box: past half its smallest width a shell is cut by the ends (or meets itself round them)
  const sp = link.space; let half = Infinity; if (sp) for (let i = 0; i < sp.D; i++) { let lo = Infinity, hi = -Infinity; for (let n = 0; n < sp.P; n++) { const x = sp.drawn[n * 3 + i]; if (x < lo) lo = x; if (x > hi) hi = x } half = Math.min(half, (hi - lo) / 2) }
  const { yaw } = view.camera, R = [Math.cos(yaw), Math.sin(yaw), 0], flux = shells.map(s => s.out * s.points), most = Math.max(1e-12, ...flux.map(Math.abs)), unchecked = (checks ?? []).some(x => x.ok === false)
  const ring = (r: number) => { const e = view.screen(c[0] + R[0] * r, c[1] + R[1] * r, c[2] + R[2] * r); return e ? Math.hypot(e[0] - o[0], e[1] - o[1]) : 0 }
  // A law's picture: (a) what the law says, a ghost - every whole shell carrying what the first does (rings of one width), and the
  // rays spreading as 1/R² - and (b) what the theory does over it in the same language: each shell's ring as wide as what crossed it
  const ov = kept.overlay
  if (ov?.kind === 'flux') {
    const W = 12, rs = ov.r.map(ring), out = rs.at(-1)! * 1.08, inner = rs[0] * .55, k = ov.expect || 1e-12
    return <svg className="handles shells law-picture" aria-label="what the law says, and what the theory does">
      <defs><filter id="ghost-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" /></filter>
        <radialGradient id="spread" gradientUnits="userSpaceOnUse" cx={o[0]} cy={o[1]} r={out}>{[0, .25, .4, .55, .7, .85, 1].map(t => <stop key={t} offset={t} stopColor="#ffffff" stopOpacity={t * out < inner ? .55 : .55 * (inner / (t * out)) ** 2} />)}</radialGradient></defs>
      <g className="ghost">{Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 2 * Math.PI; return <line key={i} x1={o[0] + inner * Math.cos(a)} y1={o[1] + inner * Math.sin(a)} x2={o[0] + out * Math.cos(a)} y2={o[1] + out * Math.sin(a)} stroke="url(#spread)" strokeWidth={1.2} /> })}
        {rs.map((r, i) => <circle key={i} cx={o[0]} cy={o[1]} r={r} fill="none" stroke="#ffffff" strokeWidth={W} opacity={.16} filter="url(#ghost-blur)" />)}</g>
      <g className="live">{rs.map((r, i) => { const f = ov.flux[i] / k; return <g key={i} className={lit === null ? '' : lit === i ? 'lit' : 'dim'} onMouseEnter={() => lawHover.set(i)} onMouseLeave={() => lawHover.set(null)}><circle cx={o[0]} cy={o[1]} r={r} fill="none" stroke={f >= 0 ? '#5fe39a' : '#8fd3ff'} strokeWidth={Math.max(.5, W * Math.abs(f))} opacity={.7} />
        <circle cx={o[0]} cy={o[1]} r={r} fill="none" stroke={unchecked ? '#6d8cff' : '#ffffff'} strokeWidth={unchecked ? 1.4 : 1} opacity={.9} strokeDasharray={unchecked ? '3 5' : undefined}><title>{`${(+ov.r[i].toPrecision(3))} out: ${(+(f * 100).toFixed(0))}% of what the law has it carry`}</title></circle></g> })}</g>
    </svg>
  }
  return <svg className="handles shells" aria-label="the shells measured">
    <defs><filter id="shell-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" /></filter></defs>
    {shells.map((s, i) => { if (!(s.r > 0) || s.r > half) return null; const e = view.screen(c[0] + R[0] * s.r, c[1] + R[1] * s.r, c[2] + R[2] * s.r); if (!e) return null
      const r = Math.hypot(e[0] - o[0], e[1] - o[1]), f = flux[i] / most, colour = f >= 0 ? '#5fe39a' : '#8fd3ff'
      return <g key={i}><circle cx={o[0]} cy={o[1]} r={r} fill="none" stroke={colour} strokeWidth={5} opacity={.15 + .75 * Math.abs(f)} filter="url(#shell-glow)" />
        <circle cx={o[0]} cy={o[1]} r={r} fill="none" stroke={unchecked ? '#6d8cff' : '#ffffff'} strokeWidth={unchecked ? 1.4 : 1} opacity={.85} strokeDasharray={unchecked ? '3 5' : undefined}><title>{`${(+s.r.toPrecision(3))} from the middle: ${f >= 0 ? 'out' : 'in'} ${(+Math.abs(flux[i]).toPrecision(3))} through it, lit ${s.lit}`}</title></circle></g> })}
  </svg>
}

/**
 * A law's picture of something that should stay as it is (a sum kept, a level steady): (a) the law's ghost, a round ring - the
 * value it should keep, all the way round - and (b) the theory over it, the same ring drawn from what was measured, tick by tick
 * round the circle (a turn is the whole run). Kept exactly, the two are one ring; where it drifts, the live ring leaves the ghost.
 */
export function LawSteady({ link, view }: { link: Link, view: View }) {
  useFrame(view)
  const kept = link.graph.children(`${link.id}/measured`).map(k => link.graph.at(`${link.id}/measured/${k}`).one?.value as unknown as { m: Measured, when: number, law?: string, overlay?: Overlay } | undefined).filter(x => x?.law && x.overlay && (x.overlay.kind === 'sum' || x.overlay.kind === 'level')).sort((a, b) => b!.when - a!.when)[0]
  const sp = link.space; if (!kept || !sp) return null
  const ov = kept.overlay as Extract<Overlay, { kind: 'sum' | 'level' }>, xs = ov.series; if (!xs.length) return null
  // the middle of the world, and a ring a third of its smallest half-width
  let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let n = 0; n < sp.P; n++) for (let i = 0; i < 3; i++) { const x = sp.drawn[n * 3 + i]; if (x < lo[i]) lo[i] = x; if (x > hi[i]) hi[i] = x }
  const c = [0, 1, 2].map(i => (lo[i] + hi[i]) / 2), half = Math.min(...[0, 1].map(i => (hi[i] - lo[i]) / 2)), o = view.screen(c[0], c[1], c[2]), e = view.screen(c[0] + half * .6 * Math.cos(view.camera.yaw), c[1] + half * .6 * Math.sin(view.camera.yaw), c[2]); if (!o || !e) return null
  const R = Math.hypot(e[0] - o[0], e[1] - o[1]), k = Math.abs(ov.expect) || 1e-12, unchecked = (kept.m.checks ?? []).some(x => x.ok === false)
  // a part in a hundred of the value is a tenth of the radius: a drift you can see, a churn's noise that stays near the ghost
  const gain = ov.kind === 'sum' ? 10 : 10, pts = xs.map((x, i) => { const a = -Math.PI / 2 + i / xs.length * 2 * Math.PI, r = R * (1 + gain * (x - ov.expect) / k); return [o[0] + r * Math.cos(a), o[1] + r * Math.sin(a)] })
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + (xs.length > 2 ? ' Z' : '')
  return <svg className="handles shells law-picture" aria-label="what the law keeps, and what the theory kept">
    <defs><filter id="steady-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" /></filter></defs>
    <circle cx={o[0]} cy={o[1]} r={R} fill="none" stroke="#ffffff" strokeWidth={12} opacity={.14} filter="url(#steady-blur)" />
    <path d={d} fill="none" stroke="#5fe39a" strokeWidth={5} opacity={.6} filter="url(#steady-blur)" />
    <path d={d} fill="none" stroke={unchecked ? '#6d8cff' : '#ffffff'} strokeWidth={1.2} opacity={.9} strokeDasharray={unchecked ? '3 5' : undefined}><title>{`${ov.kind === 'sum' ? 'the sum' : 'how much is lit'}: ${xs[0]} to ${xs.at(-1)}, kept within ${(Math.max(...xs.map(x => Math.abs(x - ov.expect))) / k * 100).toPrecision(2)}% (round the ring, the run from its start)`}</title></path>
  </svg>
}

/**
 * Newton's pull at R, on the world: each dim test body's pull drawn as an arrow toward the source. Compensated as its graph is: the
 * ghost arrows are all one length (R²F the same at every R is the law), the live ones as long as R²F measured there over its mean,
 * so where the law holds the live arrows lie on the ghosts. Hovered with its point in the graph.
 */
export function LawPulls({ link, view }: { link: Link, view: View }) {
  useFrame(view); const lit = useLawHover()
  const kept = lawKept(link); if (!kept || kept.overlay?.kind !== 'loglog' || !kept.m.bodies?.length) return null
  const ov = kept.overlay, src = kept.m.bodies[0].at, o = view.screen(src[0], src[1], src[2]); if (!o) return null
  const L = 46, comp = ov.y.map((v, i) => v * ov.x[i] ** -ov.slope), mean = comp.reduce((a, b) => a + b, 0) / comp.length || 1
  return <svg className="handles law-picture" aria-label="the pull on each test body, against the law's">
    <defs><filter id="pull-blur"><feGaussianBlur stdDeviation="2" /></filter>
      <marker id="pull-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#5fe39a" /></marker></defs>
    <circle cx={o[0]} cy={o[1]} r={7} fill="#ffb02a" opacity={.8} />
    {kept.m.bodies.slice(1).map((b, i) => { const e = view.screen(b.at[0], b.at[1], b.at[2]); if (!e || i >= ov.x.length) return null
      const d = [o[0] - e[0], o[1] - e[1]], n = Math.hypot(d[0], d[1]) || 1, u = [d[0] / n, d[1] / n], f = comp[i] / mean, good = ov.ok?.[i] ?? true
      const cls = lit === null ? '' : lit === i ? 'lit' : 'dim'
      return <g key={i} className={cls} onMouseEnter={() => lawHover.set(i)} onMouseLeave={() => lawHover.set(null)}>
        <line x1={e[0]} y1={e[1]} x2={e[0] + u[0] * L} y2={e[1] + u[1] * L} stroke="#fff" strokeWidth={7} opacity={.16} filter="url(#pull-blur)" strokeLinecap="round" />
        <line x1={e[0]} y1={e[1]} x2={e[0] + u[0] * L * f} y2={e[1] + u[1] * L * f} stroke={good ? '#5fe39a' : '#6d8cff'} strokeWidth={2.2} strokeDasharray={good ? undefined : '3 3'} markerEnd={good ? 'url(#pull-head)' : undefined} />
        <circle cx={e[0]} cy={e[1]} r={4} fill="#fff"><title>{`R ${ov.x[i]}: pull ${ov.y[i].toPrecision(3)} a tick, R²F ${(f * 100).toFixed(0)}% of the mean`}</title></circle>
      </g> })}
  </svg>
}
