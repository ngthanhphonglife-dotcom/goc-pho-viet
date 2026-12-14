"""Reel teaser v2 (không lộ hình mới): phố hiện tại -> cửa cuốn sập xuống, biển "Đang vẽ lại" đung đưa.
Chạy: python3 tools/page/teaser_giaodien_cuon.py <thư-mục-nguồn có cu/*.jpg> <ra>"""
import sys,os,math,random,subprocess,shutil,glob
import daily as D
from daily import *
import announce as A
import teaser_giaodien as T
FPS=24; DUR=10.0; W,H=1080,1920
def shutter():
    s=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(s)
    d.rectangle([0,0,W,H],fill=(226,214,196,255))
    for y in range(0,H,34):
        d.rectangle([0,y,W,y+3],fill=(150,130,112,255)); d.rectangle([0,y+4,W,y+8],fill=(240,230,214,255)); d.rectangle([0,y+28,W,y+33],fill=(196,180,160,255))
    d.rectangle([0,H-26,W,H],fill=CRIM+(255,)); d.rectangle([0,H-26,W,H-20],fill=GOLD+(255,))
    return s
def sign():
    sg0=Image.new("RGBA",(820,400),(0,0,0,0)); sg=sg0; d=ImageDraw.Draw(sg)
    d.rounded_rectangle([0,40,819,399],44,fill=INK+(255,)); d.rounded_rectangle([12,52,807,387],34,fill=CRIM+(255,)); d.rounded_rectangle([28,68,791,371],26,outline=LCR+(255,),width=4)
    for x in (150,670): d.ellipse([x-12,22,x+12,46],fill=GOLD+(255,),outline=INK+(255,),width=4)
    shadow_text(sg,(410,150),"Phố Hiên Nhà",78,LCR,INK,5); shadow_text(sg,(410,260),"đang vẽ lại",86,GOLD,INK,6)
    draw_text(sg,(410,336),"sắp thay áo mới",36,LCR,anchor="mm")
    P=Image.new("RGBA",(960,540),(0,0,0,0)); P.alpha_composite(sg,(70,70)); return P
def main(src,out):
    os.makedirs(out,exist_ok=True); th=THEMES["do"]; n=int(FPS*DUR); fc=sorted(glob.glob(src+"/cu/*.jpg"))
    tmp=out+"/frames_cc"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    sh=shutter(); sg=sign(); aw=awning(W,100,12); chip=T.chip("HIỆN TẠI",False)
    segs=[(0.4,2.3,"Phố Hiên Nhà hôm nay."),(4.7,6.5,"Cả khu phố đang được vẽ lại."),(6.5,8.4,"Bạn đoán xem sẽ trông thế nào?"),(8.4,DUR,"Sắp ra mắt trong bản cập nhật tới.")]
    random.seed(3); sp=[(random.randint(80,1000),random.randint(300,1500),random.random()*6) for _ in range(14)]
    for i in range(n):
        t=i/FPS; im=Image.open(fc[min(i,len(fc)-1)]).convert("RGBA")
        if t<2.6:
            im.alpha_composite(aw,(0,0)); a=min(1,t/0.3,(2.5-t)/0.3)
            if a>0:
                c=chip.copy(); c.putalpha(c.getchannel("A").point(lambda v:int(v*max(0,a)))); im.alpha_composite(c,(40,300))
        p=T.ease((t-2.5)/1.2)
        if p>0:
            bounce=0 if t<3.7 else -int(26*math.exp(-(t-3.7)*5)*abs(math.sin((t-3.7)*9)))
            y=int(-H+p*H)+bounce; im.alpha_composite(sh,(0,min(0,y)))
            if t>=3.7:
                ang=7*math.exp(-(t-3.7)*0.25)*math.sin((t-3.7)*3.2); r=sg.rotate(ang,resample=Image.BICUBIC,center=(480,110))
                ca,sa=math.cos(math.radians(ang)),math.sin(math.radians(ang)); dd=ImageDraw.Draw(im)
                for px in (220,740):
                    dx,dy=px-480,104-110; wx=60+480+dx*ca+dy*sa; wy=550+110-dx*sa+dy*ca; dd.line([(wx,0),(wx,wy)],fill=INK+(255,),width=5)
                s=T.ease((t-3.7)/0.5); 
                if s<1: r=r.resize((int(960*s)+1,int(540*s)+1),Image.LANCZOS)
                im.alpha_composite(r,(60+(960-r.width)//2,550))
                for sx,sy,ph in sp:
                    k=0.5+0.5*math.sin(t*3+ph)
                    if k>0.55 and not (600<sy<1150 and 60<sx<1020):
                        rr=int(6+16*k); d=ImageDraw.Draw(im); d.polygon([(sx,sy-rr),(sx+rr//3,sy-rr//3),(sx+rr,sy),(sx+rr//3,sy+rr//3),(sx,sy+rr),(sx-rr//3,sy+rr//3),(sx-rr,sy),(sx-rr//3,sy-rr//3)],fill=GOLD+(int(230*k),))
        for s0,s1,txt in segs:
            if s0<=t<s1: im.alpha_composite(A.text_card(txt,A.fade(t-s0,s1-s0,.4,.4 if s1<DUR else .01)),(0,0))
        im.convert("RGB").save(f"{tmp}/{i:04d}.jpg",quality=92)
    lofi(out+"/nhac_cc.wav",int(DUR)+1,31,17.0)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",out+"/nhac_cc.wav","-af",f"afade=t=out:st={DUR-1.2}:d=1.2","-t",str(DUR),"-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",out+"/reel-cua-cuon.mp4"],check=True)
if __name__=="__main__": main(sys.argv[1],sys.argv[2]); print("ok")
