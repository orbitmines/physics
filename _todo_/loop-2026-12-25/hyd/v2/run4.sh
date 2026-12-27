cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/v2
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ L=56 X0=-18 XP=15 T=110 SETTLE=60 READ=2
for b in 6 none 12 8; do if [ $b = none ]; then node v2o.mjs > o_none.json 2> o_none.log; else B=$b node v2o.mjs > o_$b.json 2> o_$b.log; fi; done
echo done > run4.done
