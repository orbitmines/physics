#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/r1
jobs=()
for LD in darkc bounce merge; do for L in 32 64 128 256; do TK=$([ $L -ge 128 ] && echo 300 || echo 160)
  jobs+=("$LD field $L $TK 1"); for s in 1 2 3 4; do jobs+=("$LD rays $L $TK $s"); done; done; done
i=0
for j in "${jobs[@]}"; do set -- $j; f=c2/${1}_${2}_${3}_$5.json; [ -s $f ] && continue
  LAND=$1 TH=XOR node --max-old-space-size=1500 disp.ts $2 pol $3 1 0.5 $5 40 $4 > $f &
  i=$((i+1)); if [ $((i%3)) -eq 0 ]; then wait; fi
done; wait; echo done
