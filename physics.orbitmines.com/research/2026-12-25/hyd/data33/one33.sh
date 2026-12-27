#!/bin/sh
# tag kind(clouds-op|clouds-like|gauss1|gauss0|fk|fkn) switches
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
tag=$1 kind=$2 sw=$3
A=/tmp/claude-1000/s/682900924797/scratchpad/hyd-A31/physics.orbitmines.com/
[ "$sw" != base ] && export $(echo $sw | tr ',' ' ')
export THEORY=$PWD/pull31.ray RULESOFF=/t
case $kind in
  clouds-op) QBALL="4:1:1:4:-5:2.5;4:1:-1:4:5:2.5" QCEN=1 SHELLS=40-59,100-119 APP=$A SEEDS=1 SEED0=61 QN=1 CUT=off node js/rsnap.mjs $tag 41 plain none 0 0 160 4 > s24/$tag.log 2>&1;;
  clouds-like) QBALL="4:1:1:4:-5:2.5;4:1:1:4:5:2.5" QCEN=1 SHELLS=40-59,100-119 APP=$A SEEDS=1 SEED0=61 QN=1 CUT=off node js/rsnap.mjs $tag 41 plain none 0 0 160 4 > s24/$tag.log 2>&1;;
  clouds-op48) QBALL="4:1:1:48:-5:2.5;4:1:-1:48:5:2.5" QCEN=1 SHELLS=40-59,100-119 APP=$A SEEDS=1 SEED0=61 QN=1 CUT=off node js/rsnap.mjs $tag 41 plain none 0 0 160 4 > s24/$tag.log 2>&1;;
  clouds-like48) QBALL="4:1:1:48:-5:2.5;4:1:1:48:5:2.5" QCEN=1 SHELLS=40-59,100-119 APP=$A SEEDS=1 SEED0=61 QN=1 CUT=off node js/rsnap.mjs $tag 41 plain none 0 0 160 4 > s24/$tag.log 2>&1;;
  gauss1) NUCW=closed SHELLS=60-99,140-179 APP=$A SEEDS=1 SEED0=61 QN=1 CUT=off node js/rsnap.mjs $tag 41 S3 all 0 0 180 4 > s24/$tag.log 2>&1;;
  gauss0) NUCW=closed SHELLS=60-99,140-179 APP=$A SEEDS=1 SEED0=61 QN=0 CUT=off node js/rsnap.mjs $tag 41 S3 all 0 0 180 4 > s24/$tag.log 2>&1;;
  fk) APP=$A node js/fk32.mjs $tag 41 200 100 .1 1 > s24/$tag.log 2>&1;;
  fkn) APP=$A node js/fk32.mjs $tag 41 200 100 0 0 > s24/$tag.log 2>&1;;
esac
