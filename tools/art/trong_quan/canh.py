from PIL import Image,ImageDraw,ImageFilter
import random
A='/home/claude/goc-pho-viet/public/art/';random.seed(4)
def L(p,w=None,h=None,flip=False):
    m=Image.open(A+p).convert('RGBA');m=m.crop(m.getchannel('A').getbbox())
    k=(w/m.width) if w else h/m.height;m=m.resize((round(m.width*k),round(m.height*k)),Image.LANCZOS)
    return m.transpose(Image.FLIP_LEFT_RIGHT) if flip else m
W,H=1800,900
o=Image.new('RGBA',(W,H),'#9fd3ec');d=ImageDraw.Draw(o)
for y in range(420): d.line((0,y,W,y),fill=tuple(int(a+(b-a)*y/420) for a,b in zip((140,203,233),(214,238,244))))
for x,y,r in((250,90,60),(330,80,80),(1250,130,70),(1340,120,55)): d.ellipse((x-r*1.6,y-r*.45,x+r*1.6,y+r*.45),fill='#f8fcfd')
op=Image.open('/home/claude/loi/rq/ref.png').convert('RGB')
def foot(t,x,y): o.alpha_composite(t,(int(x-t.width/2),int(y-t.height))) if x-t.width/2>=0 else o.alpha_composite(t.crop((int(t.width/2-x),0,t.width,t.height)),(0,int(y-t.height)))
# lùm cây mờ xa
far=Image.new('RGBA',(W,H),(0,0,0,0));fd=ImageDraw.Draw(far)
for x in range(-60,W+80,90): r=random.randint(70,120);fd.ellipse((x-r,385-r*.8,x+r,385+r),fill=random.choice(['#a9cfa6','#9cc79f','#b6d6ac']))
o.alpha_composite(far.filter(ImageFilter.GaussianBlur(3)))
# tường thấp công viên
d.rectangle((0,392,W,452),fill='#e6cf9c',outline='#5a3f2c',width=4);d.rectangle((0,384,W,398),fill='#c98b5e',outline='#5a3f2c',width=4)
for x in range(0,W,180): d.rectangle((x,392,x+16,452),fill='#d8bd86',outline='#5a3f2c',width=3)
# vỉa hè bên kia + đường + vỉa hè trước quán (gạch và nhựa lấy từ phố thật)
SW=Image.open(A+'street2d/sidewalk.jpg').convert('RGB');print(SW.size);t=SW.crop((0,int(SW.height*.35),SW.width,int(SW.height*.95)));k=96/t.height*1.0;t=t.resize((round(t.width*k),96),Image.LANCZOS);sw=Image.new('RGB',(W,96));[sw.paste(t,(x,0)) for x in range(0,W,t.width)];o.paste(sw,(0,450))
road=op.crop((0,955,1400,1320)).resize((W,170));o.paste(road,(0,546))
d.line((0,546,W,546),fill='#6d6a66',width=9);d.line((0,716,W,716),fill='#6d6a66',width=9)
t=SW.crop((0,int(SW.height*.35),SW.width,int(SW.height*.95)));k=190/t.height;t=t.resize((round(t.width*k),190),Image.LANCZOS);near=Image.new('RGB',(W,190));[near.paste(t,(x,0)) for x in range(0,W,t.width)];o.paste(near,(0,720))
for i,(f,x,h) in enumerate([('sync/lilac2.png',170,330),('sync/lilac1.png',560,270),('sync/lilac2.png',900,340),('sync/lilac1.png',1260,280),('sync/lilac2.png',1620,330)]): foot(L(f,h=h,flip=i%2),x,500)
for x in(370,1080,1440): foot(L('street2d/prop_bench.png',w=150),x,530)
for f,x in(('street2d/prop_plant_a.png',720),('street2d/prop_plant_b.png',1340),('street2d/prop_plant_c.png',480)): foot(L(f,h=95),x,535)
foot(L('street2d/prop_lamp.png',h=400),745,540)
foot(L('street2d/prop_scooter_red.png',w=230),500,800);foot(L('street2d/prop_bicycle.png',w=210),1330,800)
o.convert('RGB').save('canh.jpg',quality=93)
c=o.convert('RGB');c.crop((150,60,1650,900)).save('win.jpg',quality=92);c.crop((60,120,460,860)).save('door.jpg',quality=92)
