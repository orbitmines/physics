#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/rotation
printf '%s\n' "12 0" "12 .03" "12 .1" "12 .3" "2 0" "2 .03" "2 .1" "2 .3" | xargs -P 5 -L 1 bash -c 'RV=$0 LEVEL=field N=52 BA=$1 T0=150 T=40 BLK=10 RMAX=20 OUT=data/v/far_field_v$0_b$1.json timeout 30000 node js/shell.ts > data/v/far_v$0_b$1.log 2>&1'
