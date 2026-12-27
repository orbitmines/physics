cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/v2
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ L=44 X0=-18 T=200 SETTLE=60
for b in 6 8 12 none; do if [ $b = none ]; then node v2.mjs > b_none.json 2> b_none.log; else B=$b node v2.mjs > b_$b.json 2> b_$b.log; fi; done
echo done > run.done
