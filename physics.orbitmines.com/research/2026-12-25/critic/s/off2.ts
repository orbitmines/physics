import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/critic-wt/physics.orbitmines.com'
const { read } = await import(E + '/ray/Program.ts'); const { AS_WRITTEN, World } = await import(E + '/physics/World.ts'); const { Field } = await import(E + '/physics/Field.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/G.ray`, 'utf8'))
const [N, dx, T0] = process.argv.slice(2).map(Number), T = T0 + dx + 6, B = '.04'
const point = (x: number) => ({ where: `(x - ${x}) * (x - ${x}) + y * y + z * z < .5` })
const xa = -Math.floor(dx / 2), xb = xa + dx
const go = (A: string, Bb: string) => { const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, sources: [{ name: 'A', points: point(xa), bright: A }, { name: 'B', points: point(xb), bright: Bb }], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } })
  const f: any = new Field(w, true), W = w.space.W, p = () => w.of.momentum[3] + f.of.push[3], out: number[] = []; let was = p()
  for (let t = 0; t < T; t++) { if (t === T0) for (let d = 0; d < W; d++) w.of.bright[d] = 0; f.run(1); const now = p(); out.push(now - was); was = now }
  return out }
const both = go(B, B), a = go(B, '0'), b = go('0', B), none = go('0', '0'), m = both.map((v, t) => v - a[t] - b[t] + none[t])
const s = m.slice(T0 - 10, T0).reduce((x, y) => x + y, 0) / 10
console.log('before', m.slice(T0 - 8, T0).map(v => +(v / s).toFixed(4)).join(' '))
console.log('after ', m.slice(T0).map(v => +(v / s).toFixed(4)).join(' '))
