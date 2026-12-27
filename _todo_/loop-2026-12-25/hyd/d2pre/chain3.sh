#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
S=/tmp/claude-1000/s/682900924797/scratchpad; cd $S/hyd/d2pre
while [ ! -f chain2.done ]; do timeout 30 tail -f /dev/null; done
CV=wasstep W0=$S/res-cv L=36 R=12 B=.01 T=160 DT=10 node --max-old-space-size=1200 $S/r8/grav/settle.ts > newton_wasstep_R12.json 2> newton_wasstep_R12.err
echo done > chain3.done
