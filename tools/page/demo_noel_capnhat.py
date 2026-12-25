"""Bộ truyền thông "Giáng sinh an lành" (cảnh quay thật từ bản dev, giờ game 19:00): bài, tin, reel.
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
    n=int(FPS*DUR); fs=M.frames(src,"street",0.3,n,out); tmp=out+"/frames_noel2"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    aw=awning(W,100,12);     t1=onebox("Giáng sinh an lành"); t3=M.titlebox("Bản cập nhật mới","sắp ra mắt trên App Store")
    segs=[(4.4,6.8,"Chúc bạn một đêm Noel ấm áp."),(7.0,9.6,"Bản cập nhật mới: phố vẽ lại bằng tranh chibi, sống động hơn."),(9.8,11.6,"Thêm quán thứ hai, khách đặc biệt, quà Giáng sinh.")]
    for i in range(n):
        t=i/FPS; im=Image.open(fs[min(i,len(fs)-1)]).convert("RGBA").resize((W,H))
        a1=T.ease((t-0.3)/0.5)*(1-T.ease((t-4.2)/0.4)); a3=T.ease((t-11.8)/0.5)*(1-T.ease((t-(DUR-0.6))/0.5))
        if a1>0: im.alpha_composite(M.fadeL(t1,a1),(0,0))
        if a3>0: im.alpha_composite(M.fadeL(t3,a3),(0,0))
        im.alpha_composite(aw,(0,0))
        for s0,s1,txt in segs:
            if s0<=t<s1: im.alpha_composite(A.text_card(txt,A.fade(t-s0,s1-s0,.4,.4)),(0,0))
        im.convert("RGB").save(f"{tmp}/{i:04d}.jpg",quality=92)
    lofi(out+"/nhac_noel2.wav",int(DUR)+1,78,12.0)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",out+"/nhac_noel2.wav","-af",f"afade=t=out:st={DUR-1.2}:d=1.2","-t",str(DUR),"-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",out+"/reel-noel-capnhat.mp4"],check=True)
def post_story(src,out):
    still(src,out+"/_f1.jpg",6.0); f=Image.open(out+"/_f1.jpg").convert("RGBA").resize((W,H))
    p=f.crop((0,285,1080,1635)); p.alpha_composite(awning(1080,90,12),(0,0)); L=Image.new("RGBA",(1080,1350),(0,0,0,0)); d=ImageDraw.Draw(L)
    d.rounded_rectangle([40,105,1040,200],34,fill=INK+(165,)); shadow_text(L,(540,152),"Giáng sinh an lành",68,GOLD,INK,6); p.alpha_composite(L)
    L2=Image.new("RGBA",(1080,1350),(0,0,0,0)); d2=ImageDraw.Draw(L2); d2.rounded_rectangle([40,1090,1040,1290],34,fill=INK+(165,)); shadow_text(L2,(540,1148),"Bản cập nhật mới",72,GOLD,INK,6); shadow_text(L2,(540,1232),"sắp ra mắt trên App Store",52,LCR,INK,5); p.alpha_composite(L2); p.convert("RGB").save(out+"/bai-noel-capnhat.png")
    s=f.copy(); s.alpha_composite(awning(W,100,12),(0,0)); s.alpha_composite(onebox("Giáng sinh an lành"),(0,0))
    s.alpha_composite(A.text_card("Bản cập nhật mới: phố vẽ lại bằng tranh chibi, thêm quán thứ hai, khách đặc biệt, quà Giáng sinh.",1.0),(0,0)); s.convert("RGB").save(out+"/tin-noel-capnhat.png")
if __name__=="__main__":
    src,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True); post_story(src,out); reel(src,out); print("ok")
