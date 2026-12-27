#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
export LAND=bounce RULESOFF=/t
NONUC=1 node atom.mjs b2_nonuc_Z10 10 S3 40 13 > ../derived/log_b2_nonuc_Z10.txt 2>&1 &
RS=1.8 node atom.mjs b2_rs18_Z10 10 S3 40 13 > ../derived/log_b2_rs18_Z10.txt 2>&1 &
node atom.mjs b2_n17_Z10 10 S3 40 17 > ../derived/log_b2_n17_Z10.txt 2>&1 &
THETA=.1 node atom.mjs b2_cut_Z10 10 S3 60 13 > ../derived/log_b2_cut_Z10.txt 2>&1 &
DUMPALL=1 node atom.mjs b2_film_Z10 10 S3 40 13 > ../derived/log_b2_film_Z10.txt 2>&1 &
DUMPALL=1 node atom.mjs b2_film_Z3x2 3 S3x2 40 13 > ../derived/log_b2_film_Z3x2.txt 2>&1 &
wait; echo ALLDONE
