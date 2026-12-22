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
import { moved, scaled, tidy } from '../session/Offers.ts'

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
 * A body, moved by dragging its middle on the world. Where it is dropped is the nearest point of space; its formula is read
 * from there on (Offers `moved`), so it is the same shape, moved by whole steps. A body of named points is moved point by point.
 */
export function BodyMove({ link, view, k }: { link: Link, view: View, k: string }) {
  useFrame(view); const k_ = k, sp = link.space, s = link.graph.at(`${link.id}/sources/${k}`).one?.value as SourceSetup | undefined, [now, setNow] = useState<[number, number] | null>(null), [size, setSize] = useState<number | null>(null)
  if (!sp || !s || !link.may.edit) return null
  let on: Uint8Array; try { on = selected(sp, s.points) } catch { return null }
  const c = [0, 0, 0], ca = [0, 0, 0]; let n = 0; for (let m = 0; m < sp.P; m++) if (on[m]) { for (let i = 0; i < 3; i++) { c[i] += sp.drawn[m * 3 + i]; ca[i] += sp.at[m * 3 + i] } n++ } if (!n) return null; for (let i = 0; i < 3; i++) { c[i] /= n; ca[i] /= n }
  const a = view.screen(c[0], c[1], c[2]); if (!a) return null
  const D = link.there.D, box = () => view.canvas.getBoundingClientRect()
  const drop = (x: number, y: number) => {
    let best = -1, d = Infinity; for (let m = 0; m < sp.P; m++) { const q = view.screen(sp.drawn[m * 3], sp.drawn[m * 3 + 1], sp.drawn[m * 3 + 2]); if (!q) continue; const e = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (e < d) { d = e; best = m } }
    if (best < 0) return
    const by = [0, 1, 2].map(i => i < D ? Math.round((sp.at[best * 3 + i] - ca[i]) / sp.step) * sp.step : 0); if (by.every(v => !v)) return
    const at = s.points.at?.map(key => { const m = sp.index(key); if (m < 0) return key; let to = -1; for (let j = 0; j < sp.P; j++) if ([0, 1, 2].every(i => Math.abs(sp.at[j * 3 + i] - sp.at[m * 3 + i] - by[i]) < 1e-3)) { to = j; break } return to < 0 ? key : sp.key(to) })
    link.done(`moved ${s.name ?? 'a body'}`, link.graph.set(`${link.id}/sources/${k}`, { ...s, points: { ...s.points, ...(s.points.where ? { where: moved(s.points.where, by, D) } : {}), ...(at ? { at } : {}) } } as unknown as Value))
  }
  const p = now ?? a
  // Its size: a ring through its farthest point, dragged out or in. Only a body given by a formula can be sized.
  let far = 0; for (let m = 0; m < sp.P; m++) if (on[m]) { const q = view.screen(sp.drawn[m * 3], sp.drawn[m * 3 + 1], sp.drawn[m * 3 + 2]); if (q) far = Math.max(far, Math.hypot(q[0] - a[0], q[1] - a[1])) }
  far = Math.max(far, 14)
  const ring = size ?? far, sizeIt = !!s.points.where && !now
  return <svg className="handles" aria-label={`move ${s.name ?? 'the body'}`}>
    {sizeIt && <circle cx={a[0]} cy={a[1]} r={ring + 6} className="grip ring" onPointerDown={e => { e.stopPropagation(); (e.currentTarget as Element).setPointerCapture(e.pointerId); setSize(far) }}
      onPointerMove={e => { if (size === null) return; const r = box(); setSize(Math.max(4, Math.hypot(e.clientX - r.left - a[0], e.clientY - r.top - a[1]) - 6)) }}
      onPointerUp={() => { if (size === null) return; const k = size / far; setSize(null); if (Math.abs(k - 1) > .03) link.done(`made ${s.name ?? 'a body'} ${k > 1 ? 'larger' : 'smaller'}`, link.graph.set(`${link.id}/sources/${k_}`, { ...s, points: { ...s.points, where: tidy(scaled(s.points.where!, +k.toFixed(2), ca.map(v => Math.round(v * 100) / 100), D)) } } as unknown as Value)) }}><title>Drag the ring: {s.name ?? 'the body'} larger or smaller{size !== null ? ` (×${(size / far).toFixed(2)})` : ''}</title></circle>}
    {now && <line x1={a[0]} y1={a[1]} x2={p[0]} y2={p[1]} className="axis-line" />}
    <g transform={`translate(${p[0]} ${p[1]})`} className="grip move" onPointerDown={e => { e.stopPropagation(); (e.currentTarget as Element).setPointerCapture(e.pointerId); setNow(a) }}
      onPointerMove={e => { if (!now) return; const r = box(); setNow([e.clientX - r.left, e.clientY - r.top]) }} onPointerUp={() => { if (!now) return; const q = now; setNow(null); drop(q[0], q[1]) }}>
      <circle r={10} /><path d="M0 -6V6M-6 0H6M0 -6l-2 2M0 -6l2 2M0 6l-2 -2M0 6l2 -2M-6 0l2 -2M-6 0l2 2M6 0l-2 -2M6 0l-2 2" className="cross" /><title>Drag: move {s.name ?? 'the body'}</title>
    </g>
  </svg>
}
