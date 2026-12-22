/*
 * A RULE ON A LINE, DRAWN (StripStage.ts, the rule films). A ray is a cell it came from, a node it is on, and a cell it is
 * going into: a faint bar behind the head, the head sitting ON the node, and a solid bar in front of it, so the head marks
 * where the ray is and the bars say which way it came and which way it is about to go. Points are dots, the same whether
 * the rule made them or not. Everything about how a strip LOOKS is on the Ink.
 */
export type Side = { at: number, sign: number, ink: string }
export type PaintLane = { points: number[], sides: Side[], sources: number[], says: string }
/** What is drawn on: a canvas, said in the few words the painter needs. */
export type Surface = {
  width: number, height: number
  clear_rect(x: number, y: number, w: number, h: number): unknown, fill_rect(x: number, y: number, w: number, h: number): unknown, stroke_rect(x: number, y: number, w: number, h: number): unknown
  fill_style(c: string): unknown, stroke_style(c: string): unknown, line_width(w: number): unknown
  readonly begin_path: unknown, move_to(x: number, y: number): unknown, line_to(x: number, y: number): unknown, arc(x: number, y: number, r: number, a: number, b: number): unknown
  readonly stroke: unknown, readonly fill: unknown
  font(f: string): unknown, text_align(a: CanvasTextAlign): unknown, text_baseline(b: CanvasTextBaseline): unknown, fill_text(t: string, x: number, y: number): unknown
}

/** How a strip is inked: colours as rgb triplets, since each part of a ray is drawn at its own alpha. */
export class Ink {
  static BACK = '#08090d'
  static NEUTRAL = '140,147,168'
  /** the two polarities, where a theory has them */
  static RED = '205,92,92'
  static BLUE = '74,168,235'
  /** a source's cell: a square round the node it owns, and what it is doing written over it */
  static SOURCE = '74,168,235'
  /** the bar behind is spent, the bar in front is the claim being made, the head is the ray itself */
  behind = .32; front = 1; head = .97; dot = .6; line = .16
  /** every point of a lane drawn, not only the ones a ray is on or heading into */
  every = false
  /** room above the lanes, for what a source is said to be doing */
  top = 0
  /** where a film looks, the whole film long: undefined centres every lane on what it shows */
  centre?: number
  /** how far either side of `centre` a film shows: undefined fits it to each frame */
  span?: number
  /** each point drawn at its place in the order the line is joined, a cell apart, so a fold closes the line up */
  even = false
  /** points folded into one drawn as one point in the middle of where they stood */
  middle = false
  constructor(given: Partial<Ink> = {}) { Object.assign(this, given) }
}

export const PAD = 12, MID = 30

/** The points a row is about: the node each ray is on and is going into, each source's, and what one lane has that the other has not. */
export function relevant(pair: PaintLane[]): Record<string, true> {
  const rel: Record<string, true> = {}
  for (const l of pair) for (const sd of l.sides) { rel[String(sd.at)] = true; rel[String(sd.at + sd.sign)] = true }
  for (const l of pair) for (const p of l.sources) rel[String(p)] = true
  const has0 = new Set(pair[0].points.map(String)), has1 = new Set(pair[1].points.map(String))
  for (const p of pair[0].points) if (!has1.has(String(p))) rel[String(p)] = true
  for (const p of pair[1].points) if (!has0.has(String(p))) rel[String(p)] = true
  return rel
}

/**
 * Before on the left, after on the right, or either lane alone (`lanes` says which, in what order). One scale for the strip,
 * one window per row: the node each ray is on, the node it is going into, and any point one lane has that the other has not.
 */
export function paint(s: Surface, rows: PaintLane[][], ink: Ink, lanes: number[]) {
  const width = s.width, H = s.height
  s.clear_rect(0, 0, width, H); s.fill_style(Ink.BACK); s.fill_rect(0, 0, width, H)
  if (!rows.length) return
  let seen = false, lo = 0, hi = 0
  const take = (a: number, b: number) => { if (!seen) { lo = a; hi = a; seen = true } lo = Math.min(lo, a); hi = Math.max(hi, b) }
  for (const pair of rows) for (const l of pair) for (const sd of l.sides) { const to = sd.at + sd.sign; if (!seen) { lo = sd.at; hi = sd.at; seen = true } lo = Math.min(lo, Math.min(sd.at, to)); hi = Math.max(hi, Math.max(sd.at, to)) }
  for (const pair of rows) for (const l of pair) for (const p of l.sources) { if (!seen) { lo = p; hi = p; seen = true } lo = Math.min(lo, p - 1); hi = Math.max(hi, p + 1) }
  if (!ink.every) for (const pair of rows) { const rel = relevant(pair); for (const l of pair) for (const p of l.points) if (rel[String(p)]) take(p, p) }
  if (!seen) { lo = -1; hi = 0 }
  let EXT = (hi - lo) / 2 + .4
  if (ink.centre !== undefined) EXT = Math.max(ink.centre - lo, hi - ink.centre) + .4
  if (ink.span !== undefined) EXT = ink.span
  const HEAD = ink.top, lanew = (width - 2 * PAD - MID * (lanes.length - 1)) / lanes.length, origin = (k: number) => PAD + k * (lanew + MID)
  const rowH = (H - HEAD) / rows.length, CELL = lanew / (2 * EXT + 1)
  let MID_AT = 0
  const X = (k: number, x: number) => origin(k) + lanew / 2 + (x - MID_AT) * CELL

  rows.forEach((pair, r) => {
    const y = HEAD + rowH * (r + .5), rel = relevant(pair)
    lanes.forEach((fi, k) => {
      const l = pair[fi], ox = origin(k)
      // Centred on what it shows: each ray a quarter of a cell either side of its node, each source's square, each point drawn.
      if (ink.centre !== undefined) MID_AT = ink.centre
      else {
        const xs: number[] = []
        for (const sd of l.sides) xs.push(sd.at - .25, sd.at + .25)
        for (const p of l.sources) xs.push(p - .3, p + .3)
        for (const p of l.points) if (ink.every || rel[String(p)]) xs.push(p)
        MID_AT = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : (lo + hi) / 2
      }
      const order = [...l.points].sort((a, b) => a - b)
      const at = (p: number) => ink.even ? X(k, Math.max(0, order.indexOf(p)) - (order.length - 1) / 2) : X(k, p)
      s.stroke_style(`rgba(${Ink.NEUTRAL},${ink.line})`); s.line_width(1); void s.begin_path; s.move_to(ox, y); s.line_to(ox + lanew, y); void s.stroke
      // points first, then the rays over them, then the heads
      for (const p of l.points) if (ink.every || rel[String(p)]) { s.fill_style(`rgba(${Ink.NEUTRAL},${ink.dot})`); void s.begin_path; s.arc(at(p), y, 2.6, 0, 2 * Math.PI); void s.fill }
      for (const p of l.sources) {
        const half = Math.max(9, Math.min(18, CELL * .3)), sx = X(k, p)
        s.fill_style(`rgba(${Ink.SOURCE},0.14)`); s.fill_rect(sx - half, y - half, 2 * half, 2 * half)
        s.stroke_style(`rgba(${Ink.SOURCE},0.9)`); s.line_width(1.5); s.stroke_rect(sx - half, y - half, 2 * half, 2 * half)
        if (l.says) {
          s.stroke_style(`rgba(${Ink.SOURCE},0.9)`); s.line_width(1); void s.begin_path; s.move_to(sx, y - half); s.line_to(sx, y - half - 16); void s.stroke
          s.fill_style(`rgba(${Ink.SOURCE},1)`); s.font('13px ui-monospace, monospace'); s.text_align('center'); s.text_baseline('bottom'); s.fill_text(l.says, sx, y - half - 20)
        }
      }
      const HEADW = Math.max(7, Math.min(12, CELL * .2)), REACH = CELL * .25, BAR = Math.max(2.5, Math.min(4.5, CELL * .075))
      // The two bars show the same length: the one in front runs under the head and shows from where the head has narrowed to thinner than the bar.
      const BASE = HEADW * .45, TIP = HEADW * .55, LEN = REACH - BASE, SEEN = TIP - BAR / .84
      // a point lit both ways points both ways: each head set off its node the way it points
      const apart = (sd: Side) => l.sides.some(o => o.at === sd.at && o.sign !== sd.sign) ? sd.sign * HEADW * 1.05 : 0
      for (const sd of l.sides) {
        const px = at(sd.at) + apart(sd)
        s.stroke_style(`rgba(${sd.ink},${apart(sd) === 0 ? ink.behind : 0})`); s.line_width(BAR); void s.begin_path; s.move_to(px - sd.sign * (BASE + LEN), y); s.line_to(px - sd.sign * BASE, y); void s.stroke
        s.stroke_style(`rgba(${sd.ink},${ink.front})`); void s.begin_path; s.move_to(px, y); s.line_to(px + sd.sign * (SEEN + LEN), y); void s.stroke
      }
      for (const sd of l.sides) {
        const px = at(sd.at) + apart(sd)
        s.fill_style(`rgba(${sd.ink},${ink.head})`); void s.begin_path; s.move_to(px + sd.sign * TIP, y); s.line_to(px - sd.sign * BASE, y - HEADW * .42); s.line_to(px - sd.sign * BASE, y + HEADW * .42); void s.fill
      }
    })
  })
}
