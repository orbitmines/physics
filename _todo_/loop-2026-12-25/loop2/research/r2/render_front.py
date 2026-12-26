import json,os,subprocess,numpy as np
from PIL import Image, ImageDraw
OUT='/home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/loop2/pics'; BIG=os.path.expanduser('~/Desktop/orbitmines/scratch-loop2-pics/r6_front'); os.makedirs(BIG,exist_ok=True)
d=json.load(open('front_40_none_1.json')); at=np.array(d['at']).reshape(-1,3); T=np.array(d['Tf']); N=40; E=np.array([-14,0,0.])
rel=(at-E+N/2)%N-N/2
sl=np.abs(rel[:,2])<0.5
S=800; c=S/2; px=S/N
def frame(t):
    im=Image.new('RGB',(S,S),(8,10,22)); dr=ImageDraw.Draw(im)
    for (x,y,_),tt in zip(rel[sl],T[sl]):
        if tt<=0 or tt>t: continue
        age=t-tt; a=max(0.25,1-age/6)
        col=tuple(int(v) for v in np.array([8,10,22])*(1-a)+np.array([255,196,120])*a)
        X=c+x*px; Y=c-y*px; dr.rectangle([X-px/2+1,Y-px/2+1,X+px/2-1,Y+px/2-1],fill=col)
    # how far a ray can be after t ticks (one way a tick: axis 1, face diagonal 1.41): a square of half-size t
    h=t*px; dr.rectangle([c-h,c-h,c+h,c+h],outline=(235,240,255),width=2)
    dr.ellipse([c-5,c-5,c+5,c+5],fill=(235,240,255))
    return im
tmax=int(T[sl].max())
for t in range(1,tmax+1): frame(t).save(f'{BIG}/f{t:04d}.png')
strip=[frame(t) for t in (3,6,9)]; W=Image.new('RGB',(S*3+40,S),(8,10,22))
for i,f in enumerate(strip): W.paste(f,(i*(S+20),0))
W.resize((W.width//2,W.height//2)).save(f'{OUT}/r6_front_strip.png')
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','3','-i',f'{BIG}/f%04d.png','-c:v','libvpx-vp9','-b:v','400k','-pix_fmt','yuv420p',f'{OUT}/r6_front.webm'],check=True)
print(tmax)
