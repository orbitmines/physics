/*
 * THE STAGE OF AN OLD FILM. A world whose look names one of the old films (session/Looks.ts) is drawn by that film's own
 * painter, at the size the film had, fitted into the stage: so the preset looks as its film did, from the world as it runs.
 */
import type { Space } from '../physics/Space.ts'
import type { SourceSetup } from '../physics/World.ts'
import type { Theory } from '../ray/Program.ts'
import type { Moment } from '../session/Runner.ts'
import { FILM_SIZE, paintFilm, Remembered, type FilmLook, type Ink2D } from '../session/Looks.ts'

type Area = { x: number, y: number, wide: number, high: number }
export class FilmStage {
  readonly canvas = document.createElement('canvas')
  private memory = new Remembered()
  k = 1; x = 0; y = 0
  fit() { this.k = 1; this.x = this.y = 0 }
  draw(look: FilmLook, space: Space, moment: Moment, sources: SourceSetup[], area: Area, ratio: number, wide: number, high: number, theory?: Theory) {
    const key = JSON.stringify([look, space.setup, sources]); if (key !== this.memory.key) this.memory.reset(key)
    const { canvas } = this, ctx = canvas.getContext('2d')!; if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high }
    const [W, H] = FILM_SIZE[look.kind], s = Math.min(area.wide / W, area.high / H) * this.k, left = area.x - W * s / 2 + this.x, top = area.y - H * s / 2 + this.y
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#08090d'; ctx.fillRect(0, 0, wide, high)
    ctx.setTransform(s * ratio, 0, 0, s * ratio, left * ratio, top * ratio)
    paintFilm(look, ctx as unknown as Ink2D, W, H, { space, moment, sources, memory: this.memory, theory })
  }
}
