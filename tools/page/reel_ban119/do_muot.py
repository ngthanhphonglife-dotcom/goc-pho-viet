import sys,numpy as np
from PIL import Image
d,n=sys.argv[1],int(sys.argv[2])
p=None;e=[]
for i in range(n):
    a=np.asarray(Image.open(f'{d}/{i:03d}.jpg').convert('L').resize((270,480),Image.BILINEAR)).astype(np.int16)
    if p is not None: e.append(np.abs(a-p).mean())
    p=a
e=np.array(e); print(d[-1],'tb %.2f max %.2f'%(e.mean(),e.max()))
for i in range(2,len(e)-2):
    m=np.median(np.r_[e[max(0,i-4):i],e[i+1:i+5]])
    if e[i]>m+.8 and e[i]>1.6*m or e[i]<.4*m and m>1: print('  khung',i+1,'%.2f so với %.2f'%(e[i],m))
