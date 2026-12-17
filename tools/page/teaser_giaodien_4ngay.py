"""4 reel nhá hàng cho 4 ngày về bản cập nhật giao diện lớn (không lộ hình bản mới).
Chạy: python3 teaser_giaodien_4ngay.py <nguồn có cu/*.jpg> <ra> <1|2|3|4>"""
import sys,os,glob,shutil,subprocess
import daily as D
from daily import *
import announce as A
import teaser_giaodien as T
import teaser_giaodien_bimat as B
FPS=24; DUR=9.0; W,H=1080,1920
DAYS={
1:dict(t1="Nhà cửa",t2="sắp thay áo",an=(0.5,0.30),z=1.3,cards=["Nhà có biển hiệu, vỉa hè lát gạch.","Mặt đường có vạch qua đường, cây xanh hai bên."],off=0),
2:dict(t1="Xe cộ",t2="sắp có tài xế",an=(0.5,0.80),z=1.3,cards=["Xe chạy bên phải, có tài xế cầm lái.","Bánh xe quay, khói xả bay phía sau."],off=60),
3:dict(t1="Cư dân",t2="sắp đổi diện mạo",an=(0.5,0.62),z=1.3,cards=["Hơn 14 nhân vật đi bộ được vẽ lại.","Bằng tranh chibi, dễ thương hơn."],off=120),
4:dict(t1="Phố Hiên Nhà",t2="sắp thay áo mới",an=(0.5,0.5),z=1.12,cards=["Cả khu phố vừa vặn màn hình điện thoại hơn.","Một diện mạo mới cho Góc Phố Việt."],off=180)}
def dots(n):
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    for i in range(4):
        x=540+(i-1.5)*56; c=GOLD+(255,) if i<n else LCR+(120,)
        d.ellipse([x-14,690-14,x+14,690+14],fill=c)
    return L
def zoom(im,z,an):
    w,h=W/z,H/z; x=min(max(an[0]*W-w/2,0),W-w); y=min(max(an[1]*H-h/2,0),H-h)
    return im.crop((int(x),int(y),int(x+w),int(y+h))).resize((W,H),Image.LANCZOS)
def main(src,out,day):
    D_=DAYS[day]; th=THEMES["do"]; n=int(FPS*DUR); fc=sorted(glob.glob(src+"/cu/*.jpg"))
    os.makedirs(out,exist_ok=True); tmp=f"{out}/frames_d{day}"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    ch=T.chip(f"HÉ LỘ {day}/4",True); dd=dots(day)
    tl=Image.new("RGBA",(W,H),(0,0,0,0)); shadow_text(tl,(540,470),D_["t1"],96,LCR,INK,7); shadow_text(tl,(540,585),D_["t2"],84,GOLD,INK,7)
    segs=[(3.0,5.4,D_["cards"][0]),(5.4,7.4,D_["cards"][1]),(7.4,DUR,"Sắp ra mắt trong bản cập nhật tới.")]
    for i in range(n):
        t=i/FPS; base=Image.open(fc[min(i+D_["off"],len(fc)-1)]).convert("RGB"); base=zoom(base,1+(D_["z"]-1)*min(1,t/DUR),D_["an"]); p=T.ease(t/1.6)
        im=B.veil(base,0.1+p*16,int(p*105)); im.alpha_composite(awning(W,100,12),(0,0))
        a=T.ease((t-0.5)/0.6)
        L=tl.copy(); L.putalpha(L.getchannel("A").point(lambda v:int(v*a))); im.alpha_composite(L,(0,0))
        c=ch.copy(); c.putalpha(c.getchannel("A").point(lambda v:int(v*a))); im.alpha_composite(c,(40,300)); 
        d2=dd.copy(); d2.putalpha(d2.getchannel("A").point(lambda v:int(v*a))); im.alpha_composite(d2,(0,0))
        for s0,s1,txt in segs:
            if s0<=t<s1: im.alpha_composite(A.text_card(txt,A.fade(t-s0,s1-s0,.4,.4 if s1<DUR else .01)),(0,0))
        im.convert("RGB").save(f"{tmp}/{i:04d}.jpg",quality=92)
    lofi(f"{out}/nhac_d{day}.wav",int(DUR)+1,50+day*7,17.0+day)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",f"{out}/nhac_d{day}.wav","-af",f"afade=t=out:st={DUR-1.2}:d=1.2","-t",str(DUR),"-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",f"{out}/reel-ngay{day}.mp4"],check=True)
if __name__=="__main__": main(sys.argv[1],sys.argv[2],int(sys.argv[3])); print("ok",sys.argv[3])
