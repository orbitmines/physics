#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
R=/tmp/claude-1000/s/682900924797/scratchpad; cd $R/r8/sorkin
for e in qo qa; do for S in A B C AB BC AC ABC; do o=f_${e}_$S.json; [ -s $o ] && continue
  W0=$R/res-$e/physics.orbitmines.com SET=$S OUT=$o node --max-old-space-size=900 fsorkin.ts 2> $o.err &
done; wait; done; echo done
