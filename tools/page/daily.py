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
    st=json.load(open(STATE)) if os.path.exists(STATE) else {"done":[]}
    left=[t for t in T if t["k"] not in st["done"][-(len(T)-1):]]
    t=random.Random(date.toordinal()).choice(left); return t,st
def acts(t):
    a=[dict(x) for x in t["a"]]
    if t.get("river"): a=river_stall(6510,player=False)+[dict(id="player",foot=(7890,1600),pose="serve",face="happy")]+a
    return a
WALK={"cn1","sv1","sv2","kh_dl1","kh_hs1","kh_hs2","hoang","dongnat","cn2"}
# nhân vật đội mũ: nét mặt "happy" (mắt cười) bị vành mũ che mất mắt, nên luôn dùng "normal"
CAP={"player","player_f","chutu","minh","kh_ship1","kh_ship2","congan","tratu","csgt","qltt","pccc","dienluc","cn1","xeom"}
def game_pose(anim,t,umb=False,react=False):
    """Cùng công thức với Character.ts của game (đi bộ, pha, bưng, nói, vẫy, thở)."""
    br=math.sin(t*2.1)
    P=dict(thighF=0,thighB=0,shinF=0,shinB=0,armF=0.1+0.03*br,armB=-0.1-0.03*br,lean=0,bob=br*1.2,head=0.02*math.sin(t*1.3))
    if anim=="walk":
        p=t*8.2; P.update(thighF=-0.5*math.sin(p),thighB=0.5*math.sin(p),shinF=0.6*max(0,math.sin(p+2.3)),shinB=0.6*max(0,math.sin(p+2.3+math.pi)),
            armF=0.45*math.sin(p),armB=-0.45*math.sin(p),bob=-3.2*abs(math.cos(p)),lean=0.05)
    elif anim=="brew": P.update(armF=-1.25+0.22*math.sin(t*9),armB=-0.9+0.12*math.sin(t*9+1.2),lean=0.07,head=0.08)
    elif anim=="serve": P.update(armF=-1.5+0.05*br,armB=-0.25,lean=0.04)
    elif anim=="talk": P.update(armF=-0.55+0.25*math.sin(t*4.2))
    if umb: P["armF"]=-1.35
    if react and not umb: P.update(armF=-2.65+0.35*math.sin(t*11),lean=-0.03)
    return P
def animate(A,tt):
    """Mỗi người một việc: chủ quầy pha rồi bưng, người đi bộ băng qua phố, người còn lại thở, chớp mắt, nói, vẫy."""
    for a in A:
        if a.get("pass"):
            a["pose"]=game_pose("walk",tt+1.3); a["face"]="normal"; continue
        cid=a["id"]; h=sum(ord(c) for c in cid); ph=(h%7)*0.7; umb=a.get("umbrella",False); face=a.get("face","normal")
        if cid=="player":
            T=(tt+ph)%6.0
            if T<2.4 or T>=5.0: a["pose"]=game_pose("brew",tt)
            else: a["pose"]=game_pose("serve",tt)
        elif (cid in WALK or cid.startswith("kh_")) and not umb and cid not in ("coba","banxoi"):
            a["foot"]=(a["foot"][0]+a.get("dir",1)*85*(tt-4.0),a["foot"][1]); a["pose"]=game_pose("walk",tt+ph)
        else:
            T=(tt+ph)%5.0; talk=T<1.8
            a["pose"]=game_pose("talk" if (talk and h%2) else "idle",tt+ph,umb,react=(talk and h%2==0))
            if talk and h%2 and int((tt)/0.18)%2: face="talk"
        if face=="normal" and ((tt+ph)%(2.6+(h%4)*0.5))<0.12: face="blink"
        if umb: a["umbrella"]=True
        a["face"]=face
JIT=0
def scene(t,vw,vh,y0,tt=0.0,cx=None):
    A=acts(t)
    for a in A:
        if a["id"] in CAP: a["face"]="normal"
    if cx is None and t["cx"]==1000: cx=1000+JIT
    cv_=cx if cx is not None else t["cx"]
    if tt>0:
        animate(A,tt)
        # thêm một người đi ngang qua phố để cảnh luôn có người đi bộ
        who=["kh_dl1","kh_hs1","sv1","cn2","kh_vp1","dongnat","hoang","kh_dl2"][sum(map(ord,t["k"]))%8]
        A.append(dict(id=who,foot=(cv_-70+110*tt,1735),pose="stand",face="normal",dir=1,**{"pass":True}))
    return g.view(cv_,hour=t["hour"],weather=t["w"],actors=A,vw=vw,vh=vh,y0=y0,stall=t.get("stall",True),t=tt)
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
    lines(im,[TAG],W//2,H-150,26,th["acc"],0); pill(im,W//2,H-80,700,80,"Tải miễn phí trên App Store",36,th)
    im.convert("RGB").save(path)
def overlay(t,look):
    W,H=1080,1920; th=THEMES[look["theme"]]; lay=look["story"]; fg,sh=th["fg"],th["sh"]
    ov=Image.new("RGBA",(W,H),(0,0,0,0)); L=wrap(t["h"],64,W-110)
    if lay=="duoi":
        BH=430; ov.alpha_composite(awning(W,90,12),(0,0)); ov.alpha_composite(band(W,BH,th),(0,H-BH)); d=ImageDraw.Draw(ov); d.rectangle([0,H-BH-10,W,H-BH],fill=th["acc"]+(255,))
        lines(ov,L,W//2,H-BH+75,64,fg,76,sh); draw_text(ov,(W//2,H-110),"Góc Phố Việt · Tải miễn phí trên App Store",32,th["acc"],anchor="mm")
    elif lay=="tren":
        BH=440; ov.alpha_composite(band(W,BH,th),(0,0)); ov.alpha_composite(awning(W,90,12),(0,0)); d=ImageDraw.Draw(ov); d.rectangle([0,BH,W,BH+10],fill=th["acc"]+(255,))
        lines(ov,L,W//2,260,64,fg,76,sh); pill(ov,W//2,H-120,760,96,"Tải miễn phí trên App Store",38,th)
    else:
        ov.alpha_composite(awning(W,90,12),(0,0)); n=len(L); ch=n*76+150; y0=H-ch-230
        card(ov,(60,y0,W-60,y0+ch),th); lines(ov,L,W//2,y0+60,64,th["cardfg"],76); draw_text(ov,(W//2,y0+ch-50),"Xe cà phê của cả khu phố",32,CRIM,anchor="mm")
        pill(ov,W//2,H-120,760,96,"Tải miễn phí trên App Store",38,th)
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
CTA=["Tải Góc Phố Việt miễn phí trên App Store.","Góc Phố Việt có trên App Store, miễn phí, không quảng cáo.","Chơi thử Góc Phố Việt, miễn phí trên App Store.","Mở quầy của bạn: Góc Phố Việt, miễn phí trên App Store."]
TAGS=["#GocPhoViet #CaPhe #GameViet","#GocPhoViet #GameChill #XeCaPhe","#GocPhoViet #LoFi #GameDiDong","#GocPhoViet #PhoHienNha #GameVietNam"]
def caption(t,look):
    r=random.Random(look["cap"]); return f"{r.choice(HOOK)}\n\n{t['c']}\n\n{r.choice(CTA)}\n{r.choice(TAGS)}"
if __name__=="__main__":
    date=datetime.date.today() if len(sys.argv)<2 else datetime.date.fromisoformat(sys.argv[1])
    t,st=pick(date); look=look_for(date,st); JIT=look['jit']; d=f"{OUT}/{date}-{t['k']}"; os.makedirs(d,exist_ok=True)
    post(t,d+"/bai.png",look); story(t,d+"/tin.png",look)
    if not os.environ.get("GPV_NOREEL"): reel(t,d+"/reel.mp4",look)
    open(d+"/caption.txt","w").write(caption(t,look))
    json.dump({"dir":d,"k":t["k"],"look":look},open(OUT+"/moi-nhat.json","w"))
    if "--ghi" in sys.argv: st["done"].append(t["k"]); st.setdefault("look",[]).append(look); json.dump(st,open(STATE,"w"))
    print(d,look)
