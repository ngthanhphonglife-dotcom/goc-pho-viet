import cv2,numpy as np
D='public/art/street2d/'
need=dict(h7=1.68,h6=1.54,h1=1.39,congan=1.25,h9=1.18,h13=1.17,h5=1.16,cho=1.14)
for n,k in need.items():
    o=cv2.imread(D+n+'.png',-1);s=cv2.imread(n+'.png',-1);f=min(2,k*1.06);W,H=round(o.shape[1]*f),round(o.shape[0]*f)
    s=cv2.resize(s,(W,H),interpolation=cv2.INTER_AREA);b=cv2.resize(o,(W,H),interpolation=cv2.INTER_CUBIC)
    m=(b[...,3:]>200).astype(np.float32);g=lambda x:cv2.GaussianBlur(x,(0,0),9)
    w=g(m)[...,None]+1e-3;S=s[...,:3].astype(np.float32);B=b[...,:3].astype(np.float32)
    S=S+(g(B*m)-g(S*m))/w                     # giữ đúng mảng màu gốc
    S=S*.88+B*.12                             # chừa chút vân giấy
    out=np.dstack([np.clip(S,0,255),b[...,3]]).astype(np.uint8);out[b[...,3]==0]=0
    cv2.imwrite('f_'+n+'.png',out);print(n,o.shape[1::-1],'->',(W,H))
a=[]
for n in('h7','congan','h13'):
    i=cv2.imread('f_'+n+'.png',-1);o=cv2.resize(cv2.imread(D+n+'.png',-1),i.shape[1::-1])
    for x in(o,i):
        A=x[...,3:]/255.;q=(x[...,:3]*A+255*(1-A)).astype(np.uint8);a.append(cv2.copyMakeBorder(q,0,1000-q.shape[0] if q.shape[0]<1000 else 0,0,600-q.shape[1] if q.shape[1]<600 else 0,cv2.BORDER_CONSTANT,value=(255,255,255))[:1000,:600])
cv2.imwrite('f_cmp.png',np.hstack(a))
