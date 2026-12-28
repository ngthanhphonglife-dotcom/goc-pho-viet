// Reel "Vào quán đứng quầy" (bản 1.17, 28/12/2026): bay qua cửa quán vào trong, pha ba ly theo nhịp, hoá đơn in ra làm màn kết.
const cv=document.getElementById('c'),X=cv.getContext('2d',{willReadFrequently:true}),W=1080,H=1920,FPS=60,TOTAL=20.4,CX=540;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a));
const io=u=>u*u*u*(u*(u*6-15)+10),out=u=>1-Math.pow(1-u,3),inn=u=>u*u*u;
const spring=(t,f=2.2,d=5)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);
const INK='#4a2a1c',BROWN='#6b3f2a',RED='#c9503a',A={};let TAP=[];
const load=(n,u)=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{A[n]=i;r()};i.onerror=()=>j(u);i.src=u});
window.ready=(async()=>{TAP=await (await fetch('tap.json')).json();await Promise.all([load('logo','assets/logo.png'),load('mb','assets/mb_cream.png'),document.fonts.load('700 60px BV','Đ'),document.fonts.load('500 60px BV','Đ')])})();
const T2=2.1,Z0=2.1,Z1=3.05;let S=null,C=null;const pad=i=>String(i).padStart(4,'0');
const pic=async u=>{const i=new Image();i.src=u;await i.decode();return i};
window.need=async t=>{S=t<Z1+.05?await pic(`str/${pad(clamp(Math.round(t*FPS),0,199))}.jpg`):null;C=t>=Z0?await pic(`cnt2/${pad(clamp(Math.round((t-T2)*FPS),0,1099))}.jpg`):null};
function text(s,x,y,size,o={}){X.save();X.font=`${o.w||700} ${size}px BV`;X.textAlign=o.al||'center';X.textBaseline='alphabetic';if(o.st){X.lineJoin='round';X.lineWidth=o.sw||10;X.strokeStyle=o.st;X.strokeText(s,x,y)}X.fillStyle=o.c||INK;X.fillText(s,x,y);X.restore()}
// ---------- trong quán: máy quay
const WIDE={fx:540,fy:1000,z:1.0,tx:540,ty:985},MID={fx:540,fy:1560,z:1.34,tx:540,ty:1215},RGT={fx:760,fy:1500,z:1.3,tx:540,ty:1185};
const mix=(a,b,u)=>({fx:lerp(a.fx,b.fx,u),fy:lerp(a.fy,b.fy,u),z:a.z*Math.pow(b.z/a.z,u),tx:lerp(a.tx,b.tx,u),ty:lerp(a.ty,b.ty,u)});
function cam(t){let k=mix(WIDE,MID,io(seg(t,5.0,6.0))-io(seg(t,7.35,8.05)));if(t>9.8)k=mix(WIDE,RGT,io(seg(t,10.0,11.0))-io(seg(t,12.75,13.45)));k.z*=1+.012*Math.sin(t*.9)*0+.018*seg(t,3.1,5)*(1-seg(t,5,6));return k}
function shop(t){if(!C)return;const k=cam(t),ox=clamp(k.tx-k.fx*k.z,W-W*k.z,0),oy=Math.min(0,k.ty-k.fy*k.z),hh=2000*k.z;X.drawImage(C,ox,oy,W*k.z,hh);if(oy+hh<H+1)X.drawImage(C,0,1972,W,26,ox,oy+hh-2,W*k.z,H-oy-hh+4);
  // vòng chạm: đúng chỗ vừa chạm trong game
  for(const [a,kind,x,y] of TAP){const u=(t-T2-a)/.42;if(u<-.16||u>=1||t>14.6)continue;const px=ox+x*2.5*k.z,py=oy+y*2.5*k.z,v=clamp(u);X.save();
    X.globalAlpha=(u<0?1+u/.16:1-v)*.95;X.lineWidth=lerp(13,3,v);X.strokeStyle=kind==='serve'?'#7fb069':'#fff8e8';X.shadowColor='rgba(70,35,10,.55)';X.shadowBlur=10;X.beginPath();X.arc(px,py,lerp(26,98,out(v)),0,7);X.stroke();X.globalAlpha*=.75;X.fillStyle='#fff8e8';X.beginPath();X.arc(px,py,u<0?24:lerp(24,6,v),0,7);X.fill();X.restore()}}
// ---------- ngoài phố, bay qua khe cửa
const G={x0:527,x1:569,y0:721,y1:850};
function street(t){if(!S)return;const u=seg(t,Z0,Z1),base=lerp(1.5,1.62,seg(t,0,Z0)),z=base*Math.pow(30,u*u*(3-2*u)*.5+.5*u*u),gx=(G.x0+G.x1)/2,gy=lerp(690,(G.y0+G.y1)/2+4,io(seg(t,1.6,2.6))),ty=lerp(890,960,u),ox=lerp(540,540,u)-gx*z,oy=ty-gy*z;
  const ox1=u>0?ox:clamp(ox,W-W*z,0);X.drawImage(S,ox1,oy,W*z,H*z);if(oy>0)X.drawImage(S,0,0,W,2,ox1,0,W*z,oy+2);
  if(t>=Z0+.12&&C){const a=out(seg(t,Z0+.12,Z0+.42));let x0=ox1+G.x0*z,x1=ox1+G.x1*z,y0=oy+G.y0*z,y1=oy+G.y1*z;const cw=(x0+x1)/2,ch=(y0+y1)/2,s=Math.max((x1-x0)/W,(y1-y0)/H,.05),q=clamp(s*lerp(1.35,1,u),0,1.0);
    const q1=io(seg(u,.6,.97));x0=lerp(x0,Math.min(x0,0),q1);x1=lerp(x1,Math.max(x1,W),q1);y0=lerp(y0,Math.min(y0,0),q1);y1=lerp(y1,Math.max(y1,H),q1);X.save();X.beginPath();X.rect(x0,y0,x1-x0,y1-y0);X.clip();X.globalAlpha=a;const sc=Math.max(q,(y1-y0)/H*1.02,(x1-x0)/W);const e=io(seg(u,.45,.97)),m=lerp(Math.min(sc,1),1,e);X.translate(lerp(cw,540,e),lerp(ch,960,e));X.scale(m,m);X.translate(-540,-960);shop(t);X.restore();
    X.save();X.globalAlpha=a*(1-seg(t,Z1-.25,Z1));const w=26*Math.min(z/16,1.4);for(const [x,d] of [[x0,1],[x1,-1]]){const g=X.createLinearGradient(x,0,x+d*w*2.6,0);g.addColorStop(0,'rgba(45,20,8,.6)');g.addColorStop(1,'rgba(45,20,8,0)');X.fillStyle=g;X.fillRect(Math.min(x,x+d*w*2.6),y0,w*2.6,y1-y0)}X.restore()}
  if(t>1.75&&t<2.35){const v=(t-1.8)/.45;X.save();X.globalAlpha=clamp(v<0?1+v*20:1-v);X.lineWidth=lerp(15,4,clamp(v));X.strokeStyle='#fff8e8';X.shadowColor='rgba(70,35,10,.6)';X.shadowBlur=12;X.beginPath();X.arc(540,ty+ (786-gy)*z*0+60,lerp(34,130,out(clamp(v))),0,7);X.stroke();X.restore()}}
// ---------- bảng gỗ treo dây
const CAP=[[-9,'Quán mình mở cửa rồi!',2.05],[3.3,'Ba khách, ba mâm',5.0],[5.4,'Món nào sáng thì chạm',7.35],[7.5,'Đủ ly, đưa khách thôi!',10.8],[11.1,'Quán đông, tay không ngơi',14.3]];
function board(t){for(const [c,str,e] of CAP){if(t<c||t>e+.05)continue;const drop=(c<0?1:spring(t-c,1.5,4.6))*(1-inn(seg(t,e-.4,e)));if(drop<=.001)continue;
  const y=lerp(-150,188,clamp(drop,0,1.2)),bw=790,bh=118;let a=Math.sin(t*2.1)*.007+(c<0?0:.045*Math.exp(-(t-c)*2)*Math.sin((t-c)*9));X.save();X.translate(CX,y);X.rotate(a);
  for(const s of [-1,1]){const x=s*(bw/2-60);for(const [w,cl] of [[7,'#5a3a26'],[3.4,'#c39a63']]){X.lineWidth=w;X.strokeStyle=cl;X.beginPath();X.moveTo(x,-y-30);X.lineTo(x,4);X.stroke()}}
  X.shadowColor='rgba(60,30,15,.4)';X.shadowBlur=18;X.shadowOffsetY=8;X.drawImage(A.mb,-bw/2,0,bw,bh);X.shadowColor='transparent';X.font='700 52px BV';text(str,0,bh/2+19,Math.min(52,52*655/X.measureText(str).width));X.restore()}}
// ---------- hoá đơn in ra
const R0=14.7,RW=740,RH=1075,RY=232;const steps=[.0,.15,.3,.45,.6,.75,.9,1.05,1.2,1.35,1.5];
function feed(t){let p=0;for(const s of steps)p+=io(seg(t-R0-.15,s,s+.11));return p/steps.length}
function dash(y){X.save();X.setLineDash([14,11]);X.lineWidth=3;X.strokeStyle='#b79c80';X.beginPath();X.moveTo(-RW/2+52,y);X.lineTo(RW/2-52,y);X.stroke();X.restore()}
function receipt(t){if(t<R0)return;X.save();X.globalAlpha=.46*io(seg(t,R0,R0+.5));X.fillStyle='#3a1d10';X.fillRect(0,0,W,H);X.restore();
  const p=feed(t),bar=spring(t-R0,1.6,6),y=RY-RH*(1-p),sway=.006*Math.sin(t*1.7)*p+.012*Math.exp(-(t-16.45)*3)*Math.sin((t-16.45)*9)*(t>16.45?1:0);
  X.save();X.beginPath();X.rect(0,RY,W,H);X.clip();X.translate(CX,RY);X.rotate(sway);X.translate(0,y-RY);
  X.save();X.shadowColor='rgba(30,12,4,.45)';X.shadowBlur=30;X.shadowOffsetY=14;X.fillStyle='#fffaf0';X.beginPath();X.moveTo(-RW/2,-40);X.lineTo(RW/2,-40);X.lineTo(RW/2,RH-22);const n=18;for(let i=0;i<n;i++){const x=RW/2-i*RW/n;X.lineTo(x-RW/n/2,RH);X.lineTo(x-RW/n,RH-22)}X.closePath();X.fill();X.restore();
  const g=X.createLinearGradient(-RW/2,0,RW/2,0);g.addColorStop(0,'rgba(150,110,70,.13)');g.addColorStop(.08,'rgba(150,110,70,0)');g.addColorStop(.92,'rgba(150,110,70,0)');g.addColorStop(1,'rgba(150,110,70,.13)');X.fillStyle=g;X.fillRect(-RW/2,0,RW,RH-22);
  X.drawImage(A.logo,-190,44,380,252);dash(328);
  text('Bản cập nhật 1.17',0,408,64);dash(446);
  [['Vào quán, đứng quầy bán'],['Căn nhà thành quán của bạn'],['Chữ gọn, dễ đọc hơn']].forEach(([s],i)=>{const yy=512+i*66;text(s,-RW/2+58,yy,40,{al:'left',w:500,c:BROWN});X.save();X.strokeStyle='#5f9452';X.lineWidth=8;X.lineCap=X.lineJoin='round';X.beginPath();X.moveTo(RW/2-102,yy-14);X.lineTo(RW/2-88,yy);X.lineTo(RW/2-62,yy-32);X.stroke();X.restore()});
  dash(690);text('Đã có trên App Store',0,768,58,{c:RED});text('Trò chơi trả phí, mua một lần',0,826,38,{w:500,c:BROWN});dash(866);
  const u=t-17.4;if(u>-.13){const f=clamp((u+.13)/.13),s=u<0?lerp(1.9,1,f*f):1+.05*Math.exp(-u*9)*Math.cos(u*30);X.save();X.translate(0,956);X.rotate(-.07);X.scale(s,s);X.globalAlpha=u<0?f*.9:.94;X.strokeStyle=X.fillStyle='#c0392b';X.lineWidth=8;X.beginPath();X.roundRect(-205,-52,410,104,16);X.stroke();X.lineWidth=2.5;X.beginPath();X.roundRect(-193,-40,386,80,9);X.stroke();text('ĐÃ MỞ CỬA',0,20,56,{c:'#c0392b'});X.restore()}
  X.restore();
  // khe in: thanh gỗ
  X.save();X.translate(CX,RY-16+(1-bar)*-320);X.shadowColor='rgba(40,18,6,.5)';X.shadowBlur=18;X.shadowOffsetY=8;X.drawImage(A.mb,-425,-34,850,72);X.shadowColor='transparent';X.fillStyle='#3a2013';X.beginPath();X.roundRect(-RW/2-14,8,RW+28,13,6);X.fill();X.restore()}
window.draw=t=>{X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);if(t<Z1)street(t);else shop(t);board(t);receipt(t)};
window.grab=async t=>{await need(t);draw(t);return cv.toDataURL('image/jpeg',.94)};
