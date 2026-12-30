const E={};const fetchPic=async(n,u)=>{const i=new Image();i.src=u;await i.decode();E[n]=i};
function sign(str,x,y,bw,bh,size,o={}){X.save();X.translate(x,y);X.rotate(o.r||0);if(o.hang)for(const s of [-1,1]){const q=s*(bw/2-60);for(const [w,cl] of [[7,'#5a3a26'],[3.4,'#c39a63']]){X.lineWidth=w;X.strokeStyle=cl;X.beginPath();X.moveTo(q,-y-40);X.lineTo(q,4);X.stroke()}}
  X.shadowColor='rgba(60,30,15,.45)';X.shadowBlur=20;X.shadowOffsetY=9;X.drawImage(A.mb,-bw/2,0,bw,bh);X.shadowColor='transparent';X.font=`700 ${size}px BV`;text(str,0,bh/2+size*.36,Math.min(size,size*(bw*.84)/X.measureText(str).width),{c:o.c||INK});X.restore()}
const place=(z,cx,top)=>{X.save();X.translate(cx-HW*z/2,top);X.scale(z,z)};
// bài ảnh 1080×1350: cả ngôi nhà sáng đèn, dấu đỏ từng phòng
window.post=async()=>{cv.width=1080;cv.height=1350;X.imageSmoothingQuality='high';await fetchPic('ic','assets/icon.png');await need(23);RM[8].im=await pic('room/cafe/200.jpg');
  X.drawImage(A.bg,0,0,1080,1920,-190,-40,1460,2596);X.fillStyle='rgba(255,246,228,.25)';X.fillRect(0,0,1080,1350);
  place(.222,540,336);house(30,{z:.222});X.restore();
  sign('Vào được 8 căn nhà rồi!',540,46,880,130,62,{hang:1,r:-.006});
  X.save();X.shadowColor='rgba(40,18,6,.45)';X.shadowBlur=20;X.shadowOffsetY=8;X.fillStyle='#fff9ec';X.beginPath();X.roundRect(150,1196,780,126,26);X.fill();X.restore();X.lineWidth=5;X.strokeStyle='#a56f3f';X.beginPath();X.roundRect(150,1196,780,126,26);X.stroke();
  X.save();X.beginPath();X.roundRect(168,1212,94,94,22);X.clip();X.drawImage(E.ic,168,1212,94,94);X.restore();
  text('Bản cập nhật 1.18',288,1252,42,{al:'left'});text('Đã có trên App Store',288,1300,36,{al:'left',c:'#c9503a'});return cv.toDataURL('image/png')};
// tin 1080×1920: hỏi vào nhà nào trước, phòng đánh số
window.story=async()=>{cv.width=1080;cv.height=1920;X.setTransform(1,0,0,1,0,0);X.imageSmoothingQuality='high';await need(23);RM[8].im=await pic('room/cafe/200.jpg');
  X.drawImage(A.bg,0,0,1080,1920);const z=.262,st=RM.map(r=>r.st);RM.forEach(r=>r.st='');place(z,540,640);house(30,{z});
  RM.forEach((r,i)=>{if(i>7)return;const x=r.x+190,y=r.y+190;X.save();X.shadowColor='rgba(40,18,6,.5)';X.shadowBlur=14;X.fillStyle='#d9593f';X.beginPath();X.arc(x,y,130,0,7);X.fill();X.shadowColor='transparent';X.lineWidth=20;X.strokeStyle='#fff8e8';X.stroke();text(String(i+1),x,y+56,156,{c:'#fff8e8'});X.restore()});X.restore();RM.forEach((r,i)=>r.st=st[i]);
  sign('Bạn vào nhà nào trước?',540,262,880,134,62,{hang:1,r:.006});return cv.toDataURL('image/png')};
