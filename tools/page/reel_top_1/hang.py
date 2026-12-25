# Cắt hàng thật từ ảnh App Store 24/12; làm mờ tên và biểu tượng game khác
import cv2, numpy as np
im=cv2.imread('/mnt/user-data/uploads/b10f8531-image.png')
for i in range(8):
    c=692+246*i
    r=im[c-108:c+108, 44:1276].copy()
    if i==0: r=r[:, :770]
    else:
        p=r[8:208,8:212].copy(); r[8:208,8:212]=255
        s=cv2.resize(cv2.resize(p[8:192,8:194],(4,4),interpolation=cv2.INTER_AREA),(186,184),interpolation=cv2.INTER_CUBIC)
        m=np.zeros((184,186),np.uint8); k=42
        cv2.rectangle(m,(k,0),(185-k,183),255,-1); cv2.rectangle(m,(0,k),(185,183-k),255,-1)
        for x in (k,185-k):
            for y in (k,183-k): cv2.circle(m,(x,y),k,255,-1,cv2.LINE_AA)
        a=(m/255.)[...,None]; d=r[16:200,16:202]; d[:]=(s*a+d*(1-a)).astype(np.uint8)
        q=r[:,290:]; q[:]=cv2.GaussianBlur(cv2.resize(cv2.resize(q,(16,9),interpolation=cv2.INTER_AREA),(q.shape[1],q.shape[0]),interpolation=cv2.INTER_CUBIC),(0,0),14,borderType=cv2.BORDER_REPLICATE)
    cv2.imwrite(f'assets/h{i+1}.png',r); print(i,r.shape)
