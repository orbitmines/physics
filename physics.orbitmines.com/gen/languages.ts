/*
 * `npm run gen`: every theory as a program in each language the editor speaks (languages/), from the same kernels the editor
 * runs (physics/Kernel.ts): written to generated/<theory>/run.<ext>, each a whole run that gives the same world by itself, with
 * the world it must give (its hash and how many rays are lit) in generated/README.md. `--check` runs each where the computer
 * has the language, and says whether it gave that world. The derivations are `npm run derive` (derive.ts).
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { read } from '../ray/Program.ts'
import { AS_WRITTEN, World, type Setup } from '../physics/World.ts'
import { LANGUAGES } from '../languages/index.ts'

const here = new URL('..', import.meta.url).pathname, out = join(here, 'generated'), check = process.argv.includes('--check')
/** What each theory is run on: a small box, a body in it, a few ticks - as test/world.test.ts gives every language. */
const scene = (name: string): Setup => ({
  theory: read.theory(readFileSync(join(here, 'physics/theories', `${name}.ray`), 'utf8')), readings: AS_WRITTEN, seed: 1, events: [],
  space: { geometry: name === 'G' ? 'EVEN24' : 'FCC12', size: [6, 6, 6], ends: ['closed', 'closed', 'closed'] }, start: { lit: '.3', ...(name === 'G' ? {} : { polarity: 'sign(sin(tau * y / 6) + .01)' }), ...(name === 'XOR+XOR' ? { charge: '1' } : {}) },
  sources: [{ points: { where: 'r < 1.8' }, bright: '.5', ...(name === 'G' ? {} : { polarity: 'sign(z)', charge: name === 'XOR+XOR' ? '1' : undefined }) }],
})
const RUN: Record<string, (dir: string) => [string, string[]][]> = {
  js: () => [[process.execPath, ['run.js']]], ts: () => [[process.execPath, ['run.ts']]], py: () => [['python3', ['-I', 'run.py']]],
  c: () => [['cc', ['-O1', 'run.c', '-o', 'run']], ['./run', []]], cpp: () => [['c++', ['-O1', 'run.cpp', '-o', 'run']], ['./run', []]], rs: () => [['rustc', ['-O', 'run.rs']], ['./run', []]], java: () => [['java', ['Run.java']]],
}
const TICKS = 20, rows: string[] = []
/** Where a run is written: Java's file is named for its class. */
const fileOf = (l: { id: string, extension: string }) => l.id === 'java' ? 'Run.java' : `run.${l.extension}`
rmSync(out, { recursive: true, force: true })
for (const file of readdirSync(join(here, 'physics/theories')).filter(f => f.endsWith('.ray')).sort()) {
  const name = file.replace(/\.ray$/, ''), s = scene(name), w = new World(s), run = w.written(TICKS, `${name}, ${TICKS} ticks`); w.run(TICKS)
  const hash = w.hash(), active = w.count('active'); mkdirSync(join(out, name), { recursive: true })
  for (const l of LANGUAGES.map(x => x())) {
    const text = l.file(run); writeFileSync(join(out, name, fileOf(l)), text); let said = ''
    if (check && RUN[l.id]) { const dir = mkdtempSync(join(tmpdir(), 'physics-gen-')); try { writeFileSync(join(dir, fileOf(l)), text); let o = ''; for (const [c, a] of RUN[l.id](dir)) o = execFileSync(c, a, { cwd: dir, encoding: 'utf8' }); const g = JSON.parse(o); said = g.hash === hash && g.active === active ? ' ✓' : ` ✗ gave ${g.hash}` } catch (e) { said = ` (not run: ${(e as Error).message.split('\n')[0].slice(0, 60)})` } finally { rmSync(dir, { recursive: true, force: true }) } }
    rows.push(`| ${name} | ${l.name} | \`generated/${name}/run.${l.extension}\` | \`${l.how}\` |`); if (check) console.log(`${name} ${l.name}${said}`)
  }
  rows.push(`| ${name} | gives | hash **${hash}**, ${active} rays lit after ${TICKS} ticks | |`)
}
writeFileSync(join(out, 'README.md'), ['# Generated', '', 'Written by `npm run gen` from `physics/theories/*.ray`, through the kernels the editor runs: each file is a whole run that gives the same world by itself. Do not edit; change the theory and generate again. `npm run gen -- --check` runs each and compares.', '', '| theory | language | file | how |', '|---|---|---|---|', ...rows, ''].join('\n'))
console.log(`generated/: ${rows.length} rows`)
