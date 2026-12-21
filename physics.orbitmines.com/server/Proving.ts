// A session's rules, as the repository's prover is given them: those that are G's as they are here, and what the rest come to.
import type { Value } from '../ray/Graph.ts'
import { read, write } from '../ray/Program.ts'
import { THEORIES, theoryOf } from '../session/Session.ts'
import type { Stored } from './Store.ts'
import { proof, prove, theorems } from './Repository.ts'

/** The editor's own Transport has no counterpart in the repository's G, where a body is carried by its medium: left out, and said. */
const ABSENT = '/S.v'
function given({ graph, id }: Stored) {
  const t = theoryOf(graph, id), its = new Map(read.theory(THEORIES.G).rules.map(r => [r.id, write.rule(r)])), rules = t.rules.filter(r => !(r.id === ABSENT && write.rule(r) === its.get(ABSENT)))
  return { name: t.name, text: write.theory({ ...t, rules }), unchanged: rules.filter(r => write.rule(r) === its.get(r.id)).map(r => r.id), changed: rules.filter(r => write.rule(r) !== its.get(r.id)).map(r => `${r.id} ${r.name}`), gone: [...its.keys()].filter(i => i !== ABSENT && !rules.some(r => r.id === i)) }
}
/** What is known of it now; with `go`, it is proved if it was not. Beside each answer, what the repository's G comes to. */
export function proving(stored: Stored, by: string, go = false) {
  const g = given(stored), p = go ? prove(g.name, g.text, g.unchanged, by) : proof(g.text, g.unchanged), its = new Map(theorems().map(t => [t.id, { asks: t.asks, ...t.answers.find(a => a.theory === 'G') }]))
  const answers = 'proof' in p && p.proof ? p.proof.answers.map(a => { const b = its.get(a.id); return { ...a, asks: b?.asks ?? '', was: b?.says ?? '', law: b?.says === a.says ? b?.law : undefined, wasLaw: b?.law, differs: (b?.says ?? '') !== a.says } }) : undefined
  return { name: g.name, changed: g.changed, gone: g.gone, job: p.job, terms: 'proof' in p ? p.proof?.terms : undefined, answers } as unknown as Value
}
