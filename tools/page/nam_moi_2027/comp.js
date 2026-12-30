// Tin động "Lịch tờ cuối cùng" (năm mới 2027): tờ 31/12 trên cuốn lịch của game bị gió lật bay đi, lộ tờ 1/1; pháo hoa sáng êm trên mái phố, cư dân vẫy tay.
const cv=document.getElementById('c'),X=cv.getContext('2d',{willReadFrequently:true}),W=1080,H=1920,TOTAL=10,N=600;X.imageSmoothingQuality='high';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a)),io=u=>u*u*(3-2*u),out=u=>1-Math.pow(1-u,3);
const spring=(t,f=1.6,d=5)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);
const INK='#4a2a1c',RED='#b3402b',A={},SH=300,TEAR=3;
const load=(n,u)=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{A[n]=i;r()};i.onerror=()=>j(u);i.src=u});
const pad=i=>String(i).padStart(3,'0');let im=null,imk=-1,mask=null;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const [fwC,F]=mk(W,H);
function text(s,x,y,size,o={}){X.save();X.font=`${o.w||700} ${size}px BV`;X.textAlign=o.al||'center';X.fillStyle=o.c||INK;X.fillText(s,x,y);X.restore()}
// mặt nạ trời: loang từ mép trên theo màu trời đêm, để pháo hoa nằm sau mái nhà
function skyMask(i){const [c,g]=mk(W,H);g.drawImage(i,0,0,W,H);const d=g.getImageData(0,0,W,H),p=d.data,seen=new Uint8Array(W*H),q=[];
  const ok=k=>{const r=p[k*4],gg=p[k*4+1],b=p[k*4+2];return (b>r+28&&b>gg+14&&r<86&&gg<96)||(r+gg+b>560&&Math.abs(r-b)<60)||(r>58&&r<100&&gg<96&&b>r+10&&b>85)};
  for(let x=0;x<W;x++){q.push(x);seen[x]=1}let h=0;while(h<q.length){const k=q[h++],x=k%W,y=(k-x)/W;for(const n of [x?k-1:-1,x<W-1?k+1:-1,y?k-W:-1,y<900?k+W:-1])if(n>=0&&!seen[n]&&ok(n)){seen[n]=1;q.push(n)}}
  const [m,mg]=mk(W,H),o=mg.createImageData(W,H);for(let k=0;k<W*H;k++)if(seen[k]){o.data[k*4+3]=255}mg.putImageData(o,0,0);
  const [m2,g2]=mk(W,H);g2.fillStyle='#000';g2.fillRect(0,0,W,SH+1);g2.filter='blur(1px)';g2.drawImage(m,0,SH);return m2}
window.ready=(async()=>{await Promise.all([load('mb','assets/mb_cream.png'),load('cal','assets/pan_calendar.png'),load('ic','assets/icon.png'),load('f0','room/N/000.jpg'),document.fonts.load('700 60px BV','Đ'),document.fonts.load('500 60px BV','Đ')]);mask=skyMask(A.f0)})();
window.need=async t=>{const k=clamp(Math.round(t*60),0,N-1);if(k!==imk){const i=new Image();i.src=`room/N/${pad(k)}.jpg`;await i.decode();im=i;imk=k}};
// ---------- pháo hoa: [lúc nở, x, y, cỡ, màu, màu 2]
const BU=[[3.8,200,330,1,'#ffb43a','#ff7a4d'],[4.4,880,250,1.05,'#ff6f83','#ffc46b'],[5,560,150,.85,'#4fd0b4','#ffe08a'],[5.6,170,470,.85,'#ffa23a','#ffe08a'],[6.2,915,470,.9,'#b08cf5','#ff9ec4'],[6.8,330,170,1.05,'#ffb43a','#ff8a5c'],[7.4,790,170,1.05,'#ff7a5c','#ffcf6b'],[8,140,330,.9,'#5cb8f2','#a9e4ff'],[8.5,930,350,.95,'#ffb43a','#ff6f83'],[9,560,140,.9,'#4fd0b4','#ffe08a']];
const rnd=s=>{let a=s*7919+13;return()=>{a=(a+0x6d2b79f5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
function burst(b,n,t){const [t0,x,y,s,c1,c2]=b,R=rnd(n+1);
  const up=t-(t0-.75);if(up>0&&t<t0){const u=up/.75,yy=lerp(980,y,out(u));F.strokeStyle='#ffe6b0';F.lineWidth=4;F.lineCap='round';F.globalAlpha=.8*(1-u*.5);F.beginPath();F.moveTo(x,yy);F.lineTo(x,yy+46*(1-u*.6));F.stroke();F.globalAlpha=1}
  const a=t-t0;if(a<0||a>1.9)return;const g=io(seg(a,0,.16)),fade=1-io(seg(a,.75,1.9));
  const gl=F.createRadialGradient(x,y,0,x,y,330*s);gl.addColorStop(0,c1+'55');gl.addColorStop(1,c1+'00');F.globalAlpha=.7*g*(1-io(seg(a,.2,1.5)));F.fillStyle=gl;F.fillRect(x-330*s,y-330*s,660*s,660*s);
  for(let r=0;r<3;r++){const cnt=[26,18,11][r],rad=[205,140,78][r]*s;for(let i=0;i<cnt;i++){const th=i/cnt*Math.PI*2+r*.2+R()*.09,k=rad*(.9+R()*.18),P=q=>{const e=1-Math.exp(-2.7*q);return[x+Math.cos(th)*k*e,y+Math.sin(th)*k*e+30*q*q*.55]};
    const p1=P(a),p0=P(Math.max(0,a-.34-.12*a));F.globalAlpha=g*fade*(.92-.12*r);F.strokeStyle=r===1?c2:c1;F.lineWidth=(5.2-r*.9)*s;F.lineCap='round';F.beginPath();F.moveTo(...p0);F.lineTo(...p1);F.stroke();F.strokeStyle='#fff6d8';F.lineWidth=2*s;F.stroke()}}F.globalAlpha=1}
const glow=t=>{let v=0,x=0;for(const b of BU){const a=t-b[0];if(a>0&&a<1.8)v+=io(seg(a,0,.25))*(1-io(seg(a,.35,1.8)))}return Math.min(1,v)};
// ---------- tờ lịch
const PG={old:['Tháng 12','31','Thứ Năm','2026'],neu:['Tháng 1','1','Thứ Sáu','2027']};
const CW=430,CH=CW*502/330,k=CW/330;
function head(t){const u=io(seg(t,TEAR+.25,TEAR+.5));X.save();X.globalAlpha=1-u;text('Tháng 12',0,k*92,54,{c:'#fff6e2'});X.globalAlpha=u;text('Tháng 1',0,k*92,54,{c:'#fff6e2'});X.restore()}
function page(p){text(p[1],0,k*278,p[1].length>1?232:250,{c:RED});text(p[2],0,k*352,50);text(p[3],0,k*425,60,{c:RED})}
// phần tờ giấy (dưới dải đỏ) để xé: vẽ sẵn vào canvas riêng
let sheet=null;function mkSheet(){const [c,g]=mk(CW,CH);g.drawImage(A.cal,0,0,CW,CH);const [d,h]=mk(CW,CH);h.beginPath();h.roundRect(20*k,118*k,290*k,357*k,8);h.clip();h.drawImage(c,0,0);const keep=X;
  h.textAlign='center';const T=(s,y,z,cl)=>{h.font=`700 ${z}px BV`;h.fillStyle=cl;h.fillText(s,CW/2,y)};const p=PG.old;T(p[1],k*278,232,RED);T(p[2],k*352,50,INK);T(p[3],k*425,60,RED);sheet=d}
function calendar(y,t){const sw=Math.sin(t*1.9)*.008+.03*Math.exp(-(t-TEAR>0?t-TEAR:9)*2.4)*Math.sin((t-TEAR)*9);
  X.save();X.translate(540,y-60);X.rotate(sw);X.translate(0,60);
  for(const s of [-1,1])for(const [w,cl] of [[7,'#5a3a26'],[3.4,'#c39a63']]){X.lineWidth=w;X.strokeStyle=cl;X.beginPath();X.moveTo(s*100*k,-52);X.lineTo(s*102*k,18);X.stroke()}
  X.shadowColor='rgba(16,10,30,.5)';X.shadowBlur=26;X.shadowOffsetY=12;X.drawImage(A.cal,-CW/2,0,CW,CH);X.shadowColor='transparent';
  head(t);page(PG.neu);X.restore()}
function oldSheet(y,t){X.save();X.translate(540,y-60);X.rotate(Math.sin(t*1.9)*.008);X.translate(0,60);const pop=t-TEAR;if(pop<1.7){ // tờ cũ
    const c=clamp(pop/.42),u=clamp((pop-.34)/1.36),e=u*u*(1.6-.6*u),L=io(c)*(1-io(seg(u,0,.4)));
    // nhấc dần từ mép dưới rồi rời khỏi lịch, vừa bay vừa duỗi ra: một công thức liền mạch nên không giật
    X.translate(lerp(0,760,e),CH*.5+lerp(0,-600,e)+Math.sin(u*7)*60*io(seg(u,0,.3)));X.rotate(lerp(0,1.5,e)+Math.sin(u*9)*.22*io(seg(u,0,.3)));X.scale(lerp(1,.62,u)*(.45+.55*Math.abs(Math.cos(u*5.6))),lerp(1,.62,u));X.globalAlpha=1-io(seg(u,.88,1));
    const n=44,h0=CH/n,[sc,sg]=[tmpC,tmpG];sg.setTransform(1,0,0,1,0,0);sg.clearRect(0,0,sc.width,sc.height);
    for(let i=0;i<n;i++){const v=i/n,lift=L*Math.pow(v,2)*.34,yy=i*h0*(1-lift*.55),sx=1+lift*.22;sg.save();sg.translate(sc.width/2,20+yy);sg.scale(sx,1-lift*.4);sg.drawImage(sheet,0,i*h0,CW,h0+1,-CW/2,0,CW,h0+1.6);if(lift>.002&&i>10&&i<n-3){sg.fillStyle=`rgba(60,30,14,${.2*lift})`;sg.fillRect(-145*k,0,290*k,h0+1)}sg.restore()}
    if(pop>0){X.shadowColor=`rgba(16,10,30,${.42*clamp(pop*4)})`;X.shadowBlur=24;X.shadowOffsetY=14}X.drawImage(sc,-sc.width/2,-CH/2-20)}
  X.restore()}
const [tmpC,tmpG]=mk(Math.ceil(CW*1.2),Math.ceil(CH)+60);
function board(str,y0,bw,bh,size,t,c,e,o={}){if(t<c||t>e+.05)return;const drop=(c<0?1:spring(t-c,1.5,5.5))*(1-Math.pow(seg(t,e-.3,e),3));if(drop<=.001)return;const y=lerp(-bh-60,y0,clamp(drop,0,1.14)),a=Math.sin(t*2+(o.p||0))*.005+(c<0?0:.03*Math.exp(-(t-c)*3)*Math.sin((t-c)*10));
  X.save();X.translate(540,y);X.rotate(a);for(const s of [-1,1]){const x=s*(bw/2-60);for(const [w,cl] of [[7,'#5a3a26'],[3.4,'#c39a63']]){X.lineWidth=w;X.strokeStyle=cl;X.beginPath();X.moveTo(x,-y-40);X.lineTo(x,6);X.stroke()}}
  X.shadowColor='rgba(20,10,30,.45)';X.shadowBlur=18;X.shadowOffsetY=8;X.drawImage(A.mb,-bw/2,0,bw,bh);X.shadowColor='transparent';X.font=`700 ${size}px BV`;text(str,0,bh/2+size*.36,Math.min(size,size*bw*.84/X.measureText(str).width));X.restore()}
function base(t,sh=SH){const f=im;X.fillStyle='#000';X.fillRect(0,0,W,H);X.drawImage(f,500,2,4,2,0,0,W,sh+2);X.drawImage(f,0,sh,W,H);
  for(let i=0;i<26;i++){const R=rnd(i+90),x=R()*W,y=R()*(sh-6),r=1.6+R()*1.6;X.globalAlpha=.55+.4*Math.sin(t*1.7+i*2);X.fillStyle='#e9eefc';X.beginPath();X.arc(x,y,r,0,7);X.fill()}X.globalAlpha=1;
  F.setTransform(1,0,0,1,0,0);F.globalCompositeOperation='source-over';F.clearRect(0,0,W,H);BU.forEach((b,n)=>burst(b,n,t));F.globalCompositeOperation='destination-in';F.drawImage(mask,0,0);
  X.save();X.globalCompositeOperation='lighter';X.drawImage(fwC,0,0);const g=glow(t);if(g>0){const q=X.createLinearGradient(0,450,0,1750);q.addColorStop(0,'rgba(255,190,110,0)');q.addColorStop(.35,'rgba(255,190,110,.1)');q.addColorStop(1,'rgba(255,190,110,0)');X.globalAlpha=g;X.fillStyle=q;X.fillRect(0,450,W,1300)}X.restore()}
window.draw=t=>{X.setTransform(1,0,0,1,0,0);base(t);if(!sheet)mkSheet();
  calendar(452,t);if(t<TEAR+.34)oldSheet(452,t);board('Tờ lịch cuối của năm',262,760,122,54,t,-1,TEAR+.15);board('Chúc mừng năm mới!',262,820,132,64,t,TEAR+.75,99,{p:1});if(t>=TEAR+.34)oldSheet(452,t)};
window.grab=async t=>{await need(t);draw(t);return cv.toDataURL('image/jpeg',.94)};
