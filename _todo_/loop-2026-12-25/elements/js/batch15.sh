#!/bin/bash
# §32: the fill from empty under hand-back again, with a different world seed per start (in batch14 the 8f_ starts were all one world:
# nothing is lit, so the coin seed changes nothing). 16 world seeds, radial and shuffled, the five spaces.
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
WT20=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt20
{ for ws in $(seq 1 16); do for g in radial:7 shuffle:1; do gl=${g%%:*}; gs=${g##*:}
    for sp in w543:S3:W5 w122:S3:W cls44:S3:C cls12:S3x2:T cls12:S3:O; do IFS=: read gr k nm <<< "$sp"; echo "$gr $k $gl $gs $ws 8g_${nm}_${gl}"; done
  done; done; } | xargs -P 10 -L 1 bash -c 'NONUC=1 ABS=1 TE=0 LEVEL=rays EDITOR_WT='$WT20' GRAPH=$0 GLUE=$2 GS=$3 WSEED=$4 PERV=1 RULESOFF=/t node modes6.mjs ${5}_$4 240 $1 120 13 2>/dev/null || echo FAIL $*'
echo ALLDONE
