// Per-ray statistics of one /t pass (Kernel.ts trade, as Field.ts keeps() replays it): a tagged ray on way d0, the other 23 ways
// lit independently at rho. Output P[d0][d][m] = chance it ends on way d after m moves (m capped at 7), averaged.
import { writeFileSync } from 'node:fs'
const u = [[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1],[1,0,0],[1,0,0],[0,1,0],[0,1,0],[0,0,1],[0,0,1]]
const ways = [...u, ...u.slice().reverse().map(v => v.map(c => -c))], W = 24
const T = []; for (let a = 0; a < W; a++) for (let b = a+1; b < W; b++) for (let e = a+1; e < W; e++) for (let f = e+1; f < W; f++)
  if (e !== b && f !== b && [0,1,2].every(i => ways[a][i]+ways[b][i] === ways[e][i]+ways[f][i])) T.push([a,b,e,f])
const NT = T.length, gcd = (a,b) => b ? gcd(b, a%b) : a
const strides = Array.from({length: NT}, (_, k) => k+1).filter(k => gcd(k,NT) === 1).filter((_, i, all) => i % Math.max(1, Math.floor(all.length/8)) === 0).slice(0, 8)
let h = 0x2545f491 ^ (+(process.env.SEED ?? 1)); const coin = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296 }
const rho = +(process.env.RHO ?? .197869), S = +(process.env.S ?? 200000), MM = 64
const P = Array.from({length: W}, () => Array.from({length: W}, () => new Float64Array(MM)))
const at = new Int32Array(W), moved = new Uint8Array(W), RD = process.env.READ ?? 'as'
for (let d0 = 0; d0 < W; d0++) for (let s = 0; s < S; s++) {
  for (let d = 0; d < W; d++) at[d] = d === d0 ? 1 : (coin() < rho ? 2 : 0) // 1 tagged, 2 other, 0 dark
  let m = 0, done = 0; moved.fill(0)
  const off = Math.floor(coin()*NT), pick = Math.floor(coin()*strides.length*2), st = strides[pick % strides.length]
  for (let j = 0; j < NT; j++) { let q = (j*st+off) % NT; if (pick >= strides.length) q = NT-1-q; if (RD === 'first' && j > 0) break; if (coin() < .5) continue; const [a,b,e,f] = T[q]
    if ((RD === 'one' || RD === 'onehead') && done) break
    if ((RD === 'headon' || RD === 'onehead') && b !== W - 1 - a) continue
    if (at[a] && at[b] && !at[e] && !at[f]) { if (RD === 'once' && (moved[a] || moved[b])) continue; if (at[a] === 1 || at[b] === 1) m++; at[e] = at[a]; at[f] = at[b]; at[a] = at[b] = 0; moved[e] = moved[f] = 1; moved[a] = moved[b] = 0; done = 1 }
    else if (!at[a] && !at[b] && at[e] && at[f]) { if (RD === 'once' && (moved[e] || moved[f])) continue; if (at[e] === 1 || at[f] === 1) m++; at[a] = at[e]; at[b] = at[f]; at[e] = at[f] = 0; moved[a] = moved[b] = 1; moved[e] = moved[f] = 0; done = 1 } }
  const d = at.indexOf(1); P[d0][d][Math.min(m, MM-1)] += 1/S
}
let stay = 0, m0 = 0, mh = []; for (let d0 = 0; d0 < W; d0++) { stay += P[d0][d0].reduce((a,b)=>a+b)/W; m0 += P[d0].reduce((a, r) => a + r[0], 0)/W }
for (let m = 0; m < MM; m++) mh.push(+(P.reduce((a, row) => a + row.reduce((b, r) => b + r[m], 0), 0)/W).toFixed(4))
const mean = mh.reduce((a, x, i) => a + x * i, 0); console.log(JSON.stringify({ RD, mean: +mean.toFixed(3), NT, strides, rho, stay: +stay.toFixed(4), noMove: +m0.toFixed(4), movesHist: mh }))
writeFileSync(process.env.OUT ?? 'trade.json', JSON.stringify({ rho, W, ways, P: P.map(r => r.map(x => Array.from(x))) }))
