process.env.MODE = 'none'
const { run, geo } = await import('./pe2.mjs'), { P } = geo
const T = +(process.env.T ?? 60), res = []
run(+(process.env.LIT ?? .2), T, -1, (t, a, into) => { if (t % 10 !== 9) return; const c = new Map(); for (let n = 0; n < P; n++) { const r = into[n] < 0 ? n : into[n]; c.set(r, (c.get(r) ?? 0) + 1) } const v = [...c.values()].sort((x, y) => y - x); res.push(`t${t + 1}: hubs ${c.size}, largest ${v[0]} (${(v[0] / P * 100).toFixed(1)}%), next ${v.slice(1, 4).join(',')}, singles ${v.filter(x => x === 1).length}`) })
console.log(res.join('\n'))
