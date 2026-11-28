import json,struct,io,numpy as np
from PIL import Image
def load(path):
    b=open(path,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);off=20+l+8;binb=b[off:]
    return j,binb
def acc(j,binb,i):
    a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    dt={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1',5122:'<i2',5120:'i1'}[a['componentType']]
    st=bv.get('byteStride',0);o=bv.get('byteOffset',0)+a.get('byteOffset',0);sz=np.dtype(dt).itemsize
    if st and st!=n*sz:
        arr=np.frombuffer(binb,dtype='u1',count=st*a['count'],offset=o).reshape(a['count'],st)[:,:n*sz].copy().view(dt).reshape(a['count'],n)
    else: arr=np.frombuffer(binb,dtype=dt,count=a['count']*n,offset=o).reshape(a['count'],n)
    return arr
def tex(j,binb,i=0):
    im=j['images'][i];bv=j['bufferViews'][im['bufferView']];o=bv.get('byteOffset',0)
    return Image.open(io.BytesIO(binb[o:o+bv['byteLength']]))
