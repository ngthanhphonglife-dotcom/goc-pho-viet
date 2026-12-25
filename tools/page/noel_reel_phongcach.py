"""Reel chúc Noel THUẦN, vẽ mới theo phong cách game (không dùng cảnh quay game): nhà phố, mái hiên, đèn dây, tuyết, ly cà phê bốc khói.
Chạy: python3 noel_reel_phongcach.py <ra>"""
import sys,os,io,math,random,shutil,subprocess,cairosvg
import daily as D
from daily import *
FPS=24; W,H=1080,1920; DUR=14.5
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
BULBS=[]
def bg():
    random.seed(7); s=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
     '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241836"/><stop offset=".45" stop-color="#5B2A55"/><stop offset=".75" stop-color="#8C3550"/></linearGradient></defs>',
     f'<rect width="{W}" height="{H}" fill="url(#g)"/>']
    for _ in range(70):
        s.append(f'<circle cx="{random.uniform(0,W):.0f}" cy="{random.uniform(120,700):.0f}" r="{random.choice([2,2,3,4])}" fill="#FFF8E8" opacity="{random.uniform(.45,.9):.2f}"/>')
    s.append('<circle cx="850" cy="560" r="58" fill="#F6E7B8"/><circle cx="878" cy="545" r="52" fill="#4A2A5A"/>')
    # nhà xa
    for x,w,h in [(0,150,330),(130,120,420),(800,140,380),(930,170,300)]:
        s.append(f'<rect x="{x}" y="{1010-h}" width="{w}" height="{h+40}" fill="#3A2447"/>')
        for i in range(3):
            for j in range(h//110): s.append(f'<rect x="{x+22+i*40}" y="{1010-h+30+j*90}" width="22" height="32" fill="#F3C969" opacity=".55"/>')
    # ba nhà phố
    walls=["#E3B64F","#F1E0BC","#D98C7A"]; 
    for k,(x0,wc) in enumerate(zip([-20,350,720],walls)):
        w=380; top=800
        s.append(f'<rect x="{x0}" y="{top}" width="{w}" height="560" fill="{wc}"/>')
        s.append(f'<path d="M{x0-20},{top} L{x0+40},{top-90} L{x0+w-40},{top-90} L{x0+w+20},{top} Z" fill="#9E4630"/>')
        for r in range(6): s.append(f'<path d="M{x0-20+r*10},{top-r*15} L{x0+w+20-r*10},{top-r*15}" stroke="#7E3524" stroke-width="3"/>')
        for wx in (x0+50,x0+w-130):
            s.append(f'<rect x="{wx}" y="{top+50}" width="80" height="120" fill="#FFD36B"/><rect x="{wx-8}" y="{top+42}" width="96" height="136" fill="none" stroke="#6E4A36" stroke-width="10"/><line x1="{wx+40}" y1="{top+50}" x2="{wx+40}" y2="{top+170}" stroke="#6E4A36" stroke-width="6"/><circle cx="{wx+40}" cy="{top+110}" r="70" fill="#FFD36B" opacity=".18"/>')
        # cửa tiệm + mái hiên sọc
        dx=x0+w/2-90
        s.append(f'<rect x="{dx}" y="{top+290}" width="180" height="270" fill="#FFC85A"/><rect x="{dx+20}" y="{top+330}" width="140" height="230" fill="#FFE6A8" opacity=".6"/>')
        n=6; aw=220; ax=x0+w/2-aw/2
        for i in range(n): s.append(f'<path d="M{ax+i*aw/n},{top+230} h{aw/n} v40 a{aw/n/2},{aw/n/2} 0 0 1 -{aw/n},0 Z" fill="{"#AE1C3F" if i%2==0 else "#FFF8E8"}"/>')
        s.append(f'<rect x="{x0+w/2-80}" y="{top+190}" width="160" height="44" rx="8" fill="#4B2E2E"/>')
    # vỉa hè
    s.append(f'<rect x="0" y="1360" width="{W}" height="{H-1360}" fill="#8E7F88"/>')
    for y in range(1360,H,70): s.append(f'<line x1="0" y1="{y}" x2="{W}" y2="{y}" stroke="#74666F" stroke-width="3"/>')
    for x in range(0,W,110):
        for y in range(1360,H,140): s.append(f'<line x1="{x+(55 if (y//70)%2 else 0)}" y1="{y}" x2="{x+(55 if (y//70)%2 else 0)}" y2="{y+70}" stroke="#74666F" stroke-width="3"/>')
    s.append(f'<rect x="0" y="1352" width="{W}" height="14" fill="#B8A9B0"/>')
    # cây thông bên trái
    cx,by,top=170,1400,820
    for a0,a1,hw,c in [(0,.45,70,"#1F6B45"),(.25,.72,105,"#26804F"),(.5,1.0,140,"#2F9660")]:
        h=by-top; s.append(f'<path d="M{cx},{top+h*a0:.0f} L{cx+hw},{top+h*a1:.0f} L{cx-hw},{top+h*a1:.0f} Z" fill="{c}"/>')
    s.append(f'<rect x="{cx-22}" y="{by-4}" width="44" height="40" fill="#5A3A2A"/><path d="M{cx},{top-44} l11,27 l28,2 l-22,17 l8,28 l-25,-16 l-25,16 l8,-28 l-22,-17 l28,-2 Z" fill="#E6B325"/>')
    for _ in range(11):
        t=random.uniform(.15,.95); y=top+(by-top)*t; hw=(20+140*t)*.8; x=cx+random.uniform(-hw,hw); BULBS.append((x,y,random.choice(["#E6B325","#FFF8E8","#AE1C3F"])))
    # bàn và ly cà phê
    s.append('<ellipse cx="640" cy="1478" rx="190" ry="22" fill="#000" opacity=".18"/>')
    s.append('<rect x="480" y="1430" width="320" height="36" rx="10" fill="#FFF8E8"/><rect x="480" y="1430" width="320" height="36" rx="10" fill="none" stroke="#AE1C3F" stroke-width="5" stroke-dasharray="22 22"/><rect x="540" y="1466" width="18" height="34" fill="#6E4A36"/><rect x="722" y="1466" width="18" height="34" fill="#6E4A36"/>')
    s.append('<ellipse cx="640" cy="1428" rx="120" ry="16" fill="#E8DCC8"/><path d="M560,1330 h160 l-14,92 h-132 Z" fill="#FFF8E8"/><ellipse cx="640" cy="1330" rx="80" ry="12" fill="#6B3A22"/><path d="M720,1350 q52,6 40,40 q-8,24 -42,22" stroke="#FFF8E8" stroke-width="14" fill="none"/><rect x="576" y="1372" width="128" height="22" fill="#AE1C3F" opacity=".85"/>')
    # dây đèn qua các mái
    pts=[(0,740),(270,800),(540,730),(810,800),(1080,740)]
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        s.append(f'<path d="M{x0},{y0} Q{(x0+x1)/2},{max(y0,y1)+50} {x1},{y1}" stroke="#2E2024" stroke-width="4" fill="none"/>')
        for k in range(1,6):
            t=k/6; x=x0+(x1-x0)*t; y=(1-t)**2*y0+2*(1-t)*t*(max(y0,y1)+50)+t*t*y1; BULBS.append((x,y+16,["#E6B325","#FFF8E8","#7BC47F","#E6B325"][k%4]))
    s.append('</svg>'); return Image.open(io.BytesIO(cairosvg.svg2png(bytestring="".join(s).encode()))).convert("RGBA")
def hexrgb(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def box(l1,l2,c1,c2):
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L); d.rounded_rectangle([40,275,980,460],36,fill=INK+(175,))
    shadow_text(L,(510,330),l1,57,c1,INK,5); shadow_text(L,(510,405),l2,57,c2,INK,5); return L
def fadeL(L,a):
    L=L.copy(); L.putalpha(L.getchannel("A").point(lambda v:int(v*max(0,min(1,a))))); return L
def main(out):
    os.makedirs(out,exist_ok=True); base=bg(); aw=awning(W,100,12)
    random.seed(3); snow=[(random.uniform(0,W),random.uniform(0,H),random.choice([3,4,5,7,9]),random.uniform(60,160),random.uniform(0,6.28)) for _ in range(130)]
    seq=[(0.4,4.2,box("Giáng sinh","an lành",GOLD,LCR)),(4.6,8.2,box("Chúc bạn và gia đình","một mùa Noel ấm áp",LCR,GOLD)),(8.6,12.2,box("Mong đêm nay có người thương","và một ly đồ uống nóng",GOLD,LCR)),(12.6,DUR,box("Merry Christmas","Giáng sinh vui vẻ",LCR,GOLD))]
    tmp=out+"/fr"; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp); n=int(FPS*DUR)
    for i in range(n):
        t=i/FPS; im=base.copy(); ov=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(ov)
        for k,(x,y,c) in enumerate(BULBS):
            a=.55+.45*math.sin(t*3+k*1.7); r,g,b=hexrgb(c)
            d.ellipse([x-34,y-34,x+34,y+34],fill=(r,g,b,int(55*a))); d.ellipse([x-11,y-11,x+11,y+11],fill=(r,g,b,int(255*(.6+.4*a))))
        for w in range(3):  # khói
            for j in range(26):
                u=j/26; yy=1315-u*230-((t*60+w*40)%40)*0+0; xx=640+(w-1)*34+math.sin(t*2.2+u*5+w*2)*(14+u*26); al=int(150*(1-u)*(.5+.5*math.sin(t*1.5+w)))
                d.ellipse([xx-9-u*8,yy-9-u*8,xx+9+u*8,yy+9+u*8],fill=(255,248,232,al))
        for x,y,r,v,ph in snow:
            yy=(y+t*v)%H; xx=(x+math.sin(t*1.2+ph)*30+t*10)%W; d.ellipse([xx-r,yy-r,xx+r,yy+r],fill=(255,255,255,235 if r>4 else 190))
        im.alpha_composite(ov); im.alpha_composite(aw,(0,0))
        for s0,s1,L in seq:
            a=ease((t-s0)/0.5)*(1-ease((t-(s1-0.5))/0.5)) if s1<DUR else ease((t-s0)/0.5)*(1-ease((t-(DUR-0.6))/0.5))
            if a>0: im.alpha_composite(fadeL(L,a))
        im.convert("RGB").save(f"{tmp}/{i:04d}.jpg",quality=92)
    lofi(out+"/nhac.wav",int(DUR)+1,76,12.0)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",tmp+"/%04d.jpg","-i",out+"/nhac.wav","-af",f"afade=t=out:st={DUR-1.2}:d=1.2","-t",str(DUR),"-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",out+"/reel-chuc-noel-ve.mp4"],check=True)
if __name__=="__main__": main(sys.argv[1]); print("ok")
