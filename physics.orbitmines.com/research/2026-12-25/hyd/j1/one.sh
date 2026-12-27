#!/bin/sh
# tag theory(G|X) move graph src drive
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/j1
tag=$1 th=$2 m=$3 g=$4 src=$5 drv=$6
export APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ MOVE=$m GRAPH=$g T=200 SEEDS=3 OUT=$tag.json
[ "$th" = X ] && export THFILE=$APP/physics/theories/XOR+XOR.ray RULESOFF=
[ "$src" != - ] && export SRC=$src
[ "$drv" != - ] && export DRIVE=$drv
node j1.mjs > $tag.log 2>&1
