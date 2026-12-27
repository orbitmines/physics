#!/bin/bash
# §17 a slot per charge (SLOT=charge, Field.ts scratch reading) against the rules as written: the vacuum, the cloud on a nucleus,
# and two crossing electron shells of the same or opposite charge (the "at most one of each" test)
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
export RULESOFF=/t
for slot in one charge; do
  SL=$([ $slot = charge ] && echo charge || echo none)
  SLOT=$SL NONUC=1 TE=0 node atom.mjs s7_${slot}_vacuum 1 plain 40 13 > ../derived/log_s7_${slot}_vacuum.txt 2>&1 &
  SLOT=$SL node atom.mjs s7_${slot}_Z10 10 S3 40 13 > ../derived/log_s7_${slot}_Z10.txt 2>&1 &
  SLOT=$SL NONUC=1 QE=1 QE2=1 node atom.mjs s7_${slot}_same 400 plain 20 13 > ../derived/log_s7_${slot}_same.txt 2>&1 &
  SLOT=$SL NONUC=1 QE=1 QE2=-1 node atom.mjs s7_${slot}_opp 400 plain 20 13 > ../derived/log_s7_${slot}_opp.txt 2>&1 &
  SLOT=$SL NONUC=1 QE=1 node atom.mjs s7_${slot}_one 400 plain 20 13 > ../derived/log_s7_${slot}_one.txt 2>&1 &
  SLOT=$SL NONUC=1 QE=1 RS=3.6 node atom.mjs s7_${slot}_one2 400 plain 20 13 > ../derived/log_s7_${slot}_one2.txt 2>&1 &
done; wait; echo ALLDONE
