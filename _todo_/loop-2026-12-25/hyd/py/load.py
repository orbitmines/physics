import json,numpy as np
D='/tmp/claude-1000/s/682900924797/scratchpad/hyd-wt/physics.orbitmines.com/gen/orbitals/'
def load(lm):
    d=json.load(open(D+f'R_{lm}.json'));NB=d['bin']['NB'];RM=d['bin']['RM']
    taus=sorted(int(t)-40 for t in d['rows']); G=np.array([d['rows'][str(40+t)] for t in taus])
    r=(np.arange(NB)+.5)/NB*RM
    good=~((G==0).all(0)|(np.abs(G)>1).any(0))
    return np.array(taus),r[good],G[:,good]
