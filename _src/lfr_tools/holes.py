import sys; sys.path.insert(0,'/home/claude/lfrwork')
import numpy as np
from stl import load
from scipy import ndimage
from matplotlib.path import Path
def footprint(T, zmax, res=0.2, box=(-85,-20,170,150)):
    x0,y0,bw,bh=box; W,H=int(bw/res),int(bh/res); img=np.zeros((H,W),bool)
    T=T[(T[:,:,2].max(1)<=zmax)]
    n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); T=T[np.abs(n[:,2])>1e-6]
    yy,xx=np.mgrid[0:H,0:W]
    for t in T:
        mn=t[:,:2].min(0); mx=t[:,:2].max(0)
        i0,i1=max(0,int((mn[1]-y0)/res)),min(H,int((mx[1]-y0)/res)+1); j0,j1=max(0,int((mn[0]-x0)/res)),min(W,int((mx[0]-x0)/res)+1)
        if i1<=i0 or j1<=j0: continue
        sub=np.c_[xx[i0:i1,j0:j1].ravel()*res+x0, yy[i0:i1,j0:j1].ravel()*res+y0]
        img[i0:i1,j0:j1]|=Path(t[:,:2]).contains_points(sub).reshape(i1-i0,j1-j0)
    return img
def holes(img,res,x0,y0):
    lab,n=ndimage.label(~img); out=[]
    for k in range(1,n+1):
        m=lab==k
        if m[0].any() or m[-1].any() or m[:,0].any() or m[:,-1].any(): continue
        ys,xs=np.nonzero(m); a=m.sum()*res*res
        out.append((round(xs.mean()*res+x0,2),round(ys.mean()*res+y0,2),round(2*np.sqrt(a/np.pi),2),round((np.ptp(xs)+1)*res,1),round((np.ptp(ys)+1)*res,1)))
    return out
if __name__=="__main__":
    B=load("/home/claude/lfrzip/x/XENOMINDS_LFR_body.stl")
    img=footprint(B,3.01)
    for h in holes(img,0.2,-85,-20): print(h)
