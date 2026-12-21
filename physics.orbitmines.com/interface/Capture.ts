/*
 * THE WORLDS A PICTURE LAYS. A picture drawn from a world of rays (Strip.ray) lays it and runs it while it is made: each world is
 * read as it was laid, the first time a tick is begun on it or a rule run, with which rules ran and for how many ticks. And how
 * it is filmed: at which moments of a tick it was read into a lane, how far a fold was drawn shut, for how many frames.
 */
import type { Seed } from '../session/Picture.ts'
import type { Read, Strip } from '../session/Strip.ts'

type Reading = { tick: number, after?: string, closed: number, live: number, folded: boolean }
export function capture(P: any) {
  let laid: Map<any, Seed> | null = null, readings = new Map<any, Reading & { of: Seed }>(), at = new Map<any, string | undefined>()
  const name = (g: unknown) => Object.entries(P).find(([k, x]) => x === g && /^[A-Z][A-Z0-9_]*$/.test(k))?.[0] ?? 'LINE2'
  const xs = (v: any) => Array.from(v?.components ?? [], Number)
  const read = (w: any): Seed => ({
    geometry: name(w.geometry), seed: Number(w.seed) || 0, margin: Number(w.margin) || 0, ticks: 0, rules: [],
    points: w.vertices.filter((v: any) => v.alive !== false).map((v: any) => xs(v.at)),
    rays: w.vertices.flatMap((v: any) => v.rays.filter((r: any) => r.active).map((r: any) => ({ at: xs(v.at), way: xs(r.along) }))),
    sources: (w.sources ?? []).map((s: any) => ({ at: xs(s.at), ...(Array.isArray(s.plan) ? { plan: [...s.plan], weight: Number(s.weight) || 1 } : {}), moves: !!s.moves, momentum: xs(s.momentum) })),
  })
  const seen = (w: any) => { if (!laid || !w?.vertices) return; let x = laid.get(w); if (!x) laid.set(w, x = read(w)); return x }
  const tick = Object.getOwnPropertyDescriptor(P.World.prototype, 'tick')
  if (tick?.get) Object.defineProperty(P.World.prototype, 'tick', { get() { const x = seen(this); if (x) { x.ticks++; x.rules = 'all'; at.set(this, undefined) } return tick.get!.call(this) }, configurable: true })
  const { begin, run, lane } = P.Strip
  P.Strip.begin = (w: any) => { const x = seen(w); if (x) { x.ticks++; at.set(w, undefined) } return begin.call(P.Strip, w) }
  P.Strip.run = (w: any, ids: string[]) => { const x = seen(w); if (x && x.rules !== 'all') { for (const i of ids) if (!x.rules.includes(i)) x.rules.push(i); at.set(w, ids.at(-1)) } return run.call(P.Strip, w, ids) }
  P.Strip.lane = (w: any, ink: any, closed = 1) => {
    const x = seen(w), l = lane.call(P.Strip, w, ink, closed)
    if (x) readings.set(l, { of: x, tick: x.ticks, after: at.get(w), closed, live: w.vertices.filter((v: any) => closed !== 1 || v.alive !== false).length, folded: w.vertices.some((v: any) => v.alive === false) })
    return l
  }
  /** The lanes of a film, as what is read when in a tick. */
  const film = (v: any): { of: Seed, strip: Strip } | undefined => {
    const p = v?.painter; if (!p || !Array.isArray(p.lanes) || !p.ink || !p.per) return
    const got = p.lanes.map((l: any) => ({ l, r: readings.get(l) })); if (!got.length || got.some((x: any) => !x.r)) return
    const of = got[0].r.of, last = Math.max(...got.map((x: any) => x.r.tick)), ticks: (Read & { key: string })[][] = Array.from({ length: last + 1 }, () => [])
    const sparing = new Set<string>()
    for (const { l, r } of got) {
      const to = ticks[r.tick], late = l.points.length < r.live, was = to.at(-1), key = `${r.after}`
      if (late) sparing.add(key)
      if (was && was.key === key && was.closed[0] === r.closed) { was.frames += p.per; continue }
      to.push({ key, ...(r.after ? { after: r.after } : {}), closed: [r.closed, r.closed], frames: p.per })
    }
    // A fold sliding is many short readings, each a little further shut than the one before: said once, from where to where.
    for (const t of ticks) for (let i = 0; i + 2 < t.length; i++) {
      const by = t[i + 1].closed[0] - t[i].closed[0]; let n = i
      while (n + 1 < t.length && t[n + 1].key === t[i].key && t[n + 1].frames === t[i].frames && Math.abs(t[n + 1].closed[0] - t[n].closed[0] - by) < 1e-9) n++
      if (n - i >= 2) t.splice(i, n - i + 1, { ...t[i], closed: [t[i].closed[0], t[n].closed[0]], steps: n - i + 1, frames: t[i].frames * (n - i + 1) })
    }
    const full = ticks.slice(1).reduce((a, t) => t.length > a.length ? t : a, ticks[1] ?? []), whole = full.length
    const common = (r: Read & { key: string }) => ticks.slice(1).every(t => t.length === whole || t.some(x => x.key === r.key))
    const { ink } = p, num = (x: any) => x === null || x === undefined ? undefined : Number(x)
    of.lanes = got.map(({ l }: any) => ({ points: [...l.points].map(Number), sides: l.sides.map((x: any) => [Number(x.at), Number(x.sign)]), sources: [...l.sources].map(Number) })); of.per = p.per
    return { of, strip: {
      width: Number(v.width), height: Number(v.height), first: ticks[0].reduce((a, r) => a + r.frames, 0), last: Number(v.frames) - p.lanes.length * p.per,
      reads: full.map(({ key, ...r }, i) => ({ ...r, ...(sparing.has(key) ? { late: true } : {}), ...(common(full[i]) ? {} : { folded: true }) })),
      every: !!ink.every, even: !!ink.even, middle: !!ink.middle, top: Number(ink.top) || 0, centre: num(ink.centre), span: num(ink.span),
      behind: ink.behind, front: ink.front, head: ink.head, dot: ink.dot, line: ink.line,
    } }
  }
  return {
    start() { laid = new Map(); readings = new Map(); at = new Map() }, stop() { laid = null; readings = new Map(); at = new Map() },
    read(v: any): Seed[] { const f = film(v); if (f) f.of.strip = f.strip; return [...laid?.values() ?? []].filter(x => x.ticks > 0 || x.rules.length) },
  }
}
