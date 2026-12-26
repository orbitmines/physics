// Is darkness handed on? Rays, G as written (keeps 'nothing'), vacuum ends, read at tick ends, calm shell left out.
// For each wholly dark point n at tick t and each way d lit at n at t+1, the point the lighting ray came from is m = n - d (by /c,
// and by /2 too: creation at m lights the ray a step on). P(m dark at t+1) against the base dark share; also m2 = n - 2d, and n itself.
// Holes as chains: a dark n at t links to every dark m (= n - d over its newly lit ways d) and to n itself at t+1; chains are
// followed (first link) for lifetime and displacement; births, deaths, merges (two holes linking into one) counted.
import { readFileSync } from 'node:fs'
const W0 = '/tmp/claude-1000/s/682900924797/scratchpad/rot-wt/physics.orbitmines.com'
const { read } = await import(W0 + '/ray/Program.ts'), { World, AS_WRITTEN } = await import(W0 + '/physics/World.ts')
const theory = read.theory(readFileSync(W0 + '/physics/theories/G.ray', 'utf8'))
const N = +(process.env.N ?? 20), T0 = 60, T = +(process.env.T ?? 300), BA = process.env.BA ?? '0'
const ball: string[] = []; for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) if (x * x + y * y + z * z <= 4) ball.push(`${x},${y},${z}`)
const w: any = new World({ theory, space: { geometry: 'EVEN24', size: [N, N, N], ends: ['vacuum', 'vacuum', 'vacuum'] }, events: [], readings: { ...AS_WRITTEN, keeps: 'nothing' }, seed: 1, start: { lit: '.197869' }, sources: BA === '0' ? [] : [{ name: 'A', points: { at: ball }, bright: BA }] } as any)
const { P, W, calm, across, at, step } = w.space
const back = (d: number) => W - 1 - d
const behind = (n: number, d: number) => { const o = across[n * W + back(d)]; return o >= 0 ? Math.floor(o / W) : -1 }
const dark = () => { const o = new Uint8Array(P); for (let n = 0; n < P; n++) { if (calm[n] || w.of.source[n] >= 0) continue; let l = 0; for (let d = 0; d < W; d++) l += w.of.active[n * W + d]; o[n] = l ? 0 : 1 } return o }
let prevD: Uint8Array | null = null, prevA: Int32Array | null = null
let base = 0, pts = 0, h1 = 0, h1n = 0, h2 = 0, h2n = 0, stay = 0, nd = 0, linked = 0, births = 0, merges = 0
// chains: id per dark point, age, start place
let id = new Int32Array(P).fill(-1); const born: number[] = [], start: number[] = [], life: number[] = [], disp: number[][] = []; let next = 0
const CR = w.rules.findIndex((r: any) => /Creation/.test(r.name ?? '')), RD = process.env.READ === 'cr'
while (w.tick < T0 + T) {
  if (RD) { w.run(1); while (w.pass !== CR) w.step() } else w.run(1)
  if (w.tick < T0) continue
  const D = dark(), A = w.of.active.slice()
  for (let n = 0; n < P; n++) if (!calm[n] && w.of.source[n] < 0) { pts++; base += D[n] }
  const nid = new Int32Array(P).fill(-1), into = new Int32Array(P)
  if (prevD && prevA) {
    for (let n = 0; n < P; n++) { if (!prevD[n]) continue; nd++; if (D[n]) stay++
      const targets: number[] = D[n] ? [n] : []
      for (let d = 0; d < W; d++) { if (!A[n * W + d]) continue; const m = behind(n, d); if (m < 0 || calm[m]) continue; h1n++; if (D[m]) { h1++; targets.push(m) }
        const m2 = m >= 0 ? behind(m, d) : -1; if (m2 >= 0 && !calm[m2]) { h2n++; h2 += D[m2] } }
      if (targets.length) { linked++; const t0 = targets[0]; if (nid[t0] < 0 && id[n] >= 0) nid[t0] = id[n]; for (const t of targets) into[t]++ }
      else if (id[n] >= 0) { const c = id[n]; life.push(w.tick - born[c]); const p0 = start[c]; disp.push([w.tick - born[c], Math.hypot(...[0, 1, 2].map(i => (at[n * 3 + i] - at[p0 * 3 + i]) / step))]) }
    }
    for (let n = 0; n < P; n++) if (D[n]) { if (into[n] > 1) merges++; if (nid[n] < 0) { births++; nid[n] = next; born[next] = w.tick; start[next] = n; next++ } }
  } else for (let n = 0; n < P; n++) if (D[n]) { nid[n] = next; born[next] = w.tick; start[next] = n; next++ }
  id = nid; prevD = D; prevA = A
}
const L = life.filter(x => x > 0), mean = L.reduce((a, b) => a + b, 0) / L.length
const hist: Record<number, number> = {}; for (const x of L) hist[Math.min(x, 10)] = (hist[Math.min(x, 10)] ?? 0) + 1
const byAge: Record<number, number[]> = {}; for (const [a, r] of disp) (byAge[Math.min(a, 6)] ??= []).push(r * r)
console.log(JSON.stringify({ READ: RD ? 'creation pass start' : 'tick end', BA, baseDark: base / pts, stayDark: stay / nd, handOn: h1 / h1n, handOn2: h2 / h2n, darkWithAnyLink: linked / nd, chainLifeMean: mean, chainLifeHist: hist,
  msdByAge: Object.fromEntries(Object.entries(byAge).map(([a, v]) => [a, +(v.reduce((x, y) => x + y, 0) / v.length).toFixed(3)])), birthsPerDark: births / nd, mergesPerDark: merges / nd }))
