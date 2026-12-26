#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/c6
A=/tmp/claude-1000/s/682900924797/scratchpad/res-wtA/physics.orbitmines.com
F64=1 TH=XOR MODE=pol node --max-old-space-size=2500 sign2.ts > xor_c0_merge.jsonl 2>&1 &
F64=1 TH=XOR MODE=pol LAND=darkc node --max-old-space-size=2500 sign2.ts > xor_c0_darkc.jsonl 2>&1 &
wait
F64=1 TH=XOR MODE=pol READ=A W0=$A node --max-old-space-size=2500 sign2.ts > xor_A_merge.jsonl 2>&1 &
F64=1 TH=XOR+XOR MODE=charge BS=.1 RS=4,6,8 node --max-old-space-size=2500 sign2.ts > xx_charge_c0_merge.jsonl 2>&1 &
wait
F64=1 TH=XOR+XOR MODE=charge BS=.1 RS=4,6,8 READ=A W0=$A node --max-old-space-size=2500 sign2.ts > xx_charge_A_merge.jsonl 2>&1 &
F64=1 TH=XOR+XOR MODE=charge BS=.1 RS=4,6,8 LAND=darkc node --max-old-space-size=2500 sign2.ts > xx_charge_c0_darkc.jsonl 2>&1 &
wait; echo done
