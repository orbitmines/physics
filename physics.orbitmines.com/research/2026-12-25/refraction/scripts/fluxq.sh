#!/bin/bash
# the flux runs, one at a time, after the one running (pid $1)
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
R=/tmp/claude-1000/s/682900924797/scratchpad/refraction; cd $R/scripts
while kill -0 $1 2>/dev/null; do sleep 30; done; shift
for t in "$@"; do [ -s $R/data/flux/flux_$t.json ] || TREAD=$t L=48 T=120,180,240 RMAX=22 node --max-old-space-size=1500 flux.ts > $R/data/flux/flux_$t.json 2> $R/data/flux/flux_$t.err; done
