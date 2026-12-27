/*
 * THE STAGE OF AN OLD FILM. A world whose look names one of the old films (session/Looks.ts) is drawn by that film's own
 * painter, at the size the film had, fitted into the stage: so the preset looks as its film did, from the world as it runs.
 */
import type { Space } from '../physics/Space.ts'
import type { SourceSetup } from '../physics/World.ts'
import type { Theory } from '../ray/Program.ts'
import type { Moment } from '../session/Runner.ts'
import { FILM_SIZE, paintFilm, Remembered, type FilmLook, type Ink2D } from '../session/Looks.ts'
import { lawSize, paintLaw, type LawLook } from './LawLooks.ts'

/** A film's size: the old film's, or a law's look's (LawLooks.ts). */
export const filmSize = (look: FilmLook): [number, number] => (look as unknown as LawLook).kind === 'law' ? lawSize(look as unknown as LawLook) : FILM_SIZE[look.kind]

type Area = { x: number, y: number, wide: number, high: number }
export class FilmStage {
  readonly canvas: HTMLCanvasElement
  private memory = new Remembered()
  /** `onto`: draw on another stage's canvas, beside what it drew (the rays and the field side by side, each with its own memory). */
  constructor(onto?: FilmStage) { this.canvas = onto?.canvas ?? document.createElement('canvas') }
  k = 1; x = 0; y = 0
  fit() { this.k = 1; this.x = this.y = 0 }
  draw(look: FilmLook, space: Space, moment: Moment, sources: SourceSetup[], area: Area, ratio: number, wide: number, high: number, theory?: Theory, beside = false) {
    const key = JSON.stringify([look, space.setup, sources]); if (key !== this.memory.key) this.memory.reset(key)
    const { canvas } = this, ctx = canvas.getContext('2d')!; if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high }
    const [W, H] = filmSize(look), s = Math.min(area.wide / W, area.high / H) * this.k, left = area.x - W * s / 2 + this.x, top = area.y - H * s / 2 + this.y
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#08090d'; if (!beside) ctx.fillRect(0, 0, wide, high)
    // each side keeps to its own half
    ctx.save(); ctx.beginPath(); ctx.rect((area.x - area.wide / 2) * ratio, 0, area.wide * ratio, high); ctx.clip()
    ctx.setTransform(s * ratio, 0, 0, s * ratio, left * ratio, top * ratio)
    if ((look as unknown as LawLook).kind === 'law') paintLaw(look as unknown as LawLook, ctx, W, H, { space, moment, sources, memory: this.memory })
    else paintFilm(look, ctx as unknown as Ink2D, W, H, { space, moment, sources, memory: this.memory, theory })
    ctx.restore()
  }
}
