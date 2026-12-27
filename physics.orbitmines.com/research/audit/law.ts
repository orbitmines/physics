// Audit: run one law's test as the background runner does (session/Laws.ts testLaw), with the world, twin and ask changed by
// environment, and print the verdict, its checks and the numbers it rests on (no rows). Run from the repository:
//   nice -n 19 node --import ./server/ray.ts research/audit/law.ts
// LAW=gravity.inverse-square THEORY=G  WORLD='{"space":...}' (merged into the test's world)  SRC='[...]' (replaces world sources)
// TWIN='{...}' (merged into the twin)  RULES='/c,/S.1' (only these rules)  ASK='{...}' (merged into the ask)  NOTWIN=1 (no twin)
import { read, write } from '../../ray/Program.ts'
import THEORIES from '../../session/theories.ts'
import { lawOf, testLaw } from '../../session/Laws.ts'
const env = process.env, id = env.LAW ?? 'gravity.inverse-square', name = env.THEORY ?? 'G'
const l = lawOf(id)!; if (!l?.test) throw new Error(`no test for ${id}`)
const t = l.test, j = (k: string) => env[k] ? JSON.parse(env[k]!) : undefined
if (env.WORLD) t.world = { ...t.world, ...j('WORLD') }
if (env.SRC) t.world = { ...t.world, sources: j('SRC') }
if (env.TWIN) t.twin = { ...(t.twin ?? {}), ...j('TWIN') }
if (env.NOTWIN) t.twin = undefined
if (env.ASK) t.ask = { ...t.ask, ...j('ASK') }
// RULES='/c,/S.1': keep only these rules (a calibration world: with /c and /S.1 alone a body's rays go straight out, nothing made or lost)
const th = read.theory((THEORIES as Record<string, string>)[name]), keep = env.RULES?.split(',')
const text = write.theory(keep ? { ...th, rules: th.rules.filter((r: { id: string }) => keep.includes(r.id)) } : th)
const v = testLaw(id, text, name), m = v.m!
console.log(JSON.stringify({ id, theory: name, world: t.world, twin: t.twin, ask: t.ask, state: v.state, says: v.says, value: v.value, checks: v.checks,
  seconds: m.seconds, points: m.points, step: m.step, centre: m.centre, last: m.rows.at(-1), first: m.rows[0], shells: m.shells?.slice(0, 14), windows: m.windows?.map(w => w.slice(0, 14)), bodies: m.bodies,
  track: m.track, overlay: v.overlay?.kind === 'aim' ? v.overlay : undefined }))
