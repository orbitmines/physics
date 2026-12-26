// a hexagon of six points joined round, its two round ways at each point made straight on to each other (as the nucleus scripts do)
const here = process.env.APP ?? '/tmp/claude-1000/s/682900924797/scratchpad/hyd-main/physics.orbitmines.com/'
const { readFileSync } = await import('node:fs'), { read } = await import(here + 'ray/Program.ts'), { AS_WRITTEN, World } = await import(here + 'physics/World.ts'), { Field, subCycles } = await import(here + 'physics/Field.ts')
const theory = read.theory(readFileSync(here + 'physics/theories/XOR+XOR.ray', 'utf8'))
const at = [[2, 0, 0], [1, 2, 0], [-1, 2, 0], [-2, 0, 0], [-1, -2, 0], [1, -2, 0]].map(p => p.join(','))
const lit = process.env.LIT ?? '.2'
const setup = (seed: number) => ({ theory, space: { geometry: 'EVEN24', size: [8, 8, 8], ends: ['closed', 'closed', 'closed'] }, sources: [], readings: AS_WRITTEN, seed, start: { lit },
  events: [...at.map((a, i) => ({ tick: 0, edit: { do: 'join', from: a, to: at[(i + 1) % 6] } })), { tick: 1, edit: { do: 'light', points: { at }, polarity: 1, charge: 1, ways: `i >= 24` } }, ...(process.env.EL ? [{ tick: 10, edit: { do: 'light', points: { at }, polarity: -1, charge: -1, ways: process.env.EL } }] : [])] })
const straight = (w: any) => { const s = w.space, W = s.W; for (const a of at) { const p = s.index(a), ways = [...Array(W - s.WAYS).keys()].map(k => s.WAYS + k).filter(d => s.across[p * W + d] >= 0); if (ways.length === 2) { s.opposite[p * W + ways[0]] = p * W + ways[1]; s.opposite[p * W + ways[1]] = p * W + ways[0] } } w.of.opposite.set(s.opposite); return w }
const w0 = straight(new World(setup(1))), s = w0.space
console.log('sub-cycles', subCycles(w0.of.across, w0.of.opposite, s.W, s.WAYS).map(c => c.links.length))
const closed: number[] = []; for (let r = 0; r < s.P * s.W; r++) if (r % s.W >= s.WAYS && s.across[r] >= 0) closed.push(r)
const T = +(process.env.T ?? 30), f = new Field(straight(new World(setup(1)))), fp: number[] = []
console.log('field subs', f.subs.length)
for (let t = 1; t <= T; t++) { f.run(1); fp.push(closed.reduce((a, r) => a + f.species.reduce((x, y) => x + ((y.kind.polarity ?? 0) > 0 ? f.of[y.name][r] : 0), 0), 0)) }
const rp = new Array(T).fill(0), S = 16
for (let sd = 1; sd <= S; sd++) { const w = straight(new World(setup(sd))); for (let t = 1; t <= T; t++) { w.run(1); rp[t - 1] += closed.reduce((a, r) => a + (w.of.active[r] && w.of.polarity[r] > 0 ? 1 : 0), 0) / S } }
console.log('closed +, rays / field:', [2, 5, 10, 20, 30].filter(t => t <= T).map(t => `t${t} ${rp[t - 1].toFixed(2)}/${fp[t - 1].toFixed(2)}`).join('  '), '| whole on the field', Array.from(f.whole).map(x => x.toFixed(3)).join(' '))
