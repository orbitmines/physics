// one law on one theory in a worktree: HERE = worktree's inner folder, LAW, TH; prints a JSON verdict line (state, value, says)
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const here = process.env.HERE, { testLaw } = await import(join(here, 'session/Laws.ts'))
const TH = process.env.TH ?? 'G', text = readFileSync(join(here, `physics/theories/${TH}.ray`), 'utf8'), t0 = Date.now()
for (const id of process.env.LAW.split(',')) {
  let v; try { v = testLaw(id, text, TH) } catch (e) { v = { state: 'error', says: e.message, checks: [] } }
  console.log(JSON.stringify({ law: id, theory: TH, state: v.state, value: v.value, says: v.says, checks: (v.checks ?? []).map(c => [c.name, c.ok, c.value]), min: +((Date.now() - t0) / 60000).toFixed(1) }))
}
