"""Truyền thông "Phố Hiên Nhà sắp thay áo mới": reel quét cũ -> mới, story, bài so sánh trước/sau.
Nguồn: ảnh và luồng khung hình chụp từ chính game (bản đang phát hành vs bản đang phát triển), xem tests/zz_* (không commit).
Chạy: python3 tools/page/teaser_giaodien.py <thư-mục-chứa-cast_cu-cast_moi-shots> <thư-mục-ra>"""
import sys,os,subprocess,shutil,glob
import daily as D
from daily import *
import announce as A
FPS=24; DUR=11.4; W,H=1080,1920
def rr(im,r):
    m=Image.new("L",im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,im.width-1,im.height-1],r,fill=255); o=im.convert("RGBA"); o.putalpha(m); return o
def ease(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def title_layer(th,bh=420):
    o=band(W,bh,th); o.alpha_composite(awning(W,100,12),(0,0)); d=ImageDraw.Draw(o)
    d.rectangle([0,bh,W,bh+10],fill=th["acc"]+(255,)) if "acc" in th else None
    L=Image.new("RGBA",(W,H),(0,0,0,0)); L.alpha_composite(o,(0,0))
    shadow_text(L,(W//2,270),"Phố Hiên Nhà",84,LCR,INK,6); shadow_text(L,(W//2,365),"sắp thay áo mới",84,GOLD,INK,6); return L
def chip(txt,gold):
    th={**THEMES["do"],"btn":GOLD if gold else CR,"btnfg":INK}; c=Image.new("RGBA",(420,120),(0,0,0,0)); pill(c,210,60,330,84,txt,38,th); return c
def reel(src,out):
    th=THEMES["do"]; tl=title_layer(th); n=int(FPS*DUR)
    fc=sorted(glob.glob(src+"/cu/*.jpg")); fm=sorted(glob.glob(src+"/moi/*.jpg"))
    tmp=out+"/frames"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    chip_old=chip("HIỆN TẠI",False); chip_new=chip("SẮP TỚI",True)
    segs=[(4.9,7.4,"Nhà, vỉa hè, đường phố vẽ lại bằng tranh chibi."),(7.4,9.8,"Xe có tài xế, bánh xe quay, khói xả, người đi bộ mới."),(9.8,DUR,"Sắp ra mắt trong bản cập nhật tới.")]
    for i in range(n):
        t=i/FPS; k=min(i,len(fm)-1); kc=min(i,len(fc)-1)
        new=Image.open(fm[k]).convert("RGBA"); old=Image.open(fc[kc]).convert("RGBA")
        wp=ease((t-3.3)/1.1); xw=int(wp*(W+40))-20
        if t<3.3: im=old
        elif t>=4.4: im=new
        else:
            im=old.copy(); im.alpha_composite(new.crop((0,0,max(0,xw),H)),(0,0))
            d=ImageDraw.Draw(im); d.rectangle([xw-4+6,0,xw+4+6,H],fill=INK+(255,)); d.rectangle([xw-4,0,xw+4,H],fill=GOLD+(255,))
        im=im.copy(); im.alpha_composite(tl,(0,0))
        a_old=max(0,min(1,(3.9-t)/0.4,t/0.4)); a_new=max(0,min(1,(t-4.2)/0.5))
        for ch,a in ((chip_old,a_old),(chip_new,a_new)):
            if a>0: c=ch.copy(); c.putalpha(c.getchannel("A").point(lambda v:int(v*a))); im.alpha_composite(c,(40,455))
        for s0,s1,txt in segs:
            if s0<=t<s1: im.alpha_composite(A.text_card(txt,A.fade(t-s0,s1-s0,.5,.5 if s1<DUR else .01)),(0,0))
        im.convert("RGB").save(f"{tmp}/{i:04d}.jpg",quality=92)
    lofi(out+"/nhac.wav",int(DUR)+1,31,17.0)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",out+"/nhac.wav","-af",f"afade=t=out:st={DUR-1.2}:d=1.2","-t",str(DUR),"-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",out+"/reel-giao-dien.mp4"],check=True)
def story(src,out):
    th=THEMES["do"]; im=Image.open(src+"/moi_2.png").convert("RGBA"); im.alpha_composite(title_layer(th),(0,0))
    c=chip("SẮP TỚI",True); im.alpha_composite(c,(40,455))
    im.alpha_composite(A.text_card("Nhà, vỉa hè, xe và người đi bộ đều vẽ lại bằng tranh chibi.",1.0),(0,0)); im.convert("RGB").save(out+"/tin-giao-dien.png")
def post(src,out):
    th=THEMES["do"]; P_W=455; P_H=809
    im=band(1080,1350,th); im.alpha_composite(awning(1080,90,12),(0,0))
    shadow_text(im,(540,195),"Phố Hiên Nhà",84,LCR,INK,6); shadow_text(im,(540,278),"sắp thay áo mới",64,GOLD,INK,5)
    for k,(f,lab,gold) in enumerate((("cu_1.png","HIỆN TẠI",False),("moi_1.png","SẮP TỚI",True))):
        p=Image.open(src+"/"+f).convert("RGB").resize((P_W,P_H),Image.LANCZOS); fr=Image.new("RGBA",(P_W+16,P_H+16),CR+(255,)); fr=rr(fr,34); fr.alpha_composite(rr(p,28),(8,8))
        x=50+k*(P_W+40)-8+(8 if k else 0); sh=Image.new("RGBA",fr.size,INK+(120,)); sh.putalpha(fr.getchannel("A").point(lambda v:int(v*0.5))); im.alpha_composite(sh,(x+8,328+8)); im.alpha_composite(fr,(x,328))
        pill(im,x+(P_W+16)//2,328+P_H+16+48,300,72,lab,36,{**THEMES["do"],"btn":GOLD if gold else CR,"btnfg":INK})
    d=ImageDraw.Draw(im); d.ellipse([540-34,328+P_H//2-34,540+34,328+P_H//2+34],fill=GOLD+(255,),outline=INK+(255,),width=5); d.polygon([(528,328+P_H//2-16),(528,328+P_H//2+16),(556,328+P_H//2)],fill=INK+(255,))
    draw_text(im,(540,1300),"Cập nhật lớn về giao diện, sắp ra mắt",34,LCR,anchor="mm"); im.convert("RGB").save(out+"/bai-giao-dien.png")
if __name__=="__main__":
    src,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True)
    post(src,out); story(src,out)
    if "--reel" in sys.argv: reel(src,out)
    print(out)
