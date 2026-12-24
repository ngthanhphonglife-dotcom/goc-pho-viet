const cv=document.getElementById('c'),X=cv.getContext('2d',{willReadFrequently:true}),W=1080,H=1920,FPS=60,TOTAL=22;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a));
const io=u=>u*u*u*(u*(u*6-15)+10),out=u=>1-Math.pow(1-u,3),inn=u=>u*u*u;
const back=(u,k=1.7)=>{u=clamp(u);return 1+(k+1)*Math.pow(u-1,3)+k*Math.pow(u-1,2)};
const spring=(t,f=2.2,d=5)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);      // bật rồi lắng
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const INK='#4b2e2e',RED='#b3402b',KEM='#fff9ec',A={},Wk={coba:[226,5],mai:[200,1],chutu:[247,2],shipper:[236,0],girl:[241,5]};
const load=(n,u)=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{A[n]=i;r()};i.onerror=()=>j(u);i.src=u});
window.ready=(async()=>{await Promise.all([...['logo','icon','mb_cream','mai_hien',...Object.keys(Wk)].map(n=>load(n,`assets/${n}.png`)),load('do','assets/nen_do.jpg'),load('kem','assets/nen_kem.jpg'),document.fonts.load('800 60px BV','Đ'),document.fonts.load('700 60px BV','Đ'),document.fonts.load('500 60px BV','Đ')])})();
const CL={D:{t0:0,n:540,a:-1,b:9.05},N:{t0:8.75,n:240,a:8.7,b:13.1},P:{t0:12.4,n:156,a:12.3,b:14.8},L:{t0:14.0,n:156,a:13.9,b:17.2}};let frames={};
window.need=async t=>{for(const c in CL){const k=CL[c];if(t<k.a||t>k.b){frames[c]=null;continue}const j=clamp(Math.round((t-k.t0)*FPS),0,k.n-1),im=new Image();im.src=`clip${c}/${String(j).padStart(4,'0')}.jpg`;await im.decode();frames[c]=im}};
function text(s,x,y,size,o={}){X.save();X.font=`${o.w||800} ${size}px BV`;X.textAlign=o.al||'center';X.textBaseline='alphabetic';if(o.st){X.lineJoin='round';X.lineWidth=o.sw||10;X.strokeStyle=o.st;X.strokeText(s,x,y)}X.fillStyle=o.c||INK;X.fillText(s,x,y);X.restore()}
function pop(s,x,y,size,t,o={}){                                                   // từng chữ cái nảy lên
  X.save();X.font=`${o.w||800} ${size}px BV`;const tw=X.measureText(s).width;X.restore();let i=0;const words=s.split(' ');let acc='';
  words.forEach((w,k)=>{X.save();X.font=`${o.w||800} ${size}px BV`;const x0=x-tw/2+X.measureText(acc).width,ww=X.measureText(w).width;X.restore();acc+=w+' ';
    const u=t-k*(o.gap??.09);if(u<=0)return;const s1=lerp(.3,1,spring(u,2,7));X.save();X.translate(x0+ww/2,y-size*.33);X.scale(s1,s1);X.globalAlpha*=clamp(u/.1);text(w,0,size*.33,size,o);X.restore()})}
function walkers(t,list,stop){for(const [n,d,x1] of list){const im=A[n],[w,st]=Wk[n],n6=6,h=im.height,u=t-d*1.0,s=.76,spd=stop?400:300;let x=-160+u*spd,fr=Math.floor(u*8.5)%n6,y=1700,sq=1;if(u<0&&stop)continue;fr=(fr+6)%6;
  if(stop&&x>x1){const q=t-(d+(x1+160)/spd);x=x1;fr=st;const hop=Math.abs(Math.sin((t+d*.4)*Math.PI/.5))*40*clamp((t-1.9)/.3);y-=hop;sq=1+.012*Math.sin(t*4+d*5)}
  X.save();X.globalAlpha=.2;X.fillStyle='#3a2013';X.beginPath();X.ellipse(x,1702,72,13,0,0,7);X.fill();X.restore();
  X.save();X.translate(x,y);X.scale(s,s*sq);X.drawImage(im,fr*im.width/6,0,im.width/6,h,-im.width/12,-h,im.width/6,h);X.restore()}}

const mot=document.createElement('canvas');mot.width=mot.height=1;const M1=mot.getContext('2d',{willReadFrequently:true});
const troi=im=>{M1.drawImage(im,0,0,W,1,0,0,1,1);const d=M1.getImageData(0,0,1,1).data;return `rgb(${d[0]},${d[1]},${d[2]})`};
const canh=(im,z,oy,al=1)=>{if(!im)return;X.save();X.globalAlpha=al;const ox=(W-W*z)/2;X.fillStyle=troi(im);X.fillRect(0,0,W,oy+3);X.drawImage(im,ox,oy,W*z,H*z);if(oy+H*z<H)X.drawImage(im,0,H-40,W,40,0,oy+H*z-1,W,H-oy-H*z+1);X.restore()};
const Z=t=>lerp(1.1,1.16,io(seg(t,0,4.6)))-.04*io(seg(t,4.8,8.4)),OY=t=>150;
// thẻ chữ dựng lên như mảnh sách nổi
const CAP=[[-1,4.55,'Bản 1.15 đã lên App Store'],[4.85,8.4,'Phố Hiên Nhà vẽ lại từ đầu'],[9.25,12.2,'Phố lên đèn Giáng sinh'],[12.95,16.1,'Chơi dọc, chơi ngang đều được']];
function the(t){for(const [a,b,s] of CAP){if(t<a||t>b+.25)continue;const up=a<0?1:spring(t-a,2.1,6.5),dn=1-inn(seg(t,b,b+.22)),q=Math.max(0,up*dn);if(q<.01)continue;const bw=830,bh=150,base=418;
  X.save();X.translate(505,base);X.transform(1,0,(1-Math.min(1,q))*.25,q,0,0);X.shadowColor='rgba(60,30,15,.4)';X.shadowBlur=18;X.shadowOffsetY=9;X.drawImage(A.mb_cream,-bw/2,-bh,bw,bh);X.shadowColor='transparent';X.font='800 56px BV';text(s,0,-55,Math.min(56,56*690/X.measureText(s).width));X.restore()}}
function manh(im,x,base,w,q,al=1){if(q<=.003)return;const h=w*im.height/im.width;X.save();X.globalAlpha=al;X.translate(x,base);X.transform(1,0,(1-Math.min(1,q))*.2,q,0,0);X.shadowColor='rgba(60,30,15,.35)';X.shadowBlur=16;X.shadowOffsetY=8;X.drawImage(im,-w/2,-h,w,h);X.restore()}
function hoa(t,n=14){for(let i=0;i<n;i++){const u=((t*.07*(1+rnd(i)*.8)+rnd(i+5))%1);X.save();X.translate(rnd(i+20)*1200-60+Math.sin(t*1.1+i)*40,u*2000-40);X.rotate(t*.8+i);X.fillStyle=i%2?'#c9b2dc':'#f0b9a8';X.globalAlpha=.85;X.beginPath();X.ellipse(0,0,10,5.5,0,0,7);X.fill();X.restore()}}
function mai(y){const w=W*1.36,h=w*A.mai_hien.height/A.mai_hien.width;X.save();X.shadowColor='rgba(60,30,15,.35)';X.shadowBlur=16;X.shadowOffsetY=8;X.drawImage(A.mai_hien,-(w-W)/2,y,w,h);X.restore()}
// điện thoại: cảnh đêm thu vào màn hình, rồi xoay ngang
const PH=1010,PW=PH*440/956;
function phone(t){
  const u=io(seg(t,12.3,13.0)),out1=inn(seg(t,16.15,16.5)),r=spring(t-14.25,1.25,4.6),ang=t<14.25?0:-Math.PI/2*r;
  X.drawImage(A.kem,0,0,W,H);hoa(t,10);
  const cx=lerp(lerp(540,505,u),540,t<14.25?0:clamp(r)),cy=lerp(960,965,u)+out1*1500,w=lerp(W,PW,u),h=lerp(H,PH,u),rad=lerp(0,58,u),k=t>14.25?lerp(1,.965,clamp(r)):1;
  X.save();X.translate(cx,cy);X.rotate(ang);X.scale(k,k);
  if(u>0){X.save();X.globalAlpha=clamp(u*2);X.shadowColor='rgba(60,30,15,.45)';X.shadowBlur=40;X.shadowOffsetY=18;X.fillStyle='#2a1c1a';X.beginPath();X.roundRect(-w/2-17,-h/2-17,w+34,h+34,rad+17);X.fill();X.shadowColor='transparent';X.strokeStyle='#a56f3f';X.lineWidth=5;X.beginPath();X.roundRect(-w/2-14,-h/2-14,w+28,h+28,rad+14);X.stroke();X.restore()}
  X.beginPath();X.roundRect(-w/2,-h/2,w,h,rad);X.clip();
  if(frames.N&&t<13){const q=h/H;X.save();X.scale(q,q);X.translate(-W/2,-H/2);canh(frames.N,1.1,150);X.restore()}
  const a=seg(t,12.6,12.95);if(frames.P&&a>0){X.globalAlpha=a;X.drawImage(frames.P,-w/2,-h/2,w,h);X.globalAlpha=1}
  const l=seg(t,14.3,14.52);if(frames.L&&l>0){X.save();X.globalAlpha=l;X.rotate(Math.PI/2);X.drawImage(frames.L,-h/2,-w/2,h,w);X.restore()}
  X.restore()}
function ket(t){const u=t-16.35;X.drawImage(A.do,0,0,W,H);
  X.save();X.translate(505,640);X.rotate(t*.12);X.globalAlpha=.16*clamp(u*2);X.fillStyle='#fff3c4';for(let i=0;i<16;i++){X.rotate(Math.PI/8);X.beginPath();X.moveTo(0,0);X.lineTo(-130,-1700);X.lineTo(130,-1700);X.fill()}X.restore();hoa(t,16);
  mai(lerp(-330,-40,spring(u-.05,1.5,5)));
  const q=spring(u-.25,2,5.5),S=400,cx=505,base=850;                                 // icon dựng lên như thẻ sách nổi
  if(q>.01){X.save();X.translate(cx,base);X.transform(1,0,(1-Math.min(1,q))*.2+.012*Math.sin(t*2),q,0,0);X.shadowColor='rgba(60,20,10,.5)';X.shadowBlur=34;X.shadowOffsetY=16;X.fillStyle=KEM;X.beginPath();X.roundRect(-S/2-12,-S-12,S+24,S+24,100);X.fill();X.shadowColor='transparent';X.beginPath();X.roundRect(-S/2,-S,S,S,90);X.clip();X.drawImage(A.icon,-S/2,-S,S,S);const g=X.createLinearGradient(-S/2+((t-16.9)*900%2600)-300,-S,-S/2+((t-16.9)*900%2600),0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');X.fillStyle=g;X.fillRect(-S/2,-S,S,S);X.restore()}
  if(u>.3)for(let i=0;i<24;i++){const p=(u-.3)/1.1;if(p<1){const a=i/24*6.283+rnd(i),r=200+(1-Math.pow(1-p,3))*(200+rnd(i+3)*220);X.save();X.globalAlpha=1-p*p;X.translate(cx+Math.cos(a)*r,650+Math.sin(a)*r+p*p*120);X.rotate(a+p*5);X.fillStyle=['#e8b53a','#fff3c4','#79a89a','#fff9ec'][i%4];X.beginPath();X.ellipse(0,0,14,8,0,0,7);X.fill();X.restore()}}
  const st={c:KEM,st:INK,sw:20};pop('Có trên App Store',cx,985,94,u-.62,st);pop('từ hôm nay!',cx,1085,94,u-.95,st);
  const k=spring(u-1.55,1.8,6);if(k>.01){X.save();X.translate(cx,1215);X.scale(1,k);X.shadowColor='rgba(60,20,10,.4)';X.shadowBlur=16;X.shadowOffsetY=8;X.drawImage(A.mb_cream,-420,-64,840,128);X.shadowColor='transparent';text('Đã có game thì cập nhật, không trả thêm',0,13,33,{w:700});X.restore()}
  walkers(u-.7,[['girl',0,830],['chutu',.42,625],['coba',.84,420],['mai',1.26,215]],1)}
window.draw=t=>{T=t;X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);
  if(t<8.95)canh(frames.D,Z(t),OY(t));
  if(t>=8.75&&t<12.3)canh(frames.N,1.1,150,seg(t,8.75,8.95));
  if(t<1.0){const q=1-inn(seg(t,.62,.9));manh(A.logo,505,1010,640,q*(1+.01*Math.sin(t*6)))}
  if(t>=12.3&&t<16.8)phone(t);
  if(t>=16.35){if(t<16.75){X.save();X.beginPath();const e=lerp(H+60,-120,io(seg(t,16.35,16.75)));X.moveTo(0,e);for(let x=0;x<=W;x+=20)X.lineTo(x,e+Math.sin(x*.012+t*9)*26);X.lineTo(W,H);X.lineTo(0,H);X.clip();ket(t);X.restore()}else ket(t)}
  if(t<16.36)the(t)};
let T=0;window.grab=async t=>{await need(t);draw(t);return cv.toDataURL('image/jpeg',.94)};
