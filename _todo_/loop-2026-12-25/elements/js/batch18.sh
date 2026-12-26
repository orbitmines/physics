#!/bin/bash
# §36 the aufbau control again (plain space, no nucleus; the batch16 9p_ runs came out with no electron in them), 8 seeds
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
WT20=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt20
for s in $(seq 1 8); do echo $s; done | xargs -P 8 -L 1 bash -c 'AUFBAU=8,80,25,12,4 CLOUD=75 NONUC=1 RS=3.6 TE=0 LEVEL=rays EDITOR_WT='$WT20' GRAPH=cls12 GLUE=radial GS=7 LS=$0 WSEED=$0 PERV=1 RULESOFF=/t node modes6.mjs 9q_P_$0 240 plain 280 17 2>/dev/null || echo FAIL $0'
echo ALLDONE
