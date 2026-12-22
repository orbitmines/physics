/*
 * HOW IT IS MADE, AS A FLOW. The right side of the editor says, always, how what is shown comes about: in stages, top to bottom
 * (where it comes from, how it is run, how it is painted), each a few tiles. A tile is one thing that makes it, with a small
 * picture of what it adds. Clicked, it is chosen: what it makes is outlined where it is shown, it is changed there by hand, and
 * the little there is to set of it opens in the tile itself, as words and numbers to drag. Right-clicked where it is shown, a dial
 * of what can be done with it.
 *
 * These are the parts; what a picture's flow holds is in Visual.tsx, what a world's in main.tsx.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ICONS, Icon } from './parts.tsx'

Object.assign(ICONS, {
  time: 'M12 3a9 9 0 100 18 9 9 0 000-18M12 7v5l3 2', rays: 'M4 12h11M12 8l4 4-4 4M4 6h6M4 18h6', links: 'M6 6h.01M18 6h.01M6 18h.01M18 18h.01M6 6l12 12M6 18L18 6M6 6h12M6 18h12', cut: 'M3 12h4M17 12h4M12 3v4M12 17v4M8 8h8v8H8z', shape: 'M4 18c3-10 13-10 16 0', data: 'M4 5h16v14H4zM4 10h16M4 15h16M10 5v14',
  hide: 'M3 3l18 18M10.6 6.1A10 10 0 0122 12s-1.4 2.5-4 4.5M6.4 6.5C3.6 8.4 2 12 2 12s4 7 10 7c1.7 0 3.2-.5 4.5-1.2M9.9 9.9a3 3 0 004.2 4.2',
  see: 'M12 3a9 9 0 100 18zM12 3a9 9 0 010 18', blend: 'M9 5a7 7 0 100 14 7 7 0 000-14M15 5a7 7 0 100 14 7 7 0 000-14',
  front: 'M8 4h12v12H8zM4 8v12h12', back: 'M4 4h12v12H4zM8 20h12V8', reset: 'M4 12a8 8 0 108-8M4 4v5h5', colour: 'M12 3s-6 7-6 11a6 6 0 0012 0c0-4-6-11-6-11z',
  words: 'M5 6h14M12 6v13M9 19h6', ring: 'M12 4a8 8 0 100 16 8 8 0 000-16', arrow: 'M4 12h15M14 7l5 5-5 5', box: 'M4 6h16v12H4z', ask: 'M4 5h16v11H9l-5 4z',
  move: 'M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3', drop: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  run: 'M5 4l14 8-14 8z', paint: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3', from: 'M12 3v12M7 10l5 5 5-5M5 20h14',
})

/** One stage of how it is made: a name, and its tiles. Stages are read from the top, each from what the one above gives. */
export function Stage({ name, icon, children, aside }: { name: string, icon: string, children: ReactNode, aside?: ReactNode }) {
  return <section className="flow-stage"><h4><Icon of={icon} size={14} /><span>{name}</span>{aside}</h4><div className="ftiles">{children}</div></section>
}
/** One thing that makes it. Chosen, the little there is to set of it opens here. */
export function Tile({ name, sub, icon, thumb, pic, on, act, side, children, faded, changed, drag, title, dial }: {
  name: ReactNode, sub?: ReactNode, icon?: string, thumb?: ImageBitmap, /** A small drawing of what it is, in place of its icon. */ pic?: ReactNode, on?: boolean, act?: () => void, side?: ReactNode, children?: ReactNode, faded?: boolean, changed?: boolean, title?: string,
  drag?: { id: string, onDrop: (from: string) => void },
  /** What can be done with it: a right click opens these round it. */ dial?: DialItem[]
}) {
  const [over, setOver] = useState(false), ref = useRef<HTMLDivElement>(null), [wheel, setWheel] = useState<{ x: number, y: number } | null>(null)
  useEffect(() => { if (on) ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [on])
  return <div ref={ref} className={`ftile${on ? ' on' : ''}${faded ? ' faded' : ''}${changed ? ' changed' : ''}${over ? ' over' : ''}`} title={title}
    draggable={!!drag} onDragStart={e => { if (drag) { e.dataTransfer.setData('text/x-layer', drag.id); e.dataTransfer.effectAllowed = 'move' } }}
    onDragOver={e => { if (drag && e.dataTransfer.types.includes('text/x-layer')) { e.preventDefault(); setOver(true) } }} onDragLeave={() => setOver(false)}
    onDrop={e => { setOver(false); const from = e.dataTransfer.getData('text/x-layer'); if (drag && from && from !== drag.id) { e.preventDefault(); drag.onDrop(from) } }}>
    <div className="tile-head" role="button" tabIndex={0} aria-pressed={on} onClick={act} onContextMenu={dial?.length ? e => { e.preventDefault(); setWheel({ x: e.clientX, y: e.clientY }) } : undefined} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act?.() } if (dial?.length && (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10'))) { e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); setWheel({ x: r.left + 40, y: r.top + r.height / 2 }) } }}>
      {thumb ? <Thumb of={thumb} /> : pic ? <span className="tile-pic">{pic}</span> : icon ? <span className="tile-icon"><Icon of={icon} size={18} /></span> : null}
      <span className="tile-name"><b>{name}</b>{sub && <small>{sub}</small>}</span>
      {side && <span className="tile-side" onClick={e => e.stopPropagation()}>{side}</span>}
    </div>
    {on && children && <div className="tile-body">{children}</div>}
    {wheel && dial && <Dial at={wheel} title={typeof name === 'string' ? name : 'This'} items={dial} close={() => setWheel(null)} />}
  </div>
}
/** A small picture of what a part adds, by itself. */
export function Thumb({ of }: { of: ImageBitmap }) {
  const c = useRef<HTMLCanvasElement>(null)
  useEffect(() => { const x = c.current; if (!x) return; x.width = of.width; x.height = of.height; const g = x.getContext('2d')!; g.clearRect(0, 0, x.width, x.height); g.drawImage(of, 0, 0) }, [of])
  return <canvas ref={c} className="thumb" aria-hidden />
}
/**
 * A number as a word in a sentence: dragged sideways it changes (shift: faster), and is given when let go; double clicked it is
 * written. Nothing to aim at but the number itself.
 */
export function Scrub({ value, set, live, min = -Infinity, max = Infinity, step = 1, fmt, label, title }: { value: number, set: (x: number) => void, live?: (x: number) => void, min?: number, max?: number, step?: number, fmt?: (x: number) => string, label?: string, title?: string }) {
  const [now, setNow] = useState<number | null>(null), [typing, setTyping] = useState(false), from = useRef<{ x: number, v: number } | null>(null)
  const show = fmt ?? ((x: number) => Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0) ? x.toExponential(2) : String(+x.toPrecision(4)))
  const clamp = (x: number) => Math.max(min, Math.min(max, x)), v = now ?? value
  if (typing) return <input className="scrub typing" autoFocus defaultValue={String(value)} onBlur={e => { setTyping(false); const n = Number(e.target.value); if (Number.isFinite(n)) set(clamp(n)) }} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); if (e.key === 'Escape') setTyping(false) }} />
  return <span className={`scrub${now !== null ? ' on' : ''}`} role="slider" aria-label={label} aria-valuenow={v} tabIndex={0} title={title ?? 'Drag sideways to change it · double click to write it'}
    onPointerDown={e => { e.preventDefault(); e.stopPropagation(); (e.target as Element).setPointerCapture(e.pointerId); from.current = { x: e.clientX, v: value } }}
    onPointerMove={e => { const f = from.current; if (!f) return; const d = Math.round((e.clientX - f.x) / 3), x = clamp(f.v + d * (step || Math.abs(f.v) * .01 || .01) * (e.shiftKey ? 10 : 1)); if (x !== now) { setNow(x); live?.(x) } }}
    onPointerUp={() => { const x = now; from.current = null; setNow(null); if (x !== null && x !== value) set(x) }}
    onDoubleClick={() => setTyping(true)}
    onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') set(clamp(value + step)); if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') set(clamp(value - step)) }}>{label && <small>{label}</small>}{show(v)}</span>
}
/** A see-through bar: how much of it is seen, dragged. */
export function Seen({ value, set, live }: { value: number, set: (x: number) => void, live?: (x: number) => void }) {
  const [now, setNow] = useState<number | null>(null), bar = useRef<HTMLSpanElement>(null), at = (e: React.PointerEvent) => { const r = bar.current!.getBoundingClientRect(); return Math.max(0, Math.min(1, Math.round((e.clientX - r.left) / r.width * 20) / 20)) }
  const v = now ?? value
  return <span ref={bar} className="seen-bar" role="slider" aria-label="How much of it is seen" aria-valuenow={Math.round(v * 100)} title={`${Math.round(v * 100)}% seen · drag`}
    onPointerDown={e => { e.stopPropagation(); (e.target as Element).setPointerCapture(e.pointerId); const x = at(e); setNow(x); live?.(x) }}
    onPointerMove={e => { if (now === null) return; const x = at(e); if (x !== now) { setNow(x); live?.(x) } }}
    onPointerUp={() => { const x = now; setNow(null); if (x !== null) set(x) }}><i style={{ width: `${v * 100}%` }} /></span>
}
export type DialItem = { icon: string, name: string, act: () => void, on?: boolean }
/** What can be done with what is under the pointer, around it: one move of the hand to any of them, named as it is pointed at. */
export function Dial({ at, title, items, close }: { at: { x: number, y: number }, title: string, items: DialItem[], close: () => void }) {
  const [hover, setHover] = useState(-1), R = 62
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [])
  return <div className="dial-cover" onPointerDown={e => { if (e.target === e.currentTarget) close() }} onContextMenu={e => { e.preventDefault(); close() }}>
    <div className="dial" style={{ left: at.x, top: at.y }}>
      <span className="dial-name">{hover >= 0 ? items[hover].name : title}</span>
      {items.map((it, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / items.length
        return <button type="button" key={it.name} className={`dial-item${it.on ? ' on' : ''}`} style={{ transform: `translate(${Math.cos(a) * R}px, ${Math.sin(a) * R}px)` }} aria-label={it.name}
          onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(-1)} onClick={() => { it.act(); close() }}><Icon of={it.icon} size={18} /></button> })}
    </div>
  </div>
}
