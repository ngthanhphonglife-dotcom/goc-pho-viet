import sys, os, json, datetime, random, subprocess, shutil
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HERE+"/lib",HERE]
from PIL import Image, ImageDraw
import gamelib as g
from ui import *
from brand import CRIM, CR, logo, GOLD, INK, river_stall
from topics import T
from nhac import lofi
OUT=os.environ.get("GPV_OUT",HERE+"/out"); STATE=HERE+"/lich-su.json"; os.makedirs(OUT,exist_ok=True)
def pick(date):
    st=json.load(open(STATE)) if os.path.exists(STATE) else {"done":[]}
    left=[t for t in T if t["k"] not in st["done"][-(len(T)-1):]]
    t=random.Random(date.toordinal()).choice(left); return t,st
def acts(t):
    a=[dict(x) for x in t["a"]]
    if t.get("river"): a=river_stall(6510,player=False)+[dict(id="player",foot=(7890,1600),pose="serve",face="happy")]+a
    return a
WALK={"cn1","sv1","sv2","kh_dl1","kh_hs1","kh_hs2","hoang","dongnat","cn2"}
def scene(t,vw,vh,y0,tt=0.0,cx=None):
    A=acts(t)
    for a in A:
        if a["id"] in WALK and tt>0:
            a["foot"]=(a["foot"][0]+55*tt*a.get("dir",1),a["foot"][1]); a["pose"]=g.walk_pose(tt+len(a["id"])*.3)
    return g.view(cx if cx is not None else t["cx"],hour=t["hour"],weather=t["w"],actors=A,vw=vw,vh=vh,y0=y0,stall=t.get("stall",True),t=tt)
def awn(d,W,h,n=12):
    w=W/n
    for k in range(n):
        c=(255,252,245) if k%2 else (205,50,80); d.rectangle([k*w,0,(k+1)*w,h],fill=c); d.pieslice([k*w,h-w/2,(k+1)*w,h+w/2],0,180,fill=c)
def wrap(txt,sz,maxw):
    out=[];cur=""
    for w in txt.split():
        x=(cur+" "+w).strip()
        if text_w(x,sz)>maxw and cur: out.append(cur);cur=w
        else: cur=x
    return out+[cur]
LCR=(245,237,224)
def htone(sz,step,col):
    im=Image.new("RGBA",sz,(0,0,0,0)); d=ImageDraw.Draw(im)
    for y in range(0,sz[1]+step,step):
        for x in range(0,sz[0]+step,step):
            o=step//2 if (y//step)%2 else 0; r=int(step*.42); d.ellipse([x+o-r,y-r,x+o+r,y+r],fill=col+(255,))
    return im
def shadow_text(im,xy,txt,sz,col,off=5):
    draw_text(im,(xy[0]+off,xy[1]+off),txt,sz,INK,anchor="mm"); draw_text(im,xy,txt,sz,col,anchor="mm")
def headline(im,t,cx,y,sz,maxw,lh):
    L=wrap(t["h"],sz,maxw)
    for l in L: shadow_text(im,(cx,y),l,sz,LCR); y+=lh
    return y
def band(W,h,bg=CRIM):
    im=Image.new("RGBA",(W,h),bg+(255,)); im.alpha_composite(htone((W,h),30,(190,36,72))); return im
def awning(W,h,n=12):
    im=Image.new("RGBA",(W,h+int(W/n/2)),(0,0,0,0)); d=ImageDraw.Draw(im); w=W/n
    for k in range(n):
        c=LCR if k%2 else CRIM; d.rectangle([k*w,0,(k+1)*w,h],fill=c); d.pieslice([k*w,h-w/2,(k+1)*w,h+w/2],0,180,fill=c)
    return im
def post(t,path):
    W,H=1080,1350
    im=band(W,H); im.alpha_composite(awning(W,70,12),(0,0))
    y=headline(im,t,W//2+0,170,76,W-110,92)
    PW,PH=960,700; py=300 if len(wrap(t["h"],76,W-110))<2 else 350
    sc=scene(t,1500,1094,800).resize((PW,PH),Image.LANCZOS).convert("RGBA")
    d=ImageDraw.Draw(im); d.rounded_rectangle([60-10,py-10,60+PW+10,py+PH+10],24,fill=LCR+(255,)); im.alpha_composite(sc,(60,py))
    S=wrap(t["s"],30,W-140); yy=py+PH+60
    for l in S: draw_text(im,(W//2,yy),l,30,LCR,anchor="mm"); yy+=40
    d.rounded_rectangle([190,H-120,W-190,H-40],40,fill=GOLD+(255,)); draw_text(im,(W//2,H-80),"Tải miễn phí trên App Store",36,INK,anchor="mm")
    draw_text(im,(W//2,H-150),"GÓC PHỐ VIỆT · Xe cà phê của cả khu phố",26,GOLD,anchor="mm")
    im.convert("RGB").save(path)
def overlay(t):
    W,H,BH=1080,1920,430
    ov=Image.new("RGBA",(W,H),(0,0,0,0)); ov.alpha_composite(awning(W,90,12),(0,0))
    ov.alpha_composite(band(W,BH),(0,H-BH)); d=ImageDraw.Draw(ov); d.rectangle([0,H-BH-10,W,H-BH],fill=GOLD+(255,))
    L=wrap(t["h"],64,W-110); y=H-BH+75
    for l in L: shadow_text(ov,(W//2,y),l,64,LCR); y+=76
    draw_text(ov,(W//2,H-110),"Góc Phố Việt · Tải miễn phí trên App Store",32,GOLD,anchor="mm")
    return ov
def vframe(t,tt,dur,ov):
    cx=t["cx"]+60*tt/dur*3
    im=scene(t,1080,1500,2340-1920+0,tt,cx=cx).convert("RGBA").resize((1080,1500))
    full=Image.new("RGBA",(1080,1920),CRIM+(255,)); full.alpha_composite(im,(0,0)); full.alpha_composite(ov); return full.convert("RGB")
def story(t,path): vframe(t,0,1,overlay(t)).save(path)
def reel(t,path,fps=15,dur=8):
    tmp=OUT+"/frames"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    n=fps*dur; lofi(OUT+'/nhac.wav',dur,hash(t['k'])%1000,t['hour']); ov=overlay(t)
    for i in range(n): vframe(t,i/fps,dur,ov).save(f"{tmp}/{i:04d}.jpg",quality=90)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(fps),"-i",tmp+"/%04d.jpg","-i",OUT+"/nhac.wav","-shortest","-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",path],check=True)
if __name__=="__main__":
    date=datetime.date.today() if len(sys.argv)<2 else datetime.date.fromisoformat(sys.argv[1])
    t,st=pick(date); d=f"{OUT}/{date}-{t['k']}"; os.makedirs(d,exist_ok=True)
    post(t,d+"/bai.png"); story(t,d+"/tin.png"); reel(t,d+"/reel.mp4")
    open(d+"/caption.txt","w").write(t["c"]+"\n\nTải Góc Phố Việt miễn phí trên App Store.\n#GocPhoViet #CaPhe #GameViet")
    json.dump({"dir":d,"k":t["k"]},open(OUT+"/moi-nhat.json","w"))
    if "--ghi" in sys.argv: st["done"].append(t["k"]); json.dump(st,open(STATE,"w"))
    print(d)
