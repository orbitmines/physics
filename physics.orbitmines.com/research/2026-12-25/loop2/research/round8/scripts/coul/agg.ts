// Coulomb on the aggregate: B held at +R/2 (+,+), A at -R/2 charge ±1. Per 10 ticks at the plateau: the point's push rate along x, and
// the heading (Σ rays · way) of every ray within R_d of B, and its rate. Odd part = (like - unlike)/2.
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/res-q/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const theory = read.theory(readFileSync('Q.ray', 'utf8')), L = +(process.env.L ?? 20), R = +(process.env.R ?? 6), b = process.env.B ?? '.1', RD = [2, 3, 5]
const go = (qa: string | null) => { const a = -Math.floor(R / 2), c = a + R
  const sources: any[] = [{ name: 'B', points: { at: [`${c},0,0`] }, bright: b, polarity: '1', charge: '1' }]
  if (qa !== null) sources.unshift({ name: 'A', points: { at: [`${a},0,0`] }, bright: b, polarity: '1', charge: qa })
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['open', 'open', 'open'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources } as any)
  const f: any = new Field(w, true), k = qa !== null ? 3 : 0, P = () => w.of.momentum[k] + f.of.push[k], s = w.space, W = s.W
  const sp = Object.keys(f.of).filter(x => /^f\d+$/.test(x)), B = s.index(`${c},0,0`)
  const H = () => RD.map(rd => { let h = 0; for (let n = 0; n < s.P; n++) { const dx = s.at[n * 3] - c, dy = s.at[n * 3 + 1], dz = s.at[n * 3 + 2]; if (dx * dx + dy * dy + dz * dz > rd * rd) continue
    for (let d = 0; d < W; d++) { let o = 0; for (const x of sp) o += f.of[x][n * W + d]; const ox = s.offset[d * 3], m = Math.hypot(ox, s.offset[d * 3 + 1], s.offset[d * 3 + 2]) || 1; h += o * ox / m } } return h })
  f.run(60); let p0 = P(), h0 = H(); const rows: any[] = []
  for (let t = 0; t < 4; t++) { f.run(10); const p = P(), h = H(); rows.push({ dp: (p - p0) / 10, H: h, dH: h.map((v, i) => (v - h0[i]) / 10) }); p0 = p; h0 = h }
  return rows.at(-1) }
const al = go(null), li = go('1'), un = go('-1')
const sub = (x: any) => ({ dp: x.dp - al.dp, H: x.H.map((v: number, i: number) => v - al.H[i]), dH: x.dH })
const L1 = sub(li), U1 = sub(un)
console.log(JSON.stringify({ R, b: +b, RD, alone: al, oddPoint: (L1.dp - U1.dp) / 2, evenPoint: (L1.dp + U1.dp) / 2, oddH: L1.H.map((v: number, i: number) => (v - U1.H[i]) / 2), evenH: L1.H.map((v: number, i: number) => (v + U1.H[i]) / 2), dHlike: li.dH, dHunlike: un.dH }))
