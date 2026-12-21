// The catalogues the repository borrows from the people who measured them (Catalogue.ray, `ray data`): fetched by the server,
// as a browser may not read another site's files, with the repository's own code. What it writes is the repository's own
// output (data/<id>/field.f32, which git leaves out; the header it writes is the one the repository has).
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { config } from './config.ts'

const repo = resolve(config.here, '..'), cli = join(repo, 'implementation/ray/bootstrap/cli.ts')
const tsx = [join(repo, 'node_modules/tsx/dist/esm/index.mjs'), resolve(repo, '../physics/node_modules/tsx/dist/esm/index.mjs')].find(existsSync)
const ID = /^[\w.-]{1,80}$/, going = new Map<string, Promise<void>>()

/** Fetch these catalogues, telling `say` each line it prints. One run of an id at a time, however many ask. */
export function fetchData(ids: string[], say: (line: string) => void): Promise<void> {
  if (!ids.length || !ids.every(i => ID.test(i))) return Promise.reject(new Error('Not a catalogue'))
  if (!tsx) return Promise.reject(new Error('The repository\'s tools are not installed here (tsx)'))
  const k = ids.slice().sort().join(','), had = going.get(k); if (had) return had
  const p = new Promise<void>((ok, no) => {
    const c = spawn(process.execPath, ['--import', tsx, cli, 'data', ...ids], { cwd: repo, stdio: ['ignore', 'pipe', 'pipe'] }); let last = ''
    const line = (b: Buffer) => { for (const l of b.toString('utf8').split(/\r?\n/)) if (l.trim()) say(last = l.trim().slice(0, 300)) }
    c.stdout.on('data', line); c.stderr.on('data', line)
    c.on('error', no); c.on('close', code => code === 0 ? ok() : no(new Error(last || `It stopped (${code})`)))
  }).finally(() => going.delete(k))
  going.set(k, p); return p
}
/** Whether the repository borrows a catalogue of this name: it has its header in data/. */
export const borrowed = (id: string) => ID.test(id) && existsSync(join(repo, 'data', id, 'meta.json'))
