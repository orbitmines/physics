#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/r4
jobs=()
for N in 1 7 19 81; do jobs+=("kick $N 24 .004 1200"); done
for L in 24 40; do for N in 1 7 19 81; do for B in .1 .3; do jobs+=("coast $N $L $B 300"); done; done; done
i=0
for j in "${jobs[@]}"; do set -- $j
  F64=1 SPEED=1048576 READ=A MODE=$1 N=$2 L=$3 BETA=$4 V=$4 T=$5 node --max-old-space-size=1500 aggf.ts >> n1.jsonl 2>> n1.err &
  i=$((i+1)); if [ $((i%4)) -eq 0 ]; then wait; fi
done; wait; echo done
