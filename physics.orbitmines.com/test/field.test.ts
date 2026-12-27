import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, World, type Setup } from '../physics/World.ts'
import { Field, subCycles } from '../physics/Field.ts'
import { cases, equation } from '../physics/Reading.ts'
import { MASS } from '../physics/Kernel.ts'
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

// CONTACT (the user, 2026-12-25: "it should default to try to keep the two around but then just quickly rotate around each other";
// Kernel.ts move, `turning`): a body whose step is onto another steps round it, still touching it, and the two are turned round each
// other by that step, what they carry together kept. These were the acceptance tests of round 5 hole 7 (skipped until a rule was picked).
test('a body pressed against another does not charge up: it steps round it, and lets go of nothing it stored', () => {
  for (const nu of [false, true]) {
    // light enough to reach B within a few ticks (at mass 2000 it falls for 400 ticks before it first steps: no contact at all)
    const w = new World({ theory: theory('G'), space: { geometry: 'EVEN24', size: [16, 16, 16], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' },
      sources: [{ name: 'A', points: { at: ['-1,0,0'] }, bright: '.25', moves: true, mass: 20 }, { name: 'B', points: { at: ['0,0,0', '0,1,0', '0,-1,0', '0,0,1', '0,0,-1'] }, bright: '1', moves: false }] })
    const f = new Field(w, !nu), p = () => Math.hypot(w.of.momentum[0], w.of.momentum[1], w.of.momentum[2])
    let early = 0, late = 0, swung = 0, held = 0, most = 0
    for (let t = 1; t <= 400; t++) {
      f.run(1); if (w.of.swing[0]) swung++; held = w.of.blocked[0] ? held + 1 : 0; most = Math.max(most, held)
      if (t > 50 && t <= 100) early = Math.max(early, p()); if (t > 300) late = Math.max(late, p()); assert.equal(w.of.source[w.of.body_head[0]], 0, 'A shares a point')
    }
    // before contact it was held up against B, tick after tick, and what it carried grew without end (7 → 30 with ν off, 45 → 292 with ν on)
    assert.ok(swung > 0, `ν ${nu ? 'on' : 'off'}: A never stepped round B`)
    assert.ok(most <= 3, `ν ${nu ? 'on' : 'off'}: A was held up against B ${most} ticks running`)
    // with ν on, once past B it goes on through the wrapped box and the hold hands it more each time it passes (the hold's, not contact's)
    if (!nu) assert.ok(late <= 1.5 * early + 5, `ν off: |p| at most ${early} over ticks 50-100, ${late} over 300-400`)
    const before = p(); for (let n = 0; n < w.space.P; n++) if (w.of.source[n] === 1) w.of.source[n] = -1
    f.run(20)
    assert.ok(p() <= before + 3, `ν ${nu ? 'on' : 'off'}: let go, |p| went ${before} → ${p()}`)
  }
})
test('a dilute gas of bodies does not jam: bodies that meet step round each other, and none shares a point', () => {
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
    const f = level === 'field' ? new Field(w, true) : undefined, S = sources.length; let blocked = 0, swung = 0
    for (let t = 1; t <= 300; t++) {
      if (f) f.run(1); else w.run(1); if (t > 200) for (let s = 0; s < S; s++) { if (w.of.blocked[s]) blocked++; if (w.of.swing[s]) swung++ }
      const has = new Int32Array(S); for (let n = 0; n < w.space.P; n++) if (w.of.source[n] >= 0) has[w.of.source[n]]++
      for (let s = 0; s < S; s++) assert.equal(has[s], w.of.body_size[s], `${level}: body ${s} lost or shared a point at tick ${t}`)
    }
    // 6% of the points filled: most body-ticks free to go (before contact: 94% held up on the rays, 97% on the field; now ~4%)
    assert.ok(blocked / (100 * S) < .15, `${level}: ${(blocked / (100 * S) * 100).toFixed(0)}% of body-ticks held up over ticks 200-300`)
    assert.ok(swung > 0, `${level}: no body stepped round another`)
  }
})
test('two bodies thrown at each other turn round each other where they touch, and keep what they carry together', () => {
  const G = theory('G'), only = { ...G, rules: G.rules.filter(r => r.id === '/S.v') }
  for (const [px, py] of [[1000, 0], [1000, 150]]) {
    const w = new World({ theory: only, space: { geometry: 'EVEN24', size: [24, 24, 24], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' },
      sources: [{ name: 'A', points: { at: ['-3,0,0'] }, bright: '0', moves: true, mass: 2000, momentum: [px, py, 0] }, { name: 'B', points: { at: ['0,0,0'] }, bright: '0', moves: true, mass: 2000, momentum: [0, 0, 0] }] })
    const sum = () => [0, 1, 2].map(i => w.of.momentum[i] + w.of.momentum[3 + i]), before = sum(), at = (k: number) => [0, 1, 2].map(i => w.space.at[w.of.body_head[k] * 3 + i])
    let first: number | undefined, turned = 0, last = NaN, swung = 0
    for (let t = 0; t < 30; t++) {
      w.run(1); assert.notEqual(w.of.body_head[0], w.of.body_head[1], 'they share a point'); if (w.of.swing[0] || w.of.swing[1]) swung++
      const d = at(0).map((x, i) => x - at(1)[i]), ang = Math.atan2(d[1], d[0])
      if (Math.hypot(...d) < 1.5) { first ??= ang; if (!isNaN(last)) { let da = ang - last; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; turned += da } last = ang } else if (first !== undefined) break
    }
    assert.deepEqual(sum(), before, 'what the two carry together changed')
    assert.ok(swung > 0, 'neither stepped round the other')
    assert.ok(Math.abs(turned) >= Math.PI / 2 - 1e-9, `p (${px}, ${py}): turned ${(turned * 180 / Math.PI).toFixed(0)}° round each other while touching`)
  }
})
test('a body of many points weighs what it sends: what crosses a far shell is as much a unit of mass for one point as for 19 or 81', () => {
  // /S.1 lights every way of every point of a body, those into it too, and the body is transparent (G/S.2), so mass counts them all
  const T = 80, shell = (where: string, bright: string) => {
    const w = new World(setup('G', { space: { geometry: 'EVEN24', size: [24, 24, 24], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.197869' }, sources: [{ name: 'A', points: { where }, bright }] })), f = new Field(w, true); f.run(T)
    const s = w.space; let o = 0
    for (let n = 0; n < s.P; n++) { const R = Math.hypot(s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2]); if (R >= 8 && R < 10) for (let d = 0; d < s.W; d++) for (const sp of f.species) o += f.of[sp.name][n * s.W + d] }
    return { o, m: w.of.mass[0] / MASS }
  }
  const none = shell('r < .5', '0').o, per = ['r < .5', 'r * r < 2.5', 'r * r < 6.5'].map(where => { const x = shell(where, '.02'); return (x.o - none) / x.m })
  for (const p of per) assert(Math.abs(p / per[0] - 1) < .04, `a unit of mass sends ${per.map(x => x.toFixed(4)).join(', ')} through the shell`)
})
test('a body\'s push keeps every pull it is given, however near a whole step what it is owed already is', () => {
  // 32-bit reals near 1 hold no less than 6e-8: a pull added to them alone rounds each tick, so a far body's could be lost outright (round 8, hole 3).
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
    return { o, m: w.of.mass[0] / MASS }
  }, none = shell('r < .5', '0').o, per = (where: string, b: string) => { const x = shell(where, b); return (x.o - none) / x.m }, dim = per('r < .5', '.02')
  for (const b of ['.1', '.25', '.5', '1']) for (const where of ['r < .5', 'r * r < 2.5', 'r * r < 6.5']) { const p = per(where, b); assert(Math.abs(p / dim - 1) < .04, `b ${b}, ${where}: ${(p / dim).toFixed(3)}× the dim point's`) }
})
test('the S hold holds what a body meets, not what it is pushed back by for what it sends', () => {
  const s = setup('G', { space: { geometry: 'EVEN24', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] }, start: { lit: '0' }, sources: [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.5 + .5 * x' }] })
  const w = new World({ ...s, theory: { ...s.theory, rules: s.theory.rules.filter(r => r.id === '/S.1') } }); w.run(3)
  assert([0, 1, 2].some(i => w.of.momentum[i] !== 0), 'a body that sends more one way is pushed back')
  assert([0, 1, 2].every(i => w.of.momentum[i] === w.of.was_p[i]), `the hold would take in ${[0, 1, 2].map(i => w.of.momentum[i] - w.of.was_p[i])}`)
})
test('on a space with joins or parts the field trades on the lattice ways, as the rays do, and keeps the rays\' vacuum', () => {
  // World.ts tradesOf: the lattice's own ways trade at every point, a join way in none (Kernel.ts `lattice`); the field masks its
  // trade to the lattice ways a point has (Field.ts MK). Before 2026-12-27 a joined space had no /t at all, on either level.
  const G = theory('G'), t = G.rules.findIndex(r => r.id === '/t'), lit = (a: ArrayLike<number>) => { let x = 0; for (let i = 0; i < a.length; i++) x += a[i]; return x / a.length }
  const at = (events: Setup['events']) => setup('G', { space: { geometry: 'EVEN24', size: [10, 10, 10], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.197869' }, events })
  assert.ok(new Field(new World(at([]))).kernels.some(k => k.rule === t), 'the plain space has no trade on the field')
  const s = at([{ tick: 0, edit: { do: 'join', from: '-4,0,0', to: '4,1,0' } }, { tick: 0, edit: { do: 'part', from: '0,0,0', to: '1,0,0' } }])
  const f = new Field(new World(s)); assert.ok(f.world.space.extra, 'the edits made no space of its own ways')
  assert.ok(f.kernels.some(k => k.rule === t), 'the field does not trade on a space with joins')
  f.run(60); const rays = [1, 2, 3, 4].map(seed => { const w = new World({ ...s, seed }); w.run(60); return lit(w.of.active) }), mean = rays.reduce((a, b) => a + b) / rays.length
  assert.ok(Math.abs(lit(f.of.f0) - mean) / mean < .03, `lit ${lit(f.of.f0)} on the field against ${mean} on the rays`)
})
// A ring of six points joined round, and across: closed ways (past the lattice's WAYS) beside the lattice's own.
const ring = (name: string) => { const at = [[2, 0, 0], [1, 2, 0], [-1, 2, 0], [-2, 0, 0], [-1, -2, 0], [1, -2, 0]].map(p => p.join(','))
  const events = at.map((a, i) => ({ tick: 0, edit: { do: 'join' as const, from: a, to: at[(i + 1) % at.length] } })).concat(at.slice(0, 3).map((a, i) => ({ tick: 0, edit: { do: 'join' as const, from: a, to: at[i + 3] } })))
  return setup(name, { space: { geometry: 'EVEN24', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.2' }, events }) }
test('a creation at a point with closed ways hands its + to them and its − to the lattice, on the rays and on the field', () => {
  // Kernel.ts / Field.ts lights_around, hand-back: nothing is lit on the ring, yet its closed ways come to hold +. Where nothing
  // is joined there is no closed way, and the plain world is as it was (the bit-for-bit tests above and in world.test.ts).
  const s = ring('XOR+XOR'), f = new Field(new World(s)), sp = f.world.space, closed: number[] = []
  for (let r = 0; r < sp.P * sp.W; r++) if (r % sp.W >= sp.WAYS && sp.across[r] >= 0) closed.push(r)
  const T = 40, net = (get: (r: number) => number) => closed.reduce((a, r) => a + get(r), 0)
  let field = 0, rays = 0
  for (let t = 1; t <= T; t++) { f.run(1); if (t > T / 2) field += net(r => f.species.reduce((a, x) => a + f.of[x.name][r] * (x.kind.polarity ?? 0), 0)) / (T / 2) }
  for (let seed = 1; seed <= 8; seed++) { const w = new World({ ...s, seed }); for (let t = 1; t <= T; t++) { w.run(1); if (t > T / 2) rays += net(r => w.of.active[r] * w.of.polarity[r]) / (T / 2) / 8 } }
  assert.ok(rays > 1.5 && field > 1.5, `the closed ways hold ${rays.toFixed(2)} + on the rays and ${field.toFixed(2)} on the field, of ${closed.length}`)
})
test('what a creation hands its own rays is read off the rule, whatever it says: the other way round, the closed ways gather −', () => {
  // Reading.ts `handing`: the field reads the creation's words, not a form of them. The rule with its two polarities swapped hands
  // the closed ways − and the lattice ways +, and the field follows it as the rays do.
  const text = readFileSync(new URL('../physics/theories/XOR+XOR.ray', import.meta.url), 'utf8').replace('plus.each.polarity = 1', 'plus.each.polarity = -2').replace('minus.each.polarity = -1', 'minus.each.polarity = 1').replace('plus.each.polarity = -2', 'plus.each.polarity = -1')
  const s = { ...ring('XOR+XOR'), theory: read.theory(text) }, f = new Field(new World(s)), sp = f.world.space, closed: number[] = []
  for (let r = 0; r < sp.P * sp.W; r++) if (r % sp.W >= sp.WAYS && sp.across[r] >= 0) closed.push(r)
  const T = 40, net = (get: (r: number) => number) => closed.reduce((a, r) => a + get(r), 0)
  let field = 0, rays = 0
  for (let t = 1; t <= T; t++) { f.run(1); if (t > T / 2) field += net(r => f.species.reduce((a, x) => a + f.of[x.name][r] * (x.kind.polarity ?? 0), 0)) / (T / 2) }
  for (let seed = 1; seed <= 8; seed++) { const w = new World({ ...s, seed }); for (let t = 1; t <= T; t++) { w.run(1); if (t > T / 2) rays += net(r => w.of.active[r] * w.of.polarity[r]) / (T / 2) / 8 } }
  assert.ok(rays < -1.5 && field < -1.5, `the closed ways hold ${rays.toFixed(2)} on the rays and ${field.toFixed(2)} on the field, of ${closed.length}`)
})
// A hexagon of six points joined round, its two round ways at each point made straight on to each other (as a nucleus of space has
// them along its great circles), lit + on its closed ways at tick 1; `minus` lights − on some of its points' lattice ways at 10.
const hexagon = (seed: number, minus = false) => {
  const at = [[2, 0, 0], [1, 2, 0], [-1, 2, 0], [-2, 0, 0], [-1, -2, 0], [1, -2, 0]].map(p => p.join(','))
  const w = new World({ ...setup('XOR+XOR', { space: { geometry: 'EVEN24', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.2' }, seed }),
    events: [...at.map((a, i) => ({ tick: 0, edit: { do: 'join' as const, from: a, to: at[(i + 1) % 6] } })), { tick: 1, edit: { do: 'light' as const, points: { at }, polarity: 1, charge: 1, ways: `i >= 24` } },
      ...(minus ? [{ tick: 10, edit: { do: 'light' as const, points: { at }, polarity: -1, charge: -1, ways: 'i < 24 & i - 4 * floor(i / 4) == 0' } }] : [])] })
  const s = w.space, W = s.W
  for (const a of at) { const p = s.index(a), ways = [...Array(W - s.WAYS).keys()].map(k => s.WAYS + k).filter(d => s.across[p * W + d] >= 0); s.opposite[p * W + ways[0]] = p * W + ways[1]; s.opposite[p * W + ways[1]] = p * W + ways[0] }
  w.of.opposite.set(s.opposite); const closed: number[] = []; for (let r = 0; r < s.P * W; r++) if (r % W >= s.WAYS && s.across[r] >= 0) closed.push(r)
  return { w, closed } }
test('the whole sub-cycles of a space are every other link round its great circles, found from the space alone', () => {
  // Field.ts subCycles: a hexagon has two, of three links each, and every one of its twelve closed ways is on one of them.
  const { w, closed } = hexagon(1), s = w.space, subs = subCycles(w.of.across, w.of.opposite, s.W, s.WAYS)
  assert.deepEqual(subs.map(c => c.links.length), [3, 3]); assert.deepEqual(subs.flatMap(c => c.ways).sort((a, b) => a - b), closed)
  // where nothing is joined there is none, and the field is read as it was: no lists of the pairs, no closure
  const f = new Field(new World(setup('XOR+XOR', { space: { geometry: 'EVEN24', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] } })))
  assert.equal(f.subs.length, 0); assert.ok(!('pair_pp' in f.of), 'a plain space has the pair lists')
})
test('a whole sub-cycle holds in the vacuum, and electrons break it, on the rays and on the field', () => {
  // Field.ts closure. Lit whole, every link meets alike and turns back onto the sub-cycle: it keeps its twelve on both levels. Lit −
  // at its points, the − rays that land on its ways break it: both levels lose most of it.
  const T = 20, plus = (f: Field, r: number) => f.species.reduce((x, y) => x + ((y.kind.polarity ?? 0) > 0 ? f.of[y.name][r] : 0), 0)
  for (const minus of [false, true]) {
    const { w, closed } = hexagon(1, minus), f = new Field(w); f.run(T); const field = closed.reduce((a, r) => a + plus(f, r), 0)
    let rays = 0; for (let seed = 1; seed <= 8; seed++) { const v = hexagon(seed, minus).w; v.run(T); rays += closed.reduce((a, r) => a + (v.of.active[r] && v.of.polarity[r] > 0 ? 1 : 0), 0) / 8 }
    if (!minus) { assert.ok(rays > 11.5 && field > 11.5, `whole: ${rays} on the rays, ${field.toFixed(2)} on the field`); assert.ok(Array.from(f.whole).every(x => x > .99), `the field's sub-cycles ${Array.from(f.whole)}`) }
    else assert.ok(rays < 5 && field < 5 && rays > .5 && field > .5, `with electrons: ${rays} on the rays, ${field.toFixed(2)} on the field`)
  }
})

// R1 + LANDQ (the user 2026-12-26): opposite polarities whose charges don't cancel turn back instead of meeting, and a landing keeps
// the fewest rays that carry what came (one stays, the rest go to the point's dark ways), so no rule makes or takes charge or polarity
test('charge and polarity are kept by every rule of G^XOR+XOR, on the rays exactly and on the field', () => {
  const s = setup('XOR+XOR', { space: { geometry: 'EVEN24', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.197869' } })
  const w = new World(s); let h = 7919; const rnd = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff }
  for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { w.of.polarity[r] = rnd() < .5 ? 1 : -1; const u = rnd(); w.of.charge[r] = u < .5 ? 1 : u < .7 ? 0 : -1 }
  // the field is given the same start, kind by kind (a Field reads a world's lit ways, not their charges)
  const f = new Field(w) as any; for (const x of f.species) f.of[x.name].fill(0)
  for (let r = 0; r < w.of.active.length; r++) if (w.of.active[r]) { const i = f.species.findIndex((x: any) => (x.kind.polarity ?? 0) === w.of.polarity[r] && (x.kind.charge ?? 0) === w.of.charge[r] && !x.kind.bounced); if (i >= 0) f.of[f.species[i].name][r] = 1 }
  const q = (x: World) => { let c = 0, p = 0; for (let r = 0; r < x.of.active.length; r++) if (x.of.active[r]) { c += x.of.charge[r]; p += x.of.polarity[r] } return [c, p] }
  const fq = () => { let c = 0; f.species.forEach((sp: any) => { const a = f.of[sp.name]; let t = 0; for (let r = 0; r < a.length; r++) t += a[r]; c += t * (sp.kind.charge ?? 0) }); return c }
  const [c0, p0] = q(w), F0 = fq(); w.run(20); f.run(20); const [c1, p1] = q(w)
  assert.equal(c1, c0, 'charge on the rays'); assert.equal(p1, p0, 'polarity on the rays')
  assert(Math.abs(fq() / F0 - 1) < .01, `charge on the field ${F0} → ${fq()}`)
})
