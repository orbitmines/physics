#!/bin/bash
# the poles: every S3 point lit (Z = 120), no electron, per-vertex record; charge 1 and 0; one and two sheets; merge and bounce
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
export RULESOFF=/t PERV=1 TE=0
for kind in S3 S3x2; do for land in merge bounce; do for qn in 1 0; do
  LAND=$land QN=$qn node atom.mjs b3_${kind}_${land}_q$qn 120 $kind 40 13 > ../derived/log_b3_${kind}_${land}_q$qn.txt 2>&1 &
done; done; done
# spin probe: the electron's charge -1 against +1 (Z = 10, S3, bounce), and with no nucleus
LAND=bounce QE=-1 node atom.mjs b3_spin_qm1_Z10 10 S3 40 13 > ../derived/log_b3_spin_qm1.txt 2>&1 &
LAND=bounce QE=1 NONUC=1 node atom.mjs b3_spin_q1_nonuc 10 S3 40 13 > ../derived/log_b3_spin_q1n.txt 2>&1 &
LAND=bounce QE=-1 NONUC=1 node atom.mjs b3_spin_qm1_nonuc 10 S3 40 13 > ../derived/log_b3_spin_qm1n.txt 2>&1 &
wait; echo ALLDONE
