// A rule as a drawing. What it shows is read off by letting the rule happen (physics/Reading.ts), so it can't show
// something else than what runs; changing the drawing writes the rule again as `.ray`. A rule that does more than can be
// drawn is still shown, case by case, and changed as text.
import { tables, type Kind } from '../physics/Reading.ts'
import { read, walk, write, type Rule, type Theory } from '../ray/Program.ts'

export type Goes = 'gone' | 'on' | 'back'
/** Two rays meet: what each does, whether its sign turns over, and what space does. `often`: how many times of ten. */
export type Meet = { a: number, b: number, goes: [Goes, Goes], flips: [boolean, boolean], space: 'fold' | 'grow' | 'stay', often: number }
export type Drawing =
  | { of: 'meet', cases: Meet[], behind: boolean }
  | { of: 'make', lit: boolean, sign: 'none' | 'one' | 'each' | '+' | '−', back: boolean, around?: boolean }
  | { of: 'trade' }
  | { of: 'move', goes: 'on' | 'turns' | 'steered' | 'back' }
  | { of: 'send', sign: 'none' | 'told' | '+' | '−', own?: boolean }

const signs = (t: Theory) => t.fields.some(f => f.name === 'polarity')
const words = (r: Rule) => [...walk(r.body)].flatMap(x => x.construct === 'member' ? [x.name] : x.construct === 'method' ? [x.method] : x.construct === 'name' ? [x.name] : [])
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

export function drawing(theory: Theory, index: number): Drawing | null {
  const rule = theory.rules[index], w = words(rule)
  try {
    if (rule.over === 'Edge') {
      const { kinds, tables: [t] } = tables(theory, undefined, index); if (t?.does !== 'meet') return null
      const plain = (p: number) => 1 + kinds.findIndex(k => (k.polarity ?? 1) === p && !k.charge && !k.bounced), cases: Meet[] = []
      for (const [a, b] of signs(theory) ? [[1, 1], [-1, -1], [1, -1]] : [[1, 1]]) {
        const x = plain(a), y = plain(b)
        const one = (row: number[], own: number): { goes: Goes, flips: boolean, often: number } | null => {
          const other = row.map((p, i) => ({ p, i })).filter(o => o.p > 1e-9 && o.i !== own); if (!other.length) return { goes: 'on', flips: false, often: 10 }; if (other.length > 1) return null
          const { p, i } = other[0], k: Kind | null = i ? kinds[i - 1] : null; if (k?.charge) return null; return { goes: !k ? 'gone' : k.bounced ? 'back' : 'on', flips: !!k && k.polarity !== undefined && k.polarity !== kinds[own - 1].polarity, often: Math.round(p * 10) }
        }
        const p = one(t.after[x][y], x), q = one(t.after[y][x], y); if (!p || !q) return null
        const fold = t.fold[x][y] + t.fold[y][x], grow = t.own[x][y] + t.beyond[x][y] + t.own[y][x] + t.beyond[y][x], often = Math.min(p.often, q.often)
        const o = often < 10 ? often : fold > 1e-9 ? Math.round(fold * 10) : grow > 1e-9 ? Math.min(10, Math.round(grow * 5)) : 10
        if (o < 1) return null
        cases.push({ a, b, goes: [p.goes, q.goes], flips: [p.flips, q.flips], space: fold > 1e-9 ? 'fold' : grow > 1e-9 ? 'grow' : 'stay', often: o })
      }
      const d: Drawing = { of: 'meet', cases, behind: t.behind.some(r => r.some(b => b[0] > 1e-9)) }; return true_(theory, index, d)
    }
    if (rule.over === 'Vertex') {
      const { kinds, tables: [t] } = tables(theory, undefined, index)
      if (t?.does === 'trade') return true_(theory, index, { of: 'trade' })
      if (t?.does === 'around') return signs(theory) ? null : true_(theory, index, { of: 'make', lit: true, sign: 'none', back: t.back, around: true })
      if (t?.does !== 'make') return null
      const plus = kinds.reduce((a, k, i) => a + (k.polarity === 1 ? t.lit[i + 1] : 0), 0), lit = t.lit.slice(1).reduce((a, x) => a + x, 0) > .5, sign = !signs(theory) || !lit ? 'none' : plus > .99 ? '+' : plus < .01 ? '−' : w.includes('for') ? 'each' : 'one'
      return true_(theory, index, { of: 'make', lit, sign, back: w.includes('unfold') })
    }
    if (w.includes('hand')) { const { kinds, tables: [t] } = tables(theory, undefined, index); if (t?.does !== 'move') return null; const plain = 1 + kinds.findIndex(k => !k.bounced); return { of: 'move', goes: t.turns ? 'turns' : t.steered ? 'steered' : t.back[plain] ? 'back' : 'on' } }
    if (w.includes('emits') || (rule.where && [...walk(rule.where)].some(x => x.construct === 'name' && x.name === 'emits'))) {
      const { kinds, tables: [t] } = tables(theory, undefined, index); if (t?.does !== 'send') return null
      const own = t.own ? { own: true } : {}
      if (!signs(theory)) return true_(theory, index, { of: 'send', sign: 'none', ...own , ...own })
      const got = [1, -1].map(p => { const row = t.by.find(b => b.chosen.polarity === p && !b.chosen.charge)?.after[0] ?? []; return kinds[row.indexOf(1) - 1]?.polarity }); return true_(theory, index, { of: 'send', sign: got[0] === 1 && got[1] === -1 ? 'told' : got[0] === 1 && got[1] === 1 ? '+' : got[0] === -1 && got[1] === -1 ? '−' : 'none' })
    }
  } catch { /* more than is drawn */ }
  return null
}
/** Only where drawing it again gives a rule that does the same: a drawing never leaves something out silently. */
function true_(theory: Theory, index: number, d: Drawing): Drawing | null {
  const drawn = drawn_(theory, index, d), look = (t: Theory) => { const { tables: [x] } = tables(t, undefined, index); return JSON.stringify(x, (k, v) => k === 'rule' ? 0 : typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v) }
  if (!same(drawn.fields, theory.fields)) return null
  return look(drawn) === look(theory) ? d : null
}

export function draw(theory: Theory, index: number, d: Drawing): Theory { return drawn_(theory, index, d) }
function drawn_(theory: Theory, index: number, d: Drawing): Theory {
  const old = theory.rules[index], signed = signs(theory), charged = theory.fields.some(f => f.name === 'charge'); let fields = theory.fields, rules = theory.rules
  const head = (over: string) => `rule ${old.id} "${old.name.replace(/"/g, '')}"${old.rate ? ` | ${old.rate}` : ''} (x: ${over}) => `
  let text = ''
  if (d.of === 'meet') {
    const does = (c: Meet, a: string, b: string): string[] => {
      const lines: string[] = []; for (const [i, r] of [a, b].entries()) { if (c.goes[i] === 'gone') lines.push(`${r}.deactivate`); if (c.goes[i] === 'back') lines.push(`${r}.bounced = 1`); if (c.flips[i] && c.goes[i] !== 'gone') lines.push(`${r}.polarity = 0 - ${r}.polarity`) }
      if (d.behind) for (const [i, r] of [a, b].entries()) if (c.goes[i] === 'gone') lines.push(`${r}.behind.leaving.grow if !(${r}.behind.active)`)
      if (c.space === 'fold') lines.push(`${a}.vertex.fold(${b}.vertex)`); if (c.space === 'grow') lines.push(`${a}.leaving.grow`)
      return c.often < 10 ? [`if draw([${c.often}, ${10 - c.often}], [1, 0]) == 1 {`, ...lines, '}'] : lines
    }
    const [pp, mm, pm] = d.cases, even = !signed || same({ ...pp, a: 0, b: 0 }, { ...mm, a: 0, b: 0 }), body = ['a := x.initial.ray', 'b := x.terminal.ray']
    const alike = (c: Meet) => same(c.goes[0], c.goes[1]) && c.flips[0] === c.flips[1] ? does(c, 'a', 'b') : [...does(c, 'a', 'b')]
    if (!signed) body.push(...alike(pp))
    else {
      const odd = pm.goes[0] === pm.goes[1] && pm.flips[0] === pm.flips[1] ? does(pm, 'a', 'b') : ['p := a.polarity == 1 ? a : b', 'm := a.polarity == 1 ? b : a', ...does(pm, 'p', 'm')]
      body.push('if a.polarity == b.polarity {', ...(even ? alike(pp) : ['if a.polarity == 1 {', ...alike(pp), '} else {', ...alike(mm), '}']), '} else {', ...odd, '}')
    }
    text = `${head('1 Edge{active}')}{\n${body.join('\n')}\n}`
    // Turning back is a mark on the ray, which whoever moves it has to heed.
    if (d.cases.some(c => c.goes.includes('back')) && !fields.some(f => f.name === 'bounced')) {
      fields = [...fields, { name: 'bounced', values: [0, 1] }]
      rules = rules.map(r => { const s = write.rule(r); return words(r).includes('hand') && !words(r).includes('bounced') ? read.rule(s.replace(/\.hand\((.*)\)/, (_, to: string) => `.hand(x.bounced == 1 ? x.behind.steps : ${to === 'x.turns' ? 'x.steps' : to})`)) : r })
    }
  }
  if (d.of === 'trade') text = `${head('Vertex')}x.trade`
  if (d.of === 'make' && d.around) text = `${head('Vertex')}${d.back ? 'x.unfold if x.lights_around' : 'x.lights_around'}`
  else if (d.of === 'make') text = `${head('Vertex{neutral}')}{\n${[...(d.sign === 'one' ? ['sign := draw([1, 1], [1, -1])'] : []), ...(d.back ? ['x.unfold'] : []), ...(d.lit ? ['x.rays.each.activate', ...(signed ? [d.sign === 'each' ? 'x.rays.for(r => r.polarity = draw([1, 1], [1, -1]))' : `x.rays.each.polarity = ${d.sign === '−' ? '-1' : d.sign === 'one' ? 'sign' : '1'}`] : [])] : [])].join('\n')}\n}`
  if (d.of === 'move') { const to = { on: 'x.steps', turns: 'x.turns', steered: 'x.steered.steps', back: 'x.behind.steps' }[d.goes]; text = `${head('Ray{active}')}x.hand(${fields.some(f => f.name === 'bounced') && d.goes !== 'turns' ? `x.bounced == 1 ? x.behind.steps : ${to}` : to})` }
  if (d.of === 'send') { const out = d.own ? 'x.ray' : 'x.ray.steps'; text = `${head('1 Boundary{emits}')}{\n${[`${out}.activate`, ...(signed ? [`${out}.polarity = ${d.sign === '+' ? '1' : d.sign === '−' ? '-1' : 'x.vertex.source.choose("polarity")(x.ray.exit)'}`] : []), ...(charged ? [`${out}.charge = x.vertex.source.choose("charge")(x.ray.exit)`] : [])].join('\n')}\n}` }
  const program = read.rule(text); return { ...theory, fields, rules: rules.map((r, i) => i === index ? program : r) }
}
/** A new rule to begin from. */
export const NEW: { name: string, text: string }[] = [
  { name: 'From nothing', text: 'rule /n "New" (x: Ray) => {\n}' },
  { name: 'Two rays meet', text: 'rule /1 "Meeting" (x: 1 Edge{active}) => {\n  a := x.initial.ray\n  b := x.terminal.ray\n  a.deactivate\n  b.deactivate\n}' },
  { name: 'A dark point', text: 'rule /2 "Creation" (x: Vertex{neutral}) => {\n  x.unfold\n  x.rays.each.activate\n}' },
  { name: 'A ray goes on', text: 'rule /c "Movement" (x: Ray{active}) => x.hand(x.steps)' },
  { name: 'It arrives', text: 'rule /4 "Arrival" (x: Ray) => x.settle' },
  { name: 'A body sends', text: 'rule /S.1 "Emission" (x: 1 Boundary{emits}) => x.ray.steps.activate' },
  { name: 'A body goes', text: 'rule /S.v "Transport" (x: Source{moves}) => x.move' },
]
/** What a ray has besides being there, put in or taken out of the whole theory. */
export function having(t: Theory, field: 'polarity' | 'charge', on: boolean): Theory {
  const values = field === 'polarity' ? [-1, 1] : [-1, 0, 1]
  if (on) return t.fields.some(f => f.name === field) ? t : { ...t, fields: [...t.fields, { name: field, values }], carried: [...t.carried, field] }
  return { ...t, fields: t.fields.filter(f => f.name !== field), carried: t.carried.filter(c => c !== field) }
}
