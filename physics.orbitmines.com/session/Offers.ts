/*
 * WHAT IS OFFERED IS MADE FROM WHAT IS THERE. Every choice the editor offers in place of writing a formula, every example of
 * what can be said to a model, every axis and handle, is made here from the space as it is now (its dimension, whether its
 * ends are joined), the fields the theory carries and what is in it (bodies, data). Nothing speaks of z in a plane, of
 * "upward" on a line, of polarity in a theory that carries none.
 *
 * In a formula of a body or of what is lit at the start, x, y, z are where a point is; in one of how a way is sent, they are the
 * way, one long. "Up" is the last axis there is: y in a plane, z in space.
 */
export type There = { D: number, carried: string[], bodies: number, joined: boolean, data: number }
export type Choice = [formula: string, says: string]

export const axes = (D: number) => ['x', 'y', 'z'].slice(0, Math.max(1, Math.min(3, D)))
const up = (D: number) => D >= 3 ? 'z' : D === 2 ? 'y' : ''

/** How likely each way out of a body is lit, a tick: the shapes of sending there are in a space of D. */
export function sending(t: There): Choice[] {
  const u = up(t.D), out: Choice[] = [['.5', 'half'], ['1', 'always'], ['.05', 'dim'], ['0', 'dark'], ['x > .9', 'a beam']]
  if (t.D === 1) out.push(['x > 0', 'only right'], ['x < 0', 'only left'])
  if (u) out.push([`${u} > 0`, 'upward'], [`(1 + ${u}) / 2`, 'more upward'])
  if (t.D === 2) out.push(['abs(y) < .4', 'sideways, both ways'], ['x > .5', 'a fan to the right'])
  if (t.D >= 3) out.push(['abs(z) < .3', 'a disc'], ['x > .5', 'a cone'])
  return out
}
/** The sign a body sends (polarity, charge): where it differs with the way, by the axes there are. */
export function signs(t: There): Choice[] {
  const out: Choice[] = [['1', '+'], ['-1', '−'], ['sign(x)', '+ right, − left']], u = up(t.D)
  if (u) out.push([`sign(${u})`, '+ up, − down'])
  if (t.D >= 2) out.push(['sign(x * y)', 'four quarters'])
  if (t.D >= 3) out.push(['sign(x * y * z)', 'eight corners'])
  return out
}
/** What is lit at the start, everywhere: by where a point is. */
export function lighting(t: There): Choice[] {
  const out: Choice[] = [['', 'dark'], ['.3', 'some'], ['1', 'all'], ['exp(0 - r / 5)', 'round the middle'], ['.3 + .2 * sin(x / 3)', 'waves along x']]
  if (t.D >= 2) out.push(['.3 + .2 * sin(r / 2)', 'rings'], ['x < 0', 'the left half'])
  out.push([`noise(${axes(t.D).map(a => `${a} / 5`).join(', ')}) > .2`, 'clouds'])
  return out
}
/** The sign everywhere at the start, by where a point is. */
export function placing(t: There): Choice[] {
  const u = up(t.D), out: Choice[] = [['', 'by chance'], ['1', '+'], ['sign(x)', '+ right, − left']]
  if (u) out.push([`sign(${u})`, '+ above, − below'])
  if (t.D >= 2) out.push(['sign(r - 6)', '+ outside, − inside'])
  return out
}
/** Where to look, inside what is there: slices only where there is something to slice. */
export function looking(t: There): Choice[] {
  const out: Choice[] = [['', 'everywhere'], ['r < 8', 'the middle'], ['x > 0', 'the right half']]
  if (t.D === 2) out.push(['abs(y) < 1.1', 'a line through the middle'], ['y > 0', 'the upper half'])
  if (t.D >= 3) out.push(['abs(z) < 1.1', 'a slice, from above'], ['abs(y) < 1.1', 'a slice, from the side'])
  return out
}
/** Which points: by where they are. */
export function where(t: There): Choice[] {
  const out: Choice[] = [['r < 3', 'round the middle'], ['x < 0', 'the left half']]
  if (t.D === 1) out.push(['abs(x) > 20', 'the two ends'])
  if (t.D === 2) out.push(['abs(r - 8) < .7', 'a ring'], ['abs(y) < .5', 'the line through the middle'])
  if (t.D >= 3) out.push(['abs(r - 6) < .7', 'a shell'], ['abs(z) < .5 & r < 6', 'a disc'], ['abs(x) < .5 & abs(y) < .5', 'a rod along z'])
  return out
}
/** When a body sends: patterns in ticks, the same in any space. */
export const timing: Choice[] = [['', 'always'], ['t % 2 == 0', 'every other tick'], ['t % 16 < 8', 'eight on, eight off'], ['t < 20', 'the first twenty']]

/** What can be said to a model about each part, as examples: made from what is there, never from a space it isn't. */
export function examples(kind: string, t: There): string[] {
  const shape = t.D === 1 ? 'a stretch' : t.D === 2 ? 'a ring' : 'a ring', skin = t.D === 1 ? 'the two ends' : t.D === 2 ? 'the edge' : 'the outer skin'
  const signed = t.carried.includes('polarity') || t.carried.includes('charge'), sign = signed ? (t.carried.includes('polarity') ? '+' : 'charge +') : ''
  switch (kind) {
    case 'space': return t.D === 1 ? ['A line whose ends are joined', 'A longer line, 200 points', 'Show me a few closed shapes'] : t.D === 2 ? ['A disc with a hole in the middle', 'Two discs joined by a thin strip', 'A sheet whose edges are joined', 'Show me a few closed shapes'] : ['A bowl with a hole in the bottom', 'Two balls joined by a thin tube', 'A sheet that folds back on itself', 'Show me a few closed shapes']
    case 'body': return [`Shaped like ${shape}`, t.D === 1 ? 'Sends only to the right, one tick in four' : 'Sends only upward, one tick in four', 'Moves slowly to the right', ...(signed ? [`Sends ${sign} on one side, the opposite on the other`] : [])]
    case 'newbody': return [t.D === 1 ? 'Two bodies at the two ends' : `A thin rod through the middle${signed ? `, ${sign} at one end, the opposite at the other` : ''}`, `${t.D === 1 ? 'A stretch' : t.D === 2 ? 'A ring' : 'A shell'} of points, all held in one`, 'A few small ones round a large one']
    case 'start': return [`A wave coming from the left`, t.D === 1 ? 'All lit but for the middle' : `All lit but for a ${t.D === 2 ? 'disc' : 'ball'} in the middle`, ...(signed ? [`${t.D === 1 ? 'Clouds' : 'Clouds'}, + on one side, − on the other`] : ['Clouds'])]
    case 'look': return [t.D >= 3 ? 'Only what flows, in a slice through the middle' : 'Only what flows', 'Where space disappears, averaged']
    case 'points': return [skin.replace(/^./, c => c.toUpperCase()), 'Every other one along x', ...(t.bodies ? ['What is within two steps of a body'] : ['What is within three steps of the middle'])]
    case 'rule': return ['Only when both are +', 'The other way round', 'Show me a few variants'].filter(x => signed || !x.includes('+'))
    case 'newrule': return ['Two alike rays pass through each other', `A ray that meets a body turns back`, 'A point with nothing lit for a while disappears']
    case 'setup': return t.D === 1 ? ['Two bodies on a line, sending at each other', 'A ray caught going back and forth', 'Space that grows from one point'] : [`Two ${t.D === 2 ? 'discs' : 'magnets'}, one turned over, near each other`, `A ray caught going round inside a ${t.D === 2 ? 'ring' : 'ball'}`, 'Space that grows from one point round a body']
    case 'hand': return [t.D === 1 ? 'Light the middle point at tick 10' : `Light a ${t.D === 2 ? 'disc' : 'ball'} in the middle at tick 10`, 'Fold the middle into one point at the start', ...(t.D > 1 ? ['Take out a line through the middle at tick 50'] : ['Part the line in the middle at tick 50'])]
    case 'run': return ['As rays, each one', 'As the field: how likely each way is lit', 'Both, beside each other, to compare']
    case 'measure': return [`How the lit fraction settles over 500 ticks`, ...(t.bodies ? ['How it falls off with the distance from the body', 'Ten runs, with how far they spread'] : ['Ten runs, with how far they spread']), ...(signed ? ['Where the + and − end up'] : [])]
    case 'theorem': return ['How does this follow from the rules?', 'Which rule would change it, and how?', 'Say it in words, without symbols']
    case 'picture': return ['Make the lines thinner and fainter', 'Leave out the words', 'Show it larger, in the middle']
    case 'data': return ['Where is this from?', 'What is in it, in a sentence?', 'Measure it here and put it beside']
    default: return []
  }
}
/** Which part of space to keep: shapes there are in a space of D, `r0` about half its smallest side. */
export function shaping(t: There, r0: number): Choice[] {
  const r = String(r0), out: Choice[] = [['', 'all of it']]
  if (t.D === 1) out.push([`r < ${r}`, 'a stretch in the middle'], ['r > 4', 'a gap in the middle'], ['x < 0', 'the left half'])
  if (t.D === 2) out.push([`r < ${r}`, 'a disc'], [`abs(r - ${r}) < .8`, 'a ring'], ['r > 4', 'a hole in it'], ['abs(y - 3 * sin(x / 4)) < 1', 'a wave'], ['abs(x) < 2 | abs(y) < 2', 'a cross'])
  if (t.D >= 3) out.push([`r < ${r}`, 'a ball'], [`abs(torus(x, y, z, ${r} * .7, ${r} * .25)) < 1`, 'a ring\'s skin'], [`torus(x, y, z, ${r} * .7, ${r} * .25) < 0`, 'a ring'], [`abs(r - ${r}) < .8`, 'a shell'], ['abs(z - 3 * sin(x / 4) * cos(y / 4)) < 1', 'a wave'], ['r > 4', 'a hole in it'], [`helix(x, y, z, ${r} * .6, ${r}) < 2`, 'a coil'])
  return out
}

/*
 * A FORMULA CARRIED TO ANOTHER DIMENSION. What was said of a space is said of the new one as nearly as it can be: "up" stays up
 * (z in space, y in a plane), x stays x, and an axis the new space has not is 0 there. A body sending `sign(z)` in space sends
 * `sign(y)` in a plane; `abs(z) < .3`, a disc, becomes a band across.
 */
export function carry(f: string, from: number, to: number): string {
  if (!f || from === to) return f
  const map: Record<string, string> = from >= 3 && to === 2 ? { z: 'y', y: '0' } : from === 2 && to >= 3 ? { y: 'z' } : from >= 3 && to === 1 ? { y: '0', z: '0' } : from === 2 && to === 1 ? { y: '0' } : {}
  return f.replace(/\b[xyz]\b/g, a => map[a] ?? a)
}
/** The axes a formula reads that a space of D has not: there they are always 0. */
export const missing = (f: string | undefined, D: number) => [...new Set((f ?? '').match(/\b[yz]\b/g) ?? [])].filter(a => a === 'z' ? D < 3 : D < 2)
/**
 * The same shape, moved by `d` (in the numbers formulas read): every place name it reads is read from where the point was before
 * the move. `x` becomes `(x - dx)`, `r` the distance from the new middle, and the angles round it. All at once, so nothing is
 * moved twice.
 */
/** The same formula for the body turned over along an axis of space (0 x, 1 y, 2 z), through the middle. */
export function mirrored(f: string, axis: number, D: number): string {
  if (!f.trim() || axis >= D) return f
  const X = axis === 0 ? '(-x)' : 'x', Y = axis === 1 ? '(-y)' : 'y', Z = axis === 2 ? '(-z)' : 'z'
  const to: Record<string, string> = { x: X, y: Y, z: Z, r: 'r', φ: `atan2(${Y}, ${X})`, θ: D < 3 ? `atan2(${Y}, ${X})` : `acos(${Z} / max(r, 0.000000001))` }
  return f.replace(/(?<![\p{L}\p{N}_.])([xyzrθφ])(?![\p{L}\p{N}_(])/gu, a => to[a])
}
export function moved(f: string, d: number[], D: number): string {
  if (!f.trim() || d.every(v => !v)) return f
  const n = (v: number) => +v.toFixed(3), axis = (a: string, v: number) => v ? `(${a} ${v < 0 ? '+' : '-'} ${Math.abs(n(v))})` : a
  const X = axis('x', d[0] ?? 0), Y = D > 1 ? axis('y', d[1] ?? 0) : 'y', Z = D > 2 ? axis('z', d[2] ?? 0) : 'z', R = `hypot(${[X, Y, Z].slice(0, D).join(', ')})`
  const to: Record<string, string> = { x: X, y: Y, z: Z, r: R, φ: `atan2(${Y}, ${X})`, θ: D < 3 ? `atan2(${Y}, ${X})` : `acos(${Z} / max(${R}, 0.000000001))` }
  return tidy(f.replace(/(?<![\p{L}\p{N}_.])([xyzrθφ])(?![\p{L}\p{N}_(])/gu, a => to[a]))
}
/** `(x - 5) + 12` read as `x + 7`, and `(x - 5)` alone kept: what a move leaves, said as one would write it. */
export function tidy(f: string): string {
  const n = (v: number) => String(+v.toFixed(3))
  let was
  do { was = f; f = f.replace(/\(([xyz]) ([+-]) (\d+(?:\.\d+)?)\) ([+-]) (\d+(?:\.\d+)?)(?![\d.*\/^])/g, (_, a, s1, v1, s2, v2) => { const v = (s1 === '-' ? -1 : 1) * +v1 + (s2 === '-' ? -1 : 1) * +v2; return v ? `${a} ${v < 0 ? '-' : '+'} ${n(Math.abs(v))}` : a })
    // `(A - c) + c` is A, for A of at most one level of brackets: what sizing round a middle leaves.
    f = f.replace(/\(((?:\([^()]*\)|[^()])*?) - (\d+(?:\.\d+)?)\) \+ \2(?![\d.*\/^])/g, '$1').replace(/\(((?:\([^()]*\)|[^()])*?) \+ (\d+(?:\.\d+)?)\) - \2(?![\d.*\/^])/g, '$1')
  } while (f !== was)
  return f
}
/** The same shape, `k` times as large round `c` (in the numbers formulas read): `x` read as `(x - cx) / k + cx`, all at once. */
export function scaled(f: string, k: number, c: number[], D: number): string {
  if (!f.trim() || Math.abs(k - 1) < 1e-3) return f
  const n = (v: number) => String(+v.toFixed(3)), axis = (a: string, i: number) => { const ci = +(c[i] ?? 0).toFixed(3); return ci ? `((${a} ${ci < 0 ? '+' : '-'} ${n(Math.abs(ci))}) / ${n(k)} ${ci < 0 ? '-' : '+'} ${n(Math.abs(ci))})` : `(${a} / ${n(k)})` }
  const X = axis('x', 0), Y = D > 1 ? axis('y', 1) : 'y', Z = D > 2 ? axis('z', 2) : 'z', R = `hypot(${[X, Y, Z].slice(0, D).join(', ')})`
  const to: Record<string, string> = { x: X, y: Y, z: Z, r: c.slice(0, D).every(v => !+(v ?? 0).toFixed(3)) ? `(r / ${n(k)})` : R, φ: `atan2(${Y}, ${X})`, θ: D < 3 ? `atan2(${Y}, ${X})` : `acos(${Z} / max(${R}, 0.000000001))` }
  return f.replace(/(?<![\p{L}\p{N}_.])([xyzrθφ])(?![\p{L}\p{N}_(])/gu, a => to[a])
}
