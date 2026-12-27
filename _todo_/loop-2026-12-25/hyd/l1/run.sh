#!/bin/bash
cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/l1
while [ $(date +%H) -lt 18 ]; do timeout 60 tail -f /dev/null; done
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ BOX=48,40,40 SETTLE=150 T=300
for s in 1 2 3 4 5; do for b in 3 4 6 8; do echo "$b $s"; done; done | xargs -P 3 -L 1 sh -c 'RING=$0 SEED=$1 node l1.mjs > r_$0_$1.json 2> r_$0_$1.log'
echo done > run.done
