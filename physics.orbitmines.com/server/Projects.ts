// Everything there is to open here, as projects: this server's sessions that were shared with everyone who reaches it,
// the repository's pictures, the presets, and for whoever runs it their own. Each with a picture of itself.
import * as edits from './Edits.ts'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Value } from '../ray/Graph.ts'
import { WHO } from '../ray/Location.ts'
import { config } from './config.ts'
import { store } from './Hub.ts'
import { viewing, type Stored } from './Store.ts'
import { pictures } from './Kept.ts'
import { recorded } from './Recordings.ts'
const { usePreset } = await import('../session/Session.ts'), { PRESETS, picture, HOME } = await import('../session/Presets.ts')

export const thumbs = join(config.data, 'thumbs'), drawn = join(config.here, 'thumbnails')
mkdirSync(thumbs, { recursive: true })
const ID = /^@[a-z0-9]{6,20}$/
/** A preset, a picture of the repository's (`picture:<id>`), or a copy of another session. */
export function made(from = '', what = ''): Stored {
  const s = store.make(), p = from.startsWith('picture:') ? picture(from.slice(8), what || pictures().find(x => x.id === from.slice(8))?.what, edits.read(from.slice(8))) : PRESETS.find(x => x.id === from) ?? picture(HOME)
  s.commit(usePreset(s.graph, s.id, p), '@physics', 'physics', '-'); return s
}
/** A session of one's own from another one: what it is, not who may do what with it, nor what was said in it. */
export function copied(of: Stored): Stored {
  const s = store.make(), skip = /^(talk|offer|chosen|allow|published|clock)(\/|$)/
  for (const at of of.graph.walk(of.id)) { const rest = at.slice(of.id.length + 1); if (!rest || at.split('/').includes(WHO) || skip.test(rest)) continue; for (const e of of.graph.at(at)) s.graph.put(`${s.id}/${rest}`, e) }
  s.commit([s.graph.set(`${s.id}/name`, `${String(of.graph.at(`${of.id}/name`).one?.value ?? 'A session')}, mine`)], '@physics', 'physics', '-'); return s
}
/** Where `/` opens: one session that is this server's own home, the inner solar system unless it was made into something else. */
export function home(): Stored {
  const at = join(config.data, 'home.json'); let id = ''; try { id = JSON.parse(readFileSync(at, 'utf8')).id } catch { /* not yet */ }
  const had = ID.test(id) ? store.get(id) : undefined; if (had) return had
  const s = made(`picture:${HOME}`); writeFileSync(at, JSON.stringify({ id: s.id })); return s
}
type Project = { edits?: { params?: object, look?: object }, kind: 'session' | 'picture' | 'preset', id: string, name: string, about: string, group: string, when?: number, thumb?: string, link?: string, mine?: boolean }
/** What a session looks like: as it last drew itself, or, of one that has not (or only black: a small file), the repository's still of its picture. */
const thumbOf = (s: Stored) => {
  const f = join(thumbs, `${s.id.slice(1)}.webp`); if (existsSync(f) && statSync(f).size > 1000) return `/thumbs/${s.id.slice(1)}.webp`
  const of = (s.graph.at(`${s.id}/visual`).one?.value as { id?: string } | undefined)?.id; return of && pictures().some(x => x.id === of && x.snapshot) ? `/recordings/${encodeURIComponent(of)}/snapshot.png` : undefined
}
const published = (s: Stored) => s.graph.at(`${s.id}/published`).one?.value as { when: number } | null | undefined
/** What there is to open, for whoever asks: their own only where they run this. */
export function projects(here: boolean): Project[] {
  const out: Project[] = [], home_ = home().id
  for (const { id, when } of store.list()) {
    const s = store.get(id); if (!s) continue; const p = published(s), name = String(s.graph.at(`${id}/name`).one?.value ?? 'A session'), about = String(s.graph.at(`${id}/note`).one?.value ?? '')
    if (here) out.push({ kind: 'session', id, name, about, group: id === home_ ? 'Home' : p ? 'Shared here' : 'Yours', when, thumb: thumbOf(s), link: `/s/${id.slice(1)}#${s.key}`, mine: true })
    else if (p) out.push({ kind: 'session', id, name, about, group: 'Shared here', when: p.when, thumb: thumbOf(s), link: `/s/${id.slice(1)}#${viewing(s.key)}` })
  }
  for (const x of pictures()) { const p = picture(x.id, x.what), e = edits.read(x.id); out.push({ kind: 'picture', id: p.id, name: p.name, about: x.what, group: p.group, ...(e ? { edits: { params: e.params, look: e.look } } : {}), thumb: x.snapshot ? `/recordings/${encodeURIComponent(x.id)}/snapshot.png` : undefined }) }
  for (const p of PRESETS) out.push({ kind: 'preset', id: p.id, name: p.name, about: p.about, group: p.group, thumb: existsSync(join(drawn, `${p.id}.webp`)) ? `/thumbs/preset/${p.id}.webp` : undefined })
  return out
}
/** A picture of a session, from the page that runs it: small, and only a picture. */
export function keepThumb(id: string, bytes: Buffer) {
  if (!ID.test(id) || bytes.length > 600_000 || bytes.subarray(0, 4).toString('latin1') !== 'RIFF' || bytes.subarray(8, 12).toString('latin1') !== 'WEBP') throw new Error('That is not a picture')
  writeFileSync(join(thumbs, `${id.slice(1)}.webp`), bytes)
}
/** Where a picture of a project is, for whoever may see it. */
export function thumbAt(name: string, mayAll: boolean): string | undefined {
  const preset = /^preset\/([\w.-]+)\.webp$/.exec(name); if (preset) { const f = join(drawn, `${preset[1]}.webp`); return existsSync(f) ? f : undefined }
  const m = /^([a-z0-9]{6,20})\.webp$/.exec(name); if (!m) return; const f = join(thumbs, `${m[1]}.webp`); if (!existsSync(f) || !statSync(f).size) return
  const s = store.get(`@${m[1]}`); return s && (mayAll || published(s)) ? f : undefined
}
export { recorded, type Value }
