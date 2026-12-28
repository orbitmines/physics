// news front on pe2: the same world twice, one point's ways flipped at T0 in the second; each tick the farthest point (lattice
// hops from the flipped point, and hops with a hub's inner edges free, read off the twin's hubs) where the two differ
const { run, geo } = await import('./pe2.mjs')
const { s, W, P, across, ptOf } = geo, T0 = +(process.env.T0 ?? 150), K = +(process.env.K ?? 12), c = s.index(s.key(Math.floor(P / 2)))
const hop = new Int32Array(P).fill(-1); hop[c] = 0; { const q = [c]; for (let i = 0; i < q.length; i++) { const n = q[i]; for (let d = 0; d < W; d++) { const y = across[n * W + d]; if (y < 0) continue; const m = ptOf(y); if (hop[m] < 0) { hop[m] = hop[n] + 1; q.push(m) } } } }
const A = [], intoA = []; run(+(process.env.LIT ?? .2), T0 + K, -1, (t, a, into) => { if (t >= T0) { A[t] = Uint8Array.from(a); intoA[t] = Int32Array.from(into) } })
const out = []; run(+(process.env.LIT ?? .2), T0 + K, c, (t, a) => { if (t < T0) return; const into = intoA[t], root = n => into[n] < 0 ? n : into[n]
  // hub hops: 0-1 BFS, an inner edge free
  const hh = new Int32Array(P).fill(1e9); hh[c] = 0; const dq = [c]; while (dq.length) { const n = dq.shift(); for (let d = 0; d < W; d++) { const y = across[n * W + d]; if (y < 0) continue; const m = ptOf(y), w = root(m) === root(n) ? 0 : 1; if (hh[n] + w < hh[m]) { hh[m] = hh[n] + w; w ? dq.push(m) : dq.unshift(m) } } }
  let R = 0, H = 0, nd = 0; for (let r = 0; r < a.length; r++) if (a[r] !== A[t][r]) { nd++; const n = ptOf(r); R = Math.max(R, hop[n]); H = Math.max(H, hh[n]) }
  out.push([t - T0 + 1, R, H, nd]) }, T0)
console.log(JSON.stringify(out))
