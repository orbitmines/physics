// One colour per reference theory, the same in every graph, diagram and world painter: a curve is told from another by its colour,
// never by a dash. The verdict colours (holds green, in part amber, fails red, unchecked blue, not known grey) are kept for the
// theories' own standing and never used here. Picked to stay apart on the dark ground and by lightness under red-green blindness:
// Newton a light violet, GR a bright cyan, SR a pink, and physics' own curve (a textbook law, an observed relation) near-white.
export const REF = { physics: '#e6e8ef', newton: '#d2a8ff', gr: '#4fe0ee', sr: '#ff8ccf' } as const
export type Ref = keyof typeof REF
export const REF_NAME: Record<Ref, string> = { physics: 'physics', newton: 'Newton', gr: 'GR', sr: 'special relativity' }
/** Which reference a curve's name says it is (an explicit `ref` wins): Newton and classical physics, GR, special relativity, else physics. */
export function refOf(name: string): Ref {
  if (/\bGR\b|GR's|Schwarzschild/.test(name)) return 'gr'
  if (/relativity|Lorentz|√\(\(1|γmv|1\/γ|SR\b/.test(name)) return 'sr'
  if (/Newton|Kepler|Galileo|classical|Rayleigh|no slowed clock/.test(name)) return 'newton'
  return 'physics'
}
/** The one dash pattern there is, and its one meaning: drawn from research, or schematic - not measured or computed. */
export const SCHEMATIC = '1.5 3'
