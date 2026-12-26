A='/home/claude/goc-pho-viet/public/';Q='/home/claude/loi/tq/'
G=lambda k:f'file://{A}art/{k}.png'
N=lambda k:f'file://{Q}out/{k}.png'
CU={1:[('kh12','drink_sua','Cà phê sữa','25K',78,['items/ing_condensed','items/tool_phin','items/tool_ice'],2,'items/p96_cup_layer'),('kh16','drink_den','Cà phê đen','25K',55,['items/tool_phin','items/ing_sugar','items/tool_ice'],1,'items/tool_coffee'),('kh11','drink_tratac','Trà tắc','20K',92,['items/tool_teapot','items/ing_kumquat','items/tool_shaker'],0,'items/tool_cups')]}
CU[0]=[('kh13',)+CU[1][0][1:],('kh8',)+CU[1][1][1:],('kh3',)+CU[1][2][1:]]
R=[(N('kely'),'Ly',1.05),(G('items/tool_phin'),'Phin',.8),(N('mayepha'),'Máy pha',1.35),(G('items/ing_condensed'),'Sữa đặc',.6),(G('items/ing_milk'),'Sữa tươi',.68),(G('items/ing_sugar'),'Đường',.66),
   (G('items/tool_teapot'),'Trà',.76),(G('items/ing_kumquat'),'Tắc',.64),(G('items/tool_shaker'),'Bình lắc',.84),(N('thungda'),'Đá',1.0),(N('tubanh'),'Tủ bánh',1.2),(N('thungrac'),'Đổ bỏ',.72)]
def page(l):
    W,H=(956,440) if l else (440,956);o=[];ct,fr=(238,300) if l else (452,682)
    s=(W/1344) if l else (ct-0)/604
    ix,iy=(0,ct-575*s) if l else (W/2-672*s,ct-604*s)
    o.append(f'<div style="left:0;top:0;width:{W}px;height:{ct}px;overflow:hidden"><img src="file://{Q}nen.png" style="position:absolute;left:{ix}px;top:{iy}px;width:{1344*s}px"></div>')
    # mặt quầy: dải đá, mép gỗ, gạch bông, gỗ (lấy từ tranh quầy, bỏ góc phải)
    k=.44; q=lambda y0,y1,top,h:f'<div style="left:0;top:{top}px;width:{W}px;height:{h}px;background:url(file://{Q}quay_t.jpg) 0 {-y0*k}px/{1127*k}px {756*k}px repeat-x;"></div>'
    o.append(f'<div style="left:0;top:{ct}px;width:{W}px;height:{fr-ct}px;overflow:hidden"><img src="file://{Q}quay.jpg" style="position:absolute;left:0;bottom:{-(756-376)*max(W/1344,(fr-ct)/376)}px;width:{1344*max(W/1344,(fr-ct)/376)}px"></div>')
    o.append(q(376,756,fr,H-fr)); 
    if H-fr>380*k: o.append(f'<div style="left:0;top:{fr+380*k-1}px;width:{W}px;height:{H-fr-380*k+1}px;background:url(file://{Q}go.jpg) 0 0/{1127*k}px {150*k}px"></div>')
    cu=CU[l];cw=(200 if l else W/3);x0=(178 if l else 0);ph=(158 if l else 206)
    for i,c in enumerate(cu):
        cx=x0+cw*i+cw/2;h=ph*(.93 if c[0]=='kh3' else 1.04 if c[0]=='khx' else 1)
        o.append(f'<img src="{N(c[0])}" style="left:{cx}px;top:{ct-h+2}px;height:{h}px;transform:translateX(-50%)">')
    o.append(f'<div style="left:0;top:{ct-1}px;width:{W}px;height:3px;background:#5a3f2c"></div>')
    for i,c in enumerate(cu):
        cx=x0+cw*i+cw/2;w=136;y=(31 if l else ct-ph-56)
        o.append(f'<div class="tk" style="left:{cx-w/2}px;top:{y}px;width:{w}px"><img src="{G("items/"+c[1])}"><div><b>{c[2]}</b><span>{c[3]}</span><i><u style="width:{c[4]}%;background:{"#6aa84f" if c[4]>60 else "#e0a030"}"></u></i></div></div>')
    def tool(t,cx,by,b):
        w=b*t[2];o.append(f'<img class="tl" src="{t[0]}" style="left:{cx-w/2}px;top:{by-w}px;width:{w}px;height:{w}px;object-fit:contain;object-position:bottom"><div class="nm" style="left:{cx-40}px;top:{by}px;width:80px">{t[1]}</div>')
    if l:
        for t,x in zip(R,[92,166,250,330,388,446,510,570,626,702,800,882]): tool(t,x,fr-17,84)
    else:
        for t,x in zip(R[:6],[50,118,202,281,342,402]): tool(t,x,fr-130,88)
        for t,x in zip(R[6:],[42,112,170,242,326,404]): tool((t[0],t[1],1.04 if t[1]=='Tủ bánh' else .96 if t[1]=='Đá' else t[2]),x,fr-18,88)
    tw=(222 if l else 138);th=(104 if l else 168);ty=fr+(24 if l else 62)
    for i,c in enumerate(cu):
        cx=(W/2+(i-1)*244-10 if l else W/6+W/3*i)
        o.append(f'<div class="mam {"on" if i==0 else ""}" style="left:{cx-tw/2}px;top:{ty}px;width:{tw}px;height:{th}px"></div>')
        cs=(88 if l else 92);lx=(cx-tw/2+14 if l else cx-46);cy=(ty-6 if l else ty-6)
        o.append(f'<img src="{G(c[7])}" style="left:{lx}px;top:{cy}px;width:{cs}px">')
        for j,st in enumerate(c[5]):
            sx=(cx-8+j*34 if l else cx-54+j*37);sy=(ty+36 if l else ty+94)
            src=N('thungda') if st=='items/tool_ice' else G(st)
            o.append(f'<div class="st {"ok" if j<c[6] else "nx" if j==c[6] else ""}" style="left:{sx}px;top:{sy}px"><img src="{src}"></div>')
        o.append(f'<div class="fc" style="left:{cx+tw/2-(40 if l else 38)}px;top:{ty-12}px"><img src="{N(c[0])}"></div><div class="pl" style="left:{cx-55}px;top:{ty+th-9}px">{c[2]}</div>')
    sy=6 if l else 62
    def pill(x,w,ic,t): o.append(f'<div class="pill" style="left:{x}px;top:{sy}px;width:{w}px"><img src="{G("hud/"+ic)}">{t}</div>')
    if l: pill(66,110,'ic_sun','Ngày 5&nbsp; 11:42');pill(600,104,'ic_money','2.480.000đ');pill(712,58,'ic_star','186');o.append(f'<div class="red" style="left:780px;top:{sy}px;width:80px">Ra phố</div><img src="{G("hud/ic_gear")}" style="left:868px;top:{sy-1}px;width:27px">')
    else: pill(10,116,'ic_sun','Ngày 5&nbsp; 11:42');pill(134,112,'ic_money','2.480.000đ');pill(254,58,'ic_star','186');o.append(f'<div class="red" style="left:320px;top:{sy}px;width:74px">Ra phố</div><img src="{G("hud/ic_gear")}" style="left:402px;top:{sy-1}px;width:28px">')
    css='''@font-face{font-family:V;src:url(file://%sfonts/BeVietnamPro-Bold.woff2)}*{box-sizing:border-box;margin:0}body{width:%dpx;height:%dpx;overflow:hidden;position:relative;font:11px V;color:#4a3222}body>*{position:absolute}
.tl{filter:drop-shadow(0 2px 1px rgba(70,45,20,.35))}.tk{background:#fdf5e2;border:2px solid #6e4629;border-radius:9px;padding:2px 7px 4px 3px;display:flex;align-items:center;gap:3px;box-shadow:0 2px 0 rgba(70,45,20,.3)}.tk img{width:36px;height:36px}.tk div{flex:1}.tk b{display:block;font-size:11px;line-height:13px;white-space:nowrap}.tk span{font-size:10px;color:#a0632b}.tk i{display:block;height:6px;background:#dccdb0;border-radius:4px;margin-top:2px;overflow:hidden}.tk u{display:block;height:100%%}
.nm{text-align:center;font-size:9.5px;white-space:nowrap}.mam{border-style:solid;border-width:16px 22px 26px;border-image:url(file://%sout/mamvuong.png) 58 58 74 58 fill/22px 26px 32px 26px stretch;filter:drop-shadow(0 4px 2px rgba(50,30,15,.4))}.mam.on{filter:drop-shadow(0 0 2px #ffc93c) drop-shadow(0 0 5px #ffc93c)}
.st{width:32px;height:32px;border-radius:50%%;border:2px solid #b7a78b;background:#fffaf0;display:grid;place-items:center}.st img{width:76%%;height:76%%;object-fit:contain}.st.ok{border-color:#5d9a48}.st.ok:after{content:"✓";position:absolute;right:-5px;top:-6px;width:14px;height:14px;border-radius:50%%;background:#5d9a48;color:#fff;font:700 9px/14px sans-serif;text-align:center}.st.nx{border:3px solid #e9a92f}
.fc{width:38px;height:38px;border:2px solid #6e4629;border-radius:9px;background:#f0dcae;overflow:hidden}.fc img{width:112%%;margin:1%% 0 0 -6%%}.pl{width:110px;background:#fdf5e2;border:2px solid #6e4629;border-radius:6px;text-align:center;font-size:11px;line-height:16px}
.pill{height:26px;background:#fdf5e2;border:2px solid #8a5d3c;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:3px;white-space:nowrap}.pill img{height:20px}.red{height:27px;background:#cf5b4b;border:2px solid #7c2f25;border-radius:9px;color:#fff;text-align:center;line-height:22px;font-size:12px}'''%(A,W,H,Q)
    open('l.html' if l else 'p.html','w').write(f'<meta charset=utf8><style>{css}</style><body>'+''.join(o))
from PIL import Image
q=Image.open('quay.jpg').convert('RGB')
q.crop((109,0,1236,756)).save('quay_t.jpg',quality=95);w=Image.open('quay.jpg').convert('RGB').crop((109,556,1122,706));t=Image.new('RGB',(1127,150));t.paste(w,(0,0));t.paste(w.crop((0,0,114,150)),(1013,0));t.save('go.jpg',quality=95)
page(1);page(0)
