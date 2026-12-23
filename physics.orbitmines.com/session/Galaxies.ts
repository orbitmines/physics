/*
 * THE GALAXY PICTURES (implementation/physics.ray/Galaxies.ray), DRAWN FROM THE RULES AS THEY ARE. Each SPARC galaxy laid
 * from its own gas, disc and bulge; what these rules make of it is what derivations/G.md derives - a body pulls as
 * F = G m m / R² (gravity.newton), and what a body meets it holds and lets go in pairs, so the pull it feels is g with
 * g² = g_N g + g_N a0, g_N the baryons' Newton and a0 the rules' own (Derivation.ts law). The speed a circle needs there is
 * the root of R g. The same panels, the same axes, the same key; the "run" is that law.
 */
import { SPARC, BTFR, GENZEL } from './catalogues/sparc.ts'
import type { Ink2D } from './Looks.ts'
import { LAW } from './Sky.ts'
import type { Law } from '../physics/Carry.ts'

export const A0_DATA = 1.2e-10
const KPC = 3.0856775814913673e19, KMS = 1000, YD = .5, YB = .7, YLIGHT = .3, YHEAVY = .8
export const C = { BACK: '#08090d', FAINT: '#5a5f6e', GRID: 'rgba(120,127,148,0.13)', SEEN: '#eef0f5', MODEL: '#4aa8eb', NEWT: '#eb964a', POINTS: 'rgba(255,255,255,0.70)', FITTED: '#9fd3f5' }
const { curves: T, galaxies: S, names } = SPARC
export const usable = (g: number) => S.Q[g] < 3 && S.Inc[g] >= 30
const rowsOf = new Map<number, number[]>(); T.galaxy.forEach((g, i) => { if (!rowsOf.has(g)) rowsOf.set(g, []); rowsOf.get(g)!.push(i) })
export const rows = (g: number) => rowsOf.get(g) ?? []
/** The baryons' speed at a row, Newton's: gas, disc and bulge at their mass-to-light. */
/**
 * What these rules make of the baryons' pull: a body holds what it meets and lets it go in pairs, g² = g_N g + g_N a0, with a0
 * worked out from the rules' own vacuum (Derivation.ts law: the share of creation it leaves, at its gross growth, a0 = .165 c H0).
 */
let current: Law = LAW
/** The law the panels draw: the session's rules' (Sky.ts lawNow), G's own until it is worked out. Every run is made again when it changes. */
export function useLaw(l: Law) { if (l.G !== current.G || l.a0 !== current.a0) { current = l; runs.clear(); onLaw.forEach(f => f()) } }
export const lawInUse = () => current, onLaw: (() => void)[] = []
const a0k = () => current.a0 ?? 0, a0si = () => a0k() * KMS * KMS / KPC
/** Where the rules' bodies do not pull (G nought or a push), nothing circles: no speed. */
export const heldOf = (gN: number, a0 = a0si()) => current.G > 0 && gN > 0 ? gN * (.5 + Math.sqrt(.25 + a0 / gN)) : 0
/** The speed a circle needs at a row: the baryons' Newton (vbar) held, in km/s. */
const vrun = (i: number, yd = YD, yb = YB) => { const v = vbar(i, yd, yb), R = T.R[i]; return R > 0 ? Math.sqrt(heldOf(v * v / R, a0k()) * R) : v }
export const vbar = (i: number, yd = YD, yb = YB) => Math.sqrt(Math.max(0, T.Vgas[i] * Math.abs(T.Vgas[i]) + yd * T.Vdisk[i] * Math.abs(T.Vdisk[i]) + yb * T.Vbul[i] * Math.abs(T.Vbul[i])))
/**
 * A galaxy run, as these rules have it: at SPARC's own freedoms the speed is the baryons' (v0); with the freedoms fitted - Υ of
 * disc and bulge between .3 and .8, the distance and inclination within twice their errors - the best that law can do, seen as
 * the data would see it (v1). And how far each is off what was measured, an rms in dex.
 */
export type Run = { g: number, v0: number[], v1: number[], rms0: number, rms1: number, yd: number, yb: number, f: number, inc: number }
const runs = new Map<number, Run>()
export function run(g: number): Run {
  const had = runs.get(g); if (had) return had
  const rs = rows(g).filter(i => T.R[i] > 0 && T.Vobs[i] > 0), v0 = rs.map(i => vrun(i)), rms = (v: number[]) => Math.sqrt(v.reduce((a, x, k) => a + Math.log10(x / T.Vobs[rs[k]]) ** 2, 0) / Math.max(1, v.length))
  let best = { e: Infinity, yd: YD, yb: YB, f: 1, inc: S.Inc[g], v: v0 }
  const D = S.D[g], eD = S.e_D[g] || .1 * D, I = S.Inc[g], eI = S.e_Inc[g] || 3
  for (let a = 0; a <= 10; a++) for (let b = 0; b <= 4; b++) for (let c = -2; c <= 2; c++) for (let d = -2; d <= 2; d++) {
    const yd = YLIGHT + (YHEAVY - YLIGHT) * a / 10, yb = YLIGHT + (YHEAVY - YLIGHT) * b / 4, f = Math.max(.2, (D + c * eD) / D), inc = Math.min(89.9, Math.max(5, I + d * eI))
    // at another distance a speed of the baryons goes as its root (mass as D², radius as D); at another inclination the data's own speed goes as 1/sin
    const seen = Math.sin(inc * Math.PI / 180) / Math.sin(I * Math.PI / 180), v = rs.map(i => { const vb = vbar(i, yd, yb) * Math.sqrt(f), R = T.R[i] * f; return Math.sqrt(heldOf(vb * vb / R, a0k()) * R) * seen })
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
  s.strokeStyle = C.NEWT; s.lineWidth = 1; s.setLineDash([5, 4]); line(rs.map(i => vbar(i)))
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
  s.fillText(`each laid from its own gas, disc and bulge and run on these rules (the baryons' Newton, held: g² = g_N g + g_N a₀, a₀ ${a0si().toExponential(2)} m/s² from the rules); all ${percent(sampleOff(false))} off, ${percent(sampleOff(true))} with Υ, D, i fitted`, 22, 44)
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
  // the law the run reads: these rules' (the baryons' pull held, g² = g_N g + g_N a0), and Newton's diagonal
  s.strokeStyle = C.MODEL; s.lineWidth = 2; s.beginPath(); for (let l = XMIN; l <= XMAX + 1e-6; l += .02) { const y = lg(heldOf(10 ** l * A0_DATA)); if (l === XMIN) s.moveTo(X(l), Y(y)); else s.lineTo(X(l), Y(y)) } s.stroke()
  s.strokeStyle = C.NEWT; s.setLineDash([6, 5]); s.beginPath(); s.moveTo(X(Math.max(XMIN, YMIN)), Y(Math.max(XMIN, YMIN))); s.lineTo(X(Math.min(XMAX, YMAX)), Y(Math.min(XMAX, YMAX))); s.stroke(); s.setLineDash([])
  s.strokeStyle = '#1b2130'; s.strokeRect(bx0, by0, bx1 - bx0, by1 - by0)
  const rms = (v: number[]) => Math.sqrt(v.reduce((a, x) => a + x * x, 0) / Math.max(1, v.length))
  s.textAlign = 'left'; s.font = '13px ui-monospace, monospace'; s.fillStyle = C.SEEN; s.fillText('THE RADIAL ACCELERATION RELATION, EVERY GALAXY RUN', bx0, 26)
  s.font = '11px ui-monospace, monospace'; s.fillStyle = C.FAINT; s.fillText(`${radii} radii, ${seenG.size} galaxies: ${percent(rms(spread0))} off in speed at the published Υ, D, i, ${percent(rms(spread1))} fitted (these rules: g² = g_N g + g_N a₀, a₀ ${a0si().toExponential(2)} m/s² from the rules)`, bx0, 44)
  s.fillStyle = 'rgba(238,240,245,0.7)'; s.fillText('■ SPARC at its own freedoms', bx0, H - 22)
  s.fillStyle = C.FITTED; s.fillText('■ the same radii with Υ, D, i fitted', bx0 + 240, H - 22)
  s.fillStyle = C.MODEL; s.fillText('— where the run puts them: the law of these rules', bx0 + 520, H - 22)
  s.fillStyle = C.FAINT; s.textAlign = 'center'; s.fillText('g_baryons / 1.2e-10 m/s²', (bx0 + bx1) / 2, by1 + 34)
}

const G_NEWTON = 6.6743e-11, MSUN = 1.98892e30, C_LIGHT = 299792458, BTFRC = '#cd5c5c', DISCC = '#c98bd4', GALAXY = '#5fd18a', GALAXY_LABEL = '#8ce0a8'
/** Galaxies.along: a label laid along a line, on a patch of the ground so it reads over what is under it. */
function along(s: Ink2D & { translate(x: number, y: number): void, rotate(a: number): void, measureText(t: string): { width: number } }, at: (t: number) => number[], t: number, text: string, colour: string, lift: number, leans: (t: number) => number[]) {
  const p0 = leans(t - .01), p1 = leans(t + .01), c = at(t), angle = Math.atan2(p1[1] - p0[1], p1[0] - p0[0])
  s.save(); s.translate(c[0], c[1]); s.rotate(angle); s.font = '11px ui-monospace, monospace'; s.textAlign = 'center'; s.textBaseline = 'alphabetic'
  const w = s.measureText(text).width; s.fillStyle = C.BACK; s.fillRect(-w / 2 - 4, lift - 9, w + 8, 12); s.fillStyle = colour; s.fillText(text, 0, lift); s.restore()
}
/** Every measured radius, at SPARC's own freedoms: what the baryons give and what is seen. */
function rarPoints() { const unit = KMS * KMS / KPC, out: { gbar: number, gobs: number, g: number, R: number }[] = []; T.galaxy.forEach((g, i) => { if (T.R[i] > 0 && T.Vobs[i] > 0) out.push({ gbar: vbar(i) ** 2 / T.R[i] * unit, gobs: T.Vobs[i] ** 2 / T.R[i] * unit, g, R: T.R[i] }) }); return out }
/**
 * Galaxies.panel, at these rules: every galaxy there could be. A source of any mass, gathered (galaxy.point) or laid as a disc
 * (galaxy.many), is felt at what it delivers - Newton's, derived - so the space of possible galaxies is the diagonal itself,
 * one cell wide, whatever the arrangement; drawn as the old panel drew its space, against everything that was measured.
 */
export function spacePanel(s0: Ink2D, W: number, H: number, title: string) {
  const s = s0 as Parameters<typeof along>[0]
  s.globalAlpha = 1; s.fillStyle = C.BACK; s.fillRect(0, 0, W, H); s.font = '12px ui-monospace, monospace'
  const bx0 = 92, bx1 = W - 26, by0 = 82, by1 = H - 132, XMIN = -4, XMAX = 3, YMIN = -3, YMAX = 3
  const X = (l: number) => bx0 + (l - XMIN) / (XMAX - XMIN) * (bx1 - bx0), Y = (l: number) => by1 - (l - YMIN) / (YMAX - YMIN) * (by1 - by0)
  s.strokeStyle = C.GRID; s.lineWidth = 1; s.fillStyle = C.FAINT; s.textAlign = 'center'; decades(s, X, Y, [bx0, by0, bx1, by1], [XMIN, XMAX, YMIN, YMAX], 17)
  // Tully-Fisher: each galaxy a line parallel to the deep asymptote, fading out where the relation stops applying
  const implied = BTFR.Vf.map((v, i) => [v, BTFR.logMb[i]]).filter(([v, m]) => v > 0 && m > 0).map(([v, m]) => Math.log10((v * 1000) ** 4 / (G_NEWTON * 10 ** m * MSUN) / A0_DATA)).sort((a, b) => a - b), med = implied[Math.floor(implied.length / 2)] ?? 0
  s.lineWidth = 1; for (const o of implied) { const g = (s as unknown as CanvasRenderingContext2D).createLinearGradient?.(X(XMIN), 0, X(.2), 0); if (g) { g.addColorStop(0, 'rgba(205,92,92,0.62)'); g.addColorStop(.62, 'rgba(205,92,92,0.40)'); g.addColorStop(1, 'rgba(205,92,92,0)'); s.strokeStyle = g } else s.strokeStyle = 'rgba(205,92,92,0.4)'; s.beginPath(); s.moveTo(X(XMIN), Y(.5 * (XMIN + o))); s.lineTo(X(.2), Y(.5 * (.2 + o))); s.stroke() }
  // where these rules say galaxies are: on the held law's line, a cell of the old space's grid (a twentieth of a decade) wide
  const cell = .05, wpx = cell / (XMAX - XMIN) * (bx1 - bx0), hpx = cell / (YMAX - YMIN) * (by1 - by0), law = (l: number) => Math.log10(heldOf(10 ** l * A0_DATA) / A0_DATA)
  for (let l = XMIN; l <= XMAX; l += cell) { const y = law(l); if (y < YMIN || y > YMAX) continue; const t = (y - YMIN) / (YMAX - YMIN), k = .6 + .4 * t; s.fillStyle = `rgba(${Math.round(86 * k)},${Math.round(168 * k)},${Math.round(235 * k)},${(.38 + .47 * t).toFixed(3)})`; s.fillRect(X(l) - wpx / 2, Y(y) - hpx / 2, wpx + 1, hpx + 1) }
  const pts = rarPoints(); s.fillStyle = C.POINTS; let inside = 0
  for (const q of pts) { const lx = Math.log10(q.gbar / A0_DATA), ly = Math.log10(q.gobs / A0_DATA), px = X(lx), py = Y(ly); if (Math.abs(ly - law(lx)) <= cell) inside++; if (px < bx0 || px > bx1 || py < by0 || py > by1) continue; s.fillRect(px - .7, py - .7, 1.4, 1.4) }
  const best = new Map<number, typeof pts[0]>(); for (const q of pts) { const h = best.get(q.g); if (!h || q.R > h.R) best.set(q.g, q) }
  for (const q of best.values()) { const px = X(Math.log10(q.gbar / A0_DATA)), py = Y(Math.log10(q.gobs / A0_DATA)); if (px < bx0 || px > bx1 || py < by0 || py > by1) continue; s.beginPath(); s.arc(px, py, 2.6, 0, 7); s.fillStyle = GALAXY; s.fill(); s.strokeStyle = 'rgba(8,9,13,0.85)'; s.lineWidth = .9; s.stroke() }
  const n0 = Math.max(XMIN, YMIN), n1 = Math.min(XMAX, YMAX)
  s.strokeStyle = C.NEWT; s.lineWidth = 1.5; s.setLineDash([6, 5]); s.beginPath(); s.moveTo(X(n0), Y(n0)); s.lineTo(X(n1), Y(n1)); s.stroke(); s.setLineDash([])
  s.strokeStyle = BTFRC; s.lineWidth = 1.5; s.setLineDash([2, 4]); s.beginPath(); for (let l = XMIN; l <= XMAX + 1e-6; l += .05) { if (l === XMIN) s.moveTo(X(l), Y(.5 * l)); else s.lineTo(X(l), Y(.5 * l)) } s.stroke(); s.setLineDash([])
  s.strokeStyle = C.MODEL; s.lineWidth = 3; s.beginPath(); for (let l = XMIN; l <= XMAX + 1e-6; l += .02) { if (l === XMIN) s.moveTo(X(l), Y(law(l))); else s.lineTo(X(l), Y(law(l))) } s.stroke()
  const arrival = (i: number) => G_NEWTON * GENZEL.Mb[i] * 1e11 * MSUN / (GENZEL.Re[i] * KPC) ** 2, felt = (i: number) => GENZEL.fDM[i] < 1 ? arrival(i) / (1 - GENZEL.fDM[i]) : NaN
  GENZEL.names.forEach((_, i) => { s.fillStyle = DISCC; s.beginPath(); s.arc(X(Math.log10(arrival(i) / A0_DATA)), Y(Math.log10(felt(i) / A0_DATA)), 4, 0, 7); s.fill(); s.strokeStyle = C.BACK; s.lineWidth = 1.2; s.stroke() })
  s.strokeStyle = '#1b2130'; s.lineWidth = 1; s.strokeRect(bx0, by0, bx1 - bx0, by1 - by0)
  s.textAlign = 'left'; s.fillStyle = C.SEEN; s.font = '13px ui-monospace, monospace'; s.fillText(title, bx0, 26)
  s.font = '11px ui-monospace, monospace'; s.fillStyle = C.FAINT
  s.fillText(`these rules: what a body delivers, held - g² = g_N g + g_N a₀, a₀ ${a0si().toExponential(2)} m/s² from the rules; data in 1.2e-10 — ${(100 * inside / pts.length).toFixed(1)}% of SPARC inside the space`, bx0, 41)
  let vv = 0; const c2 = C_LIGHT * C_LIGHT; for (const q of pts) vv = Math.max(vv, q.gobs * q.R * KPC / c2); GENZEL.names.forEach((_, i) => { vv = Math.max(vv, arrival(i) * GENZEL.Re[i] * KPC / c2) })
  const dex = Math.log10(1 + vv); s.fillText(`GR is the same line: largest v²/c² here ${vv.toExponential(1)}, so at most ${dex.toExponential(1)} dex off the diagonal — ${(dex / (XMAX - XMIN) * (bx1 - bx0)).toExponential(1)} px of a 1.5 px line`, bx0, 55)
  const diagonal = (t: number) => [X(t), Y(t)], tully = (t: number) => [X(t), Y(.5 * (t + med))], deep = (t: number) => [X(t), Y(.5 * t)]
  along(s, diagonal, -2.2, 'Newton + GR', C.NEWT, -9, diagonal)
  along(s, diagonal, -1.15, 'SPARC mass models', '#ffffff', -24, diagonal)
  const gs = [...best.values()].map(q => Math.log10(q.gbar / A0_DATA)).sort((a, b) => a - b); along(s, diagonal, gs[Math.floor(gs.length * .25)], 'SPARC galaxy sample', GALAXY_LABEL, 34, diagonal)
  along(s, tully, -3.05, 'Tully–Fisher', BTFRC, -9, tully)
  const held = (t: number) => [X(t), Y(law(t))]; along(s, held, -3.3, 'G: every galaxy, run', C.MODEL, 14, held)
  along(s, deep, 2.0, 'deep limit  g = √(g_N a₀)', BTFRC, 11, deep)
  // the key
  s.font = '10px ui-monospace, monospace'; s.textAlign = 'left'; s.fillStyle = C.FAINT; s.fillText('coloured by the fewest freedoms that reach a cell:  ', bx0, by0 - 8)
  s.fillStyle = 'rgb(86,168,235)'; s.fillText('■ the source as it starts 100%', bx0 + 330, by0 - 8)
  const keys: [string, string][] = [['■ SPARC mass models (Table2.mrt) - every measured radius (borrowed)', C.POINTS], ['■ SPARC galaxy sample (Table1.mrt) - each at its outermost radius (borrowed)', GALAXY], ['■ Tully-Fisher (Lelli+2019): a line each, (a₀ = v⁴/GM), median at 0.5 dex', BTFRC], ['■ Genzel high-z discs (borrowed)', DISCC]]
  keys.forEach(([t, c], k) => { s.fillStyle = c; s.fillText(t, bx0, by1 + 50 + 14 * k) })
}
