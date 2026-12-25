// dynamics.selfpush's settled-vacuum run on the rays (Survey coast: N 16, b 1, q .5, every rule, T ticks, 8 seeds)
const W0 = process.env.W0!
await import(W0 + '/server/ray.ts')
const { readFileSync } = await import('node:fs'), { read } = await import(W0 + '/ray/Program.ts') as any
const { coast } = await import(W0 + '/physics/Survey.ts')
const th = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const T = +(process.env.T ?? 1000), lv = (process.env.LV ?? 'rays') as any
console.log(process.env.TAG, JSON.stringify(coast(th, lv, 16, '1', .5, 'all', T, lv === 'field' ? 1 : 8)))
