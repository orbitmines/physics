// A tiny case for the noisy field's /c: a few rays at one point of a plain lattice, nothing else; the field against the rays' mean.
// env: APP (engine dir), RAYS "way:pol:charge;..." at the middle point, SEEDS, NONOISY
import { readFileSync } from 'node:fs'
const here = process.env.APP ?? '/tmp/claude-1000/s/682900924797/scratchpad/hyd-main/physics.orbitmines.com/'
const { read } = await import(here + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(here + 'physics/World.ts'), { Field } = await import(here + 'physics/Field.ts')
const t0 = read.theory(readFileSync(here + 'physics/theories/XOR+XOR.ray', 'utf8')), theory = { ...t0, rules: t0.rules.filter(r => !['/t', '/M.2'].includes(r.id)) }
const rays = (process.env.RAYS ?? '0:1:1;5:1:1;9:-1:0').split(';').map(x => x.split(':').map(Number))
const s = { theory, space: { ...(process.env.GEO ? JSON.parse(process.env.GEO) : { geometry: 'ways', ways: 48, fine: 2, dimension: 3 }), size: [5, 5, 5], ends: Array(3).fill(process.env.ENDS ?? 'closed') }, sources: [], events: process.env.JOINX ? [{ tick: 0, edit: { do: 'join', from: '2,2,2', to: '-2,-2,-2' } }] : [], readings: { ...AS_WRITTEN, carried: 'goes along' }, seed: 1, start: { lit: process.env.START ?? '0' } }
const w = new World(s), sp = w.space, W = sp.W, n = sp.index(process.env.AT ?? '0,0,0')
for (const [d, p, q, b] of rays) { const r = n * W + d; w.of.active[r] = 1; w.of.polarity[r] = p; w.of.charge[r] = q; if (b) w.of.bounced[r] = b }
if (process.env.CHALL) for (let r = 0; r < sp.P * W; r++) if (w.of.active[r]) w.of.charge[r] = (r % 3 === 0 ? -1 : 1)
const S0 = w.save(), SEEDS = +(process.env.SEEDS ?? 400), PASSES = +(process.env.PASSES ?? 2), mean = new Float64Array(sp.P * W), lit = new Float64Array(sp.P * W)
const per = [], litk = []; for (let k = 0; k < PASSES; k++) { per.push(new Float64Array(sp.P * W)); litk.push(0) }
for (let sd = 1; sd <= SEEDS; sd++) { const v = new World({ ...s, seed: sd }); v.load(S0); for (let k = 0; k < PASSES; k++) { v.step(); for (let r = 0; r < sp.P * W; r++) { per[k][r] += v.of.active[r] * v.of.polarity[r] / SEEDS; litk[k] += v.of.active[r] / SEEDS } } for (let r = 0; r < sp.P * W; r++) lit[r] += v.of.active[r] / SEEDS }
const F = new Field(new World(s)); for (const x of F.species) F.of[x.name].fill(0)
for (let r = 0; r < sp.P * W; r++) if (w.of.active[r]) { const i = F.species.findIndex(x => (x.kind.polarity ?? 0) === w.of.polarity[r] && (x.kind.charge ?? 0) === w.of.charge[r] && (x.kind.bounced ?? 0) === (w.of.bounced?.[r] ?? 0)); F.of[F.species[i].name][r] = 1 }
const net = r => F.species.reduce((a, x) => a + F.of[x.name][r] * (x.kind.polarity ?? 0), 0), L = r => F.species.reduce((a, x) => a + F.of[x.name][r], 0)
for (let k = 0; k < PASSES; k++) { F.step(); let e = 0; const rows = []; for (let r = 0; r < sp.P * W; r++) { const a = net(r), b = per[k][r]; e += Math.abs(a - b); if (Math.abs(a - b) > 0.04 || (k === PASSES - 1 && (Math.abs(b) > 0.02 || Math.abs(a) > 0.02))) rows.push([Math.floor(r / W), r % W, +b.toFixed(3), +a.toFixed(3)]) }
  let ei = 0, eb = 0; for (let r = 0; r < sp.P * W; r++) { const m = Math.floor(r / W); let inner = true; for (let d = 0; d < W; d++) if (sp.across[m * W + d] < 0) inner = false; const x = Math.abs(net(r) - per[k][r]); if (inner) ei += x; else eb += x }
  if (process.env.WORST) { const ws = []; for (let r = 0; r < sp.P * W; r++) { const x = Math.abs(net(r) - per[k][r]); if (x > 0.3) ws.push([Math.floor(r / W), r % W, sp.across[r], +per[k][r].toFixed(2), +net(r).toFixed(2), +lit[r].toFixed(2), +L(r).toFixed(2)]) } console.log('worst [point, way, across, rays, field, rays lit(all passes), field lit]', JSON.stringify(ws.slice(0, 25))) }
  console.log('pass', k + 1, 'error at points with every way live', ei.toFixed(3), 'at points with a dead way', eb.toFixed(3))
  console.log('pass', k + 1, 'lit rays', litk[k].toFixed(2), 'field', [...Array(sp.P * W).keys()].reduce((a, r) => a + L(r), 0).toFixed(2))
  console.log('pass', k + 1, 'Σ|field − rays mean|', e.toFixed(3), JSON.stringify(rows.slice(0, 30))) }
console.log('lit total rays', lit.reduce((a, x) => a + x, 0).toFixed(3), 'field', [...Array(sp.P * W).keys()].reduce((a, r) => a + L(r), 0).toFixed(3))
