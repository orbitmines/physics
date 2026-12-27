cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/v2
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ L=28 X0=-10 B=6 T=60 SETTLE=40 READ=4
KIND=intact node v2b.mjs > c_intact6.json 2> c_intact6.log
KIND=none node v2b.mjs > c_none6.json 2> c_none6.log
echo done > run3.done
