// Decision 4: the Coulomb sign per reading, on the field at its plateau. B (+ polarity, + charge) at +R/2, A at -R/2 with charge +1 or -1.
// The push on B along +x (away from A) from A, less B alone: like against unlike, and their odd part (charge's own).
import { readFileSync } from 'node:fs'
const W0 = process.env.W0 ?? '/tmp/claude-1000/s/682900924797/scratchpad/res-wt8/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const V = process.argv[2] ?? 'R0', theory = read.theory(readFileSync(`${V}.ray`, 'utf8')), L = +(process.env.L ?? 20), R = +(process.env.R ?? 6), b = process.env.B ?? '.1'
const go = (qa: string | null, pa = '1') => { const a = -Math.floor(R / 2), c = a + R
  const sources: any[] = [{ name: 'B', points: { at: [`${c},0,0`] }, bright: b, polarity: '1', charge: '1' }]
  if (qa !== null) sources.unshift({ name: 'A', points: { at: [`${a},0,0`] }, bright: b, polarity: pa, charge: qa })
  const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' }, sources } as any)
  const f: any = new Field(w, true), k = qa !== null ? 3 : 0, P = () => w.of.momentum[k] + f.of.push[k]
  f.run(30); let a0 = P(), was: number | undefined, got = 0
  for (let t = 30; t < 600; t += 10) { f.run(10); const p = P(), v = (p - a0) / 10; a0 = p; got = v; if (was !== undefined && Math.abs(v - was) <= .005 * Math.abs(v)) break; was = v }
  return got }
const alone = go(null), like = go('1') - alone, unlike = go('-1') - alone, likeP = go('1', '-1') - alone
console.log(JSON.stringify({ V, L, R, b: +b, like, unlike, odd: (like - unlike) / 2, even: (like + unlike) / 2, likeChargeOppPolarity: likeP }))
