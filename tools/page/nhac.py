import numpy as np, wave, random
SR=44100
def midi(n): return 440*2**((n-69)/12)
def lofi(path,dur=8.0,seed=0,hour=12.0):
    r=random.Random(seed); n=int(SR*dur); t=np.arange(n)/SR; y=np.zeros(n)
    root=r.choice([57,59,60,62,64]); bpm=r.choice([68,72,76,80]) if hour<19 else r.choice([62,66,70]); beat=60/bpm
    prog=r.choice([[(0,4,7,11),(5,9,12,16),(2,5,9,12),(7,11,14,17)],[(0,3,7,10),(5,8,12,15),(3,7,10,14),(7,10,14,17)],[(0,4,7,14),(9,12,16,19),(5,9,12,16),(7,11,14,19)]])
    bar=beat*4
    for i,ch in enumerate(prog*4):
        s=int(i*bar*SR)
        if s>=n: break
        e=min(n,int((i+1)*bar*SR)); tt=np.arange(e-s)/SR
        env=np.minimum(1,tt/.05)*np.exp(-tt/ (bar*.9))
        for k in ch:
            f=midi(root+k-12); w=np.sin(2*np.pi*f*tt)+.35*np.sin(2*np.pi*2*f*tt*1.003)
            y[s:e]+=.07*w*env
        b=np.sin(2*np.pi*midi(root+ch[0]-24)*tt)*np.exp(-tt/.6)*.16; y[s:e]+=b
    for j in range(int(dur/beat)+1):
        s=int(j*beat*SR)
        if j%2==0 and s<n:
            m=min(n-s,int(.25*SR)); tt=np.arange(m)/SR; y[s:s+m]+=.35*np.sin(2*np.pi*(50+90*np.exp(-tt*30))*tt)*np.exp(-tt*12)
        h=int((j+.5)*beat*SR)
        if h<n:
            m=min(n-h,int(.05*SR)); y[h:h+m]+=np.random.RandomState(j).randn(m)*np.exp(-np.arange(m)/SR*80)*.05
    y+=np.random.RandomState(seed).randn(n)*.004
    sw=np.sin(2*np.pi*.25*t); y*=1+.0*sw
    k=np.ones(8)/8; y=np.convolve(y,k,"same")           # làm mềm kiểu lo-fi
    y*=np.minimum(1,t/.5)*np.minimum(1,(dur-t)/1.0)
    y=y/np.max(np.abs(y))*.7
    st=np.stack([y,np.roll(y,60)],1); pcm=(st*32767).astype("<i2")
    w=wave.open(path,"wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
