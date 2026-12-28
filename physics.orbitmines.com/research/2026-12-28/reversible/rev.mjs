// exact time reversal: forward T ticks (E then P), then turn every ray (start the alternation with P), T ticks back: the start?
const { make, E, Pp, stats, snap } = await import('./rv.mjs')
const T = +(process.env.T ?? 40), S = make(+(process.env.LIT ?? .2)), s0 = snap(S), st = { fold: 0, unfold: 0, toggle: 0, trade: 0, clash: 0, carried: 0, made: 0, unmade: 0, moved: 0, left: 0 }
for (let t = 0; t < T; t++) { E(S, st); Pp(S, st) }
const mid = stats(S)
for (let t = 0; t < T; t++) { Pp(S, st); E(S, st) }
const s1 = snap(S); let same = 0; for (let i = 0; i < s0.length; i++) if (s0[i] === s1[i]) same++
console.log(JSON.stringify({ T, back: +(same / s0.length * 100).toFixed(4), exact: s0.equals(s1), mid, st }))
