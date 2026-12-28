// order-free check (critic A1): the same world with the theory's rules in every order; rays: state hash after T ticks, and how far each order is from the written one
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
const here = process.env.HERE, { read } = await import(join(here, 'ray/Program.ts')), { World } = await import(join(here, 'physics/World.ts'))
const TH = process.env.TH ?? 'G', base = read.theory(readFileSync(join(here, `physics/theories/${TH}.ray`), 'utf8')), T = +(process.env.T ?? 20), L = +(process.env.L ?? 8)
const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]))
const SRC = process.env.SRC ? JSON.parse(process.env.SRC) : [{ name: 'A', points: { at: ['0,0,0'] }, bright: '.1', polarity: '1', charge: '0' }]
const run = rules => { const w = new World({ theory: { ...base, rules }, space: { geometry: 'EVEN24', size: [L, L, L], ends: ['joined', 'joined', 'joined'] }, events: [], seed: 1, start: { lit: '.2' }, sources: SRC })
  for (let t = 0; t < T; t++) for (let k = 0; k < w.rules.length; k++) w.step()
  const a = w.of.active, f = ['active', ...base.fields.map(x => x.name)].map(n => Buffer.from(w.of[n].buffer)), lit = a.reduce((x, y) => x + y, 0)
  return { h: createHash('sha1').update(Buffer.concat(f)).digest('hex').slice(0, 10), lit, a: Int8Array.from(a) } }
const ids = base.rules.map(r => r.id), ref = run(base.rules), out = []
const ORD = process.env.ORDERS ? process.env.ORDERS.split(';').map(o => o.split(' ').map(id => ids.indexOf(id))) : perms(base.rules.map((_, i) => i))
for (const p of ORD) { let r; try { r = run(p.map(i => base.rules[i])) } catch (e) { out.push({ order: p.map(i => ids[i]).join(' '), h: 'ERR ' + e.message.slice(0, 60), lit: 0, diff: 0 }); continue }
  let diff = 0; for (let i = 0; i < r.a.length; i++) diff += r.a[i] !== ref.a[i] ? 1 : 0
  out.push({ order: p.map(i => ids[i]).join(' '), h: r.h, lit: r.lit, diff }) }
console.log(JSON.stringify({ TH, T, L, distinct: new Set(out.map(o => o.h)).size, of: out.length }))
for (const o of out) console.log(o.order.padEnd(28), o.h, o.lit, o.diff)
