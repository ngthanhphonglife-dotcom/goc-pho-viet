"""Bộ truyền thông "Phố Hiên Nhà về đêm" (cảnh quay thật từ bản dev, giờ game 19:00): bài, tin, reel.
Quay: tools/page/demo_capture.spec.ts.txt với HOUR=19 (xem demo_banmoi.py). Chạy: python3 demo_dem.py <src có street.mp4> <ra>"""
import sys,os,shutil,subprocess
import daily as D
from daily import *
import announce as A
import teaser_giaodien as T
import demo_banmoi as M
FPS=24; W,H=1080,1920; DUR=13.0
def still(src,out,t):
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(t),"-i",src+"/street.mp4","-frames:v","1","-q:v","2",out],check=True)
def reel(src,out):
    n=int(FPS*DUR); fs=M.frames(src,"street",1,n,out); tmp=out+"/frames_dem"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    aw=awning(W,100,12); chip=T.chip("PHỐ VỀ ĐÊM",True)
    t1=M.titlebox("Phố Hiên Nhà","về đêm"); t3=M.titlebox("Sắp ra mắt","trong bản cập nhật tới")
    segs=[(1.4,5.6,"Trời tối dần, trăng sao lên, quầy sáng đèn."),(6.0,10.0,"Xe cộ và người đi bộ vẫn tấp nập trên phố.")]
    for i in range(n):
        t=i/FPS; im=Image.open(fs[min(i,len(fs)-1)]).convert("RGBA").resize((W,H))
        a1=T.ease((t-0.3)/0.5)*(1-T.ease((t-10.2)/0.4)); a3=T.ease((t-10.6)/0.5)*(1-T.ease((t-(DUR-0.6))/0.5))
        if a1>0: im.alpha_composite(M.fadeL(t1,a1),(0,0))
        if a3>0: im.alpha_composite(M.fadeL(t3,a3),(0,0))
        im.alpha_composite(aw,(0,0)); im.alpha_composite(M.fadeL(chip,min(1,t/0.4)),(40,250))
        for s0,s1,txt in segs:
            if s0<=t<s1: im.alpha_composite(A.text_card(txt,A.fade(t-s0,s1-s0,.4,.4)),(0,0))
        im.convert("RGB").save(f"{tmp}/{i:04d}.jpg",quality=92)
    lofi(out+"/nhac_dem.wav",int(DUR)+1,83,16.0)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",out+"/nhac_dem.wav","-af",f"afade=t=out:st={DUR-1.2}:d=1.2","-t",str(DUR),"-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",out+"/reel-dem.mp4"],check=True)
def post_story(src,out):
    still(src,out+"/_f1.jpg",4.0); f=Image.open(out+"/_f1.jpg").convert("RGBA").resize((W,H))
    p=f.crop((0,285,1080,1635)); p.alpha_composite(awning(1080,90,12),(0,0)); L=Image.new("RGBA",(1080,1350),(0,0,0,0)); d=ImageDraw.Draw(L)
    d.rounded_rectangle([60,150,1020,400],36,fill=INK+(165,)); shadow_text(L,(540,235),"Phố Hiên Nhà",92,LCR,INK,7); shadow_text(L,(540,332),"về đêm",80,GOLD,INK,6); p.alpha_composite(L)
    draw_text(p,(540,1250),"Sắp ra mắt trong bản cập nhật tới",38,LCR,anchor="mm"); p.convert("RGB").save(out+"/bai-dem.png")
    s=f.copy(); s.alpha_composite(awning(W,100,12),(0,0)); s.alpha_composite(M.titlebox("Phố Hiên Nhà","về đêm"),(0,0)); s.alpha_composite(M.fadeL(T.chip("PHỐ VỀ ĐÊM",True),1),(40,250))
    s.alpha_composite(A.text_card("Trời tối dần, trăng sao lên, quầy sáng đèn.",1.0),(0,0)); s.convert("RGB").save(out+"/tin-dem.png")
if __name__=="__main__":
    src,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True); post_story(src,out); reel(src,out); print("ok")
