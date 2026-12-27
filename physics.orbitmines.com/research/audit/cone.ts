// Causality of the twin difference on the field: a held source laid at the middle against its twin without it (same seed, start
// and test bodies). After t ticks no point farther than t·√2 (a face diagonal, the longest way on EVEN24) can differ. Per tick: how
// far out the two fields differ at all, and the largest difference beyond the light cone.
//   L=24 T=8 nice -n 19 node --import ./server/ray.ts research/audit/cone.ts
import { read, write } from '../../ray/Program.ts'
import THEORIES from '../../session/theories.ts'
import { World, AS_WRITTEN } from '../../physics/World.ts'
import { Field } from '../../physics/Field.ts'
const env = process.env, L = +(env.L ?? 24), T = +(env.T ?? 8), name = env.THEORY ?? 'G', SENT = env.SENT !== '0'
const theory = read.theory(write.theory(read.theory((THEORIES as Record<string, string>)[name])))
const tests = (env.TESTS ?? '').split(';').filter(Boolean).map((a, i) => ({ name: `T${i}`, points: { at: [a] }, bright: '.01' }))
const mk = (src: boolean) => new Field(new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['open', 'open', 'open'] } as any, sources: [...(src ? [{ name: 'S', points: { at: ['0,0,0'] }, bright: '.05' }] : []), ...tests], events: [], start: { lit: '.197869' }, seed: 1, readings: AS_WRITTEN }), SENT)
const a = mk(true), b = mk(false), s = a.world.space, W = s.W, K = a.species.length
const diff = (t: number) => { let far = 0, worst = 0, n = 0; for (let p = 0; p < s.P; p++) { const R = Math.hypot(s.at[p * 3], s.at[p * 3 + 1], s.at[p * 3 + 2]); let d = 0
  for (let w = 0; w < W; w++) for (let i = 0; i < K; i++) d = Math.max(d, Math.abs(a.of[`f${i}`][p * W + w] - b.of[`f${i}`][p * W + w]))
  if (d > 1e-12) { far = Math.max(far, R); if (R > t * Math.SQRT2 + 1e-9) { worst = Math.max(worst, d); n++ } } } return { t, differsOut: +far.toFixed(2), cone: +(t * Math.SQRT2).toFixed(2), beyond: n, worst } }
const out = [diff(0)]; for (let t = 1; t <= T; t++) { a.run(1); b.run(1); out.push(diff(t)) }
console.log(JSON.stringify({ L, sent: SENT, tests: tests.length, out }))
