import sys, os, json, datetime, random, subprocess, shutil, math
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HERE+"/lib",HERE]
from PIL import Image, ImageDraw
import gamelib as g
from ui import *
from brand import CRIM, CR, logo, GOLD, INK, river_stall
from topics import T
from nhac import lofi
OUT=os.environ.get("GPV_OUT",HERE+"/out"); STATE=os.environ.get("GPV_STATE",HERE+"/lich-su.json"); os.makedirs(OUT,exist_ok=True)
def pick(date):
    """3 chủ đề KHÁC NHAU cho bài đăng, story, reel của cùng một ngày."""
    st=json.load(open(STATE)) if os.path.exists(STATE) else {"done":[]}
    recent=st["done"][-(len(T)-4):]
    left=[t for t in T if t["k"] not in recent]; r=random.Random(date.toordinal()); r.shuffle(left)
    if len(left)<3: left=left+[t for t in T if t not in left]
    return left[:3],st
WALK={"cn1","sv1","sv2","kh_dl1","kh_hs1","kh_hs2","hoang","dongnat","cn2"}
# nhân vật đội mũ: nét mặt "happy" (mắt cười) bị vành mũ che mất mắt, nên luôn dùng "normal"
CAP={"player","player_f","chutu","minh","kh_ship1","kh_ship2","congan","tratu","csgt","qltt","pccc","dienluc","cn1","xeom"}
import sim
def acts(t):
    a=[dict(x) for x in t["a"]]
    if t.get("river"): a=river_stall(6510,player=False)+[dict(id="player",foot=(7890,1600),pose="serve",face="happy")]+a
    elif t.get("stall",True):
        for x in a:
            if x.get("id")=="player": x["foot"]=sim.PLAYER_POS; x["dir"]=1   # chủ quầy đứng sau xe cà phê như trong game
    return a
JIT=0
def scene(t,vw,vh,y0,tt=0.0,cx=None):
    A=acts(t)
    for a in A:
        if a.get("id") in CAP: a["face"]="normal"
    if cx is None and t["cx"]==1000: cx=1000+JIT
    cv_=cx if cx is not None else t["cx"]
    if tt>0: A=animate(t,A,tt,cv_)
    return g.view(cv_,hour=t["hour"],weather=t["w"],actors=A,vw=vw,vh=vh,y0=y0,stall=t.get("stall",True),t=tt)
def animate(t,A,tt,cvx):
    """Mỗi người làm đúng việc của họ trong game: chủ quầy pha rồi bưng ly, khách xếp hàng nhận ly, người đi bộ băng qua phố."""
    rain=t["w"] in ("lightRain","heavyRain"); rm=1.25 if rain else 1.0; out=[]
    if t.get("stall",True) and not t.get("river"):
        # khách vô danh gần quầy được thay bằng hàng chờ mô phỏng theo game
        A=[x for x in A if not (x.get("id") in EXTRAS and 1650<x["foot"][0]<2300 and 1550<x["foot"][1]<1780)]
    near=[x for x in A if x.get("id")!="player" and 1650<x["foot"][0]<2300 and 1550<x["foot"][1]<1780]
    for a in A:
        cid=a.get("id",""); h=sum(map(ord,cid)); ph=(h%7)*0.7; umb=a.get("umbrella",False) or (rain and cid not in SCRIPTS_NOUMB)
        if a.get("kind")=="img" or cid not in g.CH: out.append(a); continue
        if cid=="player" and not t.get("river"):
            an=sim.script_anim("player",tt,4.0); a["pose"]=sim.pose(an,tt); a["face"]=sim.face_for(cid,an,tt,ph); a["dir"]=1
        elif cid in sim.SCRIPTS and cid!="player":
            an=sim.script_anim(cid,tt,(h%5)*0.8)
            if an in ("sit","fix"): an="idle"
            a["pose"]=sim.pose(an,tt+ph,umb and an not in("wave",)); a["face"]=sim.face_for(cid,an,tt,ph); a["umbrella"]=umb
        elif (cid in WALK or cid in sim.WALKER_SPEED) and not a.get("umbrella"):
            v=sim.WALKER_SPEED.get(cid,108)*sim.scale(cid)*rm
            a["foot"]=(a["foot"][0]+a.get("dir",1)*v*(tt-4.0),a["foot"][1]); a["pose"]=sim.pose("walk",tt+ph,umb); a["face"]=sim.face_for(cid,"walk",tt,ph); a["umbrella"]=umb
        else:
            a["pose"]=sim.pose("idle",tt+ph,a.get("umbrella",False)); a["face"]=sim.face_for(cid,"idle",tt,ph,a.get("face","normal") if cid not in CAP else "normal")
        out.append(a)
    if t.get("stall",True) and not t.get("river") and len(near)<=1:
        cs,imgs=sim.customers(tt,cvx,rain,sum(map(ord,t["k"])),serve_at=5.4)
        out+=cs+imgs
    # người đi ngang qua phố (StreetLife › crowd): tốc độ 92–132, che ô khi mưa
    r=random.Random(sum(map(ord,t["k"]))*3+1); look=r.choice(["kh_vp1","kh_vp2","kh_hs1","kh_hs2","kh_ship1","kh_dl1","kh_dl2","kh_dl3"]); v=(92+r.random()*40)*sim.scale(look)*rm
    dr=r.choice([-1,1]); x0=cvx-80 if dr==1 else cvx+1080+80
    out.append(dict(id=look,foot=(x0+dr*v*tt,1830 if t.get("stall",True) else 1760),pose=sim.pose("walk",tt+1.3,rain),face="normal",dir=dr,umbrella=rain))
    return out
EXTRAS={"cn1","cn2","sv1","sv2","hoang","dongnat","doanhnhan","kh_vp1","kh_vp2","kh_hs1","kh_hs2","kh_ship1","kh_ship2","kh_dl1","kh_dl2","kh_dl3","dichin","nam","lan"}
SCRIPTS_NOUMB={"player","chutu","mai","ongbay"}
def awn(d,W,h,n=12):
    w=W/n
    for k in range(n):
        c=(255,252,245) if k%2 else (205,50,80); d.rectangle([k*w,0,(k+1)*w,h],fill=c); d.pieslice([k*w,h-w/2,(k+1)*w,h+w/2],0,180,fill=c)
def _wrap(txt,sz,maxw):
    out=[];cur=""
    for w in txt.split():
        x=(cur+" "+w).strip()
        if text_w(x,sz)>maxw and cur: out.append(cur);cur=w
        else: cur=x
    return out+[cur]
def wrap(txt,sz,maxw):
    """Ngắt dòng cân bằng: giữ số dòng như cách ngắt thường, thu hẹp bề ngang để không rớt một chữ lẻ."""
    n=len(_wrap(txt,sz,maxw)); w=maxw
    if n>1:
        lo,hi=maxw//3,maxw
        while hi-lo>4:
            m=(lo+hi)//2
            if len(_wrap(txt,sz,m))<=n: hi=m
            else: lo=m
        w=hi
    return _wrap(txt,sz,w)
LCR=(245,237,224); GREEN=(121,168,103)
THEMES={
 "do":dict(bg=CRIM,dot=(190,36,72),fg=LCR,sh=INK,acc=GOLD,card=LCR,cardfg=INK,btn=GOLD,btnfg=INK),
 "xanh":dict(bg=(88,132,76),dot=(104,150,90),fg=LCR,sh=INK,acc=GOLD,card=LCR,cardfg=INK,btn=GOLD,btnfg=INK),
 "vang":dict(bg=GOLD,dot=(240,200,80),fg=INK,sh=LCR,acc=CRIM,card=LCR,cardfg=INK,btn=CRIM,btnfg=LCR),
 "nau":dict(bg=INK,dot=(92,60,60),fg=LCR,sh=(30,18,18),acc=GOLD,card=LCR,cardfg=INK,btn=CRIM,btnfg=LCR),
}
def htone(sz,step,col):
    im=Image.new("RGBA",sz,(0,0,0,0)); d=ImageDraw.Draw(im)
    for y in range(0,sz[1]+step,step):
        for x in range(0,sz[0]+step,step):
            o=step//2 if (y//step)%2 else 0; r=int(step*.42); d.ellipse([x+o-r,y-r,x+o+r,y+r],fill=col+(255,))
    return im
def shadow_text(im,xy,txt,sz,col,sh=INK,off=5):
    draw_text(im,(xy[0]+off,xy[1]+off),txt,sz,sh,anchor="mm"); draw_text(im,xy,txt,sz,col,anchor="mm")
def band(W,h,th):
    im=Image.new("RGBA",(W,h),th["bg"]+(255,)); im.alpha_composite(htone((W,h),30,th["dot"])); return im
def awning(W,h,n=12):
    im=Image.new("RGBA",(W,h+int(W/n/2)),(0,0,0,0)); d=ImageDraw.Draw(im); w=W/n
    for k in range(n):
        c=LCR if k%2 else CRIM; d.rectangle([k*w,0,(k+1)*w,h],fill=c); d.pieslice([k*w,h-w/2,(k+1)*w,h+w/2],0,180,fill=c)
    return im
def card(im,box,th,r=28):
    d=ImageDraw.Draw(im); x0,y0,x1,y1=box; d.rounded_rectangle([x0+8,y0+10,x1+8,y1+10],r,fill=INK+(255,)); d.rounded_rectangle(box,r,fill=th["card"]+(255,))
def pill(im,cx,cy,w,h,txt,sz,th):
    d=ImageDraw.Draw(im); d.rounded_rectangle([cx-w//2,cy-h//2,cx+w//2,cy+h//2],h//2,fill=th["btn"]+(255,)); draw_text(im,(cx,cy),txt,sz,th["btnfg"],anchor="mm")
def lines(im,L,cx,y,sz,col,lh,sh=None):
    for l in L:
        if sh: shadow_text(im,(cx,y),l,sz,col,sh)
        else: draw_text(im,(cx,y),l,sz,col,anchor="mm")
        y+=lh
    return y
def circ(imx,D,ring=None,rw=14):
    m=Image.new("L",(D*3,D*3),0); ImageDraw.Draw(m).ellipse([0,0,D*3-1,D*3-1],fill=255); m=m.resize((D,D),Image.LANCZOS)
    out=Image.new("RGBA",(D,D),(0,0,0,0)); out.paste(imx.resize((D,D),Image.LANCZOS).convert("RGBA"),(0,0),m)
    if ring:
        r=Image.new("RGBA",(D+2*rw,D+2*rw),(0,0,0,0)); mm=Image.new("L",(D+2*rw)*1 and (D+2*rw,D+2*rw),0); ImageDraw.Draw(mm).ellipse([0,0,D+2*rw-1,D+2*rw-1],fill=255)
        r.paste(Image.new("RGBA",r.size,ring+(255,)),(0,0),mm); r.alpha_composite(out,(rw,rw)); return r
    return out
TAG="GÓC PHỐ VIỆT · Xe cà phê của cả khu phố"
def post(t,path,look):
    W,H=1080,1350; th=THEMES[look["theme"]]; lay=look["post"]
    im=band(W,H,th); fg,sh=th["fg"],th["sh"]
    if lay=="khung":
        im.alpha_composite(awning(W,70,12),(0,0)); L=wrap(t["h"],76,W-110); y=lines(im,L,W//2,170,76,fg,92,sh)
        PW,PH=960,700; py=300 if len(L)<2 else 350
        sc=scene(t,1500,1094,800).resize((PW,PH),Image.LANCZOS).convert("RGBA")
        d=ImageDraw.Draw(im); d.rounded_rectangle([50,py-10,60+PW+10,py+PH+10],24,fill=LCR+(255,)); im.alpha_composite(sc,(60,py))
        lines(im,wrap(t["s"],30,W-140),W//2,py+PH+60,30,fg,40)
    elif lay=="phu":
        sc=scene(t,1500,1250,800).resize((W,900),Image.LANCZOS).convert("RGBA"); im.alpha_composite(sc,(0,0)); im.alpha_composite(awning(W,70,12),(0,0))
        L=wrap(t["h"],58,W-200); ch=len(L)*70+50; cy0=770
        card(im,(60,cy0,W-60,cy0+ch),th); lines(im,L,W//2,cy0+25+35,58,th["cardfg"],70)
        lines(im,wrap(t["s"],30,W-140),W//2,cy0+ch+70,30,fg,40)
    elif lay=="poster":
        im.alpha_composite(awning(W,50,12),(0,0)); L=wrap(t["h"],86,W-100); y=lines(im,L,W//2,150,86,fg,100,sh)
        top=int(y-20); D=min(700,1100-top); sc=scene(t,1100,1100,900).convert("RGBA")
        c=circ(sc,D,th["acc"],14); im.alpha_composite(c,((W-c.width)//2,top))
        lines(im,wrap(t["s"],30,W-140),W//2,top+c.height+40,30,fg,40)
    else: # polaroid
        L=wrap(t["h"],70,W-100); y=lines(im,L,W//2,110,70,fg,84,sh)
        pw,ph=780,540; cw,chh=pw+60,ph+60+150; cd=Image.new("RGBA",(cw+20,chh+20),(0,0,0,0)); card(cd,(0,0,cw,chh),th,10)
        sc=scene(t,1500,1038,800).resize((pw,ph),Image.LANCZOS).convert("RGBA"); cd.alpha_composite(sc,(30,30))
        lines(cd,wrap(t["s"],28,cw-80)[:2],cw//2,ph+30+70,28,th["cardfg"],36)
        cd=cd.rotate(look["tilt"],expand=True,resample=Image.BICUBIC); im.alpha_composite(cd,((W-cd.width)//2,int(y)-10))
    lines(im,[TAG],W//2,H-150,26,th["acc"],0); pill(im,W//2,H-80,700,80,"Tải về trên App Store",36,th)
    im.convert("RGB").save(path)
def overlay(t,look):
    W,H=1080,1920; th=THEMES[look["theme"]]; lay=look["story"]; fg,sh=th["fg"],th["sh"]
    ov=Image.new("RGBA",(W,H),(0,0,0,0)); L=wrap(t["h"],64,W-110)
    if lay=="duoi":
        BH=560; ov.alpha_composite(awning(W,90,12),(0,0)); ov.alpha_composite(band(W,BH,th),(0,H-BH)); d=ImageDraw.Draw(ov); d.rectangle([0,H-BH-10,W,H-BH],fill=th["acc"]+(255,))
        lines(ov,L,W//2,H-BH+70,64,fg,76,sh); draw_text(ov,(W//2,1535),"Góc Phố Việt · Tải về trên App Store",32,th["acc"],anchor="mm")
    elif lay=="tren":
        BH=540; ov.alpha_composite(band(W,BH,th),(0,0)); ov.alpha_composite(awning(W,90,12),(0,0)); d=ImageDraw.Draw(ov); d.rectangle([0,BH,W,BH+10],fill=th["acc"]+(255,))
        lines(ov,L,W//2,285,64,fg,76,sh); pill(ov,W//2,BH-85,760,96,"Tải về trên App Store",38,th)
    else:
        ov.alpha_composite(awning(W,90,12),(0,0)); n=len(L); ch=n*76+150; y0=1470-ch-110
        card(ov,(60,y0,W-60,y0+ch),th); lines(ov,L,W//2,y0+60,64,th["cardfg"],76); draw_text(ov,(W//2,y0+ch-50),"Xe cà phê của cả khu phố",32,CRIM,anchor="mm")
        pill(ov,W//2,1490,760,96,"Tải về trên App Store",38,th)
    return ov
def vframe(t,tt,dur,ov,look):
    cx=t["cx"]+(JIT if t["cx"]==1000 else 0)+look["dir"]*60*tt/dur*3; lay=look["story"]; th=THEMES[look["theme"]]
    full=band(1080,1920,th)
    if lay=="the": im=scene(t,1080,1920,420,tt,cx=cx).convert("RGBA"); full.alpha_composite(im,(0,0))
    else:
        im=scene(t,1080,1500,420,tt,cx=cx).convert("RGBA").resize((1080,1500)); full.alpha_composite(im,(0,0 if lay=="duoi" else 420))
    full.alpha_composite(ov); return full.convert("RGB")
def story(t,path,look): vframe(t,0,1,overlay(t,look),look).save(path)
def reel(t,path,look,fps=20,dur=8):
    tmp=OUT+"/frames"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    n=fps*dur; lofi(OUT+'/nhac.wav',dur,(hash(t['k'])+look["seed"])%1000,t['hour']); ov=overlay(t,look)
    for i in range(n): vframe(t,i/fps,dur,ov,look).save(f"{tmp}/{i:04d}.jpg",quality=90)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(fps),"-i",tmp+"/%04d.jpg","-i",OUT+"/nhac.wav","-shortest","-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",path],check=True)
def look_for(date,st):
    r=random.Random(date.toordinal()*31+7); last=st.get("look",[{}])[-1] if st.get("look") else {}
    def ch(key,opts):
        o=[x for x in opts if x!=last.get(key)] or opts; return r.choice(o)
    recent={(l.get("theme"),l.get("post"),l.get("story")) for l in st.get("look",[])[-6:]}
    for _ in range(50):
        L=dict(theme=ch("theme",list(THEMES)),post=ch("post",["khung","phu","poster","polaroid"]),story=ch("story",["duoi","tren","the"]))
        if (L["theme"],L["post"],L["story"]) not in recent: break
    L.update(dir=r.choice([-1,1]),tilt=r.choice([-3,-2,2,3]),seed=r.randrange(1000),cap=r.randrange(100),jit=r.randrange(-260,261))
    return L
HOOK=["Chào buổi mới ở phố Hiên Nhà.","Ghé quầy một chút nhé.","Có chuyện nhỏ trên phố hôm nay.","Một góc nhỏ của Góc Phố Việt.","Hôm nay trên phố có gì?","Mời bạn ghé xe cà phê."]
CTA=["Tải Góc Phố Việt trên App Store, trả một lần, chơi mãi.","Góc Phố Việt có trên App Store, mua một lần là chơi trọn vẹn.","Mở quầy của bạn: Góc Phố Việt, trả một lần trên App Store.","Góc Phố Việt đã có trên App Store. Trả một lần, không cần mua thêm."]
TAGS=["#GocPhoViet #CaPhe #GameViet","#GocPhoViet #GameChill #XeCaPhe","#GocPhoViet #LoFi #GameDiDong","#GocPhoViet #PhoHienNha #GameVietNam"]
def caption(t,look):
    r=random.Random(look["cap"]); return f"{r.choice(HOOK)}\n\n{t['c']}\n\n{r.choice(CTA)}\n{r.choice(TAGS)}"
if __name__=="__main__" and "--reel" in sys.argv:
    # chỉ làm lại reel: chủ đề mới chưa dùng gần đây, giao diện mới
    date=datetime.date.today() if len(sys.argv)<2 or sys.argv[1].startswith("-") else datetime.date.fromisoformat(sys.argv[1])
    st=json.load(open(STATE)); n=st.get("reel_moi",0)+1; r=random.Random(date.toordinal()*101+n)
    left=[x for x in T if x["k"] not in st["done"][-(len(T)-6):]] or T; tr=r.choice(left)
    lr=dict(look_for(date,st),theme=r.choice(list(THEMES)),story=r.choice(["duoi","tren","the"]),dir=r.choice([-1,1]),jit=r.randrange(-260,261),seed=r.randrange(1000),cap=r.randrange(100))
    JIT=lr["jit"]; d=f"{OUT}/{date}"; os.makedirs(d,exist_ok=True); reel(tr,d+f"/reel{n}.mp4",lr)
    open(d+f"/caption-reel{n}.txt","w").write(caption(tr,lr)); st["done"].append(tr["k"]); st["reel_moi"]=n; json.dump(st,open(STATE,"w")); print(d,tr["k"],n); sys.exit()
if __name__=="__main__":
    date=datetime.date.today() if len(sys.argv)<2 else datetime.date.fromisoformat(sys.argv[1])
    (tp,ts,tr),st=pick(date)
    if os.environ.get('GPV_TOPICS'): tp,ts,tr=[next(x for x in T if x['k']==k) for k in os.environ['GPV_TOPICS'].split(',')]
    look=look_for(date,st); JIT=look['jit']
    if os.environ.get('GPV_STORY'): look['story']=os.environ['GPV_STORY']
    d=f"{OUT}/{date}"; os.makedirs(d,exist_ok=True)
    # story và reel đổi màu + bố cục so với bài đăng và so với nhau
    r=random.Random(date.toordinal()*13+5); ths=[x for x in THEMES if x!=look["theme"]]; lays=["duoi","tren","the"]
    ls=dict(look,theme=r.choice(ths),dir=r.choice([-1,1]),jit=r.randrange(-260,261))
    lr=dict(look,theme=r.choice([x for x in THEMES if x!=ls["theme"]]),story=r.choice([x for x in lays if x!=look["story"]]),dir=-ls["dir"],jit=r.randrange(-260,261),seed=r.randrange(1000),cap=(look["cap"]+37)%100)
    if os.environ.get('GPV_STORY'): lr['story']=os.environ['GPV_STORY']
    JIT=look["jit"]; post(tp,d+"/bai.png",look)
    JIT=ls["jit"]; story(ts,d+"/tin.png",ls)
    if not os.environ.get("GPV_NOREEL"): JIT=lr["jit"]; reel(tr,d+"/reel.mp4",lr)
    open(d+"/caption-bai.txt","w").write(caption(tp,look)); open(d+"/caption-reel.txt","w").write(caption(tr,lr))
    open(d+"/ghi-chu.txt","w").write(f"Bài đăng: {tp['k']} | Story: {ts['k']} | Reel: {tr['k']}\n")
    json.dump({"dir":d,"k":[tp["k"],ts["k"],tr["k"]],"look":look},open(OUT+"/moi-nhat.json","w"))
    if "--ghi" in sys.argv: st["done"]+= [tp["k"],ts["k"],tr["k"]]; st.setdefault("look",[]).append(look); json.dump(st,open(STATE,"w"))
    print(d,tp["k"],ts["k"],tr["k"])
