
const E={};const fetchPic=async(n,u)=>{const i=new Image();i.src=u;await i.decode();E[n]=i};
function sign(str,x,y,bw,bh,size,o={}){X.save();X.translate(x,y);X.rotate(o.r||0);if(o.hang)for(const s of [-1,1]){const q=s*(bw/2-60);for(const [w,cl] of [[7,'#5a3a26'],[3.4,'#c39a63']]){X.lineWidth=w;X.strokeStyle=cl;X.beginPath();X.moveTo(q,-y-40);X.lineTo(q,4);X.stroke()}}
  X.shadowColor='rgba(60,30,15,.45)';X.shadowBlur=20;X.shadowOffsetY=9;X.drawImage(A.mb,-bw/2,0,bw,bh);X.shadowColor='transparent';X.font=`700 ${size}px BV`;text(str,0,bh/2+size*.36,Math.min(size,size*(bw*.84)/X.measureText(str).width),{c:o.c||INK});X.restore()}
window.post=async()=>{cv.width=1080;cv.height=1350;await fetchPic('f','cnt2/0085.jpg');await fetchPic('ic','assets/icon.png');
  X.drawImage(E.f,0,0,1080,1470,0,0,1080,1470);
  let g=X.createLinearGradient(0,1090,0,1350);g.addColorStop(0,'rgba(58,29,16,0)');g.addColorStop(1,'rgba(58,29,16,.62)');X.fillStyle=g;X.fillRect(0,1090,1080,260);
  sign('Vào quán, đứng quầy bán!',540,96,900,150,66,{hang:1,r:-.008});
  X.save();X.shadowColor='rgba(40,18,6,.5)';X.shadowBlur=24;X.shadowOffsetY=10;X.fillStyle='#fff9ec';X.beginPath();X.roundRect(110,1140,860,166,30);X.fill();X.restore();X.lineWidth=5;X.strokeStyle='#a56f3f';X.beginPath();X.roundRect(110,1140,860,166,30);X.stroke();
  X.save();X.beginPath();X.roundRect(134,1160,126,126,28);X.clip();X.drawImage(E.ic,134,1160,126,126);X.restore();
  text('Bản cập nhật 1.17',290,1212,48,{al:'left'});text('Đã có trên App Store',290,1268,42,{al:'left',c:RED});return cv.toDataURL('image/png')};
window.story=async()=>{cv.width=1080;cv.height=1920;X.setTransform(1,0,0,1,0,0);await fetchPic('f','cnt2/0085.jpg');
  X.drawImage(E.f,0,0,1080,1990,0,0,1080,1990);
  let g=X.createLinearGradient(0,960,0,1920);g.addColorStop(0,'rgba(58,29,16,0)');g.addColorStop(.18,'rgba(58,29,16,.5)');g.addColorStop(1,'rgba(58,29,16,.66)');X.fillStyle=g;X.fillRect(0,960,1080,960);
  sign('Pha cho ai trước đây?',540,176,860,132,60,{hang:1,r:.008});
  [['1',178],['2',540],['3',902]].forEach(([n,x])=>{X.save();X.shadowColor='rgba(40,18,6,.5)';X.shadowBlur=14;X.shadowOffsetY=6;X.fillStyle='#d9593f';X.beginPath();X.arc(x,965,50,0,7);X.fill();X.shadowColor='transparent';X.lineWidth=7;X.strokeStyle='#fff8e8';X.stroke();text(n,x,986,58,{c:'#fff8e8'});X.restore()});
  sign('Góc Phố Việt · bản 1.17',540,1470,640,98,42);return cv.toDataURL('image/png')};
