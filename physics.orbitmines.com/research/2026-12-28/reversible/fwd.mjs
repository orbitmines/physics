// forward: the vacuum's state over time, and a record's mean life (records standing / folds a tick, Little's law)
const { make, E, Pp, stats } = await import('./rv.mjs')
const T = +(process.env.T ?? 400), S = make(+(process.env.LIT ?? .2)), rows = []
for (let t = 0; t < T; t++) { const st = { fold: 0, unfold: 0, toggle: 0, trade: 0, clash: 0 }; E(S, st); Pp(S, st); rows.push({ ...stats(S), ...st }) }
const tail = rows.slice(T / 2), m = k => tail.reduce((x, r) => x + r[k], 0) / tail.length
console.log(process.env.TAG ?? '', 'rho', m('rho').toFixed(4), 'rec/pt', m('rec').toFixed(4), 'held', m('held').toFixed(3), 'big', Math.max(...tail.map(r => r.big)), 'folds/pt/tick', (m('fold') / (+process.env.L) ** 3).toFixed(4), 'life', (m('rec') * (+process.env.L) ** 3 / Math.max(1e-9, m('fold'))).toFixed(2), 'toggles', m('toggle').toFixed(1), 'trades', m('trade').toFixed(0), 'clash', m('clash'), 'sp', tail.at(-1).sp, 'rho@', [0, 10, 50, 100, 200, T - 1].map(i => rows[i].rho.toFixed(3)).join(' '))
