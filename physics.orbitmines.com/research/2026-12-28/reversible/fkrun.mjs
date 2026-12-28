const { start, step, stats, same, blank, geo, F } = await import('./fk.mjs')
const T = +(process.env.T ?? 200), LIT = +(process.env.LIT ?? .2), PREV = process.env.PREV ?? 'same', MODE = process.env.MODE ?? 'fwd'
const { s, W, N, across } = geo, st = { met: 0, made: 0, clash: 0 }
let cur = start(LIT, !!process.env.STREAM), prev
if (MODE === 'one') { cur = blank(); const r = 5 * W; cur.a[r] = 1; prev = blank(); const o = s.opposite[r], b = across[o]; prev.a[s.opposite[b]] = 1 } // one ray, its last tick one step behind
else prev = PREV === 'same' ? F(cur, -1, st) : blank() // x(-1): the start one F-step back is not defined; 'same' = F(x0), else empty
const s0 = [prev, cur], rows = [], ux = d => { const o = [0, 1, 2].map(j => s.offset[d * 3 + j]); return o[0] / Math.hypot(...o) }
const px = S => { let p = 0; for (let r = 0; r < N; r++) if (S.a[r] && !S.f[r]) p += ux(r % W); return p }
for (let t = 0; t < T; t++) { const n = step(prev, cur, t, st); prev = cur; cur = n; rows.push({ ...stats(cur), px: px(cur) }) }
if (MODE === 'rev') { let A = cur, B = prev; for (let t = T - 1; t >= 0; t--) { const n = step(A, B, t, st); A = B; B = n }
  console.log(JSON.stringify({ back: [(same(B, s0[0]) * 100).toFixed(4), (same(A, s0[1]) * 100).toFixed(4)] })) }
else if (MODE === 'one') console.log(process.env.TAG ?? '', 'one ray: lit cells at t 1..10', rows.slice(0, 10).map(r => r.lit).join(' '), '... t', T, rows.at(-1).lit)
else { const tail = rows.slice(T / 2), m = k => tail.reduce((x, r) => x + r[k], 0) / tail.length
  console.log(process.env.TAG ?? '', 'rho', m('rho').toFixed(4), 'folds/pt', m('folds').toFixed(3), 'sumpol', Math.min(...rows.map(r => r.sp)), Math.max(...rows.map(r => r.sp)), 'px', rows[0].px.toFixed(0), rows.at(-1).px.toFixed(0), 'rho@', [0, 10, 50, 100, T - 1].map(i => rows[i].rho.toFixed(3)).join(' ')) }
