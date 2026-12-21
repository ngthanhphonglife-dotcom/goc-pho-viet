"""Video demo bản mới (cảnh quay thật từ bản dev): phố -> quét vàng -> trong quán.
Cần 2 clip 24 fps: <src>/street.mp4, <src>/inside.mp4 (quay bằng tools/page/demo_capture.spec.ts.txt: chép vào tests/zz_demo.spec.ts rồi chạy SCENE=street|inside playwright, ghép ts.json bằng ffmpeg concat; không commit vào tests/).
Chạy: python3 tools/page/demo_banmoi.py <src> <ra>"""
import sys,os,glob,shutil,subprocess
import daily as D
from daily import *
import announce as A
import teaser_giaodien as T
FPS=24; W,H=1080,1920
S1=7.5; WIPE=0.8; DUR=16.5
def frames(src,name,start,cnt,out):
    d=f"{out}/fr_{name}"; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(start),"-i",f"{src}/{name}.mp4","-frames:v",str(cnt),"-q:v","2",d+"/%04d.jpg"],check=True)
    return sorted(glob.glob(d+"/*.jpg"))
def cover(im):
    # cảnh trong quán không phủ hết màn dọc (dải tối dưới đáy khi ẩn HUD): phóng 1.14 lần, giữ phần trên
    z=1.14; w,h=int(W*z),int(H*z); im=im.convert('RGBA').resize((w,h),Image.LANCZOS); x=(w-W)//2
    return im.crop((x,0,x+W,H))
def titlebox(l1,l2):
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    d.rounded_rectangle([60,390,W-60,620],36,fill=INK+(165,))
    shadow_text(L,(540,470),l1,84,LCR,INK,6); shadow_text(L,(540,560),l2,64,GOLD,INK,5); return L
def fadeL(L,a):
    L=L.copy(); L.putalpha(L.getchannel("A").point(lambda v:int(v*max(0,min(1,a))))); return L
def main(src,out):
    os.makedirs(out,exist_ok=True); n=int(FPS*DUR)
    fs=frames(src,"street",2,int(FPS*(S1+WIPE)),out); fi=frames(src,"inside",2,int(FPS*(DUR-S1+1)),out)
    tmp=out+"/frames_demo"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    aw=awning(W,100,12); chip=T.chip("BẢN MỚI",True)
    t1=titlebox("Phố Hiên Nhà","bản cập nhật lớn"); t2=titlebox("Trong quán","nhìn ngang, khách ngồi bàn"); t3=titlebox("Sắp ra mắt","trong bản cập nhật tới")
    segs=[(1.2,5.2,"Phố vẽ lại bằng tranh chibi: nhà, vỉa hè, xe và người đi bộ.")]
    for i in range(n):
        t=i/FPS
        if t<S1: im=Image.open(fs[min(i,len(fs)-1)]).convert("RGBA")
        else: im=Image.open(fi[min(i-int(S1*FPS),len(fi)-1)]).convert("RGBA")
        if S1<=t<S1+WIPE and True:   # quét vàng: nền mới hiện dần từ trái sang phải
            k=(t-S1)/WIPE; x=int(k*W); new=Image.open(fi[0]).convert("RGBA"); old=Image.open(fs[min(i,len(fs)-1)]).convert("RGBA")
            im=old.copy(); im.paste(new.crop((0,0,x,H)),(0,0)); ImageDraw.Draw(im).rectangle([x-8,0,x+8,H],fill=GOLD+(255,))
        im=im.resize((W,H)); 
        a1=T.ease((t-0.3)/0.5)*(1-T.ease((t-(S1-0.3))/0.4)); a2=T.ease((t-(S1+WIPE))/0.5)*(1-T.ease((t-12.6)/0.4)); a3=T.ease((t-13.0)/0.5)*(1-T.ease((t-(DUR-0.6))/0.5))
        if a1>0: im.alpha_composite(fadeL(t1,a1),(0,0))
        if a2>0: im.alpha_composite(fadeL(t2,a2),(0,0))
        if a3>0: im.alpha_composite(fadeL(t3,a3),(0,0))
        im.alpha_composite(aw,(0,0)); c=fadeL(chip,min(1,t/0.4)); im.alpha_composite(c,(40,250))
        for s0,s1,txt in segs:
            if s0<=t<s1: im.alpha_composite(A.text_card(txt,A.fade(t-s0,s1-s0,.4,.4 if s1<DUR else .01)),(0,0))
        im.convert("RGB").save(f"{tmp}/{i:04d}.jpg",quality=92)
    lofi(out+"/nhac_demo.wav",int(DUR)+1,61,18.0)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",out+"/nhac_demo.wav","-af",f"afade=t=out:st={DUR-1.2}:d=1.2","-t",str(DUR),"-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",out+"/demo-ban-moi.mp4"],check=True)
if __name__=="__main__": main(sys.argv[1],sys.argv[2]); print("ok")
