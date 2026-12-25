#!/bin/bash
# §29 direct search on the rays: every union of 2I's conjugacy classes (255 spaces, one sheet), 8 coin starts, radial, 40 ticks.
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
WT=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt; GD=/home/fadi/Desktop/orbitmines/scratch-elements-pics/derived/graphs/
for m in $(seq 1 255); do for ls in $(seq 1 8); do echo "$m $ls"; done; done | xargs -P 10 -L 1 bash -c 'LEVEL=rays EDITOR_WT='$WT' GRAPHDIR='$GD' GRAPH=cu$0 GLUE=radial GS=7 LS=$1 FRAC=4 TE=0 PERV=1 RULESOFF=/t node modes6.mjs 7u_cu$0_$1 240 S3 40 13 2>/dev/null || echo FAIL $*'
echo ALLDONE
