#!/bin/bash
# permutations: space x landing x electron charge x Z, 60 ticks, 13^3
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
jobs=()
for kind in S3 S3x2 plain; do for land in merge bounce; do for qe in 1 0; do for Z in 1 3 10 18; do
  jobs+=("$kind $land $qe $Z")
done; done; done; done
printf '%s\n' "${jobs[@]}" | xargs -P 8 -L 1 bash -c 'LAND=$1 QE=$2 RULESOFF=/t node atom.mjs b1_$0_$1_q$2_Z$3 $3 $0 60 13 > ../derived/log_b1_$0_$1_q$2_Z$3.txt 2>&1'
echo ALLDONE
