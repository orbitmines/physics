import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { read, write } from '../ray/Program.ts'
import { AS_WRITTEN, World, type Setup } from '../physics/World.ts'
import { language } from '../languages/index.ts'

const start = promisify(execFile)
const theory = (name: string) => read.theory(readFileSync(new URL(`../physics/theories/${name}.ray`, import.meta.url), 'utf8'))
const setup = (x: Partial<Setup> = {}): Setup => ({ theory: theory('G'), space: { geometry: 'BCC8', size: [12, 12, 12], ends: ['closed', 'closed', 'closed'] }, sources: [], events: [], readings: AS_WRITTEN, seed: 1, ...x })
const share = (w: World, name: string) => w.count(name) / w.of[name].length

test('a theory reads back as it was written', () => {
  for (const name of ['G', 'XOR', 'XOR+XOR']) { const t = theory(name); assert.deepEqual(read.theory(write.theory(t)), t) }
})
test('a lone ray steps once a tick', () => {
  const t = theory('G'); t.rules = t.rules.filter(r => ['/c', '/4'].includes(r.id))
  const w = new World(setup({ theory: t, space: { geometry: 'LINE2', size: [21, 1, 1], ends: ['open', 'open', 'open'] }, events: [{ tick: 0, edit: { do: 'light', points: { at: ['-5,0,0'] }, ways: 'x > 0' } }] }))
  for (let k = 1; k <= 10; k++) { w.run(); assert.equal(w.count('active'), 1); assert.equal(w.space.at[Math.floor(w.of.active.indexOf(1) / 2) * 3], -5 + k) }
})
test('G alone beats: every edge meets, every point is made again', () => {
  const w = new World(setup()); w.run()
  for (let k = 0; k < 6; k++) { assert.equal(share(w, 'active'), 1); const met = w.count('met'); w.run(); assert.equal(w.count('met') - met, w.space.P * 8) }
})
test('one body melts the beat, as in G\'s own World: about .36 lit, .41 folded', () => {
  const w = new World(setup({ space: { geometry: 'BCC8', size: [16, 16, 16], ends: ['closed', 'closed', 'closed'] }, sources: [{ points: { at: ['0,0,0'] }, bright: '.25', moves: true }] }))
  w.run(60); let lit = 0, folded = 0; const T = 200
  for (let k = 0; k < T; k++) { w.run(); lit += share(w, 'active') / T; folded += w.of.into.reduce((a, x) => a + (x >= 0 ? 1 : 0), 0) / w.space.P / T }
  assert(Math.abs(lit - .36) < .03 && Math.abs(folded - .41) < .03, `lit ${lit}, folded ${folded}`)
})
test('the density is what is held, always', () => {
  const w = new World(setup({ sources: [{ points: { at: ['0,0,0'] }, bright: '.5' }], readings: { ...AS_WRITTEN, folds: 'all it holds', lights: 'all it holds' } })); w.run(40)
  for (let n = 0; n < w.space.P; n++) { let k = n, i = 0; while (w.of.into[k] >= 0 && i++ < 5000) k = w.of.into[k]; assert(i < 5000, 'held in a circle') }
})
test('a world is taken over where it was left', () => {
  const s = setup({ sources: [{ points: { at: ['0,0,0'] }, bright: '.5' }] }), a = new World(s), b = new World(s)
  a.run(10); b.load(a.save()); a.run(10); b.run(10); assert.equal(a.hash(), b.hash())
})
const LANGUAGES: [string, (dir: string) => [string, string[]][]][] = [
  ['js', () => [['node', ['run.js']]]], ['ts', () => [['node', ['run.ts']]]], ['py', () => [['python3', ['run.py']]]],
  ['c', () => [['cc', ['-O1', 'run.c', '-o', 'run']], ['./run', []]]], ['cpp', () => [['c++', ['-O1', 'run.cpp', '-o', 'run']], ['./run', []]]], ['rs', () => [['rustc', ['-O', 'run.rs']], ['./run', []]]],
]
test('every language gives the same world', { concurrency: true }, async t => {
  await Promise.all(['G', 'XOR', 'XOR+XOR'].flatMap(name => {
    const s = setup({ theory: theory(name), space: { geometry: name === 'G' ? 'BCC8' : 'FCC12', size: [6, 6, 6], ends: ['closed', 'open', 'twisted'] }, start: { lit: '.3' }, sources: [{ points: { where: 'r < 1.8' }, bright: '.5', polarity: 'sign(z)', charge: '1' }, { points: { at: ['2,2,0'] }, bright: '.3', moves: true, momentum: [3, 0, 0], mass: 6, when: 't % 3 < 2' }] })
    const w = new World(s), run = w.written(20); w.run(20); const hash = w.hash(), active = w.count('active')
    return LANGUAGES.map(([id, how]) => t.test(`${name} in ${id}`, async () => {
      const l = language(id)!, dir = mkdtempSync(join(tmpdir(), 'physics-')); writeFileSync(join(dir, `run.${l.extension}`), l.file(run)); let out = ''
      try { for (const [command, args] of how(dir)) out = (await start(command, args, { cwd: dir })).stdout } finally { rmSync(dir, { recursive: true }) }
      const got = JSON.parse(out); assert.equal(got.hash, hash); assert.equal(got.active, active)
    }))
  }))
})
