import sys
p=sys.argv[1]; s=open(p).read(); blk=open('/tmp/claude-1000/s/682900924797/scratchpad/hyd/xs_block.txt').read()
old="const noisy = ts.some(t => t.does === 'move' && t.steered) && s.D === 3 && !s.extra"
assert old in s
s=s.replace(old,"const noisy = ts.some(t => t.does === 'move' && t.steered) && s.D === 3, XS = noisy && s.extra")
a="    if (noisy) {\n      const W3 = s.W,"; assert a in s; s=s.replace(a,"    if (noisy && !s.extra) {\n      const W3 = s.W,",1)
anchor="    // What a ray steps over is read off"; assert anchor in s; s=s.replace(anchor,blk+anchor,1)
o="const noise = (sign: (f: string, of: string) => string) => `n := quotient(r, W)\\nd := r - n * W\n"; assert o in s
s=s.replace(o,"const noise = (sign: (f: string, of: string) => string) => `n := quotient(r, W)\\nd := r - n * W\\ndr := ${XS ? 'steer_of[r]' : 'd'}\n",1)
for a,b in [("steer_basis[d * 6","steer_basis[dr * 6"),("steer_slot[((d * 2) * ${STEER} + k)","steer_slot[((dr * 2) * ${STEER} + k)"),("steer_slot[((d * 2 + 1) * ${STEER} + k)","steer_slot[((dr * 2 + 1) * ${STEER} + k)"),("steer_from[(d * ${FROM} + k2) * 2]","steer_from[(${XS ? 'steer_of[q]' : 'd'} * ${FROM} + k2) * 2]"),("steer_from[(d * ${FROM} + k2) * 2 + 1]","steer_from[(${XS ? 'steer_of[q]' : 'd'} * ${FROM} + k2) * 2 + 1]"),("steer_into[e * W + d]","steer_into[${XS ? 'steer_of[y]' : 'e'} * W + d]"),("import { selected, structural, type Edit } from './Space.ts'","import { selected, structural, space, type Edit } from './Space.ts'")]:
  assert a in s,a; s=s.replace(a,b)
open(p,'w').write(s)
