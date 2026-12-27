#!/bin/bash
# the editor's suite on the copy, under one /t reading: suite.sh R1
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /tmp/claude-1000/s/682900924797/scratchpad/refraction/ed
TREAD=$1 node --test --test-concurrency=4 'test/*.test.ts' > ../logs/suite_$1.log 2>&1
echo "EXIT $?" >> ../logs/suite_$1.log
