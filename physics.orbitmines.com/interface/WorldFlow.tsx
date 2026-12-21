/*
 * HOW A WORLD IS MADE, AS A FLOW (Flow.tsx): the space it is, the bodies in it, how it begins, the rules that run it (on the left),
 * how it is seen and what is measured of it. Each a tile that says what it is now; chosen, what there is to set of it opens in it.
 * What is done to a point of it by hand is done on the world itself: a click, or the dial a right click opens there (main.tsx).
 */
import { useState } from 'react'
import type { Link } from './Link.ts'
import type { View } from './View.ts'
import { eventsOf, lookOf, rulesOf, sourcesOf } from '../session/Session.ts'
import { Bodies, Numbers, Seen, Space, Start, type Pick } from './Panels.tsx'
import { Data } from './Data.tsx'
import { Stage, Tile } from './Flow.tsx'

type Spaced = { geometry: string, size: number[], ends: string[] }
const POINTS: Record<string, string> = { lit: 'how much is lit', polarity: 'polarity', charge: 'charge', folds: 'folds', density: 'points held', space: 'space', met: 'space gone', made: 'space made', flow: 'flow' }
export function WorldFlow({ link, pick, view, rules, body, setBody, data, setData, at, title }: {
  link: Link, pick: Pick | null, view: View | null, rules: { shown: boolean, show: () => void }, body: string, setBody: (k: string) => void, data: string | null, setData: (x: string | null) => void, at: number, title: string
}) {
  const { graph, id } = link, [open, setOpen] = useState<string>(''), tile = (k: string) => ({ on: open === k, act: () => setOpen(open === k ? '' : k) })
  const s = graph.at(`${id}/space`).one?.value as Spaced | undefined, sources = sourcesOf(graph, id), events = eventsOf(graph, id), look = lookOf(graph, id), on = rulesOf(graph, id).filter(([, r]) => r.on !== false)
  const size = s ? s.size.filter((x, i) => x > 1 || i === 0).join(' × ') : '', closed = s?.ends.some(e => e !== 'open')
  return <div className="flow">
    <header className="flow-head"><b>{title || 'This world'}</b><small>tick {at.toLocaleString('en')} · {link.space ? `${link.space.P.toLocaleString('en')} points` : 'laying space'}</small></header>
    <Stage name="From" icon="from">
      <Tile icon="space" name="Space" sub={s ? `${s.geometry.toLowerCase().replace(/_/g, ' ')} · ${size}${closed ? ' · its ends joined' : ''}` : '…'} {...tile('space')}><Space link={link} /></Tile>
      <Tile icon="body" name={sources.length ? `${sources.length} ${sources.length === 1 ? 'body' : 'bodies'}` : 'No bodies'} sub={sources.length ? sources.slice(0, 3).map(([, b]) => String((b as { name?: string }).name ?? '')).join(', ') + (sources.length > 3 ? '…' : '') : 'right click a point: a body there'} {...tile('body')}>{pick && <Bodies link={link} pick={pick} open={body} setOpen={setBody} />}</Tile>
      <Tile icon="start2" name="How it begins" sub={events.length ? `${events.length} ${events.length === 1 ? 'thing' : 'things'} done by hand` : 'as space is laid'} {...tile('start')}>{pick && <Start link={link} pick={pick} />}</Tile>
    </Stage>
    <Stage name="Run by" icon="run">
      <Tile icon="rules" name={`${on.length} ${on.length === 1 ? 'rule' : 'rules'}`} sub={rules.shown ? 'on the left, each with what it does' : 'show them on the left'} act={rules.show} />
    </Stage>
    <Stage name="Seen as" icon="eye">
      <Tile icon="look" name="How it is seen" sub={`points show ${POINTS[look.points] ?? look.points}${look.rays !== 'no' ? ', rays' : ''}${look.where ? `, only where ${look.where}` : ''}`} {...tile('look')}>{view && <Seen link={link} view={view} />}</Tile>
    </Stage>
    <Stage name="Measured" icon="measure">
      <Tile icon="measure" name="What is measured" sub="numbers of it as it runs" {...tile('measure')}><Numbers link={link} /></Tile>
      <Tile icon="data" name="Data" sub={data ? data : 'what was measured, and borrowed'} {...tile('data')}><Data link={link} open={data ?? undefined} opened={setData} /></Tile>
    </Stage>
  </div>
}
