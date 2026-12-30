// Bài ảnh 1080x1350 "Bốn quán, bốn kiểu khách" và tin 1080x1920 "Bạn mở quán nào trước?" (chừa chỗ dán nhãn Bình chọn)
const png=(w,h,fn)=>{cv.width=w;cv.height=h;X.imageSmoothingQuality='high';fn();const u=cv.toDataURL('image/png');cv.width=1080;cv.height=1920;return u};
const wood=(cx,cy,w,h,draw)=>{X.save();X.translate(cx,cy);for(const s of [-1,1])for(const [lw,c] of [[7,'#5a3a26'],[3.4,'#c39a63']]){X.lineWidth=lw;X.strokeStyle=c;X.beginPath();X.moveTo(s*w*.36,-h/2+10);X.lineTo(s*w*.36,-h/2-900);X.stroke()}X.shadowColor='rgba(40,24,16,.35)';X.shadowBlur=18;X.shadowOffsetY=8;X.drawImage(A.mb_cream,-w/2,-h/2,w,h);X.shadowColor='transparent';draw();X.restore()};
const sky=(y,h,a,b,c)=>{const g=X.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(.7,b);g.addColorStop(1,c);X.fillStyle=g;X.fillRect(0,y,W,h)};
const cloud=(xx,yy,k)=>{X.save();X.translate(xx,yy);X.scale(k,k);X.globalAlpha=.8;X.fillStyle='#fffaf0';for(const [a,b,r] of [[0,0,46],[52,-20,58],[112,-4,48],[160,8,32]]){X.beginPath();X.arc(a,b,r,0,7);X.fill()}X.fillRect(0,8,160,38);X.restore()};
const NAME=['Cổng trường','Bến xe','Chợ đêm','Trung tâm'],WHO=['Học sinh, thầy cô','Tài xế, khách đi xa','Cuối tuần rất đông','Dân văn phòng'],TIP=['Cuối tuần vắng','Ngày nào cũng đều','Trời mưa thì vắng','Cuối tuần vắng hơn chút'];
function shop(i,x,y,h){const s=h/678;img(IDS[i],x,y+3,s);const cy=y+3-h+h*.555;X.fillStyle='#fdf0d2';X.beginPath();X.roundRect(x-94*s,cy-20*s,188*s,45*s,3);X.fill();text(NAME[i],x-3*s,cy+9*s,29*s,{max:180*s})}
function ground(y,sw,rd){X.save();X.beginPath();X.rect(0,y,W,sw);X.clip();tile('sw',0,W,y,230);X.restore();X.fillStyle='#8d8478';X.fillRect(0,y+sw,W,9);X.fillStyle='#6c655c';X.fillRect(0,y+sw+9,W,5);X.save();X.beginPath();X.rect(0,y+sw+14,W,rd);X.clip();const i=A.rd;X.drawImage(i,0,40,1080,160,0,y+sw+14,W,rd);X.restore();X.fillStyle='rgba(60,40,26,.16)';X.fillRect(0,y,W,8)}
const back=(y,h,o)=>{for(const [n,x] of [['fr_h3',30],['fr_villa',545],['fr_h12',1050]]){const s=h/A[n].height;X.globalAlpha=o;img(n,x,y-4,s);X.globalAlpha=1}};
const label=(x,y,i,w=440)=>{X.save();X.shadowColor='rgba(20,12,8,.4)';X.shadowBlur=12;X.shadowOffsetY=5;X.fillStyle='#fffaf0';X.beginPath();X.roundRect(x-w/2,y,w,104,18);X.fill();X.shadowColor='transparent';X.lineWidth=4;X.strokeStyle='#a9743f';X.stroke();X.restore();text(WHO[i],x,y+45,34,{max:w-40,c:RED});text(TIP[i],x,y+84,29,{w:500,max:w-40})};
window.post=()=>png(1080,1350,()=>{sky(0,740,'#a9d6ea','#dcecea','#f6ecd2');cloud(20,235,.7);cloud(905,225,.7);
  back(566,310,.7);ground(566,70,130);shop(0,290,566,376);shop(1,790,566,376);
  man('girl',84,630,154,{t:0});man('boy',492,634,152,{t:0,dir:-1});man('dulich',592,632,170,{t:0});man('xeom',1000,634,172,{t:0,dir:-1});label(290,658,0);label(790,658,1);
  X.save();X.beginPath();X.rect(0,776,W,574);X.clip();sky(776,360,'#a9d6ea','#dcecea','#f6ecd2');back(1132,290,.7);ground(1132,70,150);shop(2,290,1132,338);shop(3,790,1132,338);
  man('mai',88,1196,166,{t:0});man('khang',494,1200,168,{t:0,dir:-1});man('office',592,1198,166,{t:0});man('doctor',998,1200,166,{t:0,dir:-1});label(290,1226,2);label(790,1226,3);X.restore();
  X.fillStyle='#8d6b4a';X.fillRect(0,770,W,8);
  wood(540,92,900,124,()=>text('Bốn quán, bốn kiểu khách',0,22,62,{max:770}))});
window.tin=()=>png(1080,1920,()=>{sky(0,1300,'#a9d6ea','#e4f0e6','#f6ecd2');cloud(60,130,1);cloud(820,460,.8);
  const y=1060;X.save();back(y,330,.75);tile('sw',0,W,y,250);X.fillStyle='#8d8478';X.fillRect(0,y+170,W,14);X.fillStyle='#6c655c';X.fillRect(0,y+184,W,8);tile('rd',0,W,y+192,360);X.fillStyle='#a39a8c';X.fillRect(0,y+552,W,18);X.drawImage(A.nr,0,40,1080,440,0,y+570,W,440);X.restore();img('prop_bench',250,1850,.62);img('prop_plant_b',905,1850,.62);{const d=WK.pet_dog;X.drawImage(A.w_pet_dog,0,0,d.w,d.h,470,1700,218,161)}
  [0,1,2,3].forEach(i=>shop(i,138+i*268,y,372));
  man('ban_nam',330,y+176,214,{t:0,pose:0});cart(575,y+176,.62,0);man('girl',880,y+160,178,{t:0,dir:-1});
  wood(540,340,860,220,()=>{text('Có vốn rồi,',0,-22,50,{c:RED});text('bạn mở quán nào trước?',0,52,62,{max:720})});
});
