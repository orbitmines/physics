/*
 * THE PICTURES THERE WERE, AS WORLDS. Each picture the repository used to draw (the gravity panels, the inner solar system,
 * the galaxies, the film's scenes, the lattice's balls) is here the same scene laid in the editor's world and run by the rules
 * as they are: same name, same id. Where a picture had more than a world here can hold (every star of the Milky Way), it is
 * laid at a scale that runs, and its note says so. A body that circles starts at the speed the derived pull gives it
 * (derivations/G.md, gravity.newton): v² = G M / R, with a body's mass the rays it sends a tick.
 */
import type { Preset } from './Session.ts'
import type { SourceSetup } from '../physics/World.ts'
import type { SpaceSetup } from '../physics/Space.ts'
import type { FilmLook } from './Looks.ts'
type PanelLook = Extract<FilmLook, { kind: 'panel' }>

/** gravity.newton: F = G m_A m_B / R², a tick, m the rays a body sends a tick. */
export const G_DERIVED = 1.24e-4
const cube = (n: number, end: 'open' | 'closed' = 'closed'): SpaceSetup => ({ geometry: 'EVEN24', size: [n, n, n], ends: [end, end, end] })
const WAYS = [...[[1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0], [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1], [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1]], ...[0, 1].flatMap(() => [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]])]
/** The rays a ball of radius r sends a tick at brightness b: every way from one of its points to a point not its own, as World counts it. */
export function sends(r: number, b: number) {
  const inside = (x: number, y: number, z: number) => x * x + y * y + z * z < r * r, n = Math.ceil(r); let ways = 0
  for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) for (let z = -n; z <= n; z++) if (inside(x, y, z)) for (const [a, c, d] of WAYS) if (!inside(x + a, y + c, z + d)) ways++
  return ways * b
}
const ball = (at: number[], r: number) => ({ where: `hypot(x - ${at[0]}, y - ${at[1]}, z - ${at[2]}) < ${r}` })
/** A body circling another of mass M at its middle, in the plane z = 0, the way round that `sign` says. */
function circling(name: string, M: number, at: number[], r: number, b: number, sign = 1): SourceSetup {
  const R = Math.hypot(at[0], at[1]), v = Math.sqrt(G_DERIVED * M / R), m = sends(r, b), p = v * m
  return { name, points: ball(at, r), bright: String(b), moves: true, momentum: [Math.round(-sign * p * at[1] / R), Math.round(sign * p * at[0] / R), 0] }
}
/** A disc of bodies round a middle one: `n` of them on rings, each set circling what is inside its ring. */
function disc(M: number, n: number, rings: number[], r = 1.1, b = .25, tilt = 0, shift = [0, 0, 0], sign = 1): SourceSetup[] {
  const out: SourceSetup[] = [], each = Math.ceil(n / rings.length)
  rings.forEach((R, i) => { for (let k = 0; k < each && out.length < n; k++) {
    const a = 2 * Math.PI * (k + i / 2) / each, x = R * Math.cos(a), y = R * Math.sin(a) * Math.cos(tilt), z = R * Math.sin(a) * Math.sin(tilt)
    const inner = M + out.length * sends(r, b) / 2, s = circling(`star ${out.length + 1}`, inner, [x, y, 0], r, b, sign)
    out.push({ ...s, points: ball([Math.round(x + shift[0]), Math.round(y + shift[1]), Math.round(z + shift[2])], r) }) } })
  return out
}
/** gravity.shadowing: a bright body pulls less than Newton - 1 when dim, .77 at .25, .237 at 1 (derivations/G.md), between in the log. */
export function shadowing(b: number) { const at = [[.04, 1], [.25, .77], [1, .237]]; if (b <= at[0][0]) return 1; for (let i = 1; i < at.length; i++) if (b <= at[i][0]) { const [x0, y0] = at[i - 1], [x1, y1] = at[i], f = Math.log(b / x0) / Math.log(x1 / x0); return Math.exp(Math.log(y0) + f * Math.log(y1 / y0)) } return at[2][1] }
const slab = (n: number, z = 9): SpaceSetup => ({ geometry: 'EVEN24', size: [n, n, z], ends: ['closed', 'closed', 'closed'] })
/*
 * THE PANEL FILMS, AS THEY WERE LAID (visuals/<id>/tracks.json): a plane of 2 (VIEW + MARGIN) K + 1 cells, K = 3 cells to the
 * old c-bar, a ray a cell a tick - so an old tick is K ticks here and a speed in c-bar a tick is the same share of c. Each body a
 * point lighting each way at its old mass over the plane's 8 ways; where it goes it carries a mass given by hand (MOVING), since
 * a momentum is whole and a body of a quarter of a ray a tick could not carry one. The rules move them from there.
 */
const K = 3, MOVING = 4000
const plane = (n: number): SpaceSetup => ({ geometry: 'SQUARE8', size: [n, n, 1], ends: ['open', 'open', 'open'] })
const point = (name: string, x: number, y: number, mass: number, v?: number[]): SourceSetup => ({ name, points: { at: [`${Math.round(x * K)},${Math.round(y * K)},0`] }, bright: String(+(mass / 8).toPrecision(4)),
  ...(v ? { moves: true, mass: MOVING, momentum: [Math.round(v[0] * MOVING), Math.round(v[1] * MOVING), 0] as [number, number, number] } : {}) })
const panelLook = (ticks: number, frames: number, burn: number, view: [number, number], extra: Partial<PanelLook> = {}) => ({ film: { kind: 'panel' as const, K, ticks: ticks * K, frames, burn: burn * K, view, ...extra }, points: 'lit' as const, rays: 'no' as const })
const M_OLD = 0.24576
export const PANELS: Preset[] = [
  { id: 'gravity.rain', group: 'Gravity', name: 'The field around two bodies', about: 'Two bodies held twenty apart: on the left what each lights above the vacuum, coloured by whose it is; on the right where more is annihilated than in the vacuum, over the film so far', start: { lit: '.02' }, space: plane(241), level: 'field', look: panelLook(2, 150, 64, [16, 20]), clock: { until: (64 + 2 * 150) * K },
    sources: [point('one', -10, 0, M_OLD), point('two', 10, 0, M_OLD)] },
  { id: 'gravity.rest', group: 'Gravity', name: 'Two bodies let go', about: 'Put down at rest twelve apart and let go: each pulled toward the other as the rules have it', start: { lit: '.02' }, space: plane(241), level: 'field', look: panelLook(2, 2, 4, [16, 20]), clock: { until: (4 + 2 * 2) * K },
    sources: [point('one', -6, 0, M_OLD, [0, 0]), point('two', 6, 0, M_OLD, [0, 0])] },
  { id: 'gravity.pass', group: 'Gravity', name: 'Two bodies passing', about: 'Flying past each other, opposite ways on lines sixteen apart, at a fiftieth of c', start: { lit: '.02' }, space: plane(241), level: 'field', look: panelLook(16, 120, 64, [20, 20]), clock: { until: (64 + 16 * 120) * K },
    sources: [point('one', 17.68, -8, M_OLD, [-0.020062, 0.000063]), point('two', -17.68, 8, M_OLD, [0.020062, -0.000063])] },
  { id: 'gravity.pull', group: 'Gravity', name: 'Two bodies circling', about: 'Thirty-six apart, each moving across the line between them as the old film launched them, and left to the rules', start: { lit: '.02' }, space: plane(241), level: 'field', look: panelLook(104, 150, 69, [16, 20]), clock: { until: (69 + 104 * 150) * K },
    sources: [point('one', -17.984, 0.534, M_OLD, [0.000462, 0.005125]), point('two', 17.984, -0.534, M_OLD, [-0.000462, -0.005125])] },
]
const SUN = { r: 2.2, b: .5 }, M_SUN = sends(SUN.r, SUN.b)
const sun = (at = [0, 0, 0]): SourceSetup => ({ name: 'the Sun', points: ball(at, SUN.r), bright: String(SUN.b) })
const look = { where: 'abs(z) < 1.1' }, fifty = { lit: '.02' }

export const PICTURES: Preset[] = [
  ...PANELS,
  { id: 'solar.inner', group: 'Gravity', name: 'The inner solar system', about: 'JPL\'s inner planets laid as the old film had them - Mercury\'s semi-major axis at twelve, Mars\' aphelion at the view\'s edge - the Sun held, each planet put down at its aphelion moving across, and left to the rules', start: fifty, space: plane(415), level: 'field',
    look: panelLook(72, 400, 138, [52, 52], { colours: ['#4aa8eb', '#9a9a9a', '#e8d3a0', '#4a90e2', '#c1440e'], rings: ['#f0b429', '#9a9a9a', '#e8d3a0', '#4a90e2', '#c1440e'] }), clock: { until: (138 + 72 * 400) * K },
    sources: [point('the Sun', 0, 0, M_OLD), point('Mercury', 14.52, -1.041, 4.0799e-8, [-0.001958, -0.014375]), point('Venus', 22.712, -0.932, 6.0158e-7, [-0.000806, -0.012931]), point('the Earth', 31.749, -0.785, 7.3814e-7, [-0.000417, -0.010889]), point('Mars', 51.996, -0.589, 7.9311e-8, [-0.000153, -0.008181])] },
  { id: 'lattice.ball.2d', group: 'Space', name: 'The ball a body is, in two dimensions', about: 'One point and its exits walked a step a tick, seen in two dimensions: every place first reached at r is a shell, and everything within R steps is the ball - the lattice\'s own exits, the last component dropped', space: cube(11, 'open'), rules: ['/c'], look: { film: { kind: 'ball', D: 2, R: 5, per: 40, hold: 2, geometry: 'EVEN24' } }, clock: { until: (5 + 1 + 2) * 40 - 1, speed: 40 } },
  { id: 'lattice.ball.3d', group: 'Space', name: 'The ball a body is, in three', about: 'One point and the lattice\'s exits walked a step a tick: every place first reached at r is a shell, and everything within R steps is the ball, turning once round', space: cube(11, 'open'), rules: ['/c'], look: { film: { kind: 'ball', D: 3, R: 4, per: 40, hold: 2, geometry: 'EVEN24' } }, clock: { until: (4 + 1 + 2) * 40 - 1, speed: 40 } },
  // ---- Galaxies ----
  { id: 'galaxy.point', group: 'Galaxies', name: 'A galaxy as one source', about: 'All of a galaxy\'s light in one body, and stars set circling it at five distances: how fast each goes is its rotation curve (Kepler, from these rules)', start: fifty, space: cube(48), look,
    sources: [{ name: 'the galaxy', points: ball([0, 0, 0], 2.2), bright: '.5' }, ...[5, 8, 11, 14, 17].map((R, i) => circling(`star at ${R}`, M_SUN, [Math.round(R * Math.cos(i * 2.4)), Math.round(R * Math.sin(i * 2.4)), 0], .5, .1))] },
  { id: 'galaxy.many', group: 'Galaxies', name: 'A galaxy as its stars', about: 'A bright middle and a disc of stars on four rings, each set circling what is inside its ring', start: fifty, space: cube(48), look,
    sources: [{ name: 'the middle', points: ball([0, 0, 0], 1.8), bright: '.5' }, ...disc(sends(1.8, .5), 28, [6, 9, 12, 15])] },
  { id: 'galaxy.curves', group: 'Galaxies', name: 'Rotation curves', about: 'Test stars at R 4 to 16 round one body: their speed against R is the curve. Under these rules it falls as 1/√R (derivations/G.md, rotation.curve); flat curves do not follow', start: fifty, space: cube(48), look,
    sources: [{ name: 'the galaxy', points: ball([0, 0, 0], 2.2), bright: '.5' }, ...[4, 6, 8, 10, 12, 14, 16].map((R, i) => circling(`at ${R}`, M_SUN, [Math.round(R * Math.cos(i * 0.9)), Math.round(R * Math.sin(i * 0.9)), 0], .5, .05))] },
  { id: 'galaxy.simulation', group: 'Galaxies', name: 'A galaxy, simulated', about: 'A disc of forty stars round a bright middle, every star a body of its own, left to the rules', start: fifty, space: cube(56), look,
    sources: [{ name: 'the middle', points: ball([0, 0, 0], 2.2), bright: '.5' }, ...disc(M_SUN, 40, [5, 8, 11, 14, 17, 20])] },
  { id: 'galaxy.formed', group: 'Galaxies', name: 'A galaxy forming', about: 'Thirty bodies scattered through a cloud, at rest: what they fall into is for the rules to say', start: fifty, space: cube(48), look: {},
    sources: Array.from({ length: 30 }, (_, i) => { const a = i * 2.39996, z = 1 - 2 * (i + .5) / 30, R = 6 + 10 * ((i * 7) % 11) / 11, s = Math.sqrt(1 - z * z); return { name: `body ${i + 1}`, points: ball([Math.round(R * s * Math.cos(a)), Math.round(R * s * Math.sin(a)), Math.round(R * z)], 1.1), bright: '.25', moves: true } }) },
  { id: 'galaxy.medium', group: 'Galaxies', name: 'A galaxy in the medium', about: 'A disc of stars, seen as the field: the continuous form of the same rules', start: fifty, space: cube(48), level: 'field', look: { ...look, points: 'lit', rays: 'no' },
    sources: [{ name: 'the middle', points: ball([0, 0, 0], 1.8), bright: '.5' }, ...disc(sends(1.8, .5), 20, [6, 10, 14])] },
  { id: 'galaxy.rar', group: 'Galaxies', name: 'The radial acceleration relation', about: 'Test stars round a disc, at rest at first: the pull each feels against what the disc alone gives. Under these rules the two are the same (Newton); the measured relation bends away at a₀, which does not follow', start: fifty, space: cube(48), look,
    sources: [{ name: 'the middle', points: ball([0, 0, 0], 1.8), bright: '.5' }, ...disc(sends(1.8, .5), 12, [5, 8]).map(s => ({ ...s, moves: false })), ...[11, 14, 17].map(R => ({ name: `test at ${R}`, points: ball([R, 0, 0], .5), bright: '.05', moves: true }))] },
  // ---- The film ----
  { id: 'video', group: 'Film', name: 'The whole film', about: 'Its scenes are each a preset here: a source stepping along a line, space growing round one, the inner planets, the Milky Way, Andromeda and their meeting', start: fifty, space: cube(48), look, sources: [sun(), ...[['the Earth', 10]].map(([n, R]) => circling(String(n), M_SUN, [Number(R), 0, 0], .5, .3))] },
  { id: 'video.transport', group: 'Film', name: 'A source stepping along a line', about: 'A body that has earned a whole step takes it: p / √(m² + p²) of a step each tick', space: { geometry: 'LINE2', size: [61, 1, 1], ends: ['open', 'open', 'open'] }, sources: [{ name: 'body', points: { at: ['-20,0,0'] }, bright: '.3', moves: true, mass: 4, momentum: [3, 0, 0] }], speed: 4 },
  { id: 'video.to-source', group: 'Film', name: 'One source, the lattice growing round it', about: 'Only the body\'s point is there at first: creation makes the room its rays go into', space: { ...cube(32, 'open'), there: 'r < 1' }, sources: [{ name: 'body', points: { at: ['0,0,0'] }, bright: '.5' }], look: { points: 'density', dark: false }, speed: 2 },
  { id: 'video.to-solar', group: 'Film', name: 'From the Earth to the planets', about: 'The Earth circling the Sun, and the planets within and beyond it', start: fifty, space: cube(48), look, sources: [sun(), ...[['Venus', 7.2], ['the Earth', 10], ['Mars', 15.2]].map(([n, R], i) => circling(String(n), M_SUN, [Math.round(Number(R) * Math.cos(i * 2.1)), Math.round(Number(R) * Math.sin(i * 2.1)), 0], .5, .3))] },
  { id: 'video.end', group: 'Film', name: 'The end card', about: 'The OrbitMines logo, Physics Project, orbitmines.com/physics', space: cube(4), rules: [], look: { film: { kind: 'card' } }, clock: { until: 20 * 60 - 1, speed: 60 } },
  ...milkyways(),
]

/** The Milky Way, Andromeda and their meeting, at a scale that runs: a bar, two arms, a disc of stars round a bright middle. */
function milkyways(): Preset[] {
  const bar = (shift: number[], tilt = 0): SourceSetup[] => [-3, -1.5, 1.5, 3].map((x, i) => ({ name: `bar ${i + 1}`, points: ball([Math.round(x + shift[0]), Math.round(x * .35 * Math.cos(tilt) + shift[1]), Math.round(x * .35 * Math.sin(tilt) + shift[2])], 1.1), bright: '.4' }))
  const arms = (shift: number[], n: number, tilt = 0, sign = 1): SourceSetup[] => Array.from({ length: n }, (_, k) => { const arm = k % 2, t = Math.floor(k / 2) / (n / 2), R = 6 + 14 * t, a = arm * Math.PI + 2.4 * t * sign, at = [R * Math.cos(a), R * Math.sin(a), 0]
    const s = circling(`arm star ${k + 1}`, M_SUN * 1.6, at, 1.1, .2, sign); return { ...s, points: ball([Math.round(at[0] + shift[0]), Math.round(at[1] * Math.cos(tilt) + shift[1]), Math.round(at[1] * Math.sin(tilt) + shift[2])], 1.1) } })
  const galaxy = (name: string, shift: number[], tilt: number, n: number, sign = 1): SourceSetup[] => [{ name, points: ball(shift, 2.2), bright: '.5' }, ...bar(shift, tilt), ...arms(shift, n, tilt, sign)]
  const mw = (n: number) => galaxy('the middle of the Milky Way', [0, 0, 0], 0, n), m31 = (n: number, shift = [0, 0, 0]) => galaxy('the middle of Andromeda', shift, 77 * Math.PI / 180, n, -1)
  const going = (xs: SourceSetup[], v: number) => xs.map(x => ({ ...x, moves: true, momentum: [Math.round((x.momentum?.[0] ?? 0) + v * sends(1.1, Number(x.bright))), x.momentum?.[1] ?? 0, x.momentum?.[2] ?? 0] as [number, number, number] }))
  const meet = (mwAt: number[], m31At: number[], v: number) => [...going(galaxy('the middle of the Milky Way', mwAt, 0, 12), v), ...going(galaxy('the middle of Andromeda', m31At, 77 * Math.PI / 180, 12, -1), -v)]
  const box = cube(64), seen = { where: 'abs(z) < 2.1' }
  return [
    { id: 'video.to-milkyway', group: 'Film', name: 'From the Sun out to the Milky Way', about: 'The Sun\'s place in the disc, and the whole Milky Way round it: a bright middle, a bar, two arms of stars', start: fifty, space: box, look: seen, sources: mw(24) },
    { id: 'video.milkyway', group: 'Film', name: 'The Milky Way turning', about: 'A bar and two arms round a bright middle, every star a body of its own set circling, at a scale that runs', start: fifty, space: box, look: seen, sources: mw(32) },
    { id: 'video.to-milkyway.measured', group: 'Film', name: 'From the Sun out to the Milky Way as measured', about: 'As measured today: its bar at 27° and two main arms; here at a scale that runs', start: fifty, space: box, look: seen, sources: mw(32).map(s => s.name?.startsWith('bar') ? { ...s, bright: '.5' } : s) },
    { id: 'video.milkyway.measured', group: 'Film', name: 'The Milky Way as measured, turning', about: 'As measured today, each star a body set circling at its own speed; here at a scale that runs', start: fifty, space: box, look: seen, sources: mw(40) },
    { id: 'video.andromeda', group: 'Film', name: 'Andromeda turning', about: 'Seen as we see it: inclined 77°, at a scale that runs', start: fifty, space: box, look: {}, sources: m31(32) },
    { id: 'video.andromeda.measured', group: 'Film', name: 'Andromeda as measured, turning', about: 'As measured today, inclined 77°, its long axis at 38°; here at a scale that runs', start: fifty, space: box, look: {}, sources: m31(40) },
    { id: 'video.to-andromeda', group: 'Film', name: 'From the Milky Way to Andromeda', about: 'Both galaxies in one box, far apart and at rest toward each other', start: fifty, space: { geometry: 'EVEN24', size: [96, 48, 48], ends: ['closed', 'closed', 'closed'] }, look: {}, sources: [...galaxy('the middle of the Milky Way', [-28, 0, 0], 0, 10), ...galaxy('the middle of Andromeda', [28, 0, 0], 77 * Math.PI / 180, 10, -1)] },
    { id: 'video.to-andromeda.measured', group: 'Film', name: 'From the Milky Way to Andromeda as measured', about: 'Both galaxies as measured, in one box at a scale that runs', start: fifty, space: { geometry: 'EVEN24', size: [96, 48, 48], ends: ['closed', 'closed', 'closed'] }, look: {}, sources: [...galaxy('the middle of the Milky Way', [-28, 0, 0], 0, 14), ...galaxy('the middle of Andromeda', [28, 0, 0], 77 * Math.PI / 180, 14, -1)] },
    { id: 'video.collision', group: 'Film', name: 'The Milky Way meets Andromeda', about: 'The two closing on each other from much nearer than today, every body carried by the rules', start: fifty, space: { geometry: 'EVEN24', size: [96, 48, 48], ends: ['closed', 'closed', 'closed'] }, look: {}, sources: meet([-22, 0, 0], [22, 0, 0], .05) },
    { id: 'video.collision.measured', group: 'Film', name: 'The Milky Way meets Andromeda, as measured', about: 'The two as measured, closing at their own speed, at a scale that runs', start: fifty, space: { geometry: 'EVEN24', size: [96, 48, 48], ends: ['closed', 'closed', 'closed'] }, look: {}, sources: meet([-26, 0, 0], [26, 0, 0], .07) },
  ]
}
