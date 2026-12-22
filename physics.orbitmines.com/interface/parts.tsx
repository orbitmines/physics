// The small things everything else is made of.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { COLOURS } from './View.ts'
import type { Picture } from '../physics/Reading.ts'

export const ICONS: Record<string, string> = {
  play: 'M7 5l12 7-12 7z', stop: 'M7 5h4v14H7zM14 5h4v14h-4z', tick: 'M6 5l9 7-9 7zM16 5h3v14h-3z', rule: 'M5 12h8M13 8l5 4-5 4M5 6v12', start: 'M19 5l-10 7 10 7zM5 5h3v14H5z', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6', choose: 'M5 3l14 9-6 1.5L10 20z', body: 'M12 7a5 5 0 100 10 5 5 0 000-10M12 1v3M12 20v3M1 12h3M20 12h3', light: 'M4 12h13M12 6l6 6-6 6', join: 'M5 12h14M5 9a3 3 0 100 6 3 3 0 000-6M19 9a3 3 0 100 6 3 3 0 000-6', part: 'M5 9a3 3 0 100 6 3 3 0 000-6M19 9a3 3 0 100 6 3 3 0 000-6M10 7l4 10', out: 'M6 6l12 12M18 6L6 18', add: 'M12 5v14M5 12h14', fold: 'M4 6l8 6-8 6M20 6l-8 6 8 6', space: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12L4 7.5M12 12v9', look: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', code: 'M8 6l-6 6 6 6M16 6l6 6-6 6', measure: 'M4 20V4M4 20h16M7 16l4-6 3 3 5-8', history: 'M4 12a8 8 0 108-8 8 8 0 00-6 3L4 9M4 4v5h5M12 8v5l3 2', share: 'M12 15V3M7 7l5-4 5 4M5 13v7h14v-7', talk: 'M4 5h16v11H9l-5 4z', film: 'M3 5h18v14H3zM7 5v14M17 5v14M3 12h18', rules: 'M4 5h16v5H4zM4 14h16v5H4z', more: 'M5 12h.01M12 12h.01M19 12h.01', undo: 'M9 5L4 10l5 5M4 10h10a6 6 0 010 12h-3', redo: 'M15 5l5 5-5 5M20 10H10a6 6 0 000 12h3', flip: 'M4 9h13l-4-4M20 15H7l4 4', close: 'M6 6l12 12M18 6L6 18', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', search: 'M11 4a7 7 0 100 14 7 7 0 000-14M16 16l5 5', save: 'M12 3v12M7 11l5 5 5-5M5 20h14', start2: 'M12 3l2.5 6L21 11l-5 4 1.5 7L12 18l-5.5 4L8 15l-5-4 6.500-2z',
}
ICONS.made = ICONS.code
// A table: the datasets. Back: to where one was.
ICONS.data = 'M4 5h16v14H4zM4 10h16M4 15h16M10 5v14'
ICONS.plus ??= 'M12 5v14M5 12h14'
ICONS.project = 'M3 7h7l2 2h9v10H3zM3 7V5h7l2 2'
ICONS.back = 'M15 5l-7 7 7 7'
ICONS.swap = 'M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4'
export const Icon = ({ of, size = 18 }: { of: keyof typeof ICONS & string, size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill={['play', 'stop', 'tick', 'start'].includes(of) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={['play', 'stop', 'tick', 'start'].includes(of) ? 0 : of === 'more' ? 3 : 1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={ICONS[of]} /></svg>
export function Button({ icon, children, title, on, act, small, disabled, keys }: { icon?: string, children?: ReactNode, title: string, on?: boolean, act: () => void, small?: boolean, disabled?: boolean, keys?: string }) {
  return <button type="button" className={`button${on ? ' on' : ''}${small ? ' small' : ''}${children ? '' : ' only'}`} title={keys ? `${title} (${keys})` : title} aria-label={title} aria-pressed={on} disabled={disabled} onClick={act}>{icon && <Icon of={icon} size={small ? 15 : 18} />}{children}{keys && <kbd>{keys}</kbd>}</button>
}
/** Written while typing, given when it holds: a formula that doesn't yet read is kept here and says so. */
export function Text({ value, set, label, hint, check, lines, mono, options }: { value: string, set: (x: string) => void, label?: string, hint?: string, check?: (x: string) => void, lines?: number, mono?: boolean, options?: [string, string][] }) {
  const [x, setX] = useState(value), [bad, setBad] = useState(''), busy = useRef(false), t = useRef<ReturnType<typeof setTimeout>>(undefined); useEffect(() => { if (!busy.current) { setX(value); setBad('') } }, [value])
  const give = (v: string, now = false) => { setX(v); clearTimeout(t.current); let says = ''; if (v.trim() || !check) try { if (v.trim()) check?.(v) } catch (e) { says = (e as Error).message } setBad(says); if (!says) { if (now) set(v); else t.current = setTimeout(() => set(v), 350) } }
  const all = { value: x, placeholder: hint, spellCheck: false, 'aria-label': label ?? hint, 'aria-invalid': !!bad, className: mono === false ? '' : 'mono', onFocus: () => { busy.current = true }, onBlur: () => { busy.current = false; if (!bad && x !== value) give(x, true) } }
  return <label className="field">{label && <span>{label}</span>}{lines ? <textarea rows={lines} {...all} onChange={e => give(e.target.value)} /> : <input {...all} onChange={e => give(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { give(x, true); e.currentTarget.blur() } if (e.key === 'Escape') { setX(value); setBad(''); e.currentTarget.blur() } }} />}
    {options && <span className="chips">{options.map(([v, says]) => <button type="button" key={v} className={v === value ? 'chip on' : 'chip'} onClick={() => give(v, true)}>{says}</button>)}</span>}{bad && <em className="bad">{bad}</em>}</label>
}
export function Num({ value, set, label, min, max, step = 1 }: { value: number, set: (x: number) => void, label?: string, min?: number, max?: number, step?: number }) {
  const [x, setX] = useState(String(value)); useEffect(() => setX(String(value)), [value])
  const give = (t: string) => { setX(t); const n = Number(t); if (t.trim() && Number.isFinite(n) && n !== value) set(Math.max(min ?? -Infinity, Math.min(max ?? Infinity, n))) }
  return <label className="field num">{label && <span>{label}</span>}<input type="number" value={x} min={min} max={max} step={step} aria-label={label} onChange={e => setX(e.target.value)} onBlur={() => give(x)} onKeyDown={e => { if (e.key === 'Enter') give(x) }} /></label>
}
export const Slide = ({ value, set, label, min, max, step }: { value: number, set: (x: number) => void, label: string, min: number, max: number, step: number }) => <label className="field slide"><span>{label}</span><input type="range" value={value} min={min} max={max} step={step} onChange={e => set(Number(e.target.value))} /></label>
export const Check = ({ value, set, children }: { value: boolean, set: (x: boolean) => void, children: ReactNode }) => <label className="check"><input type="checkbox" checked={value} onChange={e => set(e.target.checked)} /><i />{children}</label>
export function One<T extends string>({ value, of, set, label }: { value: T, of: readonly (readonly [T, string, string?])[], set: (x: T) => void, label?: string }) { return <div className="field" role="radiogroup" aria-label={label}>{label && <span>{label}</span>}<span className="chips">{of.map(([v, says, title]) => <button type="button" role="radio" aria-checked={v === value} title={title} key={v} className={v === value ? 'chip on' : 'chip'} onClick={() => set(v)}>{says}</button>)}</span></div> }
export async function copy(text: string) { try { await navigator.clipboard.writeText(text) } catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); document.execCommand('copy'); t.remove() } }
export function save(name: string, what: BlobPart, type = 'application/octet-stream') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([what], { type })); a.download = name.replace(/[\\/:*?"<>|]+/g, ' '); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30_000) }

// ---- Drawings ----
export const tone = (k: Record<string, number | undefined>) => k.charge ? k.charge > 0 ? COLOURS.charge : COLOURS.against : k.polarity ? k.polarity > 0 ? COLOURS.plus : COLOURS.minus : '#ffe0a8'
/** One ray of a drawing, from where it stands to where it points. */
export function Ray({ x, y, way, kind, long = 26, back, faint, from = 0 }: { x: number, y: number, way: number, kind: Record<string, number | undefined>, long?: number, back?: boolean, faint?: boolean, from?: number }) {
  const c = tone(kind), ux = Math.cos(way), uy = -Math.sin(way), X = x + ux * (from + long), Y = y + uy * (from + long), s = 5
  return <g opacity={faint ? .35 : 1} stroke={c} fill={c}>{back ? <path d={`M${x + ux * (from + 6)} ${y + uy * (from + 6)}l${ux * long * .55} ${uy * long * .55}q${ux * 8 - uy * 8} ${uy * 8 + ux * 8} ${-uy * 9} ${ux * 9}l${-ux * long * .4} ${-uy * long * .4}`} fill="none" strokeWidth={2.4} strokeLinecap="round" /> : <line x1={x + ux * (from + 5)} y1={y + uy * (from + 5)} x2={X} y2={Y} strokeWidth={2.4} strokeLinecap="round" />}
    {!back && <path d={`M${X + ux * 4} ${Y + uy * 4}L${X - ux * s - uy * s} ${Y - uy * s + ux * s}L${X - ux * s + uy * s} ${Y - uy * s - ux * s}z`} stroke="none" />}
    {!!kind.polarity && <text x={x + ux * (from + long * .5) - uy * 10} y={y + uy * (from + long * .5) + ux * 10 + 3.500 - 2 * Math.abs(uy)} fontSize={11} textAnchor="middle" stroke="none">{kind.polarity > 0 ? '+' : '−'}</text>}</g>
}
export const Dot = ({ x, y, density = 1, gone, source }: { x: number, y: number, density?: number, gone?: boolean, source?: boolean }) => <g>{source && <circle cx={x} cy={y} r={9} fill="none" stroke="#ffb45a" strokeWidth={1.4} />}<circle cx={x} cy={y} r={gone ? 2.4 : 4.4} fill={gone ? 'none' : COLOURS.point} stroke={gone ? COLOURS.fold : 'none'} strokeWidth={1.2} />{density > 1 && !gone && <text x={x} y={y + 17} fontSize={9.500} fill="#b9b9c8" textAnchor="middle">{density}</text>}</g>
export function Drawn({ of, scale = 40 }: { of: Picture, scale?: number }) {
  const at = new Map(of.points.map(p => [p.key, p])), xs = of.points.map(p => p.at[0]), ys = of.points.map(p => -p.at[1]), l = Math.min(...xs), t = Math.min(...ys), w = (Math.max(...xs) - l) * scale + 40, h = (Math.max(...ys) - t) * scale + 40, X = (k: string) => (at.get(k)!.at[0] - l) * scale + 20, Y = (k: string) => (-at.get(k)!.at[1] - t) * scale + 20
  return <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="drawn">{of.links.map(([a, b]) => <line key={a + b} x1={X(a)} y1={Y(a)} x2={X(b)} y2={Y(b)} stroke="#ffffff1c" strokeWidth={1.2} />)}{of.points.map(p => <Dot key={p.key} x={X(p.key)} y={Y(p.key)} density={p.density} gone={p.gone} source={p.source} />)}{of.rays.map((r, i) => <Ray key={i} x={X(r.at)} y={Y(r.at)} way={r.way} kind={r.kind} back={!!r.kind.bounced} faint={false} long={r.arriving ? 13 : 24} from={r.arriving ? -21 : 0} />)}</svg>
}
