#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/r1
while pgrep -f c2batch.sh > /dev/null; do sleep 20; done
jobs=()
for ch in shear polt; do TH=$([ $ch = polt ] && echo XOR || echo G); for L in 16 32 64 128; do TK=$([ $L -ge 64 ] && echo 200 || echo 120)
  jobs+=("$TH $ch field $L $TK 1"); for s in 1 2 3 4 5 6 7 8; do jobs+=("$TH $ch rays $L $TK $s"); done; done; done
i=0
for j in "${jobs[@]}"; do set -- $j; f=c6/${2}_${3}_${4}_$6.json; [ -s $f ] && continue
  TH=$1 node --max-old-space-size=1500 disp2.ts $3 $2 $4 1 0.5 $6 40 $5 > $f &
  i=$((i+1)); if [ $((i%3)) -eq 0 ]; then wait; fi
done; wait; echo done
