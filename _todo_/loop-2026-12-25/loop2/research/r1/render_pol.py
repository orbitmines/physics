import json,glob,os,subprocess,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
OUT='/home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/loop2/pics'; BIG=os.path.expanduser('~/Desktop/orbitmines/scratch-loop2-pics')
def data(level,ld):
    fs=sorted(glob.glob(f'pulse/pol_{ld}_{level}_all_*.json')); J=np.mean([np.array(json.load(open(f))['J']) for f in fs],0)
    if level=='rays': J=gaussian_filter(J,(1.0,1.5),mode='wrap')
    return J,len(fs)
def colour(J,scale):
    a=np.clip(J/scale,-1,1); m=np.abs(a)**0.6; bg=np.array([8,10,22.]); warm=np.array([255,196,120.]); cool=np.array([110,170,255.])
    return (bg*(1-m[...,None])+np.where(a[...,None]>0,warm,cool)*m[...,None]).astype(np.uint8)
for level in ['rays','field']:
    Js=[data(level,ld) for ld in ['merge','bounce']]; print(level,[n for _,n in Js], [J[0].max() for J,_ in Js])
    scale=0.5*Js[0][0][0].max()
    T=min(len(J) for J,_ in Js)
    pics=[np.repeat(np.repeat(colour(J[:T],scale),3,0),4,1) for J,_ in Js]
    gap=np.full((pics[0].shape[0],16,3),[8,10,22],np.uint8)
    strip=np.concatenate([pics[0],gap,pics[1]],1); Image.fromarray(strip).save(f'{OUT}/r4_polarity_{level}_strip.png')
    d=f'{BIG}/r4_polarity_{level}'; os.makedirs(d,exist_ok=True)
    for t in range(T):
        fr=strip.copy(); fr[(t+1)*3:]=np.array([8,10,22],np.uint8); Image.fromarray(fr).resize((fr.shape[1]//2,fr.shape[0]//2)).save(f'{d}/f{t:04d}.png')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','20','-i',f'{d}/f%04d.png','-c:v','libvpx-vp9','-b:v','500k','-pix_fmt','yuv420p',f'{OUT}/r4_polarity_{level}.webm'],check=True)
