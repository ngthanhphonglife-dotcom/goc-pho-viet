// Reel "Thư góp ý thành máy bay giấy" (bản 1.19, 30/12/2026): lời góp ý gấp thành máy bay, bay tới đâu mở ra cảnh mới tới đó.
const cv=document.getElementById('c'),X=cv.getContext('2d',{willReadFrequently:true}),W=1080,H=1920,FPS=60,TOTAL=33.6;X.imageSmoothingQuality='high';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a));
const io=u=>u*u*u*(u*(u*6-15)+10),out=u=>1-Math.pow(1-u,3),inn=u=>u*u*u;
const spring=(t,f=2.2,d=5)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);
const INK='#4a2a1c',RED='#c9503a',A={};
const load=(n,u)=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{A[n]=i;r()};i.onerror=()=>j(u);i.src=u});
const pic=async u=>{const i=new Image();i.src=u;await i.decode();return i},pad=i=>String(i).padStart(3,'0');
// cảnh: [thư mục, bắt đầu, số khung, lùi khung (giây), góp ý, đã làm]
const SC=[['O',0,294,0],['A',4.2,510,.6,'Phải đợi khách đầu hàng?','Ly nào xong, đưa ly đó!'],['B',11.4,510,.6,'Xe thứ hai trơ trọi quá!','Tha hồ trang trí xe hai'],['C',18.6,510,.6,'Một người trông cả ngày?','Hai người chia ca nhé'],['D',25.8,504,.45,'Góp ý tiếp ở bình luận nhé!','']].map(([id,b,n,o,q,a],i)=>({id,b,n,o,q,a,i}));
const TAP=[[1,270],[2,234],[3,234]];let HIT={};
window.ready=(async()=>{await Promise.all([load('mb','assets/mb_cream.png'),load('bg','assets/load_bg.jpg'),document.fonts.load('700 60px BV','Đ'),document.fonts.load('500 60px BV','Đ')]);for(const s of SC)if('ABC'.includes(s.id))HIT[s.id]=(await (await fetch(`room2/hit_${s.id}.json`)).json())[0]})();
const TW=.9,fr=(s,t)=>clamp(Math.round((t-s.b+s.o)*60),0,s.n-1),on=(s,t)=>t>=s.b-TW/2-.02&&t<=(SC[s.i+1]?.b??99)+TW/2+.02;
const SOFT=14;window.need=async t=>{for(const s of SC)if(on(s,t)){const k=fr(s,t);if(s.k!==k){s.im=await pic(`room2/${s.id}/${pad(k)}.jpg`);s.k=k;const h=HIT[s.id];if(h&&k>=h[0]&&k<h[0]+SOFT)s.old??=await pic(`room2/${s.id}/${pad(h[0]-1)}.jpg`)}}};
function text(s,x,y,size,o={}){X.save();X.font=`${o.w||700} ${size}px BV`;X.textAlign=o.al||'center';X.textBaseline='alphabetic';X.fillStyle=o.c||INK;X.fillText(s,x,y);X.restore()}
// ---------- máy bay giấy: mũi hướng +x
function poly(p,f){X.beginPath();p.forEach(([x,y],i)=>i?X.lineTo(x,y):X.moveTo(x,y));X.closePath();if(f){X.fillStyle=f;X.fill()}X.stroke()}
function plane(x,y,s,a,bank=0,al=1){if(al<=0)return;X.save();X.globalAlpha=al;X.translate(x,y);X.rotate(a);if(Math.cos(a)<0)X.scale(1,-1);X.scale(s,s);X.lineJoin='round';X.lineWidth=4.4;X.strokeStyle=INK;
  const w=1+.16*bank,v=1-.2*bank;
  X.shadowColor='rgba(50,24,10,.35)';X.shadowBlur=14*s;X.shadowOffsetY=9*s;
  poly([[100,0],[-96,-66*w],[-58,-6]],'#fffaf0');X.shadowColor='transparent';
  poly([[100,0],[-58,-6],[-44,46*v],[-22,18]],'#d8bf98');
  poly([[100,0],[-22,18],[-70,72*v]],'#f3e4c8');
  X.lineWidth=0;X.save();X.beginPath();X.moveTo(100,0);X.lineTo(-96,-66*w);X.lineTo(-58,-6);X.closePath();X.clip();X.strokeStyle=RED;X.lineWidth=9;X.beginPath();X.moveTo(-62,-80);X.lineTo(-18,10);X.stroke();X.restore();X.restore()}
// đường bay: chuỗi điểm Catmull-Rom theo thời gian
const cr=(p0,p1,p2,p3,u)=>{const f=k=>.5*(2*p1[k]+(p2[k]-p0[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u*u+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*u*u*u);return[f(1),f(2)]};
const at=(P,t)=>{let i=0;while(i<P.length-2&&t>P[i+1][0])i++;const u=clamp((t-P[i][0])/(P[i+1][0]-P[i][0]));return cr(P[Math.max(0,i-1)],P[i],P[i+1],P[Math.min(P.length-1,i+2)],u)};
const PATHS=[];for(let i=1;i<5;i++){const b=SC[i].b,L=i%2?1:-1,cx=x=>540+L*(x-540);
  // bay quét ngang màn hình rồi lượn vòng lên chỗ mở thư
  PATHS.push({t0:i===1?b-.62:b-.6,t1:b+.42,s:1.35,P:[[i===1?b-.62:b-.6,cx(i===1?540:-260),i===1?900:1500],[b-.3,cx(i===1?330:150),1240],[b,cx(560),1010],[b+.2,cx(930),620],[b+.42,540,290]]});
  // thư gấp lại, bay khỏi màn hình
  const e=i<4?b+2.62:b+3.1;PATHS.push({t0:e,t1:e+(i<4?.8:1.5),s:i<4?1.1:.95,P:i<4?[[e,540,290],[e+.2,cx(660),420],[e+.45,cx(900),380],[e+.8,cx(1300),-60]]:[[e,540,290],[e+.3,300,520],[e+.62,470,760],[e+.95,830,560],[e+1.22,1000,290],[e+1.5,936,158]]})}
function fly(t){for(const p of PATHS){if(t<p.t0||t>p.t1)continue;const u=(t-p.t0)/(p.t1-p.t0),q=at(p.P,t),q2=at(p.P,Math.min(p.t1,t+.02)),q1=at(p.P,Math.max(p.t0,t-.02)),a=Math.atan2(q2[1]-q1[1],q2[0]-q1[0]);
  X.save();for(let k=1;k<=15;k++){const tt=t-k*.026;if(tt<p.t0)break;const z=at(p.P,tt),z2=at(p.P,tt-.011);X.globalAlpha=.85*(1-k/16);X.strokeStyle='#fffaf0';X.lineWidth=8*(1-k/22);X.lineCap='round';X.beginPath();X.moveTo(...z);X.lineTo(...z2);X.stroke()}X.restore();
  plane(q[0],q[1],p.s*lerp(1,.86,Math.sin(Math.PI*u)),a,Math.sin(t*9)*.8)}
  const last=PATHS[PATHS.length-1];if(t>last.t1){const q=at(last.P,last.t1);plane(q[0],q[1]+Math.sin(t*2.1)*2,.95,-.5+.1*Math.exp(-(t-last.t1)*5)*Math.sin((t-last.t1)*22),0)}}
// ---------- giấy thư
function paper(w,h,fold=0){X.save();X.shadowColor='rgba(50,24,10,.4)';X.shadowBlur=22;X.shadowOffsetY=10;const d=fold*w/2;X.beginPath();X.moveTo(-w/2+d,-h/2);X.lineTo(w/2-d,-h/2);X.lineTo(w/2,-h/2+Math.min(h,d));X.lineTo(w/2,h/2);X.lineTo(-w/2,h/2);X.lineTo(-w/2,-h/2+Math.min(h,d));X.closePath();X.fillStyle='#fdf5e2';X.fill();X.restore();
  X.save();X.clip();X.globalAlpha=.55;X.drawImage(A.bg,60,0,420,420*h/w,-w/2,-h/2,w,h);X.restore();X.lineWidth=5;X.lineJoin='round';X.strokeStyle=INK;X.stroke();
  if(d>2)for(const s of [-1,1]){X.beginPath();X.moveTo(s*(w/2-d),-h/2);X.lineTo(s*w/2,-h/2+Math.min(h,d));X.lineTo(s*(w/2-d),-h/2+Math.min(h,d));X.closePath();X.fillStyle='#ead6b0';X.fill();X.stroke()}}
function strip(str,t,c,e){if(t<c||t>e)return;const o=spring(t-c,1.9,7),k=1-inn(seg(t,e-.26,e)),sx=Math.max(.04,Math.min(1.06,o)*k);X.save();X.translate(540,284);X.rotate(-.012+.05*(1-Math.min(1,o))+(1-k)*.5);X.scale(sx,lerp(.55,1,Math.min(1,o))*lerp(.5,1,k));
  X.font='700 54px BV';const w=Math.max(640,X.measureText(str).width+130);paper(w,136);text(str,0,30,54);
  X.save();X.translate(-w/2+118,-72);X.rotate(-.05);X.fillStyle=RED;X.strokeStyle=INK;X.lineWidth=4;X.beginPath();X.roundRect(-104,-26,208,50,14);X.fill();X.stroke();text('Bạn góp ý',0,13,32,{c:'#fff8e8'});X.restore();X.restore()}
function board(str,y0,bw,bh,size,t,c,e,o={}){if(t<c||t>e+.05)return;const drop=(c<0?1:spring(t-c,1.7,5.5))*(1-inn(seg(t,e-.24,e)));if(drop<=.001)return;const y=lerp(-bh-40,y0,clamp(drop,0,1.2)),a=Math.sin(t*2.1+(o.p||0))*.006+(c<0?0:.04*Math.exp(-(t-c)*3)*Math.sin((t-c)*10));
  X.save();X.translate(540,y);X.rotate(a);for(const s of [-1,1]){const x=s*(bw/2-60);for(const [w,cl] of [[7,'#5a3a26'],[3.4,'#c39a63']]){X.lineWidth=w;X.strokeStyle=cl;X.beginPath();X.moveTo(x,-(o.from!==undefined?y-o.from:y)-30);X.lineTo(x,4);X.stroke()}}
  X.shadowColor='rgba(60,30,15,.4)';X.shadowBlur=18;X.shadowOffsetY=8;X.drawImage(A.mb,-bw/2,0,bw,bh);X.shadowColor='transparent';X.font=`700 ${size}px BV`;text(str,0,bh/2+size*.36,Math.min(size,size*bw*.84/X.measureText(str).width),{c:o.c});X.restore()}
// ---------- mở đầu: lá thư lớn, gấp thành máy bay
const LET=['Giao ly khỏi đợi theo hàng','Trang trí cho xe thứ hai','Hai người chia ca trông xe'];
function letter(t){if(t>3.62)return;const f1=io(seg(t,2.75,3.1)),f2=io(seg(t,3.08,3.42)),pl=seg(t,3.3,3.58);if(f2<1){X.save();X.translate(540,lerp(800,900,f2)+Math.sin(t*2.4)*5*(1-f2));X.rotate(-.018*(1-f2)+f2*1.15);X.scale(lerp(1,.1,f2)*(1+.025*Math.exp(-t*4)*Math.cos(t*14)),lerp(1,.42,f2));paper(800,560,f1);
  X.globalAlpha=1-clamp(f1*1.6);text('Góp ý của bạn',0,-172,64,{c:'#b3402b'});X.lineWidth=4;X.strokeStyle='#d9b98a';X.beginPath();X.moveTo(-300,-136);X.quadraticCurveTo(0,-122,300,-138);X.stroke();
  LET.forEach((s,i)=>{const y=-40+i*104,k=t-(.55+i*.45);X.lineWidth=6;X.strokeStyle=INK;X.fillStyle='#fffdf6';X.beginPath();X.roundRect(-345,y-40,54,54,10);X.fill();X.stroke();text(s,-262,y+4,45,{al:'left'});
    if(k>0){const u=out(seg(k,0,.2));X.save();X.beginPath();X.rect(-350,y-70,lerp(0,90,u),100);X.clip();X.strokeStyle='#4f8f5b';X.lineWidth=13;X.lineCap='round';X.lineJoin='round';X.beginPath();X.moveTo(-336,y-18);X.lineTo(-320,y);X.lineTo(-284,y-50);X.stroke();X.restore()}});X.restore()}
  if(pl>0&&t<3.58)plane(540,900,1.35*spring(t-3.3,2,8),lerp(1.4,2.2,pl),0,clamp(pl*3))}
// ---------- cảnh và đường xé giấy theo máy bay
function shot(s,t){const z=1+.02*io(seg(t,s.b,s.b+7.2));X.save();X.translate(540,960);X.scale(z,z);X.drawImage(s.im,-540,-960,W,H);{const h=HIT[s.id],u=h&&s.old?(s.k-h[0]+1)/SOFT:1;if(u>0&&u<1){X.globalAlpha=1-u*u*(3-2*u);X.drawImage(s.old,-540,-960,W,H);X.globalAlpha=1}}X.restore();
  const h=HIT[s.id];if(h){const u=(t-(s.b-s.o+h[0]/60))/.45;if(u>-.35&&u<1){const cx=540+(h[1]*2.5-540)*z,cy=960+(h[2]*2.5-960)*z,v=clamp(u);X.save();X.globalAlpha=(u<0?1+u/.35:1-v)*.95;X.lineWidth=lerp(14,3,v);X.strokeStyle='#fff3d8';X.beginPath();X.arc(cx,cy,lerp(30,112,out(v)),0,7);X.stroke();X.strokeStyle=RED;X.lineWidth=lerp(8,2,v);X.beginPath();X.arc(cx,cy,lerp(24,98,out(v)),0,7);X.stroke();X.restore()}}
  // lấp lánh khi đặt đồ quanh xe hai
  if(s.id==='B')[[330,870],[745,940],[838,1060],[420,905]].forEach(([x,y],i)=>{const u=(t-(s.b+4.8+i*.6))/.55;if(u<0||u>1)return;X.save();X.globalAlpha=1-u;for(let k=0;k<8;k++){const a=k*Math.PI/4+.3,r=lerp(40,125,out(u));X.translate(x+Math.cos(a)*r,y+Math.sin(a)*r);X.rotate(a);X.fillStyle=k%2?'#ffd76a':'#fffaf0';X.beginPath();const q=lerp(17,5,u);X.moveTo(q,0);X.lineTo(0,q*.36);X.lineTo(-q,0);X.lineTo(0,-q*.36);X.fill();X.rotate(-a);X.translate(-x-Math.cos(a)*r,-y-Math.sin(a)*r)}X.restore()})}
const jag=k=>Math.sin(k*1.7)*9+Math.sin(k*4.1+1)*6+Math.sin(k*9.3)*3;
function wipe(n,u,t){const L=n.i%2?1:-1,d=lerp(-1250,1250,io(u)),ang=-.42*L;X.save();X.translate(540,960);X.scale(L,1);X.rotate(-.42);
  const edge=o=>{X.beginPath();X.moveTo(-2200,-1700);for(let y=-1700;y<=1700;y+=34)X.lineTo(d+o+jag(y/34+n.i*5),y);X.lineTo(-2200,1700);X.closePath()};
  X.save();X.shadowColor='rgba(40,18,6,.5)';X.shadowBlur=30;X.shadowOffsetX=12*L;edge(26);X.fillStyle='#fffaf0';X.fill();X.restore();edge(0);X.clip();X.rotate(.42);X.scale(L,1);X.translate(-540,-960);shot(n,t);X.restore()}
function boards(t){board('Bạn góp ý, phố sửa liền!',212,820,124,56,t,-9,3.3);
  for(const s of SC){if(!s.q)continue;const e=s.i<4?s.b+2.64:s.b+3.12;strip(s.q,t,s.b+.4,e);if(s.a)board(s.a,184,800,120,54,t,s.b+2.7,s.b+7.0)}
  board('Trò chơi trả phí, mua một lần',430,640,92,40,t,30.6,99,{from:370,p:2});board('Đã có trên App Store',322,740,112,52,t,30,99,{from:280,p:1,c:RED});board('Bản cập nhật 1.19',206,820,120,60,t,29.4,99)}
window.draw=t=>{X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);let cur=SC[0];for(const s of SC)if(t>=s.b+TW/2)cur=s;shot(cur,t);const n=SC[cur.i+1];if(n&&t>n.b-TW/2)wipe(n,seg(t,n.b-TW/2,n.b+TW/2),t);boards(t);letter(t);fly(t)};
window.grab=async t=>{await need(t);draw(t);return cv.toDataURL('image/jpeg',.94)};
