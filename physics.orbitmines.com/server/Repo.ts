// What is made in the editor, as files of the repository it runs in: each session a folder of projects/ - its setup as plain
// JSON, its theory as Ray, what was done to it, line by line, and its picture - and each theory kept, as Ray. So the work done
// here is the repository's own changes, read and kept by git like any other. Never what lets someone in: no session's key.
// PROJECTS=0 for none; PROJECTS=<folder> for another place. By itself only where the editor runs inside a git repository on its own data.
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { config, log } from './config.ts'
import { Stored } from './Store.ts'
const { setupOf, theoryOf, rulesOf, lookOf, clockOf, levelOf } = await import('../session/Session.ts'), { write } = await import('../ray/Program.ts')

const root = resolve(config.here, '..'), env = process.env.PROJECTS
// a server on data of its own (a test's, a copy's: DATA) writes nowhere unless told where
export const projects = env === '0' ? undefined : env ? resolve(env) : !process.env.DATA && !process.env.NODE_TEST_CONTEXT && existsSync(join(root, '.git')) ? join(root, 'projects') : undefined
const slug = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'theory'
const due = new Map<string, NodeJS.Timeout>()
function put(file: string, text: string | Buffer) { mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, text) }
const stamp = (t: number) => new Date(t).toISOString().slice(0, 16).replace('T', ' ')

/** A session as files, a little after it was last changed. */
export function written(s: Stored) {
  if (!projects || s.dropped) return; clearTimeout(due.get(s.id))
  due.set(s.id, setTimeout(() => { due.delete(s.id); try { now(s) } catch (e) { log(`${s.id} could not be written to projects/:`, (e as Error).message) } }, 2500))
}
function now(s: Stored) {
  if (!projects || s.dropped) return
  const g = s.graph, id = s.id, at = join(projects!, id.slice(1)), name = String(g.at(`${id}/name`).one?.value ?? 'Session'), note = String(g.at(`${id}/note`).one?.value ?? '')
  const { theory: _on, ...setup } = setupOf(g, id), theory = theoryOf(g, id, true), { to: _, ...clock } = clockOf(g, id); void _
  put(join(at, 'setup.json'), JSON.stringify({ name, note, level: levelOf(g, id), 'rules off': rulesOf(g, id).filter(([, r]) => r.on === false).map(([, r]) => `/${r.program.id} ${r.program.name}`), ...setup, look: lookOf(g, id), clock }, null, 2) + '\n')
  put(join(at, 'theory.ray'), write.theory(theory) + '\n'); void _on
  put(join(at, 'history.md'), `# ${name}\n\nWhat was done to it, oldest first (the last hundred steps).\n\n${s.steps.map(x => `- ${stamp(x.when)} · ${x.name ?? x.who} · ${x.what}${x.undone ? ' (undone)' : ''}`).join('\n')}\n`)
  const pic = join(config.data, 'thumbs', `${id.slice(1)}.webp`); if (existsSync(pic)) copyFileSync(pic, join(at, 'picture.webp'))
}
/** Gone from projects/ when it is removed here. */
export function dropped(id: string) { if (!projects) return; clearTimeout(due.get(id)); due.delete(id); rmSync(join(projects, id.slice(1)), { recursive: true, force: true }) }
/** A theory kept here, as Ray in projects/theories/. */
export function theoryWritten(name: string, text: string) { if (projects) put(join(projects, 'theories', `${slug(name)}.ray`), text + '\n') }
export function theoryDropped(name: string) { if (projects) rmSync(join(projects, 'theories', `${slug(name)}.ray`), { force: true }) }

if (projects) {
  Stored.saved = written; Stored.gone = dropped
  put(join(projects, 'README.md'), '# projects\n\nWhat was made in the editor, written by it as it is changed (physics.orbitmines.com/server/Repo.ts): a folder for each session - `setup.json` (its space, bodies, readings, look and clock), `theory.ray` (its rules), `history.md` (what was done to it) and `picture.webp` - and `theories/` for the theories kept there. Sessions\' keys are never written here.\n')
}
