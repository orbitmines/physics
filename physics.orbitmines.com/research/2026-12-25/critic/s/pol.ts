// node pol.ts TH N on rays|field: a + nucleus sends for `on` ticks then goes dark; the box's total polarity (and charge) every few ticks
import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/critic-wt/physics.orbitmines.com'
const { read } = await import(E + '/ray/Program.ts'); const { AS_WRITTEN, World } = await import(E + '/physics/World.ts'); const { Field } = await import(E + '/physics/Field.ts')
const [TH, N, on, lvl] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5] ?? 'field']
const theory = read.theory(readFileSync(`${E}/physics/theories/${TH}.ray`, 'utf8'))
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.5', polarity: '1', charge: '1' }], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } })
const f: any = lvl === 'field' ? new Field(w, true) : null
if (f && !process.env.Q) { console.log('species', f.species.map((s: any) => s.name + ':' + JSON.stringify(s.values ?? s.of ?? '')).join(' ')); process.env.Q = '1' }
const W = w.space.W
const tot = () => { if (f) { const o: Record<string, number> = {}; for (const s of f.species) { let t = 0; for (const v of f.of[s.name]) t += v; o[s.name] = +t.toFixed(3) } return JSON.stringify(o) }
  let n = 0, p = 0, q = 0; const A = w.of.active, P = w.of.polarity, C = w.of.charge; for (let i = 0; i < A.length; i++) if (A[i]) { n++; p += P?.[i] ?? 0; q += C?.[i] ?? 0 } return `N=${n} pol=${p} chg=${q}` }
for (let t = 0; t <= on + 40; t++) { if (t === on) for (let d = 0; d < W; d++) w.of.bright[d] = 0; if (t % 5 === 0 || (t > on - 2 && t < on + 6)) console.log(t, tot()); f ? f.run(1) : w.run(1) }
