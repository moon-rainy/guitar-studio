"""Second pass over local stems. Only retain measured attacks, never fill from chord templates."""
import json, subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import find_peaks

root=Path(__file__).resolve().parents[1]
scores=json.loads(subprocess.check_output(['node','-e',"""const w=require('./analysis/load-studio.cjs').loadStudio({review:true}).sandbox.window;
console.log(JSON.stringify(Object.fromEntries(Object.entries(w.recordingScores).map(([k,s])=>[k,[...s.events,...w.scoreReview[k].additions].map(e=>e[0])]))))"""],cwd=root))
out={}
for key,existing in scores.items():
    path=root/'local-audio'/key
    d=np.load(str(path)+'-pitch.npz')
    n,o,t=[d[k] for k in ('notes','onsets','times')]
    f=sf.SoundFile(str(path)+'-guitar.flac')
    sr=f.samplerate
    low={'pop3':38,'pop4':39}.get(key)
    events=out[key]=[]
    times=np.array(existing)
    for m in range(low or 40,81):
        if m<40 and m!=low: continue
        a,b=n[:,m-21],o[:,m-21]
        for j in find_peaks(b,height=.45 if m==low else .51,distance=10,prominence=.08)[0]:
            sec=round(float(t[j]),3)
            if sec<.1 or key=='tokyo' and sec<136.82 or key=='pop0' and sec<16.8:continue
            if m!=low and (min(abs(times-sec))<.145 or not key=='pop0' and min(abs(times-sec))<.36):continue
            strength=max(a[j:j+9])
            if strength<.45 or strength-min(a[j-6:j])<.19 or np.mean(a[j:j+10])<.32:continue
            f.seek(int((sec-.1)*sr))
            x=f.read(int(.4*sr)).mean(1)
            if len(x)<sr*.38:continue
            hz=440*2**((m-69)/12)
            def power(y):
                return abs(np.fft.rfft(y*np.hanning(len(y)),sr))/len(y)
            p=power(x[int(.1*sr):])
            peak=lambda freq:max(p[round(freq)-2:round(freq)+3])
            if peak(hz)<max(.000002,max(p[65:1400])*.09) or peak(hz)<power(x[:int(.09*sr)])[round(hz)]*1.15:continue
            if m==low and (peak(hz*3)<peak(hz)*.07 or abs(p[65:100].argmax()+65-hz)>2.5):continue
            end=j+5
            while end<len(t)-1 and end-j<180 and a[end:end+3].mean()>.30:end+=1
            events.append([sec,m,round(float(t[end]-t[j]),3),round(float(strength),2)])
    keep=[]
    for e in sorted(events,key=lambda e:(e[1]!=low,-e[3])):
        if all(abs(e[0]-v[0])>.11 for v in keep):keep.append(e)
    out[key]=sorted(keep)
    print(key,len(keep),[e[0] for e in keep if e[1]==low])
(root/'data/recovered.js').write_text('window.recovered='+json.dumps(out,separators=(',',':'))+'\n')
