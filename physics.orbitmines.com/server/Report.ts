// THE WHOLE THEORY, FOR A SESSION TO START FROM. One markdown file: what each theory gives against what physics needs (the laws, with
// what was measured on this engine, what the derive says, and what research found), the rules, the readings, the user's decisions,
// the caveats of measuring, and where everything is. Written from the laws' cache and the registry, so it is current: the server
// writes it again (at most once a minute) when a result lands, and on start; `npm run report` writes it offline.
import { existsSync, readFileSync, readdirSync, watch, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { read } from '../ray/Program.ts'
import { THEORIES } from '../session/Session.ts'
import { READINGS } from '../physics/Kernel.ts'
import { LAWS, AREAS, THEORY_NAMES } from '../session/Laws.ts'
import { config } from './config.ts'
import { laws } from './Laws.ts'
import { sheetWritten } from './Sheet.ts'

type Row = { run?: string, state: string, says: string, value?: number, checks?: { name: string, ok: boolean | null, says: string }[], from: string, status?: string, research?: string, at?: number }
type LawRow = { id: string, area: string, name: string, physics: string, ref: string, of: string[], tested: boolean, by: Record<string, Row>, theorem?: { id: string, stands: boolean, says: string }, derivation?: string, priority?: number, picture?: { shows: string, expect?: { kind: string } } }
export const at = (full = true) => join(config.data, full ? 'REPORT.md' : 'REPORT-start.md')
const WORD: Record<string, string> = { holds: 'HOLDS', fails: 'FAILS', partial: 'PARTIAL', unchecked: 'UNCHECKED', unknown: 'unknown', 'not measurable': 'not measurable' }
const cut = (s: string, n: number) => s.length > n ? `${s.slice(0, n - 1)}…` : s
const day = (t?: number) => t ? new Date(t).toISOString().slice(0, 10) : ''

/** The report, as markdown. */
/** The report, as markdown: `full`, every law and the rules (REPORT.md); else the start (REPORT-start.md), what a session reads first. */
export function report(full = true): string {
  const l = laws() as unknown as { engine: string, laws: LawRow[], running?: string, queued: number }, rows = l.laws.map(x => ({ ...x, by: Object.fromEntries(Object.entries(x.by).filter(([, r]) => (r as { applies?: false }).applies !== false)) })), physics = rows.filter(x => !x.derivation), thms = rows.filter(x => x.derivation)
  const states = ['holds', 'partial', 'unchecked', 'fails', 'unknown', 'not measurable']
  const count = (t: string, s: string, from?: string) => physics.filter(x => x.by[t] && x.by[t].state === s && (!from || x.by[t].from === from)).length
  const out: string[] = []
  out.push(full ? `# The theory as it stands` : `# The theory as it stands: where to start`, '', ...(full ? [] : ['The short report. The full one, every law with its verdict and source, the rules and the theorems, is REPORT.md beside this (the `report` ask or MCP tool with `full`).', '']), `Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC from the editor's laws cache (engine ${l.engine}) and its registry (session/Laws.ts); it is written again whenever a result lands.${l.running ? ` Measuring now: ${l.running}, ${l.queued} waiting.` : ''} Read spec/answers.md before asking the user anything.`, '')
  // ---- start here ----
  out.push('## Start here', '')
  for (const t of THEORY_NAMES) {
    const of = physics.filter(x => x.by[t]), list = (s: string) => of.filter(x => x.by[t].state === s).map(x => x.name)
    out.push(`**${t}** (${of.length} laws asked): ${count(t, 'holds')} hold, ${count(t, 'partial')} in part, ${count(t, 'fails')} fail, ${count(t, 'unchecked')} unchecked, ${of.length - count(t, 'holds') - count(t, 'partial') - count(t, 'fails') - count(t, 'unchecked')} not known. Measured on this engine: ${of.filter(x => x.by[t].from === 'run').length}; the rest from research or the derive.`)
    out.push(`- Holds: ${list('holds').join('; ') || 'none'}.`, `- In part: ${list('partial').join('; ') || 'none'}.`, `- Fails: ${list('fails').join('; ') || 'none'}.`, '')
  }
  out.push('**The biggest open problems** (fails or unknown in the core of physics, measured or not):', '')
  for (const id of ['gravity.flat-curves', 'gravity.bending', 'gravity.first-law', 'em.signs', 'em.light', 'quantum.interference', 'quantum.rydberg', 'relativity.c', 'relativity.lorentz', 'quantum.bell']) {
    const x = rows.find(y => y.id === id); if (!x) continue; const t = x.by.G ? 'G' : Object.keys(x.by)[0]; out.push(`- ${x.name} (${id}), under ${t}: ${x.by[t].state}: ${cut(x.by[t].says, 220)}`)
  }
  out.push('', `Not yet measured on this engine: ${physics.filter(x => !x.tested).length} of ${physics.length} laws (their status is from research, marked so). Pictures built: ${LAWS.filter(x => x.picture.expect.kind === 'equal-flux').length} of ${LAWS.length}.`, '')
  // ---- counts ----
  out.push('## Counts', '', `| theory | ${states.join(' | ')} | measured here |`, `|---|${states.map(() => '---').join('|')}|---|`)
  for (const t of THEORY_NAMES) out.push(`| ${t} | ${states.map(s => count(t, s)).join(' | ')} | ${physics.filter(x => x.by[t]?.from === 'run').length} |`)
  out.push('')
  out.push('By area (holds / in part / fails / not known, per theory):', '', `| area | laws | ${THEORY_NAMES.join(' | ')} |`, `|---|---|${THEORY_NAMES.map(() => '---').join('|')}|`)
  for (const area of AREAS) { const xs = physics.filter(x => x.area === area); if (!xs.length) continue
    out.push(`| ${area} | ${xs.length} | ${THEORY_NAMES.map(t => { const r = xs.filter(x => x.by[t]).map(x => x.by[t].state); return r.length ? `${r.filter(x => x === 'holds').length} / ${r.filter(x => x === 'partial').length} / ${r.filter(x => x === 'fails').length} / ${r.filter(x => !['holds', 'partial', 'fails'].includes(x)).length}` : '-' }).join(' | ')} |`) }
  out.push('')
  // ---- the laws ----
  if (full) {
  out.push('## Every law, by area', '', 'Each: what physics says (reference), its priority (P1 central and testable now with a harness, P2 with a new harness, P3 not yet testable; research/catalogue.md); then per theory its verdict, what came out, and where it is from: **measured** on this engine (with the checks of the measurement), **derive** (the prover, derivations/G.md), or **research** (not yet rerun here, with the note it is in, under research/2026-12-25/ unless said).', '')
  for (const area of AREAS) {
    const xs = physics.filter(x => x.area === area); if (!xs.length) continue
    out.push(`### ${area}`, '')
    // what nothing is known of yet, in a line: the rest in full
    const blank = (x: LawRow) => !x.theorem && Object.values(x.by).every(r => (r.state === 'unknown' || r.state === 'not measurable') && r.from !== 'run')
    const idle = xs.filter(blank); if (idle.length) out.push(`- Not known or not posed yet (${idle.length}): ${idle.map(x => `${x.name} \`${x.id}\`${x.priority ? ` P${x.priority}` : ''}${Object.values(x.by).some(r => r.state === 'not measurable') ? ' (not posed)' : ''}`).join('; ')}.`)
    for (const x of xs.filter(x => !blank(x))) {
      const by = Object.entries(x.by).map(([t, r]) => { const src = r.from === 'run' ? `measured ${day(r.at)}${r.checks?.some(c => c.ok === false) ? `, failed checks: ${r.checks.filter(c => c.ok === false).map(c => c.name).join(', ')}` : ''}` : r.from === 'research' ? `research: ${cut(r.research ?? '', 70)}` : r.from === 'derive' ? 'derive' : r.status ?? 'nothing yet'
        const alt = (r as { alt?: { from: string, state: string, says: string } }).alt
        // its calibrations (research/test-audit.md): what the number's resolution is, read off known answers by the same kit
        const cals = (r.checks ?? []).filter(c => c.name === 'calibrated'), calLine = r.from === 'run' ? cals.length ? `\n    - calibrations: ${cals.map(c => `${c.ok ? 'passed' : c.ok === false ? 'FAILED' : 'pending'}: ${cut(c.says, 110)}`).join('; ')}` : '\n    - calibrations: none (uncalibrated: its verdict counts as unchecked)' : ''
        return `${t}: ${WORD[r.state] ?? r.state}: ${cut(r.says, 120)} [${src}]${r.run ? ` (run: DATA/laws/runs/${r.run})` : ''}${alt ? ` **sources disagree:** ${alt.from} says ${WORD[alt.state] ?? alt.state} (${cut(alt.says, 80)})` : ''}${calLine}` })
      out.push(`- **${x.name}** \`${x.id}\`${x.priority ? ` P${x.priority}` : ''}${x.tested ? ' (measured)' : ''}: ${cut(x.physics, 110)} (${cut(x.ref, 50)})${by.length ? `\n  - ${by.join('\n  - ')}` : ''}${x.theorem ? `\n  - derive \`${x.theorem.id}\`: ${x.theorem.stands ? 'stands' : 'does not stand'}: ${cut(x.theorem.says || 'no law follows', 140)}` : ''}`)
    }
    out.push('')
  }
  }
  // ---- what to build next ----
  const cat = join(config.here, 'research', 'catalogue.md')
  if (existsSync(cat)) { const t = readFileSync(cat, 'utf8'), k = t.indexOf('## The 20 most important new measurements to build'); if (k >= 0) out.push(t.slice(k).replace(/^## /, '## ').trim(), '') }
  // ---- theorems ----
  if (full) {
  out.push('## The prover\'s theorems (G, derivations/G.md)', '', 'Those no law above links, as the theory\'s own checks:', '')
  for (const x of thms) out.push(`- \`${x.derivation}\` ${x.by.G.state === 'holds' ? 'stands' : 'does not stand'}: ${cut(x.name, 120)}: ${cut(x.by.G.says, 110)}`)
  out.push('')
  // ---- the rules ----
  out.push('## The rules', '', 'As written (physics/theories/*.ray). Never invent Ray syntax: implementation/README.md in the physics repo says what there is.', '')
  for (const t of THEORY_NAMES) { const th = read.theory(THEORIES[t]); out.push(`**${t}**: ${th.rules.map(r => `\`/${r.id}\` ${r.name}`).join(' · ')}`, '', '```', THEORIES[t].trim(), '```', '') }
  // ---- readings ----
  out.push('## What the rules leave open (readings)', '', 'Every reading defaults to as written (the first); the others are switches in the engine (physics/Kernel.ts READINGS):', '')
  for (const [k, v] of Object.entries(READINGS)) out.push(`- \`${k}\`: ${(v as string[]).map((x, i) => i ? x : `**${x}**`).join(' · ')}`)
  out.push('')
  }
  // ---- caveats ----
  out.push('## Caveats of measuring (read before trusting a number)', '',
    '- A result that dies off within a few steps is first suspected as a measurement error: check the observable before a verdict, then rerun.',
    '- Pulls settle slowly: ~40/60/140 ticks at R 8/12/20. Reading early fakes a 1/R² break. The kit\'s `plateau` check guards it.',
    '- Open ends absorb; keep shells 4+ steps clear (the `edges` check), or wrap and correct for images (Ewald).',
    '- A source off the grid silently vanishes (the `matched` check). On ways-48 spaces points are 0.5 apart.',
    '- G is deterministic across seeds on the field: seed averaging gives no error bars there; a σ of 0 means nothing.',
    '- The field forms of the non-as-written /t readings are approximate (the rays spread headings 1.4× more under "one a point"): read those on the rays (the `form` check fails on the field).',
    '- Judge laws at small brightness (dim bodies); bright-body effects are black-hole predictions, not failures.',
    '- Every number from session/Measure.ts comes with its checks: plateau, edges, active, matched, identity, twin, floor, form. A verdict with a failed check is UNCHECKED.', '')
  // ---- the user ----
  const answers = join(config.here, 'spec', 'answers.md')
  if (existsSync(answers)) {
    const lines = readFileSync(answers, 'utf8').split('\n'), from = (h: RegExp) => lines.findIndex(x => h.test(x))
    const a = from(/^## 1\. /), b = from(/^## 8\. /), c = from(/^## 2026-12-25: answers on the critic/)
    out.push('## The user\'s decisions and answers (from spec/answers.md: read it whole before asking)', '')
    // how to work (§1) and the decisions taken (§7) whole; the rest of §2-6 is in the file
    const sec = (n: number) => { const i = from(new RegExp(`^## ${n}\\. `)), j = from(new RegExp(`^## ${n + 1}\\. `)); return i >= 0 && j > i ? lines.slice(i, j).map(x => x.replace(/^## /, '### ')) : [] }
    if (a >= 0 && b > a) out.push(...(full ? sec(1) : []), ...sec(7))
    if (c >= 0) out.push('', '### Since 2026-12-25', '', cut(lines.slice(c + 1).join('\n'), full ? 5000 : 600))
    out.push('')
  }
  // ---- where ----
  out.push('## Where everything is', '',
    '- The editor (this repository, physics.orbitmines.com/): the engine in physics/ (World = rays, Field = continuous, Kernel = the rules lowered, Device = WebGPU); the measurement kit in session/Measure.ts; the laws in session/Laws.ts, measured in the background by server/Laws.ts into DATA/laws; this report by server/Report.ts.',
    '- The derive: `npm run derive` → derivations/G.json and G.md (the prover\'s theorems).',
    '- Research from 2026-12-25 on: research/2026-12-25/ (loop2/research.md: the researcher\'s rounds R1–R8 and §10; hyd/why.md: hydrogen and the nucleus §1–45; elements/; refraction/; phase/; REPORT-2026-12-26.md: the two days in one page).',
    '- Harnesses on this engine: research/harness/ (INDEX.md):', '')
  const idx = join(config.here, 'research', 'harness', 'INDEX.md'); if (existsSync(idx)) out.push(...readFileSync(idx, 'utf8').split('\n').filter(x => x.startsWith('| `')))
  const dirs = join(config.here, 'research', '2026-12-25'); if (existsSync(dirs)) out.push('', `research/2026-12-25/ holds: ${readdirSync(dirs).join(', ')}.`)
  out.push('')
  return out.join('\n')
}
let soon: ReturnType<typeof setTimeout> | null = null, last = 0
/** Write it again, at most once a minute. */
export function written(now = false) {
  if (soon) return; const wait = now ? 0 : Math.max(0, 60_000 - (Date.now() - last))
  soon = setTimeout(() => { soon = null; last = Date.now(); try { writeFileSync(at(), report()); writeFileSync(at(false), report(false)); sheetWritten() } catch { /* the next result writes it */ } }, wait); soon.unref?.()
}
/** On the server: written on start, when a result lands (Laws.ts calls `written`), and when the user's answers change. */
export function keep() {
  written(); const answers = join(config.here, 'spec', 'answers.md'); try { if (existsSync(answers)) watch(answers, () => written()).unref?.() } catch { /* written on the next result */ }
}
