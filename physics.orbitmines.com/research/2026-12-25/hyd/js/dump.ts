import { design, STATES } from '/tmp/claude-1000/s/682900924797/scratchpad/hyd-wt/physics.orbitmines.com/gen/orbitals.ts'
import { writeFileSync } from 'node:fs'
writeFileSync('/tmp/claude-1000/s/682900924797/scratchpad/hyd/sendings.json', JSON.stringify(STATES.map(([n, l, m]) => design(n, l, m))))
