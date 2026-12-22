/*
 * STARS, AS THE WORLD HAS THEM. A galaxy here is a crowd of bodies (World.ts `crowd`): every star a body of one point that
 * sends, is pushed and steps as the rules have it, on the field the rules make. This draws the world as it runs - where each
 * star stands this tick, coloured by the crowd it was laid in - over what is lit above the vacuum, faintly. Nothing is moved
 * here: the painter only looks.
 */
import type { Space } from '../physics/Space.ts'
import { bodiesOf } from '../physics/World.ts'
import type { FilmInput, Ink2D } from './Looks.ts'

/** How a crowd of stars is filmed: the view across, in cells, from zoom[0] to zoom[1] over `over` ticks (then held), seen tilted and turned by so many degrees; each crowd its colour. */
export type StarsLook = { kind: 'stars', zoom: [number, number], over: number, tilt?: number, turn?: number, colours?: string[], field?: boolean, follow?: boolean }

const BACK = '#07080b', COLOURS = ['#dfe8ff', '#ffd9a0', '#ffc7e0', '#a8e6b0', '#d4b8ff']
const smooth = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u) }
const rgb = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
const owners = new WeakMap<Space, { key: string, of: Int32Array }>()
/** Which crowd (which of the sources) each body came from. */
function ownerOf(space: Space, sources: FilmInput['sources']) {
  const key = JSON.stringify(sources.map(s => s.crowd ? [s.points, s.crowd] : 0)), had = owners.get(space)
  if (had?.key === key) return had.of
  const of = Int32Array.from(bodiesOf(space, sources).of); owners.set(space, { key, of }); return of
}

export function paintStars(look: StarsLook, s0: Ink2D, W: number, H: number, { space, moment: m, sources }: FilmInput) {
  const s = s0 as Ink2D & { translate(x: number, y: number): void, rotate(a: number): void }
  s.globalAlpha = 1; s.fillStyle = BACK; s.fillRect(0, 0, W, H)
  const of = ownerOf(space, sources), { at, step } = space, colours = (look.colours ?? COLOURS).map(rgb)
  // where the stars are, and their middle: the camera follows it (as the old films did), or stays on the middle of space
  const xs: number[] = [], ys: number[] = [], who: number[] = []; let mx = 0, my = 0
  for (let p = 0; p < m.P; p++) { const k = m.source[p]; if (k < 0) continue; const x = at[p * 3] / step, y = at[p * 3 + 1] / step; xs.push(x); ys.push(y); who.push(of[k] ?? 0); mx += x; my += y }
  if (xs.length && look.follow !== false) { mx /= xs.length; my /= xs.length } else { mx = 0; my = 0 }
  const t = look.over > 0 ? smooth(m.tick / look.over) : 1, across = Math.exp(Math.log(look.zoom[0]) + (Math.log(look.zoom[1]) - Math.log(look.zoom[0])) * t), px = Math.min(W, H) / across
  const ci = Math.cos((look.tilt ?? 0) * Math.PI / 180)
  s.save(); s.translate(W / 2, H / 2); s.rotate(-(look.turn ?? 0) * Math.PI / 180)
  // what is lit above the vacuum (the slice's median), faintly: the field the stars make and move in
  if (look.field !== false && m.lit) {
    const lit: number[] = []; for (let p = 0; p < m.P; p++) lit.push(m.lit[p]); const sorted = [...lit].sort((a, b) => a - b), base = sorted[Math.floor(sorted.length / 2)] ?? 0
    let top = 0; for (const v of lit) top = Math.max(top, v - base)
    if (top > 1e-6) { const side = px + .5
      for (let p = 0; p < m.P; p++) { const v = (lit[p] - base) / top; if (v <= .02) continue; const x = (at[p * 3] / step - mx) * px, y = (at[p * 3 + 1] / step - my) * px * ci
        if (Math.abs(x) > W || Math.abs(y) > H) continue; s.globalAlpha = .35 * Math.sqrt(v); s.fillStyle = '#2a5d8a'; s.fillRect(x - side / 2, -y - side * ci / 2, side, side * ci) } }
  }
  // every star: a dot where it stands, brighter where many stand together
  const size = Math.max(1.2, Math.min(6, px * .9)); s.globalAlpha = Math.min(1, .35 + 30 / Math.sqrt(xs.length + 1))
  for (let i = 0; i < xs.length; i++) {
    const x = (xs[i] - mx) * px, y = (ys[i] - my) * px * ci; if (Math.abs(x) > W / 2 + 8 || Math.abs(y) > H / 2 + 8) continue
    const c = colours[who[i] % colours.length]; s.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; s.fillRect(x - size / 2, -y - size / 2, size, size)
  }
  s.restore(); s.globalAlpha = 1
}
