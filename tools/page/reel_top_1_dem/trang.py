# Xoá mặt trăng bị mảng xám (lỗi game, sửa ở 1.16)
import cv2,glob,numpy as np
m=np.zeros((110,150),np.uint8); cv2.ellipse(m,(75,57),(68,46),0,0,360,255,-1)
for f in sorted(glob.glob('clipM/*.jpg')):
    a=cv2.imread(f); c=a[142:252,752:902]; a[142:252,752:902]=cv2.inpaint(c,m,5,cv2.INPAINT_TELEA); cv2.imwrite(f,a,[1,95])
