# Bước 1: tải RealESRGAN_x4plus_anime_6B.pth về thành a.pth, chạy upscale.py 2 <tên nhà>; bước 2: finish.py. Chỉ chạy trên tranh CHƯA tăng nét.
import zipfile,pickle,sys,numpy as np,onnx,onnxruntime as ort,collections,time
from onnx import helper as H,TensorProto as T,numpy_helper as N
from PIL import Image
z=zipfile.ZipFile('a.pth');root=[n for n in z.namelist() if n.endswith('data.pkl')][0][:-8]
class St: pass
def rebuild(st,off,size,stride,*a):
    n=int(np.prod(size)) if size else 1
    return st[off:off+n].reshape(size).copy()
class U(pickle.Unpickler):
    def find_class(s,m,n):
        if (m,n)==('torch._utils','_rebuild_tensor_v2'): return rebuild
        if (m,n)==('collections','OrderedDict'): return collections.OrderedDict
        if m=='torch' and n.endswith('Storage'): return n
        raise pickle.UnpicklingError(m+n)
    def persistent_load(s,p): return np.frombuffer(z.read(root+'data/'+p[2]),{'FloatStorage':np.float32,'HalfStorage':np.float16}[p[1]]).astype(np.float32)
W=U(z.open(root+'data.pkl')).load();W=W.get('params_ema',W.get('params',W))
nodes=[];init=[]
def nd(op,i,o,**k): nodes.append(H.make_node(op,i,[o],**k));return o
def conv(x,n):
    for s in('weight','bias'): init.append(N.from_array(W[f'{n}.{s}'],f'{n}.{s}'))
    return nd('Conv',[x,f'{n}.weight',f'{n}.bias'],n+'_o',kernel_shape=[3,3],pads=[1]*4)
lr=lambda x:nd('LeakyRelu',[x],x+'_l',alpha=.2)
init+= [N.from_array(np.float32(.2),'k'),N.from_array(np.array([1,1,2,2],np.float32),'s2')]
up=lambda x:nd('Resize',[x,'','s2'],x+'_u',mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor')
f0=conv('x','conv_first');x=f0
nb=1+max(int(k.split('.')[1]) for k in W if k.startswith('body.'))
for b in range(nb):
    r0=x
    for r in(1,2,3):
        c=[x]
        for i in range(1,6):
            inp=c[0] if i==1 else nd('Concat',c,f'c{b}{r}{i}',axis=1);o=conv(inp,f'body.{b}.rdb{r}.conv{i}')
            if i<5:c.append(lr(o))
        x=nd('Add',[nd('Mul',[o,'k'],o+'m'),x],f'a{b}{r}')
    x=nd('Add',[nd('Mul',[x,'k'],x+'m'),r0],f'r{b}')
x=nd('Add',[f0,conv(x,'conv_body')],'fb')
x=lr(conv(up(x),'conv_up1'));x=lr(conv(up(x),'conv_up2'));x=lr(conv(x,'conv_hr'));x=conv(x,'conv_last')
m=H.make_model(H.make_graph(nodes,'g',[H.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[H.make_tensor_value_info(x,T.FLOAT,None)],init),opset_imports=[H.make_opsetid('',13)]);m.ir_version=8
S=ort.InferenceSession(m.SerializeToString())
def sr(a):   # a: HxWx3 uint8 -> 4x
    h,w,_=a.shape;t=160;p=12;O=np.zeros((h*4,w*4,3),np.float32);A=np.pad(a,((p,p),(p,p),(0,0)),'reflect').astype(np.float32)/255
    for y in range(0,h,t):
        for q in range(0,w,t):
            hh,ww=min(t,h-y),min(t,w-q);c=A[y:y+hh+2*p,q:q+ww+2*p].transpose(2,0,1)[None];o=S.run(None,{'x':c})[0][0].transpose(1,2,0)
            O[y*4:(y+hh)*4,q*4:(q+ww)*4]=o[p*4:(p+hh)*4,p*4:(p+ww)*4]
    return np.clip(O*255+.5,0,255).astype(np.uint8)
if __name__=='__main__':
    from scipy import ndimage
    D='/home/claude/goc-pho-viet/public/art/street2d/'
    for n in sys.argv[2:]:
        t0=time.time();im=np.array(Image.open(D+n+'.png').convert('RGBA'));al=im[...,3]
        # nới màu ra ngoài mép để mạng không kéo viền trắng / đen vào
        idx=ndimage.distance_transform_edt(al<200,return_distances=False,return_indices=True);rgb=im[...,:3][tuple(idx)]
        o=sr(rgb);k=float(sys.argv[1]);W2,H2=round(im.shape[1]*k),round(im.shape[0]*k)
        c=Image.fromarray(o).resize((W2,H2),Image.LANCZOS);aa=Image.fromarray(al).resize((W2,H2),Image.BICUBIC)
        c.putalpha(aa);c.save(f'/tmp/sr/{n}.png');print(n,im.shape,'->',c.size,round(time.time()-t0,1),'s',flush=True)
