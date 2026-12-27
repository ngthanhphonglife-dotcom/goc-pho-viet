// Reel "Đứng sau quầy" (bản 1.17 sắp ra mắt, 27/12/2026): cảnh quầy trong quán quay thật, đặt trong khung giấy: giấy tải mở bằng cửa cuốn, cảnh phố thật, ba bảng gỗ treo dây, cửa cuốn hạ xuống, icon rơi.
const cv=document.getElementById('c'),X=cv.getContext('2d',{willReadFrequently:true}),W=1080,H=1920,FPS=60,TOTAL=20.8,CX=540;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a));
const io=u=>u*u*u*(u*(u*6-15)+10),out=u=>1-Math.pow(1-u,3),inn=u=>u*u*u;
const spring=(t,f=2.2,d=5)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const INK='#4a2a1c',BROWN='#6b3f2a',RED='#c9503a',A={},Wk={coba:[226,5],mai:[200,1],chutu:[247,2],shipper:[236,0],girl:[241,5]};
const load=(n,u)=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{A[n]=i;r()};i.onerror=()=>j(u);i.src=u});
window.ready=(async()=>{await Promise.all([...['logo','icon','mb_cream',...Object.keys(Wk)].map(n=>load(n,`assets/${n}.png`)),load('load_bg','assets/load_bg.jpg'),document.fonts.load('700 60px BV','Đ'),document.fonts.load('500 60px BV','Đ')])})();
const CL={A:{t0:2.3,n:894}};let frames={};
window.need=async t=>{const k=CL.A,i=Math.round((t-k.t0)*FPS),on=t>=2.3&&t<16.3;if(!on){frames.A=null;return}
  const j=clamp(i,0,k.n-1),im=new Image();im.fx=[0,0];im.src=`clipA/${String(j).padStart(4,'0')}.jpg`;await im.decode();frames.A=im};
function text(s,x,y,size,o={}){X.save();X.font=`${o.w||700} ${size}px BV`;X.textAlign=o.al||'center';X.textBaseline='alphabetic';if(o.st){X.lineJoin='round';X.lineWidth=o.sw||10;X.strokeStyle=o.st;X.strokeText(s,x,y)}X.fillStyle=o.c||INK;X.fillText(s,x,y);X.restore()}
function pop(s,x,y,size,t,o={}){X.save();X.font=`700 ${size}px BV`;const tw=X.measureText(s).width;X.restore();let acc='';
  s.split(' ').forEach((w,k)=>{X.save();X.font=`700 ${size}px BV`;const x0=x-tw/2+X.measureText(acc).width,ww=X.measureText(w).width;X.restore();acc+=w+' ';
    const u=t-k*(o.gap??.09);if(u<=0)return;const s1=lerp(.3,1,spring(u,2,7));X.save();X.translate(x0+ww/2,y-size*.33);X.scale(s1,s1);X.globalAlpha*=clamp(u/.1);text(w,0,size*.33,size,o);X.restore()})}
const edgeUp=t=>H+30-(H+110)*io(seg(t,2.4,3.35)),edgeDn=t=>lerp(-80,H+70,io(seg(t,15.4,16.25)));
// ---------- trang giấy (màn tải): mở đầu và kết
function paper(t,end){
  const oy=end?345:250;X.save();X.translate(0,oy);X.scale(1,-1);X.drawImage(A.load_bg,0,0,W,230,0,0,W,oy+2);X.restore();X.drawImage(A.load_bg,0,oy,W,H);
  for(let i=0;i<12;i++){const u=((t*.06*(1+rnd(i)*.8)+rnd(i+5))%1);X.save();X.translate(rnd(i+20)*1200-60+Math.sin(t*1.1+i)*40,u*2000-40);X.rotate(t*.8+i);X.fillStyle=i%2?'#c9b2dc':'#f0b9a8';X.globalAlpha=.8;X.beginPath();X.ellipse(0,0,10,5.5,0,0,7);X.fill();X.restore()}
  if(!end){
    const s=1+.012*Math.sin(t*2.6);X.save();X.translate(CX,362);X.scale(s,s);X.drawImage(A.logo,-222,-148,444,295);X.restore();
    pop('Sắp tới',CX,610,96,t-.05,{st:'#fff8e8',sw:16});pop('đứng sau quầy',CX,696,62,t-.5,{c:RED,st:'#fff8e8',sw:14});
    walkers(t+1.5,[['coba',-.5,0],['mai',-2.1,0]],0,0);
  }else{
    const u=t-16.75;
    if(u>0){
      const f=clamp(u/.34),y=f<1?lerp(-300,372,f*f):372-Math.abs(Math.sin((u-.34)*Math.PI/.34))*70*Math.exp(-(u-.34)*5),sq=f<1?1:1-.16*Math.exp(-(u-.34)*9)*Math.cos((u-.34)*22),S=262;
      if(f>=1)for(let i=0;i<18;i++){const q=(u-.34)/.9;if(q<1){const a=i/18*6.283+rnd(i),r=120+out(q)*(130+rnd(i+3)*130);X.save();X.globalAlpha=1-q;X.translate(CX+Math.cos(a)*r,390+Math.sin(a)*r*.75+q*q*60);X.rotate(a+q*4);X.fillStyle=['#e0654a','#f2c14e','#7fbf9f','#fff3c4'][i%4];X.beginPath();X.ellipse(0,0,13,7,0,0,7);X.fill();X.restore()}}
      X.save();X.translate(CX,y+S/2);X.scale(2-sq,sq);X.save();X.shadowColor='rgba(70,35,15,.4)';X.shadowBlur=26;X.shadowOffsetY=12;X.fillStyle='#fff8e8';X.beginPath();X.roundRect(-S/2-8,-S-8,S+16,S+16,66);X.fill();X.restore();X.beginPath();X.roundRect(-S/2,-S,S,S,58);X.clip();X.drawImage(A.icon,-S/2,-S,S,S);X.restore();
      pop('Bản cập nhật 1.17',CX,598,76,u-.45,{st:'#fff8e8',sw:16});pop('Sắp ra mắt trên App Store',CX,684,54,u-.8,{c:RED,st:'#fff8e8',sw:14});
      const k=spring(u-1.4,1.8,6);X.save();X.globalAlpha=clamp((u-1.4)*5);text('Trò chơi trả phí, mua một lần',CX,1322+(1-k)*40,46,{st:'#fff8e8',sw:13,c:BROWN});X.restore();
    }
    walkers(t-15.9,[['girl',0,820],['chutu',.5,620],['coba',1,420],['shipper',1.5,215]],1,t>17.6);
  }
}
function walkers(t,list,stop,hopOn){for(const [n,d,x1] of list){const im=A[n],[w,st]=Wk[n],h=im.height,u=t-d,s=.76,spd=stop?400:300;let x=-160+u*spd,fr=Math.floor(u*8.5)%6,y=1745,sq=1;if(u<0&&stop)continue;fr=(fr+6)%6;
  if(stop&&x>x1){x=x1;fr=st;const hop=hopOn?Math.abs(Math.sin((t+d*.4)*Math.PI/.6))*42:0;y-=hop;sq=1+.012*Math.sin(t*4+d*5)}
  X.save();X.globalAlpha=.2;X.fillStyle='#3a2013';X.beginPath();X.ellipse(x,1747,72,13,0,0,7);X.fill();X.restore();
  X.save();X.translate(x,y);X.scale(s,s*sq);X.drawImage(im,fr*im.width/6,0,im.width/6,h,-im.width/12,-h,im.width/6,h);X.restore()}}
// ---------- cảnh thật quay trong game
function clip(im,z,fx,fy,tx,ty){if(!im)return;const Z=im.fx;let ox=clamp(tx-fx*z,W-W*z,0)+Z[0]*z,oy=ty-fy*z+Z[1]*z;if(oy+H*z<H&&z>1.1)oy=H-H*z;if(oy>0){X.drawImage(im,0,1,W,2,0,0,W,oy+3)}X.drawImage(im,ox,oy,W*z,H*z);if(oy+H*z<H)X.drawImage(im,0,H-60,W,60,0,oy+H*z-1,W,H-oy-H*z+1)}
function street(t){
  X.drawImage(A.load_bg,0,0,W,H);                                         // nền giấy kem
  const im=frames.A;if(!im)return;const k=io(seg(t,2.4,3.4)),fw=864,fh=1536,fx=(W-fw)/2,fy=360;
  X.save();X.shadowColor='rgba(60,30,15,.4)';X.shadowBlur=26;X.shadowOffsetY=12;X.fillStyle='#fff8e8';X.beginPath();X.roundRect(fx-14,fy-14,fw+28,fh+28,38);X.fill();X.restore();
  X.save();X.beginPath();X.roundRect(fx,fy,fw,fh,26);X.clip();X.drawImage(im,fx,fy,fw,fh);X.restore()}
// ---------- bảng gỗ treo dây từ trên xuống: mỗi bản vá một bảng
const CAP=[[3.2,'Vào quán, đứng sau quầy'],[7.3,'Ba khách, ba mâm một lúc'],[11.4,'Ra phố thì bán trên xe']];
function board(t){
  if(t<3.2||t>15.4)return;let k=-1;for(let i=0;i<3;i++)if(t>=CAP[i][0])k=i;const c=CAP[k][0],str=CAP[k][1],nxt=k<2?CAP[k+1][0]:15.0;
  const drop=spring(t-c,1.5,4.2)*(1-inn(seg(t,nxt-.45,nxt-.05)));if(drop<=.001)return;
  const rest=215,y=lerp(-140,rest,clamp(drop,0,1.25)),bw=760,bh=132;let a=Math.sin(t*2.1)*.008+.05*Math.exp(-(t-c)*2)*Math.sin((t-c)*9);
  X.save();X.translate(CX,y);X.rotate(a);
  for(const s of [-1,1]){const x=s*(bw/2-58);X.lineWidth=7;X.strokeStyle='#5a3a26';X.beginPath();X.moveTo(x,-y-30);X.lineTo(x,0);X.stroke();X.lineWidth=3.4;X.strokeStyle='#c39a63';X.beginPath();X.moveTo(x,-y-30);X.lineTo(x,0);X.stroke()}
  X.save();X.shadowColor='rgba(60,30,15,.35)';X.shadowBlur=16;X.shadowOffsetY=8;X.drawImage(A.mb_cream,-bw/2,0,bw,bh);X.shadowColor='transparent';
  X.font='700 50px BV';text(str,0,bh/2+18,Math.min(50,50*625/X.measureText(str).width));X.restore();X.restore();}
// ---------- cửa cuốn
function shutter(e,t,end){
  X.save();X.beginPath();X.rect(0,0,W,Math.max(0,e));X.clip();paper(t,end);X.restore();if(e>H+40||e<-60)return;
  const r=30+34*(1-e/H);X.save();const s=X.createLinearGradient(0,e+r,0,e+r+80);s.addColorStop(0,'rgba(50,25,10,.4)');s.addColorStop(1,'rgba(50,25,10,0)');X.fillStyle=s;X.fillRect(0,e+r-2,W,82);
  const g=X.createLinearGradient(0,e-r,0,e+r);g.addColorStop(0,'#c9a877');g.addColorStop(.3,'#fff2d6');g.addColorStop(.62,'#ecd2a2');g.addColorStop(1,'#a9824f');X.fillStyle=g;X.fillRect(0,e-r,W,2*r);X.strokeStyle='#7a5432';X.lineWidth=4;X.beginPath();X.moveTo(0,e-r);X.lineTo(W,e-r);X.moveTo(0,e+r);X.lineTo(W,e+r);X.stroke();X.lineWidth=2;X.globalAlpha=.35;for(const k of [-.35,.15,.6]){X.beginPath();X.moveTo(0,e+r*k);X.lineTo(W,e+r*k);X.stroke()}X.restore()}
window.draw=t=>{X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);
  if(t<2.4)paper(t,0);
  else if(t<3.36){street(t);shutter(edgeUp(t),t,0)}
  else if(t<15.4)street(t);
  else if(t<16.25){street(t);shutter(edgeDn(t),t,1)}
  else paper(t,1);
  board(t)};
window.grab=async t=>{await need(t);draw(t);return cv.toDataURL('image/jpeg',.94)};
