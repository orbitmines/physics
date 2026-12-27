#!/bin/bash
cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/pk
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH APP=/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed/ T=12 SEEDS=8
{ for tr in R0 R1; do for s0 in 1 9; do echo "k $tr $s0"; done; done
  for tr in R0 R1; do for s0 in 1 5; do echo "s $tr $s0"; done; done; } | \
  xargs -P 3 -L 1 sh -c 'if [ $0 = k ]; then TREAD=$1 S0=$2 KAPPAS=0,1,2,3,5,8 L=32 SETTLE=150 node pk.mjs > k_$1_$2.json 2> k_$1_$2.log; else TREAD=$1 S0=$2 SEEDS=4 SRC=1 PCS=4,6,10,16,21 L=44 SETTLE=250 node pk.mjs > s_$1_$2.json 2> s_$1_$2.log; fi'
echo done > run.done
