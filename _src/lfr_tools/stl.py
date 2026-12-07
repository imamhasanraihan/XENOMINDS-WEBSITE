import numpy as np, struct, sys
def load(p):
    b=open(p,'rb').read()
    if b[:5]==b'solid' and b'facet' in b[:400]:
        import re
        v=np.array(re.findall(rb'vertex\s+(\S+)\s+(\S+)\s+(\S+)',b),dtype=np.float32).reshape(-1,3,3); return v
    n=struct.unpack('<I',b[80:84])[0]
    a=np.frombuffer(b[84:84+n*50],dtype=np.dtype([('n','<f4',3),('v','<f4',(3,3)),('a','<u2')]))
    return a['v'].copy()
if __name__=="__main__":
    for p in sys.argv[1:]:
        v=load(p).reshape(-1,3); print(p.split('/')[-1], len(v)//3,"tris min",v.min(0).round(2),"max",v.max(0).round(2))
