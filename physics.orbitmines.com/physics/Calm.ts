// An end where the empty vacuum goes on past the box. Nothing is added to the rules: the same space with its ends joined and
// nothing in it is run beside the box, rule for rule, and the shell along each such end is drawn to what that empty run holds: wholly at the very end, less further in. So a
// ray that leaves the box meets the vacuum as it is, and what comes in is the vacuum's own state, not an image of the box
// (joined ends) and not nothing (open ends).
import type { Setup } from './World.ts'

/** The same space, ends joined, nothing in it. */
export const empty = (setup: Setup): Setup => ({ ...setup, sources: [], events: [],
  space: { ...setup.space, ends: setup.space.ends.map(e => e === 'vacuum' ? 'closed' : e) as Setup['space']['ends'] } })

/** Lists kept per point (`each` numbers a point; where it starts here and there), drawn toward the empty run as `calm` says. Whole
 *  numbers (rays) are taken over outright by that chance, from a draw of the point and the pass; reals are mixed by it. */
export function hold(to: Int32Array | Float32Array, from: Int32Array | Float32Array, lists: [number, number, number][], calm: Float32Array, pass = 0) {
  const whole = to instanceof Int32Array
  for (let n = 0; n < calm.length; n++) {
    const c = calm[n]; if (!c) continue
    if (whole && c < 1) { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(pass + 1, 0xc2b2ae35); h ^= h >>> 16; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 15; if ((h >>> 0) / 4294967296 >= c) continue }
    for (const [at, there, each] of lists) { const i = n * each; if (whole || c >= 1) for (let k = 0; k < each; k++) to[at + i + k] = from[there + i + k]; else for (let k = 0; k < each; k++) to[at + i + k] += c * (from[there + i + k] - to[at + i + k]) }
  }
}
