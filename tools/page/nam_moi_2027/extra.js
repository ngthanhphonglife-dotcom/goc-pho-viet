// Bài ảnh 1/1/2027 (1080×1350): sáng đầu năm, cả phố chào ở xe cà phê, phiếu "Ly số 1 của năm 2027".
window.post=async()=>{const P=async u=>{const i=new Image();i.src=u;await i.decode();return i};const f=await P('room/S/003.jpg'),cup=await P('assets/done_hi.png');cv.width=1080;cv.height=1350;X.imageSmoothingQuality='high';
  X.drawImage(f,0,0,W,H,0,-176,W,H);
  // nắng sớm chiếu xiên từ góc trái
  X.save();X.globalCompositeOperation='soft-light';let g=X.createRadialGradient(80,0,0,80,0,1300);g.addColorStop(0,'rgba(255,214,130,.85)');g.addColorStop(1,'rgba(255,214,130,0)');X.fillStyle=g;X.fillRect(0,0,1080,1350);X.restore();
  g=X.createLinearGradient(0,1000,0,1350);g.addColorStop(0,'rgba(50,28,16,0)');g.addColorStop(1,'rgba(50,28,16,.35)');X.fillStyle=g;X.fillRect(0,1000,1080,350);
  board('Chào 2027!',52,620,138,82,0,-1,99);
  // phiếu gọi món
  X.save();X.translate(560,1190);X.rotate(-.014);const w=850,h=232;X.shadowColor='rgba(40,18,6,.5)';X.shadowBlur=24;X.shadowOffsetY=12;X.fillStyle='#fdf5e2';X.beginPath();X.moveTo(-w/2,-h/2);X.lineTo(w/2,-h/2);X.lineTo(w/2,h/2);const n=26;for(let i=0;i<=n;i++)X.lineTo(w/2-w*i/n,h/2+(i%2?10:0));X.closePath();X.fill();X.shadowColor='transparent';X.lineWidth=5;X.lineJoin='round';X.strokeStyle=INK;X.stroke();
  text('Ly số 1 của năm 2027',112,-22,52,{c:RED});X.strokeStyle='#d9b98a';X.lineWidth=4;X.setLineDash([12,12]);X.beginPath();X.moveTo(-186,10);X.lineTo(390,10);X.stroke();X.setLineDash([]);text('Bạn gọi món gì đây?',112,72,46);X.restore();
  X.save();X.shadowColor='rgba(30,14,6,.45)';X.shadowBlur=22;X.shadowOffsetY=12;X.translate(214,1172);X.rotate(-.05);X.drawImage(cup,-196,-206,392,392);X.restore();return cv.toDataURL('image/png')};
