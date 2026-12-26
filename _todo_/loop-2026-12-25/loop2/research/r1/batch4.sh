#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /tmp/claude-1000/s/682900924797/scratchpad/r1
jobs=()
for LD in bounce dark; do for m in 1 2 4; do jobs+=("$LD field pol 64 $m 0.5 1 40 120"); for s in 1 2 3 4; do jobs+=("$LD rays pol 64 $m 0.5 $s 40 120"); done; done; done
i=0
for j in "${jobs[@]}"; do LD=${j%% *}; args=${j#* }
  f=out3/${LD}_$(echo $args | tr ' ' _).json; [ -s $f ] && continue
  LAND=$LD TH=XOR node --max-old-space-size=1500 disp.ts $args > $f &
  i=$((i+1)); if [ $((i%3)) -eq 0 ]; then wait; fi
done; wait; echo done
