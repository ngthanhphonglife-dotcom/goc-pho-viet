import cv2,numpy as np
import json,sys
D,SR,OUT=sys.argv[1:4]   # tranh gốc đủ phần, tranh đã phóng 2 lần, thư mục ra
need={q['file'][:-4]:q['w']*.925 for l in json.load(open('public/art/world/layers.json'))['layers'] if l['name']=='main' for q in l.get('sprites',[])}
need={n:need[n] for n in sys.argv[4:]}
for n,k in need.items():
    o=cv2.imread(D+n+'.png',-1);s=cv2.imread(SR+n+'.png',-1);f=max(1,min(2,k/o.shape[1]*1.06));W,H=round(o.shape[1]*f),round(o.shape[0]*f)
    s=cv2.resize(s,(W,H),interpolation=cv2.INTER_AREA);b=cv2.resize(o,(W,H),interpolation=cv2.INTER_CUBIC)
    m=(b[...,3:]>200).astype(np.float32);g=lambda x:cv2.GaussianBlur(x,(0,0),9)
    w=g(m)[...,None]+1e-3;S=s[...,:3].astype(np.float32);B=b[...,:3].astype(np.float32)
    S=S+(g(B*m)-g(S*m))/w                     # giữ đúng mảng màu gốc
    S=S*.88+B*.12                             # chừa chút vân giấy
    out=np.dstack([np.clip(S,0,255),b[...,3]]).astype(np.uint8);out[b[...,3]==0]=0
    cv2.imwrite(OUT+n+'.png',out);print(n,o.shape[1::-1],'->',(W,H))
