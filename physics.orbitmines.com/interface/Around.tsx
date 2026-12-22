/*
 * What is around the world, the same on every page: the key of colours, the edge a column is widened by,
 * the sheet of keys and the box anything is found by.
 */
import { useEffect, useState } from 'react'
import { COLOURS } from './View.ts'
import { Button } from './parts.tsx'

/** What the colours stand for. */
export function Key({ look, rays, fields, beside, hidden, part, all, field = false, tint }: { /** The layers' own colours, where they were given one (Look `tint`). */ tint?: { points?: string, beside?: string }, part: string, all: () => void, look: string, rays: string, fields: string[], beside: boolean, hidden: boolean, field?: boolean }) {
  if (hidden) return null; const on: [string, string][] = []
  // The field is drawn as how it differs from the vacuum (View.ts): so is its key.
  if (field && ['lit', 'folds', 'density', 'space', 'flow'].includes(look)) on.push([look === 'folds' ? COLOURS.fold : COLOURS.point, `more ${look === 'lit' ? 'lit' : look === 'flow' ? 'flow' : look === 'folds' ? 'folds' : 'space'} than the vacuum`], [COLOURS.below, 'less than the vacuum'])
  const says: Record<string, [string, string][]> = { lit: [[COLOURS.point, 'how much is lit']], polarity: [[COLOURS.plus, '+'], [COLOURS.minus, '−']], charge: [[COLOURS.charge, 'charge +'], [COLOURS.against, 'charge −']], folds: [[COLOURS.fold, 'folds']], density: [[COLOURS.point, 'more points held']], space: [[COLOURS.point, 'space']], met: [[COLOURS.plus, 'space gone here']], made: [[COLOURS.minus, 'space made here']], flow: [] }; if (!on.length) on.push(...says[look] ?? [])
  if (rays !== 'no' && fields.includes('polarity') && look !== 'polarity') on.push([COLOURS.plus, 'ray +'], [COLOURS.minus, 'ray −']); if (rays !== 'no' && fields.includes('charge') && look !== 'charge') on.push([COLOURS.charge, 'ray, charge +'], [COLOURS.against, 'ray, charge −']); if (beside) on.push([COLOURS.beside, 'a formula, not the rules'])
  // A layer given its own colour is keyed in it.
  for (const x of on) { if (tint?.points && (x[0] === COLOURS.point || x[0] === COLOURS.fold)) x[0] = tint.points; if (tint?.beside && x[0] === COLOURS.beside) x[0] = tint.beside }
  return <p className="key">{on.map(([c, s]) => <span key={s}><i style={{ background: c }} />{s}</span>)}{part && <button type="button" className="chip" title="Show all of space" onClick={all}>only where {part} ×</button>}</p>
}
/** The edge of a column, dragged to make it wider or narrower; kept in this browser, a double click puts it back. */
for (const s of ['left', 'right'] as const) { try { const w = Number(localStorage.getItem(`wide.${s}`)); if (w) document.documentElement.style.setProperty(`--${s}-w`, `${w}px`) } catch { /* no storage */ } }
export function Edge({ side }: { side: 'left' | 'right' }) {
  const set = (w: number | null) => { const r = document.documentElement.style; if (w === null) { r.removeProperty(`--${side}-w`); try { localStorage.removeItem(`wide.${side}`) } catch { /* */ } return } w = Math.round(Math.max(260, Math.min(innerWidth * .45, w))); r.setProperty(`--${side}-w`, `${w}px`); try { localStorage.setItem(`wide.${side}`, String(w)) } catch { /* */ } }
  return <i className={`edge ${side}`} title="Drag to make it wider or narrower · double click: as it was" onDoubleClick={() => set(null)} onPointerDown={e => { e.preventDefault(); const box = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect(), x0 = e.clientX, w0 = box.width
    const move = (m: PointerEvent) => set(side === 'left' ? w0 + m.clientX - x0 : w0 - (m.clientX - x0)), up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); dispatchEvent(new Event('resize')) }
    addEventListener('pointermove', move); addEventListener('pointerup', up) }} />
}
/** Every key there is, on one sheet: `?` opens it. */
export function Keys({ close, tools }: { close: () => void, tools: readonly (readonly [string, string, string])[] }) {
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === '?') { e.preventDefault(); close() } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [])
  const groups: [string, [string, string][]][] = [
    ['Time', [['Space', 'play, stop'], ['.', 'one tick on'], [',', 'one tick back'], ['0', 'to the start'], ['/', 'one rule at a time']]],
    ['Looking', [['F', 'all in view'], ['H', 'only the world, and back'], ['drag', 'turn it'], ['right drag, shift', 'shift it'], ['scroll', 'come closer']]],
    ['Doing', tools.slice(0, 9).map(([, n], i) => [String(i + 1), n] as [string, string])],
    ['Anywhere', [['Ctrl K', 'find anything'], ['Ctrl Z', 'take back'], ['Ctrl Shift Z', 'do again'], ['Esc', 'back, close'], ['right click', 'what can be done with it'], ['?', 'these keys']]],
  ]
  return <div className="cover" onClick={e => { if (e.target === e.currentTarget) close() }}><div className="panel keys-sheet" role="dialog" aria-label="Keys"><header><h2>Keys</h2><i /><Button icon="close" small title="Close (Esc)" act={close} /></header>
    <div className="keys-groups">{groups.map(([g, ks]) => <section key={g}><h3>{g}</h3>{ks.map(([k, s]) => <p key={k}><kbd>{k}</kbd><span>{s}</span></p>)}</section>)}</div></div></div>
}
type Found = { name: string, about: string, act: () => void }
export function Palette({ of: here, close, more }: { of: Found[], close: () => void, /** What is found only by asking the server. */ more?: () => Promise<Found[]> }) {
  const [asked, setAsked] = useState<Found[]>([]), of = [...here, ...asked]; useEffect(() => { void more?.().then(setAsked, () => { }) }, [])
  const [q, setQ] = useState(''), [i, setI] = useState(0), words = q.toLowerCase().split(/\s+/).filter(Boolean), found = of.map(o => ({ o, s: words.every(w => o.name.toLowerCase().includes(w)) ? 2 : words.every(w => `${o.name} ${o.about}`.toLowerCase().includes(w)) ? 1 : 0 })).filter(x => x.s).sort((a, b) => b.s - a.s).slice(0, 40).map(x => x.o), go = (o?: { act: () => void }) => { close(); o?.act() }
  return <div className="cover" onClick={e => { if (e.target === e.currentTarget) close() }}><div className="panel palette"><input autoFocus placeholder="Find a tool, a panel, something to start from" aria-label="Find" value={q} onChange={e => { setQ(e.target.value); setI(0) }} onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); setI(Math.min(found.length - 1, i + 1)) } if (e.key === 'ArrowUp') { e.preventDefault(); setI(Math.max(0, i - 1)) } if (e.key === 'Enter') go(found[i]) }} /><div>{found.map((o, n) => <button type="button" key={o.name + n} className={n === i ? 'on' : ''} ref={e => { if (n === i) e?.scrollIntoView({ block: 'nearest' }) }} onPointerMove={() => setI(n)} onClick={() => go(o)}><b>{o.name}</b><small>{o.about}</small></button>)}{!found.length && <p className="note">Nothing by that name.</p>}</div></div></div>
}

/** Where the editor itself goes wrong, that is said, with a way on: the page is never left empty. */
