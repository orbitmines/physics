// Which view each law takes beside its world (research/visualizations.md; the views are drawn by interface/Views.tsx), and for a law
// with no world of its own the nearest world there is, put on the stage with it. Only where a graph or a diagram helps that law:
// a law not here keeps what session/Laws.ts gives it (its measured graph, or nothing but the world).
export type View = { /** the view's kind, a key of interface/Views.tsx's DRAW */ type: string, /** a preset to stage where the law has no world */ world?: string, /** its world drawn as the law's effect (interface/LawLooks.ts) rather than as rays */ look?: 'pull' | 'doppler' }

const v = (type: string, world?: string, look?: View['look']): View => ({ type, ...(world ? { world } : {}), ...(look ? { look } : {}) })
export const VIEWS: Record<string, View> = {
  // gravity
  'gravity.inverse-square': { type: '', look: 'pull' },
  'gravity.redshift': v('metric'), 'relativity.gravitational-dilation': v('metric'), 'gravity.shapiro': v('shapiro'),
  'gravity.horizon': v('potential', 'gravity.shadow'), 'gravity.perihelion': v('potential'), 'gravity.kepler': v('kepler', 'solar.inner'),
  'gravity.shell-theorem': v('shells', 'lattice.ball.3d'), 'gravity.birkhoff': v('shells', 'lattice.ball.3d'), 'gravity.tides': v('tides', 'gravity.rain'),
  'gravity.lensing': v('lens', 'gravity.shadow'), 'gravity.rar': v('rar', 'galaxy.rar'), 'gravity.solar-a0': v('rar', 'solar.inner'), 'gravity.a0-cosmic': v('a0-cosmic', 'galaxy.rar'),
  'gravity.cosmology': v('expansion'), 'gravity.hubble': v('expansion', 'space.expansion'), 'gravity.wave-emission': v('wave-decay', 'gravity.pull'),
  'gravity.wep': v('wep'), 'gravity.strong-equivalence': v('strong-equivalence', 'gr.fall'), 'gravity.frame-dragging': v('gp-b', 'gravity.pull'), 'gravity.geodetic': v('gp-b', 'gravity.pull'),
  // electromagnetism
  'em.coulomb': v('coulomb', 'charge.two'), 'em.unscreened': v('coulomb', 'charge.two'), 'em.signs': v('signs'), 'em.hierarchy': v('hierarchy', 'charge.two'),
  'em.light': v('dispersion', 'vacuum'), 'em.nondispersion': v('speed', 'rule.movement'), 'em.refraction': v('snell', 'vacuum'), 'em.reflection': v('snell', 'vacuum'),
  'em.diffraction': v('fringes', 'vacuum'), 'em.energy-frequency': v('photoelectric', 'vacuum'),
  // quantum
  'quantum.rydberg': v('ladder'), 'quantum.lines': v('lines', 'hydrogen.electron'), 'atoms.spectral-lines': v('lines', 'hydrogen.electron'), 'quantum.discrete-spectrum': v('franck-hertz', 'hydrogen.electron'),
  'quantum.interference': v('fringes', 'vacuum'), 'quantum.de-broglie': v('fringes', 'vacuum'), 'quantum.dispersion': v('dispersion', 'vacuum'), 'quantum.uncertainty': v('uncertainty', 'vacuum'),
  'quantum.bell': v('bell', 'space.wormhole'), 'quantum.tunnelling': v('tunnel', 'vacuum'), 'quantum.blackbody': v('planck', 'vacuum'), 'quantum.zero-point': v('planck', 'vacuum'), 'gravity.cmb': v('planck', 'vacuum'),
  'quantum.casimir': v('casimir', 'vacuum'), 'quantum.photoelectric': v('photoelectric', 'hydrogen.electron'), 'quantum.compton': v('compton', 'vacuum'), 'quantum.hom': v('hom', 'vacuum'),
  'quantum.fermi-dirac': v('occupancy', 'vacuum'), 'quantum.bose-condensation': v('occupancy', 'vacuum'), 'quantum.zeno': v('zeno', 'vacuum'),
  'quantum.exclusion': v('madelung', 'hydrogen3d.n3l2m0'), 'quantum.lamb-shift': v('fine', 'hydrogen.n2l0m0'),
  // atoms, chemistry
  'atoms.degeneracy': v('degeneracy', 'hydrogen3d.n3l1m0'), 'atoms.madelung': v('madelung', 'hydrogen3d.n3l2m0'), 'atoms.exceptions': v('madelung', 'hydrogen3d.n3l2m0'),
  'atoms.ionization': v('ionization', 'hydrogen.electron'), 'atoms.bohr-radius': v('bohr', 'hydrogen.n1l0m0'), 'atoms.zeeman': v('splitting', 'hydrogen.n2l1m1'), 'atoms.stark': v('splitting', 'hydrogen.n2l1m0'),
  'atoms.fine-structure': v('fine', 'hydrogen.n2l1m0'), 'atoms.hyperfine': v('fine', 'hydrogen.n1l0m0'), 'atoms.lifetimes': v('decay', 'hydrogen.n2l1m0'), 'atoms.selection-rules': v('grotrian', 'hydrogen.electron'), 'atoms.moseley': v('moseley', 'hydrogen.electron'),
  'chemistry.h2': v('bond', 'charge.two'), 'chemistry.van-der-waals': v('bond', 'xor.alike'), 'chemistry.arrhenius': v('arrhenius', 'vacuum'),
  // matter, thermodynamics
  'matter.sound': v('dispersion', 'vacuum'), 'matter.brownian': v('msd', 'vacuum'), 'matter.diffusion': v('msd', 'vacuum'), 'matter.heat-capacity': v('heat-capacity', 'vacuum'),
  'thermo.maxwell-boltzmann': v('maxwell', 'vacuum'), 'thermo.equipartition': v('maxwell', 'vacuum'),
  // nuclear, particles
  'nuclear.binding': v('binding', 'hydrogen.electron'), 'nuclear.fission': v('binding', 'hydrogen.electron'), 'nuclear.fusion': v('binding', 'hydrogen.electron'), 'nuclear.valley': v('valley', 'hydrogen.electron'),
  'nuclear.magic-numbers': v('magic', 'hydrogen.electron'), 'nuclear.range': v('nuclear-range', 'hydrogen.electron'), 'nuclear.decay-law': v('decay', 'hydrogen.electron'), 'nuclear.geiger-nuttall': v('geiger-nuttall', 'hydrogen.electron'), 'nuclear.deuteron': v('bond', 'charge.two'),
  'particles.neutron-lifetime': v('decay', 'vacuum'), 'particles.neutrino-oscillation': v('oscillation', 'vacuum'), 'particles.confinement': v('running', 'vacuum'), 'particles.weak': v('resonance', 'vacuum'),
  'particles.alpha': v('alpha', 'charge.two'), 'particles.mass-ratio': v('mass-ratio', 'hydrogen.electron'), 'particles.antimatter-gravity': v('antimatter-gravity', 'xor.opposite'),
  // relativity
  'relativity.doppler': v('doppler', undefined, 'doppler'), 'relativity.dilation': v('dilation'), 'relativity.mass-energy': v('quarter'), 'relativity.aberration': v('aberration', 'rule.movement'),
  'relativity.momentum': v('momentum', 'rule.transport'), 'relativity.velocity-addition': v('velocity-addition', 'rule.transport'), 'relativity.source-independence': v('source-independence', 'rule.movement'),
}
