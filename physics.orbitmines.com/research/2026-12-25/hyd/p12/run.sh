#!/bin/bash
cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
while [ ! -f pk/run2.done ]; do timeout 60 tail -f /dev/null; done
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
export APP=/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed/ CUT=off SEEDS=8 SEED0=401 SHELLR=3.6 NUCW=closed CWLOG=1
M=/tmp/claude-1000/s/682900924797/scratchpad/hyd/modes38.json; RF=/tmp/claude-1000/s/682900924797/scratchpad/hyd/par/rand.json
{ for tr in R0; do for k in L0 L1 L2 L3 L4 L5; do echo "P1 $tr $k $M"; done; for k in E0 O0; do echo "P1 $tr $k $RF"; done
  for k in L1 L2 L3 L4; do echo "P2 $tr $k $M"; done; done; } | \
  xargs -P 2 -L 1 sh -c 'if [ $0 = P2 ]; then export MORE=60,75,90,105,120,135,150,165 MOREPOL=-1 EK=4; fi; TREAD=$1 MODE=$2 MODEFILE=$3 node js/rsnap2.mjs $0_$1_$2 24 S3 all 0 0 180 4 > p12/$0_$1_$2.log 2>&1'
echo done > p12/run.done
