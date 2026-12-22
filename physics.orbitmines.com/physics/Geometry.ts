// The ways out of a point, as Geometry.ray has them: every whole offset at a few distances. Or as many ways as asked, spread
// evenly, for a space that is no lattice at all.
export type Vector = [number, number, number]
export type Geometry = { name: string, D: 1 | 2 | 3, ways: Vector[], about: string, /** which way is straight behind which, where two ways point alike */ back?: number[] }

export function shells(D: number, squared: number[]): Vector[] {
  const out: Vector[] = [], R = Math.ceil(Math.sqrt(Math.max(...squared))), over = (on: boolean) => on ? Array.from({ length: 2 * R + 1 }, (_, i) => i - R) : [0]
  for (const x of over(true)) for (const y of over(D > 1)) for (const z of over(D > 2)) if (squared.includes(x * x + y * y + z * z)) out.push([x, y, z])
  return out.sort((a, b) => (a[0] ** 2 + a[1] ** 2 + a[2] ** 2) - (b[0] ** 2 + b[1] ** 2 + b[2] ** 2))
}
const lattice = (name: string, D: 1 | 2 | 3, squared: number[], about: string): Geometry => ({ name, D, ways: shells(D, squared), about })
export const GEOMETRIES: Record<string, Geometry> = Object.fromEntries([
  lattice('LINE2', 1, [1], 'A line: left and right'),
  lattice('SQUARE4', 2, [1], 'Squares: along the sides'),
  lattice('SQUARE8', 2, [1, 2], 'Squares: sides and corners'),
  { name: 'HEXAGON6', D: 2 as const, ways: [[2, 0, 0], [-2, 0, 0], [1, 1, 0], [-1, -1, 0], [1, -1, 0], [-1, 1, 0]] as Vector[], about: 'Triangles: six ways alike' },
  lattice('CUBIC6', 3, [1], 'Cubes: through the faces'),
  lattice('BCC8', 3, [3], 'Cubes: through the corners. The one G stands on'),
  lattice('FCC12', 3, [2], 'Cubes: through the edges'),
  lattice('CUBIC18', 3, [1, 2], 'Cubes: faces and edges'),
  lattice('CUBIC26', 3, [1, 2, 3], 'Cubes: faces, edges and corners'),
  // The 12 ways (1,1,0) and the 6 ways (1,0,0) twice: sum x^4 = 3 sum x^2 y^2 over the ways, so heading is carried alike in every
  // direction (_todo_/gravity-readings/small/keepways.c, n2 = 102). Way 23 - d is straight behind way d.
  ((): Geometry => { const u: Vector[] = [[1, 1, 0], [1, -1, 0], [1, 0, 1], [1, 0, -1], [0, 1, 1], [0, 1, -1], [1, 0, 0], [1, 0, 0], [0, 1, 0], [0, 1, 0], [0, 0, 1], [0, 0, 1]]
    return { name: 'EVEN24', D: 3, ways: [...u, ...u.slice().reverse().map(v => v.map(c => 0 - c) as Vector)], back: Array.from({ length: 24 }, (_, d) => 23 - d), about: 'Cubes: edges, and faces twice - heading carried alike every way' } })(),
].map(g => [g.name, g]))

/** `count` directions, evenly spread, each with its opposite: `d` and `d + count / 2`. */
export function headings(D: number, count: number): Vector[] {
  const half = Math.max(1, Math.round(count / 2)), out: Vector[] = []
  for (let i = 0; i < half; i++) {
    if (D === 1) { out.push([1, 0, 0]); break }
    if (D === 2) { const a = Math.PI * (i + 0.5) / half; out.push([Math.cos(a), Math.sin(a), 0]); continue }
    // Half a sphere by the golden angle, the other half its mirror.
    const z = 1 - (i + 0.5) / half, a = i * Math.PI * (3 - Math.sqrt(5)), r = Math.sqrt(1 - z * z); out.push([r * Math.cos(a), r * Math.sin(a), z])
  }
  return [...out, ...out.map(v => v.map(c => 0 - c) as Vector)]
}
export const opposites = (ways: Vector[]) => ways.map(v => ways.findIndex(w => w.every((c, i) => Math.abs(c + v[i]) < 1e-9)))
