// Reel "Ngôi nhà cắt lớp" (bản 1.18, 29/12/2026): 8 căn nhà của phố thành một ngôi nhà mở mặt trước, đèn bật từng phòng, đóng dấu theo nhịp, kéo ra thấy cả nhà sáng đèn.
const cv=document.getElementById('c'),X=cv.getContext('2d',{willReadFrequently:true}),W=1080,H=1920,FPS=60,TOTAL=34.2;X.imageSmoothingQuality='high';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a));
const io=u=>u*u*u*(u*(u*6-15)+10),out=u=>1-Math.pow(1-u,3),inn=u=>u*u*u;
const spring=(t,f=2.2,d=5)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);
const INK='#4a2a1c',BROWN='#6b3f2a',RED='#c62f2b',A={};
const load=(n,u)=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{A[n]=i;r()};i.onerror=()=>j(u);i.src=u});
// phòng: [mã, cột, hàng, phách tới, số khung, bảng gỗ, dấu, chạm: [khung, x, y]...]
const RM=[['ubnd',0,0,3,192,'Lên phường đăng ký quán','ĐÃ NHẬN',[[63,216,543],[126,291,740]]],['nganhang',1,0,6.6,192,'Mở tài khoản ngân hàng','ĐÃ CẤP',[[63,216,538],[126,291,740]]],['yte',2,0,10.2,192,'Đi khám sức khoẻ','ĐÃ CẤP',[[126,291,740]]],
['congan',2,1,12.6,132,'Lấy bình chữa cháy','ĐÃ CẤP',[[54,291,740]]],['qltt',2,2,15,132,'Niêm yết giá','ĐÃ CẤP',[[54,291,740]]],['nhavanhoa',1,2,17.4,132,'Góp quỹ khuyến học','CẢM ƠN',[[54,291,740]]],['nhakhoa',0,2,19.8,132,'Khám răng','RĂNG TỐT',[[54,291,740]]],
['home',0,1,22.2,192,'Về ăn cơm với Bà Tám','ĂN NO',[[66,216,585]]],['cafe',1,1,25.2,440,'Tối ở quán có đêm nhạc','',[]]].map(([id,c,r,b,n,cap,st,taps])=>({id,c,r,b,n,cap,st,taps}));
const SH=1147,G=70,PX=W+G,PY=SH+G,HW=3*PX+G,HH=3*PY+G,OUTB=28.2,ENDB=30;
RM.forEach((r,i)=>{r.x=G+r.c*PX;r.y=G+r.r*PY;r.e=RM[i+1]?.b??OUTB});
const pic=async u=>{const i=new Image();i.src=u;await i.decode();return i},pad=i=>String(i).padStart(3,'0'),F={};
window.ready=(async()=>{await Promise.all([load('mb','assets/mb_cream.png'),load('bg','assets/load_bg.jpg'),load('logo','assets/logo.png'),document.fonts.load('700 60px BV','Đ'),document.fonts.load('500 60px BV','Đ')]);for(const r of RM){r.f0=await pic(`room/${r.id}/${pad(idx(r,0))}.jpg`);r.f1=await pic(`room/${r.id}/${pad(r.n-1)}.jpg`)}})();
const KEY={ubnd:[[0,0],[.85,57],[1.05,69],[1.45,92],[2.2,126],[3.2,186]],yte:[[0,96],[1,126],[2,186]],home:[[0,0],[1.2,66],[2.6,150]],cafe:[[-.5,0],[6.8,439]],s:[[0,20],[1,54],[2.2,126]]};KEY.nganhang=KEY.ubnd;
const kf=(r,t)=>{const k=KEY[r.id]||KEY.s,u=t-r.b;if(u<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(u<k[i][0])return lerp(k[i-1][1],k[i][1],(u-k[i-1][0])/(k[i][0]-k[i-1][0]));return k[k.length-1][1]};
const when=(r,f)=>{const k=KEY[r.id]||KEY.s;for(let i=1;i<k.length;i++)if(f<=k[i][1])return r.b+lerp(k[i-1][0],k[i][0],(f-k[i-1][1])/(k[i][1]-k[i-1][1]));return r.b};
const idx=(r,t)=>clamp(Math.round(kf(r,t)),0,r.n-1);
window.need=async t=>{for(const r of RM){const i=idx(r,t);r.im=i===idx(r,0)?r.f0:i===r.n-1?r.f1:await pic(`room/${r.id}/${pad(i)}.jpg`)}};
function text(s,x,y,size,o={}){X.save();X.font=`${o.w||700} ${size}px BV`;X.textAlign=o.al||'center';X.textBaseline='alphabetic';if(o.st){X.lineJoin='round';X.lineWidth=o.sw||10;X.strokeStyle=o.st;X.strokeText(s,x,y)}X.fillStyle=o.c||INK;X.fillText(s,x,y);X.restore()}
// ---------- máy quay
const ZR=.9,ZW=760/HW,CYR=20,WIDE={x:HW/2,y:HH/2,z:ZW,ty:1118};
const at=r=>({x:r.x+W/2,y:r.y+SH/2,z:ZR,ty:CYR+SH*ZR/2});
const mix=(a,b,u,dip=0)=>({x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u),z:a.z*Math.pow(b.z/a.z,u)*(1-dip*Math.sin(Math.PI*u)),ty:lerp(a.ty,b.ty,u)});
function cam(t){let k;if(t<3.2)k=mix({...WIDE,z:ZW*(1+.05*seg(t,0,1.9))},at(RM[0]),io(seg(t,1.7,3.15)));
  else{k=at(RM[0]);for(let i=1;i<RM.length;i++){const u=io(seg(t,RM[i].b-.5,RM[i].b+.42));if(u>0)k=mix(at(RM[i-1]),at(RM[i]),u,.2)}}
  const cur=RM.filter(r=>t>=r.b+.42).pop();if(cur&&cur.id!=='cafe')k.z*=1+.022*io(seg(t,cur.b+.42,cur.b+3))*(1-io(seg(t,cur.e-.5,cur.e-.15)));
  if(t>OUTB-.3){k=mix(k,WIDE,io(seg(t,OUTB-.3,ENDB)));k.z*=1+.012*seg(t,ENDB,TOTAL)}return k}
// ---------- ngôi nhà
function plank(x,y,w,h,v){X.fillStyle='#9a643d';X.fillRect(x,y,w,h);X.fillStyle='rgba(255,226,180,.22)';v?X.fillRect(x+6,y,9,h):X.fillRect(x,y+6,w,9);X.fillStyle='rgba(60,28,10,.3)';v?X.fillRect(x+w-14,y,8,h):X.fillRect(x,y+h-14,w,8);
  X.strokeStyle='rgba(80,42,18,.42)';X.lineWidth=3;const L=v?h:w;for(let i=0;i<L;i+=430){const o=(i*37)%90;X.beginPath();if(v){X.moveTo(x+w*.42,y+i+o);X.quadraticCurveTo(x+w*.56,y+i+o+130,x+w*.45,y+i+o+250)}else{X.moveTo(x+i+o,y+h*.42);X.quadraticCurveTo(x+i+o+130,y+h*.58,x+i+o+250,y+h*.45)}X.stroke()}}
function house(t,k){const lit=t>=ENDB?1:0;
  // nền móng, thân
  X.save();X.shadowColor='rgba(50,24,10,.45)';X.shadowBlur=60*k.z+6;X.shadowOffsetY=30*k.z+4;X.fillStyle='#5a3420';X.beginPath();X.roundRect(-46,HH-10,HW+92,120,20);X.fill();X.restore();
  X.fillStyle='#c9b79a';X.beginPath();X.roundRect(-46,HH-10,HW+92,120,20);X.fill();X.lineWidth=14;X.strokeStyle=INK;X.stroke();
  X.fillStyle='#7c4c2c';X.fillRect(0,0,HW,HH);
  for(const r of RM){X.drawImage(r.im,0,0,W,SH,r.x,r.y,W,SH);const v=clamp((t-r.b+.12)/.05),fl=t<r.b-.12?0:t<r.b-.05?1:t<r.b+.01?.35:1;const dk=1-fl*(v>0?1:0);if(dk>0){X.fillStyle=`rgba(26,17,44,${.7*dk})`;X.fillRect(r.x,r.y,W,SH)}
    const g=X.createLinearGradient(0,r.y,0,r.y+70);g.addColorStop(0,'rgba(40,20,8,.45)');g.addColorStop(1,'rgba(40,20,8,0)');X.fillStyle=g;X.fillRect(r.x,r.y,W,70)}
  for(let i=0;i<4;i++)plank(0,i*PY,HW,G);for(let i=0;i<4;i++)plank(i*PX,0,G,HH,1);
  X.strokeStyle=INK;X.lineWidth=9;for(const r of RM)X.strokeRect(r.x,r.y,W,SH);X.lineWidth=14;X.strokeRect(0,0,HW,HH);
  // mái ngói
  const R=720,o=150,ins=520;X.save();X.beginPath();X.moveTo(-o,10);X.lineTo(ins,-R);X.lineTo(HW-ins,-R);X.lineTo(HW+o,10);X.closePath();X.fillStyle='#c8553a';X.fill();X.save();X.clip();
  const n=7;for(let j=0;j<n;j++){const y=-R+j*R/n,hh=R/n+12;X.fillStyle=j%2?'#cf5f41':'#c24f35';X.fillRect(-o,y,HW+2*o,hh);X.strokeStyle='rgba(92,34,18,.75)';X.lineWidth=8;X.beginPath();for(let x=-o-(j%2?75:0);x<HW+o;x+=150){X.moveTo(x,y+hh-60);X.quadraticCurveTo(x+75,y+hh+16,x+150,y+hh-60);X.moveTo(x,y+hh-60);X.lineTo(x,y+hh-104)}X.stroke()}
  const g=X.createLinearGradient(0,-R,0,10);g.addColorStop(0,'rgba(255,220,170,.22)');g.addColorStop(1,'rgba(80,20,8,.18)');X.fillStyle=g;X.fillRect(-o,-R,HW+2*o,R+10);X.restore();X.lineWidth=16;X.lineJoin='round';X.strokeStyle=INK;X.stroke();X.restore();
  X.fillStyle='#a8442d';X.beginPath();X.roundRect(ins-50,-R-44,HW-2*ins+100,76,38);X.fill();X.lineWidth=14;X.stroke();
  // dấu đỏ trên từng phòng khi cả nhà hiện ra
  RM.forEach((r,i)=>{if(!r.st)return;const u=t-(ENDB+i*.3);if(u<-.12)return;const f=clamp((u+.12)/.12),s=u<0?lerp(2,1,f*f):1+.07*Math.exp(-u*9)*Math.cos(u*30);X.save();X.translate(r.x+W/2,r.y+SH*.83);X.rotate(-.12);X.scale(s,s);X.globalAlpha=f;X.fillStyle='rgba(255,253,246,.93)';X.strokeStyle=RED;X.lineWidth=26;X.beginPath();X.roundRect(-420,-115,840,230,46);X.fill();X.stroke();text(r.st,0,50,r.st.length>7?132:148,{c:RED});X.restore()})}
function world(t){const k=cam(t),dark=1-io(seg(t,28,29.8));
  X.drawImage(A.bg,0,0,W,H);if(dark>0){X.fillStyle=`rgba(30,20,48,${.62*dark})`;X.fillRect(0,0,W,H)}
  X.save();X.translate(W/2-k.x*k.z,k.ty-k.y*k.z);X.scale(k.z,k.z);house(t,k);X.restore();return k}
// ---------- bảng giấy tờ của game trồi lên dưới căn phòng
function panel(t){for(const r of RM){if(t<r.b-.1||t>r.e)continue;const up=out(seg(t,r.b+.06,r.b+.46))*(1-inn(seg(t,r.e-.62,r.e-.32)));if(up<=0)continue;const cf=r.id==='cafe',s=cf?ZR:1,w=W*s,h=(H-SH)*s,top=CYR+SH*ZR+6,y=lerp(H+30,top,up),x=(W-w)/2;
  X.save();X.shadowColor='rgba(40,18,6,.45)';X.shadowBlur=26;X.shadowOffsetY=-4;X.fillStyle=cf?'#8f5f38':'#f8ead0';X.fillRect(x,y,w,H-y+40);X.restore();
  X.drawImage(r.im,0,SH,W,H-SH,x,y,w,h);if(cf)X.drawImage(r.im,0,SH-34,W,40,x,y-36,w,41);if(!cf){const g=X.createLinearGradient(0,y+h-2,0,H);X.fillStyle='#f8ead0';X.fillRect(0,y+h-3,W,H-y-h+4)}else X.drawImage(r.im,0,H-10,W,8,x,y+h-3,w,H-y-h+4);
  for(const [f,px,py] of r.taps){const a=when(r,f),u=(t-a)/.42;if(u<-.2||u>=1)continue;const cx=px*2.5,cy=y+py*2.5-SH,v=clamp(u);X.save();X.globalAlpha=(u<0?1+u/.2:1-v)*.95;X.lineWidth=lerp(13,3,v);X.strokeStyle='#c9503a';X.beginPath();X.arc(cx,cy,lerp(26,98,out(v)),0,7);X.stroke();X.globalAlpha*=.6;X.fillStyle='#c9503a';X.beginPath();X.arc(cx,cy,u<0?24:lerp(24,6,v),0,7);X.fill();X.restore()}}}
// ---------- bảng gỗ treo dây
function board(str,y0,bw,bh,size,t,c,e,o={}){if(t<c||t>e+.05)return;const drop=(c<0?1:spring(t-c,1.7,5.5))*(1-inn(seg(t,e-.24,e)));if(drop<=.001)return;const y=lerp(-bh-40,y0,clamp(drop,0,1.2)),a=Math.sin(t*2.1+(o.p||0))*.006+(c<0?0:.04*Math.exp(-(t-c)*3)*Math.sin((t-c)*10));
  X.save();X.translate(540,y);X.rotate(a);for(const s of [-1,1]){const x=s*(bw/2-60);for(const [w,cl] of [[7,'#5a3a26'],[3.4,'#c39a63']]){X.lineWidth=w;X.strokeStyle=cl;X.beginPath();X.moveTo(x,-(o.from!==undefined?y-o.from:y)-30);X.lineTo(x,4);X.stroke()}}
  X.shadowColor='rgba(60,30,15,.4)';X.shadowBlur=18;X.shadowOffsetY=8;X.drawImage(A.mb,-bw/2,0,bw,bh);X.shadowColor='transparent';X.font=`700 ${size}px BV`;text(str,0,bh/2+size*.36,Math.min(size,size*bw*.84/X.measureText(str).width),{c:o.c});X.restore()}
function boards(t){board('Giờ vào được hết rồi!',362,700,110,50,t,.6,2.3,{from:300,p:1});board('Phố mình có 8 cánh cửa',212,820,124,58,t,-9,2.3);
  RM.forEach(r=>board(r.cap,212,760,112,50,t,r.b-.02,r.e-.2));
  if(t>ENDB-.2){board('Trò chơi trả phí, mua một lần',430,640,92,40,t,32.4,99,{from:370,p:2});board('Đã có trên App Store',322,740,112,52,t,31.2,99,{from:280,p:1,c:'#c9503a'});board('Bản cập nhật 1.18',206,820,120,60,t,ENDB,99)}}
window.draw=t=>{X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);world(t);panel(t);boards(t)};
window.grab=async t=>{await need(t);draw(t);return cv.toDataURL('image/jpeg',.94)};
