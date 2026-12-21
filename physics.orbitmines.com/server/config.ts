import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { networkInterfaces, hostname } from 'node:os'
import { join, resolve } from 'node:path'
import { randomBytes } from 'node:crypto'

const env = process.env, here = resolve(import.meta.dirname, '..')
export const config = {
  /** This folder. */
  here, watch: process.argv.includes('--watch'),
  port: Number(env.PORT ?? 4180), host: env.HOST ?? '127.0.0.1',
  /** The address others have for it, where it stands behind something else. */
  url: env.PUBLIC_URL?.replace(/\/$/, ''),
  data: resolve(env.DATA ?? join(here, '.data')),
  /** Where this repository's pictures and measurements are, of which only some are in git. */
  recordings: (env.RECORDINGS?.split(':') ?? [join(here, '../visuals'), join(here, '../data'), join(here, '../../physics/visuals'), join(here, '../../physics/data')]).map(x => resolve(here, x)),
  /** What a model may be given to work in, where that is switched on. */
  repository: resolve(env.REPOSITORY ?? join(here, '..')),
  /** Anyone who can reach it may begin a session; else only who has the owner's link. */
  open: env.OPEN === '1',
}
mkdirSync(config.data, { recursive: true, mode: 0o700 })
const at = join(config.data, 'owner')
if (!existsSync(at)) writeFileSync(at, randomBytes(24).toString('base64url'), { mode: 0o600 })
/** Whoever has this is as good as sitting here. */
export const owner = readFileSync(at, 'utf8').trim()
export const local = ['127.0.0.1', '::1', 'localhost'].includes(config.host)
export const addresses = () => Object.values(networkInterfaces()).flat().filter(x => x && !x.internal && x.family === 'IPv4').map(x => x!.address)
/** The names this answers to: another site that points its own name here gets nothing. */
export function named(host: string | undefined) {
  if (!host) return false; const name = host.replace(/:\d+$/, '').replace(/^\[|\]$/g, '').toLowerCase()
  return ['localhost', '127.0.0.1', '::1'].includes(name) || (!!config.url && name === new URL(config.url).hostname) || (!local && (addresses().includes(name) || name === hostname().toLowerCase() || name === `${hostname().toLowerCase()}.local`))
}
export const log = (...x: unknown[]) => console.log(new Date().toLocaleTimeString('en-GB'), ...x)
