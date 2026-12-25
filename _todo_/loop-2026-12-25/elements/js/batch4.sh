#!/bin/bash
# the poles: every S3 point lit (Z = 120), no electron, per-vertex record; charge 1 and 0; one and two sheets; merge and bounce
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
export RULESOFF=/t PERV=1 TE=0 FRAC=4
for kind in S3 S3x2; do for land in merge bounce; do for qn in 1 0; do
  LAND=$land QN=$qn node atom.mjs b4_${kind}_${land}_q$qn 120 $kind 40 13 > ../derived/log_b4_${kind}_${land}_q$qn.txt 2>&1 &
done; done; done
wait; echo ALLDONE
