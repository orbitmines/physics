// THE WHOLE SUB-CYCLE CLOSURE (section 26), around a field. Two populations: the free rays on the field as it is, and T_c, the
// chance that sub-cycle c is whole (every one of its links lit + at both ends). Every number is read from the rules on the
// field; nothing is measured on the rays.
//   found:    closed walks of every other link round a great circle: from a link's far end, the way straight on (opposite[])
//             is a closed way; its link's far end, straight on again, is the next link of the sub-cycle.
//   holds:    a whole sub-cycle meets alike on every link, bounces whole and lands on its own ways (/M.1, /c): at /M.1 the joint
//             of each of its links is the mixture of the whole branch (T) and the free one (1 - T), given to the meet table as
//             the covariance it adds to the product.
//   breaks:   where an opposite ray from outside lands on one of its ways at /c: the field's own /c run on the free part alone
//             says how much − lands on each of its ways (q_w); it stays whole with prod (1 - q_w). A cut link ends it.
//   forms:    where the free part has every way of it lit +: prod over its ways of the free part's chance, (A_w - T) / (1 - T).
const C3 = ['m', 'z', 'p']
export function findCycles(acr, opp, W, WAYS) {
  const isC = (r) => r >= 0 && (r % W) >= WAYS && acr[r] >= 0, linkOf = (r) => Math.min(r, acr[r]), seen = new Set(), out = []
  for (let r = 0; r < acr.length; r++) {
    if (!isC(r) || acr[r] < r || seen.has(r)) continue
    const links = [r]; let end = acr[r], ok = false
    for (let k = 0; k < 1000; k++) {
      const x = opp[end]; if (!isC(x)) break
      const x2 = opp[acr[x]]; if (!isC(x2)) break
      const L = linkOf(x2); if (L === r) { ok = true; break }
      if (links.includes(L)) break
      links.push(L); end = acr[x2]
    }
    if (!ok) continue
    for (const L of links) seen.add(L)
    out.push({ links: links.map(L => [L, acr[L]]), ways: links.flatMap(L => [L, acr[L]]) })
  }
  return out
}
export function closure(F, W, WAYS, env = process.env) {
  const acr = F.world.of.across, opp = F.world.of.opposite, cyc = findCycles(acr, opp, W, WAYS), T = new Float64Array(cyc.length), alive = cyc.map(() => true)
  const sp = F.species, cls = sp.map(x => (x.kind.polarity ?? 0) > 0 ? (x.kind.charge ?? 0) + 1 : -1), neg = sp.map(x => (x.kind.polarity ?? 0) < 0)
  const plus = (r) => { const a = [0, 0, 0]; for (let i = 0; i < sp.length; i++) if (cls[i] >= 0) a[cls[i]] += F.of[sp[i].name][r]; return a }
  const minus = (r) => { let v = 0; for (let i = 0; i < sp.length; i++) if (neg[i]) v += F.of[sp[i].name][r]; return v }
  const sum = (a) => a[0] + a[1] + a[2]
  const cv = C3.flatMap(a => C3.map(b => F.of[`cv_${a}${b}`]))
  const check = () => cyc.forEach((c, k) => { if (alive[k] && c.links.some(([r, o]) => acr[r] !== o)) { alive[k] = false; T[k] = 0 } })
  const meet = () => { // before /M.1: the covariance the whole branch adds to each of its links
    for (const v of cv) for (let k = 0; k < cyc.length; k++) for (const w of cyc[k].ways) v[w] = 0
    check()
    for (let k = 0; k < cyc.length; k++) { if (!alive[k] || T[k] <= 1e-12) continue; const t = T[k]
      for (const [r, o] of cyc[k].links) for (const [x, y] of [[r, o], [o, r]]) {
        const Ax = plus(x), Ay = plus(y), sx = sum(Ax), sy = sum(Ay)
        const Hx = Ax.map(v => sx > 0 ? t * v / sx : 0), Hy = Ay.map(v => sy > 0 ? t * v / sy : 0), Fx = Ax.map((v, i) => v - Hx[i]), Fy = Ay.map((v, i) => v - Hy[i])
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) cv[a * 3 + b][x] = Hx[a] * Hy[b] / t + (1 - t > 1e-9 ? Fx[a] * Fy[b] / (1 - t) : 0) - Ax[a] * Ay[b] } } }
  let q = null
  const probe = () => { // before /c: the field's /c on the free part alone; what − it lands on each way of a sub-cycle
    const S = F.save()
    for (let k = 0; k < cyc.length; k++) { if (!alive[k] || T[k] <= 0) continue
      for (const w of cyc[k].ways) { const s = sum(plus(w)), keep = s > 0 ? Math.max(0, 1 - T[k] / s) : 1; for (let i = 0; i < sp.length; i++) if (cls[i] >= 0) F.of[sp[i].name][w] *= keep } }
    F.step(); q = cyc.map((c, k) => alive[k] ? c.ways.map(w => Math.min(1, Math.max(0, minus(w)))) : null); F.load(S) }
  let brk = 0, frm = 0, dk = 0, dump = null, tick = 0
  const end = () => { // after the tick: holds and breaks, then forms
    check(); brk = 0; frm = 0; dk = 0; tick++; dump = (env.CDUMP ?? '').split(',').includes(String(tick)) ? [] : null
    for (let k = 0; k < cyc.length; k++) { if (!alive[k]) continue; const ws = cyc[k].ways
      const t = T[k], stay = q && q[k] ? ws.reduce((a, w, i) => a * (1 - q[k][i]), 1) : 1, A = ws.map(w => sum(plus(w)))
      // only the branch that was not whole can become whole: a sub-cycle that broke this tick is not free rays that met whole
      const form = 1 - t > 1e-9 ? A.reduce((a, v) => a * Math.min(1, Math.max(0, (v - t) / (1 - t))), 1) : 0
      if (dump) dump.push({ k, t, stay, form, A: A.map(v => +v.toFixed(4)), q: q && q[k] ? q[k].map(v => +v.toFixed(4)) : null })
      brk += t * (1 - stay); frm += (1 - t) * form; dk += (1 - t) * A.reduce((a, v) => a + (1 - Math.min(1, Math.max(0, (v - t) / (1 - t)))), 0)
      T[k] = Math.min(t * stay + (1 - t) * form, Math.min(...A)) }
    q = null }
  return { cyc, T, alive, meet, probe, end, whole: () => T.reduce((a, b) => a + b, 0), stats: () => ({ dump, brk, frm, dk: dk / Math.max(1e-9, cyc.length - T.reduce((a, b) => a + b, 0)) }) }
}
