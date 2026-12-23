import subprocess,numpy as np
from scipy.signal import find_peaks,correlate
for i in range(5):
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',f'local-audio/pop{i}.mp3','-ar','8000','-ac','1','-f','f32le','-']),np.float32)
 y=np.lib.stride_tricks.sliding_window_view(np.pad(x,400),800)[::80]
 a=np.concatenate([abs(np.fft.rfft(z*np.hanning(800),1024)) for z in np.array_split(y,32)])
 flux=np.diff(np.log(1+a),axis=0).clip(0).sum(1)
 ac=correlate(flux-flux.mean(),flux-flux.mean())[len(flux)-1:]
 p=find_peaks(ac)[0];p=p[(p>25)&(p<210)]
 print(i,len(x)/8000,p[ac[p].argsort()[::-1][:9]],flush=True)
 z=np.lib.stride_tricks.sliding_window_view(np.pad(x,1600),3200)[::400]
 a=np.concatenate([abs(np.fft.rfft(chunk*np.hanning(3200),8192))[:,:1100] for chunk in np.array_split(z,40)])
 r,b=np.where((a[:,1:-1]>a[:,:-2])&(a[:,1:-1]>a[:,2:]));b+=1
 m=69+12*np.log2(b*8000/8192/440)
 amp=a[r,b]**.75
 keep=(m>30)&(m<83)
 m,r,amp=m[keep],r[keep],amp[keep]
 shift=np.angle(np.sum(amp*np.exp(2j*np.pi*m)))/(2*np.pi)
 k=np.round(m-shift).astype(int)
 f=np.zeros((len(z),90))
 np.add.at(f,(r,k),amp)
 np.savez(f'local-audio/pop{i}.npz',flux=flux,f=f)
 c=f[:,24:84].reshape(len(f),5,12).sum((0,1))
 print(round(shift,2),(100*c/c.max()).astype(int),flush=True)
