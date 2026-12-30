# đo độ mượt trên mp4: in ra khung nhảy bất thường so với các khung quanh nó
import subprocess,numpy as np,sys
w,h=270,480
p=subprocess.run(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
a=np.frombuffer(p,np.uint8).reshape(-1,h,w).astype(np.int16); d=np.abs(np.diff(a,axis=0)).mean((1,2)); print(len(a),'khung')
for i in range(3,len(d)-3):
    b,c=np.median(d[i-3:i]),np.median(d[i+1:i+4]); m=max(b,c)
    if d[i]>m*1.7+.5 or (d[i]<min(b,c)*.45-.15): print(i+1,round((i+1)/60,2),'chênh',round(float(d[i]),2),'quanh',round(float(b),2),round(float(c),2))
