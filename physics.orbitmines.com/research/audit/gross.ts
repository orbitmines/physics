// Audit of the kept tests (em.charge, em.polarity): beside the net sum the test reads, the gross sum (every lit way's |sign|) and how
// many lit ways carry a sign. A net sum kept while the gross never changes is kept vacuously (no signed ray made or lost).
//   SIGN=charge THEORY=XOR+XOR nice -n 19 node --import ./server/ray.ts research/audit/gross.ts
import { read, write } from '../../ray/Program.ts'
import THEORIES from '../../session/theories.ts'
import { lawOf, setups } from '../../session/Laws.ts'
import { World } from '../../physics/World.ts'
const sign = (process.env.SIGN ?? 'charge') as 'charge' | 'polarity', name = process.env.THEORY ?? 'XOR+XOR', T = +(process.env.T ?? 60)
const l = lawOf(sign === 'charge' ? 'em.charge' : 'em.polarity')!
const [s] = setups(l, write.theory(read.theory((THEORIES as Record<string, string>)[name])))
const w = new World(s), N = w.space.P * w.space.W
const look = () => { let net = 0, gross = 0, lit = 0, signed = 0; const q = w.of[sign]!; for (let r = 0; r < N; r++) if (w.of.active[r]) { lit++; net += q[r]; gross += Math.abs(q[r]); if (q[r]) signed++ } return { t: w.tick, lit, net, gross, signed } }
const out = [look()]; for (let t = 0; t < T; t++) { w.run(1); if ((t + 1) % 5 === 0) out.push(look()) }
console.log(JSON.stringify({ sign, name, rays: N, out }))
