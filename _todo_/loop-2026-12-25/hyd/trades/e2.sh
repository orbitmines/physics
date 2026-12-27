#!/bin/bash
cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH L=32 T=200 WIN=10
TR=/tmp/claude-1000/s/682900924797/scratchpad/hyd-TR/; M2=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/
for job in "TR intact 10" "TR intact 7" "M2 intact 7" "TR broken 7" "M2 broken 7"; do set -- $job; A=$TR; [ $1 = M2 ] && A=$M2
  APP=$A node --max-old-space-size=2000 js/e2f.mjs $2 $3 0 > trades/E2_$1_$2_$3.json 2> trades/E2_$1_$2_$3.log; done
echo done > trades/e2.done
