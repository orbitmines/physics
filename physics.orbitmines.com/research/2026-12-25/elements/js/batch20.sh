#!/bin/bash
# §41: Demkov-Ostrovsky on the rays. The twin 600-cell glued stereographically (GLUE=stereo), steady state as 9s (nothing lit,
# 400 ticks), 8 world seeds; rays, hand-back main20 (elem-wt20). Raw: 9z_T_<seed>.
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
WT20=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt20
for s in $(seq 1 8); do echo "9z_T S3x2 $s 400 13 NONUC=1 ABS=1"; done |
  xargs -P 4 -L 1 bash -c 'tag=$0 k=$1 s=$2 T=$3 N=$4; shift 5; env "$@" TE=0 LEVEL=rays EDITOR_WT='$WT20' GRAPH=cls12 GLUE=stereo GS=7 LS=$s WSEED=$s PERV=1 RULESOFF=/t node modes7.mjs ${tag}_$s 240 $k $T $N 2>/dev/null || echo FAIL $tag $s'
echo ALLDONE
