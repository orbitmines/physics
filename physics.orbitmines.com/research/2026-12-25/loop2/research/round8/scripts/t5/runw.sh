#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /tmp/claude-1000/s/682900924797/scratchpad/r8/t5
i=0
for sd in 1 2 3; do for ex in ghost dark; do for kw in "10 .5 1" "10 .5 2" "10 .5 4" "10 .5 9" "5 .5 1" "5 .5 2" "5 .5 4" "5 1 1" "5 1 2" "5 1 4"; do set -- $kw
  o=w_${ex}_k$1_st$2_w$3_s$sd.json; [ -s $o ] && continue
  WF=$3 EXPOSE=$ex NX=61 NY=33 CX=11 AX=-10 CUTX=4.75 T=160 T0=60 DRIVE=$1 STEP=$2 SEED0=$sd OUT=$o node --max-old-space-size=1300 t5.mjs > /dev/null 2> $o.err &
  i=$((i+1)); [ $((i%3)) -eq 0 ] && wait
done; done; done; wait; echo done
