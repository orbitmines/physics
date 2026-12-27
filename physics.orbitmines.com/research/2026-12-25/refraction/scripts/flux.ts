// Dim-mass heading flux and isotropy per /t reading (env TREAD), on the field: G, EVEN24 box L open, a held body b B at the origin
// against a body-less twin. Whole-shell radial heading excess at R = round(|x|) (1/R^2 density = the same total at every R), and the
// per-point excess x R^2 in cones of 12 deg round the axes, the face diagonals and the body diagonals (isotropy), at ticks T.
import { readFileSync, writeFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed', { read } = await import(E + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(E + '/physics/World.ts'), { Field } = await import(E + '/physics/Field.ts')
const theory = read.theory(readFileSync(E + '/physics/theories/G.ray', 'utf8'))
const L = +(process.env.L ?? 40), T = (process.env.T ?? '80,120,160').split(',').map(Number), B = process.env.B ?? '.1', RMAX = +(process.env.RMAX ?? 22)
const mk = (src: boolean) => { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['open', 'open', 'open'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources: src ? [{ name: 'A', points: { at: ['0,0,0'] }, bright: B }] : [] } as any); return new Field(w, true) as any }
const A = mk(true), Z = mk(false), s = A.world.space, W = s.W, P = s.P, K = A.species.length
const dirs: Record<string, number[][]> = { axis: [], face: [], body: [] }
for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const c of [-1, 0, 1]) { const n = Math.abs(a) + Math.abs(b) + Math.abs(c); if (!n) continue; const l = Math.hypot(a, b, c); dirs[n === 1 ? 'axis' : n === 2 ? 'face' : 'body'].push([a / l, b / l, c / l]) }
const cone = Math.cos(12 * Math.PI / 180)
let t = 0; const out: any[] = []
for (const tt of T) { A.run(tt - t); Z.run(tt - t); t = tt
  const sh: Record<number, number> = {}, iso: Record<string, Record<number, [number, number]>> = { axis: {}, face: {}, body: {} }; let lit = 0, nl = 0
  for (let n = 0; n < P; n++) { const x = s.at[n * 3], y = s.at[n * 3 + 1], z = s.at[n * 3 + 2], R = Math.hypot(x, y, z)
    let e = 0, l = 0; for (let d = 0; d < W; d++) { const r = n * W + d; let q = 0; for (let i = 0; i < K; i++) { q += A.of[`f${i}`][r] - Z.of[`f${i}`][r]; l += Z.of[`f${i}`][r] } e += q * (s.offset[d * 3] * x + s.offset[d * 3 + 1] * y + s.offset[d * 3 + 2] * z) / (R || 1) }
    if (R > 6 && R < 12) { lit += l / W; nl++ }
    const k = Math.round(R); if (k >= 2 && k <= RMAX) sh[k] = (sh[k] ?? 0) + e
    if (R > 0) for (const [cl, ds] of Object.entries(dirs)) if (ds.some(u => (u[0] * x + u[1] * y + u[2] * z) / R > cone)) { const kk = Math.round(R / 2) * 2; const v = iso[cl][kk] ?? [0, 0]; v[0] += e * R * R; v[1]++; iso[cl][kk] = v } }
  const r5 = (v: number) => +v.toPrecision(5)
  out.push({ t, rho: r5(lit / nl), shell: Object.fromEntries(Object.entries(sh).map(([k, v]) => [k, r5(v)])), iso: Object.fromEntries(Object.entries(iso).map(([c, m]) => [c, Object.fromEntries(Object.entries(m).map(([k, [a, b]]) => [k, r5(a / b)]))])) })
  console.error(tt, Date.now()) }
console.log(JSON.stringify({ TREAD: process.env.TREAD ?? 'R0', L, B, out }))
