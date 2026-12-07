"""Video 12 giây (1080x1920) báo Góc Phố Việt đạt HẠNG 1 bảng xếp hạng trả phí (14 -> 2 -> 1), từ ảnh chụp thật.
Chạy: python3 tools/page/xephang_top1.py <thư-mục-đầu-ra> [ngày dd/mm/yyyy]"""
import sys,os,subprocess,shutil,math,random
import numpy as np
import daily as D
from daily import *
import xephang_video as V
from xephang_video import txt,put,ease,pop
V.A="/mnt/user-data/attachments/3d12f1c0-8520-53dd-b655-b6d611d63cd9/"
FPS=24; DUR=12.0
C1=("e0a42feb-image.png",(405,195,667,457)); C2=("49c753eb-image.png",(405,213,667,475))
def crown():
    l=Image.new("RGBA",(420,320),(0,0,0,0)); d=ImageDraw.Draw(l)
    pts=[(40,260),(20,90),(110,170),(210,40),(310,170),(400,90),(380,260)]
    d.polygon([(x+8,y+10) for x,y in pts],fill=INK+(255,)); d.polygon(pts,fill=GOLD+(255,),outline=INK+(255,),width=8)
    d.rounded_rectangle([40,230,380,285],14,fill=(255,226,120,255),outline=INK+(255,),width=8)
    for x,y in ((20,90),(210,40),(400,90)): d.ellipse([x-24,y-24,x+24,y+24],fill=LCR+(255,),outline=INK+(255,),width=7)
    for x in (110,210,310): d.ellipse([x-14,252-14,x+14,252+14],fill=CRIM+(255,),outline=INK+(255,),width=5)
    return l
def glow():
    y,x=np.mgrid[0:1920,0:1080]; r=np.hypot(x-540,y-700)/900; a=np.clip(1-r,0,1)**1.6*95
    g=np.zeros((1920,1080,4),np.uint8); g[...,0]=255; g[...,1]=214; g[...,2]=90; g[...,3]=a.astype(np.uint8); return Image.fromarray(g,"RGBA")
def rays(t):
    l=Image.new("RGBA",(1080,1920),(0,0,0,0)); d=ImageDraw.Draw(l); cx,cy=540,700; n=18
    for i in range(n):
        a=t*0.35+i*2*math.pi/n; w=math.pi/n*0.55; R=1700
        d.polygon([(cx,cy),(cx+R*math.cos(a-w),cy+R*math.sin(a-w)),(cx+R*math.cos(a+w),cy+R*math.sin(a+w))],fill=(255,226,120,50))
    return l
def main(out,date="07/12/2026"):
    os.makedirs(out,exist_ok=True); tmp=out+"/frames"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    W,H=1080,1920; th=THEMES["do"]; bg=band(W,H,th); bg.alpha_composite(awning(W,110,12),(0,0))
    gl=glow(); cr=crown(); rnd=random.Random(7); cols=[GOLD,LCR,(121,168,103),(255,255,255),(230,120,140)]
    conf=[(rnd.randrange(40,1040),rnd.uniform(220,520),rnd.uniform(0,6.3),rnd.randrange(14,30),rnd.choice(cols),rnd.uniform(2,6),rnd.uniform(0,2000)) for _ in range(110)]
    big1=V.crop(*C1,1.5); big2=V.crop(*C2,1.5); sm1=V.crop(*C1,1.15); sm2=V.crop(*C2,1.15)
    head=txt("Bảng xếp hạng trả phí",62,LCR); head2=txt("App Store Việt Nam · Mọi trò chơi",38,GOLD,False); hang=txt("HẠNG",84,LCR)
    seq=[("14","05/12",0.5,1.9,LCR,380),("2","06/12",1.9,3.2,GOLD,440),("1","07/12",3.2,4.6,GOLD,520)]
    nums=[(txt(n,sz,c),txt(d_,60,LCR)) for n,d_,a0,a1,c,sz in seq]
    top=txt("HẠNG 1",210,LCR); sub=txt("cả hai bảng xếp hạng trả phí",46,LCR); l1=txt("Mọi trò chơi · Trả phí",34,LCR,False); l2=txt("Mô Phỏng · Trả phí",34,LCR,False)
    thank=txt("Cảm ơn bạn!",130,LCR); t2a=txt("Góc Phố Việt đang đứng hạng 1",50,GOLD); t2b=txt("bảng xếp hạng trả phí App Store Việt Nam",36,LCR,False)
    note=txt("Ảnh chụp bảng xếp hạng ngày "+date,28,LCR,False)
    cta=Image.new("RGBA",(1000,140),(0,0,0,0)); pill(cta,500,70,700,100,"Tải về trên App Store",40,{**th,"btn":GOLD,"btnfg":INK})
    n=int(FPS*DUR); S2,S3=4.6,8.8
    for i in range(n):
        t=i/FPS; im=bg.copy()
        if t>=S2:
            if t<S3+0.4:
                gf=1-ease((t-S3)/0.4) if t>S3 else 1
                for lay in (gl,rays(t)):
                    L2=lay.copy(); L2.putalpha(L2.getchannel("A").point(lambda v:int(v*gf))); im.alpha_composite(L2)
            d=ImageDraw.Draw(im); ct=t-S2
            for x0,sp,ph,sz,c,rot,y0 in conf:
                y=(ct*sp+y0)%2100-80; x=x0+45*math.sin(ct*1.7+ph); a=ct*rot+ph; w,h=sz,sz*0.55
                pts=[(x+px*math.cos(a)-py*math.sin(a),y+px*math.sin(a)+py*math.cos(a)) for px,py in ((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))]
                d.polygon(pts,fill=c+(255,))
        if t<S2+0.3:
            f=1-ease((t-S2)/0.3) if t>S2 else 1
            put(im,head,540,330,a=ease(t/0.5)*f); put(im,head2,540,405,a=ease((t-0.2)/0.5)*f); put(im,hang,540,640,a=ease((t-0.4)/0.4)*f)
            for k,((a0,a1),(nl,dl)) in enumerate(zip([(s[2],s[3]) for s in seq],nums)):
                if a0<=t<a1+0.05 or (k==2 and t<S2+0.3):
                    tin=(t-a0)/0.45; al=ease(tin); y=900+(1-ease(tin))*140
                    if k<2 and t>a1-0.2: to=(t-(a1-0.2))/0.2; al*=max(0,1-to); y-=110*to
                    put(im,nl,540,y,a=al*f,sc=0.85+0.15*pop(tin)); put(im,dl,540,y+300+ (40 if k==2 else 0),a=al*f)
            put(im,txt("Mọi trò chơi · Trả phí",44,LCR,False),540,1330,a=ease((t-0.8)/0.5)*f)
        if t>=S2 and t<S3+0.4:
            u=t-S2; f=1-ease((t-S3)/0.4) if t>S3 else 1
            put(im,cr,540,430-(1-ease(u/0.5))*300,a=ease(u/0.3)*f,sc=0.9+0.1*pop(u/0.7)); put(im,top,540,700,a=ease(u/0.25)*f,sc=max(0.2,pop(u/0.6)))
            put(im,sub,540,915,a=ease((u-0.5)/0.5)*f)
            put(im,big1,330,1190+(1-ease((u-0.7)/0.6))*300,a=ease((u-0.7)/0.5)*f); put(im,big2,750,1190+(1-ease((u-0.9)/0.6))*300,a=ease((u-0.9)/0.5)*f)
            put(im,l1,330,1420,a=ease((u-1.3)/0.5)*f); put(im,l2,750,1420,a=ease((u-1.4)/0.5)*f)
        if t>=S3:
            u=t-S3
            put(im,thank,540,560,a=ease(u/0.4),sc=pop(u/0.7)); put(im,t2a,540,720,a=ease((u-0.4)/0.5)); put(im,t2b,540,790,a=ease((u-0.6)/0.5))
            put(im,sm1,330,1060,a=ease((u-0.7)/0.5)); put(im,sm2,750,1060,a=ease((u-0.9)/0.5))
            put(im,note,540,1300,a=ease((u-1.4)/0.5)); put(im,cta,540,1480,a=ease((u-1.7)/0.5),sc=0.9+0.1*pop((u-1.7)/0.6))
        if t>=S2:
            ct=t-S2
            fl=max(0,1-ct/0.3)*0.85
            if fl>0: im.alpha_composite(Image.new("RGBA",(W,H),(255,255,255,int(255*fl))))
        im.convert("RGB").save(f"{tmp}/{i:04d}.jpg",quality=90)
    lofi(out+"/nhac.wav",int(DUR),21,18.0)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",out+"/nhac.wav","-shortest","-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",out+"/hang-1.mp4"],check=True)
    print(out+"/hang-1.mp4")
if __name__=="__main__": main(sys.argv[1] if len(sys.argv)>1 else OUT+"/hang1",*sys.argv[2:3])
