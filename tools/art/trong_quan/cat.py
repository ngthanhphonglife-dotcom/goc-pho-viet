import cv2,numpy as np,os,json
os.makedirs('out',exist_ok=True)
def cut(im,bottom=True,thr=236):
    """tách nền trắng: chỉ xoá phần trắng nối với mép (bỏ mép dưới nếu bottom=False), viền mềm."""
    h,w=im.shape[:2];mn=im.min(-1).astype(np.int16);sat=im.max(-1).astype(np.int16)-mn
    m=((mn>=thr)&(sat<=14)).astype(np.uint8)
    n,lab=cv2.connectedComponents(m,connectivity=4)
    e=set(lab[0])|set(lab[:,0])|set(lab[:,-1])|(set(lab[-1]) if bottom else set());e.discard(0)
    bg=np.isin(lab,list(e)).astype(np.uint8)
    fg=1-bg;n,l2,st,_=cv2.connectedComponentsWithStats(fg);keep=np.zeros(n,bool)
    for i in range(1,n): keep[i]=st[i][4]>400
    fg=keep[l2].astype(np.uint8)
    fg=cv2.erode(fg,np.ones((3,3),np.uint8))
    a=cv2.GaussianBlur((fg*255).astype(np.uint8),(0,0),.9)
    # khử viền trắng: lấy màu bên trong cho dải mép
    core=cv2.erode(fg,np.ones((5,5),np.uint8));inv=((core==0)).astype(np.uint8)
    d,idx=cv2.distanceTransformWithLabels(inv,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.where(core==1);lut=np.zeros((idx.max()+1,3),np.uint8);lut[idx[ys,xs]]=im[ys,xs]
    band=(d>0)&(d<=6)&(im.min(-1)>120);o=im.copy();o[band]=lut[idx][band]
    return np.dstack([o,a])
def trim(r):
    ys,xs=np.where(r[...,3]>12);return r[ys.min():ys.max()+1,xs.min():xs.max()+1]
S={}
for f,off in(('k1.png',0),('k2.png',8)):
    im=cv2.imread(f)
    for r,(y0,y1) in enumerate(((0,703),(765,1408))):
        for c in range(4):
            x=cut(im[y0:y1,c*672:c*672+672],False);x=trim(x);k=off+r*4+c+1;cv2.imwrite(f'out/kh{k}.png',x);S[k]=x.shape[:2]
im=cv2.imread('do.png');r=cut(im);n,lab,st,_=cv2.connectedComponentsWithStats((cv2.dilate(r[...,3],np.ones((9,9)))>12).astype(np.uint8))
B=sorted([st[i] for i in range(1,n) if st[i][4]>3000],key=lambda b:(b[1]>380,b[0]));print(len(B))
for nme,(x,y,w,h,_) in zip(['mayepha','giaphin','kely','thungda','tubanh','bepam','mamrong','mamvuong','siro','thungrac'],B): cv2.imwrite(f'out/{nme}.png',trim(r[y:y+h,x:x+w]))
print(S)
