import zipfile, re, numpy as np, sys, json
def load(path):
    z=zipfile.ZipFile(path); xml=z.read("3D/Objects/object_1.model").decode()
    out={}
    for m in re.finditer(r'<object id="(\d+)"[^>]*>(.*?)</object>', xml, re.S):
        oid=int(m.group(1)); body=m.group(2)
        v=np.array(re.findall(r'<vertex x="([-\d.e]+)" y="([-\d.e]+)" z="([-\d.e]+)"',body),dtype=np.float32)
        t=np.array(re.findall(r'<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"',body),dtype=np.int32)
        out[oid]=(v,t)
    return out
if __name__=="__main__":
    for f in sys.argv[1:]:
        for oid,(v,t) in load(f).items():
            print(f.split('/')[-1], oid, "verts",len(v),"tris",len(t),"min",v.min(0).round(2),"max",v.max(0).round(2))
