#!/bin/sh
# E2: a held test body 'out' at x = R, beside an intact nucleus (closed ways lit: all, every 2nd, every 4th) or none; /t on
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
tag=$1 nuc=$2 R=$3 b=$4 loops=$5
export APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ CUT=off SEEDS=${SEEDS:-3} SEED0=${SEED0:-71} CARRIED="is pushed" SHELLR=3.6 SRC=$R SRCB=$b SRCQ=0 NUCW=closed$loops
[ "$loops" = 1 ] && export NUCW=closed
node js/rsnap.mjs $tag 36 S3 $nuc 0 0 160 4 > s24/$tag.log 2>&1
