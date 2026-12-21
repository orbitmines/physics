// The rule films, 1-1: each opened as the editor's own world, run by the editor, and read as lanes, is frame by frame what the
// repository's own film shows: the same points, rays, bodies and words, for the same number of frames, in the same ink.
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { read } from '../ray/Program.ts'
import { laid, thrown } from '../session/Laid.ts'
import { History, type Lane } from '../session/Strip.ts'
import { AS_WRITTEN } from '../physics/World.ts'

const G = read.theory(readFileSync(new URL('../physics/theories/G.ray', import.meta.url), 'utf8')), here = new URL('..', import.meta.url).pathname
const dir = mkdtempSync(join(here, '.next-strip-')), file = join(dir, 'repo.mjs')
test.after(() => rmSync(dir, { recursive: true, force: true }))
await build({ stdin: { contents: `export * as P from '../languages/physics.ts/index.ts'; export { VISUALS } from '../visuals/visuals.ts'; export { capture } from './interface/Capture.ts'`, resolveDir: here }, bundle: true, format: 'esm', platform: 'node', outfile: file, loader: { '.ray': 'text' }, logLevel: 'silent' })
const { P, VISUALS, capture } = await import(pathToFileURL(file).href), worlds = capture(P)

const said = (l: Lane | any, off = 0) => ({
  points: [...new Set(l.points.map((p: number) => +(p - off).toFixed(6)))].sort((a: any, b: any) => a - b), sources: l.sources.map((p: number) => p - off).sort((a: number, b: number) => a - b), says: l.says ?? '',
  sides: l.sides.map((s: any) => `${+(s.at - off).toFixed(6)} ${s.sign > 0 ? '>' : '<'} ${s.ink}`).sort(),
})
for (const id of ['rule.annihilation', 'rule.creation', 'rule.movement', 'rule.emission', 'rule.transport', 'space.expansion']) test(`${id} is the editor's world, frame by frame`, () => {
  worlds.start(); const v = VISUALS[id](), [seed] = worlds.read(v); worlds.stop(); assert.ok(seed.strip, 'no film was read')
  const w = laid(seed), theory = { ...G, rules: G.rules.filter(r => seed.rules === 'all' || seed.rules.includes(r.id)) }, strip = w.look.strip!
  const h = new History({ theory, space: w.space, sources: w.sources, events: w.events, readings: AS_WRITTEN, seed: thrown(seed, w, G) }, strip), { lanes, per, ink } = v.painter
  assert.equal(strip.first + strip.last + Array.from({ length: seed.ticks }, (_, t) => h.at(t + 1).reduce((a, r, i) => a + (r.length ? strip.reads[i].frames : 0), 0)).reduce((a, b) => a + b, 0), Number(v.frames), 'as many frames')
  for (let f = 0; f < Number(v.frames); f++) assert.deepEqual(said(h.frame(f, seed.ticks), w.shift), said(lanes[Math.min(lanes.length - 1, Math.floor(f / per))]), `frame ${f}`)
  assert.equal((strip.centre ?? 0) - w.shift, Number(ink.centre))
})
