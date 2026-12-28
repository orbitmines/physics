// The theories extend each other (the user 2026-12-28: "they should be extensions of each other"): G^XOR+XOR with no charge anywhere
// is G^XOR to the bit, on the rays and on the field. A lowering that treats them apart where the rules don't fails here.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, World, type Setup } from '../physics/World.ts'
import { Field } from '../physics/Field.ts'

const here = join(import.meta.dirname, '..'), theory = (n: string) => read.theory(readFileSync(join(here, `physics/theories/${n}.ray`), 'utf8'))
const XOR = theory('XOR'), XX = theory('XOR+XOR')
const setup = (th: Setup['theory'], ends: Setup['space']['ends'], sent: boolean): Setup => ({ theory: th, space: { geometry: 'EVEN24', size: [8, 8, 8], ends }, events: [], readings: AS_WRITTEN, seed: 3,
  start: { lit: '.2', polarity: 'sign(sin(3 * x + y) + .01)' }, sources: sent ? [{ points: { at: ['0,0,0'] }, bright: '.3', polarity: '1' }, { points: { at: ['2,0,0'] }, bright: '.1', polarity: '-1' }] : [] })
const cases: [string, Setup['space']['ends'], boolean][] = [['closed', ['closed', 'closed', 'closed'], false], ['joined, two bodies', ['joined', 'joined', 'joined'], true], ['open, two bodies', ['open', 'open', 'open'], true]]

for (const [name, ends, sent] of cases) {
  test(`G^XOR+XOR at charge 0 is G^XOR on the rays: ${name}`, () => {
    const a = new World(setup(XOR, ends, sent)), b = new World(setup(XX, ends, sent))
    for (let t = 0; t < 12; t++) { a.run(1); b.run(1)
      for (const k of ['active', 'polarity'] as const) assert.deepEqual(b.of[k], a.of[k], `${k} at tick ${t + 1}`)
      assert.ok(b.of.charge.every(x => x === 0), `no charge made at tick ${t + 1}`) }
  })
  test(`G^XOR+XOR at charge 0 is G^XOR on the field: ${name}`, () => {
    const a = new Field(new World(setup(XOR, ends, sent)), sent), b = new Field(new World(setup(XX, ends, sent)), sent)
    // the field's kinds by what they carry: XOR+XOR's uncharged ones are XOR's, its charged ones stay empty
    const by = (f: Field) => { const out: Record<string, Float64Array> = {}; let charged = 0
      for (const s of f.species) { const v = f.of[s.name]; if ((s.kind.charge ?? 0) !== 0) { for (const x of v) charged += Math.abs(x); continue }
        const k = JSON.stringify(Object.entries(s.kind).filter(([n]) => n !== 'charge').sort()), l = out[k] ??= new Float64Array(v.length); for (let i = 0; i < v.length; i++) l[i] += v[i] }
      return { out, charged } }
    for (let t = 0; t < 4; t++) { a.run(1); b.run(1); const A = by(a), B = by(b)
      assert.equal(B.charged, 0, `no charge made at tick ${t + 1}`)
      assert.deepEqual(Object.keys(B.out).sort(), Object.keys(A.out).sort())
      for (const k of Object.keys(A.out)) assert.deepEqual(B.out[k], A.out[k], `${k} at tick ${t + 1}`) }
  })
}
