/*
 * THE REPOSITORY'S OWN TRANSLATION, KEPT AWAKE. Run by itself (RayService.ts) with the repository's Ray loaded once - as `ray gen`
 * loads it, a minute - and then asked, line by line on its input, to write a class as TypeScript from a version of its file: the
 * same words `ray gen` would write for it, so a block changed in the editor runs at once as it would once generated.
 *
 *   node --import tsx server/ray.service.ts <repository>
 *   in:  {"id":1,"file":"implementation/physics.ray/Strip.ray","text":"…","classes":["Ink"],"trace":["Strip"]}
 *   out: {"id":1,"classes":{"Ink":"export class Ink …"}}  or  {"id":1,"failed":"…"}
 *
 * `trace`: classes whose every statement is first marked with `Trace.at("line:col")`, where it stands in the file, so what a
 * statement draws can be told. Nothing is kept: after each answer the classes are as the repository writes them again.
 */
import { createInterface } from 'node:readline'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const repo = resolve(process.argv[2] ?? '..'), began = Date.now(), boot = (f: string) => import(pathToFileURL(join(repo, 'implementation/ray/bootstrap', f)).href)
const say = (x: object) => process.stdout.write(JSON.stringify(x) + '\n')
const { Runtime } = await boot('runtime.ts'), { findProjects, load } = await boot('project.ts'), { parse } = await boot('parser.ts')
const rt = new Runtime()
rt.hosted['Catalogue.number'] = (t: unknown) => { const n = Number(String(t).trim()); return Number.isFinite(n) ? n : null }
rt.hosted['Catalogue.numbers'] = (t: unknown) => [...String(t).matchAll(/-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?/g)].map(m => Number(m[0])); rt.hosted['Measured.of'] = () => null
load(rt, findProjects(join(repo, 'implementation')).filter((p: { root: string }) => !p.root.includes('/examples')), repo)
const TS = rt.global.lookup('TypeScript')?.value, at = { file: '<editor>', line: 0, col: 0 }
say({ ready: true, seconds: Math.round((Date.now() - began) / 1000) })

type Node = { kind: string, loc?: { line: number, col: number }, [k: string]: unknown }
/** Before every statement of a block, and of every block inside it, where it is. */
function mark(b: Node, file: string) {
  if (b?.kind !== 'program') return
  const out: Node[] = []
  for (const s of b.statements as Node[]) { if (s.kind !== 'label' && s.loc) out.push((parse(`Trace.at("${s.loc.line}:${s.loc.col}")`, file).statements as Node[])[0]); out.push(s); inner(s, file) }
  b.statements = out
}
function inner(e: unknown, file: string) {
  if (!e || typeof e !== 'object') return; const n = e as Node; if (n.kind === 'program') return mark(n, file)
  for (const [k, v] of Object.entries(n)) { if (k === 'loc') continue; if (Array.isArray(v)) v.forEach(x => inner(x, file)); else if (v && typeof v === 'object') inner(v, file) }
}
/** Whether anything in it is a path - the only way Ray writes a file. */
const writes = (e: unknown): boolean => !!e && typeof e === 'object' && ((e as Node).kind === 'path' || Object.entries(e as Node).some(([k, v]) => k !== 'loc' && (Array.isArray(v) ? v.some(writes) : writes(v))))
function emit(q: { file: string, text: string, classes?: string[], trace?: string[] }) {
  const file = join(repo, q.file), ast = parse(q.text, file) as Node, tops = (ast.statements as Node[]).filter(s => s.kind === 'define' && (s.value as Node)?.kind === 'class')
  const want = tops.filter(s => !q.classes?.length || q.classes.includes((s.names as string[])[0])); if (!want.length) throw new Error(`${q.file} defines none of ${q.classes?.join(', ')}`)
  const was = new Map<string, unknown>(), out: Record<string, string> = {}
  try {
    for (const s of want) {
      const name = (s.names as string[])[0], b = rt.global.lookup(name); if (!b) throw new Error(`${name} is not a class the repository knows: a new one is written in the file and generated`)
      if (writes(s.value)) throw new Error(`${name} writes files (a path, @./…): that is not run from the editor`)
      was.set(name, b.value); if (q.trace?.includes(name)) for (const m of ((s.value as Node).body as Node).statements as Node[]) if (m.kind === 'method' && m.body) inner(m.body, file)
      b.value = rt.eval(s.value, rt.global)
    }
    for (const name of was.keys()) out[name] = String(rt.callMethod(rt.global.lookup(name).value, 'as', [{ value: TS }], rt.global, at))
  } finally { for (const [name, v] of was) rt.global.lookup(name).value = v }
  return out
}
for await (const line of createInterface({ input: process.stdin })) {
  let id: unknown; try { const q = JSON.parse(line); id = q.id; say({ id, classes: emit(q) }) } catch (e) { say({ id, failed: (e as Error).message }) }
}
