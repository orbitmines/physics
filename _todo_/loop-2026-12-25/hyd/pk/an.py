import json, glob, numpy as np, os
D='/tmp/claude-1000/s/682900924797/scratchpad/hyd/pk/'
def load(pat):
    out={}
    for f in sorted(glob.glob(D+pat)):
        if not os.path.getsize(f): continue
        for k,v in json.load(open(f))['runs'].items(): out.setdefault(k,[]).extend(v)
    return out
def stats(runs, t1=1, t2=6):
    R=np.array(runs, dtype=float); N=R[:,:,0]; bh=np.hypot(R[:,:,1],np.hypot(R[:,:,2],R[:,:,3]))/np.maximum(N,1)
    turn=R[:,1:,7]/np.maximum(N[:,:-1],1); death=R[:,1:,8]/np.maximum(N[:,:-1],1); vx=np.diff(R[:,:,4],axis=1); sl=slice(t1-1,t2)
    m=lambda a: (a[:,sl].mean(), a[:,sl].mean(1).std(ddof=1)/np.sqrt(a.shape[0]))
    return dict(n=R.shape[0], b0=bh[:,0].mean(), bh=m(bh[:,1:]), vx=m(vx), tu=m(turn), de=m(death), N0=N[:,0].mean(), per_tu=turn[:,sl].mean(1), per_de=death[:,sl].mean(1))
for tr in ('R0','R1'):
    K=load(f'k_{tr}_*.json')
    if K:
        print(f'== {tr}: packet clock against its own heading (t 1-6); same settled vacuum for every kappa, so ratios are paired by seed')
        b=stats(K['0@0'])
        for k in ('0','1','2','3','5','8'):
            if f'{k}@0' not in K: continue
            x=stats(K[f'{k}@0']); rt=x['per_tu']/b['per_tu']; rd=x['per_de']/b['per_de']
            print(f"  kappa {k}: seeds {x['n']} N0 {x['N0']:.0f} beta_h t0 {x['b0']:.3f} (t1-6 {x['bh'][0]:.3f}) vx {x['vx'][0]:+.3f}  turns/ray/tick {x['tu'][0]:.4f} ratio {rt.mean():.3f}+-{rt.std(ddof=1)/np.sqrt(len(rt)):.3f}  deaths/ray/tick {x['de'][0]:.4f} ratio {rd.mean():.3f}+-{rd.std(ddof=1)/np.sqrt(len(rd)):.3f}  | sqrt(1-b^2) {np.sqrt(max(0,1-x['b0']**2)):.3f}")
    S=load(f's_{tr}_*.json'); Nn=load(f'n_{tr}_*.json')
    if S and Nn:
        print(f'== {tr}: the same packet (kappa 0) at distance r from a held b .05 source, open box L 56, against the same position with no source (r <= L/3)')
        for r in ('16','10','6','4'):
            if f'0@{r}' not in S or f'0@{r}' not in Nn: continue
            x=stats(S[f'0@{r}']); f=stats(Nn[f'0@{r}']); m=min(len(x['per_tu']),len(f['per_tu'])); rt=x['per_tu'][:m]/f['per_tu'][:m]; rd=x['per_de'][:m]/f['per_de'][:m]
            print(f"  r {r:>2}: seeds {m} turns/ray/tick {x['tu'][0]:.4f} vs {f['tu'][0]:.4f}, ratio {rt.mean():.4f}+-{rt.std(ddof=1)/np.sqrt(m):.4f}  deaths/ray/tick {x['de'][0]:.4f} vs {f['de'][0]:.4f}, ratio {rd.mean():.4f}+-{rd.std(ddof=1)/np.sqrt(m):.4f}  vx {x['vx'][0]-f['vx'][0]:+.4f}")
