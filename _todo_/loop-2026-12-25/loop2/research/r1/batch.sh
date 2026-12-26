#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /tmp/claude-1000/s/682900924797/scratchpad/r1
jobs=()
for L in 64; do for m in 1 2 4 8; do for s in 1 2 3 4 5 6 7 8; do jobs+=("rays head $L $m 0.2 $s 60 200"); done; done; done
for L in 64; do for m in 1 2 4 8; do for s in 1 2 3 4; do jobs+=("rays lit $L $m 0.2 $s 60 120"); done; done; done
for m in 1 2 4 8; do jobs+=("field head 64 $m 0.2 1 60 200"); jobs+=("field lit 64 $m 0.2 1 60 120"); done
i=0
for j in "${jobs[@]}"; do
  f=out/$(echo $j | tr ' ' _).json
  [ -s $f ] && continue
  node --max-old-space-size=1500 disp.ts $j > $f &
  i=$((i+1)); if [ $((i%3)) -eq 0 ]; then wait; fi
done; wait; echo done
