#!/bin/bash
cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
export APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-TR/ CUT=off SEEDS=8 SEED0=201 SHELLR=3.6 NUCW=closed
{ for tr in R0 R1; do for k in L0 L1 L2 L3 L4 L5; do echo "$tr $k /tmp/claude-1000/s/682900924797/scratchpad/hyd/modes38.json"; done
  for k in E0 O0 E1 O1 E2 O2 E3 O3; do echo "$tr $k /tmp/claude-1000/s/682900924797/scratchpad/hyd/par/rand.json"; done; done; } | \
  xargs -P 3 -L 1 sh -c 'TREAD=$0 MODE=$1 MODEFILE=$2 node js/rsnap2.mjs TRD_$0_$1 24 S3 all 0 0 120 4 > trades/TRD_$0_$1.log 2>&1'
echo done > trades/run.done
