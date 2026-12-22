// Every old picture's own look (session/Looks.ts) paints: each preset with a film look drawn at its first and last frame
// on a canvas that only counts what is drawn, and something is drawn.
import '../server/ray.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Graph } from '../ray/Graph.ts'
import { World } from '../physics/World.ts'
const { PRESETS } = await import('../session/Presets.ts'), { setupOf, usePreset } = await import('../session/Session.ts'), { momentOf } = await import('../session/Runner.ts'), { FILM_SIZE, paintFilm, Remembered } = await import('../session/Looks.ts')
// The heaviest are drawn at their first frame only: their later frames step a hundred thousand stars.
const HEAVY = new Set(['sky', 'formed', 'medium', 'video'])
for (const p of PRESETS.filter(p => p.look?.film)) test(`${p.id} paints`, () => {
  const g = new Graph(); for (const c of usePreset(g, '@a', p)) g.apply(c)
  const setup = setupOf(g, '@a'), w = new World(setup), film = p.look!.film!, [W, H] = FILM_SIZE[film.kind], memory = new Remembered()
  for (const tick of HEAVY.has(film.kind) ? [0] : [0, p.clock?.until ?? 0]) {
    let drawn = 0
    const s = new Proxy({} as Record<string, unknown>, { get: (t, n: string) => n in t ? t[n] : ['fill', 'stroke', 'fillRect', 'fillText', 'strokeRect', 'drawImage'].includes(n) ? () => { drawn++ } : n === 'measureText' ? () => ({ width: 10 }) : n.startsWith('create') ? () => ({ addColorStop() {} }) : () => {}, set: (t, n: string, v) => { t[n] = v; return true } })
    paintFilm(film, s as never, W, H, { space: w.space, moment: { ...momentOf(w), tick }, sources: setup.sources, memory })
    assert.ok(drawn > 0, `something is drawn at frame ${tick}`)
  }
})
