"""Thiệp chúc Giáng sinh thuần (không nói về game): bài 1080x1350 và tin 1080x1920. Chạy: python3 noel_loichuc.py <ra>"""
import sys,os,random,io,cairosvg
import daily as D
from daily import *
def bg(W,H):
    random.seed(24)
    s=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
       '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A1B3D"/><stop offset=".6" stop-color="#6B2347"/><stop offset="1" stop-color="#AE1C3F"/></linearGradient></defs>',
       f'<rect width="{W}" height="{H}" fill="url(#g)"/>']
    for _ in range(90):
        x,y,r=random.uniform(0,W),random.uniform(0,H*.85),random.choice([2,3,4,6]); s.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="#FFF8E8" opacity="{random.uniform(.5,.95):.2f}"/>')
    # dây đèn
    pts=[(0,H*.03),(W*.25,H*.11),(W*.5,H*.04),(W*.75,H*.11),(W,H*.03)]
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        s.append(f'<path d="M{x0},{y0} Q{(x0+x1)/2},{max(y0,y1)+H*.05} {x1},{y1}" stroke="#3B2A2A" stroke-width="4" fill="none"/>')
        for k in range(1,6):
            t=k/6; x=x0+(x1-x0)*t; y=(1-t)**2*y0+2*(1-t)*t*(max(y0,y1)+H*.05)+t*t*y1
            c=["#E6B325","#FFF8E8","#7BC47F","#E6B325"][k%4]; s.append(f'<circle cx="{x:.0f}" cy="{y+16:.0f}" r="12" fill="{c}"/><circle cx="{x:.0f}" cy="{y+16:.0f}" r="26" fill="{c}" opacity=".22"/>')
    # cây thông
    cx=W/2; by=H*.895; th=H*(.31 if H<1500 else .34); top=by-th
    tiers=[(0,.45,.20),(.25,.72,.30),(.5,1.0,.40)]
    for i,(a0,a1,hw) in enumerate(tiers):
        s.append(f'<path d="M{cx},{top+th*a0:.0f} L{cx+W*hw:.0f},{top+th*a1:.0f} L{cx-W*hw:.0f},{top+th*a1:.0f} Z" fill="{["#1F6B45","#26804F","#2F9660"][i]}"/>')
    s.append(f'<rect x="{cx-30}" y="{by-4:.0f}" width="60" height="{H*.035:.0f}" fill="#5A3A2A"/>')
    s.append(f'<path d="M{cx},{top-52} l14,34 l36,2 l-28,22 l10,36 l-32,-20 l-32,20 l10,-36 l-28,-22 l36,-2 Z" fill="#E6B325"/>')
    for _ in range(18):
        t=random.uniform(.12,.94); y=top+th*t; hw=(W*.40)*min(1,(t-.0)/1.0)*.8+20; x=cx+random.uniform(-hw,hw)*.9
        s.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="11" fill="{random.choice(["#AE1C3F","#E6B325","#FFF8E8"])}"/>')
    s.append(f'<rect x="0" y="{H*.93:.0f}" width="{W}" height="{H*.07:.0f}" fill="#FFF8E8"/><ellipse cx="{W*.2}" cy="{H*.93:.0f}" rx="{W*.35}" ry="30" fill="#FFF8E8"/><ellipse cx="{W*.8}" cy="{H*.93:.0f}" rx="{W*.4}" ry="34" fill="#FFF8E8"/></svg>')
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring="".join(s).encode()))).convert("RGBA")
def card(W,H,top):
    im=bg(W,H); L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    d.rounded_rectangle([70,top,W-70,top+330],40,fill=(75,46,46,170))
    shadow_text(L,(W//2,top+95),"Giáng sinh",112,GOLD,INK,7); shadow_text(L,(W//2,top+225),"an lành",112,LCR,INK,7)
    im.alpha_composite(L)
    draw_text(im,(W//2,top+400),"Chúc bạn và gia đình một mùa Noel",42,LCR,anchor="mm"); draw_text(im,(W//2,top+455),"ấm áp, bình an và nhiều niềm vui",42,LCR,anchor="mm")
    return im
if __name__=="__main__":
    out=sys.argv[1]; os.makedirs(out,exist_ok=True)
    card(1080,1350,250).convert("RGB").save(out+"/bai-chuc-noel.png"); card(1080,1920,430).convert("RGB").save(out+"/tin-chuc-noel.png"); print("ok")
