/*
 * THE PICTURES THERE WERE, AS WORLDS. Each picture the repository used to draw (the gravity panels, the inner solar system,
 * the galaxies, the film's scenes, the lattice's balls) is here the same scene laid in the editor's world and run by the rules
 * as they are: same name, same id. Where a picture had more than a world here can hold (every star of the Milky Way), it is
 * laid at a scale that runs, and its note says so. A body that circles starts at the speed the derived pull gives it
 * (derivations/G.md, gravity.newton): v² = G M / R, with a body's mass on the shells, (1 - rho) kappa of the rays it sends a tick.
 */
import type { Preset } from './Session.ts'
import type { SourceSetup } from '../physics/World.ts'
import type { SpaceSetup } from '../physics/Space.ts'
import type { FilmLook } from './Looks.ts'
import type { Shot } from './Sky.ts'
import { FILMS } from './Films.ts'
import { TO_SOLAR, TO_SOURCE } from './Lattice.ts'
type PanelLook = Extract<FilmLook, { kind: 'panel' }>

/** gravity.newton: F = G m_A m_B / R², a tick, m the rays a body sends a tick. */
/** gravity.saturation: a body's mass is what crosses the shells far out, (1 − ρ)κ of what it sends (ρ .197869, κ .346, derivations/G.md). */
export const SHELL = (1 - .197869) * .346
/** gravity.newton: g = Ḡ m̄ / R², a tick, m̄ the mass on the shells. */
export const G_DERIVED = 4.46e-4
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
  const R = Math.hypot(at[0], at[1]), v = Math.sqrt(G_DERIVED * M * SHELL / R), m = sends(r, b), p = v * m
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
/** Rounded alike either way (Math.round takes -20.5 to -20 and 20.5 to 21), so a pair launched opposite carries no net momentum. */
const whole = (x: number) => Math.sign(x) * Math.round(Math.abs(x))
const plane = (n: number): SpaceSetup => ({ geometry: 'SQUARE8', size: [n, n, 1], ends: ['open', 'open', 'open'] })
/** A number as the rules' formulas read it: digits, never an exponent. */
const plain = (x: number) => x.toFixed(Math.max(0, 6 - Math.floor(Math.log10(Math.abs(x) || 1)))).replace(/0+$/, '').replace(/\.$/, '')
/*
 * In 3D (2026-12-23): on the plane the rays and the field disagree by 7.6% in the vacuum itself (TODO.md, "2D agreement"), in
 * 3D they agree, so the gravity films run in a cube of EVEN24, one cell to the old c-bar (K3), the middle plane drawn. Each body
 * lights each of its 24 ways at its old mass over 24, so it sends what it sent.
 */
const K3 = 1
/** On the plane, as the old films were (the inner solar system: too wide for a cube yet). */
const point2 = (name: string, x: number, y: number, mass: number, v?: number[]): SourceSetup => ({ name, points: { at: [`${Math.round(x * K)},${Math.round(y * K)},0`] }, bright: plain(mass / 8),
  ...(v ? { moves: true, mass: MOVING, momentum: [whole(v[0] * MOVING), whole(v[1] * MOVING), 0] as [number, number, number] } : {}) })
const point = (name: string, x: number, y: number, mass: number, v?: number[]): SourceSetup => ({ name, points: { at: [`${Math.round(x * K3)},${Math.round(y * K3)},0`] }, bright: plain(mass / 24),
  ...(v ? { moves: true, mass: MOVING, momentum: [whole(v[0] * MOVING), whole(v[1] * MOVING), 0] as [number, number, number] } : {}) })
const panelLook2 = (ticks: number, frames: number, burn: number, view: [number, number], extra: Partial<PanelLook> = {}) => ({ film: { kind: 'panel' as const, K, ticks: ticks * K, frames, burn: burn * K, view, ...extra }, points: 'lit' as const, rays: 'no' as const })
const panelLook = (ticks: number, frames: number, burn: number, view: [number, number], extra: Partial<PanelLook> = {}) => ({ film: { kind: 'panel' as const, K: K3, ticks: ticks * K3, frames, burn: burn * K3, view, ...extra }, points: 'lit' as const, rays: 'no' as const })
const M_OLD = 0.24576
export const PANELS: Preset[] = [
  { id: 'gravity.rain', group: 'Gravity', name: 'The field around two bodies', about: 'Two bodies held twenty apart: on the left what each lights above the vacuum, coloured by whose it is; on the right where more is annihilated than in the vacuum, over the film so far', start: { lit: '.02' }, space: cube(81, 'open'), level: 'field', look: panelLook(2, 150, 64, [16, 20]), clock: { until: (64 + 2 * 150) * K3 },
    sources: [point('one', -10, 0, M_OLD), point('two', 10, 0, M_OLD)] },
  { id: 'gravity.rest', group: 'Gravity', name: 'Two bodies let go', about: 'Put down at rest twelve apart and let go: each pulled toward the other as the rules have it', start: { lit: '.02' }, space: cube(81, 'open'), level: 'field', look: panelLook(2, 2, 4, [16, 20]), clock: { until: (4 + 2 * 2) * K3 },
    sources: [point('one', -6, 0, M_OLD, [0, 0]), point('two', 6, 0, M_OLD, [0, 0])] },
  { id: 'gravity.pass', group: 'Gravity', name: 'Two bodies passing', about: 'Flying past each other, opposite ways on lines sixteen apart, at a fiftieth of c', start: { lit: '.02' }, space: cube(81, 'open'), level: 'field', look: panelLook(16, 120, 64, [20, 20]), clock: { until: (64 + 16 * 120) * K3 },
    sources: [point('one', 17.68, -8, M_OLD, [-0.020062, 0.000063]), point('two', -17.68, 8, M_OLD, [0.020062, -0.000063])] },
  { id: 'gravity.pull', group: 'Gravity', name: 'Two bodies circling', about: 'Thirty-six apart, each moving across the line between them as the old film launched them, and left to the rules', start: { lit: '.02' }, space: cube(81, 'open'), level: 'field', look: panelLook(104, 150, 69, [16, 20]), clock: { until: (69 + 104 * 150) * K3 },
    sources: [point('one', -17.984, 0.534, M_OLD, [0.000462, 0.005125]), point('two', 17.984, -0.534, M_OLD, [-0.000462, -0.005125])] },
]
const SUN = { r: 2.2, b: .5 }, M_SUN = sends(SUN.r, SUN.b)
const sun = (at = [0, 0, 0]): SourceSetup => ({ name: 'the Sun', points: ball(at, SUN.r), bright: String(SUN.b) })
const look = { where: 'abs(z) < 1.1' }, fifty = { lit: '.02' }

export const PICTURES: Preset[] = [
  ...PANELS,
  { id: 'solar.inner', group: 'Gravity', name: 'The inner solar system', about: 'JPL\'s inner planets laid as the old film had them - Mercury\'s semi-major axis at twelve, Mars\' aphelion at the view\'s edge - the Sun held, each planet put down at its aphelion moving across, and left to the rules', start: fifty, space: plane(415), level: 'field',
    look: panelLook2(72, 400, 138, [52, 52], { colours: ['#4aa8eb', '#9a9a9a', '#e8d3a0', '#4a90e2', '#c1440e'], rings: ['#f0b429', '#9a9a9a', '#e8d3a0', '#4a90e2', '#c1440e'] }), clock: { until: (138 + 72 * 400) * K },
    sources: [point2('the Sun', 0, 0, M_OLD), point2('Mercury', 14.52, -1.041, 4.0799e-8, [-0.001958, -0.014375]), point2('Venus', 22.712, -0.932, 6.0158e-7, [-0.000806, -0.012931]), point2('the Earth', 31.749, -0.785, 7.3814e-7, [-0.000417, -0.010889]), point2('Mars', 51.996, -0.589, 7.9311e-8, [-0.000153, -0.008181])] },
  { id: 'lattice.ball.2d', group: 'Space', name: 'The ball a body is, in two dimensions', about: 'One point and its exits walked a step a tick, seen in two dimensions: every place first reached at r is a shell, and everything within R steps is the ball - the lattice\'s own exits, the last component dropped', space: cube(11, 'open'), rules: ['/c'], look: { film: { kind: 'ball', D: 2, R: 5, per: 40, hold: 2, geometry: 'EVEN24' } }, clock: { until: (5 + 1 + 2) * 40 - 1, speed: 40 } },
  { id: 'lattice.ball.3d', group: 'Space', name: 'The ball a body is, in three', about: 'One point and the lattice\'s exits walked a step a tick: every place first reached at r is a shell, and everything within R steps is the ball, turning once round', space: cube(11, 'open'), rules: ['/c'], look: { film: { kind: 'ball', D: 3, R: 4, per: 40, hold: 2, geometry: 'EVEN24' } }, clock: { until: (4 + 1 + 2) * 40 - 1, speed: 40 } },
  // ---- Galaxies ----
  { id: 'galaxy.point', group: 'Galaxies', name: 'A galaxy as one body', about: 'A galaxy as ONE body - the whole of its mass in a middle - and where these rules put every galaxy that could be, against everything measured', space: cube(4), rules: 'all', look: { film: { kind: 'space', title: 'A GALAXY AS ONE BODY' } } },
  { id: 'galaxy.many', group: 'Galaxies', name: 'Every galaxy there could be', about: 'And as a disc of stars and gas, solved over the whole of it: every disc there could be under these rules, against everything measured', space: cube(4), rules: 'all', look: { film: { kind: 'space', title: 'EVERY GALAXY THERE COULD BE, SOLVED OVER ITS FIELD' } } },
  { id: 'galaxy.curves', group: 'Galaxies', name: 'Rotation curves', about: 'Twelve SPARC galaxies across the sample, each laid from its own gas, disc and bulge and run on these rules: the speed a circle needs on its field, what its tracers move at, and the same with the data\'s freedoms fitted, against what was measured', space: cube(4), rules: 'all', look: { film: { kind: 'curves' } } },
  { id: 'galaxy.simulation', group: 'Galaxies', name: 'Galaxies, run', about: 'Four SPARC galaxies, each laid from its own gas, disc and bulge, 4096 tracers going round at what the rules\' law gives where they are, beside the curve they trace against what was measured', space: cube(4), rules: 'all', look: { film: { kind: 'orbits' } }, clock: { until: 119, speed: 24 } },
  { id: 'galaxy.formed', group: 'Galaxies', name: 'Galaxies left to themselves', about: 'A bright disc and a dwarf, 16384 stars each, every star pulled by every other on the rules\' law and nothing else, launched smooth at Toomre\'s Q 1.2: whatever forms over 2.9 Gyr, and how much arm', space: cube(4), rules: [], look: { film: { kind: 'formed' } }, clock: { until: 119, speed: 24 } },
  { id: 'galaxy.medium', group: 'Galaxies', name: 'A galaxy in the medium', about: 'A disc of stars in the rules\' own units - c-bar and ticks, G 4.46e-4 a tick on the shell masses - each its own body: whatever forms, and how much arm', space: cube(4), rules: [], look: { film: { kind: 'medium' } }, clock: { until: 99, speed: 24 } },
  { id: 'galaxy.rar', group: 'Galaxies', name: 'The radial acceleration relation', about: 'Every SPARC galaxy run at every measured radius on these rules, against the data at SPARC\'s own freedoms and with them fitted', space: cube(4), rules: 'all', look: { film: { kind: 'rar' } } },
  ...videoTransport(),
  { id: 'video.to-source', group: 'Film', name: 'One source, the lattice growing round it', about: 'The S.v film\'s last frame, and the lattice growing round its source: the plane, then space, eight ways a point; the source lighting its ways as its plan has it', space: cube(4), rules: [], look: { film: { kind: 'to-source' } }, clock: { until: TO_SOURCE - 1, speed: 60 } },
  { id: 'video.to-solar', group: 'Film', name: 'From the Earth to the planets', about: 'The source is the Earth: the lattice fades, and the Sun and the inner planets come in round it, on the orbits the rules\' law gives (Kepler\'s)', space: cube(4), rules: [], look: { film: { kind: 'to-solar' } }, clock: { until: TO_SOLAR - 1, speed: 60 } },
  { id: 'video.end', group: 'Film', name: 'The end card', about: 'The OrbitMines logo, Physics Project, orbitmines.com/physics', space: cube(4), rules: [], look: { film: { kind: 'card' } }, clock: { until: 20 * 60 - 1, speed: 60 } },
  ...milkyways(),
]
/* the whole video: its scenes' own looks, in the old film's order, one after another */
{
  const parts = ['video.to-source', 'video.to-solar', 'video.to-milkyway', 'video.milkyway', 'video.to-andromeda', 'video.collision', 'video.end'].map(id => PICTURES.find(x => x.id === id)!)
  const VIDEO: FilmLook = { kind: 'video', parts: parts.map(p => p.look!.film!), frames: parts.map(p => p.clock!.until! + 1) }, total = parts.reduce((a, p) => a + p.clock!.until! + 1, 0)
  PICTURES.splice(PICTURES.findIndex(p => p.id === 'video.transport'), 0, { id: 'video', group: 'Film', name: 'The whole film', about: 'Scene after scene: one source and the lattice round it, the Earth among the planets, out to the Milky Way, its turning, out to Andromeda, their meeting, and the end card (the S.v strip that opens it is video.transport)', space: cube(4), rules: [], look: { film: VIDEO }, clock: { until: total - 1, speed: 60 } })
}

/*
 * video.transport (Video.transport): the S.v film as the video plays it - its strip across the whole width, a band 300 tall
 * in the middle of the frame, nothing written over the source, a lane held 76 frames (14 s over its eleven lanes) at 60 fps.
 */
function videoTransport(): Preset[] {
  const film = FILMS.find(f => f.id === 'film.transport')!, strip = film.look!.strip!, PER = Math.floor(14 * 60 / 11)
  return [{ ...film, id: 'video.transport', group: 'Film', name: 'A source stepping along a line', about: 'G/S.v, Transport, as the video plays it: a source carrying a quarter of a step a tick, on a line', look: { ...film.look, strip: { ...strip, width: 2560, height: 300, first: PER, last: PER, reads: strip.reads.map(r => ({ ...r, frames: PER })), says: false } }, clock: { ...film.clock, speed: 60 / PER } } as Preset]
}

/*
 * The Milky Way, Andromeda and their meeting: the old film's shots (Video.ray), each galaxy laid from what is measured of it
 * (session/Sky.ts) and moved by the rules' law. Lengths as the old films ran them: the Milky Way's 100 frames of 400 ticks
 * at its own clock (49.7 Myr; 58.4 as measured); Andromeda and the meeting were never recorded, so a turn's worth and 4 Gyr.
 */
function milkyways(): Preset[] {
  const shot = (id: string, name: string, about: string, look: Shot, seconds = look.seconds) => ({ id, group: 'Film', name, about, space: cube(4), rules: 'all', look: { film: { kind: 'sky' as const, ...look } }, clock: { until: Math.round(seconds * 60) - 1, speed: 60 } }) as Preset
  const mw = (film: string, myr: number) => ({ film, myr, span: 38, tilt: 0, turn: 0 })
  const zoomIn = { seconds: 6, from_zoom: .002, to_zoom: 60, from_sun: 1, to_sun: 0, from_at: 0, to_at: .1 }, turning = { seconds: 6, from_zoom: 60, to_zoom: 60, from_sun: 0, to_sun: 0, from_at: .1, to_at: 1 }
  const m31 = (film: string) => ({ film, myr: 250, span: 58, seconds: 6, from_zoom: 125, to_zoom: 125, from_sun: 0, to_sun: 0, from_at: 0, to_at: 1, tilt: 77, turn: 38 })
  const meet = (film: string, z0: number, z1: number, part: 0 | 1) => ({ film, myr: 4000, span: 220, tilt: 0, turn: 0, ...(part === 0 ? { seconds: 4, from_zoom: z0, to_zoom: z1, from_sun: 1, to_sun: 0, from_at: 0, to_at: .03 } : { seconds: 18, from_zoom: z1, to_zoom: z1, from_sun: 0, to_sun: 0, from_at: .03, to_at: 1 }) })
  return [
    shot('video.to-milkyway', 'From the Sun out to the Milky Way', 'From the inner planets the camera draws back to the Sun\'s star and out to the whole disc: a million suns laid as an exponential disc and bulge, each moved by what the baryons deliver', { ...mw('milkyway', 49.7), ...zoomIn, solar: true }),
    shot('video.milkyway', 'The Milky Way turning', 'The disc turning for 50 Myr, every star pulled by the baryons inside its radius (gravity.newton)', { ...mw('milkyway', 49.7), ...turning }),
    shot('video.to-milkyway.measured', 'From the Sun out to the Milky Way as measured', 'As measured today: the bar at 27°, the thin and thick discs round it, five arms, the young stars and dust along them', { ...mw('milkyway.measured', 58.4), ...zoomIn, solar: true }),
    shot('video.milkyway.measured', 'The Milky Way as measured, turning', 'As measured today, each star set circling at the pull of the baryons with the stir that is measured', { ...mw('milkyway.measured', 58.4), ...turning }),
    shot('video.andromeda', 'Andromeda turning', 'Seen as we see it: inclined 77°, its long axis at 38°', m31('andromeda')),
    shot('video.andromeda.measured', 'Andromeda as measured, turning', 'As measured (Geehan et al. 2006), with its rings of young stars and dust', m31('andromeda.measured')),
    shot('video.to-andromeda', 'From the Milky Way to Andromeda', 'From the Sun the camera draws back until both galaxies are in view, where the old film handed them over: 95 kpc apart, closing at 201 km/s', meet('collision', 60, 240, 0)),
    shot('video.collision', 'The Milky Way meets Andromeda', 'The two whole galaxies, each held only by its own stars, pulling each other by the rules\' law - with what each holds of the vacuum it meets (a0 = A c H0). Each disc lies at its measured angle to the orbit (van der Marel et al. 2012). Under that law they are bound: they pass some 35 kpc apart, swing out to 125 and meet again 2 Gyr later', meet('collision', 60, 240, 1)),
    shot('video.to-andromeda.measured', 'From the Milky Way to Andromeda as measured', 'Both as measured, the camera drawing back from the Sun', meet('collision.measured', 18, 110, 0)),
    shot('video.collision.measured', 'The Milky Way meets Andromeda, as measured', 'Both as measured: under the rules\' law they pass, swing back and fall together', meet('collision.measured', 18, 110, 1)),
  ]
}
