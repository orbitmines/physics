// em.signs's set-up with a fourth arm, A neutral (charge 0, polarity + as the others): is the even part, the push that does not follow
// the sign, A's charged rays bouncing off the vacuum's neutral ones (R1: opposite polarities with charge sum ≠ 0 bounce)? THEORY = a
// .ray file (default main's XOR+XOR), LEVEL = field (as the law) or rays, OUT = json. Every arm net of B alone, as em.signs reads it.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const here = join(import.meta.dirname, '../../..')
const { lawOf, setups } = await import(join(here, 'session/Laws.ts'))
const text = readFileSync(process.env.THEORY ?? join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'), l0 = lawOf('em.signs')
const A = (q, b = '.02') => ({ name: 'A', points: { at: ['-5,0,0'] }, bright: b, polarity: '1', charge: q }), B = { name: 'B', points: { at: ['5,0,0'] }, bright: '.02', polarity: '1', charge: process.env.BQ ?? '1' }
const arms = (process.env.ARMS ?? 'like,unlike,neutral').split(','), of = { like: [A('1'), B], unlike: [A('-1'), B], neutral: [A('0'), B], dark: [{ ...A('1'), polarity: '1', bright: '.02', charge: '1' }, B],
  // the critic's W37 configuration: a body's charge is the polarity it sends, its rays neutral (charge 0); half-bright A for linearity; and a charged A on B as it is
  likec: [{ ...A('0'), polarity: '1' }, B], unlikec: [{ ...A('0'), polarity: '-1' }, B], likeh: [{ ...A('0', '.01'), polarity: '1' }, B], unlikeh: [{ ...A('0', '.01'), polarity: '-1' }, B], nB: [A('1'), B], nBu: [A('-1'), B] }
const level = process.env.LEVEL ?? 'field', ask = { ...l0.test.ask, level, ...(process.env.CARD ? { card: process.env.CARD } : {}), ...(process.env.TICKS ? { ticks: +process.env.TICKS } : {}) }
const l = { ...l0, test: { ...l0.test, world: { ...l0.test.world, level, sources: of[arms[0]] }, also: Object.fromEntries(arms.slice(1).map(a => [a, { sources: of[a] }])), twin: { sources: [B] }, calibrate: [] } }
const all = setups(l, text, {}), run = l.test.measure, out = {}, t0 = Date.now()
// TWINONLY=1: B alone only (the twin), for arms already run against a twin that was not theirs (2026-12-28: em.signs' twin is a charged B)
if (process.env.TWINONLY) all.splice(0, all.length, all[1])
const names = process.env.TWINONLY ? ['twin'] : [arms[0], 'twin', ...arms.slice(1)]
for (let i = 0; i < all.length; i++) { const m = run(all[i], ask); out[names[i]] = m.track.map(x => ({ tick: x.tick, pull: x.pull.map(p => p[0]) })); console.error(names[i], 'done', ((Date.now() - t0) / 60000).toFixed(1), 'min'); writeFileSync(process.env.OUT, JSON.stringify(out)) }
const pullB = (k, a, z) => { const tr = out[k], tw = out.twin, i = tr.findIndex(x => x.tick === a), j = tr.findIndex(x => x.tick === z), b = tr[0].pull.length - 1; return (tr[j].pull[b] - tr[i].pull[b] - (tw[j].pull[0] - tw[i].pull[0])) / (z - a) }
const W = [[60, 90], [90, 120]].filter(([, z]) => z <= ask.ticks)
for (const k of arms) console.log(k, W.map(([a, z]) => pullB(k, a, z).toExponential(3)).join(' '))
