/*
 * THE GALAXY PICTURES (implementation/physics.ray/Galaxies.ray), DRAWN FROM THE RULES AS THEY ARE. Each SPARC galaxy laid
 * from its own gas, disc and bulge; what these rules make of it is what derivations/G.md derives - a body pulls as
 * F = G m m / R² (gravity.newton), so a galaxy's pull at a radius is what its baryons give, Newton's, and the speed a
 * circle needs there is the root of R g. The same panels, the same axes, the same key; the "run" is that law.
 */
import { SPARC } from './catalogues/sparc.ts'
import type { Ink2D } from './Looks.ts'

export const A0_DATA = 1.2e-10
const KPC = 3.0856775814913673e19, KMS = 1000, YD = .5, YB = .7, YLIGHT = .3, YHEAVY = .8
export const C = { BACK: '#08090d', FAINT: '#5a5f6e', GRID: 'rgba(120,127,148,0.13)', SEEN: '#eef0f5', MODEL: '#4aa8eb', NEWT: '#eb964a', POINTS: 'rgba(255,255,255,0.70)', FITTED: '#9fd3f5' }
const { curves: T, galaxies: S, names } = SPARC
export const usable = (g: number) => S.Q[g] < 3 && S.Inc[g] >= 30
const rowsOf = new Map<number, number[]>(); T.galaxy.forEach((g, i) => { if (!rowsOf.has(g)) rowsOf.set(g, []); rowsOf.get(g)!.push(i) })
export const rows = (g: number) => rowsOf.get(g) ?? []
/** The baryons' speed at a row, Newton's: gas, disc and bulge at their mass-to-light. */
const vbar = (i: number, yd = YD, yb = YB) => Math.sqrt(Math.max(0, T.Vgas[i] * Math.abs(T.Vgas[i]) + yd * T.Vdisk[i] * Math.abs(T.Vdisk[i]) + yb * T.Vbul[i] * Math.abs(T.Vbul[i])))
/**
 * A galaxy run, as these rules have it: at SPARC's own freedoms the speed is the baryons' (v0); with the freedoms fitted - Υ of
 * disc and bulge between .3 and .8, the distance and inclination within twice their errors - the best that law can do, seen as
 * the data would see it (v1). And how far each is off what was measured, an rms in dex.
 */
export type Run = { g: number, v0: number[], v1: number[], rms0: number, rms1: number, yd: number, yb: number, f: number, inc: number }
const runs = new Map<number, Run>()
export function run(g: number): Run {
  const had = runs.get(g); if (had) return had
  const rs = rows(g).filter(i => T.R[i] > 0 && T.Vobs[i] > 0), v0 = rs.map(i => vbar(i)), rms = (v: number[]) => Math.sqrt(v.reduce((a, x, k) => a + Math.log10(x / T.Vobs[rs[k]]) ** 2, 0) / Math.max(1, v.length))
  let best = { e: Infinity, yd: YD, yb: YB, f: 1, inc: S.Inc[g], v: v0 }
  const D = S.D[g], eD = S.e_D[g] || .1 * D, I = S.Inc[g], eI = S.e_Inc[g] || 3
  for (let a = 0; a <= 10; a++) for (let b = 0; b <= 4; b++) for (let c = -2; c <= 2; c++) for (let d = -2; d <= 2; d++) {
    const yd = YLIGHT + (YHEAVY - YLIGHT) * a / 10, yb = YLIGHT + (YHEAVY - YLIGHT) * b / 4, f = Math.max(.2, (D + c * eD) / D), inc = Math.min(89.9, Math.max(5, I + d * eI))
    // at another distance a speed of the baryons goes as its root (mass as D², radius as D); at another inclination the data's own speed goes as 1/sin
    const seen = Math.sin(inc * Math.PI / 180) / Math.sin(I * Math.PI / 180), v = rs.map(i => vbar(i, yd, yb) * Math.sqrt(f) * seen)
    const e = rms(v); if (e < best.e) best = { e, yd, yb, f, inc, v }
  }
  const out: Run = { g, v0, v1: best.v, rms0: rms(v0), rms1: best.e, yd: best.yd, yb: best.yb, f: best.f, inc: best.inc }
  runs.set(g, out); return out
}
const percent = (dex: number) => Number.isFinite(dex) ? `${(100 * (10 ** dex - 1)).toFixed(0)}%` : '—'
/** Galaxies.pick: the widest span of speeds the sample has, taken evenly. */
export function pick(want: number) {
  const counts = new Map<number, number>(), tops = new Map<number, number>()
  T.galaxy.forEach((g, i) => { if (usable(g) && T.R[i] > 0 && T.Vobs[i] > 0) counts.set(g, (counts.get(g) ?? 0) + 1); tops.set(g, Math.max(tops.get(g) ?? 0, T.Vobs[i])) })
  const sorted = names.map((_, g) => g).filter(g => (counts.get(g) ?? 0) >= 12).sort((a, b) => tops.get(a)! - tops.get(b)!)
  return Array.from({ length: want }, (_, k) => sorted[Math.round((sorted.length - 1) * k / (want - 1))])
}
function sampleOff(fitted: boolean) { let s = 0, m = 0; names.forEach((_, g) => { if (!usable(g)) return; const r = run(g), rs = rows(g).filter(i => T.R[i] > 0 && T.Vobs[i] > 0); rs.forEach((i, k) => { const v = (fitted ? r.v1 : r.v0)[k]; if (v > 0) { s += Math.log10(v / T.Vobs[i]) ** 2; m++ } }) }); return m ? Math.sqrt(s / m) : NaN }

/** Galaxies.curve_box: one galaxy's curve in a box. */
export function curveBox(s: Ink2D, g: number, bx0: number, by0: number, bx1: number, by1: number) {
  const rs = rows(g).filter(i => T.R[i] > 0 && T.Vobs[i] > 0), r = run(g)
  let top = 0, reach = 0; rs.forEach(i => { top = Math.max(top, T.Vobs[i] + T.e_Vobs[i]); reach = Math.max(reach, T.R[i]) }); top *= 1.15; reach *= 1.05
  const X = (x: number) => bx0 + x / reach * (bx1 - bx0), Y = (v: number) => by1 - v / top * (by1 - by0)
  s.strokeStyle = C.GRID; s.lineWidth = 1; s.strokeRect(bx0, by0, bx1 - bx0, by1 - by0)
  const line = (v: number[]) => { s.beginPath(); rs.forEach((i, k) => { const p = [X(T.R[i]), Y(Math.min(v[k], top))]; if (k) s.lineTo(p[0], p[1]); else s.moveTo(p[0], p[1]) }); s.stroke() }
  s.strokeStyle = C.NEWT; s.lineWidth = 1; s.setLineDash([5, 4]); line(r.v0)
  s.setLineDash([3, 3]); s.strokeStyle = C.FITTED; line(r.v1); s.setLineDash([])
  s.strokeStyle = C.MODEL; s.lineWidth = 2; line(r.v0)
  // the tracers: a star set circling on that field goes round at the speed the circle needs
  s.strokeStyle = C.MODEL; s.lineWidth = 1; rs.forEach((i, k) => { s.beginPath(); s.arc(X(T.R[i]), Y(Math.min(r.v0[k], top)), 2.4, 0, 7); s.stroke() })
  s.strokeStyle = C.POINTS; s.fillStyle = C.POINTS
  rs.forEach(i => { const px = X(T.R[i]); s.beginPath(); s.moveTo(px, Y(T.Vobs[i] - T.e_Vobs[i])); s.lineTo(px, Y(Math.min(T.Vobs[i] + T.e_Vobs[i], top))); s.stroke(); s.fillRect(px - 1.4, Y(T.Vobs[i]) - 1.4, 2.8, 2.8) })
  s.font = '10px ui-monospace, monospace'; s.textAlign = 'left'; s.fillStyle = C.SEEN; s.fillText(names[g], bx0 + 4, by0 + 12)
  const off0 = `${percent(r.rms0)} off`; s.fillStyle = C.MODEL; s.fillText(off0, bx0 + 4, by0 + 24); s.fillStyle = C.FITTED; s.fillText(`${percent(r.rms1)} fitted`, bx0 + 4 + (off0.length + 2) * 6, by0 + 24)
  s.fillStyle = C.FAINT; s.fillText(top.toFixed(0), bx0 - 32, by0 + 8); s.fillText('0', bx0 - 32, by1); s.textAlign = 'right'; s.fillText(`${reach.toFixed(0)} kpc`, bx1, by1 + 14); s.textAlign = 'left'
}
export function curveKey(s: Ink2D, y: number) {
  s.font = '11px ui-monospace, monospace'; s.textAlign = 'left'
  s.fillStyle = C.POINTS; s.fillText('■ measured (SPARC, borrowed)', 22, y)
  s.fillStyle = C.MODEL; s.fillText('— run, SPARC\'s own Υ, D, i   ○ its tracers', 232, y)
  s.fillStyle = C.FITTED; s.fillText('-- run, the data\'s freedoms fitted', 560, y)
  s.fillStyle = C.NEWT; s.fillText('-- Newton', 820, y)
}
/** Galaxies.curves_panel: twelve galaxies across the sample. */
export function curvesPanel(s: Ink2D, W: number, H: number) {
  s.globalAlpha = 1; s.fillStyle = C.BACK; s.fillRect(0, 0, W, H)
  s.font = '13px ui-monospace, monospace'; s.fillStyle = C.SEEN; s.textAlign = 'left'; s.fillText('ROTATION CURVES, EACH GALAXY RUN', 22, 26)
  s.font = '11px ui-monospace, monospace'; s.fillStyle = C.FAINT
  s.fillText(`each laid from its own gas, disc and bulge and run on these rules (Newton, derivations/G.md); all ${percent(sampleOff(false))} off, ${percent(sampleOff(true))} with Υ, D, i fitted`, 22, 44)
  const cols = 4, rowsN = 3, picked = pick(cols * rowsN), w = (W - 44) / cols, h = (H - 96) / rowsN
  picked.forEach((g, k) => { const col = k % cols, row = Math.floor(k / cols), ox = 22 + col * w, oy = 62 + row * h; curveBox(s, g, ox + 34, oy + 16, ox + w - 10, oy + h - 26) })
  curveKey(s, H - 16)
}
function decades(s: Ink2D, X: (l: number) => number, Y: (l: number) => number, box: number[], span: number[], under: number) {
  for (let l = span[0]; l <= span[1]; l++) { s.beginPath(); s.moveTo(X(l), box[1]); s.lineTo(X(l), box[3]); s.stroke(); s.fillText(`10^${l}`, X(l), box[3] + under) }
  s.textAlign = 'right'; for (let l = span[2]; l <= span[3]; l++) { s.beginPath(); s.moveTo(box[0], Y(l)); s.lineTo(box[2], Y(l)); s.stroke(); s.fillText(`10^${l}`, box[0] - 8, Y(l) + 4) }
}
/** Galaxies.rar_panel: every galaxy run at every measured radius. */
export function rarPanel(s: Ink2D, W: number, H: number) {
  s.globalAlpha = 1; s.fillStyle = C.BACK; s.fillRect(0, 0, W, H)
  const bx0 = 92, bx1 = W - 26, by0 = 70, by1 = H - 80, XMIN = -4, XMAX = 2, YMIN = -3, YMAX = 2
  const X = (l: number) => bx0 + (l - XMIN) / (XMAX - XMIN) * (bx1 - bx0), Y = (l: number) => by1 - (l - YMIN) / (YMAX - YMIN) * (by1 - by0)
  s.strokeStyle = C.GRID; s.lineWidth = 1; s.fillStyle = C.FAINT; s.font = '11px ui-monospace, monospace'; s.textAlign = 'center'
  decades(s, X, Y, [bx0, by0, bx1, by1], [XMIN, XMAX, YMIN, YMAX], 16)
  const lg = (v: number) => Math.log10(v / A0_DATA), unit = KMS * KMS / KPC, spread0: number[] = [], spread1: number[] = []; let radii = 0; const seenG = new Set<number>()
  names.forEach((_, g) => {
    if (!usable(g)) return; const r = run(g), rs = rows(g).filter(i => T.R[i] > 0 && T.Vobs[i] > 0), I = S.Inc[g]
    rs.forEach((i, k) => {
      const R = T.R[i], V = T.Vobs[i], gbar0 = vbar(i) ** 2 / R * unit, gbar1 = vbar(i, r.yd, r.yb) ** 2 / R * unit, sn = Math.sin(I * Math.PI / 180) / Math.sin(r.inc * Math.PI / 180)
      const gobs0 = V * V / R * unit, gobs1 = (V * sn) ** 2 / (R * r.f) * unit
      if (gbar0 > 0 && gbar1 > 0) {
        s.fillStyle = 'rgba(238,240,245,0.35)'; s.fillRect(X(lg(gbar0)) - .7, Y(lg(gobs0)) - .7, 1.4, 1.4)
        s.fillStyle = 'rgba(159,211,245,0.8)'; s.fillRect(X(lg(gbar1)) - .8, Y(lg(gobs1)) - .8, 1.6, 1.6)
        spread0.push(Math.log10(r.v0[k] / V)); spread1.push(Math.log10(r.v1[k] / V)); radii++; seenG.add(g)
      }
    })
  })
  // the law the run reads: these rules' (Newton, g = g_bar), and Newton - the same line
  s.strokeStyle = C.MODEL; s.lineWidth = 2; s.beginPath(); s.moveTo(X(Math.max(XMIN, YMIN)), Y(Math.max(XMIN, YMIN))); s.lineTo(X(Math.min(XMAX, YMAX)), Y(Math.min(XMAX, YMAX))); s.stroke()
  s.strokeStyle = C.NEWT; s.setLineDash([6, 5]); s.beginPath(); s.moveTo(X(Math.max(XMIN, YMIN)), Y(Math.max(XMIN, YMIN))); s.lineTo(X(Math.min(XMAX, YMAX)), Y(Math.min(XMAX, YMAX))); s.stroke(); s.setLineDash([])
  s.strokeStyle = '#1b2130'; s.strokeRect(bx0, by0, bx1 - bx0, by1 - by0)
  const rms = (v: number[]) => Math.sqrt(v.reduce((a, x) => a + x * x, 0) / Math.max(1, v.length))
  s.textAlign = 'left'; s.font = '13px ui-monospace, monospace'; s.fillStyle = C.SEEN; s.fillText('THE RADIAL ACCELERATION RELATION, EVERY GALAXY RUN', bx0, 26)
  s.font = '11px ui-monospace, monospace'; s.fillStyle = C.FAINT; s.fillText(`${radii} radii, ${seenG.size} galaxies: ${percent(rms(spread0))} off in speed at the published Υ, D, i, ${percent(rms(spread1))} fitted (these rules: Newton, no a₀)`, bx0, 44)
  s.fillStyle = 'rgba(238,240,245,0.7)'; s.fillText('■ SPARC at its own freedoms', bx0, H - 22)
  s.fillStyle = C.FITTED; s.fillText('■ the same radii with Υ, D, i fitted', bx0 + 240, H - 22)
  s.fillStyle = C.MODEL; s.fillText('— where the run puts them: the law of these rules', bx0 + 520, H - 22)
  s.fillStyle = C.FAINT; s.textAlign = 'center'; s.fillText('g_baryons / 1.2e-10 m/s²', (bx0 + bx1) / 2, by1 + 34)
}
