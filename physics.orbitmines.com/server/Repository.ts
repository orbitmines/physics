/*
 * THE REPOSITORY THIS STANDS IN, managed from the page: its Ray sources read and written, its own commands run (generate, test,
 * measure, fetch, record) with what they print, its theorems and what they rest on, and what was changed since it was last kept,
 * looked at and kept. Only for who sits at the computer that runs this, and for a model where its owner switched that on.
 *
 * What is generated is never written by hand, here neither: only sources are, and the generator writes the rest. Every file is
 * put aside before it is written over (.data/before), so it can be taken back though it was never kept in git.
 */
import { spawn, execFile, type ChildProcess } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { promisify } from 'node:util'
import { config } from './config.ts'

const repo = realpathSync(config.repository), run = promisify(execFile), cli = 'implementation/ray/bootstrap/cli.ts'
export const tsx = [join(repo, 'node_modules/tsx/dist/esm/index.mjs'), resolve(repo, '../physics/node_modules/tsx/dist/esm/index.mjs'), resolve(config.here, '../node_modules/tsx/dist/esm/index.mjs'), resolve(config.here, '../../physics/node_modules/tsx/dist/esm/index.mjs')].find(existsSync)
const GENERATED = /^(languages|tests|visuals|theorems|data)\//, SKIP = new Set(['node_modules', '.git', '.next', '.data', '__pycache__', '.raw', 'languages', 'tests', 'visuals', 'theorems', 'data']), READ = /\.(ray|md|ts|tsx|c|json|css|cff)$/, WRITE = /\.(ray|md)$/

/** Whether a model may work in it: its owner's switch (server/Models.ts). */
let given = () => false
export const lend = (f: () => boolean) => { given = f }
export const lent = () => given()

// ---- Its sources ----
export type Entry = { path: string, bytes: number, write: boolean, changed?: string }
export async function sources(): Promise<Entry[]> {
  const out: Entry[] = [], marks = new Map((await status()).files.map(f => [f.path, f.how]))
  const walk = (dir: string, deep: number) => { for (const e of readdirSync(join(repo, dir), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) {
    if (e.name.startsWith('.') && !e.name.endsWith('.ray') || SKIP.has(e.name) || (!deep && e.name === 'physics.orbitmines.com')) continue
    const path = dir ? `${dir}/${e.name}` : e.name
    if (e.isDirectory()) walk(path, deep + 1); else if (e.isFile() && WRITE.test(e.name)) out.push({ path, bytes: statSync(join(repo, path)).size, write: true, ...(marks.has(path) ? { changed: marks.get(path) } : {}) })
  } }
  walk('', 0); return out
}
/** A path inside the repository, and nowhere else, whatever links lie on the way. */
function inside(path: string, write = false) {
  const p = String(path).replaceAll('\\', '/'), full = resolve(repo, p), rel = relative(repo, full).replaceAll(sep, '/')
  if (!rel || rel.startsWith('..') || rel.split('/').some(x => x === '.git' || x === 'node_modules' || x === '.data' || x.startsWith('.env'))) throw new Error('That is not a file of this repository')
  let there = full; while (!existsSync(there)) there = dirname(there); const real = realpathSync(there); if (real !== repo && !real.startsWith(repo + sep)) throw new Error('That leads out of this repository')
  if (!READ.test(rel) || (write && !WRITE.test(rel))) throw new Error(write ? 'Only Ray sources and notes are written here' : 'That is not text to be read here')
  if (write && GENERATED.test(rel)) throw new Error(`${rel} is generated: change the source it comes from, and generate it again`)
  return { full, rel }
}
export function file(path: string) { const { full, rel } = inside(path); if (!existsSync(full)) throw new Error(`There is no ${rel}`); return { path: rel, text: readFileSync(full, 'utf8'), write: WRITE.test(rel) && !GENERATED.test(rel), when: statSync(full).mtimeMs } }
/** Written, unless someone else wrote it since it was read (`when`). What it held is put aside. */
export async function write(path: string, text: string, when?: number) {
  const { full, rel } = inside(path, true); if (text.length > 4e6) throw new Error('That is too much for one file')
  if (existsSync(full)) {
    if (when !== undefined && Math.abs(statSync(full).mtimeMs - when) > 1) throw new Error(`${rel} was changed since it was opened here: open it again to see what it holds now`)
    const aside = join(config.data, 'before', rel, new Date().toISOString().replace(/[:.]/g, '-')); mkdirSync(dirname(aside), { recursive: true }); writeFileSync(aside, readFileSync(full))
  } else mkdirSync(dirname(full), { recursive: true })
  const t = `${full}.${process.pid}`; writeFileSync(t, text); renameSync(t, full)
  return { ...file(rel), says: rel.endsWith('.ray') ? await check(rel) : '' }
}
/** What its parser says of a file: nothing where it reads. */
export async function check(path: string): Promise<string> {
  const { rel } = inside(path); if (!tsx) return 'The repository\'s tools are not installed here (tsx), so it was not read back'
  try { await run(process.execPath, ['--import', tsx, cli, 'check', rel], { cwd: repo, timeout: 60_000, maxBuffer: 1e7 }); return '' } catch (e) { const x = e as { stdout?: string, stderr?: string, message: string }; return (x.stderr || x.stdout || x.message).split('\n').filter(l => l.trim() && !/^\s+at |^Node\.js/.test(l)).slice(0, 6).join('\n').slice(0, 1500) }
}
/** Where something is written: every line of the sources that has it. */
export async function find(text: string) {
  const q = String(text).trim(); if (q.length < 2) return []
  const { stdout } = await run('git', ['grep', '-n', '-I', '-F', '-i', '--untracked', '--max-count=20', '-e', q, '--', '*.ray', '*.md', ...['languages', 'tests', 'visuals', 'theorems', 'data', 'physics.orbitmines.com'].map(d => `:(exclude)${d}`)], { cwd: repo, maxBuffer: 2e7 }).catch(e => { if ((e as { code?: number }).code === 1) return { stdout: '' }; throw e })
  return stdout.split('\n').filter(Boolean).slice(0, 300).map(l => { const [path, n, ...rest] = l.split(':'); return { path, line: Number(n), text: rest.join(':').trim().slice(0, 240) } })
}

// ---- What was changed, and keeping it ----
const git = async (...a: string[]) => (await run('git', a, { cwd: repo, maxBuffer: 6e7, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } })).stdout
export async function status() {
  const all = (await git('status', '--porcelain=v1', '-z', '--untracked-files=all')).split('\0'), files: { path: string, how: string }[] = []
  for (let i = 0; i < all.length; i++) { const x = all[i]; if (!x) continue; const how = x.slice(0, 2).trim(); files.push({ path: x.slice(3), how: how === '??' ? 'new' : how.includes('D') ? 'gone' : 'changed' }); if (/[RC]/.test(how)) i++ }
  const branch = (await git('branch', '--show-current')).trim(), ahead = Number((await git('rev-list', '--count', '@{upstream}..HEAD').catch(() => '')).trim()) || 0
  return { branch, ahead, files }
}
export const log = async (many = 30) => (await git('log', `-${Math.max(1, Math.min(300, many))}`, '--format=%h%x1f%s%x1f%an%x1f%ct')).split('\n').filter(Boolean).map(l => { const [id, says, who, when] = l.split('\x1f'); return { id, says, who, when: Number(when) * 1000 } })
const known = async (paths: string[]) => { const has = new Set((await status()).files.map(f => f.path)), bad = paths.find(p => !has.has(p)); if (bad !== undefined) throw new Error(`${bad} is not changed`); return paths }
export async function diff(path: string) {
  const f = (await status()).files.find(x => x.path === path); if (!f) return ''
  if (f.how === 'new') return READ.test(path) ? readFileSync(join(repo, path), 'utf8').slice(0, 4e5).split('\n').map(l => `+${l}`).join('\n') : '(a new file)'
  return (await git('diff', 'HEAD', '--no-color', '--', path)).slice(0, 4e5)
}
export async function show(id: string) { if (!/^[0-9a-f]{4,40}$/.test(id)) throw new Error('Not one of its steps'); return (await git('show', '--no-color', '--stat', '--patch', id)).slice(0, 4e5) }
/** These files, kept as one step: nothing else that was changed goes with it. */
export async function keep(says: string, paths: string[]) {
  const m = String(says).trim(); if (!m) throw new Error('Say in a few words what it is'); if (!paths.length) throw new Error('Choose what to keep')
  await known(paths); await git('add', '-A', '--', ...paths); await git('commit', '-q', '-m', m.slice(0, 2000), '--only', '--', ...paths); return (await log(1))[0]
}
/** Back to what was kept last. What it held is put aside first. */
export async function back(path: string) {
  await known([path]); const full = join(repo, path)
  if (existsSync(full) && statSync(full).isFile()) { const aside = join(config.data, 'before', path, new Date().toISOString().replace(/[:.]/g, '-')); mkdirSync(dirname(aside), { recursive: true }); writeFileSync(aside, readFileSync(full)) }
  const f = (await status()).files.find(x => x.path === path)!; if (f.how === 'new') throw new Error('It was never kept, so there is nothing to go back to'); await git('checkout', 'HEAD', '--', path); return true
}

// ---- Its commands ----
export const LANGUAGES = ['TypeScript', 'Python', 'Ruby', 'Java', 'C#', 'Go', 'C++', 'Rust', 'Lean', 'Swift', 'Julia', 'R', 'Wolfram']
type Command = { name: string, about: string, names?: string, args: (names: string[]) => string[], /** Not one to be started by its name. */ own?: true }
export const COMMANDS: Record<string, Command> = {
  pictures: { name: 'Generate what the pictures run', about: 'The rules derived again and written as TypeScript, which is what every picture here is run and drawn by. Took about six minutes here', args: () => ['gen', 'TypeScript'] },
  gen: { name: 'Generate everything', about: 'Every language, test, theorem and kernel, from the sources', names: `only these languages: ${LANGUAGES.join(', ')}`, args: n => ['gen', ...n] },
  test: { name: 'Test', about: 'Every requirement the sources state, on every fixture of its kind', names: 'projects', args: n => ['test', ...n] },
  measure: { name: 'Measure', about: 'The model run on the generated package: densities, the law', names: 'names of measurements', args: n => ['measure', ...n] },
  data: { name: 'Fetch catalogues', about: 'What was measured by others, from those who did', names: 'names of catalogues', args: n => ['data', ...n] },
  prove: { name: 'Prove a session\'s rules', about: 'The theorems asked of G, asked of the rules in a session', own: true, args: n => n },
  visuals: { name: 'Record pictures', about: 'The repository\'s own films and stills, in a browser of its own', names: 'names of pictures', args: n => ['visuals', ...n] },
}
export type Job = { id: number, /** Of a proof: which. */ proof?: string, what: string, names: string[], by: string, from: number, to?: number, code?: number | null, waits?: boolean, stopped?: boolean, lines: string[] }
const jobs: Job[] = []; let going: { job: Job, child: ChildProcess } | undefined, count = 0
const after = new Set<(j: Job) => void>()
/** Told when one of its commands is over. */
export const done = (f: (j: Job) => void) => { after.add(f) }
const next = () => {
  const job = jobs.find(j => j.waits); if (going || !job) return
  job.waits = false; job.from = Date.now()
  const child = spawn(process.execPath, ['--import', tsx!, ...(job.proof ? [join(config.here, 'server/prove.ts'), repo, join(proofs, `${job.proof}.ray`), join(proofs, `${job.proof}.json`), same.get(job.proof) ?? ''] : [cli, ...COMMANDS[job.what].args(job.names)])], { cwd: repo, stdio: ['ignore', 'pipe', 'pipe'], detached: true, env: { ...process.env, NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --max-old-space-size=8192`.trim(), /* the bundler the pictures are made with, where the repository has none of its own */ NODE_PATH: [process.env.NODE_PATH, join(config.here, 'node_modules')].filter(Boolean).join(':') } }); going = { job, child }
  let part = ''; const line = (b: Buffer) => { part += b.toString('utf8'); const ls = part.split(/\r?\n|\r/); part = ls.pop()!; for (const l of ls) if (l.trim()) job.lines.push(l.slice(0, 600)); if (job.lines.length > 5000) job.lines.splice(0, job.lines.length - 4000) }
  child.stdout!.on('data', line); child.stderr!.on('data', line)
  const over = (code: number | null) => { if (job.to) return; if (part.trim()) job.lines.push(part.slice(0, 600)); job.to = Date.now(); job.code = code; going = undefined; after.forEach(f => f(job)); next() }
  child.on('error', e => { job.lines.push(e.message); over(1) }); child.on('close', over)
}
/** One at a time, as they write to the same places: another waits for its turn. */
export function start(what: string, names: string[], by: string): Job {
  if (!Object.hasOwn(COMMANDS, what) || COMMANDS[what].own) throw new Error(`There is no "${what}": ${Object.keys(COMMANDS).join(', ')}`); if (!tsx) throw new Error('The repository\'s tools are not installed here: `npm install` in it')
  if (!names.every(n => /^[\w.+#-]{1,80}$/.test(n) && !n.startsWith('-'))) throw new Error('Names are letters, numbers and dots')
  return queue({ id: ++count, what, names, by, from: Date.now(), waits: true, lines: [] })
}
function queue(job: Job) {
  jobs.push(job); while (jobs.length > 40) { const i = jobs.findIndex(j => j.to); if (i < 0) break; jobs.splice(i, 1) }
  next(); return job
}
export function stop(id: number) { const j = jobs.find(x => x.id === id); if (!j || j.to) return false; j.stopped = true; if (j.waits) { j.waits = false; j.to = Date.now(); j.code = null } else if (going?.job === j) { const { pid } = going.child; try { process.kill(-pid!, 'SIGTERM') } catch { /* gone already */ } } return true }
export const listed = () => jobs.map(({ lines, ...j }) => ({ ...j, said: lines.length, last: lines.at(-1) ?? '' })).reverse()
export function printed(id: number, from = 0) { const j = jobs.find(x => x.id === id); if (!j) throw new Error('There is no such run'); const { lines, ...is } = j; return { ...is, lines: lines.slice(Math.max(0, from)), said: lines.length } }
export const close = () => { if (going) try { process.kill(-going.child.pid!, 'SIGTERM') } catch { /* gone */ } }

// ---- A session's own rules, given to the prover (prove.ts) ----
const proofs = join(config.data, 'proofs'), same = new Map<string, string>()
export type Proof = { terms: string[], seconds: number, answers: { id: string, says: string, stands: boolean }[] }
/** Which proof these rules have: by what they say, and by the sources they are proved with. */
function proofOf(theory: string, unchanged: string[]) {
  const h = createHash('sha256').update(JSON.stringify([theory, unchanged])), walk = (d: string) => { for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(ray|ts)$/.test(e.name)) h.update(e.name).update(readFileSync(p)) } }
  walk(join(repo, 'implementation/physics.ray')); return h.digest('hex').slice(0, 24)
}
export function proof(theory: string, unchanged: string[]): { id: string, job?: number, proof?: Proof } {
  const id = proofOf(theory, unchanged), at = join(proofs, `${id}.json`), j = jobs.findLast(j => j.proof === id && !j.to); return { id, ...(j ? { job: j.id } : {}), ...(existsSync(at) ? { proof: JSON.parse(readFileSync(at, 'utf8')) } : {}) }
}
export function prove(name: string, theory: string, unchanged: string[], by: string) {
  const had = proof(theory, unchanged); if (had.proof || had.job) return had; if (!tsx) throw new Error('The repository\'s tools are not installed here: `npm install` in it')
  mkdirSync(proofs, { recursive: true }); writeFileSync(join(proofs, `${had.id}.ray`), theory); same.set(had.id, unchanged.filter(x => /^\/[\w.]+$/.test(x)).join(','))
  return { id: had.id, job: queue({ id: ++count, proof: had.id, what: 'prove', names: [name.slice(0, 60)], by, from: Date.now(), waits: true, lines: [] }).id }
}

// ---- What was proved ----
export type Theorem = { id: string, asks: string, /** The rules it rests on, by name (ANNIHILATION…). */ rules: string[], answers: { theory: string, says: string, /** As its page sets it: plain marks and nothing else. */ law?: string, stands: boolean, missing: number, steps: number }[] }
const PLAIN = /^(?:[^<>]|<\/?(?:i|b|sup|sub|span)>|<(?:i|b|sup|sub|span) class="[\w -]*">)*$/
let proved: { when: number, all: Theorem[] } | undefined
/**
 * One theorem's derivation, as the repository's prover left it: for each theory it was asked of, what it comes to, whether it
 * stands, what it is missing, and every step: what kind (a rule, a theorem, a reading), what it stands on, what it says, and the
 * work under it. Set as the theorem's own page sets it (its HTML, kept only where it is plain mathematics), else as written.
 */
export function derivation(id: string) {
  if (!/^[\w.-]{1,120}$/.test(id)) throw new Error('Not a theorem'); const dir = join(repo, 'theorems', id), f = join(dir, 'proof.json'); if (!existsSync(f)) throw new Error(`There is no theorem ${id}`)
  const p = JSON.parse(readFileSync(f, 'utf8')) as { theories: { theory: string, results: { signature: string }[] }[] }, readme = join(dir, 'README.md'), page = existsSync(join(dir, 'index.html')) ? readFileSync(join(dir, 'index.html'), 'utf8') : ''
  const asks = existsSync(readme) ? /^> (.+)$/m.exec(readFileSync(readme, 'utf8'))?.[1] ?? '' : '', plain = (h: string) => PLAIN.test(h) ? h : undefined, text = (h: string) => h.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim()
  // The page: each claim opens a panel by its id, each panel is a list of steps, and a step that is itself derived opens its own.
  const panels: Record<string, { title: string, claim?: string, says: string[], src: string[], steps: { kind: string, because: string, html?: string, work: string[], notes: string[], derive?: string }[] }> = {}
  for (const m of page.matchAll(/<div class="panel" id="([\w-]+)"[^>]*>([\s\S]*?)(?=<div class="panel" id=|<\/body>|$)/g)) { const head = m[2].split(/<div class="step">/)[0], claim = /<div class="claim-eq">([\s\S]*?)<\/div>/.exec(head)?.[1]
    panels[m[1]] = { title: text(/<div class="t">([\s\S]*?)<div class="n">/.exec(m[2])?.[1] ?? ''), claim: claim ? plain(claim) : undefined, says: [...head.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(x => text(x[1])), src: [...head.matchAll(/<pre class="src">([\s\S]*?)<\/pre>/g)].map(x => text(x[1])), steps: m[2].split(/<div class="step">/).slice(1).map(step => {
    const because = /<div class="because">([\s\S]*?)<span class="kind">([\s\S]*?)<\/span>/.exec(step), eq = /<div class="(?:step-eq|eq)">([\s\S]*?)<\/div>/.exec(step)?.[1], work = /<div class="work">((?:\s*<div>[\s\S]*?<\/div>)*)\s*<\/div>/.exec(step)?.[1] ?? ''
    return { kind: text(because?.[2] ?? ''), because: text(because?.[1] ?? ''), html: eq ? plain(eq) : undefined, work: [...work.matchAll(/<div>([\s\S]*?)<\/div>/g)].map(w => plain(w[1]) ?? text(w[1]).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')), notes: [...step.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(n => text(n[1])), derive: /data-derive="([\w-]+)"/.exec(step)?.[1] }
  }) } }
  const roots = [...page.matchAll(/<button class="claim" data-derive="([\w-]+)"[^>]*>\s*<div class="eq">([\s\S]*?)<\/div>/g)].map(m => ({ root: m[1], law: plain(m[2]) }))
  let n = 0; const total = p.theories.reduce((k, t) => k + t.results.length, 0)
  return { id, asks, panels, theories: p.theories.map(t => ({ theory: t.theory, results: t.results.map(r => {
    const s = JSON.parse(r.signature) as { concluded: string, standing: boolean, missing: unknown[], steps: unknown[][] }, at = n++, set = roots.length === total ? roots[at] : undefined
    return { concluded: String(s.concluded ?? ''), law: set?.law, root: set && panels[set.root] ? set.root : undefined, stands: !!s.standing, missing: (s.missing ?? []).map(m => Array.isArray(m) ? m.map(String).join(' · ') : String(m)),
      steps: (s.steps ?? []).map(x => ({ kind: String(x[0] ?? ''), from: String(x[1] ?? ''), says: String(x[2] ?? '') })) }
  }) })) }
}
export function theorems(): Theorem[] {
  const dir = join(repo, 'theorems'); if (!existsSync(dir)) return []
  const ids = readdirSync(dir).filter(i => existsSync(join(dir, i, 'proof.json'))), when = Math.max(...ids.map(i => statSync(join(dir, i, 'proof.json')).mtimeMs), ids.length)
  if (proved?.when === when) return proved.all
  const all = ids.map((id): Theorem => {
    const p = JSON.parse(readFileSync(join(dir, id, 'proof.json'), 'utf8')) as { theories: { theory: string, results: { signature: string }[] }[] }, readme = join(dir, id, 'README.md')
    const asks = existsSync(readme) ? /^> (.+)$/m.exec(readFileSync(readme, 'utf8'))?.[1] ?? '' : ''
    const set = existsSync(join(dir, id, 'index.html')) ? [...readFileSync(join(dir, id, 'index.html'), 'utf8').matchAll(/<button class="claim"[^>]*>\s*<div class="eq">([\s\S]*?)<\/div>/g)].map(m => PLAIN.test(m[1]) ? m[1] : undefined) : []
    const answers = p.theories.flatMap(t => t.results.map(r => { const s = JSON.parse(r.signature) as { concluded: string, standing: boolean, missing: unknown[], steps: unknown[] }; return { theory: t.theory, says: String(s.concluded ?? ''), stands: !!s.standing, missing: s.missing?.length ?? 0, steps: s.steps?.length ?? 0 } }))
    const rules = [...new Set(p.theories.flatMap(t => t.results.flatMap(r => (JSON.parse(r.signature) as { steps: unknown[][] }).steps.filter(x => x[0] === 'rule').map(x => String(x[1])))))]
    return { id, asks, rules, answers: answers.map((a, i) => set.length === answers.length && set[i] ? { ...a, law: set[i] } : a) }
  })
  proved = { when, all }; return all
}
/** Its page, as the repository generates it. */
export const page = (id: string) => { const p = join(repo, 'theorems', id, 'index.html'); return /^[\w.-]+$/.test(id) && !id.startsWith('.') && existsSync(p) ? readFileSync(p) : undefined }
export function theorem(id: string) { const p = join(repo, 'theorems', id, 'README.md'); if (!/^[\w.-]+$/.test(id) || !existsSync(p)) throw new Error(`There is no theorem ${id}`); return readFileSync(p, 'utf8') }
