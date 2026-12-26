import json
A='/home/claude/goc-pho-viet/public/'
def img(p,st): return f'<img src="file://{A}art/{p}.png" style="{st}">'
CU=[('mai','drink_sua','Cà phê sữa','25K',78,['items/ing_condensed','items/tool_phin','items/tool_ice'],2),
    ('ongbay','drink_den','Cà phê đen','25K',55,['items/tool_phin','items/ing_sugar','items/tool_ice'],1),
    ('lan','drink_tratac','Trà tắc','20K',92,['items/tool_teapot','items/ing_kumquat','items/tool_shaker'],0)]
T=[('items/tool_cups','Ly',.72),('items/tool_phin','Phin',.95),('items/tool_espresso','Máy pha',1.28),('items/ing_condensed','Sữa đặc',.68),('items/ing_milk','Sữa tươi',.8),
   ('items/tool_teapot','Trà',.85),('items/ing_kumquat','Tắc',.72),('items/tool_shaker','Bình lắc',.92),('items/tool_ice','Đá',.72),('sync/pastry','Tủ bánh',1.3)]
def page(l):
    W,H=(956,440) if l else (440,956); o=[]
    wall=0; ct=(232 if l else 452); front=(300 if l else 680)
    # nền tạm: tường, cửa sổ nhìn ra phố, ốp gỗ
    o.append(f'<div style="left:0;top:0;width:{W}px;height:{ct}px;background:radial-gradient(circle at 20% 30%,#f3d58a 0,transparent 40%),radial-gradient(circle at 75% 15%,#f1cf80 0,transparent 45%),#e9c26c"></div>')
    wy=(ct-70); o.append(f'<div class="wood" style="left:0;top:{wy}px;width:{W}px;height:70px"></div>')
    def win(x,y,w,h,src,pos='center'): o.append(f'<div class="win" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background-image:url(file:///home/claude/loi/rm/m/{src});background-position:{pos}"><p class="awn"></p></div>')
    def shut(x,y,w,h): o.append(f'<div class="shut" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px"></div>')
    if l:
        win(0,34,150,ct-34,'door.jpg'); win(246,40,440,124,'win.jpg','center 42%'); shut(212,40,30,130); shut(690,40,30,130)
        sh=[(748,104,150)]
    else:
        win(112,150,226,190,'win.jpg'); shut(80,150,28,196); shut(342,150,28,196); sh=[(-24,200,96),(376,200,96)]
    for x,y,w in sh:
        o.append(img('ui97/shelf',f'left:{x}px;top:{y}px;width:{w}px'))
        for i,k in enumerate(['ing_tea','ing_topping','ing_beans','ing_sugar'][:4 if l else 2]): o.append(img('items/'+k,f'left:{x+8+i*35}px;top:{y-33}px;width:36px'))
    # khách
    cw=W/3 if not l else 200; x0=0 if not l else 178; ph=(172 if l else 188)
    for i,(p,dr,n,pr,pt,_,_) in enumerate(CU):
        cx=x0+cw*i+cw/2; o.append(img('chars/portrait_'+p,f'left:{cx-ph/2}px;top:{ct-ph+4}px;width:{ph}px;height:{ph}px'))
    # mặt quầy
    o.append(f'<div class="stone" style="left:0;top:{ct}px;width:{W}px;height:{front-ct-12}px"></div><div class="edge" style="left:0;top:{front-14}px;width:{W}px;height:14px"></div>')
    o.append(f'<div class="wood dk" style="left:0;top:{front}px;width:{W}px;height:{H-front}px"></div>')
    # phiếu gọi món
    for i,(p,dr,n,pr,pt,_,_) in enumerate(CU):
        cx=x0+cw*i+cw/2; w=(136 if l else 134); y=(ct-ph-38 if l else ct-ph-44); y=max(y,40 if l else 0)
        if l:y=38
        o.append(f'<div class="tk" style="left:{cx-w/2}px;top:{y}px;width:{w}px"><img src="file://{A}art/items/{dr}.png"><div><b>{n}</b><span>{pr}</span><i><u style="width:{pt}%;background:{"#6aa84f" if pt>60 else "#e0a030"}"></u></i></div></div>')
    # đồ nghề
    def tool(k,n,s,cx,by,b,lab=True):
        w=b*s; o.append(f'<img class="tl" src="file://{A}art/{k}.png" style="left:{cx-w/2}px;top:{by-w}px;width:{w}px;height:{w}px;object-fit:contain;object-position:bottom">')
        o.append(f'<div class="nm" style="left:{cx-40}px;top:{by+1}px;width:80px">{n}</div>')
    if l:
        xs=[52,136,232,322,396,480,562,638,712,818]
        for (k,n,s),x in zip(T,xs): tool(k,n,s,x+20,front-31,84)
    else:
        for (k,n,s),x in zip(T[:5],[44,122,218,316,394]): tool(k,n,s,x,front-130,84)
        for (k,n,s),x in zip(T[5:],[46,128,208,290,384]): tool(k,n,1.15 if 'pastry' in k else s,x,front-36,80)
    # mâm
    tw=(226 if l else 140); ty=front+(22 if l else 44)
    for i,(p,dr,n,pr,pt,st,done) in enumerate(CU):
        cx=(W/2+(i-1)*250-20 if l else W/6+W/3*i); h=tw*.42 if l else 158
        o.append(f'<div class="mam {"on" if i==0 else ""}" style="left:{cx-tw/2}px;top:{ty}px;width:{tw}px;height:{h}px"></div>')
        c=['p96_cup_layer','tool_coffee','tool_cups'][i]
        if l:
            o.append(img('items/'+c,f'left:{cx-tw/2+10}px;top:{ty-14}px;width:92px'))
            for j,s in enumerate(st): o.append(f'<div class="st {"ok" if j<done else "nx" if j==done else ""}" style="left:{cx-6+j*35}px;top:{ty+34}px;width:32px;height:32px"><img src="file://{A}art/{s}.png"></div>')
            o.append(f'<div class="fc" style="left:{cx+tw/2-40}px;top:{ty-8}px;width:36px;height:36px"><img src="file://{A}art/chars/portrait_{p}.png"></div>')
        else:
            o.append(img('items/'+c,f'left:{cx-46}px;top:{ty-8}px;width:92px'))
            for j,s in enumerate(st): o.append(f'<div class="st {"ok" if j<done else "nx" if j==done else ""}" style="left:{cx-56+j*39}px;top:{ty+92}px;width:34px;height:34px"><img src="file://{A}art/{s}.png"></div>')
            o.append(f'<div class="fc" style="left:{cx+tw/2-36}px;top:{ty-14}px;width:38px;height:38px"><img src="file://{A}art/chars/portrait_{p}.png"></div>')
        o.append(f'<div class="pl" style="left:{cx-55}px;top:{ty+h-8}px;width:110px">{n}</div>')
    # thanh trên
    sy=6 if l else 62
    def pill(x,w,ic,t): o.append(f'<div class="pill" style="left:{x}px;top:{sy}px;width:{w}px">'+(f'<img src="file://{A}art/hud/{ic}.png">' if ic else '')+f'{t}</div>')
    if l: pill(66,110,'ic_sun','Ngày 5&nbsp; 11:42');pill(600,104,'ic_money','2.480.000đ');pill(712,58,'ic_star','186');o.append(f'<div class="red" style="left:780px;top:{sy}px;width:80px">Ra phố</div>');o.append(img('hud/ic_gear',f'left:868px;top:{sy-1}px;width:27px'))
    else: pill(10,116,'ic_sun','Ngày 5&nbsp; 11:42');pill(134,112,'ic_money','2.480.000đ');pill(254,58,'ic_star','186');o.append(f'<div class="red" style="left:320px;top:{sy}px;width:74px">Ra phố</div>');o.append(img('hud/ic_gear',f'left:402px;top:{sy-1}px;width:28px'))
    css='''@font-face{font-family:V;src:url(file://%sfonts/BeVietnamPro-Bold.woff2)}*{box-sizing:border-box;margin:0}body{width:%dpx;height:%dpx;overflow:hidden;position:relative;font:11px V;color:#4a3222}
body>*{position:absolute}.wood{background:repeating-linear-gradient(90deg,#a8754b 0 26px,#8d5e3a 26px 28px);border-top:4px solid #6e4629}.wood.dk{background:repeating-linear-gradient(0deg,#9a6a44 0 38px,#7d5233 38px 40px);border:0}
.win{border:7px solid #7d5233;border-radius:4px;background-size:cover;box-shadow:0 0 0 2px #4a3222}.shut{background:repeating-linear-gradient(0deg,#6f9a7e 0 7px,#557d64 7px 9px);border:2px solid #4a3222;border-radius:3px}
.awn{height:15px;background:repeating-linear-gradient(90deg,#cf5b4b 0 13px,#fbf3e2 13px 26px);border-bottom:2px solid #4a3222;border-radius:0 0 5px 5px}.stone{background:linear-gradient(#efe4cf,#f8f0e0)}.edge{background:#b98250;border-top:2px solid #4a3222;border-bottom:2px solid #4a3222}
.tk{background:#fdf5e2;border:2px solid #6e4629;border-radius:9px;padding:3px 7px 5px 3px;display:flex;align-items:center;gap:3px}.tk img{width:36px;height:36px}.tk div{flex:1;position:relative}.tk b{display:block;font-size:11px;line-height:13px;white-space:nowrap}.tk span{font-size:10px;color:#a0632b}.tk i{display:block;height:6px;background:#dccdb0;border-radius:4px;margin-top:2px;overflow:hidden}.tk u{display:block;height:100%%}
.nm{text-align:center;font-size:9.5px;white-space:nowrap}.mam{background:#f7f1e4;border:5px solid #5b86a6;border-radius:18px;box-shadow:0 0 0 2px #3d4f5c,0 5px 0 rgba(50,30,15,.35),inset 0 0 0 3px #fff}.mam.on{box-shadow:0 0 0 2px #3d4f5c,0 0 0 6px #f0bf4c,inset 0 0 0 3px #fff}
.st{border-radius:50%%;border:2px solid #b7a78b;background:#fffaf0;display:grid;place-items:center;position:absolute}.st img{width:78%%}.st.ok{border-color:#5d9a48}.st.ok:after{content:"✓";position:absolute;right:-5px;top:-6px;width:14px;height:14px;border-radius:50%%;background:#5d9a48;color:#fff;font:700 9px/14px sans-serif;text-align:center}.st.nx{border:3px solid #e9a92f}
.fc{border:2px solid #6e4629;border-radius:9px;background:#f0dcae;overflow:hidden}.fc img{width:160%%;margin:-6%% 0 0 -30%%}.pl{background:#fdf5e2;border:2px solid #6e4629;border-radius:6px;text-align:center;font-size:11px;line-height:16px}
.pill{height:26px;background:#fdf5e2;border:2px solid #8a5d3c;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:3px;font-size:11px;white-space:nowrap}.pill img{height:20px}.red{height:27px;background:#cf5b4b;border:2px solid #7c2f25;border-radius:9px;color:#fff;text-align:center;line-height:22px;font-size:12px}'''%(A,W,H)
    open('l.html' if l else 'p.html','w').write(f'<meta charset=utf8><style>{css}</style><body>'+''.join(o))
page(1);page(0)
