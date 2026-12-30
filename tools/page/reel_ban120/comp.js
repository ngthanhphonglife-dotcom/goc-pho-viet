// Reel ra mắt 1.20 "Từ một chiếc xe": chiếc xe cà phê lăn một mạch qua bốn nơi, căn nhà cho thuê lật thành quán của mình; cuối cùng lùi máy thấy cả chuỗi. 33,6 giây, 100 bpm.
const cv=document.getElementById('c'),X=cv.getContext('2d'),W=1080,H=1920,TOTAL=33.6;X.imageSmoothingQuality='high';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a)),io=u=>u*u*(3-2*u),out=u=>1-Math.pow(1-u,3),ios=u=>u*u*u*(u*(6*u-15)+10);
const spring=(t,f=1.5,d=6)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);
const INK='#4a2a1c',RED='#b3402b',A={};
const load=(n,u)=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{A[n]=i;r()};i.onerror=()=>j(u);i.src=u});
const IDS=['truong','benxe','chodem','trungtam'],PEO=['ban_nam','xeom','ban_nam_poses','ban_nu_poses','girl','boy','girl_b','mai','hanh','office','office_b','doctor','dulich','mother','khang','ongbay','ongbay_poses','shipper','pet_dog','granny','bena','anhphong','coba','coba_poses'];
let WK=null,tileS,tileR,tileN;
window.ready=(async()=>{WK=await (await fetch('assets/walk.json')).json();
 await Promise.all([...IDS.map(i=>load(i,`assets/shop_${i}.png`)),...PEO.map(p=>load('w_'+p,`assets/w_${p}.png`)),...'s1a s1b s2a s2b s3a s3b s4a s4b mb_cream icon cart wheel1 wheel2 h6 h7 h8 h1 h3 h4 h9 h11 h12 h13 h14 h2 sc_tree_p1 sc_tree_p3 sc_tree_g1 sc_hills prop_lamp2 prop_bus_stop prop_scooter_red prop_scooter_blue prop_bicycle prop_parasol prop_stool_red prop_stool_blue prop_table_round prop_chalkboard prop_plant_a prop_plant_b prop_bench bus bus_w0 bus_w1 taxi taxi_w0 taxi_w1 fr_h3 fr_h4 fr_h11 fr_h12 fr_villa'.split(' ').map(n=>load(n,`assets/${n}.png`)),load('sw','assets/sidewalk.jpg'),load('rd','assets/road.jpg'),load('nr','assets/near.jpg'),document.fonts.load('700 60px BV','Đ'),document.fonts.load('500 60px BV','Đ')])})();
function text(s,x,y,size,o={}){X.save();X.font=`${o.w||700} ${size}px BV`;X.textAlign=o.al||'center';if(o.max){const m=X.measureText(s).width;if(m>o.max){size*=o.max/m;X.font=`${o.w||700} ${size}px BV`}}X.fillStyle=o.c||INK;X.fillText(s,x,y);X.restore()}
// ---------- phố: toạ độ thế giới, mặt đất nhà y=0
const GY=1235,SP=1260,T=[3,9,15,21],TR=2.3,HS=1.22,EZ=.41,ET=27,ED=1.7;
const SX=i=>(i+1)*SP;                                   // tim quán thứ i
const cam=t=>{let x=0;for(const a of T)x+=SP*ios(seg(t,a,a+TR));return x};
const Z=t=>lerp(1,EZ,ios(seg(t,ET,ET+ED)));
const flip=i=>T[i]+1.75;                                // lúc nhà cho thuê lật thành quán
const night=t=>io(seg(t,15.2,17))*(1-io(seg(t,21.1,22.9)));
const power=t=>{const a=seg(t,17.55,17.75),b=seg(t,19,19.3);return t<17.5?1:t<19?(1-a)*(Math.sin(t*70)>.2&&a<1&&a>0?1:.9):io(b)};
const HOUSE=(n,x,w,h)=>({n,x,w,h});
// nhà xen giữa các quán
const HS0=[['h8',-10,1.08],['h7',-640,1.08],['h1',630,1.1],['h3',SP*1.5,1.62],['h11',SP*2.5,1.15],['h13',SP*3.5,1],['h2',SP*4.5+10,1.14],['h12',SP*5+80,1.12]];
const img=(n,x,y,s,o={})=>{const i=A[n];X.save();X.translate(x,y);if(o.sx!=null)X.scale(o.sx,1);if(o.r)X.rotate(o.r);X.drawImage(i,-i.width*s/2,-i.height*s,i.width*s,i.height*s);X.restore()};
const shadow=(x,y,w,a=.2)=>{X.save();X.translate(x,y);X.scale(1,.16);const g=X.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,`rgba(40,26,20,${a})`);g.addColorStop(.6,`rgba(40,26,20,${a*.7})`);g.addColorStop(1,'rgba(40,26,20,0)');X.fillStyle=g;X.fillRect(-w,-w,2*w,2*w);X.restore()};
// nhân vật: bước theo quãng đường đi được
function man(n,x,y,h,o={}){const d=WK[n],s=h/d.body,dir=o.dir||1;shadow(x,y-2,h*.3);X.save();X.translate(x,y);X.scale(dir,1);
  if(o.pose!=null){const p=d.poses,bob=Math.sin((o.t||0)*3.1+x)*.006;X.scale(1,1+bob);X.drawImage(A['w_'+n+'_poses'],o.pose*p.w,0,p.w,p.h,-p.w*s/2,-p.h*s,p.w*s,p.h*s)}
  else{const f=o.go!=null?((Math.floor(o.go/(h*.17))%d.n)+d.n)%d.n:d.stand;if(o.go==null)X.scale(1,1+Math.sin((o.t||0)*2.6+x)*.006);X.drawImage(A['w_'+n],f*d.w,0,d.w,d.h,-d.w*s/2,-d.h*s,d.w*s,d.h*s)}X.restore()}
// đi từ a tới b trong khoảng [t0,t1] rồi đứng
function walkTo(n,a,b,t0,t1,y,h,t,o={}){if(t<t0-.01)return o.pre?man(n,a,y,h,{t,dir:o.face||Math.sign(b-a)}):0;const u=seg(t,t0,t1),e=u<.8?u/.8*.88:.88+.12*out((u-.8)/.2),x=lerp(a,b,e);man(n,x,y,h,u<1?{go:Math.abs(x-a),dir:Math.sign(b-a)}:{t,dir:o.face||Math.sign(b-a),pose:o.pose})}
function vehicle(n,x,y,s){const i=A[n],V={bus:[180,523,336],taxi:[114,494,312]}[n];shadow(x,y-28*s,i.width*s*.52,.3);X.save();X.translate(x-i.width*s/2,y-i.height*s);X.scale(s,s);X.drawImage(i,0,0);
  for(const k of [0,1]){const w=A[n+'_w'+k];X.save();X.translate(V[k],V[2]);X.rotate(x/(48*s));X.drawImage(w,-w.width/2,-w.height/2);X.restore()}X.restore()}
function cart(x,y,s,roll){shadow(x,y-2,250*s,.26);X.save();X.translate(x-225*s,y-428*s+Math.sin(roll*.035)*1.2);X.scale(s,s);X.drawImage(A.cart,0,0);
  X.save();X.translate(169,371);X.rotate(roll/(56*s));X.drawImage(A.wheel1,-56.5,-56.5);X.restore();
  X.save();X.beginPath();X.arc(378,402,21,0,7);X.clip();X.translate(378,402);X.rotate(roll/(22*s));X.beginPath();X.arc(0,0,21,0,7);X.clip();X.drawImage(A.wheel2,-23.5,-24.5);X.restore();X.restore()}
const tile=(n,x0,x1,y,h)=>{const i=A[n],w=i.width*h/i.height,k0=Math.floor(x0/w);for(let k=k0;k*w<x1;k++)X.drawImage(i,k*w,y,w+1,h)};
function house(i,t){const f=flip(i),u=seg(t,f,f+.56),x=SX(i),pop=u>=1?1+.035*Math.exp(-(t-f-.56)*5)*Math.sin((t-f-.56)*16):1;
  const up=i===3&&t>T[3]+3.9?1+.05*Math.exp(-(t-T[3]-3.9)*4)*Math.sin((t-T[3]-3.9)*15):1;
  if(u<.5)img('h6',x,4,1.1,{sx:Math.cos(u*Math.PI)});else{X.save();X.translate(x,4);X.scale(-Math.cos(u*Math.PI)*(u>=1?1/pop:1)/up,pop*up);X.drawImage(A[IDS[i]],-471*HS/2,-678*HS,471*HS,678*HS);X.restore()}}
const dust=(x,y,a)=>{if(a<=0||a>=1)return;for(let k=0;k<9;k++){const d=(k-4)/4;X.save();X.globalAlpha=.55*(1-a)*io(clamp(a*8));X.fillStyle='#efe3cf';X.beginPath();X.arc(x+d*(190+170*out(a)),y-18-Math.abs(Math.sin(k*2.3))*46*out(a),(14+k%3*7)*(1+a*.9),0,7);X.fill();X.restore()}};
function bulbs(x,w,y,t,on){X.strokeStyle='#4a3428';X.lineWidth=3;X.beginPath();for(let k=0;k<=24;k++){const u=k/24,xx=x+w*u,yy=y+44*Math.sin(u*Math.PI);k?X.lineTo(xx,yy):X.moveTo(xx,yy)}X.stroke();for(let k=1;k<12;k++){const u=k/12,xx=x+w*u,yy=y+44*Math.sin(u*Math.PI)+11;X.fillStyle=on>.5?'#ffe39a':'#8b7a66';X.beginPath();X.arc(xx,yy,9,0,7);X.fill();X.strokeStyle='#5a4030';X.lineWidth=2;X.stroke()}}
function street(t){const cx=cam(t),z=Z(t),n=night(t);
  // tâm máy cuối: giữa bốn quán khi các quán dồn lại
  const e=ios(seg(t,ET,ET+ED));
  const gy=lerp(GY,1255,e);
  // trời
  const g=X.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#a9d6ea');g.addColorStop(.75,'#e4f0e6');g.addColorStop(1,'#f6ecd2');X.fillStyle=g;X.fillRect(0,0,W,H);
  for(let k=0;k<7;k++){const xx=((k*417-cx*.12-t*7)%2900+2900)%2900-500,yy=170+k%3*150;X.save();X.globalAlpha=.75;X.fillStyle='#fffaf0';for(const [a,b,r] of [[0,0,46],[52,-20,58],[112,-4,48],[160,8,32]]){X.beginPath();X.arc(xx+a,yy+b,r,0,7);X.fill()}X.fillRect(xx,yy+8,160,38);X.restore()}
  // lớp nhà xa
  X.save();X.translate(W/2,gy);const z2=lerp(1,.5,e);X.scale(z2,z2);const fx=cx*.42;const FR=['fr_h3','fr_villa','fr_h12','fr_h4','fr_h11'];for(let k=-4;k<12;k++){const xx=k*430-fx+60;if(xx<-W*1.4||xx>W*1.4)continue;const nm=FR[((k%5)+5)%5],q=A[nm],s=620/q.height;X.globalAlpha=.8;img(nm,xx,-30,s)}X.restore();
  X.save();X.translate(W/2,gy);X.scale(z,z);X.translate(-lerp(cx,SP*2.5+0,0),0);
  const ex=lerp(cx,SX(3)-930,e);  // máy lùi về giữa chuỗi quán
  X.translate(cx-ex,0);
  const L=ex-W/z/2-40,R=ex+W/z/2+40;
  // mặt đất
  X.save();const sh=190;tile('sw',L,R,0,sh*1.35);X.fillStyle='#8d8478';X.fillRect(L,sh+4,R-L,18);X.fillStyle='#6c655c';X.fillRect(L,sh+22,R-L,8);
  tile('rd',L,R,sh+30,400);X.fillStyle='#a39a8c';X.fillRect(L,sh+430,R-L,22);{const i=A.nr,w=i.width*1.06;for(let y=0;y<4;y++)for(let k=Math.floor(L/w);k*w<R;k++)X.drawImage(i,0,y?44:0,i.width,i.height-(y?88:44),k*w,sh+452+(y?515+(y-1)*468:0),w+1,(i.height-(y?88:44))*1.06+1)}X.restore();
  X.fillStyle='rgba(60,40,26,.16)';X.fillRect(L,0,R-L,14);
  // nhà thường; lúc lùi máy thì nhường chỗ cho bốn quán
  for(const [nm,x,s] of HS0){if(x<L-420||x>R+420)continue;const a=x>SX(0)&&x<SX(3)?1-io(seg(t,ET-.05,ET+.55)):1;if(a<=0)continue;X.globalAlpha=a;img(nm,x,4,s);X.globalAlpha=1}
  for(let i=0;i<4;i++){if(t<ET&&Math.abs(SX(i)-cx)>1000)continue;const dx=(SX(3)-SX(i)-(3-i)*620)*e;X.save();X.translate(dx,0);house(i,t);X.restore()}
  props(t,L,R,e);X.restore();
  // đêm phủ lên cảnh
  if(n>0){X.save();X.globalCompositeOperation='multiply';X.globalAlpha=n;const q=X.createLinearGradient(0,0,0,H);q.addColorStop(0,'#3a4478');q.addColorStop(.6,'#7173a6');q.addColorStop(1,'#6a6a98');X.fillStyle=q;X.fillRect(0,0,W,H);X.restore();
    const p=power(t)*n,sx=W/2+SX(2)-cx;X.save();X.globalCompositeOperation='screen';const gl=(x,y,r,c,a)=>{const q=X.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');X.globalAlpha=a;X.fillStyle=q;X.fillRect(x-r,y-r,2*r,2*r)};
    gl(sx,GY-110,400,'#f0a848',p);gl(sx,GY-110,230,'#e8a040',.7*p);gl(sx,GY-345,280,'#d8953f',.8*p);for(let k=1;k<12;k++){const u=k/12;gl(sx-300+600*u,GY-252+44*Math.sin(u*Math.PI)+11,46,'#ffcf70',.9*p)}
    for(const l of [-430,430]){gl(sx+l-34,GY-330,150,'#ffd98a',.8*n);gl(sx+l+34,GY-330,150,'#ffd98a',.8*n)}
    gl(W/2+60,GY+110,230,'#c98a3a',.4*n);X.globalCompositeOperation='multiply';const dk=n*(1-power(t))*io(seg(t,17.4,17.6));if(dk>0){const q=X.createRadialGradient(sx,GY-250,120,sx,GY-250,560);q.addColorStop(0,'#5a5a80');q.addColorStop(1,'#ffffff');X.globalAlpha=dk;X.fillStyle=q;X.fillRect(0,GY-820,W,1000)}X.restore();
    for(let k=0;k<16;k++){X.globalAlpha=n*(.5+.4*Math.sin(t*2+k*1.7));X.fillStyle='#fff4d2';X.beginPath();X.arc((k*173+60)%W,60+(k*97)%330,2.4+k%3,0,7);X.fill()}X.globalAlpha=1}}
function props(t,L,R,e){const hide=1-io(seg(t,ET-.05,ET+.5)),vis=x=>x>L-300&&x<R+300,P=(n,x,y,s)=>vis(x)&&img(n,x,y,s);
  X.globalAlpha=hide;
  P('sc_tree_p1',-330,60,.8);P('prop_chalkboard',300,100,.5);P('prop_plant_b',-215,70,.34);
  for(let i=0;i<4;i++){const x=SX(i);P('prop_lamp2',x-430,56,.98);P('prop_lamp2',x+430,56,.98)}
  P('sc_tree_g1',SX(0)-560,74,.86);P('prop_bicycle',SX(0)+290,92,.62);P('prop_plant_a',SX(0)-250,64,.32);
  P('prop_bus_stop',SX(1)-318,92,.72);P('prop_bench',SX(1)-560,98,.46);P('prop_scooter_blue',SX(1)+560,104,.66);
  P('prop_plant_b',SX(2)-270,70,.36);P('sc_tree_p3',SX(2)-585,74,.78);P('sc_tree_p1',SX(3)-575,74,.74);P('prop_plant_b',SX(3)+262,66,.36);P('prop_plant_a',SX(3)-262,66,.34);
  X.globalAlpha=1;
  for(let i=0;i<4;i++)if(vis(SX(i)))dust(SX(i),6,seg(t,flip(i)+.42,flip(i)+1.25));
  if(vis(SX(2))&&t>flip(2)+.5&&hide>0){X.globalAlpha=hide*io(seg(t,flip(2)+.5,flip(2)+.8));bulbs(SX(2)-300,600,-252,t,power(t));X.globalAlpha=1}
  // khách
  const y1=104,y2=150;X.globalAlpha=hide;
  if(t<6.2){man('mai',215,y1,212,{t,dir:-1});man('ongbay',-205,y2,206,{t})}
  const a=T[0],x0=SX(0);if(t>a&&t<11.5){walkTo('girl',x0+700,x0+300,a+1.6,a+3,y2,188,t);walkTo('boy',x0-720,x0-385,a+1.9,a+3.4,y1,186,t);walkTo('girl_b',x0+760,x0+190,a+4.1,a+5.8,y1,186,t)}
  const b=T[1],x1=SX(1);if(t>b&&t<17.5){walkTo('dulich',x1-760,x1-385,b+1.9,b+3.5,y1,206,t);walkTo('mother',x1+720,x1+330,b+2,b+3.4,y2,206,t);walkTo('anhphong',x1+760,x1+190,b+4,b+5.7,y1,206,t)}
  const c=T[2],x2=SX(2);if(t>c&&t<23.5){walkTo('mai',x2+720,x2+310,c+1.7,c+3.1,y2,212,t);walkTo('hanh',x2-760,x2-385,c+1.8,c+3.4,y1,208,t);walkTo('khang',x2+760,x2+200,c+4.1,c+5.8,y1,212,t)}
  const d=T[3],x3=SX(3);if(t>d&&t<ET+.6){walkTo('office',x3-760,x3-385,d+1.7,d+3.3,y1,210,t);walkTo('doctor',x3+720,x3+330,d+1.8,d+3.2,y2,210,t);walkTo('office_b',x3+740,x3+205,d+4,d+5.6,y1,210,t);walkTo('hanh',x3+800,x3+425,d+4.3,d+5.8,y1,208,t)}
  X.globalAlpha=1;
  // xe chạy trên đường: xe buýt ở bến, taxi ở trung tâm
  const veh=(n,i,t0,t1,s)=>{const u=(t-t0)/(t1-t0);if(u>0&&u<1)vehicle(n,SX(i)+lerp(-1300,1500,u),560,s)};
  // chủ quán đẩy xe
  const cx=cam(t),roll=cx,h=228,px=cx-190,cy=196,mv=[...T].some(a=>t>a+.02&&t<a+TR-.05),ex=e>0;
  const sx=lerp(cx,SX(3)-930+70,e),sy=lerp(cy,940,e),k=lerp(.62,1.2,e);
  if(!ex){man('ban_nam',cx-205,cy-2,h,mv?{go:cx}:{t,pose:t<3?3:(t>T[0]+TR&&t<ET?0:null)});cart(cx+42,cy,.62,roll)}
  else{const go=(sx-cx);cart(sx+42*k/.62,sy,k,go);man('ban_nam',sx-205*k/.62*.98,sy-4,h*k/.62,t<ET+ED-.1?{go:go}:{t,pose:1})}
  veh('bus',1,T[1]+1.1,T[1]+4.4,1.02);veh('taxi',3,T[3]+1.3,T[3]+4.1,.86);
  if(e>0){const q=SX(3)-930,al=io(seg(t,ET+ED-.55,ET+ED-.1));const C=[['bena',-1090,1,0],['girl',-880,1,0],['coba',-640,1,1],['office',660,-1,0],['mai',890,-1,0],['ongbay',1110,-1,1]];
    C.forEach(([n,x,dir,ps],i)=>{const s=Math.sign(x),t0=ET+.5+i%3*.12;const poses=WK[n].poses&&WK[n].poses.order.indexOf('wave');const y=860+[60,0,90,90,0,60][i];const u=seg(t,t0,t0+1.5),xx=lerp(q+x+s*900,q+x,u<.75?u/.75*.86:.86+.14*out((u-.75)/.25));if(u<=0)return;man(n,xx,y,n==='bena'?390:440,u<1?{go:Math.abs(xx-q-x),dir:-s}:A['w_'+n+'_poses']&&poses>=0?{t,pose:poses,dir:1}:{t,dir:-s})})}
}
// ---------- bảng gỗ và phiếu
function board(cy,w,h,t0,t1,t,draw){const a=t-t0;if(a<=0||t>t1+.45)return;const y=cy-(1-spring(a,1.35,6.5))*520-(t>t1?Math.pow(seg(t,t1,t1+.45),2.2)*560:0),r=Math.sin(a*7)*.02*Math.exp(-a*3);
  X.save();X.translate(540,y);X.rotate(r);for(const s of [-1,1])for(const [lw,c] of [[7,'#5a3a26'],[3.4,'#c39a63']]){X.lineWidth=lw;X.strokeStyle=c;X.beginPath();X.moveTo(s*w*.36,-h/2+10);X.lineTo(s*w*.36,-h/2-900);X.stroke()}
  X.shadowColor='rgba(40,24,16,.4)';X.shadowBlur=22;X.shadowOffsetY=10;X.drawImage(A.mb_cream,-w/2,-h/2,w,h);X.shadowColor='transparent';draw();X.restore()}
const two=(a,b)=>()=>{text(a,0,-22,46,{w:700,c:RED,max:660});text(b,0,48,60,{max:680})};
const TK=[['s1a','s1b',.86,.379],['s2a','s2b',.82,.664],['s3a','s3b',.42,.53],['s4a','s4b',.88,.77]];
function ticket(i,t){const a=t-T[i]-2.4,end=T[i]+5.85;if(a<=0||t>end+.4)return;const [n0,n1,bx,by]=TK[i],tap=T[i]+3.9,w=800,k=w/852,i0=A[n0],i1=A[n1];
  const s=lerp(.15,1,spring(a,.95,8.5)),q=io(seg(t,end,end+.4)),top=412,h0=i0.height*k,h1=i1.height*k,m=io(seg(t,tap+.12,tap+.36)),h=lerp(h0,h1,m);
  X.save();X.globalAlpha=clamp(a*7)*(1-q);X.translate(540,lerp(GY-300,top+h/2,clamp(s))-q*60);X.scale(s,s);X.translate(-w/2,-h/2);
  X.shadowColor='rgba(40,24,16,.42)';X.shadowBlur=26;X.shadowOffsetY=12;X.fillStyle='#fffaf0';X.beginPath();X.roundRect(-10,-10,w+20,h+20,34);X.fill();X.shadowColor='transparent';X.lineWidth=5;X.strokeStyle='#a9743f';X.stroke();
  X.save();X.beginPath();X.roundRect(4,4,w-8,h-8,26);X.clip();X.drawImage(i0,0,0,w,h0);if(m>0){X.globalAlpha*=m;X.fillStyle='#fffaf0';X.fillRect(0,0,w,h+2);X.drawImage(i1,0,0,w,h1)}X.restore();
  const p=t-tap,px=bx*w,py=by*h0,r0=1-out(seg(p,-.5,0));if(p>-.5&&p<.5){X.save();X.globalAlpha=(1-q)*(p<0?io(seg(p,-.5,-.25)):1-out(seg(p,0,.5)));X.lineWidth=9;X.strokeStyle='#fff';X.fillStyle='rgba(255,255,255,.45)';X.shadowColor='rgba(60,30,20,.5)';X.shadowBlur=10;X.beginPath();X.arc(px,py,p<0?34+r0*46:34+out(p/.5)*70,0,7);X.fill();X.stroke();X.restore()}
  X.restore();
  if(i===1)hearts(540+(bx-.5)*w,top+by*h0-40,t-tap)}
const heart=(x,y,s,c)=>{X.save();X.translate(x,y);X.scale(s,s);X.beginPath();X.moveTo(0,10);X.bezierCurveTo(-24,-8,-12,-26,0,-12);X.bezierCurveTo(12,-26,24,-8,0,10);X.fillStyle=c;X.fill();X.lineWidth=2.4;X.strokeStyle='#8a2c1c';X.stroke();X.restore()};
function hearts(x,y,a){if(a<=0||a>1.7)return;for(let k=0;k<7;k++){const b=a-k*.09;if(b<=0||b>1.25)continue;const u=b/1.25;X.save();X.globalAlpha=1-io(seg(u,.55,1));heart(x+Math.sin(k*2.1+b*3)*34+(k-3)*26*u,y-240*out(u),(1.1+k%3*.35)*out(clamp(b*6)),k%2?'#e8604a':'#f28b6c');X.restore()}}
window.draw=t=>{X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;street(t);
  board(300,800,150,-3,2.95,t,()=>text('Bắt đầu từ một chiếc xe',0,22,60,{max:690}));
  const B=[['Quán cổng trường','Chọn người trông quán'],['Quán bến xe','Bán món khách thích'],['Quán chợ đêm','Gặp chuyện, mình quyết'],['Quán trung tâm','Nâng quán lớn dần']];
  B.forEach((b,i)=>board(302,812,166,T[i]+1.35,T[i]+5.85,t,two(...b)));
  for(let i=0;i<4;i++)ticket(i,t);
  // bảng cuối: thả lần lượt, cái dưới vẽ trước để dây nằm sau
  board(760,700,92,30.6,99,t,()=>text('Trò chơi trả phí, mua một lần',0,15,40,{max:630,w:500}));
  board(636,760,116,30,99,t,()=>text('Đã có trên App Store',0,18,52,{max:690}));
  board(500,760,116,29.4,99,t,()=>text('Bản cập nhật 1.20',0,18,52,{max:690,c:RED}));
  board(316,812,170,27.6,99,t,()=>text('Bốn quán, một chủ!',0,25,72,{max:690}));
};
window.grab=t=>{window.draw(t);return cv.toDataURL('image/jpeg',.95)};
