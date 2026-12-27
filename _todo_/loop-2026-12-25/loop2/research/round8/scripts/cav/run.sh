#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /tmp/claude-1000/s/682900924797/scratchpad/r8/cav
for N in 8 12 16 24; do for e in qo qa; do o=cav_${e}_N$N.json; [ -s $o ] && continue
  W0=/tmp/claude-1000/s/682900924797/scratchpad/res-$e/physics.orbitmines.com N=$N NT=12 T=512 OUT=$o node --max-old-space-size=600 cav.ts 2> $o.err
done; done; echo done
