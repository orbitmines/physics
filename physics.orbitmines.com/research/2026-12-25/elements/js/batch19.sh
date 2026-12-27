#!/bin/bash
# §35 more world seeds for the centroid reading on the twin (seeds 9-24, radial 9s_T and shuffled 9t_T), 400 ticks
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
WT20=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt20
for s in $(seq 9 24); do echo "9s_T radial 7 $s S3x2"; echo "9t_T shuffle 1 $s S3x2"; echo "9s_O radial 7 $s S3"; done | xargs -P 10 -L 1 bash -c 'NONUC=1 ABS=1 TE=0 LEVEL=rays EDITOR_WT='$WT20' GRAPH=cls12 GLUE=$1 GS=$2 LS=$3 WSEED=$3 PERV=1 RULESOFF=/t node modes6.mjs ${0}_$3 240 $4 400 13 2>/dev/null || echo FAIL $0 $3'
echo ALLDONE
