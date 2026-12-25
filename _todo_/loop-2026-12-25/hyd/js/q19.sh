#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
run() { tag=$1; q=$2; cut=$3
  HBQ="$q" HBR=own CUT=$cut LAND=darkc QN=1 QE=1 SEEDS=2 EK=3 JOIN=none MORE=60,100,140,180 node js/rsnap.mjs Q19_$tag 13 S3 all 24 0 220 4 > s19/logq_$tag.txt 2>&1; }
for c in one off; do
 run q0_$c "" $c &
 run qs_$c "1,-1" $c &
 run qa_$c "-1,1" $c &
 run qn_$c "1,0" $c &
 run qm_$c "0,-1" $c &
 wait
done
echo DONE > s19/doneq
