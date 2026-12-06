"""Bài đăng: Góc Phố Việt lên bảng xếp hạng trả phí của App Store Việt Nam (từ 2 ảnh chụp màn hình thật)."""
import sys,os
import daily as D
from daily import *
A="/mnt/user-data/attachments/3d12f1c0-8520-53dd-b655-b6d611d63cd9/"
def crop(f,box,s=1.75):
    im=Image.open(A+f).convert("RGB").crop(box); return im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS)
S=[("59c05b4c-image.png",(993,205,1255,436),"HẠNG 3","Mô Phỏng · Trả phí"),("2a705eb1-image.png",(1287,711,1549,942),"HẠNG 14","Mọi trò chơi · Trả phí")]; DATE="05/12/2026"
if os.environ.get("XH")=="2":
    S=[("9f4fbdf6-image.png",(404,200,666,462),"HẠNG 1","Mô Phỏng · Trả phí"),("f3918b45-image.png",(699,215,961,477),"HẠNG 2","Mọi trò chơi · Trả phí")]; DATE="06/12/2026"
def main(out):
    W,H=1080,1350; th=THEMES["do"]; im=band(W,H,th)
    im.alpha_composite(awning(W,110,12),(0,0))
    shadow_text(im,(W//2,225),"Cảm ơn bạn!",100,LCR,INK,7)
    L=wrap("Góc Phố Việt lên bảng xếp hạng trả phí trên App Store Việt Nam",46,W-160)
    lines(im,L,W//2,330,46,GOLD,60)
    c1=crop(S[0][0],S[0][1]); c2=crop(S[1][0],S[1][1])
    w,h=c1.size; gap=40; x0=(W-2*w-gap)//2; y=470
    for k,(c,rk,lab) in enumerate(((c1,S[0][2],S[0][3]),(c2,S[1][2],S[1][3]))):
        x=x0+k*(w+gap)
        d=ImageDraw.Draw(im); d.rounded_rectangle([x+8,y+10,x+w+8,y+h+10],26,fill=INK+(255,))
        m=Image.new("L",c.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,w-1,h-1],26,fill=255); im.paste(c,(x,y),m)
        shadow_text(im,(x+w//2,y+h+75),rk,76,LCR,INK,6); draw_text(im,(x+w//2,y+h+140),lab,32,LCR,anchor="mm")
    draw_text(im,(W//2,y+h+215),"Bảng xếp hạng App Store Việt Nam, ảnh chụp ngày "+DATE,26,LCR,anchor="mm")
    pill(im,W//2,H-120,640,96,"Tải về trên App Store",38,{**th,"btn":GOLD,"btnfg":INK})
    im.convert("RGB").save(out); print(out)
if __name__=="__main__": main(sys.argv[1] if len(sys.argv)>1 else OUT+"/xep-hang.png")
