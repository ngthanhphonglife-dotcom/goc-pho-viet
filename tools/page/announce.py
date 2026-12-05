"""Video cảm xúc thông báo game trả phí (15 giây): 3 cảnh game thật có chuyển động + thẻ chữ + màn kết.
Chạy: python3 tools/page/announce.py [tên-thư-mục-đầu-ra]"""
import sys,os,subprocess,shutil,math
import daily as D
from daily import *
FPS=20; SEG=4.0; END=3.0
SC=[("sang","Cảm ơn bạn đã ghé quầy cà phê nhỏ trên phố Hiên Nhà."),
    ("mua","Mưa hay nắng, mỗi ngày đều có người ghé và vài lời hỏi thăm."),
    ("dem","Từ nay, tải Góc Phố Việt trên App Store sẽ có phí, chỉ trả một lần.")]
TOP={t["k"]:t for t in T}
def text_card(txt,a):
    W,H=1080,1920; ov=Image.new("RGBA",(W,H),(0,0,0,0)); L=wrap(txt,54,W-200); h=len(L)*70+70; y0=1500-h
    c=Image.new("RGBA",(W,H),(0,0,0,0)); card(c,[60,y0,W-60,y0+h],THEMES["do"]); lines(c,L,W//2,y0+h//2-(len(L)-1)*35,54,INK,70)
    c.putalpha(c.getchannel("A").point(lambda v:int(v*a))); return c
def fade(tt,dur,fi=.6,fo=.6): return max(0,min(1,tt/fi,(dur-tt)/fo))
def scene_frame(k,tt,th,i):
    t=TOP[k]; cx=t["cx"]+(D.JIT if t["cx"]==1000 else 0)+(-1 if i%2 else 1)*60*tt/SEG*2
    full=band(1080,1920,th); full.alpha_composite(scene(t,1080,1920,420,max(tt,0.05),cx=cx).convert("RGBA"),(0,0)); return full
def end_frame(tt,th):
    W,H=1080,1920; im=band(W,H,th); im.alpha_composite(awning(W,150,12),(0,0))
    a=min(1,tt/.7); o=Image.new("RGBA",(W,H),(0,0,0,0))
    shadow_text(o,(W//2,760),"GÓC PHỐ",150,LCR,INK,9); shadow_text(o,(W//2,920),"VIỆT",150,LCR,INK,9)
    draw_text(o,(W//2,1090),"Xe cà phê của cả khu phố",46,GOLD,anchor="mm"); lines(o,["Game trả phí một lần khi tải","Giá xem trên App Store"],W//2,1190,40,LCR,56)
    pill(o,W//2,1400,820,110,"Tải trên App Store · Trả phí một lần",42,THEMES["do"])
    o.putalpha(o.getchannel("A").point(lambda v:int(v*a))); im.alpha_composite(o); return im
def frame(f):
    t=f/FPS; th=THEMES["nau"]; n=len(SC)*SEG
    if t>=n: return end_frame(t-n,THEMES["do"]).convert("RGB")
    i=int(t//SEG); tt=t-i*SEG; k,txt=SC[i]; im=scene_frame(k,tt,th,i)
    if i>0 and tt<.5:   # chuyển cảnh mờ dần
        prev=scene_frame(SC[i-1][0],SEG+tt,th,i-1); im=Image.blend(prev,im,tt/.5)
    if i==len(SC)-1 and tt>SEG-.5: im=Image.blend(im,end_frame(0,THEMES["do"]),(tt-(SEG-.5))/.5*0)
    im.alpha_composite(awning(1080,90,12),(0,0)); im.alpha_composite(text_card(txt,fade(tt,SEG)),(0,0))
    return im.convert("RGB")
if __name__=="__main__":
    d=sys.argv[1] if len(sys.argv)>1 else OUT+"/thong-bao"; os.makedirs(d,exist_ok=True); tmp=OUT+"/frames_tb"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    D.JIT=0; dur=len(SC)*SEG+END; N=int(dur*FPS); lofi(OUT+"/nhac_tb.wav",dur,7,17.0)
    for f in range(N): frame(f).save(f"{tmp}/{f:04d}.jpg",quality=90)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",OUT+"/nhac_tb.wav","-af",f"afade=t=out:st={dur-1.5}:d=1.5","-shortest","-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",d+"/thong-bao.mp4"],check=True); print(d)
