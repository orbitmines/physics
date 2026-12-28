#!/bin/bash
cd /tmp/claude-1000/s/682900924797/scratchpad/res2/physics.orbitmines.com
th=$1; T=research/2026-12-28/em/$th.ray; [ $th = main ] && T=physics/theories/XOR+XOR.ray
BQ=${BQ:-1} THEORY=$T CARD=field LEVEL=${LEVEL:-field} ARMS=${ARMS:-like,unlike,neutral} OUT=research/2026-12-28/em/${th}_${LEVEL:-field}${TAG}.json nice -n 15 ~/.nvm/versions/node/v26.13.1/bin/node --import ./server/ray.ts research/2026-12-28/em/arms.mjs > research/2026-12-28/em/${th}_${LEVEL:-field}${TAG}.log 2>&1
