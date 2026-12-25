import { readFileSync } from 'node:fs'
const W0 = process.env.W0!
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const readings = process.env.OLD ? { ...AS_WRITTEN, carried: 'is pushed' } : AS_WRITTEN
const mk = (swap: boolean) => { const A = { name: 'A', points: { at: ['-3,0,0'] }, bright: '.25', moves: true, mass: 2000, momentum: [1000, 0, 0] }, B = { name: 'B', points: { at: ['3,0,0'] }, bright: '.25', moves: true, mass: 2000, momentum: [-1000, 0, 0] }
  return new World({ theory, space: { geometry: 'EVEN24', size: [12, 12, 12], ends: ['closed', 'closed', 'closed'] }, events: [], readings, seed: 1, start: { lit: '.197869' }, sources: swap ? [B, A] : [A, B] } as any) }
const x: any = mk(false), y: any = mk(true)
for (let t = 1; t <= 12; t++) { for (let k = 0; k < theory.rules.length; k++) { x.step(); y.step()
  const px = [0, 1, 2, 3, 4, 5].map(i => x.of.momentum[i]), py = [3, 4, 5, 0, 1, 2].map(i => y.of.momentum[i]), fx = [0, 1, 2, 3, 4, 5].map(i => x.of.fold_p[i]), fy = [3, 4, 5, 0, 1, 2].map(i => y.of.fold_p[i])
  const ax = x.space.key(x.of.body_head[0]) + ' ' + x.space.key(x.of.body_head[1]), ay = y.space.key(y.of.body_head[1]) + ' ' + y.space.key(y.of.body_head[0])
  if (px.join() !== py.join() || fx.join() !== fy.join() || ax !== ay) { console.log('tick', t, 'pass', theory.rules[k].id, 'p', px.join(), '|', py.join(), 'fold', fx.join(), '|', fy.join(), ax, '|', ay); process.exit(0) } } }
console.log('same')
