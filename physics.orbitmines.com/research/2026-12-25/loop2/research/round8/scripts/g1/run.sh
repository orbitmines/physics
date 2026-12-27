#!/bin/bash
cd /tmp/claude-1000/s/682900924797/scratchpad/r8/g1
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
export APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ QN=1 PQ=-1 WORM=3 CUT=off SHELLR=2.7 RULESOFF=/t
for part in "125 36" "161 36"; do set -- $part
for ab in 00 01 10 11; do a=${ab%?}; b=${ab#?}; sa=$((a*2)); sb=$((b*2+1))
  (SEEDS=$2 SEED0=$1 PROBES="24:0:$sa;24:1:$sb" node js/bell.mjs G1s$1_$ab 21 S3 all 0 0 40 4 > G1s$1_$ab.log 2>&1) &
done; wait; done
wait; echo done
