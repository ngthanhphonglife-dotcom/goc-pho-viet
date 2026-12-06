"""Video 10 giây (1080x1920) báo Góc Phố Việt lên bảng xếp hạng trả phí, từ 2 ảnh chụp màn hình thật.
Chạy: python3 tools/page/xephang_video.py <thư-mục-đầu-ra> [ngày dd/mm/yyyy]"""
import sys,os,subprocess,shutil,math
import daily as D
from daily import *
A="/mnt/user-data/attachments/3d12f1c0-8520-53dd-b655-b6d611d63cd9/"
FPS=20; DUR=10.0
S=[("39300fb6-image.png",(404,200,666,462),"HẠNG 1","Mô Phỏng · Trả phí"),("bd2a8d0e-image.png",(699,215,961,477),"HẠNG 2","Mọi trò chơi · Trả phí")]
def crop(f,box,s):
    im=Image.open(A+f).convert("RGB").crop(box); im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS)
    c=Image.new("RGBA",(im.width+30,im.height+30),(0,0,0,0)); d=ImageDraw.Draw(c)
    d.rounded_rectangle([18,22,im.width+16,im.height+22],30,fill=INK+(255,))
    m=Image.new("L",im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,im.width-1,im.height-1],30,fill=255); c.paste(im,(0,0),m); return c
def txt(t,sz,col,sh=True):
    l=Image.new("RGBA",(1000,sz*2),(0,0,0,0))
    if sh: shadow_text(l,(500,sz),t,sz,col,INK,max(3,sz//14))
    else: draw_text(l,(500,sz),t,sz,col,anchor="mm")
    return l
def put(im,l,cx,cy,a=1.0,sc=1.0,dx=0):
    if a<=0: return
    if sc!=1.0: l=l.resize((max(1,int(l.width*sc)),max(1,int(l.height*sc))),Image.LANCZOS)
    if a<1.0: l=l.copy(); l.putalpha(l.getchannel("A").point(lambda v:int(v*a)))
    im.alpha_composite(l,(int(cx-l.width/2+dx),int(cy-l.height/2)))
def ease(x): x=min(1,max(0,x)); return 1-(1-x)**3
def pop(x): x=min(1,max(0,x)); c=1.70158; return 1+(c+1)*(x-1)**3+c*(x-1)**2
def main(out,date="06/12/2026"):
    os.makedirs(out,exist_ok=True); tmp=out+"/frames"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    W,H=1080,1920; th=THEMES["do"]; bg=band(W,H,th); bg.alpha_composite(awning(W,110,12),(0,0))
    thank=txt("Cảm ơn bạn!",110,LCR); sub=[txt(s,50,GOLD) for s in ("Góc Phố Việt lên bảng xếp hạng","trả phí trên App Store")]
    big=[crop(*s[:2],2.2) for s in S]; small=[crop(*s[:2],1.5) for s in S]
    rk=[txt(s[2],110,LCR) for s in S]; lb=[txt(s[3],44,LCR,False) for s in S]; rk_s=[txt(s[2],72,LCR) for s in S]; lb_s=[txt(s[3],30,LCR,False) for s in S]
    note=txt("Bảng xếp hạng App Store Việt Nam, ảnh chụp ngày "+date,28,LCR,False)
    cta=Image.new("RGBA",(1000,140),(0,0,0,0)); pill(cta,500,70,700,100,"Tải về trên App Store",40,{**th,"btn":GOLD,"btnfg":INK})
    n=int(FPS*DUR)
    for i in range(n):
        t=i/FPS; im=bg.copy()
        put(im,thank,540,360,sc=pop(t/0.8)*(1 if t<7.0 else 1),a=min(1,t/0.3))
        for k,s in enumerate(sub): put(im,s,540,480+k*64,a=ease((t-0.6-k*0.2)/0.6))
        if t<7.0:
            for k,(a0,a1) in enumerate(((1.4,4.2),(4.2,7.0))):
                if a0<=t<a1+0.01:
                    tin=ease((t-a0)/0.7); tout=ease((t-(a1-0.5))/0.5) if t>a1-0.5 else 0
                    if k==1 and t<a0+0.7: pass
                    dx=(1-tin)*700*(1 if k==1 else -1)+tout*-700; al=min(tin,1-tout)
                    put(im,big[k],540,950,a=al,dx=dx)
                    put(im,rk[k],540,1360,a=ease((t-a0-0.5)/0.4),sc=pop((t-a0-0.5)/0.5)); put(im,lb[k],540,1450,a=ease((t-a0-0.9)/0.5))
        else:
            u=t-7.0
            for k in range(2):
                put(im,small[k],540-(222 if k==0 else -222)*-1 if False else (330 if k==0 else 750),880,a=ease((u-0.2*k)/0.6),sc=1.0)
                put(im,rk_s[k],330 if k==0 else 750,1170,a=ease((u-0.4-0.2*k)/0.5),sc=pop((u-0.4-0.2*k)/0.5))
                put(im,lb_s[k],330 if k==0 else 750,1245,a=ease((u-0.7-0.2*k)/0.5))
            put(im,note,540,1330,a=ease((u-1.1)/0.6)); put(im,cta,540,1480,a=ease((u-1.4)/0.5),sc=0.9+0.1*pop((u-1.4)/0.6))
        im.convert("RGB").save(f"{tmp}/{i:04d}.jpg",quality=90)
    lofi(out+"/nhac.wav",int(DUR),77,16.0)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",out+"/nhac.wav","-shortest","-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",out+"/xep-hang.mp4"],check=True)
    print(out+"/xep-hang.mp4")
if __name__=="__main__": main(sys.argv[1] if len(sys.argv)>1 else OUT+"/xh-video",*sys.argv[2:3])
