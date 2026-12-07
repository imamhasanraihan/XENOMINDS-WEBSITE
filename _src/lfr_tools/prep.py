import sys, json, struct, numpy as np
sys.path.insert(0,'/home/claude/lfrwork')
from stl import load as stl_load
from parse3mf import load as mf_load
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from skimage import measure
OUT="/home/claude/xenominds-website/assets/lfr/"; import os; os.makedirs(OUT,exist_ok=True)
D="/home/claude/lfrzip/x/"
def write_mesh(name, v, t):
    v=np.asarray(v,np.float32); t=np.asarray(t,np.int64)
    # weld duplicate verts
    q=np.round(v*100).astype(np.int32); u,inv=np.unique(q,axis=0,return_inverse=True); t=inv.reshape(-1)[t]
    t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
    assert np.abs(u).max()<32767 and len(u)<65536
    b=struct.pack('<II',len(u),len(t))+u.astype('<i2').tobytes()
    if len(b)%4: b+=b'\0'*(4-len(b)%4)
    b+=t.astype('<u2').tobytes()
    import base64; json.dump({"format":"xenominds-mesh-1","bytes":len(b),"data":base64.b64encode(b).decode()},open(OUT+name+".mesh.json","w")); print(name,len(u),"verts",len(t),"tris")
def stl_mesh(tris):
    v=tris.reshape(-1,3); return v, np.arange(len(v)).reshape(-1,3)
m=mf_load(D+"XENOMINDS_LFR_1_body.3mf")
for oid,name in ((1,"body"),(2,"body_text")):
    v,t=m[oid]; v=v.copy(); v[:,1]+=54.5; write_mesh(name,v,t)
write_mesh("deck",*stl_mesh(stl_load(D+"XENOMINDS_LFR_top_deck.stl")))
write_mesh("rim",*stl_mesh(stl_load(D+"XENOMINDS_LFR_wheel_rim.stl")))
write_mesh("tyre",*stl_mesh(stl_load(D+"XENOMINDS_LFR_tyre_TPU.stl")))

# ---------------- PCB from the user's image ----------------
im=Image.open('/mnt/user-data/uploads/3cfeb64c-image.png').convert('RGB'); A=np.array(im).astype(int)
S=14.01; CX=1424.5
X=lambda px: -(px-CX)/S; Y=lambda py: 118.6+(1593-py)/S
board=np.load('board_full.npy')
cont=max(measure.find_contours(board.astype(float),0.5),key=len)
poly=measure.approximate_polygon(cont,tolerance=1.2)
outline=[[round(X(c[1]),2),round(Y(c[0]),2)] for c in poly[:-1]]
print("outline pts",len(outline))
holes=[(1327,190,3.0),(1523,190,3.0),(1213,1593,3.2),(1636,1593,3.2),(1106,2064,3.2),(1744,2064,3.2)]+[(px,py,1.5) for px in (1240,1610) for py in (962,1042,1121,1201,1280,1360,1439)]
sens=[(176.5,1369.5),(253.5,1110.5),(406.5,927),(555.5,749),(737.5,556),(935.5,504.5),(1132.5,481),(1330.5,396),(1518.5,396),(1717,481),(1913.5,503.5),(2111.5,576),(2295,749),(2444.5,927),(2616.5,1134),(2680,1405)]
MOD=(1425,785.5); J1=(1425,1953); LED=(1580.5,1841.5); PWR_R=(1643,1904)
# ---- bare board texture (component side, as seen from below = image orientation)
ys,xs=np.nonzero(board); x0,x1,y0,y1=xs.min()-2,xs.max()+3,ys.min()-2,ys.max()+3
base=A.copy(); green=np.array([25,105,45])
kill=np.zeros(board.shape,bool)
def rect(cx,cy,w,h): kill[int(cy-h/2):int(cy+h/2),int(cx-w/2):int(cx+w/2)]=True
for (px,py) in sens:
    rect(px,py,96,158); rect(px,py-144/2-21,150,44)          # sensor + its 330R
rect(*MOD,590,270); rect(*J1,300,52); rect(LED[0],LED[1],80,80); rect(PWR_R[0]-8,PWR_R[1],140,44)
base[kill&board]=green
img=Image.fromarray(np.clip(base,0,255).astype(np.uint8)); dr=ImageDraw.Draw(img)
W="#f4f2ea"; PAD="#c9ccd0"; HOLE="#1a1a1a"
def pad(px,py,r=12):
    dr.ellipse([px-r,py-r,px+r,py+r],fill=PAD); dr.ellipse([px-r*.45,py-r*.45,px+r*.45,py+r*.45],fill=HOLE)
try: font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",22)
except: font=ImageFont.load_default()
pads=[]  # (x,y) mm of every through-hole pad, for solder fillets
def P(px,py,r=12): pad(px,py,r); pads.append([round(X(px),2),round(Y(py),2)])
for i,(px,py) in enumerate(sens):
    dr.rectangle([px-45,py-76,px+45,py+76],outline=W,width=4)
    dr.arc([px-34,py-66,px+34,py+2],0,360,fill=W,width=3)              # emitter ring (forward half)
    for dx in (-17.8,17.8):
        for dy in (-38,38): P(px+dx,py+dy,11)
    ry=py-144/2-21
    dr.rectangle([px-46,ry-17,px+46,ry+17],outline=W,width=3); P(px-60,ry,12); P(px+60,ry,12)
    dr.text((px,py+92),str(i),fill=W,font=font,anchor="mm")
mx,my=MOD; dr.rectangle([mx-290,my-130,mx+290,my+130],outline=W,width=4)
for k in range(16): P(mx+(k-7.5)*35.6,my-107.5,12)
for k in range(8): P(mx+(k-3.5)*35.6,my+107.5,12)
for k in range(16): P(mx+(k-7.5)*35.6,my-71,10); P(mx+(k-7.5)*35.6,my+71,10)   # 16 x 10K under U4
dr.text((mx,my),"U4  HW-178  +  16 x 10K",fill=W,font=font,anchor="mm")
jx,jy=J1; dr.rectangle([jx-148,jy-24,jx+148,jy+24],outline=W,width=4)
for k in range(8): P(jx+(k-3.5)*35.6,jy,12)
lx,ly=LED; dr.ellipse([lx-38,ly-38,lx+38,ly+38],outline=W,width=4); P(lx-18,ly,11); P(lx+18,ly,11)
rx,ry=PWR_R; dr.rectangle([rx-54,ry-16,rx+38,ry+16],outline=W,width=3); P(rx-68,ry,11); P(rx+52,ry,11)
for (px,py,d) in holes: pads.append([round(X(px),2),round(Y(py),2)]) if d<2 else None
crop=img.crop((x0,y0,x1,y1))
crop=crop.resize((2048,round(2048*(y1-y0)/(x1-x0))),Image.LANCZOS); crop.save(OUT+"pcb-bottom.png",optimize=True)
# solder side: green + tinned pads only (mirrored horizontally because it is seen from above)
top=Image.new("RGB",(x1-x0,y1-y0),(23,98,42)); td=ImageDraw.Draw(top)
for (x,y) in pads:
    px=CX-x*S-x0; py=1593-(y-118.6)*S-y0
    td.ellipse([px-14,py-14,px+14,py+14],fill="#d7d9dc"); td.ellipse([px-5,py-5,px+5,py+5],fill="#555")
top=top.transpose(Image.FLIP_LEFT_RIGHT).resize((1024,round(1024*(y1-y0)/(x1-x0))),Image.LANCZOS); top.save(OUT+"pcb-top.png",optimize=True)
tex={"xmin":round(X(x1),3),"xmax":round(X(x0),3),"ymin":round(Y(y1),3),"ymax":round(Y(y0),3)}
data={"scale":S,"outline":outline,"holes":[[round(X(px),2),round(Y(py),2),d] for px,py,d in holes],
 "sensors":[[round(X(px),2),round(Y(py),2)] for px,py in sens],
 "r330":[[round(X(px),2),round(Y(py-144/2-21),2)] for px,py in sens],
 "r10k":[[round(X(MOD[0]+(k-7.5)*35.6),2),round(Y(MOD[1]),2)] for k in range(16)],
 "module":[round(X(MOD[0]),2),round(Y(MOD[1]),2)],"j1":[round(X(J1[0]),2),round(Y(J1[1]),2)],
 "led":[round(X(LED[0]),2),round(Y(LED[1]),2)],"pwrR":[round(X(PWR_R[0]-8),2),round(Y(PWR_R[1]),2)],
 "pads":pads,"tex":tex}
json.dump(data,open(OUT+"lfr.json","w"),separators=(",",":"))
print("tex",tex,"sensors",data["sensors"][:3],"module",data["module"])
