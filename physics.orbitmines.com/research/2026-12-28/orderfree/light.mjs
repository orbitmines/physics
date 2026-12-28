// Light on the two-phase prototype (pe2): the wave and slit harnesses of session/Harnesses.ts read on the rays, each run against
// its twin (same seed, same coins, unraised), averaged over seeds. TEST=wave|pulse|slits. REV=1 the state-chosen /t, REV=0 the coin /t.
process.env.MODE = 'none'
const SEEDS = +(process.env.SEEDS ?? 6), TEST = process.env.TEST ?? 'wave', S = +(process.env.S ?? 40), TT = +(process.env.TT ?? 40), A = +(process.env.A ?? .5), LIT = +(process.env.LIT ?? .2)
const out = { seeds: [] }
for (let seed = 1; seed <= SEEDS; seed++) {
  process.env.SEED = String(seed)
  const mod = await import(`./pe2.mjs?seed=${seed}`), { run, geo } = mod, { s, W, P, N, across } = geo, O = s.offset
  const xs = Array.from({ length: P }, (_, n) => s.at[n * 3]), x0 = Math.min(...xs), Lx = Math.max(...xs) - x0 + 1, ysA = Array.from({ length: P }, (_, n) => s.at[n * 3 + 1])
  const free = (r, into) => across[r] >= 0
  const h = (...v) => { let x = 2166136261 ^ seed; for (const q of v) x = Math.imul(x ^ q, 16777619); x ^= x >>> 13; x = Math.imul(x, 0x5bd1e995); return ((x ^ (x >>> 15)) >>> 0) / 4294967296 }
  const lines = (a) => { const D = new Float64Array(Lx), H = new Float64Array(Lx); for (let r = 0; r < N; r++) if (a[r]) { const i = xs[Math.floor(r / W)] - x0; D[i]++; H[i] += O[(r % W) * 3] } return { D, H } }
  const twinRec = [], perRec = []
  const go = (raise, rec) => run(LIT, S + TT, -1, (t, a, into) => { if (t === S - 1) raise(a, into); if (t >= S - 1) rec.push(rec.reader(a)) })
  if (TEST === 'wave') {
    const modes = [1, 2, 3, 4, 6], res = {}
    twinRec.reader = lines; go(() => {}, twinRec)
    for (const m of modes) { const k = 2 * Math.PI * m / Lx, rec = []; rec.reader = lines
      go((a, into) => { for (let n = 0; n < P; n++) { const c = A * Math.cos(k * (xs[n] - x0)); for (let d = 0; d < W; d++) { if (O[d * 3] <= 0) continue; const r = n * W + d; if (!free(r, into)) continue; const u = h(m, r, 5); if (c > 0 && !a[r] && u < c) a[r] = 1; else if (c < 0 && a[r] && u < -c) a[r] = 0 } } }, rec)
      res[m] = rec.map((x, t) => { const b = twinRec[t]; let dr = 0, di = 0, hr = 0, hi = 0; for (let i = 0; i < Lx; i++) { const c = Math.cos(k * i), sn = Math.sin(k * i), e = x.D[i] - b.D[i], hh = x.H[i] - b.H[i]; dr += e * c; di -= e * sn; hr += hh * c; hi -= hh * sn } return [dr, di, hr, hi] }) }
    out.seeds.push({ Lx, res })
  } else if (TEST === 'pulse') {
    // a plane x = x0 + 2 of +x axis rays lit: the excess density's centre and spread along x by tick
    twinRec.reader = lines; go(() => {}, twinRec); const rec = []; rec.reader = lines
    const axis = [...Array(W).keys()].filter(d => O[d * 3] > 0 && O[d * 3 + 1] === 0 && O[d * 3 + 2] === 0)
    go((a, into) => { for (let n = 0; n < P; n++) if (xs[n] - x0 === 2) for (const d of axis) { const r = n * W + d; if (free(r, into)) a[r] = 1 } }, rec)
    out.seeds.push({ Lx, ex: rec.map((x, t) => Array.from(x.D, (v, i) => v - twinRec[t].D[i])), eh: rec.map((x, t) => Array.from(x.H, (v, i) => v - twinRec[t].H[i])) })
  } else if (TEST === 'slits') {
    const AT = +(process.env.AT ?? -8), SCR = +(process.env.SCR ?? 4), ap = JSON.parse(process.env.AP ?? '[[-4,-3],[3,4]]'), sets = ['A', 'B', 'AB']
    const ys = [...new Set(ysA)].sort((p, q) => p - q), yi = new Map(ys.map((y, i) => [y, i]))
    const axis = [...Array(W).keys()].filter(d => O[d * 3] > 0 && O[d * 3 + 1] === 0 && O[d * 3 + 2] === 0)
    const read = a => { const p = new Float64Array(ys.length); for (let n = 0; n < P; n++) { if (xs[n] !== SCR) continue; for (let d = 0; d < W; d++) if (a[n * W + d]) p[yi.get(ysA[n])] += O[d * 3] } return p }
    twinRec.reader = read; go(() => {}, twinRec); const pat = {}
    for (const set of sets) { const open = ap.filter((_, i) => set.includes('AB'[i])), rec = []; rec.reader = read
      go((a, into) => { for (let n = 0; n < P; n++) { if (xs[n] !== AT || !open.some(([lo, hi]) => ysA[n] >= lo && ysA[n] <= hi)) continue; for (const d of axis) { const r = n * W + d; if (free(r, into)) a[r] = 1 } } }, rec)
      const sum = new Float64Array(ys.length); rec.forEach((p, t) => { for (let i = 0; i < ys.length; i++) sum[i] += p[i] - twinRec[t][i] }); pat[set] = Array.from(sum) }
    out.seeds.push({ ys, pat })
  }
}
const fit = (x, y) => { const n = x.length, mx = x.reduce((a, v) => a + v, 0) / n, my = y.reduce((a, v) => a + v, 0) / n; let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2 } return sxy / sxx }
const tag = process.env.TAG ?? ''
if (TEST === 'wave') { const Lx = out.seeds[0].Lx; for (const m of Object.keys(out.seeds[0].res)) { const k = 2 * Math.PI * m / Lx, T = out.seeds[0].res[m].length
    for (const [nm, i] of [['dens', 0], ['head', 2]]) { const C = Array.from({ length: T }, (_, t) => [0, 1].map(j => out.seeds.reduce((a, sd) => a + sd.res[m][t][i + j], 0) / out.seeds.length)), amp = C.map(c => Math.hypot(...c))
      let ph = C.map(c => Math.atan2(c[1], c[0])); for (let t = 1; t < T; t++) { while (ph[t] - ph[t - 1] > Math.PI) ph[t] -= 2 * Math.PI; while (ph[t] - ph[t - 1] < -Math.PI) ph[t] += 2 * Math.PI }
      const live = []; for (let t = 1; t < T && amp[t] > .1 * amp[1]; t++) live.push(t)
      const w = live.length >= 3 ? -fit(live, live.map(t => ph[t])) : NaN, g = live.length >= 3 ? -fit(live, live.map(t => Math.log(amp[t]))) : NaN
      console.log(tag, 'm', m, 'k', k.toFixed(3), nm, 'omega', w.toFixed(4), 'omega/k', (w / k).toFixed(3), 'gamma', g.toFixed(4), 'kept@10', (amp[Math.min(10, T - 1)] / amp[1]).toFixed(3), 'live', live.length) } } }
if (TEST === 'pulse') { const T = out.seeds[0].ex.length, Lx = out.seeds[0].Lx, r = []
  const OF = process.env.OF === 'dens' ? 'ex' : 'eh'
  for (let t = 0; t < T; t++) { const e = Array.from({ length: Lx }, (_, i) => out.seeds.reduce((a, sd) => a + sd[OF][t][i], 0) / out.seeds.length); let tot = 0, mu = 0; const pos = e.map(v => Math.max(0, v)); for (let i = 0; i < Lx; i++) { tot += pos[i]; mu += pos[i] * i } mu /= tot; let v2 = 0; for (let i = 0; i < Lx; i++) v2 += pos[i] * (i - mu) ** 2; r.push([t, e.reduce((a, v) => a + v, 0), mu, v2 / tot]) }
  console.log(tag, 'pulse t,excess,centre,var:', r.filter((_, t) => [0, 1, 2, 4, 6, 8, 10, 14, 20].includes(t)).map(x => `${x[0]}:${x[1].toFixed(0)},${x[2].toFixed(2)},${x[3].toFixed(2)}`).join(' '))
  if (process.env.PROF) for (const t of [1, 2, 4, 6, 8, 12]) { const e = Array.from({ length: Lx }, (_, i) => out.seeds.reduce((a, sd) => a + sd[OF][t][i], 0) / out.seeds.length); console.log(tag, 't', t, e.map(v => v.toFixed(1)).join(' ')) }
  // the signed profile's moments (the twin's noise averages out over seeds; positions unwrapped from the plane forward, within Lx/2)
  const sm = []; for (let t = 0; t < T; t++) { const e = Array.from({ length: Lx }, (_, i) => out.seeds.reduce((a, sd) => a + sd[OF][t][i], 0) / out.seeds.length); let m0 = 0, m1 = 0, m2 = 0; for (let i = 0; i < Lx; i++) { let x = i - 2; if (x > Lx / 2) x -= Lx; if (x < -Lx / 2) x += Lx; m0 += e[i]; m1 += e[i] * x; m2 += e[i] * x * x } sm.push([t, m0, m1 / m0, m2 / m0 - (m1 / m0) ** 2]) }
  console.log(tag, 'signed t:sum,centre,var', sm.filter(x => [0, 1, 2, 3, 4, 6, 8, 10].includes(x[0])).map(x => `${x[0]}:${x[1].toFixed(1)},${x[2].toFixed(2)},${x[3].toFixed(1)}`).join(' '))
  const ts = r.filter(x => x[0] >= 1 && x[0] <= 8); console.log(tag, 'speed (centre/tick, t1-8)', fit(ts.map(x => x[0]), ts.map(x => x[2])).toFixed(3), 'var power (log var vs log t)', fit(ts.map(x => Math.log(x[0])), ts.map(x => Math.log(Math.max(1e-9, x[3])))).toFixed(2)) }
if (TEST === 'slits') { const ys = out.seeds[0].ys, P = st => ys.map((_, i) => out.seeds.reduce((a, sd) => a + sd.pat[st][i], 0) / out.seeds.length), A_ = P('A'), B_ = P('B'), AB = P('AB'), I2 = AB.map((v, i) => v - A_[i] - B_[i]), nrm = v => v.reduce((a, x) => a + Math.abs(x), 0)
  // the seed-to-seed noise of I2: half the spread of per-seed I2 over the root of the seeds
  const per = out.seeds.map(sd => sd.pat.AB.map((v, i) => v - sd.pat.A[i] - sd.pat.B[i])), se = ys.map((_, i) => { const v = per.map(p => p[i]), m = v.reduce((a, x) => a + x, 0) / v.length; return Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / (v.length - 1) / v.length) })
  const signs = v => { const big = Math.max(...v.map(Math.abs)); let c = 0, last = 0; for (const x of v) { if (Math.abs(x) < .05 * big) continue; const s = Math.sign(x); if (last && s !== last) c++; last = s } return c }
  console.log(tag, 'i2', (nrm(I2) / nrm(A_.map((v, i) => v + B_[i]))).toFixed(3), 'I2/se (rms z)', Math.sqrt(I2.reduce((a, v, i) => a + (v / se[i]) ** 2, 0) / ys.length).toFixed(2), 'fringes', signs(I2))
  console.log(tag, 'AB', AB.map(v => v.toFixed(0)).join(' ')); console.log(tag, 'A+B', A_.map((v, i) => (v + B_[i]).toFixed(0)).join(' ')) }
