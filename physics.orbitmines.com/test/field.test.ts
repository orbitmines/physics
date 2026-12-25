import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, World, type Setup } from '../physics/World.ts'
import { Field } from '../physics/Field.ts'
import { cases, equation } from '../physics/Reading.ts'
const theory = (name: string) => read.theory(readFileSync(new URL(`../physics/theories/${name}.ray`, import.meta.url), 'utf8'))
const setup = (name: string, x: Partial<Setup> = {}): Setup => ({ theory: theory(name), space: { geometry: 'BCC8', size: [24, 24, 24], ends: ['closed', 'closed', 'closed'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, ...x })

test('the equation of G is read off its rules', () => {
  const e = equation(theory('G')); assert.equal(e[0].lines[0], 'ρ ← ρ (1 − ρ̄)'); assert.equal(e.find(x => x.rule === '/2')!.lines[2], 'ρ(x ± d, ±d) ← ρ + Π D_d T_d / (1 − D_d (1 − T_d))'); assert.match(e.find(x => x.rule === '/t')!.lines[1], /^ρ\(x, d\) ← 1 \/ \(1 \+ e\^\(a \+ b · d\)\)/)
})
test('every rule has its pictures', () => { for (const n of ['G', 'XOR', 'XOR+XOR']) { const t = theory(n); t.rules.forEach((r, i) => assert(cases(t, i).length, `${n} ${r.id}`)) } })
test('from the same start, the rays are what the field says', () => {
  for (const name of ['G', 'XOR', 'XOR+XOR']) {
    // Where nothing has met yet, nothing is correlated: over the first rules the field is exact, and only chance differs. In G a
    // meeting comes first and leaves the two rays of an edge never both lit, which the step then lays onto a line and the rays a
    // creation would light: from there on the field agrees once the vacuum has settled (below), not pass by pass.
    const s = setup(name, { start: { lit: '.4 + .2 * sin(tau * x / 24)', polarity: name === 'G' ? undefined : 'sign(sin(tau * y / 24) + .01)', charge: name === 'XOR+XOR' ? '1' : undefined }, sources: [{ points: { where: 'r < 3' }, bright: '.5', polarity: 'sign(z)', charge: '1' }] })
    const f = new Field(new World(s)), w = Array.from({ length: 12 }, (_, seed) => new World({ ...s, seed: seed * 7919 + 1 }))
    for (let k = 0; k < s.theory.rules.length; k++) {
      f.step(); w.forEach(x => x.step()); if (f.pass !== 0 && s.theory.rules[k].over === 'Ray' && !/settle/.test(JSON.stringify(s.theory.rules[k].body))) continue
      // G^XOR and G^XOR+XOR are built as G is (a meeting first, creation lighting a point's dark lines), so the same holds for them
      if (k > s.theory.rules.findIndex(r => r.id === '/c')) break
      const got = w.reduce((a, x) => a + x.count('active'), 0) / w.length / w[0].of.active.length, said = f.count() / w[0].of.active.length
      assert(Math.abs(got - said) < .004, `${name} after ${s.theory.rules[k].id}: rays ${got}, field ${said}`)
    }
  }
})
test('G alone beats in the field too', () => { const f = new Field(new World(setup('G'))); f.run(1); for (let k = 0; k < 4; k++) { assert(Math.abs(f.count() / f.of.f0.length - 1) < 1e-6); f.run() } })
test('the settled vacuum of G: the rays are what the field says', () => {
  // EVEN24, nothing in it but a fiftieth lit at random (from nothing at all the beat goes on for ever: nothing breaks its symmetry):
  // both settle to a fifth lit, and agree to within what the rays' own scatter is
  const s = setup('G', { space: { geometry: 'EVEN24', size: [12, 12, 12], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.02' } }), f = new Field(new World(s)), w = new World(s)
  f.run(80); w.run(80); let rays = 0, field = 0; const T = 120
  for (let k = 0; k < T; k++) { f.run(); w.run(); rays += w.count('active') / w.of.active.length / T; field += f.count() / w.of.active.length / T }
  assert(Math.abs(field - .198) < .004 && Math.abs(rays - field) < .006, `rays ${rays}, field ${field}`)
})
test('space grows alike on the rays and the field: the room made, the folds, the creations, and nothing taken back', () => {
  // A fold moves a point's space into its holder and a meeting takes rays, not points: Σ density over the standing points only
  // rises, by the room made. The field's space counter must rise by the same, with the same folds and creations under it.
  const s = setup('G', { space: { geometry: 'EVEN24', size: [10, 10, 10], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.197869' } })
  const f = new Field(new World(s)), w = new World(s), P = w.space.P, T = 30, mean = (a: ArrayLike<number>) => { let x = 0; for (let i = 0; i < a.length; i++) x += a[i]; return x / P }
  const space = () => { let x = 0; for (let n = 0; n < P; n++) if (w.of.there[n] === 1 && w.of.into[n] < 0) x += w.of.density[n]; return x / P }
  f.run(40); w.run(40)
  const g0 = mean(f.of.space), d0 = space(), m0 = mean(w.of.made); let folds = 0, taken = 0, wdark = 0, fell = 0
  for (let t = 0; t < T; t++) {
    f.run(); taken += mean(f.of.taken) / 2 / T; wdark += mean(f.of.wdark) / T
    const was = space(), k = w.tick; w.run(); for (let n = 0; n < P; n++) if (w.of.folded_at[n] === k) folds++; if (space() < was) fell++
  }
  const grew = { field: (mean(f.of.space) - g0) / T, rays: (space() - d0) / T }, made = (mean(w.of.made) - m0) / T
  assert.equal(fell, 0, 'space went down on the rays')
  assert(Math.abs(grew.rays / grew.field - 1) < .1, `room made: rays ${grew.rays}, field ${grew.field}`)
  assert(Math.abs(folds / P / T / taken - 1) < .15, `folds: rays ${folds / P / T}, field ${taken}`)
  assert(Math.abs(made / wdark - 1) < .1, `creations: rays ${made}, field ${wdark}`)
})
