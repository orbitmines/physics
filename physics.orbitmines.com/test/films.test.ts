// The rule films are worlds like any other (session/Films.ts): each opened, run, read as lanes and drawn by the strip painter,
// for as many frames as it shows, with a ray drawn wherever a lane has one.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { read } from '../ray/Program.ts'
import { AS_WRITTEN } from '../physics/World.ts'
import { FILMS } from '../session/Films.ts'
import { History, framesOf } from '../session/Strip.ts'
import { Ink, paint, type PaintLane } from '../session/Paint.ts'
const G = read.theory(readFileSync(new URL('../physics/theories/G.ray', import.meta.url), 'utf8'))
for (const f of FILMS) test(`${f.name}: run and drawn`, () => {
  const strip = f.look!.strip!, theory = { ...G, rules: G.rules.filter(r => f.rules === 'all' || f.rules!.includes(r.id)) }
  const h = new History({ theory, space: f.space!, sources: f.sources ?? [], events: f.events ?? [], readings: AS_WRITTEN, seed: f.seed ?? 1 }, strip), ticks = f.clock?.until ?? 20
  let heads = 0, rays = 0
  for (let k = 0; k < framesOf(strip) * ticks; k += 9) {
    const lane = h.frame(k, ticks) as PaintLane, calls: string[] = []; rays += lane.sides.length
    const s = new Proxy({ width: strip.width, height: strip.height } as Record<string, unknown>, { get: (t, n: string) => n in t ? t[n] : ['begin_path', 'stroke', 'fill'].includes(n) ? (calls.push(n), null) : (...a: unknown[]) => { calls.push(`${n}${JSON.stringify(a)}`); return null } })
    paint(s as never, [[lane, h.last(ticks) as PaintLane]], new Ink({ every: strip.every, top: strip.top }), [0]); heads += calls.filter(c => c === 'fill').length
  }
  assert.ok(rays > 0, 'a ray somewhere'); assert.ok(heads >= rays, 'a head for every ray')
})
