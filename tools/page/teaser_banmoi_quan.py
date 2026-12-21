"""Teaser tính năng mới trong bản cập nhật lớn (không lộ hình bản mới): bài, tin, reel.
Chạy: python3 tools/page/teaser_giaodien_doan.py <nguồn có cu_1.png, cu_2.png, cu/*.jpg> <ra> [--reel]"""
import sys,os,glob,shutil,subprocess
import daily as D
from daily import *
import announce as A
import teaser_giaodien as T
import teaser_giaodien_bimat as B
FPS=24; DUR=9.0; W,H=1080,1920
OPT=["Quán trong nhà rộng hơn","Nâng cấp quán","Mở quán thứ hai","Khách đặc biệt ghé"]
def opts(im,y0,gap,w,h,sz,n=4,alpha=None):
    th=THEMES["do"]
    for i in range(n):
        gold=i==3; pill(im,540,y0+i*gap,w,h,OPT[i],sz,{**th,"btn":GOLD if gold else LCR,"btnfg":INK})
def post(src,out):
    bg=B.veil(Image.open(src+"/cu_1.png").convert("RGB").resize((1080,1920)).crop((0,285,1080,1635)),16,110)
    bg.alpha_composite(awning(1080,90,12),(0,0))
    shadow_text(bg,(540,225),"Bản cập nhật lớn",92,LCR,INK,7); shadow_text(bg,(540,330),"có gì mới?",92,GOLD,INK,7)
    opts(bg,520,150,640,100,44)
    draw_text(bg,(540,1190),"Không chỉ đổi giao diện, game còn nhiều thứ mới.",38,LCR,anchor="mm")
    draw_text(bg,(540,1260),"Bạn mong chờ điều gì nhất? Bình luận nhé",32,GOLD,anchor="mm")
    bg.convert("RGB").save(out+"/bai-moi-quan.png")
def story(src,out):
    bg=B.veil(Image.open(src+"/cu_2.png").convert("RGB").resize((W,H)),18,110); bg.alpha_composite(awning(W,100,12),(0,0))
    shadow_text(bg,(540,400),"Bản cập nhật lớn",96,LCR,INK,7); shadow_text(bg,(540,515),"có gì mới?",96,GOLD,INK,7)
    opts(bg,1100,0,0,0,0,n=0)
    bg.alpha_composite(A.text_card("Bạn mong chờ điều gì nhất? Bình chọn bằng nhãn dán!",1.0),(0,0)); bg.convert("RGB").save(out+"/tin-moi-quan.png")
def reel(src,out):
    th=THEMES["do"]; n=int(FPS*DUR); fc=sorted(glob.glob(src+"/cu/*.jpg")); tmp=out+"/frames_mq"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    for i in range(n):
        t=i/FPS; base=Image.open(fc[min(i,len(fc)-1)]).convert("RGB"); p=T.ease(t/1.6)
        im=B.veil(base,0.1+p*18,int(p*110))
        im.alpha_composite(awning(W,100,12),(0,0))
        a=T.ease((t-0.5)/0.6)
        L=Image.new("RGBA",(W,H),(0,0,0,0)); shadow_text(L,(540,430),"Bản cập nhật lớn",96,LCR,INK,7); shadow_text(L,(540,545),"có gì mới?",96,GOLD,INK,7)
        L.putalpha(L.getchannel("A").point(lambda v:int(v*a))); im.alpha_composite(L,(0,0))
        for k in range(4):
            s=T.ease((t-(2.0+k*1.1))/0.45)
            if s<=0: continue
            Lk=Image.new("RGBA",(W,H),(0,0,0,0)); y=760+k*150; pill(Lk,540,y,640,100,OPT[k],44,{**th,"btn":GOLD if k==3 else LCR,"btnfg":INK})
            Lk.putalpha(Lk.getchannel("A").point(lambda v:int(v*s))); im.alpha_composite(Lk,(0,int((1-s)*30)))
        if t>=7.0: im.alpha_composite(A.text_card("Sắp ra mắt trong bản cập nhật tới.",A.fade(t-7.0,DUR-7.0,.4,.01)),(0,0))
        im.convert("RGB").save(f"{tmp}/{i:04d}.jpg",quality=92)
    lofi(out+"/nhac_mq.wav",int(DUR)+1,47,18.0)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",out+"/nhac_mq.wav","-af",f"afade=t=out:st={DUR-1.2}:d=1.2","-t",str(DUR),"-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",out+"/reel-moi-quan.mp4"],check=True)
if __name__=="__main__":
    src,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True); post(src,out); story(src,out)
    if "--reel" in sys.argv: reel(src,out)
    print("ok")
