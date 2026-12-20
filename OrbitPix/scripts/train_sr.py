"""Learn a small 2x luma predictor from synthetic edges, fine lines and multi-scale signals.

No photos or external dataset. Each entry maps a low-resolution 5x5 patch to
four high-resolution subpixel residuals. The gradient structure tensor selects
one of 108 filters (orientation, strength, coherence) at inference time.
"""
import os
from pathlib import Path
os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"
import numpy as np
import cv2, json, math
from numpy.lib.stride_tricks import sliding_window_view
root=Path(__file__).resolve().parents[1]
rng=np.random.default_rng(821320)
cv2.setNumThreads(1)
def synthetic(k,n=384):
    y,x=np.mgrid[:n,:n]
    a,b=rng.uniform(-.18,.18,2)
    raw=120+x*a+y*b
    for stride in [3,9,16,40,90]:
        m=n//stride
        raw+=cv2.resize(rng.normal(0,9*math.sqrt(stride/12),(m,m)),(n,n),interpolation=cv2.INTER_CUBIC)
    if k%5==1:
        for j in range(7):
            a,b,c=rng.random(3)
            raw+=rng.uniform(5,46)*np.sin((x*a-y*b)*rng.uniform(.02,1.8)+c)
    for j in range(125 if k%5!=1 else 12):
        x1,y1,x2,y2=rng.integers(-50,n+50,4).tolist()
        v=rng.uniform(0,255)
        if j%3==0:cv2.line(raw,(x1,y1),(x2,y2),v,int(rng.integers(1,9)))
        elif j%3==1:cv2.ellipse(raw,(x1,y1),tuple(rng.integers(5,78,2).tolist()),rng.uniform(0,180),0,360,v,-1)
        else:cv2.fillConvexPoly(raw,rng.integers(-24,n+24,(3,2),dtype=np.int32),v)
    high=cv2.GaussianBlur(raw.clip(0,255),(5,5),[.34,.5,.7,.9][k%4])
    low=cv2.resize(high,(n//2,n//2),interpolation=[cv2.INTER_AREA,cv2.INTER_CUBIC,cv2.INTER_LANCZOS4][k%3])
    low+=rng.normal(0,[.15,.6,1.45][k%3],low.shape)
    return high,low.round().clip(0,255)
def features(low):
    p=sliding_window_view(low,(5,5))
    gx=p[:,:,1:4,2:]-p[:,:,1:4,:3]
    gy=p[:,:,2:,1:4]-p[:,:,:3,1:4]
    xx,yy,xy=[(v*w).sum(axis=(2,3)) for v,w in [(gx,gx),(gy,gy),(gx,gy)]]
    angle=(np.arctan2(2*xy,xx-yy)+np.pi)*6/np.pi
    strength=xx+yy
    coh=np.hypot(xx-yy,2*xy)/(strength+1)
    label=(np.floor(angle).astype(int)%12)*9+np.digitize(strength,[1350,24000])*3+np.digitize(coh,[.38,.83])
    return label.ravel(),p.reshape(-1,25)-low[2:-2,2:-2].reshape(-1,1)
def train():
    xx=np.zeros((108,25,25));xy=np.zeros((108,25,4));freq=np.zeros(108)
    for k in range(144):
        h,l=synthetic(k)
        bins,patches=features(l)
        truth=(h[4:-4,4:-4].reshape(len(l)-4,2,len(l)-4,2).transpose(0,2,1,3).reshape(-1,4)
            - l[2:-2,2:-2].reshape(-1,1))
        order=bins.argsort()
        start=0
        for i,size in enumerate(np.bincount(bins,minlength=108)):
            ids=order[start:start+size];start+=size
            x=patches[ids]
            xx[i]+=x.T@x
            xy[i]+=x.T@truth[ids]
            freq[i]+=size
    weights=np.linalg.solve(xx+np.eye(25)*(freq[:,None,None]*.42+350.),xy)
    validation=[]
    for k in range(150,156):
        h,l=synthetic(k)
        bins,patches=features(l)
        p=np.einsum('ik,ikj->ij',patches,weights[bins])+l[2:-2,2:-2].reshape(-1,1)
        out=p.reshape(len(l)-4,len(l)-4,2,2).transpose(0,2,1,3).reshape(len(h)-8,len(h)-8)
        base=cv2.resize(l,h.shape,interpolation=cv2.INTER_CUBIC)[4:-4,4:-4]
        validation.append([cv2.PSNR(a.clip(0,255),h[4:-4,4:-4]) for a in [base,out]])
    print('Validation, dB. Bicubic, learned 2x',np.mean(validation,axis=0),'Samples',freq.sum())
    (root/'app/sr-model.json').write_text(json.dumps(weights.ravel().round(7).tolist(),separators=(',',':'))+'\n')
if __name__=='__main__':train()
