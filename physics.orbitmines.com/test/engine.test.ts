// The engine gives the same worlds however it is run: on one thread, on many, and on the graphics card, against the worlds it
// gave when they were kept (engine.hashes.json, physics/Fingerprint.ts). A change to what the engine does fails here until
// the hashes are made again (`node test/engine.test.ts --keep`) and that change is meant.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, World, type Setup } from '../physics/World.ts'
import { Field } from '../physics/Field.ts'
import { behaviour } from '../physics/Fingerprint.ts'
import { cardBrowser, onCard } from '../physics/Card.ts'

const KEPT = new URL('engine.hashes.json', import.meta.url), kept = JSON.parse(readFileSync(KEPT, 'utf8')) as Record<string, string>
if (process.argv.includes('--keep')) { writeFileSync(KEPT, JSON.stringify(behaviour(), null, 1) + '\n'); process.exit(0) }
const differ = (a: Record<string, string>) => Object.keys(a).filter(k => a[k] !== kept[k])

test('every kept world is as it was, on one thread', () => {
  if (process.env.PHYSICS_THREADS && process.env.PHYSICS_THREADS !== '1') return
  const now = behaviour(); assert.deepEqual(Object.keys(now).sort(), Object.keys(kept).sort()); assert.deepEqual(differ(now), [])
})
test('on four threads, every kernel shared out however small, the same worlds', () => {
  const out = execFileSync(process.execPath, ['--input-type=module', '-e', `const { behaviour } = await import(${JSON.stringify(new URL('../physics/Fingerprint.ts', import.meta.url).href)}); console.log(JSON.stringify(behaviour(undefined, /^(G|XOR\\+XOR) (plain|joined|open) (every match|one a point) /)))`], { env: { ...process.env, PHYSICS_THREADS: '4', PHYSICS_LEAST: '1' }, encoding: 'utf8', maxBuffer: 1 << 26 })
  const now = JSON.parse(out.trim().split('\n').pop()!) as Record<string, string>
  assert.ok(Object.keys(now).length >= 20); assert.deepEqual(differ(now), [])
})
test('on the graphics card, the rays to the bit and the field within its rounding', { skip: process.env.PHYSICS_CARD === '0' || !cardBrowser() ? 'no graphics card here' : false }, () => {
  for (const [name, level, near] of [['G', 'rays', 0], ['XOR+XOR', 'rays', 0], ['G', 'field', 1e-4], ['XOR+XOR', 'field', 2e-2]] as const) for (const trades of ['every match', 'one a point'] as const) {
    const theory = read.theory(readFileSync(new URL(`../physics/theories/${name}.ray`, import.meta.url), 'utf8'))
    const setup: Setup = { theory, space: { geometry: 'EVEN24', size: [10, 10, 10], ends: ['closed', 'closed', 'closed'] }, events: [], readings: { ...AS_WRITTEN, trades }, seed: 7, start: { lit: '.2' },
      sources: [{ points: { where: 'r < 1.6' }, bright: '.3', ...(theory.carried.includes('polarity') ? { polarity: 'sign(z)' } : {}) }, { points: { at: ['3,0,0'] }, bright: '.05', moves: true, mass: 9, momentum: [0, 4, 0] }] }
    const mk = () => { const w = new World(setup); return level === 'field' ? new Field(w, true) : w }, a = mk(), b = mk()
    assert.ok(onCard(b, level, true), `${name} ${level} goes on the card`)
    a.run(3); a.run(5); b.run(3); b.run(5)
    const wa = a instanceof Field ? a.world : a, wb = b instanceof Field ? b.world : b
    assert.ok(wa.state.every((v, i) => v === wb.state[i]), `${name} ${level} ${trades}: the world's whole numbers the same`)
    if (a instanceof Field && b instanceof Field) { let far = 0; for (let i = 0; i < a.reals.length; i++) far = Math.max(far, Math.abs(a.reals[i] - b.reals[i])); assert.ok(far <= near, `${name} field ${trades}: ${far} apart`) }
  }
})

// the page's bundler reads `new URL('…', import.meta.url)` as a file to put in the bundle: one that names no file (a folder, '.')
// breaks the editor ("Module not found: Can't resolve '.'"), so the engine reaches what is beside it through node:path instead
test('the page can bundle the engine: every new URL off import.meta.url names a file there', () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..'), bad: string[] = []
  const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (f !== 'node_modules' && !f.startsWith('.')) walk(p); continue } if (!/\.tsx?$/.test(f)) continue
    for (const m of readFileSync(p, 'utf8').matchAll(/new URL\(\s*(['"`])([^'"`]*)\1\s*,\s*import\.meta\.url\s*\)/g)) { const to = join(dirname(p), m[2]); if (!existsSync(to) || statSync(to).isDirectory()) bad.push(`${p.slice(root.length + 1)}: new URL('${m[2]}', import.meta.url)`) } } }
  for (const d of ['physics', 'ray', 'session', 'languages', 'interface']) walk(join(root, d))
  assert.deepEqual(bad, [])
})
