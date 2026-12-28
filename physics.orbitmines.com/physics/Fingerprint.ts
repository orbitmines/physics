// What the engine does, as one number: a fixed set of small worlds run on it (G, G^XOR, G^XOR+XOR; rays and field; a plain, a
// joined and an open space; every reading of /t, and a few others), everything they hold after a few ticks hashed together.
// A change that only makes the engine faster leaves it as it was; one that changes what any of these worlds does changes it.
// Worked out once for each state of the engine's sources, and kept (`fingerprint`).
import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, READINGS, type Readings } from './Kernel.ts'
import { World, type Setup } from './World.ts'
import { Field } from './Field.ts'

const self = import.meta.url, here = fileURLToPath(new URL('..', self))
const THEORIES = ['G', 'XOR', 'XOR+XOR']

/** Every world of the fingerprint, by name, and what it holds after its ticks: a hash each. */
/** A world's lists as hashed: without the scratch a pass empties again before it ends (`fired`, the hand-back's marks, Kernel.ts), so that adding one changes no behaviour's hash. */
const SCRATCH = ['fired', 'dropped']
function kept(w: World | undefined): Int32Array | undefined {
  if (!w) return undefined
  const cut = SCRATCH.map(n => w.layout[n]).filter(Boolean).sort((a, b) => a!.at - b!.at) as { at: number, length: number }[]
  if (!cut.length) return w.state
  const out = new Int32Array(w.state.length - cut.reduce((x, c) => x + c.length, 0)); let from = 0, to = 0
  for (const c of cut) { out.set(w.state.subarray(from, c.at), to); to += c.at - from; from = c.at + c.length }
  out.set(w.state.subarray(from), to); return out
}
export function behaviour(theories: Record<string, string> = Object.fromEntries(THEORIES.map(n => [n, readFileSync(join(here, `physics/theories/${n}.ray`), 'utf8')])), only?: RegExp): Record<string, string> {
  const out: Record<string, string> = {}
  const H = (...xs: (ArrayBufferView | undefined)[]) => { const h = createHash('sha1'); for (const x of xs) if (x) h.update(new Uint8Array(x.buffer, x.byteOffset, x.byteLength)); return h.digest('hex').slice(0, 16) }
  for (const [name, text] of Object.entries(theories)) {
    const th = read.theory(text), signs = { ...(th.carried.includes('polarity') ? { polarity: 'sign(z)' } : {}), ...(th.carried.includes('charge') ? { charge: '1' } : {}) }
    for (const sp of ['plain', 'joined', 'open'] as const) {
      const space = { geometry: 'EVEN24', size: [5, 5, 5] as [number, number, number], ends: (sp === 'open' ? ['open', 'closed', 'open'] : ['closed', 'closed', 'closed']) as Setup['space']['ends'] }
      let events: Setup['events'] = []
      if (sp === 'joined') { const w0 = new World({ theory: th, space, sources: [], events: [], readings: AS_WRITTEN, seed: 1 }); events = [{ tick: 0, edit: { do: 'join', from: w0.space.key(3), to: w0.space.key(w0.space.P - 4) } }] }
      for (const trades of READINGS.trades) {
        const readings: Readings = { ...AS_WRITTEN, trades }
        const setup: Setup = { theory: th, space, events, readings, seed: 7, start: { lit: '.2', ...(th.carried.includes('polarity') ? { polarity: 'sign(sin(y) + .01)' } : {}) },
          sources: [{ points: { where: 'r < 1' }, bright: '.5', ...signs }, { points: { at: ['1,0,0'] }, bright: '.2', moves: true, momentum: [1, 0, 0] }] }
        const run = (k: string, f: () => string) => { if (only && !only.test(k)) return; try { out[k] = f() } catch (e) { out[k] = `err ${(e as Error).message.slice(0, 60)}` } }
        if (sp === 'plain' || trades === 'every match' || trades === 'one a point') run(`${name} ${sp} ${trades} rays`, () => { const w = new World(setup); w.run(6); return H(kept(w), w.fixed, kept(w.twin)) })
        // the rays under every reading of /t on the plain space, two on the others; the field: /t as written, held and sent, and one
        // other reading (every other reads through the same share, Field.ts TRADE_SHARE); joined and open only as written and held,
        // every theory alike (a world left out is a change no one sees)
        for (const sent of [false, true]) if (trades === 'every match' ? !sent || sp === 'plain' : trades === 'one a point' && sp === 'plain' && !sent)
          run(`${name} ${sp} ${trades} field${sent ? ' sent' : ''}`, () => { const f = new Field(new World(setup), sent); f.run(3); return H(f.reals, kept(f.world), f.world.fixed) })
      }
    }
    const space = { geometry: 'BCC8', size: [6, 6, 6] as [number, number, number], ends: ['closed', 'open', 'twisted'] as Setup['space']['ends'] }
    for (const more of [{ holds: 'many' }, { holds: 'xor' }, { carried: 'goes along' }, { carried: 'goes along and keeps going' }, { folds: 'all it holds', lights: 'all it holds' }, { meets: 'on a point too' }, { grows: 'no' }, { keeps: 'nothing' }] as Partial<Readings>[]) {
      const setup: Setup = { theory: th, space, events: [], readings: { ...AS_WRITTEN, ...more }, seed: 5, start: { lit: '.2' }, sources: [{ points: { where: 'r < 1.5' }, bright: '.5', ...signs }, { points: { at: ['2,0,0'] }, bright: '.2', moves: true, mass: 3, momentum: [2, 0, 0] }] }
      const k = `${name} bcc ${JSON.stringify(more)}`
      if (only && !only.test(`${k} rays`)) continue
      try { const w = new World(setup); w.run(6); out[`${k} rays`] = H(kept(w)) } catch (e) { out[`${k} rays`] = `err ${(e as Error).message.slice(0, 60)}` }
      if (!more.holds) try { const f = new Field(new World(setup), true); f.run(3); out[`${k} field`] = H(f.reals, kept(f.world)) } catch (e) { out[`${k} field`] = `err ${(e as Error).message.slice(0, 60)}` }
    }
  }
  return out
}
/** The engine's sources (what a measurement runs through), as one hash: the key the fingerprint is kept under. */
export function sources(dirs = ['physics', 'ray', 'languages'], files = ['session/Measure.ts']): string {
  const h = createHash('sha256'), walk = (d: string) => { for (const f of readdirSync(join(here, d), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) { const p = join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(ts|ray)$/.test(f.name)) h.update(p).update(readFileSync(join(here, p))) } }
  for (const d of dirs) walk(d); for (const f of files) h.update(f).update(readFileSync(join(here, f)))
  return h.digest('hex').slice(0, 16)
}
/**
 * The fingerprint: one hash of everything `behaviour` gives, kept in `dir` (by default the system's temporary folder) under the
 * sources' hash, so it is worked out once for each state of them (about ten seconds). `files`: more sources that make what is measured.
 */
export function fingerprint({ dir = join(tmpdir(), 'physics-fingerprint'), files = ['session/Measure.ts'] }: { dir?: string, files?: string[] } = {}): string {
  const key = sources(undefined, files), at = join(dir, `${key}.json`)
  if (existsSync(at)) try { return JSON.parse(readFileSync(at, 'utf8')).fingerprint } catch { /* made again */ }
  const b = behaviour(), fp = createHash('sha256').update(JSON.stringify(Object.entries(b).sort(([x], [y]) => x < y ? -1 : 1))).update(files.map(f => readFileSync(join(here, f), 'utf8')).join('\n')).digest('hex').slice(0, 16)
  try { mkdirSync(dir, { recursive: true }); writeFileSync(at, JSON.stringify({ fingerprint: fp, sources: key, made: new Date().toISOString(), worlds: b }, null, 1)) } catch { /* kept nowhere: worked out again next time */ }
  return fp
}
/** The fingerprint where it was worked out already for these sources, else undefined (nothing is run). */
export function fingerprintKept({ dir = join(tmpdir(), 'physics-fingerprint'), files = ['session/Measure.ts'] }: { dir?: string, files?: string[] } = {}): string | undefined {
  try { return JSON.parse(readFileSync(join(dir, `${sources(undefined, files)}.json`), 'utf8')).fingerprint } catch { return undefined }
}
/**
 * What the engine does for one theory: the hash of its own worlds in the fingerprint (those named `<theory> …`), the field's only where
 * `field` (a field is made from rays worlds, so the rays' are always in), with Measure.ts's source. A change to one theory's lowering
 * then measures again only what runs that theory, and one to the field only what runs a field. Undefined where the fingerprint's worlds
 * are not kept for these sources.
 */
export function fingerprintOf(theories: string[], field: boolean, { dir = join(tmpdir(), 'physics-fingerprint'), files = ['session/Measure.ts'] }: { dir?: string, files?: string[] } = {}): string | undefined {
  let worlds: Record<string, string>; try { worlds = JSON.parse(readFileSync(join(dir, `${sources(undefined, files)}.json`), 'utf8')).worlds } catch { return undefined }
  if (!worlds) return undefined
  const of = Object.entries(worlds).filter(([k]) => theories.includes(k.slice(0, k.indexOf(' '))) && (field || !/ field( sent)?$/.test(k))).sort(([x], [y]) => x < y ? -1 : 1)
  if (!of.length) return undefined
  return createHash('sha256').update(JSON.stringify(of)).update(files.map(f => readFileSync(join(here, f), 'utf8')).join('\n')).digest('hex').slice(0, 16)
}
/** The fingerprint worked out in a niced process of its own, so whoever waits for it is not held up (a server at its start). */
export function fingerprintLater(o: { dir?: string, files?: string[] } = {}): Promise<string> {
  const had = fingerprintKept(o); if (had) return Promise.resolve(had)
  return new Promise((ok, no) => {
    const code = `const { fingerprint } = await import(${JSON.stringify(new URL('Fingerprint.ts', self).href)}); console.log(fingerprint(${JSON.stringify(o)}))`
    const c = spawn('nice', ['-n', '19', process.execPath, '--input-type=module', '-e', code], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, PHYSICS_THREADS: '1', PHYSICS_CARD: '0' } })
    let out = ''; c.stdout.on('data', d => { out += d }); c.on('error', no)
    c.on('exit', code => { const fp = out.trim().split('\n').at(-1) ?? ''; if (code === 0 && /^[0-9a-f]{16}$/.test(fp)) ok(fp); else no(new Error(`the engine's fingerprint could not be worked out (${code})`)) })
  })
}
