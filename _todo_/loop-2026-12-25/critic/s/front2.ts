import { readFileSync } from 'node:fs'
const E = '/tmp/claude-1000/s/682900924797/scratchpad/critic-wt/physics.orbitmines.com'
const { read } = await import(E + '/ray/Program.ts'); const { AS_WRITTEN, World } = await import(E + '/physics/World.ts'); const { Field } = await import(E + '/physics/Field.ts')
const theory = read.theory(readFileSync(`${E}/physics/theories/G.ray`, 'utf8'))
const N = +process.argv[2], only = process.argv[3]
const th = only ? { ...theory, rules: theory.rules.filter((r: any) => only.split(',').includes(r.id)) } : theory
const mk = (b: string) => { const w: any = new World({ theory: th, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: b }], events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } }); return { w, f: new Field(w, true) as any } }
const A = mk('.2'), O = mk('0'), sp = A.w.space, W = sp.W
const pts = [2, 4, 6, 8].map(k => sp.index(`${k},0,0`))
for (let t = 1; t <= 10; t++) { A.f.run(1); O.f.run(1)
  console.log(t, pts.map(p => { let d = 0; for (const s of A.f.species) for (let k = 0; k < W; k++) d += A.f.of[s.name][p * W + k] - O.f.of[s.name][p * W + k]; return d.toExponential(2) }).join(' ')) }
