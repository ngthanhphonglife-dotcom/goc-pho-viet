"""Bộ truyền thông "Bản 1.16 đã có" (cảnh quay thật từ bản dev, giờ game 19:00): bài, tin, reel.
Quay: tools/page/demo_capture.spec.ts.txt với HOUR=18.6, boot có xmas:true (xem demo_banmoi.py). Chạy: python3 demo_dem.py <src có street.mp4> <ra>"""
import sys,os,shutil,subprocess
import daily as D
from daily import *
import announce as A
import teaser_giaodien as T
import demo_banmoi as M
FPS=24; W,H=1080,1920; DUR=13.5
def onebox(txt):
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    d.rounded_rectangle([50,275,W-50,405],36,fill=INK+(165,)); shadow_text(L,(540,342),txt,60,GOLD,INK,5); return L
def still(src,out,t):
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(t),"-i",src+"/street.mp4","-frames:v","1","-q:v","2",out],check=True)
def reel(src,out):
    n=int(FPS*DUR); fs=M.frames(src,"street",1,n,out); tmp=out+"/frames_116"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    aw=awning(W,100,12);     t1=onebox("Bản 1.16 đã có"); t3=M.titlebox("Cập nhật 1.16","đã có trên App Store")
    segs=[(4.4,6.9,"Đặt đồ trang trí: báo rõ khi thiếu giấy phép."),(7.1,9.4,"Khách đi một chiều quanh xe, hết kẹt."),(9.6,11.4,"Bớt đèn giao thông thừa trên phố.")]
    for i in range(n):
        t=i/FPS; im=Image.open(fs[min(i,len(fs)-1)]).convert("RGBA").resize((W,H))
        a1=T.ease((t-0.3)/0.5)*(1-T.ease((t-4.2)/0.4)); a3=T.ease((t-11.6)/0.5)*(1-T.ease((t-(DUR-0.6))/0.5))
        if a1>0: im.alpha_composite(M.fadeL(t1,a1),(0,0))
        if a3>0: im.alpha_composite(M.fadeL(t3,a3),(0,0))
        im.alpha_composite(aw,(0,0))
        for s0,s1,txt in segs:
            if s0<=t<s1: im.alpha_composite(A.text_card(txt,A.fade(t-s0,s1-s0,.4,.4)),(0,0))
        im.convert("RGB").save(f"{tmp}/{i:04d}.jpg",quality=92)
    lofi(out+"/nhac_116.wav",int(DUR)+1,83,16.0)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",out+"/nhac_116.wav","-af",f"afade=t=out:st={DUR-1.2}:d=1.2","-t",str(DUR),"-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",out+"/reel-116.mp4"],check=True)
def post_story(src,out):
    still(src,out+"/_f1.jpg",4.0); f=Image.open(out+"/_f1.jpg").convert("RGBA").resize((W,H))
    p=f.crop((0,285,1080,1635)); p.alpha_composite(awning(1080,90,12),(0,0)); L=Image.new("RGBA",(1080,1350),(0,0,0,0)); d=ImageDraw.Draw(L)
    d.rounded_rectangle([40,105,1040,200],34,fill=INK+(165,)); shadow_text(L,(540,152),"Bản 1.16 đã có",68,GOLD,INK,6); p.alpha_composite(L)
    draw_text(p,(540,1250),"Cập nhật 1.16 đã có trên App Store",38,LCR,anchor="mm"); p.convert("RGB").save(out+"/bai-116.png")
    s=f.copy(); s.alpha_composite(awning(W,100,12),(0,0)); s.alpha_composite(onebox("Bản 1.16 đã có"),(0,0))
    s.alpha_composite(A.text_card("Khách đi một chiều quanh xe, hết kẹt.",1.0),(0,0)); s.convert("RGB").save(out+"/tin-116.png")
if __name__=="__main__":
    src,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True); post_story(src,out); reel(src,out); print("ok")
