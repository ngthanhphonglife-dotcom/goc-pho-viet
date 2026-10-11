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
def post(t,path):
    W,H,TOP,BOT,PH=1080,1350,240,150,640
    sc=scene(t,1500,1000,900).resize((W,PH),Image.LANCZOS).convert("RGB")
    im=Image.new("RGB",(W,H),CR); d=ImageDraw.Draw(im); d.rectangle([0,0,W,TOP],fill=CRIM); awn(d,W,44,12)
    lg=logo(180); im.paste(lg,(48,74),lg); draw_text(im,(W-50,74+lg.height//2),"Xe cà phê của cả khu phố",34,CR,anchor="rm")
    im.paste(sc,(0,TOP)); d.rectangle([0,TOP+PH,W,TOP+PH+8],fill=GOLD); y0=TOP+PH+8
    L=wrap(t["h"],58,W-120); S=wrap(t["s"],28,W-120); th=len(L)*70+len(S)*40+20; y=y0+(H-BOT-y0-th)//2+35
    for l in L: draw_text(im,(W//2,y),l,58,CRIM,anchor="mm"); y+=70
    y+=10
    for l in S: draw_text(im,(W//2,y),l,28,INK,anchor="mm"); y+=40
    d.rectangle([0,H-BOT,W,H],fill=CRIM); draw_text(im,(W//2,H-BOT//2),"Tải miễn phí trên App Store",40,CR,anchor="mm"); im.save(path)
def vframe(t,tt,dur):
    W,H=1080,1920
    cx=t["cx"]+60*tt/dur*3
    im=scene(t,1080,1920,2340-1920,tt,cx=cx).convert("RGB")
    d=ImageDraw.Draw(im); d.rectangle([0,0,W,200],fill=CRIM); awn(d,W,40,12)
    lg=logo(170); im.paste(lg,(40,34),lg)
    d.rectangle([0,H-300,W,H],fill=CRIM)
    return im
def story(t,path):
    im=vframe(t,0,1); L=wrap(t["h"],58,980); y=1672
    for l in L: draw_text(im,(540,y),l,58,CR,anchor="mm"); y+=66
    draw_text(im,(540,1836),"Tải miễn phí trên App Store",36,GOLD,anchor="mm"); im.save(path)
def reel(t,path,fps=15,dur=8):
    tmp=OUT+"/frames"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    n=fps*dur; lofi(OUT+'/nhac.wav',dur,hash(t['k'])%1000,t['hour'])
    for i in range(n):
        tt=i/fps; im=vframe(t,tt,dur); a=min(1,tt/0.8)
        L=wrap(t["h"],58,980); y=1672
        for l in L: draw_text(im,(540,y),l,58,CR,anchor="mm"); y+=66
        draw_text(im,(540,1836),"Tải miễn phí trên App Store",36,GOLD,anchor="mm")
        im.save(f"{tmp}/{i:04d}.jpg",quality=90)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(fps),"-i",tmp+"/%04d.jpg","-i",OUT+"/nhac.wav","-shortest","-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",path],check=True)
if __name__=="__main__":
    args=[a for a in sys.argv[1:] if not a.startswith("--")]
    date=datetime.date.fromisoformat(args[0]) if args else datetime.date.today()
    t,st=pick(date); d=f"{OUT}/{date}-{t['k']}"; os.makedirs(d,exist_ok=True)
    post(t,d+"/bai.png"); story(t,d+"/tin.png"); reel(t,d+"/reel.mp4")
    open(d+"/caption.txt","w").write(t["c"]+"\n\nTải Góc Phố Việt miễn phí trên App Store.\n#GocPhoViet #CaPhe #GameViet")
    json.dump({"dir":d,"k":t["k"]},open(OUT+"/moi-nhat.json","w"))
    if "--ghi" in sys.argv: st["done"].append(t["k"]); json.dump(st,open(STATE,"w"))
    print(d)
