#!/bin/sh
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/v1
APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ MODE=$2 L=$3 R0=$4 CORE=$5 S=$6 M=$7 T=${T:-60} READ=2 SETTLE=40 node v1.mjs > $1.json 2> $1.log
