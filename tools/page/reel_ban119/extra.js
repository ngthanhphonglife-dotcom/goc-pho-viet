const E={};const fetchPic=async(n,u)=>{const i=new Image();i.src=u;await i.decode();E[n]=i};
function sign(str,x,y,bw,bh,size,o={}){X.save();X.translate(x,y);X.rotate(o.r||0);for(const s of [-1,1]){const q=s*(bw/2-60);for(const [w,cl] of [[7,'#5a3a26'],[3.4,'#c39a63']]){X.lineWidth=w;X.strokeStyle=cl;X.beginPath();X.moveTo(q,-y-40);X.lineTo(q,4);X.stroke()}}
  X.shadowColor='rgba(60,30,15,.45)';X.shadowBlur=20;X.shadowOffsetY=9;X.drawImage(A.mb,-bw/2,0,bw,bh);X.shadowColor='transparent';X.font=`700 ${size}px BV`;text(str,0,bh/2+size*.36,Math.min(size,size*(bw*.84)/X.measureText(str).width),{c:o.c||INK});X.restore()}
const tick=(x,y)=>{X.strokeStyle='#4f8f5b';X.lineWidth=13;X.lineCap='round';X.lineJoin='round';X.beginPath();X.moveTo(x-22,y);X.lineTo(x-6,y+18);X.lineTo(x+30,y-32);X.stroke()};
const trail=(P)=>{X.save();X.strokeStyle='#fffaf0';X.lineWidth=7;X.lineCap='round';X.setLineDash([16,24]);X.beginPath();X.moveTo(...P[0]);X.bezierCurveTo(...P[1],...P[2],...P[3]);X.stroke();X.restore()};
// bài ảnh 1080×1350: xe hai đã trang trí, lá thư góp ý đủ ba dấu tích
window.post=async()=>{cv.width=1080;cv.height=1350;X.imageSmoothingQuality='high';await fetchPic('ic','assets/icon.png');const f=await pic('room/C/336.jpg');X.drawImage(f,0,0,1080,1920,0,-310,1080,1920);
  sign('Bạn góp ý, phố sửa rồi!',540,44,860,130,60,{r:-.006});
  X.save();X.translate(540,1008);X.rotate(-.014);paper(850,300);LET.forEach((s,i)=>{const y=-72+i*88;X.lineWidth=6;X.strokeStyle=INK;X.fillStyle='#fffdf6';X.beginPath();X.roundRect(-362,y-28,56,56,10);X.fill();X.stroke();tick(-334,y);text(s,-276,y+17,48,{al:'left'})});X.restore();
  X.save();X.translate(212,846);X.rotate(-.05);X.fillStyle=RED;X.strokeStyle=INK;X.lineWidth=5;X.beginPath();X.roundRect(-120,-32,240,62,16);X.fill();X.stroke();text('Bạn góp ý',0,14,38,{c:'#fff8e8'});X.restore();
  trail([[70,520],[250,250],[600,560],[830,322]]);plane(880,280,1.35,-.62);
  X.save();X.shadowColor='rgba(40,18,6,.45)';X.shadowBlur=20;X.shadowOffsetY=8;X.fillStyle='#fff9ec';X.beginPath();X.roundRect(170,1196,740,126,26);X.fill();X.restore();X.lineWidth=5;X.strokeStyle='#a56f3f';X.beginPath();X.roundRect(170,1196,740,126,26);X.stroke();
  X.save();X.beginPath();X.roundRect(188,1212,94,94,22);X.clip();X.drawImage(E.ic,188,1212,94,94);X.restore();
  text('Bản cập nhật 1.19',308,1252,42,{al:'left'});text('Đã có trên App Store',308,1300,36,{al:'left',c:RED});return cv.toDataURL('image/png')};
// tin 1080×1920: lá thư để trống cho nhãn dán câu hỏi
window.story=async()=>{cv.width=1080;cv.height=1920;X.setTransform(1,0,0,1,0,0);X.imageSmoothingQuality='high';const f=await pic('room/D/470.jpg');X.drawImage(f,500,0,4,3,0,0,1080,262);X.drawImage(f,0,0,1080,1660,0,260,1080,1660);
  X.save();X.translate(540,760);X.rotate(.012);paper(840,520);text('Thư góp ý',0,-176,58,{c:'#b3402b'});X.lineWidth=4;X.strokeStyle='#d9b98a';X.beginPath();X.moveTo(-300,-138);X.quadraticCurveTo(0,-124,300,-140);X.stroke();X.restore();
  sign('Phố sửa gì tiếp đây?',540,284,820,134,62,{r:.006});trail([[1010,1240],[860,1120],[1060,1010],[930,1075]]);plane(905,1090,1.2,2.75);return cv.toDataURL('image/png')};
