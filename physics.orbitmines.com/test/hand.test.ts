import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, afterUnfold, lower } from '../physics/Kernel.ts'

const theory = (name: string) => read.theory(readFileSync(new URL(`../physics/theories/${name}.ray`, import.meta.url), 'utf8'))

// Creation's hand-back (what it does after `x.unfold`) is drawn once the pass's lights have landed: in its own kernel, never also in the
// kernel that lights (2026-12-28, the nucleus ledger), whether the body is a block or a bare `if`.
test('the hand-back runs once, after the lights', () => {
  const th = theory('XOR+XOR'), i = th.rules.findIndex(r => r.id === '/M.2'), pass = lower(th, AS_WRITTEN, { extra: true }).passes[i]
  const text = (k: string) => JSON.stringify(pass.kernels.find(x => x.name === k)?.body ?? null)
  assert.ok(pass.kernels.some(k => k.name === `rule${i}_hand`))
  assert.ok(!text(`rule${i}`).includes('wrote_polarity'), 'the lighting kernel signs no drawn way')
  assert.ok(text(`rule${i}_hand`).includes('wrote_polarity'))
  const rule = th.rules[i], bare = { ...rule, body: (rule.body as any).statements[0] }, split = afterUnfold(bare as any)!
  assert.equal((split.first as any).construct, 'if')
  assert.equal((split.first as any).yes.statements.length, 1, 'a bare if keeps only the unfold')
  assert.ok(theory('G').rules.every(r => afterUnfold(r) === null), "G's creation has nothing after its unfold")
})
