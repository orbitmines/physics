#!/bin/bash
# R6(q) flux on the field, q .5 and .3 (box 48 open, 240 ticks)
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
R=/tmp/claude-1000/s/682900924797/scratchpad/refraction; cd $R/scripts
for q in .5 .3; do [ -s $R/data/flux/flux_R6_$q.json ] || TREAD=R6 Q6=$q L=48 T=120,180,240 RMAX=22 node --max-old-space-size=1500 flux.ts > $R/data/flux/flux_R6_$q.json 2> $R/data/flux/flux_R6_$q.err; done
