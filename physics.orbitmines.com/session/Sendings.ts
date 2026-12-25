// What a hydrogen nucleus sends over its period, drawn as a clock (gen/orbitals.ts, session/OrbitalSending.ts).
//
// The sending S is solved from how the rules carry one tick's sending, and only about five of its twenty numbers reach the field:
// each tone of the period (the fundamental, P ticks a turn, and its octave, P/2) leaves the nucleus as one damped wave rolling
// out, and everything finer the field smears away. Held to those two tones, S fits every state as well as the free twenty do
// (gen/orbitals.ts prints both). So a state's sending is one closed shape round the clock: r(θ) = 1 + a T(θ), the period's
// fundamental and octave - a limaçon-like loop - turned to where its tones crest. States with a radial node send their crest
// just before the field is read (the top); states with none send it about a third of a period earlier.
//
// The clock: a period once round, clockwise from the top, a tick a step; the top is the tick the picture is taken (the strobe).
// Warm where the nucleus sends +, cool where it sends -, as bright as it sends.
import { SENDING } from './OrbitalSending.ts'
import { STATES } from './Orbitals.ts'

export type SendingsLook = { kind: 'sendings' }
const BACK = '#08090d'
/** + warm and - cool, as bright as |v| of one (Orbital.ts signed). */
export const tint = (v: number, a = 1) => { const e = Math.pow(Math.min(1, Math.abs(v)), .5); const c = v >= 0 ? [8 + 247 * e, 9 + 150 * e, 13 + 80 * e] : [8 + 60 * e, 9 + 140 * e, 13 + 242 * e]; return `rgba(${c.map(Math.round).join(',')},${a})` }
/** Angle on the clock of phase φ (in ticks, 0..P): clockwise from the top. */
const angle = (phi: number, P: number) => -Math.PI / 2 + 2 * Math.PI * phi / P
/** The two tones at phase φ: sent at phase φ is read at the strobe lag = P - φ ticks later. k = 0 both, 1 the fundamental, 2 the octave. */
export function tone(T: number[], P: number, phi: number, k: 0 | 1 | 2 = 0) {
  const lag = P - phi, w = 2 * Math.PI / P, one = T[1] * Math.cos(w * lag) + T[2] * Math.sin(w * lag), two = T[3] * Math.cos(2 * w * lag) + T[4] * Math.sin(2 * w * lag)
  return k === 1 ? one : k === 2 ? two : T[0] + one + two
}
/** A ring of wedges from r0 to r1, value(φ) at each of `n` steps round. */
export function ring(s: CanvasRenderingContext2D, x: number, y: number, r0: number, r1: number, P: number, n: number, value: (phi: number) => number, gap = 0) {
  for (let i = 0; i < n; i++) { const a0 = angle(i / n * P, P) + gap, a1 = angle((i + 1) / n * P, P) - gap + (gap ? 0 : .004)
    s.fillStyle = tint(value((i + .5) / n * P)); s.beginPath(); s.arc(x, y, r1, a0, a1); s.arc(x, y, r0, a1, a0, true); s.closePath(); s.fill() }
}
/** The hand, at phase φ, and the notch at the top where the picture is taken. */
export function hand(s: CanvasRenderingContext2D, x: number, y: number, r: number, P: number, phi: number, width = 3) {
  const a = angle(phi, P); s.strokeStyle = 'rgba(238,240,245,.9)'; s.lineWidth = width; s.lineCap = 'round'
  s.beginPath(); s.moveTo(x, y); s.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); s.stroke()
  s.fillStyle = 'rgba(238,240,245,.9)'; s.beginPath(); s.moveTo(x, y - r - 2 * width); s.lineTo(x - 2.2 * width, y - r - 6 * width); s.lineTo(x + 2.2 * width, y - r - 6 * width); s.closePath(); s.fill()
}
/** The sending as its shape: r(θ) = R (1 + .5 T(θ)), filled warm and cool by the sign it sends there (one path, a conic fill), over a faint circle where it sends nothing. */
export function rosette(s: CanvasRenderingContext2D, x: number, y: number, R: number, T: number[], P: number, n = 360) {
  s.strokeStyle = 'rgba(238,240,245,.10)'; s.lineWidth = 1; s.beginPath(); s.arc(x, y, R, 0, 2 * Math.PI); s.stroke()
  const fill = s.createConicGradient(-Math.PI / 2, x, y); for (let i = 0; i <= 120; i++) fill.addColorStop(i / 120, tint(tone(T, P, i / 120 * P)))
  s.fillStyle = fill; s.beginPath()
  for (let i = 0; i <= n; i++) { const phi = i / n * P, a = angle(phi, P), r = R * (1 + .5 * tone(T, P, phi)); if (i) s.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); else s.moveTo(x + r * Math.cos(a), y + r * Math.sin(a)) }
  s.closePath(); s.fill()
}

/** All twelve states' sendings as their two-tone shapes: a row for each n, a column for each l (m beside its l), hands going round together. */
export function paintSendings(_look: SendingsLook, s: CanvasRenderingContext2D, W: number, H: number, tick: number) {
  s.fillStyle = BACK; s.fillRect(0, 0, W, H)
  const rows = [1, 2, 3, 4], cols = (n: number) => STATES.filter(([k]) => k === n), most = Math.max(...rows.map(n => cols(n).length))
  const cell = Math.min(H / rows.length, W / (most + 1)), R = cell * .26
  for (const n of rows) cols(n).forEach(([, l, m], i) => {
    const o = SENDING[`${n},${l},${m}`]; if (!o?.T) return
    const x = W / 2 + (i - (most - 1) / 2) * cell * 1.25, y = (n - .5) * H / rows.length
    rosette(s, x, y, R, o.T, o.P)
    hand(s, x, y, R * 1.55, o.P, tick % o.P, 1.6)
  })
}
