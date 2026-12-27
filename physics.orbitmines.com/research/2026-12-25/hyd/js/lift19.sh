#!/bin/bash
# section 19: what lifts a nucleus past hand-back's own level. tag ADD JOIN electrons(EK:list)
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
run() { tag=$1; add=$2; join=$3; ek=$4; more=$5
  ADD="$add" HBR=own CUT=one LAND=darkc QN=1 QE=1 SEEDS=2 EK=$ek JOIN=$join MORE=$more node js/rsnap.mjs L19_$tag 13 S3 all 24 0 300 4 > s19/log_$tag.txt 2>&1; }
mkdir -p s19
# A: above level (one weak electron at 24 -> ~1370); probes at 60
for j in none made1; do
 run A_ctl_$j "" $j 3 "" &
 run A_p1_$j "60:1:1:1" $j 3 "" &
 run A_p3_$j "60:1:1:3" $j 3 "" &
 run A_l1_$j "60:0:0:1" $j 3 "" &
 wait
 run A_l3_$j "60:0:0:3" $j 3 "" &
 run A_p1e_$j "30:1:1:1" $j 3 "" &
 run A_pp_$j "60:1:1:1;100:1:1:1;140:1:1:1" $j 3 "" &
 run A_m1_$j "60:-1:0:1" $j 3 "" &
 wait
done
# B: below level (strong electrons at 24,60,100 -> floor); probes at 140 (and 180)
for j in none made1; do
 run B_ctl_$j "" $j 1 "60,100" &
 run B_p1_$j "140:1:1:1" $j 1 "60,100" &
 run B_l1_$j "140:0:0:1" $j 1 "60,100" &
 run B_pp_$j "140:1:1:1;180:1:1:1" $j 1 "60,100" &
 wait
done
echo DONE > s19/done
