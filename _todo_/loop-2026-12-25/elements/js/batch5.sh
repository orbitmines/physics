#!/bin/bash
# spin probe: the electron's charge -1 against +1 (Z = 10, S3, bounce), with and without a nucleus
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
export RULESOFF=/t LAND=bounce TE=6
QE=-1 node atom.mjs b5_spin_qm1_Z10 10 S3 30 13 > ../derived/log_b5_1.txt 2>&1 &
QE=1 NONUC=1 node atom.mjs b5_spin_q1_nonuc 10 S3 30 13 > ../derived/log_b5_2.txt 2>&1 &
QE=-1 NONUC=1 node atom.mjs b5_spin_qm1_nonuc 10 S3 30 13 > ../derived/log_b5_3.txt 2>&1 &
wait; echo ALLDONE
