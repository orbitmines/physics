import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, World, type Setup } from '../physics/World.ts'
import { Field } from '../physics/Field.ts'
import { READINGS, type Readings } from '../physics/Kernel.ts'

const theory = (name: string) => read.theory(readFileSync(new URL(`../physics/theories/${name}.ray`, import.meta.url), 'utf8'))
// An uneven start (more lit to one side, a body in the middle), so a reading of /t has something to do.
const setup = (name: string, x: Partial<Setup> = {}): Setup => ({ theory: theory(name), space: { geometry: 'EVEN24', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] }, sources: [{ points: { where: 'r < 1.2' }, bright: '.5' }],
  events: [], readings: AS_WRITTEN, seed: 5, start: { lit: '.15 + .1 * sin(tau * x / 8)', ...(name === 'G' ? {} : { polarity: 'sign(sin(tau * y / 8) + .01)', charge: '1' }) }, ...x })
// Points joined to each other across the box, and an edge parted: a space whose points have ways of their own.
const JOINS: Setup['events'] = [{ tick: 0, edit: { do: 'join', from: '-2,0,0', to: '2,1,0' } }, { tick: 0, edit: { do: 'join', from: '0,-2,0', to: '0,2,1' } }, { tick: 0, edit: { do: 'part', from: '0,0,0', to: '1,0,0' } }]

test('every reading of /t changes the rays, on G and XOR+XOR, in a plain space and a joined one', () => {
  for (const name of ['G', 'XOR+XOR']) for (const events of [[], JOINS]) {
    const hash = (trades: Readings['trades']) => { const w = new World(setup(name, { events, readings: { ...AS_WRITTEN, trades } })); w.run(6); return w.hash() }
    const written = hash('every match'), seen = new Set([written])
    for (const r of [...READINGS.trades.slice(1), 'one a point on a coin of .25'] as Readings['trades'][]) {
      const h = hash(r); assert.notEqual(h, written, `${name}${events.length ? ' joined' : ''}: "${r}" makes the same world as written`); seen.add(h)
    }
    assert.equal(seen.size, READINGS.trades.length + 1, `${name}${events.length ? ' joined' : ''}: two readings of /t make the same world`)
  }
})
test('a joined space trades on its lattice ways, on the rays and on the field', () => {
  // World.ts tradesOf: the lattice's own ways trade at every point as on the plain lattice; a join way is in no trade.
  for (const name of ['G', 'XOR+XOR']) {
    const s = setup(name, { events: JOINS }), t = s.theory.rules.findIndex(r => r.id === '/t'), w = new World(s)
    assert.ok(w.space.extra, 'the edits made no space of its own ways'); assert.ok(w.of.trade_of.some(x => x > 0), 'no trades')
    const off = new World({ ...s, theory: { ...s.theory, rules: s.theory.rules.filter(r => r.id !== '/t') } }); w.run(6); off.run(6)
    assert.notEqual(w.hash(), off.hash(), `${name}: /t does nothing on a joined space`)
    assert.ok(new Field(new World(s)).kernels.some(k => k.rule === t), `${name}: the field does not trade on a joined space`)
  }
})
test('far from its joins, a joined space is the plain lattice on the field', () => {
  // A body sends past two joins; 4 steps and more from them every lattice way holds what it holds without them (before trades were
  // read in joined spaces it was off by about its own spread there: no /t at all).
  const space = { geometry: 'EVEN24', size: [10, 10, 10], ends: ['closed', 'closed', 'closed'] } as Setup['space']
  const joins: Setup['events'] = [{ tick: 0, edit: { do: 'join', from: '2,0,0', to: '2,1,0' } }, { tick: 0, edit: { do: 'join', from: '2,-1,0', to: '2,0,1' } }]
  const all = (f: Field) => { const L = f.world.space.P * f.world.space.W, x = new Float64Array(L); for (const k of f.species) for (let r = 0; r < L; r++) x[r] += f.of[k.name][r]; return x }
  for (const name of ['G', 'XOR+XOR']) {
    const s = setup(name, { space, sources: [{ points: { at: ['-3,0,0'] }, bright: '1' }], start: { lit: '.197869', ...(name === 'G' ? {} : { polarity: 'sign(sin(tau * y / 10) + .01)', charge: '1' }) } })
    const plain = new Field(new World(s)), joined = new Field(new World({ ...s, events: joins })), sp = joined.world.space, W = plain.world.space.W
    plain.run(14); joined.run(14); const a = all(plain), b = all(joined)
    const far: number[] = []; for (let n = 0; n < sp.P; n++) if (Math.hypot(sp.at[n * 3] - 2, sp.at[n * 3 + 1], sp.at[n * 3 + 2]) >= 4) far.push(n)
    let m = 0, d2 = 0, v2 = 0; for (const n of far) for (let d = 0; d < W; d++) m += a[n * W + d] / far.length / W
    for (const n of far) for (let d = 0; d < W; d++) { d2 += (a[n * W + d] - b[n * sp.W + d]) ** 2; v2 += (a[n * W + d] - m) ** 2 }
    assert.ok(Math.sqrt(d2) < .02 * Math.sqrt(v2), `${name}: far from the joins the field is ${Math.sqrt(d2 / far.length / W)} off the plain lattice's, against its spread ${Math.sqrt(v2 / far.length / W)}`)
  }
})
test('following the rays through /t changes nothing, and each ray it moved was lit where it says it came from', () => {
  for (const events of [[], JOINS]) {
    const s = setup('G', { events }), plain = new World(s), w = new World({ ...s, follow: true }), t = s.theory.rules.findIndex(r => r.id === '/t')
    let moved = 0
    for (let tick = 0; tick < 6; tick++) for (let p = 0; p < s.theory.rules.length; p++) {
      const before = w.of.active.slice(); w.step(); plain.step()
      if (p !== t) continue
      for (let r = 0; r < w.of.follow.length; r++) if (w.of.follow[r] > 0) {
        moved++; const from = w.of.follow[r] - 1
        assert.equal(w.of.active[r], 1, 'a ray followed onto a dark way'); assert.equal(before[from], 1, 'a ray followed from a way that was dark')
        assert.equal(Math.floor(from / w.space.W), Math.floor(r / w.space.W), 'a trade moved a ray off its point')
      }
    }
    assert.ok(moved > 0, 'nothing was followed'); assert.equal(w.hash(), plain.hash(), 'following the rays changed the world')
  }
})
