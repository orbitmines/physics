#!/bin/bash
cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/pk
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH APP=/tmp/claude-1000/s/682900924797/scratchpad/refraction/ed/ T=12
{ echo "k R1 9"; for tr in R0 R1; do for s0 in 1 5; do echo "s $tr $s0"; echo "n $tr $s0"; done; done; } | \
  xargs -P 2 -L 1 sh -c 'case $0 in k) TREAD=$1 S0=$2 SEEDS=8 KAPPAS=0,1,2,3,5,8 L=32 SETTLE=150 node pk.mjs > k_$1_$2.json 2> k_$1_$2.log;;
    s) TREAD=$1 S0=$2 SEEDS=4 SRC=1 PCS=4,6,10,16 L=56 ENDS=open SETTLE=250 node pk.mjs > s_$1_$2.json 2> s_$1_$2.log;;
    n) TREAD=$1 S0=$2 SEEDS=4 PCS=4,6,10,16 L=56 ENDS=open SETTLE=250 node pk.mjs > n_$1_$2.json 2> n_$1_$2.log;; esac'
echo done > run2.done
