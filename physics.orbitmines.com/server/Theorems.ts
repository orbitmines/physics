// What follows from the rules (physics/Derivation.ts): G's, as `npm run derive` left them in derivations/G.json, and a session's
// own rules, derived the same way beside the server when asked (about a minute), kept by what the rules say.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Value } from '../ray/Graph.ts'
import { read, write, type Theory } from '../ray/Program.ts'
import { THEORIES, theoryOf } from '../session/Session.ts'
import { derivationOf, listed, theorems as derived, type Found, type Numbers } from '../physics/Derivation.ts'
import { config } from './config.ts'
import type { Stored } from './Store.ts'

const G = read.theory(THEORIES.G), file = join(config.here, 'derivations', 'G.json'), proofs = join(config.data, 'proofs')
let had: { when: number, found: Found[] } | undefined
function ofG(): Found[] {
  if (!existsSync(file)) return []; const when = statSync(file).mtimeMs; if (had?.when === when) return had.found
  had = { when, found: derived(G, JSON.parse(readFileSync(file, 'utf8')) as Numbers) }; return had.found
}
export const theorems = () => listed(ofG(), G) as unknown as Value
export const derivation = (id: string) => derivationOf(ofG(), id, 'G') as unknown as Value

const running = new Map<string, number>(); let jobs = 0
/**
 * Every named theory's theorems: G's from derivations/G.json, the others' from the derive of their rules kept beside the server
 * (DATA/proofs, as a session's own rules are). With `go`, a theory not derived yet is derived, niced, one at a time (the derive is
 * heavy: some hours on a loaded machine); until then it has none.
 */
const namedHad = new Map<string, { when: number, found: Found[] }>(); let deriving = ''
export function theoremsOf(name: string, go = false): { id: string, asks: string, says: string, stands: boolean }[] {
  if (name === 'G') return (listed(ofG(), G) as unknown as { id: string, asks: string, answers: { theory: string, says: string, stands: boolean }[] }[]).map(x => ({ id: x.id, asks: x.asks, says: x.answers[0]?.says ?? '', stands: !!x.answers[0]?.stands }))
  const text = THEORIES[name]; if (!text) return []
  const t = read.theory(text), w = write.theory(t), key = createHash('sha256').update(w).digest('hex').slice(0, 16), at = join(proofs, `${key}.json`)
  if (!existsSync(at)) {
    if (go && !deriving) { mkdirSync(proofs, { recursive: true }); const src = join(proofs, `${key}.ray`); writeFileSync(src, w); deriving = name
      const c = spawn('nice', ['-n', '19', process.execPath, join(config.here, 'gen/derive.ts'), src, at], { stdio: 'ignore' }); c.on('exit', () => { deriving = '' }) }
    return []
  }
  const when = statSync(at).mtimeMs, had = namedHad.get(name)
  const found = had?.when === when ? had.found : (() => { try { const f = derived(t, JSON.parse(readFileSync(at, 'utf8')) as Numbers); namedHad.set(name, { when, found: f }); return f } catch { return [] } })()
  return found.map(x => ({ id: x.id, asks: x.asks, says: x.says, stands: !!x.stands }))
}
/** Which theory is being derived now, if any. */
export const derivingNow = () => deriving
/** What a session's rules come to beside G's; with `go`, derived where they were not. */
export function proving({ graph, id }: Stored, go = false) {
  const t: Theory = theoryOf(graph, id), mine = new Map(G.rules.map(r => [r.id, write.rule(r)]))
  const changed = t.rules.filter(r => write.rule(r) !== mine.get(r.id)).map(r => `${r.id} ${r.name}`), gone = G.rules.filter(r => !t.rules.some(x => x.id === r.id)).map(r => r.id)
  if (!changed.length && !gone.length) return { name: t.name, changed, gone } as unknown as Value
  const text = write.theory(t), key = createHash('sha256').update(text).digest('hex').slice(0, 16), at = join(proofs, `${key}.json`)
  if (!existsSync(at) && go && !running.has(key)) {
    mkdirSync(proofs, { recursive: true }); const src = join(proofs, `${key}.ray`); writeFileSync(src, text); running.set(key, ++jobs)
    const c = spawn(process.execPath, [join(config.here, 'gen/derive.ts'), src, at], { stdio: 'ignore' }); c.on('exit', () => running.delete(key))
  }
  const answers = existsSync(at) ? (() => { let mineFound: Found[]; try { mineFound = derived(t, JSON.parse(readFileSync(at, 'utf8')) as Numbers) } catch { mineFound = [] } const g = new Map(ofG().map(x => [x.id, x]))
    return [...g.values()].map(x => { const y = mineFound.find(z => z.id === x.id); return { id: x.id, asks: x.asks, says: y ? y.says : '', stands: !!y?.stands, was: x.says, differs: !y || y.says !== x.says } }) })() : undefined
  return { name: t.name, changed, gone, job: running.get(key), answers } as unknown as Value
}
