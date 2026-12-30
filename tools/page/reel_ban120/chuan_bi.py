# Vẽ bốn quán đủ tầng (nền trong) và gom tranh vào assets: python3 chuan_bi.py <thư mục làm việc>
import sys,shutil,glob,os,json
from PIL import Image,ImageDraw
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'));O=sys.argv[1]+'/assets/';os.makedirs(O,exist_ok=True)
src=open(R+'/tools/art/chain_sites.py').read();exec(src[:src.index("site('truong'")])
P=dict(truong=((.36,.62,.98),(.60,.8,.95)),benxe=((.14,.82,1.06),(.42,.75,.72)),chodem=((.92,.5,.95),None),trungtam=((.58,.28,.98),(.03,.55,.5)))
for k,(w,a) in P.items():
    im=hue(base,w,a);d=ImageDraw.Draw(im);d.rectangle(tuple(round(v*S) for v in (222,540,474,572)),fill=im.getpixel((round(345*S),round(534*S))))
    cup=load('public/art/items/drink_den.png');cup=cup.crop(cup.getbbox());cup.thumbnail((60,46));im.alpha_composite(cup,(round(348*S-cup.width/2),round(556*S-cup.height/2)));im.save(O+'shop_'+k+'.png')
A=R+'/public/art/'
for f in glob.glob(A+'street2d/*.png')+glob.glob(A+'street2d/*.jpg')+[A+'vehicles/%s.png'%n for n in('bus','bus_w0','bus_w1','taxi','taxi_w0','taxi_w1')]+[A+'walk/walk.json']+[R+'/tools/page/reel_that/tranh/%s.png'%n for n in('wheel1','wheel2')]:shutil.copy(f,O)
for f in glob.glob(A+'walk/*.png'):shutil.copy(f,O+'w_'+os.path.basename(f))
