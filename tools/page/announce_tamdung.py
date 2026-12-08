"""Video cảm xúc thông báo Góc Phố Việt tạm dừng và sẽ quay lại sớm nhất (15 giây), cùng khung với announce.py.
Chạy: python3 tools/page/announce_tamdung.py [thư-mục-đầu-ra]"""
import sys,os,subprocess,shutil
import announce as A
from announce import *
A.SC[:]=[("chieu","Cảm ơn bạn đã ghé quầy cà phê nhỏ trên phố Hiên Nhà."),
         ("mua","Góc Phố Việt xin tạm dừng một thời gian."),
         ("dem","Quầy sẽ sáng đèn trở lại sớm nhất có thể. Hẹn gặp bạn nhé.")]
def end_frame(tt,th):
    W,H=1080,1920; im=band(W,H,th); im.alpha_composite(awning(W,150,12),(0,0))
    a=min(1,tt/.7); o=Image.new("RGBA",(W,H),(0,0,0,0))
    shadow_text(o,(W//2,760),"GÓC PHỐ",150,LCR,INK,9); shadow_text(o,(W//2,920),"VIỆT",150,LCR,INK,9)
    draw_text(o,(W//2,1090),"Xe cà phê của cả khu phố",46,GOLD,anchor="mm"); lines(o,["Tạm dừng một thời gian","Cảm ơn bạn đã đồng hành"],W//2,1190,40,LCR,56)
    pill(o,W//2,1400,760,110,"Hẹn gặp lại sớm nhất",42,THEMES["do"])
    o.putalpha(o.getchannel("A").point(lambda v:int(v*a))); im.alpha_composite(o); return im
A.end_frame=end_frame
if __name__=="__main__":
    d=sys.argv[1] if len(sys.argv)>1 else OUT+"/tam-dung"; os.makedirs(d,exist_ok=True); tmp=OUT+"/frames_td"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    D.JIT=0; dur=len(A.SC)*A.SEG+A.END; N=int(dur*A.FPS); lofi(OUT+"/nhac_td.wav",dur,11,19.0)
    for f in range(N): A.frame(f).save(f"{tmp}/{f:04d}.jpg",quality=90)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(A.FPS),"-i",tmp+"/%04d.jpg","-i",OUT+"/nhac_td.wav","-af",f"afade=t=out:st={dur-1.5}:d=1.5","-shortest","-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",d+"/tam-dung.mp4"],check=True); print(d)
