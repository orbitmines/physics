const W0 = process.env.W0!
import { readFileSync } from 'node:fs'
const { read } = await import(W0 + '/ray/Program.ts'), { World } = await import(W0 + '/physics/World.ts'), { Field } = await import(W0 + '/physics/Field.ts'), { AS_WRITTEN } = await import(W0 + '/physics/Kernel.ts')
const G = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8')), t = G.rules.findIndex((r: any) => r.id === '/t')
for (const edits of [[], [{ tick: 0, edit: { do: 'join', from: '-4,0,0', to: '4,1,0' } }, { tick: 0, edit: { do: 'part', from: '0,0,0', to: '1,0,0' } }]]) {
  const s = { theory: G, space: { geometry: 'EVEN24', size: [10, 10, 10], ends: ['closed', 'closed', 'closed'] }, sources: [], events: edits, readings: AS_WRITTEN, seed: 1, start: { lit: '.197869' } }
  const w: any = new World(s as any), f: any = new Field(new World(s as any))
  console.log(edits.length, 'extra', w.space.extra, 'field /t kernels', f.kernels.filter((k: any) => k.rule === t).map((k: any) => k.kernel.name).join(','), 'world /t kernels', (w.lowered?.passes?.[t]?.kernels ?? []).map((k: any) => k.name).join(','))
  const lit = (a: ArrayLike<number>) => { let x = 0; for (let i = 0; i < a.length; i++) x += a[i]; return x / a.length }
  f.run(60); const rays = [1, 2, 3, 4].map(seed => { const x: any = new World({ ...s, seed } as any); x.run(60); return lit(x.of.active) }); console.log('  rays lit', rays.map(x => x.toFixed(4)).join(' '), 'field', lit(f.of.f0).toFixed(4))
}
