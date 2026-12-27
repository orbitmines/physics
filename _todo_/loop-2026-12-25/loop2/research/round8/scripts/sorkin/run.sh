#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
R=/tmp/claude-1000/s/682900924797/scratchpad
cd $R/r8/sorkin
for b in 1 5 9; do
  for sd in $b $((b+1)) $((b+2)) $((b+3)); do for e in qo qa; do o=sk_${e}_s$sd.json
    W0=$R/res-$e/physics.orbitmines.com Z=12 SD=3 SW=2 XF=26 T=260 T0=60 SEED=$sd OUT=$o node --max-old-space-size=600 sorkin.ts 2> $o.err &
  done; done; wait
done; echo done
