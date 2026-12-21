// The repository's translation kept awake (ray.service.ts): a class from a changed version of its file, as `ray gen` writes it, as JavaScript.
import { spawn, type ChildProcess } from 'node:child_process'
import { createInterface } from 'node:readline'
import { join, resolve } from 'node:path'
import { transform } from 'esbuild'
import { config } from './config.ts'
import { tsx } from './Repository.ts'
import { log } from './config.ts'

let child: ChildProcess | undefined, ready = false, count = 0, since = 0
const waiting = new Map<number, { ok: (x: Record<string, string>) => void, no: (e: Error) => void }>()
/** Whether it can answer now, or is still reading the repository (about a minute after the server starts). */
export const state = () => ready ? 'ready' : child ? 'starting' : 'off'
export function start() {
  if (child || !tsx) return; since = Date.now()
  const c = child = spawn(process.execPath, ['--max-old-space-size=8192', '--import', tsx, join(config.here, 'server/ray.service.ts'), resolve(config.repository)], { stdio: ['pipe', 'pipe', 'pipe'] })
  createInterface({ input: c.stdout! }).on('line', l => { let m: { id?: number, ready?: boolean, seconds?: number, classes?: Record<string, string>, failed?: string }; try { m = JSON.parse(l) } catch { return }
    if (m.ready) { ready = true; log(`The repository's translation is ready (${m.seconds} s)`); return }
    const w = waiting.get(m.id!); if (!w) return; waiting.delete(m.id!); if (m.failed) w.no(new Error(m.failed)); else w.ok(m.classes!) })
  let said = ''; c.stderr!.on('data', b => { said = (said + b).slice(-2000) })
  c.on('exit', code => { child = undefined; ready = false; for (const w of waiting.values()) w.no(new Error(`The translation stopped (${code}): ${said.trim().split('\n').at(-1) ?? ''}`)); waiting.clear(); if (code && Date.now() - since > 120_000) start() })
}
export const stop = () => { child?.kill(); child = undefined; ready = false }
/** `classes` of `file` as it reads in `text`, in JavaScript, with `trace`'s statements marked. */
export async function emit(file: string, text: string, classes: string[] = [], trace: string[] = []): Promise<Record<string, string>> {
  if (!child) start(); if (!child) throw new Error('The repository\'s tools are not installed here (tsx)')
  for (let i = 0; !ready && i < 600; i++) await new Promise(r => setTimeout(r, 200)); if (!ready) throw new Error('The repository is still being read')
  const id = ++count, ts = await new Promise<Record<string, string>>((ok, no) => { waiting.set(id, { ok, no }); child!.stdin!.write(JSON.stringify({ id, file, text, classes, trace }) + '\n') })
  const out: Record<string, string> = {}
  for (const [name, code] of Object.entries(ts)) out[name] = (await transform(code.replace(/^export /m, ''), { loader: 'ts', target: 'es2022' })).code
  return out
}
