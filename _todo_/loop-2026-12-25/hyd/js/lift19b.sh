#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
run() { tag=$1; add=$2; join=$3; ek=$4; more=$5
  ADDN="$add" HBR=own CUT=one LAND=darkc QN=1 QE=1 SEEDS=2 EK=$ek JOIN=$join MORE=$more node js/rsnap.mjs L19_$tag 13 S3 all 24 0 300 4 > s19/log_$tag.txt 2>&1; }
for j in none made1; do
 run A_nlat_$j "60:1:1:lat" $j 3 "" &
 run A_nclo_$j "60:1:1:clo" $j 3 "" &
 run B_nlat_$j "140:1:1:lat" $j 1 "60,100" &
 run B_nclo_$j "140:1:1:clo" $j 1 "60,100" &
 wait
done
echo DONE > s19/doneb
