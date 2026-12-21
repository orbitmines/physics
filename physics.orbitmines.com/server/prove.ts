/*
 * A THEORY OF ONE'S OWN, GIVEN TO THE REPOSITORY'S PROVER. Run by itself (Repository.ts, `prove`), with the repository's own Ray:
 * its sources are loaded as `ray gen` loads them, the session's rules are read beside its G, asked the same theorems, and what
 * each comes to is written down. Nothing in the repository is written to.
 *
 *   node --import tsx server/prove.ts <repository> <theory.ray> <answers.json> [ids of rules that are G's, unchanged]
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const [repo, file, into] = process.argv.slice(2, 5).map(x => resolve(x)), same = new Set((process.argv[5] ?? '').split(',').filter(Boolean)), boot = (f: string) => import(pathToFileURL(join(repo, 'implementation/ray/bootstrap', f)).href), began = Date.now()
const say = (x: string) => console.log(`${String(Math.round((Date.now() - began) / 1000)).padStart(4)} s  ${x}`), at = { file: '<session>', line: 0, col: 0 }
const { Runtime } = await boot('runtime.ts'), { findProjects, load } = await boot('project.ts'), { parse } = await boot('parser.ts')
say('Reading the repository\'s sources, which takes about a minute'); const rt = new Runtime()
rt.hosted['Catalogue.number'] = (t: unknown) => { const n = Number(String(t).trim()); return Number.isFinite(n) ? n : null }
rt.hosted['Catalogue.numbers'] = (t: unknown) => [...String(t).matchAll(/-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?/g)].map(m => Number(m[0])); rt.hosted['Measured.of'] = () => null
load(rt, findProjects(join(repo, 'implementation')).filter((p: { root: string }) => !p.root.includes('/examples')), repo)
// Its rules are put in the place of G's, in here: so everything else about G - its lattice, its questions, all that is said of it
// beside its rules - is as it is, and what comes out otherwise is due to the rules. A rule that is G's own, unchanged, stays the
// repository's; only a changed one is read in the words it was written in.
const text = readFileSync(file, 'utf8').replace(/^\S.*?: Theory = class/m, 'Session: Theory = class'); if (!text.includes('Session: Theory = class')) throw new Error('That holds no theory')
type Node = { fields: Map<string, any> }
rt.run(parse(text, 'session.ray')); const G = rt.global.lookup('G').value as Node, T = rt.global.lookup('Session').value as Node, idOf = (r: Node) => String(r.fields.get('id')), its = G.fields.get('rules') as Node[], own = new Map(its.map(r => [idOf(r), r]))
// In G's order: those of G's kept or changed, and then what the session has besides.
const theirs = new Map(((T.fields.get('rules') ?? []) as Node[]).map(r => [idOf(r), r]))
G.fields.set('rules', [...its.map(r => same.has(idOf(r)) ? r : theirs.get(idOf(r))).filter(Boolean), ...[...theirs].filter(([i]) => !own.has(i)).map(x => x[1])])
const mine = (rt.member(rt.member(G, 'equation', rt.global, at), 'terms', rt.global, at) as Node[]).map(t => `${t.fields.get('rule')?.fields.get('id')} ${t.fields.get('doing')?.fields.get('rays')?.fields?.get('source') ?? ''}`)
say(`The rules are read as ${mine.length} terms of the line's equation`); for (const t of mine) say(`  ${t}`)
say('Proving, which takes about six minutes')
const prover = rt.instantiate(rt.global.lookup('Prover').value, [{ name: 'theory', value: G }], rt.global, at, true), proved = rt.member(rt.member(prover, 'proof', rt.global, at), 'proved', rt.global, at) as { fields: Map<string, unknown> }[]
const plain = (x: unknown) => typeof x === 'string' || typeof x === 'boolean' || typeof x === 'number' ? x : null
const answers = proved.map(p => ({ id: String(p.fields.get('theorem')), says: String(plain(p.fields.get('concluded')) ?? ''), stands: p.fields.get('standing') !== false }))
writeFileSync(into, JSON.stringify({ terms: mine, seconds: Math.round((Date.now() - began) / 1000), answers })); say(`${answers.length} theorems asked, ${answers.filter(a => a.says).length} answered`)
