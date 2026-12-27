import json,glob,sys,os,subprocess,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
OUT='/home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/loop2/pics'; BIG=os.path.expanduser('~/Desktop/orbitmines/scratch-loop2-pics')
def data(level,tag):
    fs=sorted(glob.glob(f'pulse/{level}_{tag}_*.json')); J=np.mean([np.array(json.load(open(f))['J']) for f in fs],0)
    if level=='rays': J=gaussian_filter(J,(0.8,1.5),mode='wrap')
    return J
def colour(J,scale):
    a=np.clip(J/scale,-1,1); m=np.abs(a)**0.6
    bg=np.array([8,10,22.]); warm=np.array([255,196,120.]); cool=np.array([110,170,255.])
    c=np.where(a[...,None]>0,warm,cool)
    return (bg*(1-m[...,None])+c*m[...,None]).astype(np.uint8)
def picture(J,scale,sx=4,sy=4):
    im=colour(J,scale); return np.repeat(np.repeat(im,sy,0),sx,1)
level=sys.argv[1] if len(sys.argv)>1 else 'rays'
tags=['all','x1','xt']; Js=[data(level,t) for t in tags]
scale=0.35  # one scale for all three: the same lean is the same colour
T=min(len(j) for j in Js); W=Js[0].shape[1]
gap=np.full((T*4,16,3),[8,10,22],np.uint8)
strip=np.concatenate(sum([[picture(j[:T],scale),gap] for j in Js],[])[:-1],1)
Image.fromarray(strip).save(f'{OUT}/r1_ripple_{level}_strip.png')
# film: the rows appear tick by tick, every tick from the first
d=f'{BIG}/r1_ripple_{level}'; os.makedirs(d,exist_ok=True)
for t in range(T):
    fr=strip.copy(); fr[(t+1)*4:]=np.array([8,10,22],np.uint8)
    Image.fromarray(fr[:, :]).resize((fr.shape[1]//2*2//2, fr.shape[0]//2)).save(f'{d}/f{t:04d}.png')
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','20','-i',f'{d}/f%04d.png','-c:v','libvpx-vp9','-b:v','600k','-pix_fmt','yuv420p',f'{OUT}/r1_ripple_{level}.webm'],check=True)
print(strip.shape)
