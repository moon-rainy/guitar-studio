"""Estimate melodic pitch and onset strength without reading the TAB."""
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly, find_peaks
from scipy.ndimage import uniform_filter1d, median_filter
folder=Path(__file__).resolve().parents[1]/'local-audio'
x,sr=sf.read(folder/'guitar.wav')
y=resample_poly(x.mean(axis=1),16000,sr)
# 70 ms Hann window every 10 ms. Sample five tunings per semitone.
z=np.lib.stride_tricks.sliding_window_view(np.pad(y,560),1120)[::160]
m=np.arange(45,86)[:,None]+np.arange(-2,3)*.2
h=np.arange(1,13)
b=np.rint(440*2**((m[:,:,None]-69)/12)*h*4096/16000).astype(int)
b[b>=2039]=2048
scores=[]
for i in range(0,len(z),150):
    f=abs(np.fft.rfft(z[i:i+150]*np.hanning(1120),4096))
    f[:,2048]=0
    side=(f[:,np.minimum(2048,b+8)]+f[:,b-8])*.5
    power=np.maximum(f[:,b]-side,0)
    v=np.log1p(3*power)
    # Reward fundamental and odd partials to limit octave errors.
    score=v.sum(-1)+1.5*v[:,:,:,0]+.6*v[:,:,:,2::2].sum(-1)+2*np.sqrt(power[:,:,:,0])
    scores.append(score.max(-1))
s=uniform_filter1d(np.vstack(scores),3,axis=0)
d=np.roll(s,-3,axis=0)-np.roll(s,3,axis=0)
top=median_filter(s.argmax(1),size=5)
jumps=np.where(np.diff(top)!=0)[0]+1
attacks=find_peaks(d.max(1),distance=7,prominence=5)[0]
np.savez(folder/'features.npz',s=s,d=d,top=top,attacks=attacks)
def pitch(k):
    return 'C C# D D# E F F# G G# A A# B'.split()[k%12]+str(k//12-1)
if __name__=='__main__':
    print(np.percentile(s.max(1),[5,25,50,75,95]))
    with open(folder/'candidates.txt','w') as out:
        for i,j in zip(np.r_[0,jumps],np.r_[jumps,len(top)]):
            if j-i<4 or s[i:j].max()<6:continue
            print(f'{i*.01:.2f} {j*.01:.2f} {pitch(top[i]+45)} {s[i:j].max():.1f}',file=out)
