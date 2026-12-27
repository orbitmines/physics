# Port of session/Orbital.ts planeOf + counted() + RAMP (the white-blue atom.cloud look), for the dumped y = 0 plane.
import json,sys,numpy as np
from PIL import Image
RAMP=np.array([[8,9,13],[22,32,62],[40,78,118],[127,184,212],[224,168,120],[255,240,220]],float)
def ramp(t):
    x=np.clip(t,0,.999)*(len(RAMP)-1); i=np.floor(x).astype(int); q=(x-i)[...,None]; return RAMP[i]+(RAMP[i+1]-RAMP[i])*q
G=360; PX=720
def plane(at,val,R,step=.5):
    sig=step*.7*2; cell=2*R/G  # step of the lattice is .5 units at fine 2; Orbital uses space.step (one place)
    gx=(np.arange(G)+.5)*cell-R; gz=R-(np.arange(G)+.5)*cell; X,Z=np.meshgrid(gx,gz)
    acc=np.zeros((G,G)); wt=np.zeros((G,G))
    for (x,z),v in zip(at,val):
        if abs(x)>R+1 or abs(z)>R+1: continue
        g=np.exp(-((X-x)**2+(Z-z)**2)/(2*sig*sig)); acc+=g*v; wt+=g
    return np.where(wt>1e-6,acc/np.maximum(wt,1e-12),0)
def counted(psi,seed=12345):
    most=(psi**2).max()
    if most<=0: return None
    rng=np.random.default_rng(seed); lam=np.power(np.maximum(0,psi**2)/most,.25)*14
    img=ramp(.95*rng.poisson(lam)/14)
    big=np.array(Image.fromarray(img.astype(np.uint8)).resize((PX,PX),Image.BILINEAR)); return big
tag,ticks,out=sys.argv[1],sys.argv[2],sys.argv[3]
d=json.load(open(f'/tmp/claude-1000/s/682900924797/scratchpad/hyd/plane_{tag}.json')); at=np.array(d['at']); R=np.abs(at).max()
frames=[]
for t in [int(x) for x in ticks.split(',')]:
    psi=plane(at,np.array(d['ticks'][str(t)]),R); im=counted(psi)
    if im is None: continue
    Image.fromarray(im).save(f'{out}_t{t:03d}.png'); frames.append(t)
print(tag,'frames',frames)
