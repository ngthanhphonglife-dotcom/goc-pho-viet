// Reel "lướt lên đầu bảng" (top 1, 24/12/2026): cả clip chỉ đi lên. 110 nhịp/phút.
const cv=document.getElementById('c'),X=cv.getContext('2d',{willReadFrequently:true}),W=1080,H=1920,FPS=60,TOTAL=24,B=60/110;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a));
const io=u=>u*u*u*(u*(u*6-15)+10),out=u=>1-Math.pow(1-u,3),inn=u=>u*u*u;
const spring=(t,f=2.2,d=5)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const INK='#4b2e2e',RED='#b3402b',SAN='#d9593f',KEM='#fff9ec',VANG='#e8b53a',CX=540,A={};
const load=(n,u)=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{A[n]=i;r()};i.onerror=()=>j(u);i.src=u});
window.ready=(async()=>{await Promise.all([...['logo','icon','mb_cream','mai_hien','phieu','chutu','coba','chu_quan_nam','chu_quan_nu','xe','tim',...[1,2,3,4,5,6,7,8].map(i=>'h'+i)].map(n=>load(n,`assets/${n}.png`)),load('kem','assets/nen_kem.jpg'),load('pho','assets/pho_doc.jpg'),...[500,700,800].map(w=>document.fonts.load(w+' 60px BV','Đ'))])})();
const K0=21.4*B,KN=390;let fr=null;
window.need=async t=>{fr=null;if(t<K0-.05||t>18.6)return;const j=clamp(Math.round((t-K0)*FPS),0,KN-1),im=new Image();im.src=`clipK/${String(j).padStart(4,'0')}.jpg`;await im.decode();fr=im};
function text(s,x,y,size,o={}){X.save();X.font=`${o.w||800} ${size}px BV`;X.textAlign=o.al||'center';if(o.max){const m=X.measureText(s).width;if(m>o.max){size*=o.max/m;X.font=`${o.w||800} ${size}px BV`}}if(o.st){X.lineJoin='round';X.lineWidth=o.sw||10;X.strokeStyle=o.st;X.strokeText(s,x,y)}X.fillStyle=o.c||INK;X.fillText(s,x,y);X.restore()}
function pop(s,x,y,size,t,o={}){X.save();X.font=`800 ${size}px BV`;const tw=X.measureText(s).width;X.restore();let acc='';s.split(' ').forEach((w,k)=>{X.save();X.font=`800 ${size}px BV`;const x0=x-tw/2+X.measureText(acc).width,ww=X.measureText(w).width;X.restore();acc+=w+' ';const u=t-k*(o.gap??.1);if(u<=0)return;const s1=lerp(.3,1,spring(u,1.5,8.5));X.save();X.translate(x0+ww/2,y-size*.33);X.scale(s1,s1);X.globalAlpha*=clamp(u/.1);text(w,0,size*.33,size,o);X.restore()})}
const bong=(b=18,y=9,a=.38)=>{X.shadowColor=`rgba(60,30,15,${a})`;X.shadowBlur=b;X.shadowOffsetY=y},hetBong=()=>{X.shadowColor='transparent';X.shadowBlur=0;X.shadowOffsetY=0};
// bảng gỗ kem, giữ nguyên hai đầu khi kéo rộng
function bang(w,h){const im=A.mb_cream,iw=im.width,ih=im.height,c=60,k=Math.min(h/ih,1.9),e=c*k;X.drawImage(im,0,0,c,ih,-w/2,-h/2,e,h);X.drawImage(im,c,0,iw-2*c,ih,-w/2+e-1,-h/2,w-2*e+2,h);X.drawImage(im,iw-c,0,c,ih,w/2-e,-h/2,e,h)}
const bangCv={};function bangBong(w,h){const k=w+'x'+h;if(!bangCv[k]){const c=document.createElement('canvas');c.width=w+80;c.height=h+90;const g=c.getContext('2d'),o=X0;g.translate(w/2+40,h/2+36);g.shadowColor='rgba(60,30,15,.4)';g.shadowBlur=18;g.shadowOffsetY=9;const t=document.createElement('canvas');t.width=w;t.height=h;const q=t.getContext('2d');q.translate(w/2,h/2);const im=A.mb_cream,iw=im.width,ih=im.height,cc=60,e=cc*Math.min(h/ih,1.9);q.drawImage(im,0,0,cc,ih,-w/2,-h/2,e,h);q.drawImage(im,cc,0,iw-2*cc,ih,-w/2+e-1,-h/2,w-2*e+2,h);q.drawImage(im,iw-cc,0,cc,ih,w/2-e,-h/2,e,h);g.drawImage(t,-w/2,-h/2);bangCv[k]=c}X.drawImage(bangCv[k],-w/2-40,-h/2-36)}
const X0=X;
function day(x,y0,y1,w=7){X.save();X.lineCap='round';X.strokeStyle='#6e4526';X.lineWidth=w;X.beginPath();X.moveTo(x,y0);X.lineTo(x,y1);X.stroke();X.strokeStyle='#c08a52';X.lineWidth=w*.42;X.setLineDash([9,8]);X.beginPath();X.moveTo(x-.5,y0);X.lineTo(x-.5,y1);X.stroke();X.restore()}
// chữ đầu cảnh: bảng treo dây thả từ trên xuống, kéo lên khi hết
const CAP=[[-9,4.72*B,'Ai đang đứng đầu bảng?',56],[6.1*B,11.7*B,'Trò chơi trả phí, App Store Việt Nam',44],[12.3*B,20.7*B,'Ba nơi cùng ghi hạng 1',58],[23.1*B,31.6*B,'Nhờ cả nhà ghé quán mỗi ngày',50]];
function the(t){for(const [a,b,s,z] of CAP){if(t<a||t>b+.3)continue;const q=a<0?1:spring(t-a,1.7,5.5),y=lerp(-160,322,q)-inn(seg(t,b,b+.28))*560,r=a<0?.006*Math.sin(t*2.2):Math.exp(-2.2*(t-a))*.05*Math.sin((t-a)*8);X.save();X.translate(CX,0);X.rotate(r);day(-270,-60,y-60);day(270,-60,y-60);X.translate(0,y);bangBong(836,146);text(s,0,z*.34,z,{max:700});X.restore()}}
function hoa(t,n=14,a=.85){for(let i=0;i<n;i++){const u=((t*.07*(1+rnd(i)*.8)+rnd(i+5))%1);X.save();X.translate(rnd(i+20)*1200-60+Math.sin(t*1.1+i)*40,u*2000-40);X.rotate(t*.8+i);X.fillStyle=i%2?'#c9b2dc':'#f0b9a8';X.globalAlpha=a;X.beginPath();X.ellipse(0,0,10,5.5,0,0,7);X.fill();X.restore()}}
function mai(y){const w=W*1.36,h=w*A.mai_hien.height/A.mai_hien.width;X.save();bong(16,8,.35);X.drawImage(A.mai_hien,-(w-W)/2,y,w,h);X.restore()}
function phao(t,cx,cy,n,k=1){if(t<0||t>1.9)return;for(let i=0;i<n;i++){const a=i/n*6.283+rnd(i),r0=150*Math.min(1,t/.05),v=(380+rnd(i+3)*620)*k,d=1-Math.exp(-3*t),al=1-Math.pow(t/1.9,3);X.save();X.globalAlpha=al;X.translate(cx+Math.cos(a)*(r0+v*d*.95),cy+Math.sin(a)*(r0*.6+v*d)+t*t*230);X.rotate(a+t*(3+rnd(i)*5));X.scale(1,.35+.65*Math.abs(Math.cos(t*7+i)));X.fillStyle=[VANG,SAN,'#79a89a',KEM,'#c9b2dc'][i%5];X.beginPath();if(i%3)X.roundRect(-13,-8,26,16,4);else X.ellipse(0,0,12,12,0,0,7);X.fill();X.restore()}}
function tia(cx,cy,t,a,c='#fff3c4',r=1500){X.save();X.translate(cx,cy);X.rotate(t*.14);X.globalAlpha=a;const g=X.createRadialGradient(0,0,120,0,0,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(255,243,196,0)');X.fillStyle=g;for(let i=0;i<14;i++){X.rotate(Math.PI/7);X.beginPath();X.moveTo(0,0);X.lineTo(-r*.1,-r);X.lineTo(r*.1,-r);X.fill()}X.restore()}

// 1. bảng xếp hạng: các hàng thật, treo dây, cuộn dần lên hạng 1
const NHIP=[1,2,3,3.5,4,4.5,5];                                                    // nhịp bật sang 7,6,5,4,3,2,1
const HG=300;
const viTri=t=>{let p=8;NHIP.forEach((b,i)=>{const u=t-b*B;p-=i===6?spring(u,1.6,6):spring(u,2.4,11)});return p};
function hang(i,y,s,t){const mot=i===1,im=A['h'+i],w=800,h=232;X.save();X.translate(CX,y);X.scale(s,s);bangBong(w,h);
  X.globalCompositeOperation='multiply';if(mot)X.drawImage(im,-331,-93,662,186);else X.drawImage(im,0,0,900,216,-336,-81,675,162);X.globalCompositeOperation='source-over';
  X.restore()}
function canh1(t){const p=viTri(t),k=t/(12*B),bh=W*1.46*A.pho.height/A.pho.width,up=io(seg(t,.4,5.4*B));
  X.drawImage(A.pho,-150,lerp(H-bh+4,-60,up)+Math.max(0,t-5.4*B)*6,W*1.46,bh);
  const xuat=io(seg(t,11.55*B,12.35*B));X.fillStyle='rgba(255,249,236,.30)';X.fillRect(0,0,W,H);
  const L=5*B,z=spring(t-L-.12,1.7,5.2),cy=930;
  if(t>L)tia(CX,cy,t,.75*seg(t,L,L+.3));
  day(CX-270,-50,H+50,8);day(CX+270,-50,H+50,8);
  for(let i=8;i>=1;i--){const y=cy+(i-p)*HG,d=Math.abs(i-p),mo=seg(y,430,600);if(mo<=0||y<-200||y>H+200)continue;if(i===1)continue;const day2=t>L?out(seg(t,L+.05,L+.55))*430:0;X.save();X.globalAlpha=mo*(t>L?lerp(1,.6,seg(t,L,L+.4)):1);hang(i,y+day2,clamp(1-.07*d,.8,1),t);X.restore()}
  const y1=cy+(1-p)*HG;if(y1>430){X.save();X.globalAlpha=seg(y1,430,600);const tho=t>L+1?1+.008*Math.sin((t-L)*Math.PI/B):1;hang(1,y1,(t>L+.12?lerp(1,1.045,z):1)*tho,t);X.restore()}
  if(t>L){phao(t-L-.06,CX,cy,64);
    const u=t-L-1*B;pop('Góc Phố Việt',CX,cy+330,112,u,{c:RED,st:KEM,sw:26});pop('hạng 1!',CX,cy+478,150,u-.34,{c:RED,st:KEM,sw:28});}
  hoa(t,10);return xuat}
// 2. ba phiếu trên dây, đóng dấu hạng 1
const P=[[CX-205,662,-.05,12.8,'App Store','trò chơi trả phí','24/12/2026'],[CX+205,705,.045,14.3,'AppFollow','trò chơi trả phí','16/12/2026'],[CX,1136,-.02,15.8,'IndieTower','trò chơi trả phí','23/12/2026']];
function dau(x,y,q,al,sz){if(q<=0)return;X.save();X.translate(x,y);X.rotate(-.13);X.scale(q,q);X.globalAlpha*=al;X.globalCompositeOperation='multiply';X.strokeStyle=SAN;X.lineWidth=9;X.beginPath();X.arc(0,0,sz,0,7);X.stroke();X.lineWidth=3.5;X.beginPath();X.arc(0,0,sz-14,0,7);X.stroke();text('HẠNG',0,-sz*.32,sz*.32,{c:SAN});text('1',0,sz*.6,sz*1.08,{c:SAN});X.restore()}
function phieu([x,y,r,b,a1,a2,a3],t,i){const u=t-b*B;if(u<0)return;const w=404,h=w*435/294,q=spring(u,1.6,5),nho=.86,yy=lerp(-760,y,q),g=t-(b+.9)*B,rung=g>0?Math.exp(-9*g)*Math.sin(g*50)*7:0;X.save();X.translate(x,yy-h*.36*nho);X.rotate(r+Math.exp(-1.6*u)*.13*Math.sin(u*6.5)+.008*Math.sin(t*1.7+i*2));X.scale(nho,nho);X.translate(rung,h*.36);bong(22,12,.4);X.drawImage(A.phieu,-w/2,-h/2,w,h);hetBong();
  X.save();X.fillStyle='#f6e8c9';X.fillRect(-150,-140,300,392);X.restore();
  text(a1,0,-78,58,{c:INK,max:300});text(a2,0,-32,28,{w:500,c:'#7a5a48',max:300});const s=g<=0?0:lerp(2.4,1,out(clamp(g/.13)));dau(0,98,s,g<=0?0:clamp(g/.06),96);text(a3,0,240,32,{w:700,c:INK});X.restore()}
function canh2(t,bo=0){X.drawImage(A.kem,0,0,W,H);hoa(t,10);P.forEach((p,i)=>{if(!(bo&&i===2))phieu(p,t,i)});mai(-70)}
// 3. phố đông khách, tim bay
function canh3(t){if(!fr)return;const u=seg(t,K0,18.4),z=lerp(1.3,1.17,io(u)),ox=clamp(525-z*(555-112*io(clamp((t-K0)/6.4))),W-W*z,0),oy=lerp(-10,110,io(u));X.fillStyle='#cfa894';X.fillRect(0,0,W,H);const im=fr;X.drawImage(im,0,0,W,3,0,0,W,oy+3);X.drawImage(im,ox,oy,W*z,H*z);if(oy+H*z<H)X.drawImage(im,0,H-4,W,4,0,oy+H*z-1,W,H);
  for(let i=0;i<11;i++){const a=24*B+i*.42,q=(t-a)/2.2;if(q<=0||q>=1)continue;const x=300+rnd(i+2)*480+Math.sin(q*7+i)*26,y=oy+930*z-q*620,s=(.16+rnd(i)*.1)*spring(t-a,2,6)*(1-inn(clamp((q-.7)/.3)));X.save();X.translate(x,y);X.rotate(Math.sin(q*6+i)*.18);X.scale(s,s);X.drawImage(A.tim,-171,-150);X.restore()}}
// 4. ảnh kỷ niệm cả quán
const L4=33.2*B,FL=37.5*B;
function canh4(t){const u=t-L4,bw=W*1.2,bh=bw*A.pho.height/A.pho.width;X.drawImage(A.pho,-120,-70+u*3,bw,bh);X.fillStyle='rgba(255,249,236,.34)';X.fillRect(0,0,W,H);tia(CX,900,t,.55*seg(u,.35,1));hoa(t,8);
  const nv=(n,x,base,h,d,o={})=>{const q=n==='chutu'||n==='coba'?spring(u-d,.9,7.5):spring(u-d,1.5,7);if(u<d)return;const im=A[n],w=h*im.width/im.height,nh=1+.016*Math.sin((t*110/60)*Math.PI+x);X.save();X.translate(x,base+(1-q)*520);X.rotate(.014*Math.sin(t*3.1+x));X.scale(o.f?-1:1,nh);bong(14,6,.3);X.drawImage(im,-w/2,-h,w,h);X.restore()};
  X.save();X.beginPath();X.rect(0,0,W,1196);X.clip();
  nv('xe',CX,1190,560,.15);nv('chu_quan_nu',CX-318,1200,500,.42);nv('chu_quan_nam',CX+318,1200,500,.55,{f:1});
  nv('chutu',CX-155,1204,350,.75);nv('coba',CX+155,1204,350,.9);X.restore();
  X.save();const q=spring(u-.05,1.8,6);X.translate(CX,1250);X.scale(1,Math.max(.001,q));bangBong(836,170);text('Hạng 1 trò chơi trả phí',0,2,56,{c:RED,max:700});text('iPhone, App Store Việt Nam, ngày 24/12/2026',0,48,32,{w:700,max:716});X.restore();
  {const q=spring(u-1.2*B,1.7,6);if(u>1.2*B){X.save();X.translate(CX,318);X.scale(q,q);bong(16,8,.25);X.drawImage(A.logo,-190,-126,380,252);X.restore()}}pop('Cảm ơn cả nhà!',CX,560,104,u-2.1*B,{c:RED,st:KEM,sw:26});
  phao(t-FL-.04,CX,820,70,1.1);
  const f=t-FL;if(f>=0&&f<.4){X.fillStyle=`rgba(255,255,255,${.9*Math.pow(1-f/.4,2)})`;X.fillRect(0,0,W,H)}}
window.draw=t=>{X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';
  const a=11.6*B,b=12.5*B,F0=K0,F1=23*B,c=32.4*B,d=33.7*B;
  if(t<b){const u=io(seg(t,a,b));X.save();X.translate(0,u*H);canh1(t);X.restore();if(u>0){X.save();X.translate(0,(u-1)*H);canh2(t);X.restore()}}
  else if(t<F0)canh2(t);
  else if(t<F1){                                                                  // phiếu giữa lật mặt sau thành cửa sổ nhìn ra phố
    const u=io(seg(t,F0,F1)),g=Math.cos(u*Math.PI),w0=404,h0=598;canh2(t,1);X.fillStyle=`rgba(75,46,46,${.35*u})`;X.fillRect(0,0,W,H);
    const e=clamp((u-.35)/.65),w=lerp(w0*.86,W,e),h=lerp(h0*.86,H,e),x=lerp(P[2][0],W/2,e),y=lerp(P[2][1],H/2,e)-Math.sin(u*Math.PI)*60;X.save();X.translate(x,y);X.scale(Math.max(.012,Math.abs(g)),1);bong(40,18,.5);
    if(g>0){X.scale(w/w0/.86,h/h0/.86);const pq=[0,h0*0,0,-9,P[2][4],P[2][5],P[2][6]];X.translate(0,0);phieu(pq,t,2)}else{X.fillStyle=KEM;X.fillRect(-w/2,-h/2,w,h);hetBong();const m=lerp(16,0,e);X.beginPath();X.rect(-w/2+m,-h/2+m,w-2*m,h-2*m);X.clip();const s=Math.max(w/W,h/H);X.scale(s,s);X.translate(-W/2,-H/2);canh3(t)}X.restore()}
  else if(t<c)canh3(t);
  else if(t<d){const u=io(seg(t,c,d));X.save();X.translate(0,u*H);canh3(t);X.restore();X.save();X.translate(0,(u-1)*H);canh4(t);X.restore()}
  else canh4(t);
  the(t)};
window.grab=async t=>{await need(t);draw(t);return cv.toDataURL('image/jpeg',.94)};
