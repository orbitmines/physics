/*
 * What the article (orbitmines.com/physics) loads from @orbitmines/physics, beside the runs: the notation its lines are set in
 * (gen/notation/: the old package's Notation, kept as it was so every line renders 1-1), the theorems as a registry it looks up
 * (theorems.ts, from physics/Derivation.ts on derivations/<theory>.json), and the films (films/<id>/, made by gen/visuals.mjs).
 * Theorems the article still cites that the editor doesn't derive yet are the old setup's (gen/notation/old.json), marked so.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { read } from '../ray/Program.ts'
import { theorems, type Found, type Numbers } from '../physics/Derivation.ts'

const here = new URL('..', import.meta.url).pathname
type Proved = Record<string, unknown> & { theorem: string, steps: unknown[], cites: string[], standing?: boolean, restsOnFalse?: string[] }

/** A theorem as the article's registry has it. */
const proved = (theory: string, x: Found): Proved => ({
  theorem: x.id, theory, asks: x.asks, about: x.about ?? '', concluded: x.line ?? null, also: null, leads: x.says, then: null, space: null, standing: x.stands, missing: [],
  cites: x.steps.flatMap(s => s.derive ? [s.derive] : []), beneath: x.beneath ?? [],
  steps: x.steps.map(s => ({ kind: s.kind === 'theorem' ? 'theorem' : 'rule', via: s.because, line: s.eq ?? s.says, working: s.work, because: [s.eq ? s.says : '', ...s.notes].filter(Boolean).join(' '), films: [] })),
  standingFor: (x.standing ?? []).map(t => ({ name: t.name, is: t.is, because: t.because })), parts: (x.parts ?? []).map(t => ({ part: t.part, is: t.is, because: t.because })),
})

export function site(put: (path: string, text: string) => void, d: string) {
  const registry: Record<string, Record<string, Proved>> = {}
  for (const f of readdirSync(join(here, 'derivations')).filter(f => f.endsWith('.json'))) {
    const name = f.slice(0, -5), ray = join(here, 'physics/theories', `${name}.ray`); if (!existsSync(ray)) continue
    const n = JSON.parse(readFileSync(join(here, 'derivations', f), 'utf8')) as Numbers
    registry[name] = Object.fromEntries(theorems(read.theory(readFileSync(ray, 'utf8')), n).map(x => [x.id, proved(name, x)]))
    // What a theorem rests on that stands false, however far down (`restsOnFalse`): standing on a theorem that doesn't, it is no
    // more proved than that one, and the article is to say so beside it.
    const own = registry[name], under = (id: string, seen = new Set<string>()): string[] => (own[id]?.cites ?? []).flatMap(c => seen.has(c) ? [] : (seen.add(c), [...(own[c] && !own[c].standing ? [c] : []), ...under(c, seen)]))
    for (const [id, x] of Object.entries(own)) x.restsOnFalse = [...new Set(under(id))]
  }
  const old = JSON.parse(readFileSync(join(here, 'gen/notation/old.json'), 'utf8')) as Record<string, Proved>
  for (const [id, x] of Object.entries(old)) if (!registry.G?.[id]) (registry.G ??= {})[id] = { ...x, about: `the old setup's, not derived again by the editor yet${x.about ? ` - ${x.about}` : ''}`, old: true }
  const head = readFileSync(join(here, 'gen/notation/head.txt'), 'utf8')
  put(`${d}/theorems.ts`, `${head}export const PROVED: Registry = ${JSON.stringify(registry)};\n${readFileSync(join(here, 'gen/notation/tail.txt'), 'utf8')}`)
  put(`${d}/notation.ts`, readFileSync(join(here, 'gen/notation/notation.ts'), 'utf8'))
  put(`${d}/src/physics.ts`, readFileSync(join(here, 'gen/notation/physics.ts'), 'utf8'))
  put(`${d}/src/webgpu.ts`, readFileSync(join(here, 'gen/notation/webgpu.ts'), 'utf8'))
  put(`${d}/index.ts`, `export * from "./src/physics.ts";\nexport * as webgpu from "./src/webgpu.ts";\n`)
}
/** The films the package ships: films/<id>/{animation.webm, snapshot.png}. */
export const films = () => existsSync(join(here, 'films')) ? readdirSync(join(here, 'films')).filter(id => existsSync(join(here, 'films', id, 'animation.webm'))) : []
export const filmsDir = join(here, 'films')
