// One of the repository's pictures as part of a session: which, and with what given it. Run by interface/visual.worker.ts.
export type Params = { DEG?: number, A?: number, TICKS?: number, frames?: number, mass?: number, vacuum?: boolean, facing?: boolean, enhance?: number, own?: number, crowd?: boolean }
/** What the page says to the picture's worker, and what it is told. */
export type In =
  | { open: { id: string, /** None: this one only runs it, and another draws it. */ canvas?: OffscreenCanvas, params: Params, fetch: string, ticket: string } }
  | { frames: ArrayBuffer, from: number } | { cached: number } | { play: boolean } | { again: true } | { speed: number } | { picture: 'png' | 'thumb' }
export type Out = { about: { what: string, frames: number, width: number, height: number, stamp: string, key: string, /** Numbers in a frame of its run. */ stride: number, live: boolean, runs: boolean, setup?: Record<string, number | string>, bodies?: { x: number, y: number, mx: number, ways: number, moves: boolean, orbit: boolean }[] } } | { at: number, made: number, seconds: number } | { made: ArrayBuffer, from: number } | { done: true } | { failed: string } | { says: string } | { picture: Blob, thumb?: boolean } | { refill: true }
/** What is assigned at `@id/visual`. */
export type Shown = { id: string, params: Params }
/** What can be given a run of the Medium, and what each is: changed, it is another run, kept by itself. */
export const PARAMS: { key: keyof Params, name: string, about: string, kind: 'number' | 'switch', min?: number, max?: number }[] = [
  { key: 'mass', name: 'Mass, times', about: 'Every body\'s mass, times this', kind: 'number', min: 0.01, max: 100 },
  { key: 'DEG', name: 'Ways out of a point', about: 'The lattice\'s ways, which a0 rides on', kind: 'number', min: 2, max: 64 },
  { key: 'A', name: 'Headings', about: 'How many headings the plane is read on', kind: 'number', min: 8, max: 512 },
  { key: 'TICKS', name: 'Ticks a frame', about: 'How many ticks one frame of the film spans', kind: 'number', min: 1, max: 1024 },
  { key: 'frames', name: 'Frames', about: 'How long the film is', kind: 'number', min: 1, max: 4000 },
  { key: 'vacuum', name: 'Settled vacuum underneath', about: 'The settled vacuum under what the bodies add (Medium.vacuum)', kind: 'switch' },
  { key: 'facing', name: 'Facing off the closure', about: 'Medium.facing', kind: 'switch' },
  { key: 'crowd', name: 'Crowding', about: 'What already stands at a place takes from what arrives there (Medium.crowd)', kind: 'switch' },
]
