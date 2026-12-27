#!/bin/bash
cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/l1
while [ $(date +%H) -lt 18 ]; do timeout 60 tail -f /dev/null; done
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH BOX=48,40,40 T=300
ED=/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed/ M2=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/
{ for tr in R5 R1; do for b in 4 8; do for s in 1 2 3 4 5; do echo "$tr $b $s"; done; done; done
  for tr in R5 R1; do for b in 3 6; do for s in 1 2 3 4 5; do echo "$tr $b $s"; done; done; done
  for b in 3 4 6 8; do for s in 1 2 3 4 5; do echo "R0 $b $s"; done; done; } | \
  xargs -P 3 -L 1 sh -c 'if [ $0 = R0 ]; then A='$M2'; S=150; else A='$ED'; S=300; fi; TREAD=$0 APP=$A SETTLE=$S RING=$1 SEED=$2 node l1.mjs > r_$0_$1_$2.json 2> r_$0_$1_$2.log'
echo done > run.done
