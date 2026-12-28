import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { testLaw } from '../session/Laws.ts'
import { keepStates, takeStates } from '../session/Measure.ts'
import { allRuns, hashOf, indexOf, keepRun, rawOf, replay, statesOf } from '../server/Runs.ts'

const text = (name: string) => readFileSync(new URL(`../physics/theories/${name}.ray`, import.meta.url), 'utf8')

test('a run is kept whole, never overwritten, and a replay from what it kept gives the same numbers to the bit', async () => {
  process.env.PHYSICS_CARD = '0'
  const folder = mkdtempSync(join(tmpdir(), 'runs-')), t = text('XOR')
  try {
    const keep = (key: string) => { keepStates(true); const v = testLaw('em.polarity', t, 'XOR'), st = takeStates(); keepStates(false)
      return keepRun(folder, { law: 'em.polarity', theory: 'XOR', key, version: 4, engine: 'e', measure: 'm', theoryText: t, theoryHash: hashOf(t), node: process.version, seconds: 1, at: new Date().toISOString() }, v, st) }
    const a = keep('k1'), b = keep('k2'), ix = indexOf(folder, 'em.polarity', 'XOR')
    assert.deepEqual(ix.map(e => e.id), [a, b]); assert.equal(ix[0].superseded, true); assert.equal(ix[1].superseded, undefined)
    assert.equal(allRuns(folder)[0].runs, 2)
    const raw = rawOf(folder, b)!; assert.ok(raw.worlds[0].m.series?.[0].length === 121, 'every tick kept on the processor')
    assert.ok(statesOf(folder, b)!.length >= 1, 'the last states kept')
    const r = await replay(folder, b, 'e'); assert.ok(r.ok, JSON.stringify(r.worlds))
  } finally { rmSync(folder, { recursive: true, force: true }) }
})
