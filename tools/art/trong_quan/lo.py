import cv2,numpy as np
def holes(n,thr,area):
    p=f'out/{n}.png';im=cv2.imread(p,-1);b=im[...,:3].astype(np.int16);m=((b.min(-1)>=thr)&(b.max(-1)-b.min(-1)<=8)&(im[...,3]>120)).astype(np.uint8)
    k,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=4);kill=np.zeros(m.shape,np.uint8);c=[]
    for i in range(1,k):
        if st[i][4]>=area: kill[lab==i]=1;c.append(int(st[i][4]))
    near=cv2.dilate(kill,np.ones((3,3)))&(b.min(-1)>=thr-22).astype(np.uint8)
    a=im[...,3];a[(kill|near)>0]=0;im[...,3]=a;cv2.imwrite(p,im);print(n,c)
for n in ['mayepha','giaphin','bepam','thungrac']: holes(n,247,25)
for i in range(1,17): holes(f'kh{i}',251,30)
