// Reel "cả phố bật đèn mừng" (top 1, 24/12/2026): một mạch máy quay, đêm Giáng sinh. 96 nhịp/phút.
const cv=document.getElementById('c'),X=cv.getContext('2d',{willReadFrequently:true}),W=1080,H=1920,FPS=60,B=60/96,CX=540;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a));
const io=u=>u*u*u*(u*(u*6-15)+10),out=u=>1-Math.pow(1-u,3),inn=u=>u*u*u;
const spring=(t,f=2.2,d=5)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const INK='#4b2e2e',RED='#b3402b',KEM='#fff9ec',VANG='#ffd36b',A={};
const load=(n,u)=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{A[n]=i;r()};i.onerror=()=>j(u);i.src=u});
window.ready=(async()=>{await Promise.all([...['logo','mb_cream','sao','tim'].map(n=>load(n,`assets/${n}.png`)),...[500,700,800].map(w=>document.fonts.load(w+' 60px BV','Đ'))])})();
let fr=null;window.need=async t=>{const j=clamp(Math.round(t*FPS),0,1379),im=new Image();im.src=`clipM/${String(j).padStart(4,'0')}.jpg`;await im.decode();fr=im};
const C=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function text(s,x,y,size,o={}){X.save();X.font=`${o.w||800} ${size}px BV`;X.textAlign=o.al||'center';if(o.max){const m=X.measureText(s).width;if(m>o.max){size*=o.max/m;X.font=`${o.w||800} ${size}px BV`}}if(o.st){X.lineJoin='round';X.lineWidth=o.sw||10;X.strokeStyle=o.st;X.strokeText(s,x,y)}X.fillStyle=o.c||INK;X.fillText(s,x,y);X.restore()}
function pop(s,x,y,size,t,o={}){X.save();X.font=`800 ${size}px BV`;const tw=X.measureText(s).width;X.restore();let acc='';s.split(' ').forEach((w,k)=>{X.save();X.font=`800 ${size}px BV`;const x0=x-tw/2+X.measureText(acc).width,ww=X.measureText(w).width;X.restore();acc+=w+' ';const u=t-k*(o.gap??.12);if(u<=0)return;const s1=lerp(.3,1,spring(u,1.5,8.5));X.save();X.translate(x0+ww/2,y-size*.33);X.scale(s1,s1);X.globalAlpha*=clamp(u/.1);text(w,0,size*.33,size,o);X.restore()})}
// quầng sáng
const GL={};function quang(x,y,r,c='255,196,96',a=1){const k=c;if(!GL[k]){const g=C(256,256),q=g.getContext('2d'),d=q.createRadialGradient(128,128,0,128,128,128);d.addColorStop(0,`rgba(${c},1)`);d.addColorStop(.18,`rgba(${c},.55)`);d.addColorStop(.5,`rgba(${c},.14)`);d.addColorStop(1,`rgba(${c},0)`);q.fillStyle=d;q.fillRect(0,0,256,256);GL[k]=g}if(a<=0)return;X.globalAlpha=Math.min(1,a);X.drawImage(GL[k],x-r,y-r,2*r,2*r);X.globalAlpha=1}
const bcv={};function bang(w,h){const k=w+'x'+h;if(!bcv[k]){const t=C(w,h),q=t.getContext('2d'),im=A.mb_cream,iw=im.width,ih=im.height,cc=60,e=cc*Math.min(h/ih,1.9);q.drawImage(im,0,0,cc,ih,0,0,e,h);q.drawImage(im,cc,0,iw-2*cc,ih,e-1,0,w-2*e+2,h);q.drawImage(im,iw-cc,0,cc,ih,w-e,0,e,h);const c=C(w+80,h+90),g=c.getContext('2d');g.shadowColor='rgba(10,10,40,.55)';g.shadowBlur=20;g.shadowOffsetY=9;g.drawImage(t,40,36);bcv[k]=c}X.drawImage(bcv[k],-w/2-40,-h/2-36)}
function day(x,y0,y1,w=7){X.save();X.lineCap='round';X.strokeStyle='#4a2f22';X.lineWidth=w;X.beginPath();X.moveTo(x,y0);X.lineTo(x,y1);X.stroke();X.strokeStyle='#a4774a';X.lineWidth=w*.42;X.setLineDash([9,8]);X.beginPath();X.moveTo(x,y0);X.lineTo(x,y1);X.stroke();X.restore()}

// ---- phố: từng chỗ bật đèn
const DEN=[[2,530,900,400],[3,305,940,260],[4,480,690,420],[5,790,700,420],[6,150,560,520],[6.5,1030,700,420],[7,540,1350,1100],[7,540,400,1100]];
const mk=C(270,480),m=mk.getContext('2d'),lop=C(W,H),l=lop.getContext('2d');
const bat=(t,b)=>{const u=t-b*B;if(u<0)return 0;return io(clamp(u/.32))};                  // sáng lên êm, không nhấp nháy
function pho(t){
  if(t<8.2*B){X.drawImage(fr,0,0);X.save();X.globalCompositeOperation='multiply';X.fillStyle='#454d96';X.fillRect(0,0,W,H);X.globalCompositeOperation='source-over';X.fillStyle='rgba(10,12,42,.08)';X.fillRect(0,0,W,H);X.restore();
    m.globalCompositeOperation='source-over';m.clearRect(0,0,270,480);DEN.forEach(([b,x,y,r])=>{const a=bat(t,b);if(!a)return;const g=m.createRadialGradient(x/4,y/4,0,x/4,y/4,r/4);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(.55,`rgba(255,255,255,${a*.85})`);g.addColorStop(1,'rgba(255,255,255,0)');m.fillStyle=g;m.fillRect(0,0,270,480)});
    const all=io(seg(t,7*B,8*B));if(all){m.fillStyle=`rgba(255,255,255,${all})`;m.fillRect(0,0,270,480)}
    l.globalCompositeOperation='copy';l.drawImage(fr,0,0);l.globalCompositeOperation='destination-in';l.drawImage(mk,0,0,W,H);X.drawImage(lop,0,0)}
  else X.drawImage(fr,0,0);
  X.save();X.globalCompositeOperation='lighter';const n=(b,x,y,r,a,c)=>quang(x,y,r,c,a*bat(t,b)*(1+.05*Math.sin(t*5+x)));
  n(2,530,905,280,.18);n(3,305,930,190,.34,'255,110,60');n(4,480,760,240,.12);n(5,800,790,230,.2);
  for(const [x,y] of [[208,410],[208,572],[70,410],[70,575]])n(6,x,y,120,.45);n(6.5,1000,600,130,.35);n(6.5,1010,820,150,.3,'120,200,255');X.restore()}

// ---- trời: nối cao lên từ mép trên cảnh game
const T1=-560;                                                                   // tâm số 1, tính theo toạ độ phố
let mep=null;const M=C(1,1).getContext('2d',{willReadFrequently:true});
function troi(t,oy){M.drawImage(fr,0,0,W,3,0,0,1,1);const d=M.getImageData(0,0,1,1).data;const dk=t<8.2*B?lerp(.34,1,io(seg(t,7*B,8*B))):1,c=[d[0],d[1],d[2]].map((v,i)=>v*lerp([.23,.25,.51][i]*.75,1,(dk-.34)/.66));
  const g=X.createLinearGradient(0,-1500,0,0);g.addColorStop(0,'#171b45');g.addColorStop(.55,'#2c3268');g.addColorStop(1,`rgb(${c.map(Math.round)})`);X.fillStyle=g;X.fillRect(-200,-1600,W+400,1602);
  X.save();for(let i=0;i<120;i++){const y=-30-rnd(i+400)*1500,x=rnd(i+700)*W,a=.35+.5*Math.abs(Math.sin(t*(.8+rnd(i))+i)),r=1.4+rnd(i+90)*2.4;X.globalAlpha=a;X.fillStyle='#fff6dd';X.beginPath();X.arc(x,y,r,0,7);X.fill()}X.restore()}
// số 1 bằng bóng đèn
const BONG=(()=>{const p=[],h=500,y0=T1-h/2,st=46;const them=(x,y)=>p.push([x,y]);for(let c=0;c<3;c++)for(let j=0;j<=10;j++)them(CX-st+c*st,y0+j*h/11);
  for(let k=1;k<=3;k++)for(let c=0;c<2;c++)them(CX-st-k*st*.92,y0+k*st*.74+c*st*.98);for(let c=-3;c<=3;c++)them(CX+c*st,y0+h);return p.sort((a,b)=>b[1]-a[1]||a[0]-b[0])})();
// dây đèn chạy từ xe lên trời
const DAY=u=>{const p0=[530,850],p1=[930,330],p2=[60,-60],p3=[540,T1+250],v=1-u;return [0,1].map(i=>v*v*v*p0[i]+3*v*v*u*p1[i]+3*v*u*u*p2[i]+u*u*u*p3[i])};
const MAU=['255,214,110','255,120,96','130,220,190','255,214,110','150,190,255'];
function bong(x,y,r,a,c){X.save();X.globalCompositeOperation='lighter';quang(x,y,r*4.2,c,.75*a);X.restore();X.globalAlpha=1;X.fillStyle=a>.05?`rgb(${c})`:'#59618f';X.beginPath();X.arc(x,y,r,0,7);X.fill();if(a>.05){X.fillStyle=`rgba(255,252,235,${.95*a})`;X.beginPath();X.arc(x,y,r*.58,0,7);X.fill()}}
function dayden(t){const u=out(seg(t,8*B,10.6*B))*.35+seg(t,8*B,10.6*B)*.65,mo=1-seg(t,27.4*B,29*B);if(t<8*B||mo<=0)return;X.save();X.globalAlpha=mo;X.strokeStyle='#2f5a45';X.lineWidth=5;X.beginPath();for(let i=0;i<=60*u;i++){const [x,y]=DAY(i/60);i?X.lineTo(x,y):X.moveTo(x,y)}X.stroke();X.restore();
  for(let i=1;i<=26;i++){const q=i/27;if(q>u)break;const [x,y]=DAY(q),tt=(.72+.28*Math.sin(t*6-i*1.3))*mo;if(mo<.3)continue;bong(x,y+9,9,tt,MAU[i%5])}
  if(u<1){const [x,y]=DAY(u);X.save();X.globalCompositeOperation='lighter';quang(x,y,130,'255,230,160',1);for(let k=0;k<12;k++){const a=rnd(k+Math.floor(t*30))*6.28,r=20+rnd(k*3+Math.floor(t*30))*60;quang(x+Math.cos(a)*r,y+Math.sin(a)*r,12,'255,220,140',.9)}X.restore()}}
const ON=13*B;                                                                    // số 1 bừng sáng
function so1(t){if(t<10.4*B)return;const n=BONG.length;
  const bung=t>ON?1+.10*Math.exp(-4*(t-ON))*Math.cos((t-ON)*16):1,tha=io(seg(t,20.4*B,21.6*B)),s=bung*lerp(1,.56,tha),ty=lerp(-34,-235,tha);
  X.save();X.translate(CX,T1+ty);X.scale(s,s);X.translate(-CX,-T1);
  if(t>ON){X.save();X.globalCompositeOperation='lighter';quang(CX,T1,620,'255,190,90',.34*seg(t,ON,ON+.35)+.16*seg(t,ON,ON+.25)*Math.exp(-3*(t-ON)));X.restore()}
  BONG.forEach(([x,y],i)=>{const u=t-lerp(10.6*B,12.5*B,i/n);if(u<0){return}const a=t<ON?.62:lerp(.62,.80,seg(t,ON,ON+.3))+.2*seg(t,ON,ON+.3)*Math.sin(t*7.85-(y+x*.5)*.018);const q=spring(u,2,8);bong(x,y,17*q,a,'255,208,104')});
  const us=t-12.5*B;if(us>0){const q=spring(us,1.6,5.5),w=170;X.save();X.globalCompositeOperation='lighter';quang(CX,T1-345,240,'255,150,80',.5*clamp(us*3));X.restore();X.save();X.translate(CX,T1-345);X.rotate(.05*Math.sin(t*2));X.scale(q,q);X.drawImage(A.sao,-w/2,-w*A.sao.height/A.sao.width/2,w,w*A.sao.height/A.sao.width);X.restore()}
  X.restore()}
// pháo hoa
const PH=[[13,250,-820,0],[13.25,850,-760,1],[14.5,180,-420,2],[15.2,900,-930,3],[16.5,300,-960,4],[17.6,880,-480,0],[19,160,-760,1],[29.2,170,40,2],[29.6,910,-20,0],[31,300,-70,3],[32.4,820,60,4],[33.6,140,90,1]];
const PM=['255,206,96','255,120,100','140,230,200','255,240,200','190,170,255'];
function phaohoa(t){X.save();X.globalCompositeOperation='lighter';for(const [b,x,y,c] of PH){const u=t-b*B;if(u<-.5||u>1.9)continue;if(u<0){const q=out(1+u/.5);for(let k=0;k<6;k++)quang(x,y+(1-q)*520+k*16,14-k*1.6,'255,225,160',.8-k*.12);continue}
    quang(x,y,360,PM[c],.3*Math.exp(-5*u)*clamp(u/.1));for(let i=0;i<46;i++){const a=i/46*6.283*2+rnd(i+b)*.3,v=(i%2?350:225)*(0.85+rnd(i*3+b)*.3),d=1-Math.exp(-3.2*u),al=Math.pow(1-u/1.9,1.5)*(.25+.75*clamp(u/.14));for(let k=0;k<3;k++){const dd=1-Math.exp(-3.2*Math.max(0,u-k*.035));quang(x+Math.cos(a)*v*dd,y+Math.sin(a)*v*dd+u*u*46,(19-k*4),PM[(c+(i%2))%5],al*(1-k*.3)*(u>1?.6+.4*Math.sin(u*40+i):1))}}}X.restore()}
// ba bảng nguồn
const NG=[['Ngày 7/12','lần đầu lên đầu bảng',21.7],['Ngày 16/12','vẫn ở đầu bảng',22.5],['Ngày 24/12','vẫn ở đầu bảng',23.3]];
function nguon(t){NG.forEach(([a,d,b],i)=>{const u=t-b*B;if(u<0||t>28.7*B)return;const q=spring(u,1.5,6),y=T1+(16+i*158)-inn(seg(t,27.2*B,28.7*B))*500;X.save();X.translate(CX+(i%2?1:-1)*(1-q)*900,y);X.rotate((1-q)*.12*(i%2?1:-1)+.006*Math.sin(t*2+i));bang(800,136);text(a,-322,0,48,{al:'left'});text(d,-322,40,31,{w:500,al:'left',c:'#7a5a48'});
    const g=u-.42;if(g>0){const s=lerp(1.9,1,out(clamp(g/.14)));X.save();X.translate(232,0);X.scale(s,s);X.globalAlpha=clamp(g/.06);X.fillStyle=RED;X.beginPath();X.roundRect(-100,-36,200,72,36);X.fill();text('Hạng 1',0,16,44,{c:KEM});X.restore()}X.restore()})}
function ngay(t){if(t<24.3*B||t>28.7*B)return;const e=inn(seg(t,27.2*B,28.7*B))*500;X.save();X.translate(0,-e);const o={c:'#fff3cf',st:'#7d2a1c',sw:22};pop('17 ngày sau,',CX,T1+516,84,t-24.3*B,o);pop('vẫn hạng 1!',CX,T1+626,108,t-25*B,o);X.restore()}
function tuyet(t){X.save();for(let i=0;i<46;i++){const s=.5+rnd(i+30),u=(t*(.045+.05*rnd(i))+rnd(i+5))%1;X.globalAlpha=.35+.45*rnd(i+60);X.fillStyle='#fff';X.beginPath();X.arc(rnd(i+20)*W+Math.sin(t*.9+i)*28,u*2000-40,2.2+s*2.4,0,7);X.fill()}X.restore()}

// ---- máy quay: xe → trời → xe
const cam=t=>{const up=io(seg(t,8.2*B,12.2*B)),dn=io(seg(t,27*B,29.4*B));return{z:lerp(lerp(1.24,1,io(seg(t,3*B,11*B))),1.04,dn),oy:lerp(lerp(-150,1250,up),330,dn)+(t>12.2*B&&t<26.4*B?Math.sin((t-12.2*B)*.8)*0:0)}};
const CAP=[[-9,7.6*B,'Suỵt, cả phố có chuyện vui',50]];
function the(t){for(const [a,b,s,z] of CAP){if(t<a||t>b+.35)continue;const y=322-inn(seg(t,b,b+.32))*560;X.save();X.translate(CX,0);X.rotate(.006*Math.sin(t*2.2));day(-270,-60,y-60);day(270,-60,y-60);X.translate(0,y);bang(836,146);text(s,0,z*.34,z,{max:700});X.restore()}}
window.draw=t=>{X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';
  const {z,oy}=cam(t);X.fillStyle='#171b45';X.fillRect(0,0,W,H);
  X.save();const px=535,rung=t>ON&&t<ON+.4?Math.sin((t-ON)*70)*7*Math.exp(-9*(t-ON)):0;X.translate(px,oy+rung);X.scale(z,z);X.translate(-px+(1-1/z)*0,0);
  if(oy>-1)troi(t,oy);pho(t);
  if(t>8*B&&oy>-140){phaohoa(t);dayden(t);so1(t);nguon(t);ngay(t);
    // ánh pháo hoa hắt xuống phố
    if(t>ON){X.save();X.globalCompositeOperation='lighter';for(const [b,x,,c] of PH){const u=t-b*B;if(u>0&&u<.7)quang(x,500,620,PM[c],.12*Math.exp(-4*u)*clamp(u/.15))}X.restore()}}
  X.restore();
  // chữ dưới số 1
  if(t>ON-.1&&t<21*B){const k=1-inn(seg(t,20.3*B,20.9*B)),dy=(1-k)*160;X.save();X.globalAlpha=k;X.translate(0,dy);const o={c:'#fff3cf',st:'#7d2a1c',sw:24};pop('hạng 1 rồi!',CX,1200,120,t-15*B,o);pop('Góc Phố Việt',CX,1050,106,t-14*B,o);X.restore();
    const q=spring(t-16.6*B,1.6,6);if(q>0){X.save();X.globalAlpha=k;X.translate(CX,1312+dy);X.scale(1,q);bang(760,96);text('Trò chơi trả phí, App Store Việt Nam',0,12,35,{max:650});X.restore()}}
  tuyet(t);
  if(t>29*B){const u=t-29*B,q=spring(u,1.6,5.5);X.save();X.translate(CX,334);X.scale(q,q);X.shadowColor='rgba(255,200,110,.8)';X.shadowBlur=36;X.drawImage(A.logo,-205,-136,410,272);X.restore();pop('Cảm ơn cả nhà!',CX,592,104,u-.9*B,{c:'#fff3cf',st:'#7d2a1c',sw:24});
    const p=spring(u-2.2*B,1.7,6);if(p>0){X.save();X.translate(CX,700);X.scale(1,p);bang(836,124);text('Hạng 1 trò chơi trả phí',0,-2,44,{c:RED,max:700});text('iPhone, App Store Việt Nam, ngày 24/12/2026',0,38,28,{w:700,max:700});X.restore()}
    for(let i=0;i<9;i++){const a=30.5*B+i*.36,v=(t-a)/2;if(v<=0||v>=1)continue;const x=330+rnd(i+2)*420+Math.sin(v*7+i)*24,y=1240-v*400,s=(.15+rnd(i)*.09)*spring(t-a,2,6)*(1-inn(clamp((v-.7)/.3)));X.save();X.translate(x,y);X.scale(s,s);X.drawImage(A.tim,-171,-150);X.restore()}}
  if(t>ON&&t<ON+.6){X.globalCompositeOperation='lighter';X.fillStyle=`rgba(255,180,90,${.14*Math.sin(Math.PI*(t-ON)/.6)})`;X.fillRect(0,0,W,H);X.globalCompositeOperation='source-over'}
  the(t)};
window.grab=async t=>{await need(t);draw(t);return cv.toDataURL('image/jpeg',.94)};
