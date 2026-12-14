"""Teaser không lộ hình bản mới: chỉ dùng phố hiện tại, làm mờ dần + chữ "sắp thay áo mới".
Chạy: python3 tools/page/teaser_giaodien_bimat.py <thư-mục-nguồn(cu_1.png, cu_2.png, cu/*.jpg)> <ra> [--reel]"""
import sys,os,subprocess,shutil,glob
from PIL import ImageFilter
import daily as D
from daily import *
import announce as A
import teaser_giaodien as T
FPS=24; DUR=9.0; W,H=1080,1920
def veil(im,blur,dark):
    b=im.convert("RGB").filter(ImageFilter.GaussianBlur(blur)).convert("RGBA")
    b.alpha_composite(Image.new("RGBA",b.size,INK+(dark,))); return b
def post(src,out):
    th=THEMES["do"]; bg=veil(Image.open(src+"/cu_1.png").convert("RGB").resize((1080,1920)).crop((0,285,1080,1635)),16,110)
    bg.alpha_composite(awning(1080,90,12),(0,0))
    shadow_text(bg,(540,520),"Phố Hiên Nhà",96,LCR,INK,7); shadow_text(bg,(540,630),"sắp thay áo mới",76,GOLD,INK,6)
    pill(bg,540,760,360,84,"SẮP TỚI",40,{**th,"btn":GOLD,"btnfg":INK})
    for i,t in enumerate(["Nhà, vỉa hè, đường phố, xe và người đi bộ","đang được vẽ lại. Sắp ra mắt trong bản cập nhật tới."]):
        draw_text(bg,(540,900+i*52),t,36,LCR,anchor="mm")
    bg.convert("RGB").save(out+"/bai-bi-mat.png")
def story(src,out):
    th=THEMES["do"]; bg=veil(Image.open(src+"/cu_2.png").convert("RGB").resize((W,H)),18,110)
    bg.alpha_composite(awning(W,100,12),(0,0))
    shadow_text(bg,(540,620),"Phố Hiên Nhà",96,LCR,INK,7); shadow_text(bg,(540,735),"sắp thay áo mới",80,GOLD,INK,6)
    pill(bg,540,880,360,88,"SẮP TỚI",42,{**th,"btn":GOLD,"btnfg":INK})
    bg.alpha_composite(A.text_card("Cả khu phố đang được vẽ lại. Bạn đoán xem sẽ trông thế nào?",1.0),(0,0)); bg.convert("RGB").save(out+"/tin-bi-mat.png")
def reel(src,out):
    th=THEMES["do"]; n=int(FPS*DUR); fc=sorted(glob.glob(src+"/cu/*.jpg")); tmp=out+"/frames_bm"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    segs=[(3.2,5.6,"Phố Hiên Nhà đang được vẽ lại."),(5.6,7.6,"Một diện mạo mới cho cả khu phố."),(7.6,DUR,"Sắp ra mắt trong bản cập nhật tới.")]
    ti=T.title_layer(th); ch=T.chip("SẮP TỚI",True)
    for i in range(n):
        t=i/FPS; base=Image.open(fc[min(i,len(fc)-1)]).convert("RGB"); p=T.ease((t-1.5)/2.5)
        im=veil(base,0.1+p*18,int(p*110)) if p>0 else base.convert("RGBA")
        a=T.ease((t-3.0)/0.8)
        if a>0:
            L=T.title_layer(th); L.putalpha(L.getchannel("A").point(lambda v:int(v*a))); im.alpha_composite(L,(0,0))
            c=ch.copy(); c.putalpha(c.getchannel("A").point(lambda v:int(v*a))); im.alpha_composite(c,(40,455))
        for s0,s1,txt in segs:
            if s0<=t<s1: im.alpha_composite(A.text_card(txt,A.fade(t-s0,s1-s0,.5,.5 if s1<DUR else .01)),(0,0))
        im.convert("RGB").save(f"{tmp}/{i:04d}.jpg",quality=92)
    lofi(out+"/nhac_bm.wav",int(DUR)+1,31,17.0)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",out+"/nhac_bm.wav","-af",f"afade=t=out:st={DUR-1.2}:d=1.2","-t",str(DUR),"-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",out+"/reel-bi-mat.mp4"],check=True)
if __name__=="__main__":
    src,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True); post(src,out); story(src,out)
    if "--reel" in sys.argv: reel(src,out)
    print(out)
