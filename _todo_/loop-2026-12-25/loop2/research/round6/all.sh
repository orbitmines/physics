#!/bin/bash
cd /tmp/claude-1000/s/682900924797/scratchpad/r7
combos=("now,now,step")
for L in was both; do for C in none was now both own; do for T in step own; do combos+=("$L,$C,$T"); done; done; done
i=0; for c in "${combos[@]}"; do ./one.sh $c >> d2.txt 2>> d2.err & i=$((i+1)); if [ $((i%5)) -eq 0 ]; then wait; fi; done; wait; echo done >> d2.err
