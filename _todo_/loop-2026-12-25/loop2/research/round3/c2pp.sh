#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/r1
for LD in merge bounce darkc; do LAND=$LD TH=XOR node --max-old-space-size=1500 perpass3.ts field pol 16 0 0.3 1 40 30 > c2/pp_${LD}_field_1.json
  for s in 1 2 3 4; do LAND=$LD TH=XOR node --max-old-space-size=1500 perpass3.ts rays pol 16 0 0.3 $s 40 30 > c2/pp_${LD}_rays_$s.json; done; done; echo done
