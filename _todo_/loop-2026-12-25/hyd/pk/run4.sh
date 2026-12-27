#!/bin/bash
cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/pk
while [ ! -f run2.done ]; do timeout 60 tail -f /dev/null; done
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-TR/ TLOG=1 T=12
{ for tr in R1 R0; do for tp in 1 4; do echo "$tr $tp"; done; done; } | \
  xargs -P 2 -L 1 sh -c 'TREAD=$0 TPP=$1 S0=1 SEEDS=12 KAPPAS=0,2,5,8 L=32 SETTLE=150 node pk3.mjs > id_$0_$1.json 2> id_$0_$1.log'
export APP=/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed/; unset TLOG
{ for tr in R1 R0; do for tp in 1 4; do echo "$tr $tp"; done; done; } | xargs -P 2 -L 1 sh -c 'TREAD=$0 TPP=$1 S0=1 SEEDS=12 KAPPAS=0,2,5,8 L=32 SETTLE=150 node pk2.mjs > q_$0_$1.json 2> q_$0_$1.log'
echo done > run4.done
