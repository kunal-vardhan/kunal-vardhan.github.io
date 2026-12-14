# Post-process the linear render with Intel Open Image Denoise, then encode for the web.
import oidn,sys,numpy as np
from PIL import Image
k=sys.argv[1]
im=Image.open('/tmp/'+k+'.png')
a=np.asarray(im.convert("RGB"),np.float32)/255
a=np.ascontiguousarray(a**2.2)
out=np.empty_like(a)
d=oidn.NewDevice();oidn.CommitDevice(d)
f=oidn.NewFilter(d,'RT')
for n,b in [('color',a),('output',out)]:oidn.SetSharedFilterImage(f,n,b,oidn.FORMAT_FLOAT3,*im.size)
oidn.CommitFilter(f);oidn.ExecuteFilter(f)
result=Image.fromarray(np.uint8(np.clip(out,0,1)**(1/2.2)*255))
result.putalpha(im.getchannel('A'))
result.save('studio/'+k+'.webp',quality=94,method=6)
oidn.ReleaseFilter(f);oidn.ReleaseDevice(d)
