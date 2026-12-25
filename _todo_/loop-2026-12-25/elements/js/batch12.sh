#!/bin/bash
# §27-29 (round six), rays only (the rays are the rule): 16 coin starts, 40 ticks, radial and shuffled gluing.
#   class joins (cls12 = the 600-cell, cls44), quotients (q2 = RP3, q3, q4, q8), one sheet and twin; and the twisted sector:
#   the 600-cell lit antisymmetric (SYMM=anti) against symmetric (sym). With hand-back (elem-wt16) for cls12, cls44 and the twins.
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
WT=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt; WT16=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt16
{ for ls in $(seq 1 16); do for g in radial:7 shuffle:1; do gl=${g%%:*}; gs=${g##*:}
    for gr in cls12 cls44 q2 q3 q4 q8; do for k in S3 S3x2; do echo "$WT $gr $k $gl $gs $ls - 6r_${gr}_${k}_${gl}"; done; done
    for gr in cls12 cls44; do for k in S3 S3x2; do echo "$WT16 $gr $k $gl $gs $ls - 6h_${gr}_${k}_${gl}"; done; done
    for sy in anti sym; do echo "$WT cls12 S3 $gl $gs $ls $sy 6s_${sy}_${gl}"; echo "$WT16 cls12 S3 $gl $gs $ls $sy 6sh_${sy}_${gl}"; done
  done; done; } | xargs -P 10 -L 1 bash -c 'if [ "$6" = "-" ]; then F=4; S=; else F=; S=$6; fi; LEVEL=rays EDITOR_WT=$0 GRAPH=$1 GLUE=$3 GS=$4 LS=$5 SYMM=$S FRAC=$F TE=0 PERV=1 RULESOFF=/t node modes6.mjs ${7}_$5 240 $2 40 13 2>/dev/null || echo FAIL $*'
echo ALLDONE
