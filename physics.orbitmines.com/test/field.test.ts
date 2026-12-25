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

// CONTACT (round 5, holes 7): what a body does when its step is another body's is the user's choice (fixes 4: (a) hand on what it
// carries along the step, (b) lose it, (c) trade places); no rule says yet. These are the acceptance tests for whichever is picked:
// skipped until then, run with CONTACT=1 (as todo, so they report without failing the suite).
const CONTACT = process.env.CONTACT === '1', contact = 'the contact rule is the user\'s choice (round 5 hole 7; fixes 4: hand on, lose, or trade places)'
const contactOpts = CONTACT ? { todo: contact } : { skip: contact }
test('a body resting on another does not charge up, and does not shoot off when the other is taken away', contactOpts, () => {
  for (const nu of [false, true]) {
    const w = new World({ theory: theory('G'), space: { geometry: 'EVEN24', size: [16, 16, 16], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' },
      sources: [{ name: 'A', points: { at: ['-1,0,0'] }, bright: '.25', moves: true, mass: 2000 }, { name: 'B', points: { at: ['0,0,0', '0,1,0', '0,-1,0', '0,0,1', '0,0,-1'] }, bright: '1', moves: false }] })
    const f = new Field(w, !nu), p = () => Math.hypot(w.of.momentum[0], w.of.momentum[1], w.of.momentum[2])
    f.run(100); const p100 = p(); f.run(300); const p400 = p()
    // held up, what it carries settles: no more after 400 ticks than after 100 (now 7 → 30 with ν off, 45 → 292 with ν on)
    assert.ok(p400 <= 1.05 * p100 + 2, `ν ${nu ? 'on' : 'off'}: |p| ${p100} at 100, ${p400} at 400`)
    for (let n = 0; n < w.space.P; n++) if (w.of.source[n] === 1) w.of.source[n] = -1
    const x0 = w.space.at[w.of.body_head[0] * 3]; f.run(20)
    // let go, it falls from rest: at most a step in 20 ticks at this pull (now 4 steps with ν on)
    assert.ok(Math.abs(w.space.at[w.of.body_head[0] * 3] - x0) <= 1, `ν ${nu ? 'on' : 'off'}: went ${w.space.at[w.of.body_head[0] * 3] - x0} steps in 20 ticks`)
  }
})
test('a dilute gas of bodies does not jam: bodies that meet trade what they carry and go on', contactOpts, () => {
  const N = 10, M = 2000; let h = 7; const rnd = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff }
  const sources: Setup['sources'] = [], used = new Set<string>()
  for (let k = 0; k < 40; k++) {
    let pts: string[] = []
    for (let tries = 0; tries < 50; tries++) { const x = Math.floor(rnd() * N) - 5, y = Math.floor(rnd() * N) - 5, z = Math.floor(rnd() * N) - 5; pts = k % 2 ? [`${x},${y},${z}`, `${x},${y + 1 > 4 ? y - 1 : y + 1},${z}`] : [`${x},${y},${z}`]; if (pts.every(p => !used.has(p))) break }
    if (!pts.every(p => !used.has(p))) continue; pts.forEach(p => used.add(p))
    sources.push({ name: `B${k}`, points: { at: pts }, bright: '.1', moves: true, mass: M, momentum: [0, 1, 2].map(() => Math.round((rnd() * 2 - 1) * 3000)) as [number, number, number] })
  }
  for (const level of ['rays', 'field'] as const) {
    const w = new World({ theory: theory('G'), space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 3, start: { lit: '.197869' }, sources })
    const f = level === 'field' ? new Field(w, true) : undefined, S = sources.length; let blocked = 0
    for (let t = 1; t <= 300; t++) { if (f) f.run(1); else w.run(1); if (t > 200) for (let s = 0; s < S; s++) if (w.of.blocked[s]) blocked++ }
    // 6% of the points filled: most body-ticks free to go (now 94% blocked on the rays, 97% on the field)
    assert.ok(blocked / (100 * S) < .5, `${level}: ${(blocked / (100 * S) * 100).toFixed(0)}% of body-ticks held up over ticks 200-300`)
  }
})
test('a body of many points weighs what it sends: what crosses a far shell is as much a unit of mass for one point as for 19 or 81', () => {
  // /S.1 lights every way of every point of a body, those into it too, and the body is transparent (G/S.2), so mass counts them all
  const T = 80, shell = (where: string, bright: string) => {
    const w = new World(setup('G', { space: { geometry: 'EVEN24', size: [24, 24, 24], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.197869' }, sources: [{ name: 'A', points: { where }, bright }] })), f = new Field(w, true); f.run(T)
    const s = w.space; let o = 0
    for (let n = 0; n < s.P; n++) { const R = Math.hypot(s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2]); if (R >= 8 && R < 10) for (let d = 0; d < s.W; d++) for (const sp of f.species) o += f.of[sp.name][n * s.W + d] }
    return { o, m: w.of.mass[0] / 256 }
  }
  const none = shell('r < .5', '0').o, per = ['r < .5', 'r * r < 2.5', 'r * r < 6.5'].map(where => { const x = shell(where, '.02'); return (x.o - none) / x.m })
  for (const p of per) assert(Math.abs(p / per[0] - 1) < .04, `a unit of mass sends ${per.map(x => x.toFixed(4)).join(', ')} through the shell`)
})
test('a body\'s push keeps every pull it is given, however near a whole step what it is owed already is', () => {
  // 32-bit reals near 1 hold no less than 6e-8: a pull added to them alone rounds each tick, so a far body's could be lost outright (round 8, hole 3)
  for (const owed of [0, .9, -.7]) {
    const w = new World(setup('G', { space: { geometry: 'EVEN24', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.197869' }, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.0001' }, { name: 'B', points: { at: ['3,0,0'] }, bright: '.002' }] })), f = new Field(w, true); f.run(10)
    let n = -1; for (let k = 0; k < w.space.P; k++) if (w.of.source[k] === 1) n = k
    f.of.push[3] = owed; f.of.pushl[3] = 0
    const p = () => w.of.momentum[3] + f.of.push[3] + f.of.pushl[3], was = p(); let given = 0
    for (let t = 0; t < 60; t++) { f.run(1); given += f.of.pushp[n * 3] }
    assert(Math.abs((p() - was) / given - 1) < 1e-6, `owed ${owed}: given ${given}, kept ${p() - was}`)
  }
})
// EQUIVALENCE (round 8, hole 2): the same at every brightness, .1 to 1, is the acceptance test for a rule that counts a body's own lit
// ways alike in what pulls and what resists; the rules as written don't (gravity.equivalence: 1.34× at b .4 for one point, and with
// size ±20% at b .1 to 1). Skipped, run with EQUIVALENCE=1 (as todo, so it reports without failing the suite).
const EQUIVALENCE = process.env.EQUIVALENCE === '1', unequal = 'what a bright body pulls with per unit of mass is a rule choice (round 8 hole 2; gravity.equivalence)'
test('a body pulls with what it weighs at every brightness and size: what crosses a far shell per unit of mass is one number', EQUIVALENCE ? { todo: unequal } : { skip: unequal }, () => {
  const T = 80, shell = (where: string, bright: string) => {
    const w = new World(setup('G', { space: { geometry: 'EVEN24', size: [24, 24, 24], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.197869' }, sources: [{ name: 'A', points: { where }, bright }] })), f = new Field(w, true); f.run(T)
    const s = w.space; let o = 0
    for (let n = 0; n < s.P; n++) { const R = Math.hypot(s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2]); if (R >= 8 && R < 10) for (let d = 0; d < s.W; d++) for (const sp of f.species) o += f.of[sp.name][n * s.W + d] }
    return { o, m: w.of.mass[0] / 256 }
  }, none = shell('r < .5', '0').o, per = (where: string, b: string) => { const x = shell(where, b); return (x.o - none) / x.m }, dim = per('r < .5', '.02')
  for (const b of ['.1', '.25', '.5', '1']) for (const where of ['r < .5', 'r * r < 2.5', 'r * r < 6.5']) { const p = per(where, b); assert(Math.abs(p / dim - 1) < .04, `b ${b}, ${where}: ${(p / dim).toFixed(3)}× the dim point's`) }
})
test('the S hold holds what a body meets, not what it is pushed back by for what it sends', () => {
  const s = setup('G', { space: { geometry: 'EVEN24', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] }, start: { lit: '0' }, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.5 + .5 * x' }] })
  const w = new World({ ...s, theory: { ...s.theory, rules: s.theory.rules.filter(r => r.id === '/S.1') } }); w.run(3)
  assert([0, 1, 2].some(i => w.of.momentum[i] !== 0), 'a body that sends more one way is pushed back')
  assert([0, 1, 2].every(i => w.of.momentum[i] === w.of.was_p[i]), `the hold would take in ${[0, 1, 2].map(i => w.of.momentum[i] - w.of.was_p[i])}`)
})
