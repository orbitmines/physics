#!/bin/bash
# §35 checks of the spectral-centroid reading: steady state (nothing lit, hand-back, 400 ticks, 8 world seeds) on
#   T and O with the shuffled gluing (9t_), the twin with hyd main16's hand-back (elem-wt16, 9u_T), cls44 and w122 one sheet (9s_C, 9s_W)
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
WT20=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt20; WT16=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt16
{ for s in $(seq 1 8); do
    echo "9t_T cls12 S3x2 shuffle 1 $WT20 $s"; echo "9t_O cls12 S3 shuffle 1 $WT20 $s"; echo "9u_T cls12 S3x2 radial 7 $WT16 $s"
    echo "9s_C cls44 S3 radial 7 $WT20 $s"; echo "9s_W w122 S3 radial 7 $WT20 $s"; done; } |
  xargs -P 10 -L 1 bash -c 'NONUC=1 ABS=1 TE=0 LEVEL=rays EDITOR_WT=$5 GRAPH=$1 GLUE=$3 GS=$4 LS=$6 WSEED=$6 PERV=1 RULESOFF=/t node modes6.mjs ${0}_$6 240 $2 400 13 2>/dev/null || echo FAIL $0 $6'
echo ALLDONE
