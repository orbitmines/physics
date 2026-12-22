// Saying in words what a rule, a shape or anything else should be, at the place where it is; and picking from what is offered.
import { useMemo, useState } from 'react'
import { Graph, type Value } from '../ray/Graph.ts'
import { cases } from '../physics/Reading.ts'
import { selected, type Space } from '../physics/Space.ts'
import { spaceOf } from '../session/Runner.ts'
import { readingsOf, setupOf, theoryOf, type About, type Offer, type Talk } from '../session/Session.ts'
import { Button, Drawn, Icon } from './parts.tsx'
import { examples } from '../session/Offers.ts'
import type { Link } from './Link.ts'

type Kind = NonNullable<About['kind']>
const ASKS: Record<Kind, [string, string[]]> = {
  rule: ['What should this rule do instead?', ['Only when both are +', 'The other way round', 'Show me a few variants']],
  newrule: ['Describe a rule', ['Two alike rays pass through each other', 'A ray that meets a body turns back', 'A point with nothing lit for a while disappears']],
  space: ['Describe a space', ['A bowl with a hole in the bottom', 'Two balls joined by a thin tube', 'A sheet that folds back on itself', 'Show me a few closed shapes']],
  body: ['What should this body be like?', ['Shaped like a ring', 'Sends only upward, one tick in four', 'Moves slowly to the right']],
  newbody: ['Describe a body', ['A thin rod through the middle, + at one end, − at the other', 'A shell of points, all held in one', 'A few small ones round a large one']],
  start: ['Describe how it begins', ['A wave coming from the left', 'All lit but for a ball in the middle', 'Clouds, + on one side, − on the other']],
  look: ['What do you want to see?', ['Only what flows, in a slice through the middle', 'Where space disappears, averaged']],
  points: ['Say which points', ['The outer skin', 'Every other one along x', 'What is within two steps of a body']],
  hand: ['What should be done by hand, and when?', []],
  run: ['How should it run?', []],
  measure: ['What do you want measured?', []],
  theorem: ['Ask about this theorem', []],
  picture: ['What should this picture be like?', []],
  data: ['Ask about this data', []],
  setup: ['Describe a whole setup', ['Two magnets, one turned over, near each other', 'A ray caught going round inside a ball', 'Space that grows from one point round a body']],
}
const DOES: Record<string, string> = { look: 'Looking at what there is', words: 'Reading how it is written', rule: 'Writing the rule', theory: 'Writing the rules', space: 'Shaping space', body: 'Placing a body', by_hand: 'Doing it in space', settings: 'Setting it up', show: 'Changing how it is seen', choose: 'Choosing points', offer: 'Trying what to offer', equation: 'Reading what it comes to', measure: 'Measuring', picture: 'Looking at the picture', presets: 'Finding something near', undo: 'Taking something back' }

export function Describe({ link, kind, of, small, done }: { link: Link, kind: Kind, of?: string, small?: boolean | string, done?: () => void }) {
  const [x, setX] = useState(''), [asked, setAsked] = useState(''), [open, setOpen] = useState(!small); if (!link.talks) return null
  const [hint, fixed] = ASKS[kind], made = examples(kind, link.there), some = made.length ? made : fixed, { graph, id } = link, talk = (k: string) => graph.at(`${id}/talk/${k}`).one?.value as unknown as Talk | undefined
  // what was said here before, about this same thing, newest last: the last of it is shown until it is put aside
  const before = graph.children(`${id}/talk`).filter(k => { const t = talk(k); return !!t && !t.who?.startsWith('@model') && t.about?.kind === kind && (t.about?.key ?? '') === (of ?? '') }).sort((a, b) => talk(a)!.when - talk(b)!.when), [aside, setAside] = useState('')
  const shown = asked || (before.at(-1) !== aside ? before.at(-1) ?? '' : ''), mine = shown ? talk(shown) : undefined
  const answer = mine && graph.children(`${id}/talk`).map(talk).filter((t): t is Talk => !!t?.who?.startsWith('@model') && t.when >= mine.when).sort((a, b) => a.when - b.when)[0]
  const busy = !!mine && !answer, steps = mine ? link.steps.filter(s => s.who.startsWith('@model') && s.when >= mine.when && (!answer || s.when <= answer.when + 1000) && !s.undone) : []
  const say = (text: string) => { if (!text.trim() || link.saying) return; if (!link.joined) return link.tell('Not connected'); setAsked(link.say(text, { kind, ...(of ? { key: of } : {}) })); setX(''); done?.() }
  if (!open) return <button type="button" className="chip words" onClick={() => setOpen(true)}><Icon of="talk" size={13} />{typeof small === 'string' ? small : kind === 'points' ? 'Say which' : 'Say what it should do'}</button>
  return <div className="describe"><form onSubmit={e => { e.preventDefault(); say(x) }}><Icon of="talk" size={16} /><textarea rows={x.length > 44 ? 3 : 1} value={x} placeholder={answer ? 'What should be different?' : hint} aria-label={hint} onChange={e => setX(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); say(x) } }} />{link.saying ? <Button icon="stop" small title="Stop it" act={() => void link.ask('hush')} /> : x.trim() && <Button icon="light" small title="Make it" act={() => say(x)} />}</form>
    {!mine && <span className="chips tiny">{some.map(s => <button type="button" className="chip" key={s} onClick={() => setX(s)}>{s}</button>)}</span>}
    {mine && <p className="asked"><small>{mine.name}:</small> {mine.text}</p>}
    {busy && <p className="note doing">{link.saying?.tool ? DOES[link.saying.tool] ?? link.saying.tool : link.saying?.text || 'Thinking'}…</p>}
    {answer && <p className={answer.kind === 'failed' ? 'bad' : 'note'}>{answer.text}</p>}
    {answer && <span className="chips tiny">{steps.length > 0 && <button type="button" className="chip" title={steps.map(s => s.what).join(', ')} onClick={() => [...steps].reverse().forEach(s => link.undo(s.id))}>Take it back</button>}{answer.kind !== 'failed' && <button type="button" className="chip" onClick={() => say('Take back what you just did for this, and offer me a few other ways to read what I described')}>Other ways to read it</button>}{answer.kind === 'failed' && <button type="button" className="chip" onClick={() => say(mine!.text)}>Again</button>}<button type="button" className="chip" onClick={() => { setAsked(''); setAside(before.at(-1) ?? '') }}>Done</button></span>}
    {before.length > 1 && <details className="said-before"><summary>Said here before ({before.length - 1})</summary>{before.slice(0, -1).reverse().map(k => { const t = talk(k)!; return <p key={k} className="note"><b>{t.name}:</b> {t.text}</p> })}</details>}</div>
}

/** What a model offers: each drawn as it would be, and nothing changed until one is picked. */
export function Offered({ link }: { link: Link }) {
  const { graph, id } = link, o = graph.at(`${id}/offer`).one?.value as unknown as Offer | null | undefined; if (!o?.options?.length) return null
  const close = () => link.commit(graph.set(`${id}/offer`, null))
  return <div className="offer panel"><header><div><b>{o.question || 'Which one do you mean?'}</b> <small>{o.name}</small></div><i /><Button icon="close" small title="None of these" act={close} /></header><div className="options">{o.options.map((x, i) => <One key={`${o.when}${i}`} link={link} x={x} take={() => { link.done(`took "${x.name}"`, ...does(graph, x), graph.set(`${id}/offer`, null)) }} />)}</div>
    <Describe link={link} kind="setup" small="None of these: say it another way" done={close} /></div>
}
const does = (graph: Graph, x: Offer['options'][number]) => x.does.map(d => d.drop ? graph.drop(d.at) : graph.set(d.at, d.value as Value))
function One({ link, x, take }: { link: Link, x: Offer['options'][number], take: () => void }) {
  const { graph, id } = link, seen = useMemo(() => {
    try {
      const g = new Graph(); for (const at of graph.walk(id)) if (!at.startsWith(`${id}/talk/`)) for (const e of graph.at(at)) g.put(at, e); for (const c of does(g, x)) g.apply(c)
      const was = theoryOf(graph, id).rules.map(r => JSON.stringify(r)), t = theoryOf(g, id), rules = t.rules.flatMap((r, i) => was.includes(JSON.stringify(r)) ? [] : [{ r, cases: cases(t, i, readingsOf(g, id)).slice(0, 3) }]).slice(0, 2), s = setupOf(g, id), shaped = x.does.some(d => /\/(space|sources|events|start)(\/|$)/.test(d.at)), large = s.space.size.reduce((a, b) => a * b, 1) > 400_000
      return { rules, dots: shaped && !large ? dots(spaceOf(s), s.sources.map(b => b.points)) : null }
    } catch (e) { return { bad: (e as Error).message } }
  }, [x])
  return <button type="button" className="option" onClick={take} disabled={'bad' in seen}>{'bad' in seen ? <p className="bad">{seen.bad}</p> : <>{seen.dots && <svg viewBox="-60 -42 120 84">{seen.dots.map(([d, c, o]) => <path key={c + o} d={d} stroke={c} opacity={o} strokeWidth={c === '#ffa02a' ? 3.2 : 1.500} strokeLinecap="round" />)}</svg>}{seen.rules.map(({ r, cases }) => <span key={r.id} className="ruled">{cases.map((c, i) => <span className="case" key={i}><Drawn of={c.before} scale={18} /><span className="to">→</span>{c.after[0] && <Drawn of={c.after[0].picture} scale={18} />}</span>)}</span>)}</>}<b>{x.name}</b><small>{x.about}</small></button>
}
/** A space as a few thousand dots, seen as it is when it opens; what a body spans stands out. */
function dots(s: Space, bodies: Parameters<typeof selected>[1][]): [string, string, number][] {
  const D = s.D, yaw = D > 2 ? .7 : 0, pitch = D > 2 ? .42 : Math.PI / 2, flat = s.drawn, mid = [0, 0, 0], low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < flat.length; i++) { low[i % 3] = Math.min(low[i % 3], flat[i]); high[i % 3] = Math.max(high[i % 3], flat[i]) } for (const i of [0, 1, 2]) mid[i] = (low[i] + high[i]) / 2
  const lift = D < 3 && high[2] - low[2] > .01, p = lift ? .6 : pitch, y0 = lift ? .7 : yaw, k = 76 / Math.max(1, Math.hypot(...low.map((l, i) => high[i] - l))) * (D > 2 || lift ? 1.25 : 1.1), on = new Uint8Array(s.P); for (const b of bodies) selected(s, b).forEach((v, n) => { if (v) on[n] = 1 })
  const at = (n: number) => { const x = flat[n * 3] - mid[0], y = flat[n * 3 + 1] - mid[1], z = flat[n * 3 + 2] - mid[2], a = x * Math.cos(y0) + y * Math.sin(y0), b = -x * Math.sin(y0) + y * Math.cos(y0); return [a * k, -(b * Math.sin(p) + z * Math.cos(p)) * k, b * Math.cos(p) - z * Math.sin(p)] }, step = Math.max(1, Math.ceil(s.P / 5000)), parts = ['', '', '', ''], span = Math.max(...high.map((h, i) => h - low[i]), 1)
  for (let n = 0; n < s.P; n++) { if (!on[n] && n % step) continue; const [x, y, far] = at(n), i = on[n] ? 3 : Math.max(0, Math.min(2, Math.floor((.5 - far / span) * 3))); parts[i] += `M${x.toFixed(1)} ${y.toFixed(1)}h0` }
  return [[parts[0], '#8d8da8', .3], [parts[1], '#a9a9c4', .5], [parts[2], '#cfcfe6', .8], [parts[3], '#ffa02a', 1]]
}
