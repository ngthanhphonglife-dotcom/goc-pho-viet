const cv=document.getElementById('c'),X=cv.getContext('2d',{willReadFrequently:true}),W=1080,H=1920,FPS=60,TOTAL=28.8;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a));
const io=u=>u*u*u*(u*(u*6-15)+10),out=u=>1-Math.pow(1-u,3),inn=u=>u*u*u;
const back=(u,k=1.7)=>{u=clamp(u);return 1+(k+1)*Math.pow(u-1,3)+k*Math.pow(u-1,2)};
const spring=(t,f=2.2,d=5)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);      // bật rồi lắng
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const INK='#4a2a1c',BROWN='#6b3f2a',RED='#c9503a',A={},Wk={coba:[226,5],mai:[200,1],chutu:[247,2],shipper:[236,0],girl:[241,5]};
const load=(n,u)=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{A[n]=i;r()};i.onerror=()=>j(u);i.src=u});
let cupCv;
window.ready=(async()=>{
  await Promise.all([...['cart','wheel1','wheel2','load_track','load_fill','logo','icon','mb_cream','prop_milkcan','phin','cup_hi','done_hi',...Object.keys(Wk)].map(n=>load(n,`assets/${n}.png`)),load('load_bg','assets/load_bg.jpg'),load('brew_bg','assets/brew_bg.jpg'),document.fonts.load('700 60px BV','Đ'),document.fonts.load('500 60px BV','Đ')]);
  cupCv=document.createElement('canvas');cupCv.width=1024;cupCv.height=Math.round(1024*K.CUP_H/256);
})();
const CL={A:{t0:1.9,n:648},C:{t0:16.5,n:360}};
let frames={};
window.need=async t=>{for(const c in CL){const k=CL[c],i=Math.round((t-k.t0)*FPS);const on=c==='A'?t>=2.3&&t<13.05:t>=16.55&&t<22.6;
  if(!on){frames[c]=null;continue}const j=clamp(i,0,k.n-1),im=new Image();im.fx=c==='A'?FIX[j]:[0,0];im.src=`clip${c}/${String(j).padStart(4,'0')}.jpg`;await im.decode();frames[c]=im}};
// ---------- chữ
function text(s,x,y,size,o={}){X.save();X.font=`${o.w||700} ${size}px BV`;X.textAlign=o.al||'center';X.textBaseline='alphabetic';if(o.st){X.lineJoin='round';X.lineWidth=o.sw||10;X.strokeStyle=o.st;X.strokeText(s,x,y)}X.fillStyle=o.c||INK;X.fillText(s,x,y);X.restore()}
function pop(s,x,y,size,t,o={}){                                                   // từng chữ cái nảy lên
  X.save();X.font=`700 ${size}px BV`;const tw=X.measureText(s).width;X.restore();let i=0;const words=s.split(' ');let acc='';
  words.forEach((w,k)=>{X.save();X.font=`700 ${size}px BV`;const x0=x-tw/2+X.measureText(acc).width,ww=X.measureText(w).width;X.restore();acc+=w+' ';
    const u=t-k*(o.gap??.09);if(u<=0)return;const s1=lerp(.3,1,spring(u,2,7));X.save();X.translate(x0+ww/2,y-size*.33);X.scale(s1,s1);X.globalAlpha*=clamp(u/.1);text(w,0,size*.33,size,o);X.restore()})}
// ---------- phần trăm + vị trí thanh
const PK=[[0,2],[1.2,7],[2.4,13],[4.8,27],[7.2,40],[9.6,53],[12,64],[14.4,74],[16.8,83],[19.2,91],[21.6,97],[22.8,99],[99,99]];
function pct(t){let i=0;while(t>PK[i+1][0])i++;const [a,p]=PK[i],[b,q]=PK[i+1];const u=seg(t,a,b);
  if(t>=22.8)return 99;const n=Math.round((b-a)/.6),k=Math.min(n-1,Math.floor(u*n)),f=u*n-k;return lerp(p,q,lerp(u,(k+io(f))/n,.55))}
const BX=120,BW=780,TR_H=BW*129/900,FX0=BX+BW*.054,FW=BW*.892;
const BY0=1160,BY1=372;
const edge=t=>t<4?H+30-(H+110)*io(seg(t,2.4,3.35)):t<21.6?-80:lerp(-80,H+70,io(seg(t,21.65,22.55)));
const solve=(y,a,b)=>{for(let i=0;i<40;i++){const m=(a+b)/2;(edge(m)>y)===(edge(a)>y)?a=m:b=m}return a};
const TU=solve(BY1+160,2.4,3),TD=solve(BY0-50,21.7,22.5);                          // trục cuốn đẩy thanh lên, rồi kéo thanh xuống
function barY(t){if(t<TU)return Math.min(BY0,edge(t)-160);if(t<21.7){const q=t-TU;return BY1-150*Math.exp(-5.5*q)*Math.sin(q*8.5)}
  if(t<TD)return Math.max(BY1,edge(t)+50);const q=t-TD;return BY0+110*Math.exp(-6*q)*Math.sin(q*10)}
const vel=(f,t)=>(f(t+.01)-f(t-.01))/.02;
function cart(x,base,s,roll,tilt,bob){                                             // gốc: tâm bánh lớn chạm đường ray
  X.save();X.translate(x,base);X.rotate(tilt);X.scale(s,s);
  X.save();X.translate(-250,-425+bob);X.drawImage(A.cart,0,0);X.restore();
  for(const [im,cx,cy] of [[A.wheel1,169,371],[A.wheel2,378,401]]){X.save();X.translate(cx-250,cy-425);X.rotate(roll/(im.width/2*s));X.drawImage(im,-im.width/2,-im.height/2);X.restore()}
  // hơi nước từ phin và ấm
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){const u=((T*0.62+i/4+j*.13)%1);X.globalAlpha=Math.sin(u*Math.PI)*.75;X.fillStyle='#fffaf0';X.beginPath();X.arc((j?345:148)-250+Math.sin(u*5+i+j)*9-u*18*clamp(cv_/200,-2,2),(j?168:158)-425-u*70,7+u*13,0,7);X.fill()}
  X.restore()}
let T=0,cv_=0;
const cartX=t=>FX0+FW*pct(t)/100;
function stall(t){return t<22.8?0:Math.max(0,Math.sin((t-22.8)*Math.PI/1.2))**2*Math.sign(1)}
function bar(t){
  const y=barY(t),vy=vel(barY,t),p=pct(t),sag=clamp(vy/60,-14,14);
  let x=cartX(t),tilt=clamp(-vel(cartX,t)/9000,-.06,.06),roll=x;
  if(t>22.7&&t<25.0){const q=(t-22.8)%1.2,k=seg(t,22.7,22.9)*(1-seg(t,24.9,25)),l=q<.3?io(q/.3):q<.42?1:1-back((q-.42)/.6,2.4);const d=k*l*17;x+=d;roll+=d;tilt-=k*.07*Math.sin(clamp(q/.5)*Math.PI)}
  cv_=vel(cartX,t);
  X.save();X.shadowColor='rgba(60,30,15,.35)';X.shadowBlur=18;X.shadowOffsetY=9;X.drawImage(A.load_track,BX,y+sag,BW,TR_H);X.restore();
  const fw=FW*p/100,fh=TR_H*.42,fy=y+sag+(TR_H-fh)/2+1;
  X.save();X.beginPath();X.roundRect(FX0,fy,Math.max(fh,fw),fh,fh/2);X.clip();X.drawImage(A.load_fill,FX0,fy,FW,fh);
  for(let i=0;i<5;i++){const sx=FX0+((t*190+i*180)%900)-90;const g=X.createLinearGradient(sx,0,sx+80,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');X.fillStyle=g;X.transform(1,0,-.35,1,(fy+fh/2)*.35,0);X.fillRect(sx,fy,80,fh);X.transform(1,0,.35,1,-(fy+fh/2)*.35,0)}
  X.restore();
  const lab=Math.round(p)+'%';const lx=p<52?FX0+FW-10:FX0+22;text(lab,lx,fy+fh/2+15,42,{al:p<52?'right':'left',c:p<52?BROWN:'#fffaf0',st:p<52?null:'#2f6b57',sw:8});
  const bob=-3.5*Math.abs(Math.sin(t*Math.PI/.6))*clamp(Math.abs(cv_)/30);
  cart(x-6,y+sag+13,.42,roll,tilt-clamp(vy/16000,-.05,.05),bob);
  if(t>22.8&&t<25)for(let i=0;i<4;i++){const q=(t-22.8)%1.2-.08-i*.05;if(q>0&&q<.45){const u=q/.45;X.globalAlpha=(1-u)*.55;X.fillStyle='#cdb79a';X.beginPath();X.arc(x-60-u*55-i*8,y+8-u*18-rnd(i)*10,5+u*13,0,7);X.fill();X.globalAlpha=1}}
}
// ---------- bảng chữ treo dưới thanh
const CAP=[[2.9,'Cả phố vẽ lại từ đầu'],[7.2,'Qua đường, xe dừng nhường'],[12.6,'Pha từng lớp, rõ từng ly'],[17.1,'Nắng, mưa rồi lên đèn']];
function board(t){
  if(t<2.8||t>21.9)return;let i=0;while(i<3&&t>=CAP[i+1][0]-.16)i++;
  const drop=spring(t-2.95,1.5,4.2)*(1-inn(seg(t,21.45,21.8))),flip=i?clamp(Math.abs(t-CAP[i][0])/.16):1;let str=CAP[i][1];if(i&&t<CAP[i][0])str=CAP[i-1][1];if(!i)str=CAP[0][1];
  const y=barY(t)+TR_H-14,L=62*drop,cx=BX+BW/2;let a=Math.sin(t*2.1)*.008;for(const [c] of CAP)if(t>c)a+=.05*Math.exp(-(t-c)*2)*Math.sin((t-c)*9);
  X.save();X.translate(cx,y);X.rotate(a);const bw=760,bh=132*clamp(drop*1.2);
  X.strokeStyle='#5a3a26';X.lineWidth=7;for(const s of [-1,1]){X.beginPath();X.moveTo(s*(bw/2-58),0);X.lineTo(s*(bw/2-58),L+16);X.stroke()}X.strokeStyle='#c39a63';X.lineWidth=3.4;for(const s of [-1,1]){X.beginPath();X.moveTo(s*(bw/2-58),0);X.lineTo(s*(bw/2-58),L+16);X.stroke()}
  X.translate(0,L);X.save();X.translate(0,bh/2);X.scale(1,Math.max(.02,Math.sin(flip*Math.PI/2)));X.shadowColor='rgba(60,30,15,.35)';X.shadowBlur=16;X.shadowOffsetY=8;X.drawImage(A.mb_cream,-bw/2,-bh/2,bw,bh);X.shadowColor='transparent';
  if(drop>.3){X.font='700 50px BV';text(str,0,18,Math.min(50,50*625/X.measureText(str).width))};X.restore();X.restore()}
// ---------- trang giấy (màn tải)
function paper(t,end){
  const oy=end?345:250;X.save();X.translate(0,oy);X.scale(1,-1);X.drawImage(A.load_bg,0,0,W,230,0,0,W,oy+2);X.restore();X.drawImage(A.load_bg,0,oy,W,H);
  for(let i=0;i<12;i++){const u=((t*.06*(1+rnd(i)*.8)+rnd(i+5))%1);X.save();X.translate(rnd(i+20)*1200-60+Math.sin(t*1.1+i)*40,u*2000-40);X.rotate(t*.8+i);X.fillStyle=i%2?'#c9b2dc':'#f0b9a8';X.globalAlpha=.8;X.beginPath();X.ellipse(0,0,10,5.5,0,0,7);X.fill();X.restore()}
  if(!end){
    const s=1+.012*Math.sin(t*2.6);X.save();X.translate(510,362);X.scale(s,s);X.drawImage(A.logo,-222,-148,444,295);X.restore();
    text('đang cập nhật'+'.'.repeat(1+Math.floor(t/.3)%3),215,590,82,{al:'left',st:'#fff8e8',sw:14});
    walkers(t+1.5,[['coba',-.5,0],['mai',-2.1,0]]);
  }else{
    const u=t-24.86;                                                                 // icon mới rơi xuống lúc 25,2 giây
    if(t<24.9){const k=1-inn(seg(t,24.7,24.9));X.save();X.translate(510,430);X.scale(1,Math.max(.01,k));pop('Sắp xong rồi!',0,40,96,t-22.35,{st:'#fff8e8',sw:16});X.restore()}
    if(u>0){
      const f=clamp(u/.34),y=f<1?lerp(-300,372,f*f):372-Math.abs(Math.sin((u-.34)*Math.PI/.34))*70*Math.exp(-(u-.34)*5),sq=f<1?1:1-.16*Math.exp(-(u-.34)*9)*Math.cos((u-.34)*22),S=262;
      if(f>=1)for(let i=0;i<18;i++){const q=(u-.34)/.9;if(q<1){const a=i/18*6.283+rnd(i),r=120+out(q)*(130+rnd(i+3)*130);X.save();X.globalAlpha=1-q;X.translate(510+Math.cos(a)*r,390+Math.sin(a)*r*.75+q*q*60);X.rotate(a+q*4);X.fillStyle=['#e0654a','#f2c14e','#7fbf9f','#fff3c4'][i%4];X.beginPath();X.ellipse(0,0,13,7,0,0,7);X.fill();X.restore()}}
      X.save();X.translate(510,y+S/2);X.scale(2-sq,sq);X.save();X.shadowColor='rgba(70,35,15,.4)';X.shadowBlur=26;X.shadowOffsetY=12;X.fillStyle='#fff8e8';X.beginPath();X.roundRect(-S/2-8,-S-8,S+16,S+16,66);X.fill();X.restore();X.beginPath();X.roundRect(-S/2,-S,S,S,58);X.clip();X.drawImage(A.icon,-S/2,-S,S,S);X.restore();
      pop('Bản cập nhật 1.15',510,598,76,u-.45,{st:'#fff8e8',sw:16});pop('Sắp có trên App Store',510,684,58,u-.8,{c:RED,st:'#fff8e8',sw:14});
    }
    walkers(t-21.9,[['girl',0,820],['chutu',.5,620],['coba',1,420],['shipper',1.5,215]],1);
  }
  if(end&&t>22.4){const k=spring(t-22.6,1.8,6);X.save();X.globalAlpha=clamp((t-22.6)*6);const d='.'.repeat(1+Math.floor(t/.4)%3);text('Đang chờ Apple duyệt'+d,212,1322+(1-k)*40,56,{al:'left',st:'#fff8e8',sw:14});X.restore()}
}
function walkers(t,list,stop){for(const [n,d,x1] of list){const im=A[n],[w,st]=Wk[n],n6=6,h=im.height,u=t-d*1.0,s=.76,spd=stop?400:300;let x=-160+u*spd,fr=Math.floor(u*8.5)%n6,y=1745,sq=1;if(u<0&&stop)continue;fr=(fr+6)%6;
  if(stop&&x>x1){const q=t-(d+(x1+160)/spd);x=x1;fr=st;const hop=t+21.9>25.2?Math.abs(Math.sin((t-3.6+d*.4)*Math.PI/.6))*42*clamp((t-3.3)/.3):0;y-=hop;sq=1+.012*Math.sin(t*4+d*5)}
  X.save();X.globalAlpha=.2;X.fillStyle='#3a2013';X.beginPath();X.ellipse(x,1747,72,13,0,0,7);X.fill();X.restore();
  X.save();X.translate(x,y);X.scale(s,s*sq);X.drawImage(im,fr*im.width/6,0,im.width/6,h,-im.width/12,-h,im.width/6,h);X.restore()}}
// ---------- cảnh thật quay trong game
function clip(im,z,fx,fy,tx,ty){if(!im)return;const Z=im.fx;let ox=clamp(tx-fx*z,W-W*z,0)+Z[0]*z,oy=ty-fy*z+Z[1]*z;if(oy+H*z<H&&z>1.1)oy=H-H*z;if(oy>0){X.drawImage(im,0,1,W,2,0,0,W,oy+3)}X.drawImage(im,ox,oy,W*z,H*z);if(oy+H*z<H)X.drawImage(im,0,H-60,W,60,0,oy+H*z-1,W,H-oy-H*z+1)}
function street(t){const k=io(seg(t,6.3,7.7)),k2=io(seg(t,2.4,5));clip(frames.A,lerp(1.015,1.28,k)+.05*(1-k2),540,lerp(960,1330,k),540,lerp(1090,1080,k))}
function day(t){const k=io(seg(t,16.8,22));clip(frames.C,lerp(1.02,1.2,k),500,980,lerp(510,540,k),1110)}
// ---------- pha ly
const CX=520,CS=1.95,CYB=1410,cupX=v=>CX+(v-128)*CS,cupY=v=>CYB+(v-240)*CS;       // 128,240 = tâm đáy ly
const hx=(a,b,u)=>{const p=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)),A1=p(a),B1=p(b);return '#'+A1.map((v,i)=>Math.round(lerp(v,B1[i],u)).toString(16).padStart(2,'0')).join('')};
const ICE=[14.45,14.6,14.75,14.9];
function stream(x0,y0,y1,w,col,edge,t,a,b){const u=out(seg(t,a,a+.16)),v=inn(seg(t,b-.16,b));if(t<a||t>b)return;const ya=lerp(y0,y1,v),yb=lerp(y0,y1,u);if(yb-ya<2)return;X.save();X.lineCap='round';for(const [lw,c] of [[w+5,edge],[w,col]]){X.strokeStyle=c;X.lineWidth=lw;X.beginPath();for(let y=ya;y<=yb;y+=8)X[y===ya?'moveTo':'lineTo'](x0+Math.sin(y*.045-t*16)*w*.13,y);X.stroke()}X.strokeStyle='rgba(255,255,255,.35)';X.lineWidth=w*.2;X.beginPath();X.moveTo(x0-w*.2,ya+4);X.lineTo(x0-w*.2,yb-4);X.stroke();X.restore()}
function brew(t){
  const z=lerp(1.12,1.0,out(seg(t,12.4,13.6)));X.save();X.translate(540,1200);X.scale(z,z);X.translate(-540,-1200);X.drawImage(A.brew_bg,0,0,W,H);
  const milk=.2*io(seg(t,12.95,13.6)),cof=.46*seg(t,13.8,14.6),ice=ICE.filter(q=>t>q+.2).length,m=io(seg(t,15.0,15.5));
  let layers=[{color:'#F8E4B2',v:milk},{color:hx('#3B1B0E','#3B1B0E',0),v:cof}];
  if(m>0){const s=milk+cof;layers=[{color:hx('#F8E4B2','#F3DCA6',m),v:s*lerp(.303,.16,m)},{color:hx('#3B1B0E','#BE7B3E',m),v:s*lerp(.35,.5,m)},{color:hx('#3B1B0E','#A4622D',m),v:s*lerp(.347,.34,m)}]}
  K.paintCup(cupCv,A.cup_hi,{layers,ice,crushed:0,sealed:false,bits:[]});
  const lv=K.cupLevel(milk+cof,ice,0),sy=cupY(milk+cof>0.002?K.cupSurfaceY(lv):226);
  const hit=ICE.reduce((s,q)=>s+(t>q+.2?.035*Math.exp(-(t-q-.2)*11)*Math.cos((t-q-.2)*40):0),0),dn=t-15.6;
  let sx=1+hit,sY=1-hit,rot=t>15&&t<15.55?.03*Math.sin((t-15)*34)*Math.sin(seg(t,15,15.55)*Math.PI):0;
  if(dn>-.12){const c=dn<0?.1*seg(t,15.48,15.6):-.0;sY-=c;sx+=c;if(dn>=0){const g=1+.2*spring(dn,1.7,5.5);sx*=g;sY*=g}}
  X.save();X.fillStyle='rgba(60,28,10,.28)';X.beginPath();X.ellipse(CX+8,CYB+2,132*sx,22,0,0,7);X.fill();X.restore();
  if(dn>=0){X.save();X.translate(CX,CYB-250);const r=dn;X.globalAlpha=clamp(dn*4)*.55;for(let i=0;i<14;i++){X.save();X.rotate(i/14*6.283+r*.35);const g=X.createLinearGradient(0,-120,0,-620);g.addColorStop(0,'rgba(255,236,170,.9)');g.addColorStop(1,'rgba(255,236,170,0)');X.fillStyle=g;X.beginPath();X.moveTo(-14,-100);X.lineTo(14,-100);X.lineTo(58,-620);X.lineTo(-58,-620);X.fill();X.restore()}X.restore()}
  X.save();X.translate(CX,CYB);X.rotate(rot+(dn>0?.05*Math.exp(-dn*3)*Math.sin(dn*13):0));X.scale(sx*CS,sY*CS);X.translate(-128,-240);
  if(dn<0)X.drawImage(cupCv,0,-K.CUP_TOP,256,K.CUP_H);else X.drawImage(A.done_hi,K.DONE_ART.x,K.DONE_ART.y,320,320);X.restore();
  // lon sữa đặc nghiêng rót
  const cu=out(seg(t,12.45,12.85))*(1-inn(seg(t,13.6,13.85)));if(cu>0){X.save();X.translate(lerp(1200,CX+168,cu),lerp(640,790,cu));X.rotate(lerp(-.4,-1.95,io(seg(t,12.55,12.92)))+1.2*seg(t,13.58,13.8));X.drawImage(A.prop_milkcan,-128,-128,256,256);X.restore()}
  if(t>12.9&&t<13.66)clipStream(()=>stream(CX+42,832,sy,19,'#F8E4B2','#caa567',t,12.92,13.62));
  // phin
  const pu=back(seg(t,13.5,13.82),1.2)*(1-inn(seg(t,14.5,14.72)));if(t>13.5&&t<14.72){X.save();X.translate(CX+4,lerp(330,cupY(39)-18,pu));X.scale(1.28,1.28);X.drawImage(A.phin,-141,-222);X.restore();clipStream(()=>stream(CX,cupY(39)-10,sy,15,'#4a2413','#2a1208',t,13.8,14.56))}
  // đá rơi
  ICE.forEach((q,i)=>{const u=seg(t,q,q+.2);if(u>0&&u<1){X.save();const y=lerp(700,sy-10,u*u);X.translate(cupX([140,90,168,118][i]),y);X.scale(CS,CS);K.cube(X,0,0,20,(1-u)*4+[.12,-.2,.24,-.08][i],[240,240,240],1);X.restore()}
    const s=t-q-.2;if(s>.02&&s<.4)for(let j=0;j<6;j++){X.fillStyle='#5a2f1a';X.globalAlpha=1-s/.4;X.beginPath();X.arc(cupX(128)+(j-2.5)*(s+.05)*230,sy-30-s*420*(.6+rnd(j+i*7)*.6)+s*s*1300,7-s*8,0,7);X.fill();X.globalAlpha=1}});
  if(dn>0)for(let i=0;i<26;i++){const q=dn/1.1;if(q<1){const a=i/26*6.283+rnd(i)*.6,r=out(q)*(260+rnd(i+9)*260);X.save();X.globalAlpha=1-q*q;X.translate(CX+Math.cos(a)*r,CYB-250+Math.sin(a)*r+q*q*160);X.rotate(a*2+q*5);X.fillStyle=['#fff3c4','#f2c14e','#e0654a','#7fbf9f'][i%4];const R=9+rnd(i+2)*8;X.beginPath();for(let k=0;k<8;k++){const rr=k%2?R*.4:R;X.lineTo(Math.cos(k*Math.PI/4)*rr,Math.sin(k*Math.PI/4)*rr)}X.fill();X.restore()}}
  X.restore()}
function clipStream(f){f()}
// ---------- chuyển cảnh
function wave(y,amp,ph){X.moveTo(-20,y);for(let x=-20;x<=1100;x+=20)X.lineTo(x,y+Math.sin(x*.0075+ph)*amp+Math.sin(x*.017-ph*1.4)*amp*.45)}
function coffee(t,below,above){                                                    // cà phê dâng lên rồi rút qua
  const a=lerp(2060,-160,io(seg(t,11.95,12.6))),b=lerp(2060,-160,io(seg(t,12.3,12.98)));above();
  X.save();X.beginPath();wave(a,34,t*9);X.lineTo(1100,2000);X.lineTo(-20,2000);X.clip();const g=X.createLinearGradient(0,a,0,a+900);g.addColorStop(0,'#7a4526');g.addColorStop(.16,'#4a2413');g.addColorStop(1,'#331509');X.fillStyle=g;X.fillRect(0,0,W,H);
  for(let i=0;i<34;i++){X.globalAlpha=.35;X.fillStyle='#a8683a';X.beginPath();X.arc(rnd(i)*W,a+40+rnd(i+50)*700-((t*340*(1+rnd(i+3)))%260),4+rnd(i+8)*13,0,7);X.fill()}X.globalAlpha=1;X.restore();
  X.save();X.beginPath();wave(a,34,t*9);X.strokeStyle='#d9a066';X.lineWidth=16;X.stroke();X.strokeStyle='#f3dca6';X.lineWidth=5;X.stroke();X.restore();
  if(t>12.3){X.save();X.beginPath();wave(b,40,t*8+2);X.lineTo(1100,2000);X.lineTo(-20,2000);X.clip();below();X.restore();X.beginPath();wave(b,40,t*8+2);X.strokeStyle='#2a1208';X.lineWidth=12;X.stroke()}}
function shutter(e,t,end){                                                         // e = mép dưới của trang giấy cuốn
  X.save();X.beginPath();X.rect(0,0,W,Math.max(0,e));X.clip();paper(t,end);X.restore();if(e>H+40||e<-60)return;
  const r=30+34*(1-e/H);X.save();const s=X.createLinearGradient(0,e+r,0,e+r+80);s.addColorStop(0,'rgba(50,25,10,.4)');s.addColorStop(1,'rgba(50,25,10,0)');X.fillStyle=s;X.fillRect(0,e+r-2,W,82);
  const g=X.createLinearGradient(0,e-r,0,e+r);g.addColorStop(0,'#c9a877');g.addColorStop(.3,'#fff2d6');g.addColorStop(.62,'#ecd2a2');g.addColorStop(1,'#a9824f');X.fillStyle=g;X.fillRect(0,e-r,W,2*r);X.strokeStyle='#7a5432';X.lineWidth=4;X.beginPath();X.moveTo(0,e-r);X.lineTo(W,e-r);X.moveTo(0,e+r);X.lineTo(W,e+r);X.stroke();X.lineWidth=2;X.globalAlpha=.35;for(const k of [-.35,.15,.6]){X.beginPath();X.moveTo(0,e+r*k);X.lineTo(W,e+r*k);X.stroke()}X.restore()}
window.draw=t=>{T=t;X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);
  if(t<2.4)paper(t,0);
  else if(t<3.36){street(t);shutter(edge(t),t,0)}
  else if(t<11.95)street(t);
  else if(t<13)coffee(t,()=>brew(t),()=>street(t));
  else if(t<16.6)brew(t);
  else if(t<17.5){brew(t);const r=1500*inn(seg(t,16.6,17.45))**.9;X.save();X.beginPath();X.arc(520,1160,r,0,7);X.clip();day(t);X.restore();X.strokeStyle='#fff3d6';X.lineWidth=16;X.beginPath();X.arc(520,1160,r,0,7);X.stroke();X.strokeStyle='#7a4526';X.lineWidth=4;X.beginPath();X.arc(520,1160,r+9,0,7);X.stroke()}
  else if(t<21.6)day(t);
  else if(t<22.6){day(t);shutter(edge(t),t,1)}
  else paper(t,1);
  board(t);bar(t)};
window.grab=async t=>{await need(t);draw(t);return cv.toDataURL('image/jpeg',.94)};
