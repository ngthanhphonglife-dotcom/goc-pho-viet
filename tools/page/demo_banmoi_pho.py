"""Video demo bản mới chỉ cảnh ngoài phố (quay thật từ bản dev, xem demo_banmoi.py về cách quay).
Chạy: python3 tools/page/demo_banmoi_pho.py <src có street.mp4> <ra>"""
import sys,os,glob,shutil,subprocess
import daily as D
from daily import *
import announce as A
import teaser_giaodien as T
import demo_banmoi as M
FPS=24; W,H=1080,1920; DUR=13.0
def main(src,out):
    os.makedirs(out,exist_ok=True); n=int(FPS*DUR)
    fs=M.frames(src,"street",1,n,out); tmp=out+"/frames_pho"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    aw=awning(W,100,12); chip=T.chip("BẢN MỚI",True)
    t1=M.titlebox("Phố Hiên Nhà","bản cập nhật lớn"); t3=M.titlebox("Sắp ra mắt","trong bản cập nhật tới")
    segs=[(1.4,5.6,"Phố vẽ lại bằng tranh chibi: nhà, vỉa hè, xe và người đi bộ."),(6.0,10.0,"Xe có tài xế, người đi bộ mới, cả phố sống động hơn.")]
    for i in range(n):
        t=i/FPS; im=Image.open(fs[min(i,len(fs)-1)]).convert("RGBA").resize((W,H))
        a1=T.ease((t-0.3)/0.5)*(1-T.ease((t-10.2)/0.4)); a3=T.ease((t-10.6)/0.5)*(1-T.ease((t-(DUR-0.6))/0.5))
        if a1>0: im.alpha_composite(M.fadeL(t1,a1),(0,0))
        if a3>0: im.alpha_composite(M.fadeL(t3,a3),(0,0))
        im.alpha_composite(aw,(0,0)); im.alpha_composite(M.fadeL(chip,min(1,t/0.4)),(40,250))
        for s0,s1,txt in segs:
            if s0<=t<s1: im.alpha_composite(A.text_card(txt,A.fade(t-s0,s1-s0,.4,.4)),(0,0))
        im.convert("RGB").save(f"{tmp}/{i:04d}.jpg",quality=92)
    lofi(out+"/nhac_pho.wav",int(DUR)+1,71,18.0)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",out+"/nhac_pho.wav","-af",f"afade=t=out:st={DUR-1.2}:d=1.2","-t",str(DUR),"-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",out+"/demo-pho-moi.mp4"],check=True)
if __name__=="__main__": main(sys.argv[1],sys.argv[2]); print("ok")
