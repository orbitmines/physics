/*
 * HOW A WORLD IS MADE, AS A FLOW (Flow.tsx), read from the top: the space it is and every body in it, each a tile of its own drawn
 * as the ways it sends along; how it begins and what was done by hand, on a line of time; the rules that run it (on the left) and
 * whether as rays or as their field; how it is seen, as layers with their eyes; what is measured of it. Each part opens in its own
 * tile and is changed there (WorldTiles.tsx); what is done to a point is done on the world itself, by a click or the dial.
 */
import { useEffect, useState } from 'react'
import type { Link } from './Link.ts'
import type { View } from './View.ts'
import { lookOf, readingsOf, rulesOf, sourcesOf } from '../session/Session.ts'
import { STRIP, onLine } from '../session/Strip.ts'
import { Numbers, Seen, type Pick } from './Panels.tsx'
import { Data } from './Data.tsx'
import { Stage, Tile } from './Flow.tsx'
import { Icon } from './parts.tsx'
import { Open as ReadAs, SAYS } from './Rules.tsx'
import { READINGS, type Readings } from '../physics/Kernel.ts'
import { BeginsTile, BodyTile, RunAs, SeenTiles, SpaceTile, TimeTile, addBody } from './WorldTiles.tsx'

export function WorldFlow({ link, pick, view, rules, body, setBody, data, setData, at, title, opened }: { /** Which tile is open, told the page (so the world shows handles for it). */ opened?: (k: string) => void,
  link: Link, pick: Pick | null, view: View | null, rules: { shown: boolean, show: () => void }, body: string, setBody: (k: string) => void, data: string | null, setData: (x: string | null) => void, at: number, title: string
}) {
  const { graph, id } = link, [open, setOpen] = useState<string>(''), FRESH: Record<string, string[]> = { space: ['space'], start: ['start', 'seed'], time: ['events'] }, tile = (k: string) => ({ on: open === k, changed: (FRESH[k] ?? []).some(f => link.fresh.has(f)), act: () => { link.seen(...FRESH[k] ?? []); setOpen(open === k ? '' : k) } })
  useEffect(() => { opened?.(open) }, [open])
  const sources = sourcesOf(graph, id), on = rulesOf(graph, id).filter(([, r]) => r.on !== false), look = lookOf(graph, id), line = !!link.setup && onLine(link.setup), may = link.may.edit
  // A body chosen elsewhere (on the world, by the dial) opens here.
  const bodyOpen = (k: string) => open === `body:${k}` || body === k
  return <div className="flow">
    <header className="flow-head"><b>{title || 'This world'}</b><small>tick {at.toLocaleString('en')} · {link.space ? `${link.space.P.toLocaleString('en')} points in ${link.space.D}D` : 'laying space'}</small></header>
    <Stage name="From" icon="from" aside={may && <span className="adds"><button type="button" title={pick?.chosen ? 'A body of what is chosen' : 'Another body'} onClick={() => { const k = addBody(link, pick); setOpen(`body:${k}`); setBody(k) }}><Icon of="body" size={14} /></button></span>}>
      <SpaceTile link={link} {...tile('space')} />
      {sources.map(([k, s]) => <BodyTile key={k} link={link} k={k} s={s} pick={pick} on={bodyOpen(k)} changed={link.fresh.has(`sources/${k}`)} act={() => { link.seen(`sources/${k}`); const o = bodyOpen(k); setOpen(o ? '' : `body:${k}`); setBody(o ? '' : k) }} />)}
      {!sources.length && <p className="hint">No bodies. Right click a point of the world, or the body above: a body there.</p>}
      <BeginsTile link={link} {...tile('start')} />
      <TimeTile link={link} pick={pick} at={at} {...tile('time')} />
    </Stage>
    <Stage name="Run by" icon="run">
      <Tile icon="rules" name={`${on.length} ${on.length === 1 ? 'rule' : 'rules'}`} sub={rules.shown ? 'on the left: click one to open it' : 'show them on the left'} act={rules.show} />
      <Tile icon="rule" name="What the rules leave open" sub={(() => { const r = readingsOf(graph, id), off = (Object.keys(SAYS) as (keyof Readings)[]).filter(k => r[k] !== READINGS[k][0]); return off.length ? off.map(k => `${SAYS[k][0]}: ${SAYS[k][1][r[k] as string] ?? r[k]}`).join(' · ') : 'each read as G is written' })()} {...tile('readings')}><ReadAs link={link} readings={readingsOf(graph, id)} /></Tile>
      <RunAs link={link} />
    </Stage>
    <Stage name="Seen as" icon="eye">
      {line && <div className="chipset" aria-label="drawn as">{([['strip', 'a strip, one lane'], ['space', 'points in space']] as const).map(([k, says]) => <button type="button" key={k} className={`chip${(k === 'strip') === !!look.strip ? ' on' : ''}`} disabled={!may} onClick={() => link.done(`drew it as ${says}`, graph.set(`${id}/look`, { ...look, strip: k === 'strip' ? look.strip ?? STRIP : undefined } as never))}>{says}</button>)}</div>}
      <SeenTiles link={link} view={view} sel={open} setSel={setOpen} Strip={line && look.strip && view ? <Seen link={link} view={view} /> : undefined} />
    </Stage>
    <Stage name="Measured" icon="measure">
      <Tile icon="measure" name="What is measured" sub="numbers of it as it runs, beside what you see" {...tile('measure')}><Numbers link={link} /></Tile>
      <Tile icon="data" name="Data" sub={data ? data : 'what was measured, and borrowed'} {...tile('data')}><Data link={link} open={data ?? undefined} opened={setData} /></Tile>
    </Stage>
  </div>
}
