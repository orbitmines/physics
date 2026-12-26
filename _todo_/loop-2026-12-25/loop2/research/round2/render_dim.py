import json,os,subprocess,numpy as np
from PIL import Image, ImageDraw
OUT='/home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/loop2/pics'; BIG=os.path.expanduser('~/Desktop/orbitmines/scratch-loop2-pics/r3_dim_field'); os.makedirs(BIG,exist_ok=True)
d=json.load(open("orbit_R6A10v3.json")); tr=np.array(d["tr"])[:58]; L=24
xy=tr[:,1:3].copy()
# unwrap the box's wrapping so the path is continuous
for i in range(1,len(xy)):
    for k in range(2):
        while xy[i,k]-xy[i-1,k]>L/2: xy[i:,k]-=L
        while xy[i,k]-xy[i-1,k]<-L/2: xy[i:,k]+=L
S=900; sc=S/ (2*max(np.abs(xy).max()+2,10)); cx=cy=S/2
def frame(n):
    im=Image.new('RGB',(S,S),(8,10,22)); dr=ImageDraw.Draw(im)
    # the held body and its copies (the box wraps)
    for ix in range(0,1):
        for iy in range(0,1):
            X=cx+ix*L*sc; Y=cy-iy*L*sc
            if -20<X<S+20 and -20<Y<S+20:
                r=10 if (ix,iy)==(0,0) else 6; c=(235,240,255) if (ix,iy)==(0,0) else (90,100,130)
                dr.ellipse([X-r,Y-r,X+r,Y+r],outline=c,width=3)
    # the launch circle
    R=6*sc; dr.ellipse([cx-R,cy-R,cx+R,cy+R],outline=(60,70,100),width=1)
    for i in range(max(0,n-400),n+1):
        a=(i-(n-400))/400 if n>400 else i/max(n,1)
        X=cx+xy[i,0]*sc; Y=cy-xy[i,1]*sc; c=tuple(int(v) for v in np.array([8,10,22])*(1-a)+np.array([255,196,120])*a)
        dr.ellipse([X-3,Y-3,X+3,Y+3],fill=c)
    X=cx+xy[n,0]*sc; Y=cy-xy[n,1]*sc; dr.ellipse([X-7,Y-7,X+7,Y+7],fill=(255,220,160))
    return im
for n in range(len(xy)): frame(n).resize((S//2,S//2)).save(f'{BIG}/f{n:04d}.png')
frame(len(xy)-1).save(f'{OUT}/r3_dim_field.png')
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{BIG}/f%04d.png','-c:v','libvpx-vp9','-b:v','500k','-pix_fmt','yuv420p',f'{OUT}/r3_dim_field.webm'],check=True)
print(len(xy), np.abs(xy).max())
