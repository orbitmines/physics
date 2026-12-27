// The rules on a closed graph (S3 600-cell, S2 geodesic, S1 ring): a pulse at one point, the net polarity at every point after.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { here } from './common.mjs'
const { read } = await import(join(here, 'ray/Program.ts')), { AS_WRITTEN, World } = await import(join(here, 'physics/World.ts')), { Field } = await import(join(here, 'physics/Field.ts'))
const theory = read.theory(readFileSync(join(here, 'physics/theories/XOR+XOR.ray'), 'utf8'))
const [name, until = '160', bright = 't == 40 ? .5 : 0'] = process.argv.slice(2)
const g = JSON.parse(readFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/graphs.json', 'utf8'))[name]
const graph = g.E.map(([a, b]) => `v${a} v${b}`).join(', ')
const fix = process.env.STRAIGHT === '4d'
const mk = (br) => { const w = new World({ theory, space: { geometry: 'graph', graph, size: [1, 1, 1], ends: ['open', 'open', 'open'] }, events: [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: '.2' }, sources: [{ name: 'n', points: { at: ['v0'] }, bright: br, polarity: '1', charge: '1' }] })
  if (fix && g.X) { const s = w.space, W = s.W, X = g.X, nb = (r) => Math.floor(s.across[r] / W), vid = (q) => +s.key(q).slice(1)
    for (let q = 0; q < s.P; q++) { const ways = [...Array(W).keys()].filter(d => s.across[q * W + d] >= 0), xi = X[vid(q)], dir = d => X[vid(nb(q * W + d))].map((c, i) => c - xi[i]), free = new Set(ways), pairs = []
      for (const a of ways) for (const b of ways) if (a < b) pairs.push([dir(a).reduce((x, c, i) => x + c * dir(b)[i], 0), a, b])
      pairs.sort((x, y) => x[0] - y[0]); for (const [, a, b] of pairs) if (free.has(a) && free.has(b)) { s.opposite[q * W + a] = q * W + b; s.opposite[q * W + b] = q * W + a; free.delete(a); free.delete(b) } }
    w.of.opposite.set(s.opposite) }
  return { w, f: new Field(w) } }
const A = mk(bright), O = mk('0'), sp = A.w.space, W = sp.W, names = A.f.species.map(s => s.name), pol = A.f.species.map(s => s.kind.polarity ?? 0)
const idx = [...Array(g.n).keys()].map(i => sp.index('v' + i))
const net = (f) => idx.map(q => { let s = 0; for (let e = 0; e < W; e++) for (let i = 0; i < names.length; i++) if (pol[i]) s += f.of[names[i]][q * W + e] * pol[i]; return s })
const tot = (f) => idx.map(q => { let s = 0; for (let e = 0; e < W; e++) for (let i = 0; i < names.length; i++) s += f.of[names[i]][q * W + e]; return s })
const rows = {}, t0 = performance.now()
for (let t = 1; t <= +until; t++) { A.f.run(1); O.f.run(1); const a = net(A.f), o = net(O.f); rows[t] = { d: a.map((v, i) => v - o[i]), vac: t % 20 === 0 ? tot(O.f).reduce((x, y) => x + y, 0) / g.n / W : undefined } }
writeFileSync(`/tmp/claude-1000/s/682900924797/scratchpad/hyd/graph_${name}${fix ? '_4d' : ''}.json`, JSON.stringify({ W, rows })); console.error(name, 'W', W, 'done', ((performance.now() - t0) / 1000).toFixed(1) + 's')
