// Contact: (1) a pair thrown at each other: momentum kept, never a shared point, and how far they turn round each other;
// (2) the CONTACT=1 acceptance setups from test/field.test.ts.
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts')
const { readFileSync } = await import('node:fs')
const G = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8')), only = { ...G, rules: G.rules.filter((r: any) => r.id === '/S.v') }
const which = process.argv[2] ?? 'pair'
if (which === 'pair') for (const [px, py] of [[1000, 0], [1000, 150], [600, 300]]) {
  const w: any = new World({ theory: only, space: { geometry: 'EVEN24', size: [24, 24, 24], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '0' },
    sources: [{ name: 'A', points: { at: ['-3,0,0'] }, bright: '0', moves: true, mass: 2000, momentum: [px, py, 0] }, { name: 'B', points: { at: ['0,0,0'] }, bright: '0', moves: true, mass: 2000, momentum: [0, 0, 0] }] })
  const at = (k: number) => [0, 1, 2].map(i => w.space.at[w.of.body_head[k] * 3 + i]), P0 = [0, 1, 2].map(i => w.of.momentum[i] + w.of.momentum[3 + i])
  let shared = 0, turned = 0, last = NaN, near = 0, swings = 0; const path: string[] = []
  for (let t = 0; t < 120; t++) { w.run(1); const a = at(0), b = at(1), d = a.map((x, i) => x - b[i]), ang = Math.atan2(d[1], d[0]), r = Math.hypot(...d)
    if (w.of.body_head[0] === w.of.body_head[1]) shared++; if (w.of.swing[0] || w.of.swing[1]) swings++
    if (r < 1.5) { near++; if (!isNaN(last)) { let da = ang - last; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; turned += da } last = ang } else last = NaN
    if (t % 10 === 9) path.push(`${t + 1}:${d.join(',')}`) }
  const P1 = [0, 1, 2].map(i => w.of.momentum[i] + w.of.momentum[3 + i])
  console.log(`A p (${px},${py}) on B at rest: momentum ${P0} -> ${P1}; shared ${shared}; swings ${swings}; ticks in touch ${near}; turned round each other ${(turned * 180 / Math.PI).toFixed(0)} deg; A ${[0, 1, 2].map(i => w.of.momentum[i])} B ${[0, 1, 2].map(i => w.of.momentum[3 + i])} | ${path.join(' ')}`)
}
if (which === 'rest') for (const nu of [false, true]) {
  const w: any = new World({ theory: G, space: { geometry: 'EVEN24', size: [16, 16, 16], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' },
    sources: [{ name: 'A', points: { at: ['-1,0,0'] }, bright: '.25', moves: true, mass: 2000 }, { name: 'B', points: { at: ['0,0,0', '0,1,0', '0,-1,0', '0,0,1', '0,0,-1'] }, bright: '1', moves: false }] })
  const f: any = new Field(w, !nu), p = () => Math.hypot(w.of.momentum[0], w.of.momentum[1], w.of.momentum[2])
  const rs: string[] = []; let shared = 0
  for (let t = 1; t <= 400; t++) { f.run(1); const a = w.of.body_head[0]; if (w.of.source[a] !== 0) shared++; if (t % 50 === 0) rs.push(`${t}: |p| ${p().toFixed(0)} at ${w.space.key(a)}`) }
  for (let n = 0; n < w.space.P; n++) if (w.of.source[n] === 1) w.of.source[n] = -1
  const x0 = w.space.at[w.of.body_head[0] * 3]; f.run(20)
  console.log(`rest, nu ${nu ? 'on' : 'off'}: ${rs.join('; ')}; let go: went ${w.space.at[w.of.body_head[0] * 3] - x0} along x in 20`)
}
if (which === 'gas') {
  const N = 10, M = 2000; let h = 7; const rnd = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff }
  const sources: any[] = [], used = new Set<string>()
  for (let k = 0; k < 40; k++) { let pts: string[] = []
    for (let tries = 0; tries < 50; tries++) { const x = Math.floor(rnd() * N) - 5, y = Math.floor(rnd() * N) - 5, z = Math.floor(rnd() * N) - 5; pts = k % 2 ? [`${x},${y},${z}`, `${x},${y + 1 > 4 ? y - 1 : y + 1},${z}`] : [`${x},${y},${z}`]; if (pts.every(p => !used.has(p))) break }
    if (!pts.every(p => !used.has(p))) continue; pts.forEach(p => used.add(p))
    sources.push({ name: `B${k}`, points: { at: pts }, bright: '.1', moves: true, mass: M, momentum: [0, 1, 2].map(() => Math.round((rnd() * 2 - 1) * 3000)) }) }
  for (const level of ['rays', 'field']) {
    const w: any = new World({ theory: G, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, events: [], readings: AS_WRITTEN, seed: 3, start: { lit: '.197869' }, sources })
    const f = level === 'field' ? new Field(w, true) : undefined, S = sources.length; let blocked = 0, sw = 0, bad = 0
    for (let t = 1; t <= 300; t++) { if (f) f.run(1); else w.run(1); if (t > 200) for (let s = 0; s < S; s++) { if (w.of.blocked[s]) blocked++; if (w.of.swing[s]) sw++ }
      const seen = new Map<number, number>(); for (let n = 0; n < w.space.P; n++) { const s = w.of.source[n]; if (s >= 0) seen.set(s, (seen.get(s) ?? 0) + 1) }
      for (let s = 0; s < S; s++) if ((seen.get(s) ?? 0) !== w.of.body_size[s]) bad++ }
    console.log(`gas ${level}: ${(blocked / (100 * S) * 100).toFixed(1)}% of body-ticks held up over 200-300, ${(sw / (100 * S) * 100).toFixed(1)}% stepping round, bodies that lost or shared a point ${bad}`)
  }
}
